import { difference } from "@/lib/shop/difference";
import { play } from "./cases";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/check/route";
import { checkShop } from "@/lib/shop/check";
import { hostnameOf } from "@/lib/shop/hostname";
import { checkName, slips } from "@/lib/shop/lookalike";
import { readPage } from "@/lib/shop/page";
import { domainAge, forgetRegistries, type AgeGap } from "@/lib/shop/rdap";
import { knownShops } from "@/lib/shop/shops";
import { fakeNetwork, PUBLIC, redirect, type FakeReply } from "./fake-network";

const IANA = "https://data.iana.org/rdap/dns.json";
const json = (value: unknown, type = "application/rdap+json"): FakeReply => ({ body: JSON.stringify(value), headers: { "content-type": type } });
const registryList = json({ services: [[["com"], ["http://rdap.registry-one.com/", "https://rdap.registry-one.com/com/v1/"]]] }, "application/json");
const names = { "data.iana.org": [PUBLIC], "rdap.registry-one.com": [PUBLIC], "toys-one.com": [PUBLIC], "www.toys-one.com": [PUBLIC], "toys-two.com": [PUBLIC] };
const record = (domain: string) => `https://rdap.registry-one.com/com/v1/domain/${domain}`;
const born = (days: number) => json({ events: [{ eventAction: "last changed", eventDate: "2020-01-01T00:00:00Z" }, { eventAction: "registration", eventDate: new Date(Date.now() - days * 86_400_000 - 1000).toISOString() }] });

beforeEach(forgetRegistries);

describe("names", () => {
  it("never flags a shop's own address", () => {
    for (const { sites, name } of knownShops)
      for (const site of sites) for (const host of [site, `www.${site}`, `help.shop.${site}`]) expect(checkName(host), host).toEqual({ kind: "known", shop: name });
  });

  it.each([
    ["amaz0n.com", "swapped", "Amazon"], ["arnazon.com", "swapped", "Amazon"], ["xn--mazon-3ve.com", "swapped", "Amazon"],
    ["аррӏе.com", "swapped", "Apple"], ["zаlando-promo.com", "swapped", "Zalando"], ["paypaI.com", "close", "PayPal"], ["zalandoo.fr", "close", "Zalando"],
    ["zalnado.it", "close", "Zalando"], ["decatlon.shop", "close", "Decathlon"], ["amazon-winter-sale.com", "extra-words", "Amazon"],
    ["legooutlet.com", "extra-words", "LEGO"], ["soldes-fnac.fr", "extra-words", "Fnac"], ["saldi-zara.it", "extra-words", "Zara"], ["apple-store-promo.com", "extra-words", "Apple"],
    ["amazon.com.orders-one.net", "borrowed", "Amazon"], ["paypal-login.orders-one.net", "borrowed", "PayPal"], ["amazon.shop", "other-ending", "Amazon"], ["leroy-merlin.shop", "other-ending", "Leroy Merlin"],
  ])("%s gives %s", (host, kind, shop) => {
    const signal = checkName(new URL(`https://${host}`).hostname);
    if (host === "paypaI.com") expect(["swapped", "close"]).toContain(signal.kind);
    else expect(signal).toEqual({ kind, shop });
  });

  it("notices mixed alphabets without a known name", () => {
    expect(checkName(new URL("https://jоuеts-bois.fr").hostname)).toEqual({ kind: "mixed-letters" });
  });

  it.each(["toys-one.com", "noël-jouets.fr", "apple-pie-recipes.com", "target-archery.co.uk", "northpole-toys.com", "boulanger-dupont.fr", "pandora-music-school.org", "pumas-in-the-wild.org", "libreria-rossi.it", "мир.com", "mytoys.myshopify.com"])(
    "leaves %s alone",
    (host) => expect(checkName(new URL(`https://${host}`).hostname)).toEqual({ kind: "clear" }),
  );

  it("counts typing slips", () => {
    expect([slips("zalando", "zalnado"), slips("a", ""), slips("fnac", "fnac"), slips("lego", "lgeo2")]).toEqual([1, 1, 0, 2]);
  });
});

describe("domain age", () => {
  it("reads the registration date over HTTPS", async () => {
    const { network, log } = fakeNetwork(names, { [IANA]: registryList, [record("toys-one.com")]: born(12) });
    expect(await domainAge("www.toys-one.com", network)).toEqual({ days: 12, gap: null });
    await domainAge("toys-one.com", network);
    expect(log.filter(({ url }) => url === IANA)).toHaveLength(1);
  });

  it.each<[string, AgeGap, Record<string, FakeReply>]>([
    ["the registry list is down", "no-answer", { [IANA]: { status: 503 } }],
    ["the registry list is broken", "no-answer", { [IANA]: json("nope", "application/json") }],
    ["the registry times out", "no-answer", { [IANA]: registryList, [record("toys-one.com")]: Object.assign(new Error(), { code: "ETIMEDOUT" }) }],
    ["the domain has no record", "unregistered", { [IANA]: registryList, [record("toys-one.com")]: { status: 404 } }],
    ["the record has no date", "no-date", { [IANA]: registryList, [record("toys-one.com")]: json({ events: [] }) }],
    ["the record is strange", "no-date", { [IANA]: registryList, [record("toys-one.com")]: json({ events: [null, { eventAction: "registration", eventDate: "soon" }] }) }],
    ["the registry sends us to a private address", "no-answer", { [IANA]: registryList, [record("toys-one.com")]: redirect("http://169.254.169.254/") }],
  ])("when %s, says %s", async (_, gap, pages) => {
    const { network, log } = fakeNetwork(names, pages);
    expect(await domainAge("toys-one.com", network)).toEqual({ days: null, gap });
    expect(log.every(({ address }) => address === PUBLIC)).toBe(true);
  });

  it("is unknown when the ending has no registry service, or the registry name points inside", async () => {
    const pages = { [IANA]: registryList, [record("toys-one.com")]: born(12) };
    expect(await domainAge("toys-one.it", fakeNetwork(names, pages).network)).toEqual({ days: null, gap: "no-registry" });
    forgetRegistries();
    const inside = fakeNetwork({ ...names, "rdap.registry-one.com": ["10.0.0.5"] }, pages);
    expect(await domainAge("toys-one.com", inside.network)).toEqual({ days: null, gap: "no-answer" });
    expect(inside.log.map(({ url }) => url)).toEqual([IANA]);
  });

  it("is unknown when the registry never answers", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout").mockImplementation(() => {
      const stop = new AbortController();
      setTimeout(() => stop.abort(), 40);
      return stop.signal;
    });
    expect(await domainAge("toys-one.com", fakeNetwork(names, { [IANA]: registryList, [record("toys-one.com")]: "hang" }).network)).toEqual({ days: null, gap: "no-answer" });
    timeout.mockRestore();
  });
});

describe("the characters that differ", () => {
  const show = (host: string) => {
    const { hostname } = new URL(`https://${host}`);
    const found = difference(hostname, checkName(hostname));
    return found && [found.seen, found.usual].map((pieces) => pieces?.map(({ text, mark }) => (mark ? `[${text}]` : text)).join(""));
  };
  it.each([
    ["amaz0n-outlet-sale.fr", "amaz[0]n-outlet-sale.fr", "amaz[o]n"],
    ["www.arnazon.com", "www.a[rn]azon.com", "a[m]azon"],
    ["zаlando-promo.com", "z[а]lando-promo.com", "z[a]lando"],
    ["zalandoo.fr", undefined, "zalando"],
    ["decatlon.shop", "decatlon.shop", "decat[h]lon"],
    ["amazon-winter-sale.com", "amazon-[winter]-[sale].com", undefined],
    ["legooutlet.com", "lego[outlet].com", undefined],
    ["soldes-fnac.fr", "[soldes]-fnac.fr", undefined],
    ["amazon.com.orders-one.net", "amazon.com.[orders-one.net]", undefined],
    ["jоuеts-bois.fr", "j[о]u[е]ts-bois.fr", undefined],
  ])("%s", (host, seen, usual) => {
    const [a, b] = show(host)!;
    if (seen) expect(a).toBe(seen);
    else expect(a).toMatch(/\[o\]/);
    expect(b).toBe(usual);
  });
  it.each(["amazon.com", "amazon.shop", "toys-one.com"])("has nothing to show for %s", (host) => expect(show(host)).toBeNull());
});

describe("real situations", () => {
  it("keeps the copied name first in line when the site is dead or unregistered", async () => {
    const copy = { status: "check", kind: "swapped", shop: "Amazon" };
    expect(await play("lookalike-dead")).toMatchObject({ name: copy, age: { status: "check", days: 40, gap: null }, answered: false });
    expect(await play("unregistered")).toMatchObject({ name: copy, age: { status: "check", days: null, gap: "unregistered", ending: "fr" }, answered: false });
  });
  it("calls nothing a good sign when nothing could be learned", async () => {
    const report = await play("unreachable");
    expect(report).toMatchObject({ age: { gap: "no-registry", ending: "it" }, answered: false });
    expect(JSON.stringify(report)).not.toMatch(/"status":"(good|check)"/);
  });
  it("tells a silent registry from a missing one, and knows a known shop", async () => {
    expect(await play("registry-timeout")).toMatchObject({ age: { status: "unknown", gap: "no-answer" }, name: { status: "good" }, page: { contact: "good" } });
    expect(await play("known")).toMatchObject({ age: { status: "good" }, name: { status: "good", kind: "known", shop: "LEGO" } });
  });
  it("doesn't call a name unregistered when its site answers", async () => {
    const { network } = fakeNetwork(names, { [IANA]: registryList, [record("toys-one.com")]: { status: 404 }, "https://toys-one.com/": { body: "<p>x" } });
    expect(await checkShop("toys-one.com", network)).toMatchObject({ report: { age: { status: "unknown", gap: "no-date" } } });
  });
});

describe("home page", () => {
  it.each([
    ["en", `<a href="/pages/contact">Contact us</a><a href="/refund-policy">Refunds</a><a href="/terms">Terms</a>`],
    ["fr", `<a href="/x">Nous contacter</a><a href="/y">Retours et remboursements</a><a href="/z">Mentions l&eacute;gales</a>`],
    ["it", `<a href="/x">Contatti</a><a href="/y">Resi e diritto di recesso</a><footer>P.IVA 00000000000</footer>`],
    ["it", `<a href="mailto:x@toys-one.it">Scrivici</a><a href="/resi"><img></a><p>Partita IVA 00000000000</p>`],
  ])("finds contact, returns and legal details in %s", (_, html) => {
    expect(readPage(html)).toEqual({ contact: true, returns: true, legal: true, parked: false });
  });

  it.each([
    "Returns & Exchanges", "Free returns", "Shipping and returns", "Return policy", "Refund policy", "Retours gratuits", "Livraison et retours", "Politique de retour", "Resi e rimborsi", "Diritto di recesso",
  ])("knows that %s is about returns", (text) => expect(readPage(`<a href="/x">${text}</a>`).returns).toBe(true));

  it.each(["Star returns to the stage", "Snow returns tonight", "Retour en haut", "Retour à l’accueil", "In return for peace"])(
    "knows that %s is not",
    (text) => expect(readPage(`<a href="/news/12">${text}</a>`).returns).toBe(false),
  );

  it("ignores scripts and comments, and survives broken or hostile pages", () => {
    const none = { contact: false, returns: false, legal: false, parked: false };
    expect(readPage(`<script>var a='<a href="/contact">returns</a> siret'</script><!-- <a href="/legal">x</a> --><p>Toys</p>`)).toEqual(none);
    expect(readPage("<a href='%E0%A4%A'>x<a<<<>")).toEqual(none);
  });

  it.each([
    ["open links", "<a href='/a'>"], ["open boxes", "<div>"], ["attributes", "<div><a "], ["spaces", "p  "], ["half words", "return polic "],
    ["closed links", "<a href='/contac'>p i</a>"], ["dashes", "<a href='/--------'>"], ["entities", "&amp;&eacute"], ["comments", "<!--"],
  ])("reads a full-size page of %s quickly", (_, piece) => {
    const page = piece.repeat(Math.floor(1_000_000 / piece.length));
    const nested = "<div>".repeat(390) + "</p>".repeat(240_000);
    const start = performance.now();
    readPage(page);
    readPage(nested);
    expect(performance.now() - start).toBeLessThan(2500);
  });
});

describe("the whole check", () => {
  const site = "https://toys-one.com/";
  const base = { [IANA]: registryList, [record("toys-one.com")]: born(12), [record("toys-two.com")]: born(4000) };

  it("reports each sign on its own", async () => {
    const { network } = fakeNetwork(names, { ...base, [site]: { body: `<a href="/contact">Contact</a><script>alert(1)</script>` } });
    expect(await checkShop("toys-one.com", network)).toEqual({
      ok: true,
      report: {
        host: "toys-one.com", leadsTo: null, parked: false, age: { status: "check", days: 12, gap: null, ending: "com" }, name: { status: "good", kind: "clear", difference: null },
        answered: true,
        https: { status: "good", kind: "on" }, page: { read: true, contact: "good", returns: "unknown", legal: "unknown" },
      },
    });
  });

  it("never sends the rest of a link to the shop or the registry", async () => {
    const link = "https://anna:hunter2@toys-one.com:8443/order/123?token=SECRET&email=a@b.com#part";
    const { network, log } = fakeNetwork(names, { ...base, [site]: { body: "<p>x" } });
    expect(await checkShop(hostnameOf(link)!, network)).toMatchObject({ ok: true });
    expect(log.map(({ url }) => url).sort()).toEqual([IANA, record("toys-one.com"), site].sort());
    expect(JSON.stringify(log)).not.toMatch(/anna|hunter2|8443|order|123|SECRET|token|a@b|part/);

    // Second line of defense: the full link itself opens nothing at all.
    const direct = fakeNetwork(names, { ...base, [site]: { body: "<p>x" } });
    expect(await checkShop(link, direct.network)).toEqual({ ok: false, error: "invalid" });
    expect(direct.log).toEqual([]);
  });

  it("opens only the home page, on both schemes, and still follows its redirects", async () => {
    const { network, log } = fakeNetwork(names, { ...base, "http://toys-one.com/": redirect("/fr/home?x=1"), "http://toys-one.com/fr/home?x=1": { body: "<p>x" } });
    expect(await checkShop("toys-one.com", network)).toMatchObject({ report: { page: { read: true } } });
    expect(log.map(({ url }) => url).filter((url) => url.includes("//toys-one.com"))).toEqual([site, "http://toys-one.com/", "http://toys-one.com/fr/home?x=1"]);
  });

  it("describes the site an address really leads to", async () => {
    const { network } = fakeNetwork(names, { ...base, [site]: redirect("https://toys-two.com/"), "https://toys-two.com/": { body: "<p>x" } });
    expect(await checkShop("toys-one.com", network)).toMatchObject({ report: { leadsTo: "toys-two.com", age: { days: 4000, status: "good" } } });
  });

  it("falls back to an unencrypted page, and says so", async () => {
    const { network } = fakeNetwork(names, { ...base, "http://toys-one.com/": { body: "<p>x" } });
    expect(await checkShop("toys-one.com", network)).toMatchObject({ report: { https: { kind: "off", status: "check" } } });
    const bad = fakeNetwork(names, { ...base, [site]: Object.assign(new Error(), { code: "ERR_TLS_CERT_ALTNAME_INVALID" }) });
    expect(await checkShop("toys-one.com", bad.network)).toMatchObject({ report: { https: { kind: "untrusted" }, page: { read: false } } });
  });

  it("treats a page it can't read as unknown, never as bad", async () => {
    const { network } = fakeNetwork(names, { ...base, [site]: { status: 403, body: "<a href='/contact'>Contact</a>" } });
    expect(await checkShop("toys-one.com", network)).toMatchObject({
      report: { https: { status: "good" }, page: { read: false, contact: "unknown", returns: "unknown", legal: "unknown" } },
    });
  });

  it("refuses private targets, straight away or after a redirect", async () => {
    expect(await checkShop("169.254.169.254", fakeNetwork({}).network)).toEqual({ ok: false, error: "invalid" });
    expect(await checkShop("toys-one.com", fakeNetwork({ "toys-one.com": ["127.0.0.1"] }).network)).toEqual({ ok: false, error: "invalid" });
    expect(await checkShop("toys-one.com", fakeNetwork(names, { [site]: redirect("http://10.0.0.1/") }).network)).toEqual({ ok: false, error: "invalid" });
    // A name that leads nowhere still gets a report, so a copied name is never hidden.
    expect(await checkShop("toys-three.com", fakeNetwork(names).network)).toMatchObject({ ok: true, report: { answered: false } });
  });
});

describe("the endpoint", () => {
  const post = (body: BodyInit, headers: Record<string, string> = {}) =>
    POST(new Request("https://site.test/api/check", { method: "POST", body, headers: { "content-type": "application/json", ...headers } }));

  it("refuses bad requests and full links, without repeating or logging them", async () => {
    const output = (["log", "info", "warn", "error", "debug"] as const).map((method) => vi.spyOn(console, method));
    const inside = "zorblat-quimby.internal";
    const secret = "http://zorblat-quimby.internal/private?token=vexelroy";
    const replies = [
      await post(JSON.stringify({ host: secret })), await post(JSON.stringify({ host: inside })),
      await post(JSON.stringify({ host: "https://zorblat-quimby.com/order?token=vexelroy" })), await post(JSON.stringify({ link: "zorblat-quimby.com" })),
      await post("{"), await post("null"), await post(JSON.stringify({ host: 5 })),
      await post(JSON.stringify({ host: "x".repeat(5000) })),
      await post(JSON.stringify({ host: secret }), { "sec-fetch-site": "cross-site" }),
      await post(JSON.stringify({ host: secret }), { "content-type": "text/plain" }),
    ];
    expect(replies.map(({ status }) => status)).toEqual([422, 422, 422, 400, 400, 400, 400, 400, 403, 415]);
    for (const reply of replies) {
      expect(reply.headers.get("cache-control")).toBe("no-store");
      expect(await reply.text()).not.toMatch(/zorblat|vexelroy|internal/);
    }
    for (const spy of output) {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    }
  });
});
