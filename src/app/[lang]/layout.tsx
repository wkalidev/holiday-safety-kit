import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { Ambience } from "@/components/ambience";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MotionProvider } from "@/components/motion-provider";
import { dictionaries } from "@/content";
import { fontVariables } from "@/lib/fonts";
import { isLocale, locales } from "@/lib/i18n";
import { seasonOf, seasonScript } from "@/lib/season";
import { siteUrl } from "@/lib/site";
import "../globals.css";

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export const viewport: Viewport = { themeColor: "#0A1017", colorScheme: "dark" };

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: "Holiday Safety Kit",
  authors: [{ name: "wkalidev" }],
  creator: "wkalidev",
  formatDetection: { telephone: false },
};

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  // Rendered per request: the security policy needs a new one-time code each time.
  const nonce = /'nonce-([^']+)'/.exec((await headers()).get("content-security-policy") ?? "")?.[1];
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  return (
    <html lang={lang} className={fontVariables} data-season={seasonOf(new Date())} suppressHydrationWarning>
      <body className="grain">
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: seasonScript }} />
        <a href="#main" className="skip-link btn btn-gold">
          {t.skip}
        </a>
        <Ambience />
        <MotionProvider>
          <Header lang={lang} t={t.nav} />
          <main id="main">{children}</main>
          <Footer lang={lang} t={t} />
        </MotionProvider>
      </body>
    </html>
  );
}
