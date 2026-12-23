import { notFound } from "next/navigation";
import { CardSection } from "@/components/card-section";
import { Closing } from "@/components/closing";
import { Hero } from "@/components/hero";
import { ShopSection } from "@/components/shop-section";
import { Steps } from "@/components/steps";
import { dictionaries } from "@/content";
import { isLocale } from "@/lib/i18n";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  return (
    <>
      <Hero t={t.hero} />
      <CardSection t={t.card} />
      <Steps t={t.steps} />
      <ShopSection t={t.shop} />
      <Closing t={t.closing} />
    </>
  );
}
