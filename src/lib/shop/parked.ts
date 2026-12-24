import { parse } from "tldts";

/** Services whose job is to show or sell unused names. Only used when a link sends us there from another name. */
const SERVICES = new Set([
  "sedo.com", "sedoparking.com", "hugedomains.com", "afternic.com", "dan.com", "undeveloped.com", "bodis.com", "parkingcrew.net",
  "parklogic.com", "above.com", "atom.com", "squadhelp.com", "brandbucket.com", "buydomains.com", "domainmarket.com",
]);
/** Parts of larger companies that also host ordinary sites. */
const SERVICE_HOSTS = /^(forsale\.godaddy\.com|parkingpage\.namecheap\.com)$/;

export function isParkingService(host: string): boolean {
  return SERVICE_HOSTS.test(host) || SERVICES.has(parse(host).domain ?? "");
}

export type PageWords = {
  /** The host that was asked for, already simplified like the text. */
  own: string;
  title: string;
  text: string;
  /** The text as written, where names still have their dots. */
  raw: string;
  /** The beginning of the page's scripts, read as text and never run. */
  script: string;
  /** Where the page itself sends visitors: a refresh or a frame. */
  sentTo: string[];
};

const FOR_SALE = "(for sale|a vendre|en vente|in vendita)";
const ENDED = "(expired|expire|scaduto|parked|parque|parcheggiato)";
const IS = "(is|has|may be|might be|could be|has been|est|a|peut etre|est peut etre|a ete|e|puo essere|potrebbe essere|e stato)( now| currently| actuellement| ora| attualmente)?";
const THIS = "(this (domain name|domain)|ce nom de domaine|ce domaine|questo (nome di |nome a )?dominio)";

/** Said about the name itself: it ran out, or it only waits for an owner's site. */
const EXPIRED = new RegExp(
  `\\b(${THIS} ${IS} ${ENDED}|${THIS} (registration has expired|is already (taken|registered)|est deja (enregistre|reserve|pris)|e gia (stato )?registrato)|this (page|web page|website|site) is parked|parked free courtesy of)\\b`,
);
/** Said about the name itself: it can be bought. */
const SELLING = new RegExp(`\\b(${THIS} ${IS} ${FOR_SALE}|(buy|acheter|achetez|acquista|compra) ${THIS})\\b`);

/** Each of these also appears on honest sites, so one alone means nothing. */
const HINTS = [
  /\bthis (website|site|web page) is for sale\b|\bce site est (a vendre|en vente)\b|\bquesto sito e in vendita\b/,
  /\bdomain( name)? for sale\b|\b(nom de )?domaine (a vendre|en vente)\b|\bdominio in vendita\b/,
  /\bresources and information\b|\brelated (searches|links)\b|\brecherches (associees|apparentees)\b|\bricerche correlate\b/,
  /\bdomain (parking|broker)\b|\bparking de domaines?\b|\bparcheggio domini\b/,
  /\b(make an offer|inquire about this domain|faire une offre|faites une offre|fai un offerta)\b/,
  /\b(renew (your|this|the) domain|renouvele[rz] (votre|ce|le) (nom de )?domaine|rinnova (il|questo) dominio)\b/,
];

/** Parked pages say very little. A long page that talks about names is an article or a shop. */
const MAX_LENGTH = 4_000;
/** A page with this many other names on it sells names, or writes about them. */
const LISTED = 3;
/** A page without words, apart from a stray sign or two. */
const EMPTY = 20;

const NAMES = /[a-z0-9-]{1,63}\.(?:com|net|org|shop|store|online|info|eu|fr|be|ch|lu|it|ca|uk|co|io)\b/gi;
const escaped = (text: string) => text.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");

/** Looks for a sign that the page stands in for an expired, parked or unsold name. Only yes or no comes out. */
export function looksParked({ own, title, text, raw, script, sentTo }: PageWords): boolean {
  const toService = (address: string) => {
    try {
      return isParkingService(new URL(address, "https://page.invalid").hostname);
    } catch {
      return false;
    }
  };
  if (text.length < EMPTY) {
    // Many parked names answer with nothing but a jump to the page that sells them.
    const jump = /\blocation(?:\.href)?\s{0,5}=\s{0,5}["']([^"']{1,300})["']/.exec(script)?.[1];
    if (jump && (/^\/lander\b/.test(jump) || toService(jump))) return true;
    if (sentTo.some(toService)) return true;
  }

  const short = text.length <= MAX_LENGTH;
  const words = short ? `${title} | ${text}` : title;
  if (EXPIRED.test(words)) return true;

  // "toys-one.com is for sale", but not "toys-one.com: toys for sale".
  if (own) {
    const about = `${escaped(own)}( [-–—|:!])*( (this )?(domain name|domain|website|site|nom de domaine|domaine|dominio|sito))?`;
    if (new RegExp(`(^|\\s)${about} ${IS} (${FOR_SALE}|${ENDED})\\b`).test(words)) return true;
  }

  const others = new Set((short ? raw : "").match(NAMES)?.map((name) => name.toLowerCase().replace(/^www\./, "")));
  if ([...others].filter((name) => !own.endsWith(name.replace(/[.-]/g, " "))).length >= LISTED) return false;
  return SELLING.test(words) || HINTS.filter((hint) => hint.test(words)).length >= 2;
}
