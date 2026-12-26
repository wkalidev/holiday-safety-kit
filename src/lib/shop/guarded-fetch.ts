import { lookup } from "node:dns/promises";
import http, { type IncomingMessage } from "node:http";
import https from "node:https";
import type { LookupFunction } from "node:net";
import type { Readable } from "node:stream";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";
import { isPublicAddress } from "./address";
import { checkUrl, RefusedTarget } from "./target";

export const TIMEOUT_MS = 5_000;
export const MAX_BYTES = 1_048_576;
export const MAX_REDIRECTS = 3;

export type Failure =
  | "refused" // not an address we accept to contact
  | "not-found" // the name does not exist
  | "timeout"
  | "tls" // the encrypted connection could not be trusted
  | "too-large"
  | "wrong-type"
  | "redirects"
  | "unreachable";

export class FetchFailure extends Error {
  constructor(
    readonly reason: Failure,
    /** The last address tried. */
    readonly url?: URL,
  ) {
    super(reason);
  }
}

export type Resolved = { address: string; family: 4 | 6 };
export type Reply = { status: number; headers: http.IncomingHttpHeaders; body: Readable };
/** The two places where this file touches the network. Tests replace them. */
export type Network = {
  resolve: (host: string) => Promise<Resolved[]>;
  request: (url: URL, to: Resolved, headers: Record<string, string>, signal: AbortSignal) => Promise<Reply>;
};

const resolve: Network["resolve"] = async (host) =>
  (await lookup(host, { all: true, verbatim: true })) as Resolved[];

/** Connects to the checked address only. The name is never looked up a second time. */
export const pinnedRequest: Network["request"] = (url, to, headers, signal) =>
  new Promise((done, fail) => {
    const pinned: LookupFunction = (_host, options, callback) =>
      options.all ? callback(null, [to]) : callback(null, to.address, to.family);
    // `agent: false` keeps the request away from Node's proxy-aware global agent, so a proxy can't resolve the name for us.
    const request = (url.protocol === "https:" ? https : http).request(
      url,
      { method: "GET", headers, signal, lookup: pinned, agent: false, maxHeaderSize: 16_384 },
      (reply: IncomingMessage) => done({ status: reply.statusCode ?? 0, headers: reply.headers, body: reply }),
    );
    request.on("error", fail);
    request.end();
  });

const live: Network = { resolve, request: pinnedRequest };

const TLS_ERROR = /CERT|SSL|TLS|SELF_SIGNED|UNABLE_TO_(GET|VERIFY)/;

function reasonFor(error: unknown, signal: AbortSignal): Failure {
  if (error instanceof FetchFailure) return error.reason;
  if (error instanceof RefusedTarget) return "refused";
  if (signal.aborted) return "timeout";
  const code = String((error as { code?: unknown })?.code ?? "");
  if (code === "ENOTFOUND" || code === "ENODATA") return "not-found";
  return TLS_ERROR.test(code) ? "tls" : "unreachable";
}

/** Rejects as soon as the time is up, even if the work itself can't be interrupted. */
function within<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((done, fail) => {
    const stop = () => fail(new FetchFailure("timeout"));
    if (signal.aborted) stop();
    signal.addEventListener("abort", stop, { once: true });
    work.then(done, fail).finally(() => signal.removeEventListener("abort", stop));
  });
}

async function readLimited(reply: Reply, limit: number, signal: AbortSignal): Promise<Buffer> {
  const encoding = String(reply.headers["content-encoding"] ?? "identity").trim().toLowerCase();
  const unpack =
    encoding === "gzip" || encoding === "x-gzip"
      ? createGunzip()
      : encoding === "deflate"
        ? createInflate()
        : encoding === "br"
          ? createBrotliDecompress()
          : null;
  if (!unpack && encoding !== "identity" && encoding !== "") throw new FetchFailure("wrong-type");
  const source = unpack ? reply.body.pipe(unpack) : reply.body;
  const chunks: Buffer[] = [];
  let size = 0;
  return within(
    new Promise<Buffer>((done, fail) => {
      reply.body.on("error", fail);
      source.on("error", fail);
      source.on("data", (chunk: Buffer) => {
        // Counted after decompression, so a small file can't unpack into a huge one.
        size += chunk.length;
        if (size > limit) fail(new FetchFailure("too-large"));
        else chunks.push(chunk);
      });
      source.on("end", () => done(Buffer.concat(chunks)));
    }),
    signal,
  ).finally(() => {
    source.destroy();
    reply.body.destroy();
  });
}

export type Fetched = { url: URL; status: number; text: string };

/**
 * Reads one public page. Every address on the way, redirects included, passes the same checks,
 * and one time limit covers everything. Nothing here is logged.
 */
export async function guardedFetch(
  start: URL,
  { accept, network = live, timeout = TIMEOUT_MS }: { accept: readonly string[]; network?: Network; timeout?: number },
): Promise<Fetched> {
  const signal = AbortSignal.timeout(timeout);
  let url = start;
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const { host } = checkUrl(url);
      const addresses = await within(network.resolve(host), signal);
      // One private answer is enough to refuse: a mixed reply is how rebinding tricks work.
      if (!addresses.length) throw new FetchFailure("not-found");
      if (!addresses.every(({ address }) => isPublicAddress(address))) throw new FetchFailure("refused");
      const to = addresses.find(({ family }) => family === 4) ?? addresses[0]!;

      const reply = await within(
        network.request(
          url,
          to,
          { accept: accept.join(", "), "accept-encoding": "gzip, deflate, br", "user-agent": "HolidaySafetyKit/1.0" },
          signal,
        ),
        signal,
      );
      const next = reply.headers.location;
      if (reply.status >= 300 && reply.status < 400 && next) {
        reply.body.on("error", () => {});
        reply.body.destroy();
        let target: URL;
        try {
          target = new URL(next, url);
        } catch {
          throw new FetchFailure("refused");
        }
        url = target;
        continue;
      }
      const type = String(reply.headers["content-type"] ?? "").split(";")[0]!.trim().toLowerCase();
      if (!accept.includes(type)) {
        reply.body.on("error", () => {});
        reply.body.destroy();
        // The site did answer, so the caller still learns where and how.
        if (reply.status >= 400) return { url, status: reply.status, text: "" };
        throw new FetchFailure("wrong-type");
      }
      return { url, status: reply.status, text: (await readLimited(reply, MAX_BYTES, signal)).toString("utf8") };
    }
    throw new FetchFailure("redirects");
  } catch (error) {
    throw new FetchFailure(reasonFor(error, signal), url);
  }
}
