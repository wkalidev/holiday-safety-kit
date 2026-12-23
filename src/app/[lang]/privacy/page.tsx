import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries } from "@/content";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { metaTitle, metaDescription } = dictionaries[lang].privacy;
  return pageMetadata(lang, "/privacy", metaTitle, metaDescription);
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { privacy: t } = dictionaries[lang];
  return (
    <div className="shell pt-28 pb-24 lg:pt-36 lg:pb-32">
      <h1 className="max-w-[16ch] text-title">{t.title}</h1>
      <p className="mt-6 max-w-[42rem] text-lg text-text/85">{t.text}</p>
      {t.sections.map((section) => (
        <section key={section.title} className="mt-12 max-w-[42rem]">
          <h2 className="text-[1.6rem] lg:text-[1.9rem]">{section.title}</h2>
          {section.text.map((paragraph) => (
            <p key={paragraph} className="mt-3 text-text/85">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}
