import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopTool } from "@/components/shop-tool";
import { dictionaries } from "@/content";
import { help } from "@/content/tools/help";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/shop">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { metaTitle, metaDescription } = dictionaries[lang].check;
  return pageMetadata(lang, "/shop", metaTitle, metaDescription);
}

export default async function ShopPage({ params }: PageProps<"/[lang]/shop">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { check, shop } = dictionaries[lang];
  return <ShopTool lang={lang} t={check} labels={shop.status} title={shop.title} countryNames={help[lang].countries} />;
}
