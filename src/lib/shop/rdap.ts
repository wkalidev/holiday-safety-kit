import { parse } from "tldts";
import { guardedFetch, type Network } from "./guarded-fetch";

const BOOTSTRAP = new URL("https://data.iana.org/rdap/dns.json");
const DAY = 86_400_000;

let cached: { at: number; services: Map<string, URL> } | null = null;
export const forgetRegistries = () => void (cached = null);

/** IANA's public list of which registry answers for which ending. */
async function registries(network?: Network): Promise<Map<string, URL>> {
  if (cached && Date.now() - cached.at < DAY) return cached.services;
  const { status, text } = await guardedFetch(BOOTSTRAP, { accept: ["application/json"], network });
  if (status !== 200) throw new Error("Registry list unavailable");
  const services = new Map<string, URL>();
  for (const [endings, urls] of (JSON.parse(text) as { services: [string[], string[]][] }).services) {
    const secure = urls.find((url) => url.startsWith("https://"));
    if (secure) for (const ending of endings) services.set(ending.toLowerCase(), new URL(secure.replace(/\/?$/, "/")));
  }
  cached = { at: Date.now(), services };
  return services;
}

/** Why there is no date: no public registry for this ending, no answer from it, no record of the name, or a record without a date. */
export type AgeGap = "no-registry" | "no-answer" | "unregistered" | "no-date";
export type DomainAge = { days: number; gap: null } | { days: null; gap: AgeGap };

const unknown = (gap: AgeGap): DomainAge => ({ days: null, gap });

/** Days since the domain was registered, or the reason why nobody can tell. Never throws. */
export async function domainAge(host: string, network?: Network): Promise<DomainAge> {
  try {
    const { domain, publicSuffix } = parse(host, { allowPrivateDomains: false });
    if (!domain || !publicSuffix) return unknown("no-registry");
    const base = (await registries(network)).get(publicSuffix.split(".").at(-1)!);
    if (!base) return unknown("no-registry");
    const { status, text } = await guardedFetch(new URL(`domain/${encodeURIComponent(domain)}`, base), {
      accept: ["application/rdap+json", "application/json"],
      network,
    });
    // The registry did answer: it has no such name.
    if (status === 404) return unknown("unregistered");
    if (status !== 200) return unknown("no-answer");
    const { events } = JSON.parse(text) as { events?: { eventAction?: unknown; eventDate?: unknown }[] };
    if (!Array.isArray(events)) return unknown("no-date");
    const date = events.find((event) => event?.eventAction === "registration")?.eventDate;
    const days = Math.floor((Date.now() - Date.parse(String(date))) / DAY);
    return Number.isFinite(days) && days >= 0 ? { days, gap: null } : unknown("no-date");
  } catch {
    return unknown("no-answer");
  }
}
