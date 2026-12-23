import { domainToUnicode } from "node:url";
import { parse } from "tldts";
import { knownShops, type KnownShop } from "./shops";

export type NameSignal =
  | { kind: "known" | "other-ending" | "swapped" | "close" | "extra-words" | "borrowed"; shop: string }
  | { kind: "mixed-letters" | "clear" };

/** Letters from other alphabets, and signs, that look like Latin letters. */
const TWINS: Record<string, string> = {
  а: "a", ɑ: "a", α: "a", в: "b", ь: "b", с: "c", ϲ: "c", ԁ: "d", ɗ: "d", е: "e", ё: "e", є: "e", ε: "e", ҽ: "e",
  ɡ: "g", һ: "h", н: "h", і: "i", ї: "i", ι: "i", ı: "i", ј: "j", к: "k", κ: "k", ӏ: "l", ł: "l", ⅼ: "l", м: "m",
  п: "n", η: "n", ո: "n", о: "o", ο: "o", σ: "o", օ: "o", ø: "o", р: "p", ρ: "p", ԛ: "q", г: "r", ѕ: "s", ꜱ: "s",
  т: "t", τ: "t", υ: "u", ս: "u", ν: "v", ѵ: "v", ԝ: "w", ш: "w", ω: "w", х: "x", χ: "x", у: "y", γ: "y", ỿ: "y",
  ᴢ: "z", ß: "b",
  "0": "o", "1": "l", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b",
};

const letters = (text: string) =>
  [...text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "")].map((c) => TWINS[c] ?? c).join("");

/** What a name looks like at a glance: twins replaced, "rn" read as "m", "vv" as "w", i and l alike. */
export const glance = (text: string) =>
  letters(text).replace(/[-_]/g, "").replace(/rn/g, "m").replace(/vv/g, "w").replace(/i/g, "l");

/** Number of typing slips between two words: added, missing, changed or swapped letters. */
export function slips(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) rows[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      rows[i]![j] = Math.min(
        rows[i - 1]![j]! + 1,
        rows[i]![j - 1]! + 1,
        rows[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        rows[i]![j] = Math.min(rows[i]![j]!, rows[i - 2]![j - 2]! + 1);
    }
  return rows[a.length]![b.length]!;
}

/** Words that copies add around a shop's name. */
const EXTRA = new Set(
  `shop shops store stores outlet sale sales official online promo promos promotion deal deals discount discounts cheap
  clearance black friday blackfriday christmas xmas gift gifts giftcard giveaway free win reward rewards prize best
  support help service services secure security login signin account verify verification payment pay refund delivery
  parcel tracking order orders usa uk us eu france italia italy europe fr it
  boutique magasin soldes solde officiel officielle promotions destockage noel cadeau cadeaux livraison colis suivi
  compte connexion remboursement aide client clients
  negozio negozi saldi saldo sconti sconto offerte offerta ufficiale natale regalo regali spedizione pacco assistenza
  accesso rimborso conto italiana`.split(/\s+/),
);

/** The full address counts, because a few real ones sit under somebody else's ending, like amazon.com.be. */
const isSite = (shop: KnownShop, host: string) => shop.sites.some((site) => host === site || host.endsWith(`.${site}`));

function isMixed(label: string): boolean {
  const scripts = [/\p{Script=Latin}/u, /\p{Script=Cyrillic}/u, /\p{Script=Greek}/u, /\p{Script=Armenian}/u, /\p{Script=Cherokee}/u];
  return scripts.filter((script) => script.test(label)).length > 1;
}

/** Compares a host name with the shops people know. Reads the name only, contacts nobody. */
export function checkName(host: string): NameSignal {
  const { domain, domainWithoutSuffix, subdomain } = parse(host, { allowPrivateDomains: true });
  if (!domain || !domainWithoutSuffix) return { kind: "clear" };

  const owner = knownShops.find((shop) => isSite(shop, host));
  if (owner) return { kind: "known", shop: owner.name };

  const label = domainToUnicode(domainWithoutSuffix) || domainWithoutSuffix;
  const simple = label.toLowerCase();
  const joined = simple.replace(/-/g, "");
  const parts = simple.split("-").filter(Boolean);

  // The very same name, with another ending or a hyphen. Often a real local site we don't list.
  const bare = (name: string) => name.replace(/-/g, "");
  const same = knownShops.find((shop) => joined === bare(shop.label));
  if (same) return { kind: "other-ending", shop: same.name };

  // Same look, different letters: amaz0n, or a Cyrillic letter in the middle.
  const twin = knownShops.find(
    ({ label: name }) =>
      name.length > 3 && [simple, ...parts].some((part) => bare(part) !== bare(name) && glance(part) === glance(name)),
  );
  if (twin) return { kind: "swapped", shop: twin.name };

  if (isMixed(label)) return { kind: "mixed-letters" };

  // The known name plus sales words: zara-outlet-sale, amazonshop, promo-fnac.
  const extra = knownShops.find(({ label: name, common }) => {
    if (parts.includes(name)) {
      const others = parts.filter((part) => part !== name);
      return common || name.length < 4 ? others.every((word) => EXTRA.has(word)) : others.length > 0;
    }
    if (name.length < 4) return false;
    const rest = joined.startsWith(name) ? joined.slice(name.length) : joined.endsWith(name) ? joined.slice(0, -name.length) : "";
    return EXTRA.has(rest);
  });
  if (extra) return { kind: "extra-words", shop: extra.name };

  // One slip away from a name long enough for that to mean something.
  const near = knownShops.find(
    ({ label: name, common }) =>
      !common && name.length >= 6 && slips(letters(joined), name) <= (name.length >= 10 ? 2 : 1),
  );
  if (near) return { kind: "close", shop: near.name };

  // The known name in front of somebody else's domain: amazon.com.orders-help.net.
  const front = (subdomain ?? "").split(".").flatMap((part) => (domainToUnicode(part) || part).toLowerCase().split("-"));
  const borrowed = knownShops.find(
    ({ label: name, common }) => !common && name.length > 3 && front.some((part) => glance(part) === glance(name)),
  );
  if (borrowed) return { kind: "borrowed", shop: borrowed.name };

  return { kind: "clear" };
}
