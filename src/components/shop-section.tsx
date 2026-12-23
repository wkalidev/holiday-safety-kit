"use client";

import { useInView, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { useRef } from "react";
import type { Dictionary } from "@/content";

type Status = "good" | "check" | "unknown";

const tone: Record<Status, string> = {
  good: "text-pine-text",
  check: "text-gold",
  unknown: "text-muted",
};
const halo: Record<Status, string> = {
  good: "bg-pine/25 ring-pine/60",
  check: "bg-gold/15 ring-gold/55",
  unknown: "bg-muted/10 ring-muted/35",
};

export function ShopSection({ t }: { t: Dictionary["shop"] }) {
  const list = useRef<HTMLUListElement>(null);
  const seen = useInView(list, { once: true, amount: 0.3 });
  const reduced = useReducedMotion();
  return (
    <section id="shop-check" className="relative overflow-clip py-24 lg:py-36">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(60%_42%_at_50%_44%,#8ccbff24,transparent_75%)]"
      />
      <div className="shell relative">
        <div className="grid gap-x-8 gap-y-7 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="mb-6 inline-flex min-h-9 items-center rounded-full border border-gold/60 bg-gold/10 px-4 text-[0.9375rem] font-semibold text-gold">
              {t.soon}
            </p>
            <h2 className="max-w-[11ch] text-title">{t.title}</h2>
          </div>
          <div className="text-lg text-text/85 lg:col-span-5">
            <p>{t.text}</p>
            <p className="mt-4">{t.text2}</p>
          </div>
        </div>

        <figure className="ice-panel mt-14 lg:mt-20">
          <div className="flex items-center gap-4 border-b border-ice/12 px-4 py-3.5 sm:px-6">
            <span aria-hidden className="hidden gap-2 sm:flex">
              <i className="size-3 rounded-full bg-ice/25" />
              <i className="size-3 rounded-full bg-ice/25" />
              <i className="size-3 rounded-full bg-ice/25" />
            </span>
            <span className="min-w-0 flex-1 truncate rounded-full bg-bg px-4 py-2 font-mono text-[0.875rem] text-ice sm:text-base">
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
                      className="grid grid-cols-[2.75rem_1fr] gap-x-4 rounded-2xl bg-raised/70 p-4 shadow-[inset_0_1px_0_#8ccbff1f]"
                    >
                      <span className={`grid size-11 place-items-center rounded-full ring-1 ${halo[status]} ${tone[status]}`}>
                        <StatusIcon status={status} />
                      </span>
                      <div>
                        <p className={`text-[0.9375rem] font-semibold ${tone[status]}`}>{t.status[status]}</p>
                        <p className="font-semibold">{signal.title}</p>
                        <p className="mt-1 text-[0.9688rem] text-muted">{signal.text}</p>
                      </div>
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

function StatusIcon({ status }: { status: Status }) {
  const paths: Record<Status, React.ReactNode> = {
    good: <path d="m5 12.500 4.500 4.500L19 7.500" />,
    check: (
      <>
        <circle cx="10.500" cy="10.500" r="6" />
        <path d="m15 15 5 5" />
      </>
    ),
    unknown: <path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300M12 18.500v.01" />,
  };
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[status]}
    </svg>
  );
}

/** An invented toy shop, drawn with plain shapes. */
function FakeShop({ label, sale }: { label: string; sale: string }) {
  const tile = "grid place-items-center rounded-2xl bg-[radial-gradient(80%_80%_at_50%_20%,#8ccbff2e,#8ccbff0a)]";
  return (
    <div role="img" aria-label={label} className="grid grid-rows-[auto_1fr] gap-4 p-5 max-lg:border-b max-lg:border-ice/12 sm:p-8 lg:p-10">
      <div className="flex min-h-24 items-center justify-between gap-4 overflow-hidden rounded-2xl bg-ice/90 px-5 text-bg sm:min-h-32 sm:px-7">
        <span className="font-display text-[clamp(1.6rem,3.200vw,2.75rem)] leading-none">{sale}</span>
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
