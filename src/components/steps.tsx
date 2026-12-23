"use client";

import { useInView } from "framer-motion";
import { useRef } from "react";
import type { Dictionary } from "@/content";

/** Festive bulbs on a wire. They light up in order, one per step. */
export function Steps({ t }: { t: Dictionary["steps"] }) {
  const ref = useRef<HTMLOListElement>(null);
  const lit = useInView(ref, { once: true, amount: 0.35 });
  return (
    <section className="relative overflow-clip py-20 lg:py-28">
      <h2 className="shell text-title lg:text-center">{t.title}</h2>
      <div className="relative mt-14 lg:mt-20">
        <ol
          ref={ref}
          data-lit={lit}
          className="group shell relative isolate grid gap-14 lg:grid-cols-3 lg:gap-0"
        >
          <li aria-hidden role="presentation" className="pointer-events-none absolute inset-x-[clamp(1.25rem,4.5vw,4rem)] top-0 -z-10 hidden lg:block">
            <svg viewBox="0 0 1200 90" preserveAspectRatio="none" className="h-22 w-full overflow-visible text-gold/50">
              <path
                d="M-900 -40C-500 30 -100 60 200 18C330 78 470 78 600 18C730 78 870 78 1000 18C1300 60 1700 30 2100 -40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </li>
          {t.items.map((item, i) => (
            <li
              key={item.title}
              className="relative grid grid-cols-[5rem_1fr] gap-6 before:absolute before:top-0 before:-bottom-14 before:left-10 before:w-px before:bg-gold/35 last:before:hidden lg:before:hidden lg:grid-cols-1 lg:content-start lg:justify-items-center lg:gap-10 lg:px-8 lg:pt-2 lg:text-center"
            >
              <Bulb number={i + 1} />
              <div className="lg:max-w-[20rem]">
                <h3 className="text-[1.65rem] lg:text-[2rem]">{item.title}</h3>
                <p className="mt-3 text-muted lg:text-lg">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Bulb({ number }: { number: number }) {
  const delay = { transitionDelay: `${250 + number * 420}ms` };
  return (
    <span aria-hidden className="relative block w-20 lg:w-32">
      <span
        style={delay}
        className="absolute top-1/2 left-1/2 size-[210%] lg:size-[320%] -translate-1/2 bg-[radial-gradient(closest-side,#ffb54752,#ffb54717_45%,transparent)] opacity-0 transition-opacity duration-1000 group-data-[lit=true]:opacity-100"
      />
      <svg viewBox="0 0 80 112" className="relative w-full">
        <defs>
          <radialGradient id={`bulb-${number}`} cx=".5" cy=".62" r=".6">
            <stop offset="0" stopColor="#FFF3DA" />
            <stop offset=".4" stopColor="#FFCB7A" />
            <stop offset="1" stopColor="#F29A22" />
          </radialGradient>
        </defs>
        <rect x="28" y="0" width="24" height="24" rx="4" fill="#3a2a15" />
        <path d="M28 7h24M28 13h24M28 19h24" stroke="#8a6532" strokeWidth="2" />
        <path d="M30 23h20c2 12 24 24 24 50a34 34 0 0 1-68 0c0-26 22-38 24-50Z" fill="#1B2532" />
        <path
          d="M30 23h20c2 12 24 24 24 50a34 34 0 0 1-68 0c0-26 22-38 24-50Z"
          fill={`url(#bulb-${number})`}
          style={delay}
          className="opacity-0 transition-opacity duration-700 group-data-[lit=true]:opacity-100"
        />
        <path d="M17 66c1-11 8-18 14-25" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3.500" strokeLinecap="round" />
        <text
          x="40"
          y="87"
          textAnchor="middle"
          fontSize="42"
          style={delay}
          className="fill-gold font-display transition-[fill] duration-700 group-data-[lit=true]:fill-on-gold"
        >
          {number}
        </text>
      </svg>
    </span>
  );
}
