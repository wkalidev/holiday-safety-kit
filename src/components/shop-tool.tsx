"use client";

import { useReducedMotion } from "framer-motion";
import Link from "next/link";
import * as m from "framer-motion/m";
import { useEffect, useId, useRef, useState } from "react";
import type { Dictionary } from "@/content";
import type { HelpText } from "@/content/tools/help";
import { contactsForShop, inLanguage } from "@/lib/help/contacts";
import type { Locale } from "@/lib/i18n";
import type { CheckResult, ShopReport } from "@/lib/shop/check";
import { ToolHero } from "./tool-hero";
import { Signal, signalRow, type Status } from "./status";

type Text = Dictionary["check"];
type State = { step: "idle" | "loading" } | { step: "done"; report: ShopReport } | { step: "error"; text: string };

const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");

/** "12 days", "8 months" or "15 years", in the visitor's language. */
function duration(lang: Locale, days: number) {
  const [amount, unit] = days < 60 ? [days, "day"] : days < 730 ? [Math.floor(days / 30.44), "month"] : [Math.floor(days / 365.25), "year"];
  return new Intl.NumberFormat(lang, { style: "unit", unit: unit as string, unitDisplay: "long" }).format(amount as number);
}

function signals(report: ShopReport, t: Text, lang: Locale): { status: Status; title: string; text: string }[] {
  const { age, name, https, page } = report;
  const values = {
    age: age.days === null ? "" : duration(lang, age.days),
    shop: "shop" in name ? name.shop : "",
  };
  const ageText = age.days === null ? t.age.unknown : age.status === "check" ? t.age.recent : t.age.old;
  const part = (key: "contact" | "returns" | "legal") => ({
    status: page[key],
    title: page[key] === "good" ? t.page[key].found : t.page[key].missing,
    text: page[key] === "good" ? t.page[key].text : page.read ? t.page.missingText : t.page.unread,
  });
  return [
    { status: age.status, title: fill(ageText.title, values), text: ageText.text },
    { status: name.status, title: fill(t.name[name.kind].title, values), text: fill(t.name[name.kind].text, values) },
    { status: https.status, ...t.https[https.kind] },
    part("contact"),
    part("returns"),
    part("legal"),
  ];
}

export function ShopTool({ lang, t, labels, title, countryNames }: { lang: Locale; t: Text; labels: Record<Status, string>; title: string; countryNames: HelpText["countries"] }) {
  const id = useId();
  const [link, setLink] = useState("");
  const [state, setState] = useState<State>({ step: "idle" });
  const heading = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();

  // Once the results are on the page, take keyboard and screen reader users to them.
  useEffect(() => {
    if (state.step === "done") heading.current?.focus();
  }, [state]);

  const check = async () => {
    if (state.step === "loading") return;
    if (!link.trim()) return setState({ step: "error", text: t.errors.invalid });
    setState({ step: "loading" });
    try {
      const reply = await fetch("/api/check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ link }),
        signal: AbortSignal.timeout(30_000),
      });
      if (reply.status === 429) return setState({ step: "error", text: t.errors.busy });
      const result = (await reply.json()) as CheckResult;
      if (!result.ok) return setState({ step: "error", text: t.errors[result.error] });
      setState({ step: "done", report: result.report });
    } catch {
      setState({ step: "error", text: t.errors.failed });
    }
  };

  return (
    <div className="relative overflow-clip pb-16 lg:pb-24" style={{ "--accent": "#8ccbff" } as React.CSSProperties}>
      <ToolHero art="shop" accent="#8ccbff" title={title}>
        <p>{t.text}</p>
      </ToolHero>
      <div className="shell relative">

        <div className="tool-panel mt-8 max-w-[52rem] p-5 sm:p-8">
          <label htmlFor={`${id}-link`} className="block font-semibold">
            {t.label}
          </label>
          {/* No <form> and no name: the link can't end up in the address of this page. */}
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              id={`${id}-link`}
              type="text"
              inputMode="url"
              enterKeyHint="go"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              translate="no"
              maxLength={2048}
              placeholder={t.placeholder}
              value={link}
              aria-invalid={state.step === "error"}
              aria-describedby={`${id}-privacy ${id}-error`}
              onChange={(event) => setLink(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && !event.nativeEvent.isComposing && check()}
              className="block min-h-13 w-full min-w-0 flex-1 rounded-xl border border-muted/45 bg-bg px-4 font-mono text-text placeholder:text-muted/80 hover:border-ice/60"
            />
            <button type="button" onClick={check} aria-disabled={state.step === "loading"} className="btn btn-gold sm:min-w-44">
              {state.step === "loading" ? t.loading : t.button}
            </button>
          </div>
          <p id={`${id}-error`} role="alert" className="mt-3 font-medium text-gold empty:mt-0">
            {state.step === "error" ? state.text : ""}
          </p>
          <p id={`${id}-privacy`} className="mt-3 text-[0.9688rem] text-muted">
            {t.privacy}
          </p>
          <p role="status" className="sr-only">
            {state.step === "loading" ? t.loadingLong : ""}
          </p>
        </div>

        {state.step === "loading" && (
          <div aria-hidden className="mt-12 grid max-w-[52rem] gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-raised/60 motion-safe:animate-pulse" style={{ animationDelay: `${i * 160}ms` }} />
            ))}
          </div>
        )}

        {state.step === "done" && (
          <section aria-labelledby={`${id}-result`} className="mt-14 max-w-[52rem]">
            <h2 id={`${id}-result`} ref={heading} tabIndex={-1} className="text-[1.9rem] outline-none lg:text-[2.25rem]">
              {t.resultTitle}
            </h2>
            <p className="mt-3 font-mono text-lg break-all text-ice" translate="no" data-testid="host">
              {state.report.host}
            </p>
            {state.report.leadsTo && (
              <p className="mt-3 rounded-2xl border border-gold/40 bg-gold/8 p-4">
                {t.leadsTo}{" "}
                <span className="font-mono break-all text-gold" translate="no">
                  {state.report.leadsTo}
                </span>
              </p>
            )}
            <ul key={state.report.host} className="mt-7 grid gap-3">
              {signals(state.report, t, lang).map((signal, i) => (
                <m.li
                  key={i}
                  initial={reduced ? false : { opacity: 0, x: 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.4, type: "spring", stiffness: 120, damping: 18 }}
                  data-status={signal.status}
                  className={signalRow}
                >
                  <Signal label={labels[signal.status]} {...signal} />
                </m.li>
              ))}
            </ul>
            <p className="mt-6 text-lg font-medium">{t.limits}</p>
          </section>
        )}

        <div className="mt-14 grid gap-14 lg:grid-cols-2 lg:gap-16">
          <section aria-labelledby={`${id}-manual`}>
            <h2 id={`${id}-manual`} className="text-[1.9rem] lg:text-[2.25rem]">
              {t.manualTitle}
            </h2>
            <ul className="mt-6 grid gap-5">
              {t.manual.map((item) => (
                <li key={item.title} className="border-l-2 border-ice/50 pl-5">
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-muted">{item.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby={`${id}-paid`} className="rounded-3xl border border-gold/30 bg-raised p-6 sm:p-8">
            <h2 id={`${id}-paid`} className="text-[1.9rem] lg:text-[2.25rem]">
              {t.paidTitle}
            </h2>
            <ol className="mt-6 grid gap-5">
              {t.paid.map((item, i) => (
                <li key={item.title} className="grid grid-cols-[2rem_1fr]">
                  <span aria-hidden className="font-display text-xl text-gold">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-muted">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ul className="mt-4 pl-8">
              {contactsForShop(lang).map((contact) => (
                <li key={contact.id}>
                  <a href={contact.url && inLanguage(contact.url, lang)} rel="noreferrer" className="inline-flex min-h-11 items-center wrap-anywhere text-gold underline underline-offset-4 hover:text-text">
                    {contact.country === "other" ? "" : `${countryNames[contact.country]}: `}
                    {inLanguage(contact.name, lang)}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-2 pl-8 text-[0.9688rem] text-muted">{t.servicesNote}</p>
            <Link href={`/${lang}/help`} className="btn btn-quiet mt-6 max-sm:w-full">
              {t.helpLink}
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
