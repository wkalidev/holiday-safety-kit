import { parse } from "tldts";
import { domainToUnicode } from "node:url";
import { glance, type NameSignal } from "./lookalike";
import { knownShops } from "./shops";

export type Piece = { text: string; mark: boolean };
/** The address with the odd characters marked, and the usual spelling when there is one. */
export type Difference = { seen: Piece[]; usual: Piece[] | null };

/** Names that imitate a known shop. The warning for these comes first and is the largest. */
export const COPIED = ["swapped", "close", "extra-words", "borrowed", "mixed-letters"] as const;
export const isCopied = (kind: NameSignal["kind"]) => (COPIED as readonly string[]).includes(kind);

/** Positions that changed between two words, found by walking back through the shortest list of edits. */
function changes(a: string[], b: string[]): [Set<number>, Set<number>] {
  const cost = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      cost[i]![j] = Math.min(cost[i - 1]![j]! + 1, cost[i]![j - 1]! + 1, cost[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  const inA = new Set<number>();
  const inB = new Set<number>();
  let [i, j] = [a.length, b.length];
  while (i || j) {
    const same = i > 0 && j > 0 && a[i - 1] === b[j - 1];
    if (i && j && cost[i]![j] === cost[i - 1]![j - 1]! + (same ? 0 : 1)) {
      i--;
      j--;
      if (!same) {
        inA.add(i);
        inB.add(j);
      }
    } else if (i && cost[i]![j] === cost[i - 1]![j]! + 1) inA.add(--i);
    else inB.add(--j);
  }
  return [inA, inB];
}

function pieces(text: string[], marked: (index: number) => boolean): Piece[] {
  const out: Piece[] = [];
  text.forEach((character, i) => {
    const mark = marked(i);
    const last = out.at(-1);
    if (last?.mark === mark) last.text += character;
    else out.push({ text: character, mark });
  });
  return out;
}

const isLatin = (character: string) => !/\p{L}/u.test(character) || /\p{Script=Latin}/u.test(character);

export function difference(host: string, name: NameSignal): Difference | null {
  if (!isCopied(name.kind)) return null;
  const { domain, domainWithoutSuffix } = parse(host, { allowPrivateDomains: true });
  if (!domain || !domainWithoutSuffix) return null;
  const whole = [...(domainToUnicode(host) || host)];
  const label = [...(domainToUnicode(domainWithoutSuffix) || domainWithoutSuffix)];
  const start = whole.length - [...(domainToUnicode(domain) || domain)].length;

  if (name.kind === "mixed-letters") {
    const latin = label.some((c) => /\p{Script=Latin}/u.test(c));
    return { seen: pieces(whole, (i) => i >= start && i < start + label.length && latin && !isLatin(whole[i]!)), usual: null };
  }
  const usual = knownShops.find((shop) => "shop" in name && shop.name === name.shop)?.label;
  if (!usual) return null;
  // The owner is what comes last, so that is the part to look at.
  if (name.kind === "borrowed") return { seen: pieces(whole, (i) => i >= start), usual: null };

  if (name.kind === "extra-words") {
    const at = label.join("").indexOf(usual);
    const from = start + (at < 0 ? 0 : at);
    return { seen: pieces(whole, (i) => i >= start && i < start + label.length && whole[i] !== "-" && (i < from || i >= from + usual.length)), usual: null };
  }

  // The word that looks like the shop's name: the whole name, or one part between hyphens.
  let [from, word] = [0, label];
  if (name.kind === "swapped" && glance(label.join("")) !== glance(usual)) {
    let offset = 0;
    for (const part of label.join("").split("-")) {
      if (glance(part) === glance(usual)) [from, word] = [offset, [...part]];
      offset += [...part].length + 1;
    }
  }
  const [inWord, inUsual] = changes(word, [...usual]);
  return { seen: pieces(whole, (i) => inWord.has(i - start - from)), usual: pieces([...usual], (i) => inUsual.has(i)) };
}
