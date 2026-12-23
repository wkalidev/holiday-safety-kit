import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CardTool } from "@/components/card-tool";
import { dictionaries } from "@/content";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/card">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { metaTitle, metaDescription } = dictionaries[lang].tool;
  return pageMetadata(lang, "/card", metaTitle, metaDescription);
}

export default async function CardPage({ params }: PageProps<"/[lang]/card">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <CardTool lang={lang} t={dictionaries[lang]} />;
}
