import { Parser } from "htmlparser2";
import { looksParked } from "./parked";

export type PageFacts = { contact: boolean; returns: boolean; legal: boolean; parked: boolean };

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/g, " ")
    .replace(/[\s_/.&,-]+/g, " ")
    .toLowerCase();

// English, French, Italian, then a few words in Spanish and German.
const CONTACT = /\b(contact|contacts|contact us|customer service|customer care|help cent(er|re)|contactez|nous contacter|service client|contatti|contattaci|assistenza clienti|servizio clienti|contacto|kontakt)\b/;
const RETURNS = /^(free |easy |my |your |our |start a |make a |online )?returns?( (and|policy|center|centre|info|information|exchanges?|refunds?|help|portal)\b.*)?$|\b(and|delivery|shipping|help|policies|pages|exchanges) returns?$|\b(refunds?|(return|returns|exchange) policy|retours|retour (produit|article|colis|gratuit)|(politique|conditions) de retour|remboursements?|retractation|resi|reso|rimborsi?|recesso|devoluciones|widerruf|ruckgabe)\b/;
const LEGAL = /\b(legal|legal notice|terms|terms of (service|use|sale)|conditions|imprint|company (number|registration)|vat (number|no|id)|mentions legales|cgv|cgu|siret|siren|rcs|note legali|informazioni legali|termini|condizioni|partita iva|p ?iva|codice fiscale|aviso legal|impressum|agb)\b/;

/** A menu entry is short. Longer links are usually headlines, where these words mean something else. */
const MAX_WORDS = 6;

const SKIP = new Set(["script", "style", "noscript", "template", "svg"]);
const MAX_TEXT = 400_000;
/** The parser slows down sharply on deep nesting, which a hostile page could use to block the server. */
const MAX_DEPTH = 400;
class TooDeep extends Error {}

/**
 * Looks for a contact, returns and legal section, and for signs of a parked name.
 * The page is read as text and never run or shown. Only four yes-or-no answers leave this function.
 * `host` is the name that was asked for, to recognize "toys-one.com is for sale".
 */
export function readPage(html: string, host = ""): PageFacts {
  const links: string[] = [];
  let text = "";
  let title = "";
  let script = "";
  const sentTo: string[] = [];
  let inside: "title" | "script" | null = null;
  let skip = 0;
  let link: string | null = null;
  let contactLink = false;
  let depth = 0;
  /** Tags separate words. Text pieces don't: an accent written as &eacute; arrives on its own. */
  const gap = () => {
    if (link !== null) link += " ";
    text += " ";
  };
  const parser = new Parser({
    onopentag(name, attributes) {
      if (++depth > MAX_DEPTH) throw new TooDeep();
      if (SKIP.has(name)) skip++;
      gap();
      if ((name === "title" && !skip) || name === "script") inside = name;
      // A page can also send people elsewhere without a redirect: with a refresh, or one full-size frame.
      const refresh = name === "meta" && /^refresh$/i.test(attributes["http-equiv"] ?? "") ? /url\s{0,5}=\s{0,5}["']?([^"']{1,300})/i.exec((attributes.content ?? "").slice(0, 400))?.[1] : undefined;
      const frame = name === "frame" || name === "iframe" ? attributes.src?.slice(0, 300) : undefined;
      if ((refresh ?? frame) && sentTo.length < 5) sentTo.push((refresh ?? frame)!);
      if (name !== "a") return;
      const href = (attributes.href ?? "").slice(0, 300);
      if (/^(mailto|tel):/i.test(href)) contactLink = true;
      let path = href;
      try {
        path = decodeURIComponent(href);
      } catch {
        // A broken address is still readable as it is.
      }
      links.push(path.replace(/^https?:\/\/[^/]*/i, "").replace(/[?#].*/, "").replace(/\.\w{2,5}$/, ""));
      if (attributes["aria-label"]) links.push(attributes["aria-label"].slice(0, 100));
      link = "";
    },
    ontext(chunk) {
      if (inside === "script" && script.length < 2000) script += chunk.slice(0, 2000);
      if (skip) return;
      if (inside === "title" && title.length < 300) title += chunk;
      if (link !== null && link.length < 600) link += chunk;
      if (text.length < MAX_TEXT) text += chunk;
    },
    onclosetag(name) {
      depth--;
      if (SKIP.has(name)) skip--;
      if (name === inside) inside = null;
      gap();
      if (name === "a" && link !== null) {
        links.push(link.slice(0, 600));
        link = null;
      }
    },
  });
  try {
    parser.end(html);
  } catch (error) {
    // What was read so far still counts.
    if (!(error instanceof TooDeep)) throw error;
  }

  const linked = links.map((entry) => plain(entry).trim()).filter((entry) => entry && entry.split(" ").length <= MAX_WORDS);
  const words = plain(text.slice(0, MAX_TEXT));
  return {
    contact: contactLink || linked.some((l) => CONTACT.test(l)),
    returns: linked.some((l) => RETURNS.test(l)) || /\b(return policy|politique de retour|diritto di recesso|droit de retractation)\b/.test(words),
    // Company numbers are usually plain text in the footer.
    legal: linked.some((l) => LEGAL.test(l)) || /\b(partita iva|p ?iva|siret|siren|vat (number|no|id)|company (number|registration)|codice fiscale)\b/.test(words),
    parked: looksParked({ own: plain(host.replace(/^www\./, "")).trim(), title: plain(title.slice(0, 300)).trim(), text: words.trim(), raw: text.slice(0, 20_000), script, sentTo }),
  };
}
