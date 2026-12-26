import { describe, expect, it } from "vitest";
import { hostnameOf } from "@/lib/shop/hostname";
import { parseHost } from "@/lib/shop/target";

describe("the site name taken from a pasted link", () => {
  it.each([
    ["https://shop-one.com/order/123?token=SECRET&email=a@b.com", "shop-one.com"],
    ["https://anna:SECRET@shop-one.com:8443/order/123?token=SECRET#SECRET", "shop-one.com"],
    ["shop-one.com/order?token=SECRET", "shop-one.com"],
    ["shop-one.com?token=SECRET", "shop-one.com"],
    ["shop-one.com#SECRET", "shop-one.com"],
    ["shop-one.com:8080/SECRET", "shop-one.com"],
    ["SECRET@shop-one.com", "shop-one.com"],
    ["https://known-shop.com@shop-one.com/", "shop-one.com"],
    ["  HTTPS://WWW.Shop-One.com./a ", "www.shop-one.com"],
    ["https://noël-jouets.fr/SECRET", "xn--nol-jouets-y7a.fr"],
  ])("%j gives %s", (link, host) => {
    expect(hostnameOf(link)).toBe(host);
    expect(parseHost(host).url.href).toBe(`https://${host}/`);
  });

  it.each([
    "", "   ", "SECRET", "https://SECRET/", "https://https://shop-one.com/SECRET", "anna:SECRET@shop-one.com", "shop-one.com%2Forder%3Ftoken=SECRET",
    "look: https://shop-one.com/SECRET", "https://shop-one.com\\SECRET", "ftp://shop-one.com/SECRET", "javascript:SECRET", "data:text/html,SECRET",
    "http://127.0.0.1/SECRET", "http://2130706433", "http://[::1]/SECRET", "4111111111111111", `https://${"a".repeat(3000)}.com`,
  ])("%j gives nothing to send", (link) => expect(hostnameOf(link)).toBeNull());
});

describe("the server", () => {
  it.each([
    "https://shop-one.com", "https://shop-one.com/order/123?token=SECRET", "shop-one.com/", "shop-one.com/order", "shop-one.com?a", "shop-one.com#a",
    "shop-one.com:443", "shop-one.com:8080", "a@shop-one.com", "a:b@shop-one.com", "//shop-one.com", " shop-one.com", "shop-one.com\n", "Shop-One.com",
    "shop-one.com%2Fa", "noël-jouets.fr", "shop-one.com\\a",
  ])("refuses %j, which is more than a host name", (text) => expect(() => parseHost(text)).toThrow());
});
