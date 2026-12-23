"use client";

import Link from "next/link";
import type { Dictionary } from "@/content";
import type { Locale } from "@/lib/i18n";
import { tools } from "@/lib/tools";
import { Art } from "./art";

/** Leans the card a few degrees toward the cursor. Touch screens and reduced motion keep it flat. */
function lean(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  card.style.setProperty("--ry", `${(x - 0.5) * 9}deg`);
  card.style.setProperty("--rx", `${(0.5 - y) * 9}deg`);
  card.style.setProperty("--lx", `${x * 100}%`);
  card.style.setProperty("--ly", `${y * 100}%`);
}
function settle(event: React.PointerEvent<HTMLElement>) {
  for (const name of ["--rx", "--ry", "--lx", "--ly"]) event.currentTarget.style.removeProperty(name);
}

export function Hub({ t, lang }: { t: Dictionary["hub"]; lang: Locale }) {
  return (
    <section id="tools" className="relative py-12 lg:py-16">
      <div className="shell">
        <h2 className="living text-title">{t.title}</h2>
        <ul className={`mt-8 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:gap-7 ${tools.length > 2 ? "lg:grid-cols-3" : ""}`}>
          {tools.map(({ id, page, accent }) => (
            <li key={id} className="perspective-[1100px]">
              <Link
                href={`/${lang}${page}`}
                onPointerMove={lean}
                onPointerLeave={settle}
                style={{ "--accent": accent } as React.CSSProperties}
                className="tool-card group"
              >
                <Art name={id} className="tool-art" />
                <span className="block">
                  <span className="block font-display text-[1.7rem] leading-[1.08] tracking-[-0.02em] lg:text-[2rem]">{t.tools[id].title}</span>
                  <span className="mt-2.5 block text-text/80">{t.tools[id].text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
