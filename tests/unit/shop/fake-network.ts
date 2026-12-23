import { Readable } from "node:stream";
import type { Network, Resolved } from "@/lib/shop/guarded-fetch";

export type FakeReply = { status?: number; headers?: Record<string, string>; body?: string | Buffer | Readable } | Error | "hang";
export const PUBLIC = "93.184.215.14";

const ip = (address: string): Resolved => ({ address, family: address.includes(":") ? 6 : 4 });

/** A network made of two tables. Anything not listed fails like the real one. `log` keeps what was contacted. */
export function fakeNetwork(names: Record<string, string[] | string[][]>, pages: Record<string, FakeReply> = {}) {
  const log: { url: string; address: string; headers: Record<string, string> }[] = [];
  const turns = new Map<string, number>();
  const network: Network = {
    async resolve(host) {
      const entry = names[host];
      if (!entry) throw Object.assign(new Error("no such name"), { code: "ENOTFOUND" });
      const turn = turns.get(host) ?? 0;
      turns.set(host, turn + 1);
      const answers = Array.isArray(entry[0]) ? (entry as string[][])[Math.min(turn, entry.length - 1)]! : (entry as string[]);
      return answers.map(ip);
    },
    async request(url, to, headers) {
      log.push({ url: url.href, address: to.address, headers });
      const reply = pages[url.href];
      if (reply === "hang") return new Promise(() => {});
      if (reply instanceof Error) throw reply;
      if (!reply) throw Object.assign(new Error("refused"), { code: "ECONNREFUSED" });
      const body = reply.body ?? "";
      return {
        status: reply.status ?? 200,
        headers: { "content-type": "text/html; charset=utf-8", ...reply.headers },
        body: body instanceof Readable ? body : Readable.from([Buffer.from(body as string)]),
      };
    },
  };
  return { network, log };
}

export const redirect = (location: string, status = 302): FakeReply => ({ status, headers: { location } });
