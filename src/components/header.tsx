"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/content";
import { locales, type Locale } from "@/lib/i18n";
import { LogoMark, Wordmark } from "./logo";

const languageNames: Record<Locale, string> = { en: "English", fr: "Français" };

export function LanguageSwitch({ lang, label }: { lang: Locale; label: string }) {
  return (
    <nav aria-label={label} className="flex items-center">
      {locales.map((locale) => (
        <a
          key={locale}
          href={`/${locale}`}
          hrefLang={locale}
          lang={locale}
          aria-label={`${locale.toUpperCase()}, ${languageNames[locale]}`}
          aria-current={locale === lang ? "true" : undefined}
          className="grid size-11 place-items-center text-[0.9375rem] font-semibold text-muted underline-offset-8 hover:text-text aria-[current]:text-text aria-[current]:underline aria-[current]:decoration-gold aria-[current]:decoration-2"
        >
          {locale.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}

export function Header({ lang, t }: { lang: Locale; t: Dictionary["nav"] }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const link =
    "flex min-h-11 items-center px-1 text-[0.9688rem] font-medium text-text/85 decoration-gold decoration-2 underline-offset-8 hover:text-text hover:underline";
  return (
    <header
      data-scrolled={scrolled}
      className="fixed inset-x-0 top-0 z-50 border-b border-transparent transition-[background-color,border-color] duration-300 data-[scrolled=true]:border-gold/15 data-[scrolled=true]:bg-bg/75 data-[scrolled=true]:backdrop-blur-xl"
    >
      <div className="shell flex h-18 items-center gap-3 lg:gap-8">
        <a href={`/${lang}`} aria-label={t.home} className="mr-auto flex min-h-11 items-center gap-3">
          <LogoMark className="size-9 text-gold sm:size-10" />
          <Wordmark className="hidden h-6 w-auto sm:block" />
        </a>
        <nav aria-label={t.label} className="hidden gap-7 lg:flex">
          <a href={`/${lang}#code-word`} className={link}>
            {t.card}
          </a>
          <a href={`/${lang}#shop-check`} className={link}>
            {t.shop}
          </a>
        </nav>
        <LanguageSwitch lang={lang} label={t.language} />
        <a href={`/${lang}#code-word`} className="btn btn-quiet whitespace-nowrap max-sm:px-4">
          {t.cta}
        </a>
      </div>
    </header>
  );
}
