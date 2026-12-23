"use client";

import { useParams } from "next/navigation";
import { dictionaries } from "@/content";
import { defaultLocale, isLocale } from "@/lib/i18n";

/** Shows a plain message. The error itself is not displayed, logged or sent. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { lang } = useParams<{ lang: string }>();
  const t = dictionaries[isLocale(lang) ? lang : defaultLocale].error;
  return (
    <section className="shell grid min-h-[80svh] content-center justify-items-start gap-6 pt-28">
      <h1 className="text-title">{t.title}</h1>
      <p className="text-lg text-muted">{t.text}</p>
      <button type="button" onClick={reset} className="btn btn-gold">
        {t.cta}
      </button>
    </section>
  );
}
