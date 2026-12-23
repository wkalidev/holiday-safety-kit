import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { languageLinks, pages } from "@/lib/metadata";
import { siteUrl } from "@/lib/site";

const absolute = (path: string) => new URL(path, siteUrl).href;

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap((page) =>
    locales.map((lang) => ({
      url: absolute(`/${lang}${page}`),
      alternates: {
        languages: Object.fromEntries(Object.entries(languageLinks(page)).map(([code, path]) => [code, absolute(path)])),
      },
    })),
  );
}
