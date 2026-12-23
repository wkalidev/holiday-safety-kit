"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { Dictionary } from "@/content";
import type { Locale } from "@/lib/i18n";
import { tools } from "@/lib/tools";

/** One button for all the tools, the same on phones and large screens. */
export function ToolMenu({ lang, label, names }: { lang: Locale; label: string; names: Dictionary["nav"]["tools"] }) {
  const id = useId();
  const path = usePathname();
  const box = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => !box.current?.contains(event.target as Node) && setOpen(false);
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <nav ref={box} aria-label={label} className="relative z-10">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="btn btn-quiet gap-2 whitespace-nowrap max-sm:min-h-[44px]! max-sm:px-3.5 max-sm:py-1!"
      >
        {label}
        <svg viewBox="0 0 16 16" className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m3 6 5 5 5-5" />
        </svg>
      </button>
      <ul
        id={id}
        hidden={!open}
        className="absolute top-full right-0 mt-3 max-h-[calc(100dvh-6rem)] w-[min(21rem,calc(100vw-2.500rem))] overflow-y-auto rounded-2xl border border-gold/25 bg-surface p-2 shadow-[0_30px_70px_-20px_#000]"
      >
        {tools.map(({ id: tool, page, accent }) => (
          <li key={tool}>
            <Link
              href={`/${lang}${page}`}
              prefetch={false}
              onClick={() => setOpen(false)}
              aria-current={path === `/${lang}${page}` ? "page" : undefined}
              className="flex min-h-12 items-center gap-3.5 rounded-xl px-3.5 font-medium hover:bg-raised aria-[current]:text-gold"
            >
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: accent, boxShadow: `0 0 12px ${accent}` }} />
              {names[tool]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
