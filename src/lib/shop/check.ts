import { FetchFailure, guardedFetch, type Fetched, type Network } from "./guarded-fetch";
import { checkName, type NameSignal } from "./lookalike";
import { readPage, type PageFacts } from "./page";
import { domainAge } from "./rdap";
import { checkUrl, parseTarget, RefusedTarget, type Target } from "./target";

export type Status = "good" | "check" | "unknown";

/** Everything the browser receives: our own labels, a number, and two host names shown as text. */
export type ShopReport = {
  host: string;
  /** Set when the link leads to somebody else's domain. The signals are then about that one. */
  leadsTo: string | null;
  age: { status: Status; days: number | null };
  name: { status: Status } & NameSignal;
  https: { status: Status; kind: "on" | "off" | "untrusted" | "unknown" };
  page: { read: boolean } & { [K in keyof PageFacts]: Status };
};
export type CheckError = "invalid" | "not-found" | "failed";
export type CheckResult = { ok: true; report: ShopReport } | { ok: false; error: CheckError };

const HTML = ["text/html", "application/xhtml+xml"] as const;
/** Under this many days a shop is new enough to look twice. */
export const NEW_DAYS = 365;

const withScheme = (url: URL, scheme: "http:" | "https:") => {
  const copy = new URL(url);
  copy.port = "";
  copy.protocol = scheme;
  return copy;
};

export async function checkShop(input: string, network?: Network): Promise<CheckResult> {
  let target: Target;
  try {
    target = parseTarget(input);
  } catch {
    return { ok: false, error: "invalid" };
  }

  let page: Fetched | null = null;
  let https: ShopReport["https"]["kind"] = "unknown";
  let landed = target;
  try {
    page = await guardedFetch(withScheme(target.url, "https:"), { accept: HTML, network });
    https = page.url.protocol === "https:" ? "on" : "off";
  } catch (error) {
    const failure = error as FetchFailure;
    if (failure.reason === "refused") return { ok: false, error: "invalid" };
    if (failure.reason === "not-found" && failure.url?.hostname === target.url.hostname) return { ok: false, error: "not-found" };
    // These mean that an encrypted connection did open.
    if (["too-large", "wrong-type", "redirects"].includes(failure.reason)) https = failure.url?.protocol === "http:" ? "off" : "on";
    if (failure.reason === "tls") https = "untrusted";
    if (failure.reason === "unreachable") {
      try {
        page = await guardedFetch(withScheme(target.url, "http:"), { accept: HTML, network });
        https = page.url.protocol === "https:" ? "on" : "off";
      } catch (second) {
        if ((second as FetchFailure).reason === "refused") return { ok: false, error: "invalid" };
      }
    }
  }
  if (page) {
    try {
      landed = checkUrl(page.url);
    } catch (error) {
      if (error instanceof RefusedTarget) return { ok: false, error: "invalid" };
      throw error;
    }
  }

  const moved = landed.domain !== target.domain;
  const first = checkName(target.host);
  // A copied name stays worth a look, even if the link then leads somewhere ordinary.
  const name = moved && ["known", "clear"].includes(first.kind) ? checkName(landed.host) : first;
  // A hosted shop shares its host's domain, whose age says nothing about the shop.
  const days = landed.hosted ? null : await domainAge(landed.host, network);
  const read = page !== null && page.status < 400 && page.text.length > 0;
  const facts = read ? readPage(page!.text) : null;
  const found = (key: keyof PageFacts): Status => (facts?.[key] ? "good" : "unknown");

  return {
    ok: true,
    report: {
      host: target.display,
      leadsTo: moved ? landed.display : null,
      age: { status: days === null ? "unknown" : days < NEW_DAYS ? "check" : "good", days },
      name: {
        status: name.kind === "known" || name.kind === "clear" ? "good" : name.kind === "other-ending" ? "unknown" : "check",
        ...name,
      },
      https: { status: https === "on" ? "good" : https === "unknown" ? "unknown" : "check", kind: https },
      page: { read, contact: found("contact"), returns: found("returns"), legal: found("legal") },
    },
  };
}
