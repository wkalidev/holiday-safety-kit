import { checkShop, type ShopReport } from "@/lib/shop/check";
import { forgetRegistries } from "@/lib/shop/rdap";
import { fakeNetwork, PUBLIC, type FakeReply } from "./fake-network";

const json = (value: unknown, status = 200, type = "application/rdap+json"): FakeReply => ({ status, body: JSON.stringify(value), headers: { "content-type": type } });
const born = (days: number) => json({ events: [{ eventAction: "registration", eventDate: new Date(Date.now() - days * 86_400_000 - 1000).toISOString() }] });
const registry = { "https://data.iana.org/rdap/dns.json": json({ services: [[["com", "fr"], ["https://rdap.registry-one.com/"]]] }, 200, "application/json") };
const record = (domain: string) => `https://rdap.registry-one.com/domain/${domain}`;
const gone = Object.assign(new Error(), { code: "ETIMEDOUT" });
const shopPage = { body: '<a href="/contact">Contact</a><a href="/returns">Returns</a><a href="/terms">Terms</a>' };

/** The situations people really meet, played on an invented network. */
const cases = {
  "lookalike-dead": { link: "amaz0n-outlet-sale.fr", pages: { [record("amaz0n-outlet-sale.fr")]: born(40) }, up: true },
  unregistered: { link: "amaz0n-outlet-sale.fr", pages: { [record("amaz0n-outlet-sale.fr")]: json({ errorCode: 404 }, 404) }, up: false },
  unreachable: { link: "toys-one.it", pages: {}, up: true },
  "registry-timeout": { link: "toys-one.com", pages: { [record("toys-one.com")]: gone, "https://toys-one.com/": shopPage }, up: true },
  parked: { link: "toys-one.com", pages: { [record("toys-one.com")]: born(9_000), "https://toys-one.com/": { body: '<title>toys-one.com</title><p>This domain has expired.</p><a href="/contact">Contact</a>' } }, up: true },
  known: { link: "lego.com", pages: { [record("lego.com")]: born(11_000), "https://lego.com/": shopPage }, up: true },
} satisfies Record<string, { link: string; pages: Record<string, FakeReply>; up: boolean }>;
export type Case = keyof typeof cases;
export const caseNames = Object.keys(cases) as Case[];

export async function play(name: Case): Promise<ShopReport> {
  const { link, pages, up } = cases[name];
  forgetRegistries();
  const names = { "data.iana.org": [PUBLIC], "rdap.registry-one.com": [PUBLIC], ...(up && { [link]: [PUBLIC] }) };
  const result = await checkShop(link, fakeNetwork(names, { ...registry, ...pages }).network);
  if (!result.ok) throw new Error(result.error);
  return result.report;
}
