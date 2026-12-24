import { beforeEach, describe, expect, it } from "vitest";
import { checkShop } from "@/lib/shop/check";
import { readPage } from "@/lib/shop/page";
import { isParkingService } from "@/lib/shop/parked";
import { forgetRegistries } from "@/lib/shop/rdap";
import { play } from "./cases";
import { fakeNetwork, PUBLIC, redirect, type FakeReply } from "./fake-network";

const parked = (html: string, host = "toys-one.com") => readPage(html, host).parked;
const page = (title: string, body: string) => `<html><head><title>${title}</title></head><body>${body}</body></html>`;

describe("a parked page", () => {
  it.each([
    ["en", page("toys-one.com", "<h1>This domain has expired</h1><p>Is it yours? Log in to keep it.</p>")],
    ["en", page("Welcome", "<p>This domain name is for&nbsp;sale.</p>")],
    ["en", page("toys-one.com is for sale", "<p>Get a price in 24 hours.</p>")],
    ["en", page("", "<h1>The domain <b>toys-one.com</b> may be for sale</h1>")],
    ["en", page("toys-one.com - This website is for sale! - toys Resources and Information.", "")],
    ["en", page("Toys", "<p>This web page is parked.</p>")],
    ["en, two weaker clues", page("Toys", "<p>Domain for sale</p><button>Make an offer</button>")],
    ["fr", page("toys-one.com", "<h1>Ce nom de domaine a expir&eacute;</h1>")],
    ["fr", page("Bienvenue", "<p>Ce domaine est peut-être à vendre</p>")],
    ["fr", page("Bienvenue", "<a href='/x'>Acheter ce nom de domaine</a>")],
    ["fr, two weaker clues", page("Jouets", "<p>Nom de domaine à vendre</p><p>Recherches associées</p>")],
    ["it", page("toys-one.com", "<h1>Questo dominio è scaduto</h1>")],
    ["it", page("Benvenuto", "<p>Questo dominio è in vendita</p>")],
    ["it", page("Benvenuto", "<p>Questo dominio &egrave; gi&agrave; registrato</p>")],
    ["it, two weaker clues", page("Giochi", "<p>Dominio in vendita</p><p>Ricerche correlate</p>")],
  ])("is noticed (%s) %#", (_, html) => expect(parked(html)).toBe(true));

  it.each([
    ["a script that jumps to the sales page", `<html><head><script>window.onload=function(){window.location.href="/lander"}</script></head></html>`],
    ["a refresh to a parking service", `<meta http-equiv="refresh" content="0; url=https://www.sedo.com/search/details/?domain=toys-one.com">`],
    ["one frame with a parking service", `<title></title><frameset><frame src="https://www.hugedomains.com/x"></frameset>`],
  ])("is noticed behind %s", (_, html) => expect(parked(html)).toBe(true));
});

describe("an ordinary page", () => {
  const cards = ["snow-toys.com", "sled-shop.fr", "winter-books.net", "red-scarf.org"].map((name) => `<li>${name} <a href="/buy">Buy this domain</a> Make an offer</li>`).join("");
  it.each([
    ["a shop that sells names", page("Domain names for sale", `<h1>Premium domains for sale</h1><ul>${cards}</ul><a href="/c">Contact</a>`)],
    ["a registrar", page("Register a domain name", "<p>Find your domain name. Renew your domain in one click. Domains from 9 a year.</p>")],
    ["a French registrar", page("Noms de domaine", "<p>Achetez un nom de domaine. Renouvelez votre nom de domaine en ligne.</p>")],
    ["an Italian registrar", page("Domini", "<p>Registra un dominio. Rinnova il dominio quando vuoi.</p>")],
    ["products for sale", page("Toys-one.com: wooden toys for sale", "<p>This sled is for sale. Trains for sale. Related searches: dolls</p>")],
    ["French products", page("Jouets en vente", "<p>Cette luge est à vendre. Ce jouet est en vente. Recherches associées</p>")],
    ["Italian products", page("Giocattoli in vendita", "<p>Questo trenino è in vendita. Ricerche correlate</p>")],
    ["a winery", page("Domaine de la Neige", "<p>Les vins du domaine en vente ici. Ce domaine est ouvert le samedi.</p>")],
    ["an expired offer", page("Toys", "<p>This offer has expired. Parked cars must leave by noon.</p>")],
    ["a name that isn't for sale", page("Toys", "<p>This domain is not for sale.</p>")],
    ["a long article about names", page("Old names, new owners", `<p>The page said: this domain is for sale.</p>${"<p>What happens when an address changes hands is worth a look.</p>".repeat(120)}`)],
    ["one weaker clue", page("Toys", "<p>This website is for sale</p>")],
    ["words inside a script", page("Toys", `<p>Wooden toys and sleds for everyone</p><script>var a="this domain is for sale";location.href="/lander"</script>`)],
    ["an empty app page", `<title>Toys</title><div id="root"></div><script>window.location.href="/en"</script>`],
    ["a frame with a video", page("Toys", `<iframe src="https://video-one.com/x"></iframe>`)],
  ])("is left alone: %s", (_, html) => expect(parked(html)).toBe(false));
});

describe("the check of a parked name", () => {
  const born = (days: number): FakeReply => ({ body: JSON.stringify({ events: [{ eventAction: "registration", eventDate: new Date(Date.now() - days * 86_400_000 - 1000).toISOString() }] }), headers: { "content-type": "application/rdap+json" } });
  const names = Object.fromEntries(["data.iana.org", "rdap.registry-one.com", "toys-one.com", "www.hugedomains.com", "hugedomains.com", "forsale.godaddy.com"].map((name) => [name, [PUBLIC]]));
  const record = (name: string) => `https://rdap.registry-one.com/domain/${name}`;
  const base = {
    "https://data.iana.org/rdap/dns.json": { body: JSON.stringify({ services: [[["com"], ["https://rdap.registry-one.com/"]]] }), headers: { "content-type": "application/json" } },
    [record("toys-one.com")]: born(9000),
    [record("hugedomains.com")]: born(9000),
  };
  const run = (pages: Record<string, FakeReply>, link = "toys-one.com") => checkShop(link, fakeNetwork(names, { ...base, ...pages }).network);
  beforeEach(forgetRegistries);

  it("never calls its age or its links a good sign", async () => {
    expect(await play("parked")).toMatchObject({ parked: true, age: { status: "unknown", days: null, gap: "parked" }, page: { contact: "unknown" } });
  });

  it("still mentions that a parked name is new", async () => {
    expect(await run({ [record("toys-one.com")]: born(12), "https://toys-one.com/": { body: "This domain is for sale" } })).toMatchObject({ report: { parked: true, age: { status: "check", days: 12 } } });
  });

  it.each<[string, string, FakeReply]>([
    ["that answers", "https://www.hugedomains.com/x?d=toys-one.com", { body: "<p>Hello" }],
    ["that refuses us", "https://forsale.godaddy.com/forsale/toys-one.com", { status: 403, body: "Access denied" }],
    ["that stays silent", "https://www.hugedomains.com/", Object.assign(new Error(), { code: "ECONNRESET" })],
  ])("recognizes a redirect to a parking service %s", async (_, to, reply) => {
    expect(await run({ "https://toys-one.com/": redirect(to), [to]: reply })).toMatchObject({ report: { parked: true, age: { status: "unknown", days: null, gap: "parked" } } });
  });

  it("looks behind a broken certificate, for this clue only", async () => {
    const broken = Object.assign(new Error(), { code: "ERR_TLS_CERT_ALTNAME_INVALID" });
    const look = (body: string) => run({ "https://toys-one.com/": broken, "http://toys-one.com/": { body } });
    expect(await look("This domain is for sale")).toMatchObject({ report: { parked: true, age: { gap: "parked" }, https: { status: "check", kind: "untrusted" } } });
    expect(await look('<a href="/contact">Contact</a>')).toMatchObject({ report: { parked: false, age: { status: "good" }, https: { kind: "untrusted" }, page: { read: false, contact: "unknown" } } });
    const { network, log } = fakeNetwork(names, { ...base, "https://toys-one.com/": broken, "http://toys-one.com/": redirect("http://169.254.169.254/") });
    expect(await checkShop("toys-one.com", network)).toMatchObject({ report: { parked: false } });
    expect(log.every(({ address }) => address === PUBLIC)).toBe(true);
  });

  it("leaves the parking service itself alone", async () => {
    expect(await run({ "https://hugedomains.com/": redirect("https://www.hugedomains.com/"), "https://www.hugedomains.com/": { body: "<p>Names for every idea" } }, "hugedomains.com")).toMatchObject({ report: { parked: false, age: { status: "good" } } });
  });

  it("sends only a yes or no, never words from the page", async () => {
    const result = await run({ "https://toys-one.com/": { body: "<title>zorblat</title>This domain has expired, vexelroy" } });
    expect(result).toMatchObject({ report: { parked: true } });
    expect(JSON.stringify(result)).not.toMatch(/zorblat|vexelroy|expired/);
  });

  it("knows whole names only", () => {
    expect(["sedo.com", "www.sedo.com", "forsale.godaddy.com"].map(isParkingService)).toEqual([true, true, true]);
    expect(["notsedo.com", "sedo.com.toys-one.net", "www.godaddy.com"].map(isParkingService)).toEqual([false, false, false]);
  });
});
