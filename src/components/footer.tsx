import Link from "next/link";
import type { Dictionary } from "@/content";
import type { Locale } from "@/lib/i18n";
import { tools } from "@/lib/tools";
import { LogoMark } from "./logo";

export function Footer({ lang, t }: { lang: Locale; t: Dictionary }) {
  const link =
    "inline-flex min-h-11 items-center underline decoration-muted/40 underline-offset-4 hover:text-text hover:decoration-gold";
  return (
    <footer className="border-t border-gold/10 bg-bg">
      <div className="shell flex flex-col gap-x-10 gap-y-3 py-10 text-[0.9375rem] text-muted lg:flex-row lg:flex-wrap lg:items-center">
        <LogoMark className="size-9 text-gold" />
        <p className="lg:mr-auto">{t.footer.promise}</p>
        <ul className="flex flex-wrap gap-x-7">
          {tools.map(({ id, page }) => (
            <li key={id}>
              <Link href={`/${lang}${page}`} prefetch={false} className={link}>
                {t.nav.tools[id]}
              </Link>
            </li>
          ))}
        </ul>
        <Link href={`/${lang}/privacy`} className={link}>
          {t.privacy.link}
        </Link>
        <a
          href="https://unsplash.com/photos/a-candle-is-lit-in-front-of-a-window-lrj7xeJlcb4"
          rel="noreferrer"
          className={link}
        >
          {t.footer.photo}
        </a>
        <p>
          {t.footer.by}{" "}
          <a
            href="https://github.com/wkalidev"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center font-mono font-semibold text-lime underline-offset-4 hover:underline"
          >
            wkalidev
          </a>
        </p>
      </div>
    </footer>
  );
}
