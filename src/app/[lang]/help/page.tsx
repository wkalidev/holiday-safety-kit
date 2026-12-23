import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HelpTool } from "@/components/help-tool";
import { help } from "@/content/tools/help";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/help">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, "/help", help[lang].metaTitle, help[lang].metaDescription);
}

export default async function HelpPage({ params }: PageProps<"/[lang]/help">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <HelpTool lang={lang} t={help[lang]} />;
}
