import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizTool } from "@/components/quiz-tool";
import { quiz } from "@/content/tools/quiz";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/quiz">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, "/quiz", quiz[lang].metaTitle, quiz[lang].metaDescription);
}

export default async function QuizPage({ params }: PageProps<"/[lang]/quiz">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <QuizTool lang={lang} t={quiz[lang]} />;
}
