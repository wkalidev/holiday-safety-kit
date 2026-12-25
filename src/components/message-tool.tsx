"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import type { MessageText } from "@/content/tools/message";
import type { Locale } from "@/lib/i18n";
import { inMemory } from "@/lib/memory";
import { assess, channels, questions, replies, requests, sendersFor, type Answers } from "@/lib/message/check";
import { ToolHero } from "./tool-hero";

/** Step 0 is the first choice, 1 to 5 are the questions, 6 is the result. */
const memory = inMemory<{ step: number; answers: Partial<Answers> }>({ step: 0, answers: {} });
const LAST = questions.length + 1;

const choice =
  "flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl border border-muted/45 bg-bg/60 px-5 py-3.5 text-left text-lg leading-snug font-semibold hover:border-[var(--accent)] hover:bg-raised";

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-[var(--accent)]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m6 3 5 5-5 5" />
    </svg>
  );
}

function List({ items, mark }: { items: string[]; mark: "do" | "dont" | "clue" }) {
  const drawn = { do: "m4 10.500 4 4 8-9", dont: "m5 5 10 10M15 5 5 15", clue: "M10 4v7M10 15.500v.1" }[mark];
  const color = { do: "text-pine-text", dont: "text-cranberry-text", clue: "text-gold" }[mark];
  return (
    <ul className="mt-4 grid gap-3.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3.5">
          <svg viewBox="0 0 20 20" className={`mt-1 size-5 shrink-0 ${color}`} fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={drawn} />
          </svg>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Result({ answers, lang, t, heading }: { answers: Answers; lang: Locale; t: MessageText; heading: React.RefObject<HTMLHeadingElement | null> }) {
  const { level, clues, trick, dont, links } = assess(answers);
  const family = answers.sender === "family";
  const title = "text-[1.65rem] leading-tight";
  const link = "btn btn-quiet max-sm:w-full";
  return (
    <div data-level={level}>
      <div className={`rounded-3xl border p-6 sm:p-9 ${level === "stop" ? "border-gold bg-gold/12" : "border-[var(--accent)]/45 bg-raised"}`}>
        <h2 ref={heading} tabIndex={-1} className="text-[2rem] outline-none lg:text-[2.75rem]">
          {t.levels[level].title}
        </h2>
        <p className="mt-4 max-w-[42rem] text-lg">{t.levels[level].text}</p>
      </div>
      <div className="mt-10 grid gap-x-16 gap-y-11 lg:grid-cols-2">
        <section>
          <h3 className={title}>{t.cluesTitle}</h3>
          {clues.length ? <List mark="clue" items={clues.map((clue) => t.clues[clue])} /> : <p className="mt-4">{t.noClues}</p>}
        </section>
        <section>
          <h3 className={title}>{t.doTitle}</h3>
          <List
            mark="do"
            items={[...(level === "stop" ? [answers.channel === "call" ? t.stopFirst.call : t.stopFirst.other] : []), t.verify[answers.sender], ...(family ? [t.word] : []), t.tell]}
          />
        </section>
        {trick && (
          <section data-trick={trick}>
            <h3 className={title}>{t.trickTitle}</h3>
            <p className="mt-4 font-semibold">{t.tricks[trick].title}</p>
            <p className="mt-1.5 text-text/85">{t.tricks[trick].text}</p>
          </section>
        )}
        <section>
          <h3 className={title}>{t.dontTitle}</h3>
          <List mark="dont" items={[...dont.map((request) => t.dont[request]), t.dontContact, ...(family ? [t.dontWord] : [])]} />
        </section>
        <section>
          <h3 className={title}>{t.tipTitle}</h3>
          <p className="mt-4 text-text/85">{t.tips[answers.channel]}</p>
        </section>
        <section>
          <h3 className={title}>{t.linksTitle}</h3>
          <div className="mt-4 flex flex-wrap gap-3">
            {links.map((page) => (
              <Link key={page} href={`/${lang}/${page}`} prefetch={false} className={link}>
                {t.links[page]}
              </Link>
            ))}
            <Link href={`/${lang}/help`} prefetch={false} className={link}>
              {t.links.help}
            </Link>
          </div>
        </section>
      </div>
      <p className="mt-10 border-l-2 border-gold/60 pl-5 text-lg">{t.limits}</p>
    </div>
  );
}

export function MessageTool({ lang, t }: { lang: Locale; t: MessageText }) {
  const id = useId();
  const { step, answers } = memory.use();
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(step);

  // After each answer, take keyboard and screen reader users to the next question.
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [step]);

  const answer = (part: Partial<Answers>) => memory.update({ answers: { ...answers, ...part }, step: step + 1 });
  const question = questions[step - 1];
  const asks = answers.asks ?? [];
  const title = question ? t.questions[question] : t.start;
  const hint = question && question !== "sender" ? t.hints[question] : "";
  const options =
    step === 0
      ? channels.map((channel) => ({ key: channel as string, text: t.channels[channel], pick: () => memory.update({ step: 1, answers: { channel } }) }))
      : question === "sender"
        ? sendersFor[answers.channel!].map((sender) => ({ key: sender as string, text: t.senders[sender], pick: () => answer({ sender }) }))
        : question && question !== "asks"
          ? replies.map((reply) => ({ key: reply as string, text: t.replies[reply], pick: () => answer({ [question]: reply }) }))
          : [];

  return (
    <div className="relative overflow-clip pb-16 lg:pb-24" style={{ "--accent": "#c4a0ff" } as React.CSSProperties}>
      <ToolHero art="message" accent="#c4a0ff" title={t.title}>
        <p>{t.text}</p>
      </ToolHero>
      <div className="shell relative mt-8 lg:mt-10">
        {step < LAST ? (
          <section aria-labelledby={`${id}-question`} className="tool-panel max-w-[52rem] p-5 sm:p-9">
            {step > 0 && (
              <div className="mb-5">
                <p className="text-muted">{t.progress.replace("{n}", String(step)).replace("{total}", String(questions.length))}</p>
                <div aria-hidden className="mt-2.5 flex gap-1.5">
                  {questions.map((name, i) => (
                    <span key={name} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-[var(--accent)]" : "bg-muted/30"}`} />
                  ))}
                </div>
              </div>
            )}
            <h2 id={`${id}-question`} ref={heading} tabIndex={-1} className="scroll-mt-28 text-[1.9rem] outline-none lg:text-[2.4rem]">
              {title}
            </h2>
            {hint && <p className="mt-3 text-text/80">{hint}</p>}
            {question === "asks" ? (
              <>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {requests.map((request) => (
                    <button
                      key={request}
                      type="button"
                      aria-pressed={asks.includes(request)}
                      onClick={() =>
                        memory.update({ answers: { ...answers, asks: asks.includes(request) ? asks.filter((r) => r !== request) : [...asks, request] } })
                      }
                      className={`${choice} aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent)]/18`}
                    >
                      {t.asks[request]}
                      <span aria-hidden className={`grid size-6 shrink-0 place-items-center rounded-md border-2 ${asks.includes(request) ? "border-[var(--accent)] bg-[var(--accent)] text-bg" : "border-muted/60"}`}>
                        {asks.includes(request) && (
                          <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m4 10.500 4 4 8-9" />
                          </svg>
                        )}
                      </span>
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => answer({ asks })} className="btn btn-gold mt-5 mr-3 max-sm:w-full">
                  {asks.length ? t.next : t.none}
                </button>
              </>
            ) : (
              <div className={`mt-6 grid gap-3 ${options.length > 3 ? "sm:grid-cols-2" : ""}`}>
                {options.map(({ key, text, pick }) => (
                  <button key={`${step}-${key}`} type="button" onClick={pick} className={choice}>
                    {text}
                    <Arrow />
                  </button>
                ))}
              </div>
            )}
            {step > 0 ? (
              <button type="button" onClick={() => memory.update({ step: step - 1 })} className="btn btn-quiet mt-6">
                {t.back}
              </button>
            ) : (
              <p className="mt-6 text-[0.9688rem] text-muted">{t.privacy}</p>
            )}
          </section>
        ) : (
          <>
            <Result answers={answers as Answers} lang={lang} t={t} heading={heading} />
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={() => memory.update({ step: 0, answers: {} })} className="btn btn-gold max-sm:w-full">
                {t.again}
              </button>
              <button type="button" onClick={() => memory.update({ step: step - 1 })} className="btn btn-quiet max-sm:w-full">
                {t.back}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
