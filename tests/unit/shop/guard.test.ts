import http from "node:http";
import type { AddressInfo } from "node:net";
import { Readable } from "node:stream";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { isPublicAddress } from "@/lib/shop/address";
import { guardedFetch, MAX_BYTES, pinnedRequest, type FetchFailure } from "@/lib/shop/guarded-fetch";
import { hostnameOf } from "@/lib/shop/hostname";
import { parseHost } from "@/lib/shop/target";
import { fakeNetwork, PUBLIC, redirect } from "./fake-network";

const accept = ["text/html"];
const SITE = "https://toys-one.com/";
/** What happens to a pasted link: the page keeps the name, then the server checks it. */
const parse = (link: string) => parseHost(hostnameOf(link) ?? "");
const why = (work: Promise<unknown>) => work.then(() => "ok", (error: FetchFailure) => error.reason);

describe("addresses", () => {
  it.each([
    "0.0.0.0", "10.0.0.1", "100.64.0.1", "100.100.100.200", "127.0.0.1", "127.255.255.254", "168.63.129.16",
    "169.254.169.254", "172.16.0.1", "172.31.255.255", "192.0.0.192", "192.0.2.1", "192.88.99.1", "192.168.1.1",
    "198.18.0.1", "198.51.100.1", "203.0.113.1", "224.0.0.1", "239.255.255.255", "240.0.0.1", "255.255.255.255",
    "::", "::1", "::ffff:127.0.0.1", "::ffff:10.0.0.1", "::ffff:169.254.169.254", "::ffff:7f00:1", "::ffff:8.8.8.8",
    "::127.0.0.1", "64:ff9b::a00:1", "64:ff9b:1::1", "100::1", "2001::1", "2001:db8::1", "2002:7f00:1::", "2002:a00:1::1",
    "3fff::1", "fc00::1", "fd00:ec2::254", "fe80::1", "fe80::1%eth0", "fec0::1", "ff02::1", "", "not-an-address", "1.2.3",
  ])("refuses %s", (address) => expect(isPublicAddress(address)).toBe(false));

  it.each(["1.1.1.1", "8.8.8.8", PUBLIC, "172.15.0.1", "172.32.0.1", "2606:4700:4700::1111", "2a00:1450:4007::200e"])(
    "accepts %s",
    (address) => expect(isPublicAddress(address)).toBe(true),
  );
});

describe("links", () => {
  it.each([
    "", "   ", "hello", "shop", "ftp://toys-one.com", "file:///etc/passwd", "javascript:alert(1)", "data:text/html,hi",
    "gopher://toys-one.com", "mailto:a@toys-one.com",
    "https://toys-one.com@127.0.0.1",
    "http://127.0.0.1", "127.0.0.1", "http://127.1", "http://2130706433", "http://0x7f000001", "http://0177.0.0.1",
    "http://0x7f.0.0.1", "http://1.1.1.1", "http://[::1]/", "http://[::ffff:127.0.0.1]/", "http://[2606:4700::1]/",
    "http://①②⑦.⓪.⓪.①/", "http://localhost", "http://localhost.", "http://LOCALHOST:80", "http://app.localhost", "http://router.local",
    "http://metadata.google.internal/", "http://db.internal", "http://nas.lan", "http://printer.home", "http://home.arpa",
    "http://intranet", "http://site.test", "http://site.example", "http://site.invalid", "http://hidden.onion",
    "http://toys-one.notarealending", "https://co.uk", "https://toys one.com", "https://toys-one.com\\@127.0.0.1",
    "https://toys-one.com\nHost: x", `https://${"a".repeat(3000)}.com`,
  ])("refuses %j", (link) => {
    expect(() => parse(link)).toThrow();
    // Nor when somebody calls the server directly.
    expect(() => parseHost(link)).toThrow();
  });

  it.each([
    ["toys-one.com", "toys-one.com", "toys-one.com"],
    ["  HTTPS://WWW.Toys-One.com/a?b=c#d ", "www.toys-one.com", "toys-one.com"],
    ["toys-one.com:443/x", "toys-one.com", "toys-one.com"],
    ["https://user:pass@toys-one.com:8080/x", "toys-one.com", "toys-one.com"],
    ["http://toys-one.com:80", "toys-one.com", "toys-one.com"],
    ["https://shop.toys-one.co.uk", "shop.toys-one.co.uk", "toys-one.co.uk"],
    ["https://noël-jouets.fr", "xn--nol-jouets-u9a.fr", "xn--nol-jouets-u9a.fr"],
  ])("accepts %j", (link, host, domain) => {
    const target = parse(link);
    expect(target.domain).toBe(domain === host ? target.host : domain);
    if (!host.startsWith("xn--")) expect(target.host).toBe(host);
    else expect(target.display).toBe("noël-jouets.fr");
  });

  it("knows a shop on a shared host", () => {
    expect(parse("https://toys.myshopify.com")).toMatchObject({ domain: "toys.myshopify.com", hosted: true });
  });
});

describe("guarded fetch", () => {
  it("reads a page and connects to the address it checked", async () => {
    const { network, log } = fakeNetwork({ "toys-one.com": [PUBLIC] }, { [SITE]: { body: "<p>hi</p>" } });
    expect(await guardedFetch(new URL(SITE), { accept, network })).toMatchObject({ status: 200, text: "<p>hi</p>" });
    expect(log).toHaveLength(1);
    expect(log[0]!.address).toBe(PUBLIC);
    expect(Object.keys(log[0]!.headers).sort()).toEqual(["accept", "accept-encoding", "user-agent"]);
  });

  it.each([["127.0.0.1"], ["10.1.2.3"], ["169.254.169.254"], ["::1"], ["::ffff:192.168.0.1"], ["fd00:ec2::254"], [PUBLIC, "10.0.0.1"]])(
    "never connects when the name points to %s %s",
    async (...addresses) => {
      const { network, log } = fakeNetwork({ "toys-one.com": addresses.filter(Boolean) }, { [SITE]: { body: "secret" } });
      expect(await why(guardedFetch(new URL(SITE), { accept, network }))).toBe("refused");
      expect(log).toEqual([]);
    },
  );

  it.each([
    "http://127.0.0.1/", "http://169.254.169.254/latest/meta-data/", "http://[::1]/", "http://localhost/",
    "http://metadata.google.internal/", "https://inside-one.com/", "file:///etc/passwd", "https://a:b@toys-one.com/x",
    "https://toys-one.com:8443/", "//10.0.0.1/", "http://2130706433/",
  ])("refuses a redirect to %s", async (location) => {
    const { network, log } = fakeNetwork(
      { "toys-one.com": [PUBLIC], "inside-one.com": ["192.168.0.10"] },
      { [SITE]: redirect(location), "https://inside-one.com/": { body: "secret" } },
    );
    expect(await why(guardedFetch(new URL(SITE), { accept, network }))).toBe("refused");
    expect(log).toHaveLength(1);
  });

  it("checks the name again after a redirect to the same host", async () => {
    const { network, log } = fakeNetwork(
      { "toys-one.com": [[PUBLIC], ["127.0.0.1"]] },
      { [SITE]: redirect("/next"), [`${SITE}next`]: { body: "secret" } },
    );
    expect(await why(guardedFetch(new URL(SITE), { accept, network }))).toBe("refused");
    expect(log).toHaveLength(1);
  });

  it("follows three redirects and stops at the fourth", async () => {
    const pages = {
      [SITE]: redirect("/1"), [`${SITE}1`]: redirect("/2"), [`${SITE}2`]: redirect("/3"), [`${SITE}3`]: { body: "end" },
    };
    const names = { "toys-one.com": [PUBLIC] };
    expect(await guardedFetch(new URL(SITE), { accept, network: fakeNetwork(names, pages).network })).toMatchObject({ text: "end" });
    const more = fakeNetwork(names, { ...pages, [`${SITE}3`]: redirect("/4"), [`${SITE}4`]: { body: "too far" } });
    expect(await why(guardedFetch(new URL(SITE), { accept, network: more.network }))).toBe("redirects");
    expect(more.log).toHaveLength(4);
  });

  it("gives up when the name, the server or the body is too slow", async () => {
    const names = { "toys-one.com": [PUBLIC] };
    const slowName = { ...fakeNetwork(names).network, resolve: () => new Promise<never>(() => {}) };
    const slowBody = new Readable({ read() {} });
    slowBody.push("start");
    for (const network of [
      slowName,
      fakeNetwork(names, { [SITE]: "hang" }).network,
      fakeNetwork(names, { [SITE]: { body: slowBody } }).network,
    ])
      expect(await why(guardedFetch(new URL(SITE), { accept, network, timeout: 60 }))).toBe("timeout");
    expect(slowBody.destroyed).toBe(true);
  });

  it("counts the size after unpacking", async () => {
    const big = Buffer.alloc(MAX_BYTES + 1, 97);
    const names = { "toys-one.com": [PUBLIC] };
    for (const [encoding, body] of [["identity", big], ["gzip", gzipSync(big)], ["br", brotliCompressSync(big)]] as const) {
      const { network } = fakeNetwork(names, { [SITE]: { body, headers: { "content-encoding": encoding } } });
      expect(await why(guardedFetch(new URL(SITE), { accept, network })), encoding).toBe("too-large");
    }
    const { network } = fakeNetwork(names, { [SITE]: { body: gzipSync("<p>small</p>"), headers: { "content-encoding": "gzip" } } });
    expect(await guardedFetch(new URL(SITE), { accept, network })).toMatchObject({ text: "<p>small</p>" });
  });

  it("reads HTML only, and refuses broken or unknown packing", async () => {
    const names = { "toys-one.com": [PUBLIC] };
    for (const headers of [{ "content-type": "application/pdf" }, { "content-type": "image/svg+xml" }, { "content-type": "" }, { "content-encoding": "zstd" }] as Record<string, string>[])
      expect(await why(guardedFetch(new URL(SITE), { accept, network: fakeNetwork(names, { [SITE]: { body: "x", headers } }).network }))).toBe("wrong-type");
    const broken = fakeNetwork(names, { [SITE]: { body: "not gzip", headers: { "content-encoding": "gzip" } } });
    expect(await why(guardedFetch(new URL(SITE), { accept, network: broken.network }))).toBe("unreachable");
  });

  it("really connects to the given address, whatever the name says", async () => {
    const server = http.createServer((request, reply) => reply.end(request.headers.host));
    await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
    const { port } = server.address() as AddressInfo;
    try {
      const reply = await pinnedRequest(
        new URL(`http://name-that-does-not-exist.invalid:${port}/`),
        { address: "127.0.0.1", family: 4 }, {}, AbortSignal.timeout(2000),
      );
      let text = "";
      for await (const chunk of reply.body) text += chunk;
      expect(text).toBe(`name-that-does-not-exist.invalid:${port}`);
    } finally {
      server.close();
    }
  });
});
