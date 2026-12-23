"use client";

import { useRef, useState } from "react";
import type { Dictionary } from "@/content";
import { goldBurst } from "@/lib/confetti";
import { CardRules, FlipCard } from "./flip-card";
import { LogoMark } from "./logo";
import { WordReel } from "./word-reel";

export function CardSection({ t }: { t: Dictionary["card"] }) {
  const card = useRef<HTMLDivElement>(null);
  const [rolls, setRolls] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const word = t.words[rolls % t.words.length]!;

  return (
    <section id="code-word" className="relative overflow-clip py-12 lg:py-18">
      <div
        aria-hidden
        className="absolute inset-0 mask-[linear-gradient(transparent,#000_22%,#000_80%,transparent)] bg-[radial-gradient(48%_52%_at_30%_52%,#d9334f38,transparent_72%),radial-gradient(38%_44%_at_16%_22%,#ffb54730,transparent_70%)] max-lg:bg-[radial-gradient(100%_30%_at_50%_66%,#d9334f38,transparent_75%),radial-gradient(80%_24%_at_20%_52%,#ffb5472b,transparent_70%)]"
      />
      <div className="shell relative grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:order-2 lg:col-span-5 lg:pl-8">
          <h2 className="living text-title">{t.title}</h2>
          <p className="mt-7 text-lg text-text/85">{t.text}</p>
          <p className="mt-4 text-lg text-text/85">{t.text2}</p>
        </div>

        <div className="lg:col-span-7">
          <FlipCard
            ref={card}
            flipped={flipped}
            front={
              <>
                <div className="relative flex items-center gap-[2.5cqw]">
                  <LogoMark className="size-[max(1.75rem,8.5cqw)] text-gold" />
                  <span className="font-display text-[max(1.0625rem,4cqw)] leading-tight">{t.family}</span>
                  <span className="ml-auto rounded-full bg-gold px-[max(0.7rem,2.2cqw)] py-[max(0.2rem,0.7cqw)] text-[max(0.8125rem,2.3cqw)] font-bold text-on-gold">
                    {t.example}
                  </span>
                </div>
                <div className="relative mt-auto">
                  <p className="text-[max(0.9375rem,2.7cqw)] font-medium text-text">{t.wordLabel}</p>
                  <div className="mt-[1cqw] text-[14.2cqw] tracking-[-0.02em] text-[#fff3dc]">
                    <WordReel
                      key={rolls}
                      lines={word.split(" ")}
                      rolling={rolls > 0}
                      onDone={() => card.current && goldBurst(card.current)}
                    />
                    <span className="sr-only" aria-live="polite">
                      {word}
                    </span>
                  </div>
                </div>
              </>
            }
            back={
              <>
                <h3 className="text-[max(1.25rem,6cqw)]">{t.backTitle}</h3>
                <CardRules rules={t.rules} />
              </>
            }
          />

          <div className="mx-auto mt-10 flex max-w-[44rem] flex-wrap items-center gap-3 lg:mt-14">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setRolls((r) => r + 1);
              }}
              className="btn btn-quiet max-sm:w-full"
            >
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
