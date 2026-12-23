"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/content";
import { locales, type Locale } from "@/lib/i18n";
import { Garland } from "./garland";
import { LogoMark, Wordmark } from "./logo";
import { ToolMenu } from "./tool-menu";

const languageNames: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  it: "Italiano",
};

export function LanguageSwitch({ lang, label }: { lang: Locale; label: string }) {
  // Stay on the same page when changing language. Nothing typed is lost: it stays in memory.
  const rest = usePathname().replace(/^\/[a-z]{2}(?=\/|$)/, "");
  return (
    <nav aria-label={label} className="flex items-center">
      {locales.map((locale) => (
        <Link
          key={locale}
          href={`/${locale}${rest}`}
          prefetch={false}
          hrefLang={locale}
          lang={locale}
          aria-label={`${locale.toUpperCase()}, ${languageNames[locale]}`}
          aria-current={locale === lang ? "true" : undefined}
          className="grid min-h-[44px] min-w-[44px] place-items-center text-[0.9375rem] font-semibold text-muted underline-offset-8 hover:text-text aria-[current]:text-text aria-[current]:underline aria-[current]:decoration-gold aria-[current]:decoration-2"
        >
          {locale.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}

export function Header({ lang, t }: { lang: Locale; t: Dictionary["nav"] }) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className="fixed inset-x-0 top-0 z-50 transition-[background-color] duration-300 data-[scrolled=true]:bg-bg/75 data-[scrolled=true]:backdrop-blur-xl"
    >
      <div className="shell flex min-h-18 flex-wrap items-center justify-end gap-x-2 max-lg:py-[11px] sm:gap-3 lg:gap-6 xl:gap-8">
        <Link href={`/${lang}`} aria-label={t.home} className="mr-auto flex min-h-11 items-center gap-3">
          <LogoMark className="size-[36px] text-gold sm:size-[40px]" />
          <Wordmark className="hidden h-6 w-auto sm:block" />
        </Link>
        <LanguageSwitch lang={lang} label={t.language} />
        <Link href={`/${lang}/card`} className="btn btn-quiet whitespace-nowrap max-lg:hidden">
          {t.cta}
        </Link>
        <ToolMenu lang={lang} label={t.label} names={t.tools} />
      </div>
      {/* The help page stays calm: no lights there. */}
      {!path.endsWith("/help") && <Garland />}
    </header>
  );
}
