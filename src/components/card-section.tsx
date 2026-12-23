"use client";

import { useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { useRef, useState } from "react";
import type { Dictionary } from "@/content";
import { goldBurst } from "@/lib/confetti";
import { LogoMark } from "./logo";
import { WordReel } from "./word-reel";

export function CardSection({ t }: { t: Dictionary["card"] }) {
  const reduced = useReducedMotion();
  const card = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [rolls, setRolls] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const word = t.words[index % t.words.length]!;

  const px = useMotionValue(0.22);
  const py = useMotionValue(0);
  const spring = { stiffness: 130, damping: 18, mass: 0.6 };
  const x = useSpring(px, spring);
  const y = useSpring(py, spring);
  const tilt = useMotionValue(0);
  const amount = useSpring(tilt, spring);
  const rotateX = useTransform(() => (0.5 - y.get()) * 15 * amount.get() + 5 * (1 - amount.get()));
  const rotateY = useTransform(() => (x.get() - 0.5) * 20 * amount.get() - 9 * (1 - amount.get()));
  const lx = useMotionTemplate`${useTransform(x, (v) => v * 100)}%`;
  const ly = useMotionTemplate`${useTransform(y, (v) => v * 100)}%`;

  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width);
    py.set((event.clientY - box.top) / box.height);
    tilt.set(1);
  };
  const rest = () => {
    px.set(0.22);
    py.set(0);
    tilt.set(0);
  };
  const roll = () => {
    setFlipped(false);
    setIndex((i) => i + 1);
    setRolls((r) => r + 1);
  };

  return (
    <section id="code-word" className="relative overflow-clip py-24 lg:py-36">
      <div
        aria-hidden
        className="absolute inset-0 mask-[linear-gradient(transparent,#000_22%,#000_80%,transparent)] bg-[radial-gradient(48%_52%_at_30%_52%,#d9334f38,transparent_72%),radial-gradient(38%_44%_at_16%_22%,#ffb54730,transparent_70%)] max-lg:bg-[radial-gradient(100%_30%_at_50%_66%,#d9334f38,transparent_75%),radial-gradient(80%_24%_at_20%_52%,#ffb5472b,transparent_70%)]"
      />
      <div className="shell relative grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:order-2 lg:col-span-5 lg:pl-8">
          <h2 className="text-title">{t.title}</h2>
          <p className="mt-7 text-lg text-text/85">{t.text}</p>
          <p className="mt-4 text-lg text-text/85">{t.text2}</p>
        </div>

        <div className="lg:col-span-7">
          <div className="card-scene mx-auto max-w-[44rem]" onPointerMove={follow} onPointerLeave={rest}>
            <m.div style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}>
              <m.div
                ref={card}
                className="card-body"
                style={{ "--lx": lx, "--ly": ly } as React.CSSProperties}
                initial={false}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 70, damping: 14 }}
              >
                <div
                  inert={flipped}
                  className="card-face flex flex-col p-[6.500cqw] shadow-[0_5cqw_14cqw_-4cqw_#d9334f8c]"
                >
                  <LogoMark className="absolute -right-[7cqw] -bottom-[11cqw] size-[52cqw] rotate-12 text-[#ff8a5c]/20" />
                  <div className="relative flex items-center gap-[2.500cqw]">
                    <LogoMark className="size-[max(1.75rem,8.500cqw)] text-gold" />
                    <span className="font-display text-[max(1.0625rem,4cqw)] leading-tight">{t.family}</span>
                    <span className="ml-auto rounded-full bg-gold px-[max(0.7rem,2.200cqw)] py-[max(0.2rem,0.700cqw)] text-[max(0.8125rem,2.300cqw)] font-bold text-on-gold">
                      {t.example}
                    </span>
                  </div>
                  <div className="relative mt-auto">
                    <p className="text-[max(0.9375rem,2.700cqw)] font-medium text-text">{t.wordLabel}</p>
                    <div className="mt-[1cqw] text-[14.200cqw] tracking-[-0.02em] text-[#fff3dc]">
                      <WordReel
                        key={rolls}
                        phrase={word}
                        rolling={rolls > 0}
                        onDone={() => card.current && goldBurst(card.current)}
                      />
                      <span className="sr-only" aria-live="polite">
                        {word}
                      </span>
                    </div>
                  </div>
                </div>

                <div inert={!flipped} className="card-face card-back flex flex-col gap-2 px-[6.500cqw] py-[5cqw]">
                  <h3 className="text-[max(1.25rem,6cqw)]">{t.backTitle}</h3>
                  <ol className="mt-auto grid gap-[2.200cqw] text-[max(0.875rem,3.500cqw)] leading-snug font-medium">
                    {t.rules.map((rule, i) => (
                      <li key={rule} className="grid grid-cols-[1.600em_1fr]">
                        <span aria-hidden className="font-display text-gold">
                          {i + 1}
                        </span>
                        {rule}
                      </li>
                    ))}
                  </ol>
                </div>
              </m.div>
            </m.div>
          </div>

          <div className="mx-auto mt-10 flex max-w-[44rem] flex-wrap items-center gap-3 lg:mt-14">
            <button type="button" onClick={roll} className="btn btn-quiet max-sm:w-full">
              {t.roll}
            </button>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="btn btn-quiet max-sm:w-full"
            >
              {flipped ? t.flipBack : t.flip}
            </button>
            <p className="w-full text-[0.9375rem] text-muted">{t.exampleNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
