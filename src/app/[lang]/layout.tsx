import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MotionProvider } from "@/components/motion-provider";
import { dictionaries } from "@/content";
import { fontVariables } from "@/lib/fonts";
import { isLocale, locales } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import "../globals.css";

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export const viewport: Viewport = { themeColor: "#0A1017", colorScheme: "dark" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = dictionaries[lang];
  const image = { url: `/og-${lang}.jpg`, width: 1200, height: 630, alt: meta.ogAlt };
  return {
    metadataBase: siteUrl,
    title: meta.title,
    description: meta.description,
    applicationName: "Holiday Safety Kit",
    authors: [{ name: "wkalidev" }],
    creator: "wkalidev",
    formatDetection: { telephone: false },
    alternates: {
      canonical: `/${lang}`,
      languages: { en: "/en", fr: "/fr", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      siteName: "Holiday Safety Kit",
      title: meta.title,
      description: meta.description,
      url: `/${lang}`,
      locale: lang === "fr" ? "fr_FR" : "en_US",
      images: [image],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  return (
    <html lang={lang} className={fontVariables}>
      <body className="grain">
        <a href="#main" className="skip-link btn btn-gold">
          {t.skip}
        </a>
        <MotionProvider>
          <Header lang={lang} t={t.nav} />
          <main id="main">{children}</main>
          <Footer lang={lang} t={t} />
        </MotionProvider>
      </body>
    </html>
  );
}
