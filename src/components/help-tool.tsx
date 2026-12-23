"use client";

import { useId } from "react";
import type { HelpText } from "@/content/tools/help";
import { useEarlyInput } from "@/lib/early-input";
import { contactsFor, countries, inLanguage, type Country } from "@/lib/help/contacts";
import { planFor, situations, toggle, type Situation, type Step } from "@/lib/help/steps";
import type { Locale } from "@/lib/i18n";
import { inMemory } from "@/lib/memory";
import { ToolHero } from "./tool-hero";

const memory = inMemory<{ chosen: Situation[]; done: Step[]; country: Country | "" }>({ chosen: [], done: [], country: "" });

const outlined = "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold";
const contactLink =
  "inline-flex min-h-11 items-center font-semibold text-gold underline decoration-gold/50 underline-offset-4 hover:text-text";

function Tick({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border-2 ${on ? "border-pine-text bg-pine-text text-bg" : "border-muted/60"}`}
    >
      {on && (
        <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="m4.500 10.500 3.700 3.700 7.300-8" />
        </svg>
      )}
    </span>
  );
}

export function HelpTool({ lang, t }: { lang: Locale; t: HelpText }) {
  useEarlyInput();
  const id = useId();
  const { chosen, done, country } = memory.use();
  const plan = planFor(chosen);
  const finished = plan.filter((step) => done.includes(step)).length;
  const date = (day: string) => new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(new Date(day));

  return (
    <div className="relative overflow-clip pb-16 lg:pb-24">
      <ToolHero art="help" accent="#ffb547" title={t.title} calm>
        <p>{t.text}</p>
      </ToolHero>
      <div className="shell mt-8 grid gap-12 lg:mt-10 lg:grid-cols-[1.35fr_1fr] lg:items-start lg:gap-16">
        <div className="grid gap-12">
          <fieldset className="min-w-0">
            <legend className="font-display text-[1.9rem] leading-none tracking-[-0.02em] lg:text-[2.25rem]">{t.whatTitle}</legend>
            <p className="mt-3 text-muted">{t.whatHint}</p>
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {situations.map((situation) => (
                <label
                  key={situation}
                  className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border border-muted/45 bg-surface px-4 py-3 font-medium hover:border-gold/60 has-checked:border-gold has-checked:bg-gold/12 ${outlined}`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={chosen.includes(situation)}
                    onChange={() => memory.update({ chosen: toggle(chosen, situation) })}
                  />
                  <Tick on={chosen.includes(situation)} />
                  {t.situations[situation]}
                </label>
              ))}
            </div>
            <p className="mt-4 text-[0.9688rem] text-muted">{t.privacy}</p>
          </fieldset>

          {plan.length > 0 && (
            <section aria-labelledby={`${id}-steps`}>
              <h2 id={`${id}-steps`} className="text-[1.9rem] lg:text-[2.25rem]">
                {t.stepsTitle}
              </h2>
              <p role="status" className="mt-3 text-muted">
                {t.progress.replace("{done}", String(finished)).replace("{total}", String(plan.length))}
              </p>
              <ol className="mt-5 grid gap-3">
                {plan.map((step) => {
                  const on = done.includes(step);
                  return (
                    <li key={step} data-step={step}>
                      <label
                        className={`flex cursor-pointer gap-4 rounded-2xl border p-4 sm:p-5 ${on ? "border-pine-text/40 bg-surface" : "border-gold/25 bg-raised hover:border-gold/60"} ${outlined}`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={on}
                          aria-describedby={`${id}-${step}`}
                          aria-label={t.steps[step].title}
                          onChange={() => memory.update({ done: on ? done.filter((s) => s !== step) : [...done, step] })}
                        />
                        <Tick on={on} />
                        <span>
                          <span className={`block text-lg leading-snug font-semibold ${on ? "text-muted" : ""}`}>{t.steps[step].title}</span>
                          <span id={`${id}-${step}`} className={`mt-1.5 block ${on ? "text-muted" : "text-text/85"}`}>
                            {t.steps[step].text}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-6 border-l-2 border-gold/60 pl-5 text-lg">{t.honest}</p>
            </section>
          )}
        </div>

        <section aria-labelledby={`${id}-contacts`} className="rounded-3xl border border-gold/25 bg-surface p-5 sm:p-8 lg:self-start">
          <h2 id={`${id}-contacts`} className="text-[1.9rem]">
            {t.countryTitle}
          </h2>
          <label htmlFor={`${id}-country`} className="mt-5 block font-semibold">
            {t.countryLabel}
          </label>
          <select
            id={`${id}-country`}
            value={country}
            autoComplete="off"
            onChange={(event) => memory.update({ country: event.target.value as Country | "" })}
            className="mt-2 block min-h-12 w-full rounded-xl border border-muted/45 bg-bg px-4 text-text hover:border-gold/60"
          >
            <option value="">{t.countryEmpty}</option>
            {countries.map((code) => (
              <option key={code} value={code}>
                {t.countries[code]}
              </option>
            ))}
          </select>
          <p className="mt-4 text-text/85">{country === "other" ? t.otherText : t.bankFirst}</p>
          {country && (
            <ul className="mt-5 grid gap-5" data-testid="contacts">
              {contactsFor(country, chosen).map((contact) => (
                <li key={contact.id} className="border-t border-muted/25 pt-4">
                  <h3 className="text-xl">{inLanguage(contact.name, lang)}</h3>
                  <p className="mt-1.5 text-text/85">{t.contacts[contact.id]}</p>
                  <div className="mt-1 flex flex-wrap gap-x-6">
                    {contact.phone && (
                      <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={contactLink}>
                        {t.call.replace("{phone}", contact.phone)}
                      </a>
                    )}
                    {contact.email && (
                      <a href={`mailto:${contact.email}`} className={`${contactLink} break-all`}>
                        {t.write.replace("{email}", contact.email)}
                      </a>
                    )}
                    {contact.url && (
                      <a href={inLanguage(contact.url, lang)} rel="noreferrer" className={contactLink}>
                        {t.open}
                      </a>
                    )}
                  </div>
                  <p className="text-[0.9375rem] text-muted">
                    {t.checked.replace("{date}", date(contact.checked))}{" "}
                    <a href={contact.source} rel="noreferrer" className="inline-block py-2.5 underline underline-offset-4 hover:text-text">
                      {t.source}
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
