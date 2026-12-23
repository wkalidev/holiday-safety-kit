"use client";

import { useId, useRef, useState } from "react";
import type { Dictionary } from "@/content";
import { filledContacts, updateCard, useCard, type Contact } from "@/lib/card-store";
import { generatePhrase, MAX_WORD, phraseLines, phraseSize, wordWarning } from "@/lib/code-word";
import { goldBurst } from "@/lib/confetti";
import type { Locale } from "@/lib/i18n";
import { shareInvitation } from "@/lib/share";
import { CardRules, FlipCard } from "./flip-card";
import { LogoMark } from "./logo";
import { PrintSheet, type Paper } from "./print-sheet";
import { WordReel } from "./word-reel";

const MASK = ["•••••", "•••••"];
const field =
  "block min-h-12 w-full rounded-xl border border-muted/45 bg-bg px-4 text-text placeholder:text-muted/80 hover:border-gold/60 focus-visible:outline-offset-2";

/**
 * Fields have no name and are in no <form>, so they can't end up in an address.
 * Spell checkers, autofill and translators are told to stay away: some of them send text to a server.
 */
const privateField = {
  autoComplete: "off",
  autoCorrect: "off",
  spellCheck: false,
  translate: "no",
  "data-1p-ignore": true,
  "data-lpignore": "true",
  "data-gramm": "false",
} as const;

export function CardTool({ lang, t }: { lang: Locale; t: Dictionary }) {
  const tool = t.tool;
  const card = useCard();
  const id = useId();
  const face = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [roll, setRoll] = useState({ id: 0, on: false });
  const [paper, setPaper] = useState<Paper>(lang === "en" ? "letter" : "a4");
  const [keepStatus, setKeepStatus] = useState("");
  const [shareStatus, setShareStatus] = useState<{ text: string; link?: string }>({ text: "" });

  const word = card.word.trim();
  const contacts = filledContacts(card.contacts);
  const warning = card.own ? wordWarning(card.word, card.family) : null;
  const lines = shown ? phraseLines(word) : MASK;
  const spin = (on: boolean) => setRoll((r) => ({ id: r.id + 1, on }));

  const generate = (count: 2 | 3) => {
    updateCard({ word: generatePhrase(lang, count), own: false, count });
    setFlipped(false);
    spin(true);
  };
  const toggleWord = () => {
    setShown((s) => !s);
    setFlipped(false);
    spin(!shown);
  };
  const setContact = (index: number, change: Partial<Contact>) =>
    updateCard({ contacts: card.contacts.map((c, i) => (i === index ? { ...c, ...change } : c)) });

  const download = async () => {
    try {
      const { drawCard, saveBlob } = await import("@/lib/card-image");
      const css = getComputedStyle(document.documentElement);
      const font = (name: string) => css.getPropertyValue(`--font-${name}`);
      const blob = await drawCard(card, t, {
        display: font("caprasimo"),
        sans: font("inter"),
        mono: font("jetbrains"),
      });
      saveBlob(blob, `${tool.file}.png`);
      setKeepStatus(tool.downloaded);
    } catch {
      setKeepStatus(tool.downloadError);
    }
  };

  const share = async () => {
    // Built from fixed parts only: nothing from the card is reachable here.
    const link = `${window.location.origin}/${lang}/card`;
    const result = await shareInvitation(tool.shareMessage, link);
    if (result === "copied") setShareStatus({ text: tool.copied });
    else if (result === "failed") setShareStatus({ text: tool.copyError, link });
    else setShareStatus({ text: "" });
  };

  return (
    <>
      <div className="relative overflow-clip pt-28 pb-24 lg:pt-36 lg:pb-32">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-[70rem] mask-[linear-gradient(#000_60%,transparent)] bg-[radial-gradient(46%_38%_at_28%_48%,#d9334f33,transparent_72%),radial-gradient(40%_34%_at_14%_18%,#ffb5472b,transparent_70%)]"
        />
        <div className="shell relative">
          <h1 className="text-title">{tool.title}</h1>
          <p className="mt-5 flex max-w-[46rem] items-start gap-3 text-lg text-text/85">
            <svg viewBox="0 0 24 24" className="mt-0.5 size-6 shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="5" y="11" width="14" height="9.5" rx="2.5" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2" />
            </svg>
            {tool.privacy}
          </p>

          <div className="mt-12 grid gap-14 lg:mt-16 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start" translate="no">
              <FlipCard
                ref={face}
                flipped={flipped}
                tall
                front={
                  <>
                    <div className="relative flex items-center gap-[2.5cqw]">
                      <LogoMark className="size-[max(1.75rem,8.5cqw)] shrink-0 text-gold" />
                      <span className="min-w-0 font-display text-[max(1.0625rem,4cqw)] leading-tight break-words">
                        {card.family.trim()}
                      </span>
                      <span className="ml-auto shrink-0 rounded-full bg-gold px-[max(0.7rem,2.2cqw)] py-[max(0.2rem,0.7cqw)] text-[max(0.8125rem,2.3cqw)] font-bold text-on-gold">
                        {tool.private}
                      </span>
                    </div>
                    <div className="relative mt-auto">
                      <p className="text-[max(0.9375rem,2.7cqw)] font-medium text-text">{t.card.wordLabel}</p>
                      {word ? (
                        <div
                          className="mt-[1cqw] tracking-[-0.02em] text-[#fff3dc]"
                          style={{ fontSize: `${phraseSize(lines) * 100}cqw` }}
                        >
                          <WordReel
                            key={roll.id}
                            lines={lines}
                            rolling={roll.on}
                            onDone={() => shown && face.current && goldBurst(face.current)}
                          />
                        </div>
                      ) : (
                        <p className="mt-[2cqw] font-display text-[max(1.5rem,7cqw)] leading-tight text-[#fff3dc]">
                          {tool.empty}
                        </p>
                      )}
                      {word && (
                        <p className="sr-only" aria-live="polite" data-testid="word">
                          {shown ? word : tool.hidden}
                        </p>
                      )}
                    </div>
                  </>
                }
                back={
                  <>
                    <h2 className="text-[max(1.25rem,5.4cqw)] tracking-[-0.015em]">{t.card.backTitle}</h2>
                    <CardRules rules={t.card.rules} compact={contacts.length > 0} />
                    {contacts.length > 0 && (
                      <ul
                        aria-label={tool.numbers}
                        className="mt-auto grid gap-[0.6cqw] border-t border-gold/40 pt-[1.6cqw] text-[max(0.8125rem,2.7cqw)] leading-snug"
                      >
                        {contacts.map((contact, i) => (
                          <li key={i} className="flex justify-between gap-3">
                            <span className="min-w-0 truncate font-medium">{contact.name}</span>
                            <span className="font-mono font-bold whitespace-nowrap">{contact.phone}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                }
              />
              <div className="mx-auto mt-9 flex max-w-[44rem] flex-wrap gap-3 lg:mt-12">
                {word ? (
                  <button
                    type="button"
                    onClick={toggleWord}
                    className={`btn max-sm:w-full ${shown ? "btn-quiet" : "btn-gold"}`}
                  >
                    {shown ? tool.hide : tool.show}
                  </button>
                ) : (
                  <button type="button" onClick={() => generate(card.count)} className="btn btn-gold max-sm:w-full">
                    {tool.generate}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="btn btn-quiet self-center max-sm:w-full"
                >
                  {flipped ? t.card.flipBack : t.card.flip}
                </button>
              </div>
            </div>

            <div className="grid content-start gap-12">
              <section aria-labelledby={`${id}-word`}>
                <h2 id={`${id}-word`} className="text-[1.9rem] lg:text-[2.25rem]">
                  {tool.wordTitle}
                </h2>
                <fieldset className="mt-5">
                  <legend className="font-semibold">{tool.count}</legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {([2, 3] as const).map((count, i) => (
                      <label
                        key={count}
                        className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-muted/45 px-3 text-center font-medium hover:border-gold/60 has-checked:border-gold has-checked:bg-gold/12 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold"
                      >
                        <input
                          type="radio"
                          className="sr-only"
                          checked={card.count === count}
                          onChange={() => (word && !card.own ? generate(count) : updateCard({ count }))}
                        />
                        {tool.counts[i]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {word && (
                  <button type="button" onClick={() => generate(card.count)} className="btn btn-quiet mt-3 w-full">
                    {tool.again}
                  </button>
                )}
                <label htmlFor={`${id}-own`} className="mt-7 block font-semibold">
                  {tool.own}
                </label>
                <input
                  {...privateField}
                  id={`${id}-own`}
                  type="text"
                  autoCapitalize="none"
                  maxLength={MAX_WORD}
                  aria-describedby={`${id}-hint ${id}-warning`}
                  value={card.own ? card.word : ""}
                  onChange={(e) => {
                    updateCard({ word: e.target.value, own: true });
                    setFlipped(false);
                    spin(false);
                  }}
                  className={`${field} mt-2 font-mono`}
                />
                <p id={`${id}-hint`} className="mt-2 text-[0.9688rem] text-muted">
                  {tool.ownHint}
                </p>
                <p id={`${id}-warning`} role="status" className="mt-2 text-[0.9688rem] font-medium text-gold">
                  {warning && tool.warnings[warning]}
                </p>
              </section>

              <section>
                <label htmlFor={`${id}-family`} className="block font-semibold">
                  {tool.family}
                </label>
                <input
                  {...privateField}
                  id={`${id}-family`}
                  type="text"
                  maxLength={28}
                  placeholder={tool.familyHint}
                  value={card.family}
                  onChange={(e) => updateCard({ family: e.target.value })}
                  className={`${field} mt-2`}
                />
                <fieldset className="mt-8">
                  <legend className="font-semibold">{tool.contacts}</legend>
                  <p className="mt-1 text-[0.9688rem] text-muted">{tool.contactsHint}</p>
                  <div className="mt-3 grid gap-3">
                    {card.contacts.map((contact, i) => (
                      <div key={i} className="grid grid-cols-[1fr_1.25fr] gap-2">
                        <input
                          {...privateField}
                          type="text"
                          maxLength={18}
                          aria-label={`${tool.contactN} ${i + 1}, ${tool.contactName}`}
                          placeholder={tool.contactName}
                          value={contact.name}
                          onChange={(e) => setContact(i, { name: e.target.value })}
                          className={field}
                        />
                        <input
                          {...privateField}
                          type="tel"
                          maxLength={20}
                          aria-label={`${tool.contactN} ${i + 1}, ${tool.contactPhone}`}
                          placeholder={tool.contactPhone}
                          value={contact.phone}
                          onChange={(e) => setContact(i, { phone: e.target.value })}
                          className={field}
                        />
                      </div>
                    ))}
                  </div>
                  {card.contacts.length < 3 && (
                    <button
                      type="button"
                      onClick={() => updateCard({ contacts: [...card.contacts, { name: "", phone: "" }] })}
                      className="btn btn-quiet mt-3"
                    >
                      {tool.addContact}
                    </button>
                  )}
                </fieldset>
              </section>

              <section aria-labelledby={`${id}-keep`} className="rounded-3xl border border-gold/25 bg-surface p-6 sm:p-8">
                <h2 id={`${id}-keep`} className="text-[1.9rem] lg:text-[2.25rem]">
                  {tool.keepTitle}
                </h2>
                <p className="mt-3 text-muted">{tool.keepText}</p>
                <label htmlFor={`${id}-paper`} className="mt-6 block font-semibold">
                  {tool.paper}
                </label>
                <select
                  id={`${id}-paper`}
                  value={paper}
                  onChange={(e) => setPaper(e.target.value as Paper)}
                  className={`${field} mt-2`}
                >
                  <option value="a4">{tool.papers.a4}</option>
                  <option value="letter">{tool.papers.letter}</option>
                </select>
                <div className="mt-5 grid gap-3">
                  <button
                    type="button"
                    disabled={!word}
                    onClick={() => window.print()}
                    className={`btn w-full disabled:cursor-not-allowed disabled:border disabled:border-muted/30 disabled:text-muted ${word && shown ? "btn-gold" : "btn-quiet"}`}
                  >
                    {tool.print}
                  </button>
                  <button
                    type="button"
                    disabled={!word}
                    onClick={download}
                    className="btn btn-quiet w-full disabled:cursor-not-allowed disabled:border-muted/30 disabled:text-muted"
                  >
                    {tool.download}
                  </button>
                </div>
                <p role="status" className="mt-3 text-[0.9688rem] text-text/85">
                  {word ? keepStatus : tool.needWord}
                </p>
              </section>

              <section aria-labelledby={`${id}-share`}>
                <h2 id={`${id}-share`} className="text-[1.65rem]">
                  {tool.shareTitle}
                </h2>
                <p className="mt-3 text-muted">{tool.shareText}</p>
                <button type="button" onClick={share} className="btn btn-quiet mt-5 max-sm:w-full">
                  {tool.share}
                </button>
                <p role="status" className="mt-3 text-[0.9688rem] text-text/85">
                  {shareStatus.text} {shareStatus.link && <span className="font-mono break-all select-all">{shareStatus.link}</span>}
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
      {word && <PrintSheet card={card} t={t} paper={paper} />}
    </>
  );
}
