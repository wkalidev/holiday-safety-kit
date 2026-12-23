import type { Metadata } from "next";
import { connection } from "next/server";
import { LogoMark } from "@/components/logo";
import { dictionaries } from "@/content";
import { fontVariables } from "@/lib/fonts";
import { locales } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = { title: "404 | Holiday Safety Kit" };

export default async function GlobalNotFound() {
  await connection();
  return (
    <html lang="en" className={fontVariables}>
      <body className="grain">
        <main className="shell grid min-h-svh content-center justify-items-center gap-14 py-20 text-center">
          <LogoMark className="size-20 text-gold" />
          {locales.map((lang, i) => {
            const t = dictionaries[lang].notFound;
            const Title = i === 0 ? "h1" : "h2";
            return (
              <section key={lang} lang={lang}>
                <Title className="text-4xl sm:text-5xl">{t.title}</Title>
                <p className="mt-4 text-muted">{t.text}</p>
                {/* A full page load is needed here: this page has its own <html>. */}
                <a href={`/${lang}`} className="btn btn-quiet mt-6">
                  {t.cta}
                </a>
              </section>
            );
          })}
        </main>
      </body>
    </html>
  );
}
