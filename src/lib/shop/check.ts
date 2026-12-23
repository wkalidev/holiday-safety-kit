import { FetchFailure, guardedFetch, type Fetched, type Network } from "./guarded-fetch";
import { checkName, type NameSignal } from "./lookalike";
import { readPage, type PageFacts } from "./page";
import { difference, type Difference } from "./difference";
import { domainAge, type AgeGap } from "./rdap";
import { checkUrl, parseTarget, RefusedTarget, type Target } from "./target";

export type Status = "good" | "check" | "unknown";

/** Everything the browser receives: our own labels, a number, and two host names shown as text. */
export type ShopReport = {
  host: string;
  /** Set when the link leads to somebody else's domain. The signals are then about that one. */
  leadsTo: string | null;
  age: { status: Status; days: number | null; gap: AgeGap | "hosted" | null; ending: string };
  name: { status: Status; difference: Difference | null } & NameSignal;
  https: { status: Status; kind: "on" | "off" | "untrusted" | "unknown" };
  /** False when nothing came back at all, so nothing below could be looked at. */
  answered: boolean;
  page: { read: boolean } & { [K in keyof PageFacts]: Status };
};
export type CheckError = "invalid" | "failed";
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
  const named = moved && ["known", "clear"].includes(first.kind) ? landed.host : target.host;
  const name = checkName(named);
  // A hosted shop shares its host's domain, whose age says nothing about the shop.
  const age = landed.hosted ? ({ days: null, gap: "hosted" } as const) : await domainAge(landed.host, network);
  const answered = https !== "unknown";
  // A site that answers has a name, whatever the registry says. Its record is just missing.
  const gap = age.gap === "unregistered" && answered ? "no-date" : age.gap;
  const learned = answered || age.days !== null || gap === "unregistered";
  const read = page !== null && page.status < 400 && page.text.length > 0;
  const facts = read ? readPage(page!.text) : null;
  const found = (key: keyof PageFacts): Status => (facts?.[key] ? "good" : "unknown");

  return {
    ok: true,
    report: {
      host: target.display,
      leadsTo: moved ? landed.display : null,
      age: {
        status: gap === "unregistered" ? "check" : age.days === null ? "unknown" : age.days < NEW_DAYS ? "check" : "good",
        days: age.days,
        gap,
        ending: landed.host.split(".").at(-1)!,
      },
      name: {
        // A name that copies nobody is only a good sign next to something else we could see.
        status: name.kind === "known" ? "good" : name.kind !== "clear" ? "check" : learned ? "good" : "unknown",
        difference: difference(named, name),
        ...name,
      },
      answered,
      https: { status: https === "on" ? "good" : https === "unknown" ? "unknown" : "check", kind: https },
      page: { read, contact: found("contact"), returns: found("returns"), legal: found("legal") },
    },
  };
}
