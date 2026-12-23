import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CardSection } from "@/components/card-section";
import { Closing } from "@/components/closing";
import { Hero } from "@/components/hero";
import { Hub } from "@/components/hub";
import { ShopSection } from "@/components/shop-section";
import { Steps } from "@/components/steps";
import { dictionaries } from "@/content";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, "", dictionaries[lang].meta.title, dictionaries[lang].meta.description);
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  return (
    <>
      <Hero t={t.hero} cardHref={`/${lang}/card`} />
      <Hub t={t.hub} lang={lang} />
      <CardSection t={t.card} />
      <Steps t={t.steps} />
      <ShopSection t={t.shop} shopHref={`/${lang}/shop`} />
      <Closing t={t.closing} cardHref={`/${lang}/card`} />
    </>
  );
}
