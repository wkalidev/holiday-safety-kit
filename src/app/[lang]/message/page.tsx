import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageTool } from "@/components/message-tool";
import { message } from "@/content/tools/message";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/message">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, "/message", message[lang].metaTitle, message[lang].metaDescription);
}

export default async function MessagePage({ params }: PageProps<"/[lang]/message">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <MessageTool lang={lang} t={message[lang]} />;
}
