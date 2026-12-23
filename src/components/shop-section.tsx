"use client";

import { useInView, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import Link from "next/link";
import { useRef } from "react";
import type { Dictionary } from "@/content";
import { Signal, signalRow, type Status } from "./status";

export function ShopSection({ t, shopHref }: { t: Dictionary["shop"]; shopHref: string }) {
  const list = useRef<HTMLUListElement>(null);
  const seen = useInView(list, { once: true, amount: 0.3 });
  const reduced = useReducedMotion();
  return (
    <section id="shop-check" className="relative overflow-clip py-12 lg:py-18">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(60%_42%_at_50%_44%,#8ccbff24,transparent_75%)]"
      />
      <div className="shell relative">
        <div className="grid gap-x-8 gap-y-7 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="living max-w-[11ch] text-title">{t.title}</h2>
          </div>
          <div className="text-lg text-text/85 lg:col-span-5">
            <p>{t.text}</p>
            <p className="mt-4">{t.text2}</p>
            <Link href={shopHref} className="btn btn-gold mt-7 max-sm:w-full">
              {t.cta}
            </Link>
          </div>
        </div>

        <figure className="ice-panel mt-9 lg:mt-12">
          <div className="flex items-center gap-4 border-b border-ice/12 px-4 py-3.5 sm:px-6">
            <span aria-hidden className="hidden gap-2 sm:flex">
              <i className="size-3 rounded-full bg-ice/25" />
              <i className="size-3 rounded-full bg-ice/25" />
              <i className="size-3 rounded-full bg-ice/25" />
            </span>
            <span className="min-w-0 flex-1 truncate rounded-full bg-bg px-4 py-2 font-mono text-[min(0.875rem,4.6vw)] text-ice sm:text-base">
              northpole-toys.example
            </span>
          </div>
          <div className="grid lg:grid-cols-[1fr_1.15fr]">
            <FakeShop label={t.pageLabel} sale={t.sale} />
            <div className="p-5 sm:p-8 lg:border-l lg:border-ice/12 lg:p-10">
              <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <span className="font-display text-[1.65rem] leading-tight">{t.signalsTitle}</span>
                <span className="rounded-full bg-ice px-3 py-1 text-[0.875rem] font-bold text-bg">
                  {t.example}
                </span>
              </figcaption>
              <ul ref={list} className="mt-7 grid gap-3">
                {t.signals.map((signal, i) => {
                  const status = signal.status as Status;
                  return (
                    <m.li
                      key={signal.title}
                      initial={false}
                      animate={seen || reduced ? { opacity: 1, x: 0 } : { opacity: 0, x: 28 }}
                      transition={seen ? { delay: 0.35 + i * 0.55, type: "spring", stiffness: 120, damping: 18 } : { duration: 0 }}
                      data-status={status}
                      className={signalRow}
                    >
                      <Signal status={status} label={t.status[status]} title={signal.title} text={signal.text} />
                    </m.li>
                  );
                })}
              </ul>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}

/** An invented toy shop, drawn with plain shapes. */
function FakeShop({ label, sale }: { label: string; sale: string }) {
  const tile = "grid place-items-center rounded-2xl bg-[radial-gradient(80%_80%_at_50%_20%,#8ccbff2e,#8ccbff0a)]";
  return (
    <div role="img" aria-label={label} className="grid grid-rows-[auto_1fr] gap-4 p-5 max-lg:border-b max-lg:border-ice/12 sm:p-8 lg:p-10">
      <div className="flex min-h-24 items-center justify-between gap-4 overflow-hidden rounded-2xl bg-ice/90 px-5 text-bg sm:min-h-32 sm:px-7">
        <span className="font-display text-[clamp(min(1.6rem,8.500vw),3.200vw,2.75rem)] leading-none">{sale}</span>
        <svg viewBox="0 0 60 60" className="size-14 shrink-0 sm:size-20" fill="currentColor">
          <path d="M8 24h44v8H8zM11 35h18v19H11zM32 35h17v19H32zM28 22c-3-9-15-14-17-7-1 5 7 8 17 7Zm4 0c3-9 15-14 17-7 1 5-7 8-17 7Z" />
        </svg>
      </div>
      <div className="grid grid-cols-3 gap-3 text-ice/80 sm:gap-4">
        <div className={`${tile} min-h-32 lg:col-span-2`}>
          <svg viewBox="0 0 120 80" className="w-[72%]" fill="currentColor">
            <path d="M14 22h30v30H14zM44 32h44V24h8v8h8c6 0 8 5 8 10v10H44z" />
            <path d="M8 14h40v7H8z" opacity=".7" />
            <circle cx="28" cy="60" r="11" />
            <circle cx="62" cy="62" r="9" />
            <circle cx="90" cy="62" r="9" />
            <path d="M20 28h16v11H20z" fill="#121a24" />
          </svg>
        </div>
        <div className={tile}>
          <svg viewBox="0 0 80 90" className="w-[62%]" fill="currentColor">
            <circle cx="22" cy="16" r="10" />
            <circle cx="58" cy="16" r="10" />
            <circle cx="40" cy="28" r="21" />
            <ellipse cx="40" cy="64" rx="24" ry="23" />
            <circle cx="14" cy="56" r="9" />
            <circle cx="66" cy="56" r="9" />
            <g fill="#121a24">
              <circle cx="33" cy="25" r="2.800" />
              <circle cx="47" cy="25" r="2.800" />
              <ellipse cx="40" cy="34" rx="5" ry="3.500" />
            </g>
          </svg>
        </div>
        <div className={`${tile} min-h-32`}>
          <svg viewBox="0 0 80 90" className="w-[58%]" fill="currentColor">
            <path d="M37 4h6v18h-6zM12 34c0-8 12-13 28-13s28 5 28 13c0 14-16 24-24 46l-4 8-4-8C28 58 12 48 12 34Z" />
            <path d="M12 34c10 6 46 6 56 0" fill="none" stroke="#121a24" strokeWidth="4" />
          </svg>
        </div>
        <div className={`${tile} max-lg:hidden lg:col-span-2`}>
          <svg viewBox="0 0 120 70" className="w-[70%]" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
            <path d="M10 28h84M22 28v24M78 28v24M6 54h92c12 0 16-10 14-18-2-7-12-7-12 0" />
            <path d="M14 18h76" opacity=".7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
