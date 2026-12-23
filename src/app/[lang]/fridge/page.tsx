import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FridgeTool } from "@/components/fridge-tool";
import { dictionaries } from "@/content";
import { fridge } from "@/content/tools/fridge";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/fridge">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, "/fridge", fridge[lang].metaTitle, fridge[lang].metaDescription);
}

export default async function FridgePage({ params }: PageProps<"/[lang]/fridge">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { contacts, contactsHint, contactN, contactName, contactPhone, addContact, paper, papers } = dictionaries[lang].tool;
  return (
    <FridgeTool lang={lang} t={fridge[lang]} fields={{ contacts, contactsHint, contactN, contactName, contactPhone, addContact, paper, papers }} />
  );
}
