import type { Locale } from "@/lib/i18n";
import type { Situation } from "./steps";

export const countries = ["FR", "BE", "IT", "CH", "LU", "CA", "GB", "US", "other"] as const;
export type Country = (typeof countries)[number];

type PerLanguage = Record<Locale, string>;
export type Contact = {
  id: string;
  country: Country;
  name: string | PerLanguage;
  /** As written on the official page. */
  phone?: string;
  email?: string;
  url?: string | PerLanguage;
  /** The official page where this was read, and the day it was read. */
  source: string;
  checked: string;
  /** Left out when it helps in every situation. */
  for?: readonly Situation[];
};

const checked = "2026-12-23";
const money: readonly Situation[] = ["paid", "card", "code", "remote"];

/** Read one by one on the official pages. Anything that couldn't be confirmed there is not listed. */
export const contacts = [
  {
    id: "frCard",
    country: "FR",
    name: "Opposition carte bancaire",
    phone: "0 892 705 705",
    source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F31324",
    checked,
    for: money,
  },
  { id: "fr17Cyber", country: "FR", name: "17Cyber", url: "https://17cyber.gouv.fr/", source: "https://17cyber.gouv.fr/", checked },
  {
    id: "frPerceval",
    country: "FR",
    name: "Perceval",
    url: "https://www.service-public.gouv.fr/particuliers/vosdroits/R46526",
    source: "https://www.service-public.gouv.fr/particuliers/vosdroits/R46526",
    checked,
    for: ["card"],
  },
  {
    id: "frSignalConso",
    country: "FR",
    name: "SignalConso",
    url: "https://signal.conso.gouv.fr/fr",
    source: "https://signal.conso.gouv.fr/fr",
    checked,
    for: ["paid"],
  },
  {
    id: "fr33700",
    country: "FR",
    name: "33 700",
    url: "https://www.33700.fr/",
    source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F34800",
    checked,
  },
  { id: "beCardStop", country: "BE", name: "Card Stop", phone: "078 170 170", source: "https://cardstop.be/fr-be/home", checked, for: money },
  {
    id: "beDocStop",
    country: "BE",
    name: "DOC STOP",
    phone: "00800 2123 2123",
    source: "https://www.checkdoc.be/CheckDoc/docstop.do",
    checked,
    for: ["documents"],
  },
  {
    id: "beSuspicious",
    country: "BE",
    name: "Safeonweb",
    email: "suspicious@safeonweb.be",
    source: "https://safeonweb.be/en/news/suspicious-text-messages-can-now-be-also-be-forwarded-suspicioussafeonwebbe",
    checked: "2026-12-24",
  },
  {
    id: "bePolice",
    country: "BE",
    name: { en: "Local police", fr: "Police locale", it: "Polizia locale" },
    url: { en: "https://www.police.be/en/", fr: "https://www.police.be/fr/", it: "https://www.police.be/en/" },
    source: "https://meldpunt.belgie.be/meldpunt/en/welcome",
    checked,
  },
  {
    id: "beConsumer",
    country: "BE",
    name: "ConsumerConnect",
    url: "https://consumerconnect.be/fr/signalez-nous-une-infraction",
    source: "https://meldpunt.belgie.be/meldpunt/en/welcome",
    checked,
    for: ["paid"],
  },
  {
    id: "itPolizia",
    country: "IT",
    name: "Polizia Postale",
    url: "https://www.commissariatodips.it/segnalazioni/segnala-online/index.html",
    source: "https://www.commissariatodips.it/segnalazioni/segnala-online/index.html",
    checked,
  },
  {
    id: "chCyber",
    country: "CH",
    name: {
      en: "National Cyber Security Centre",
      fr: "Office fédéral de la cybersécurité",
      it: "Ufficio federale della cibersicurezza",
    },
    url: {
      en: "https://www.report.ncsc.admin.ch/en/",
      fr: "https://www.report.ncsc.admin.ch/fr/",
      it: "https://www.report.ncsc.admin.ch/it/",
    },
    source: "https://www.report.ncsc.admin.ch/en/",
    checked,
  },
  {
    id: "chPolice",
    country: "CH",
    name: "Suisse ePolice",
    url: "https://www.suisse-epolice.ch",
    source: "https://www.report.ncsc.admin.ch/fr/",
    checked,
  },
  {
    id: "luHelpline",
    country: "LU",
    name: "BEE SECURE Helpline",
    phone: "8002 1234",
    source: "https://www.bee-secure.lu/fr/helpline/",
    checked,
  },
  {
    id: "luPolice",
    country: "LU",
    name: "Police Grand-Ducale",
    url: "https://police.public.lu/fr/aide-aux-victimes/comment-porter-plainte.html",
    source: "https://police.public.lu/fr/aide-aux-victimes/comment-porter-plainte.html",
    checked,
  },
  {
    id: "caFraud",
    country: "CA",
    name: { en: "Canadian Anti-Fraud Centre", fr: "Centre antifraude du Canada", it: "Centro antifrode canadese" },
    phone: "1-888-495-8501",
    url: "https://reportcyberandfraud.canada.ca/",
    source: "https://antifraudcentre-centreantifraude.ca/report-signalez-eng.htm",
    checked,
  },
  {
    id: "gb159",
    country: "GB",
    name: "159",
    phone: "159",
    source: "https://stopscamsuk.org.uk/our-programmes/159-phone-number/",
    checked,
    for: money,
  },
  {
    id: "gbReport",
    country: "GB",
    name: "Report Fraud",
    phone: "0300 123 2040",
    url: "https://www.reportfraud.police.uk/reporting-a-fraud",
    source: "https://www.gov.uk/report-suspicious-emails-websites-phishing",
    checked,
  },
  {
    id: "gbScotland",
    country: "GB",
    name: "Police Scotland",
    url: "https://www.scotland.police.uk/contact-us/",
    source: "https://www.gov.uk/report-suspicious-emails-websites-phishing",
    checked,
  },
  {
    id: "gbEmail",
    country: "GB",
    name: "National Cyber Security Centre",
    email: "report@phishing.gov.uk",
    source: "https://www.gov.uk/report-suspicious-emails-websites-phishing",
    checked,
  },
  {
    id: "usFtc",
    country: "US",
    name: "ReportFraud.ftc.gov",
    url: "https://reportfraud.ftc.gov/",
    source: "https://reportfraud.ftc.gov/",
    checked,
  },
  {
    id: "usIdentity",
    country: "US",
    name: "IdentityTheft.gov",
    phone: "1-877-438-4338",
    url: "https://www.identitytheft.gov/",
    source: "https://www.usa.gov/identity-theft",
    checked,
    for: ["card", "password", "code", "remote", "documents"],
  },
  { id: "usIc3", country: "US", name: "IC3", url: "https://www.ic3.gov/", source: "https://www.ic3.gov/", checked },
  {
    id: "econsumer",
    country: "other",
    name: "econsumer.gov",
    url: "https://econsumer.gov/",
    source: "https://econsumer.gov/",
    checked,
  },
] as const satisfies readonly Contact[];

export type ContactId = (typeof contacts)[number]["id"];

export const inLanguage = (value: string | PerLanguage, lang: Locale) => (typeof value === "string" ? value : value[lang]);

export const contactsFor = (country: Country, chosen: readonly Situation[]): (Contact & { id: ContactId })[] =>
  (contacts as readonly (Contact & { id: ContactId })[]).filter(
    (contact) => contact.country === country && (!contact.for || !chosen.length || contact.for.some((s) => chosen.includes(s))),
  );

/** The short list on the shop page: where people who read this language usually report a purchase. */
const shopContacts: Record<Locale, ContactId[]> = {
  en: ["usFtc", "gbReport", "caFraud", "econsumer"],
  fr: ["fr17Cyber", "frSignalConso", "beConsumer", "chCyber", "luPolice", "caFraud", "econsumer"],
  it: ["itPolizia", "chCyber", "econsumer"],
};
export const contactsForShop = (lang: Locale) =>
  shopContacts[lang].map((id) => contacts.find((contact) => contact.id === id)! as Contact & { id: ContactId });
