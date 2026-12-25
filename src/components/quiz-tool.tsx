"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { QuizText } from "@/content/tools/quiz";
import { colorBurst } from "@/lib/confetti";
import type { Locale } from "@/lib/i18n";
import { inMemory } from "@/lib/memory";
import { CRYING_CALL, draw, traps } from "@/lib/quiz/game";
import { shareInvitation } from "@/lib/share";
import { ToolHero } from "./tool-hero";

/** `answers` holds one "I say it's a trap" per situation already played. */
const memory = inMemory<{ game: number[]; answers: boolean[]; turn: number }>({ game: [], answers: [], turn: 0 });

const fill = (text: string, values: Record<string, number>) => text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));

export function QuizTool({ lang, t }: { lang: Locale; t: QuizText }) {
  const id = useId();
  const { game, answers, turn } = memory.use();
  const [status, setStatus] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const verdict = useRef<HTMLParagraphElement>(null);

  const total = game.length;
  const done = total > 0 && turn === total;
  const score = game.filter((situation, i) => answers[i] === traps[situation]).length;
  const current = game[turn];
  const answered = answers.length > turn;
  const right = current !== undefined && answers[turn] === traps[current];

  // After every step, take keyboard and screen reader users to what changed.
  const place = `${total}-${turn}-${answered}`;
  const shown = useRef(place);
  useEffect(() => {
    if (shown.current === place) return;
    shown.current = place;
    const target = answered ? verdict.current : heading.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest" });
    if (done && heading.current) colorBurst(heading.current);
  }, [place, answered, done]);

  const start = () => {
    setStatus("");
    memory.update({ game: draw(), answers: [], turn: 0 });
  };
  const share = async () => {
    const message = fill(t.shareMessage, { score, total });
    const link = `${window.location.origin}/${lang}/quiz`;
    const result = await shareInvitation(message, link);
    setStatus(result === "copied" ? t.copied : result === "failed" ? `${t.copyError} ${message} ${link}` : "");
  };

  const title = "scroll-mt-28 text-[1.9rem] outline-none lg:text-[2.4rem]";
  return (
    <div className="relative overflow-clip pb-16 lg:pb-24" style={{ "--accent": "#ff9ad5" } as React.CSSProperties}>
      <ToolHero art="quiz" accent="#ff9ad5" title={t.title}>
        <p>{t.text}</p>
      </ToolHero>
      <div className="shell relative mt-8 lg:mt-10">
        <section aria-labelledby={`${id}-title`} className="tool-panel max-w-[52rem] p-5 sm:p-9">
          {total === 0 && (
            <>
              <h2 id={`${id}-title`} className="sr-only">
                {t.startButton}
              </h2>
              <p className="max-w-[40rem] text-lg">{t.rules}</p>
              <button type="button" onClick={start} className="btn btn-gold mt-6 max-sm:w-full">
                {t.startButton}
              </button>
              <p className="mt-6 text-[0.9688rem] text-muted">{t.privacy}</p>
            </>
          )}

          {current !== undefined && (
            <>
              <p className="text-muted">{fill(t.progress, { n: turn + 1, total })}</p>
              <div aria-hidden className="mt-2.5 mb-6 flex gap-1.5">
                {game.map((situation, i) => (
                  <span
                    key={situation}
                    className={`h-2 flex-1 rounded-full ${i >= answers.length ? (i === turn ? "bg-[var(--accent)]" : "bg-muted/30") : answers[i] === traps[situation] ? "bg-pine-text" : "bg-gold"}`}
                  />
                ))}
              </div>
              <h2 id={`${id}-title`} ref={heading} tabIndex={-1} className={title}>
                {t.situations[current]!.from}
              </h2>
              <div className="mt-5 rounded-3xl rounded-tl-md bg-[#f4efe6] p-5 text-[#1a1005] sm:p-7">
                <p className="text-[1.2rem] leading-relaxed font-medium sm:text-[1.4rem]">{t.situations[current]!.text}</p>
                <p className="mt-4 text-[0.9375rem] text-[#5c4a34]">{t.invented}</p>
              </div>
              {answered ? (
                <div className="mt-6" data-right={right}>
                  <p ref={verdict} tabIndex={-1} className="scroll-mt-28 font-display text-[1.65rem] leading-tight outline-none">
                    <span className={right ? "text-pine-text" : "text-gold"}>{right ? t.right : t.wrong}</span>{" "}
                    {traps[current] ? t.wasTrap : t.wasReal}
                  </p>
                  <p className="mt-3 max-w-[42rem] text-lg text-text/90">{t.situations[current]!.why}</p>
                  {current === CRYING_CALL && <p className="mt-4 max-w-[42rem] border-l-2 border-[var(--accent)] pl-5 text-lg font-semibold">{t.practice}</p>}
                  <button type="button" onClick={() => memory.update({ turn: turn + 1 })} className="btn btn-gold mt-6 max-sm:w-full">
                    {turn + 1 === total ? t.finish : t.next}
                  </button>
                </div>
              ) : (
                <div className="mt-6">
                  <p className="font-semibold">{t.question}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {([false, true] as const).map((trap) => (
                      <button
                        key={String(trap)}
                        type="button"
                        onClick={() => memory.update({ answers: [...answers, trap] })}
                        className={`min-h-16 rounded-2xl border-2 bg-bg/60 px-5 font-display text-[1.4rem] hover:bg-raised ${trap ? "border-gold/60 hover:border-gold" : "border-pine-text/60 hover:border-pine-text"}`}
                      >
                        {trap ? t.trap : t.real}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {done && (
            <div className="text-center" data-testid="score">
              <h2 id={`${id}-title`} ref={heading} tabIndex={-1} className="living scroll-mt-28 text-[clamp(3rem,10vw,6rem)] outline-none">
                {fill(t.scoreTitle, { score, total })}
              </h2>
              <p className="mt-4 text-xl">{score >= total - 1 ? t.results.high : score >= total / 2 ? t.results.middle : t.results.low}</p>
              <div className="mx-auto mt-8 max-w-[34rem] rounded-3xl border border-gold/40 bg-gold/10 p-6">
                <h3 className="text-[1.4rem] text-gold">{t.habitTitle}</h3>
                <p className="mt-2 text-lg font-medium">{t.habit}</p>
              </div>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={start} className="btn btn-gold max-sm:w-full">
                  {t.again}
                </button>
                <button type="button" onClick={share} className="btn btn-quiet max-sm:w-full">
                  {t.share}
                </button>
              </div>
              <p role="status" className="mt-4 break-words select-text">
                {status}
              </p>
              <p className="mt-4 text-[0.9688rem] text-muted">{t.privacy}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
