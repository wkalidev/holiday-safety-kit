import type { Metadata } from "next";
import { dictionaries } from "@/content";
import { locales, type Locale } from "./i18n";

const ogLocale: Record<Locale, string> = { en: "en_US", fr: "fr_FR", it: "it_IT" };

/** Pages that exist in every language, as paths after the language code. */
export const pages = ["", "/card", "/shop", "/message", "/help", "/fridge", "/quiz", "/privacy"] as const;
export type Page = (typeof pages)[number];

export const languageLinks = (page: Page) =>
  Object.fromEntries(locales.map((lang) => [lang, `/${lang}${page}`])) as Record<Locale, string>;

export function pageMetadata(lang: Locale, page: Page, title: string, description: string): Metadata {
  const url = `/${lang}${page}`;
  const image = {
    url: `/og/${lang}-${page.slice(1) || "home"}.jpg`,
    width: 1200,
    height: 630,
    alt: page ? title : dictionaries[lang].meta.ogAlt,
  };
  return {
    title,
    description,
    alternates: { canonical: url, languages: { ...languageLinks(page), "x-default": page ? `/en${page}` : "/" } },
    openGraph: {
      type: "website",
      siteName: "Holiday Safety Kit",
      title,
      description,
      url,
      locale: ogLocale[lang],
      images: [image],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}
