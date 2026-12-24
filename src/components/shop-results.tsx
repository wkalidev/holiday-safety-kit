"use client";

import { useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import Link from "next/link";
import type { Dictionary } from "@/content";
import type { Locale } from "@/lib/i18n";
import type { ShopReport } from "@/lib/shop/check";
import type { Piece } from "@/lib/shop/difference";
import { Signal, signalRow, StatusIcon, type Status } from "./status";

type Text = Dictionary["check"];
type Row = { status: Status; title: string; text: string };

export const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");

/** "12 days", "8 months" or "15 years", in the visitor's language. */
function duration(lang: Locale, days: number) {
  const [amount, unit] = days < 60 ? [days, "day"] : days < 730 ? [Math.floor(days / 30.44), "month"] : [Math.floor(days / 365.25), "year"];
  return new Intl.NumberFormat(lang, { style: "unit", unit: unit as string, unitDisplay: "long" }).format(amount as number);
}

/** Every sign as words. The name comes first, because a copied name matters most. */
function rows({ age, name, answered, https, page, parked }: ShopReport, t: Text, lang: Locale): Row[] {
  const values = { age: age.days === null ? "" : duration(lang, age.days), ending: age.ending, shop: "shop" in name ? name.shop : "" };
  const ageText = age.gap ? t.age.gap[age.gap] : age.status === "check" ? t.age.recent : t.age.old;
  const list: Row[] = [
    { status: name.status, title: fill(t.name[name.kind].title, values), text: fill(t.name[name.kind].text, values) },
    { status: age.status, title: fill(ageText.title, values), text: ageText.text },
  ];
  // Nothing came back, or nothing readable: said once, not once per detail.
  if (!answered) return [...list, { status: "unknown", ...t.https.unknown }];
  list.push({ status: https.status, ...t.https[https.kind] });
  // A parked page has no shop sections to look for.
  if (parked) return list;
  if (!page.read) return [...list, { status: "unknown", ...t.page.unread }];
  for (const key of ["contact", "returns", "legal"] as const)
    list.push({ status: page[key], title: page[key] === "good" ? t.page[key].found : t.page[key].missing, text: page[key] === "good" ? t.page[key].text : t.page.missingText });
  return list;
}

function Marked({ pieces, label, testid }: { pieces: Piece[]; label: string; testid?: string }) {
  return (
    <div>
      <dt className="text-[0.9375rem] text-text/80">{label}</dt>
      <dd className="mt-0.5 font-mono text-[clamp(1.15rem,5.200vw,1.75rem)] leading-snug font-medium wrap-anywhere" translate="no" data-testid={testid}>
        {pieces.map((piece, i) =>
          piece.mark ? (
            <mark key={i} className="rounded-md bg-gold px-[0.12em] font-bold text-on-gold">
              {piece.text}
            </mark>
          ) : (
            piece.text
          ),
        )}
      </dd>
    </div>
  );
}

/** The largest card on the page: a name that imitates a known shop. */
function CopiedName({ row, difference, label, lang, t }: { row: Row; difference: NonNullable<ShopReport["name"]["difference"]>; label: string; lang: Locale; t: Text["copy"] }) {
  const marks = difference.seen.filter((piece) => piece.mark).map((piece) => piece.text);
  return (
    <div className="rounded-3xl border-2 border-gold bg-[linear-gradient(135deg,#ffb54738,#ffb54714)] p-5 shadow-[0_0_60px_-18px_#ffb547] sm:p-8" data-testid="copied">
      <p className="flex items-center gap-3 font-semibold text-gold">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold text-on-gold">
          <StatusIcon status="check" />
        </span>
        {label}
      </p>
      <h3 className="mt-4 text-[1.75rem] sm:text-[2.2rem]">{row.title}</h3>
      <p className="mt-2 text-text/90">{row.text}</p>
      <dl className="mt-5 grid gap-4 rounded-2xl bg-bg/70 p-4 sm:p-5">
        <Marked label={t.seen} pieces={difference.seen} testid="seen" />
        {difference.usual && <Marked label={t.usual} pieces={difference.usual} testid="usual" />}
        {marks.length > 0 && (
          <div>
            <dt className="text-[0.9375rem] text-text/80">{t.look}</dt>
            <dd className="mt-1 flex flex-wrap gap-2 font-mono text-lg" translate="no" data-testid="marks">
              {marks.map((mark, i) => (
                <span key={i} className="rounded-md border border-gold px-2.5 font-bold wrap-anywhere text-gold">
                  {mark}
                </span>
              ))}
            </dd>
          </div>
        )}
      </dl>
      <p className="mt-5 text-lg font-semibold">{t.advice}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href={`/${lang}/message`} prefetch={false} className="btn btn-gold max-sm:w-full">
          {t.message}
        </Link>
        <Link href={`/${lang}/help`} prefetch={false} className="btn btn-quiet self-center max-sm:w-full">
          {t.paid}
        </Link>
      </div>
    </div>
  );
}

export function ShopResults({ report, lang, t, labels, manualId }: { report: ShopReport; lang: Locale; t: Text; labels: Record<Status, string>; manualId: string }) {
  const reduced = useReducedMotion();
  const signals = rows(report, t, lang);
  const nameRow = signals[0];
  // An address that isn't a shop at all comes before everything else.
  const all: Row[] = report.parked ? [{ status: "check", ...t.parked }, ...signals] : signals;
  const copied = report.name.difference;
  const checks = all.filter((row) => row.status === "check");
  const good = all.filter((row) => row.status === "good");
  // Only names we compared, so an unlisted name is not something we "couldn't see".
  const unseen = all.filter((row) => row.status === "unknown" && row !== nameRow);
  const summary = checks.length > 1 ? fill(t.summary.many, { n: String(checks.length) }) : checks.length ? t.summary.one : good.length ? t.summary.none : t.summary.nothing;
  const enter = (i: number) => ({
    initial: reduced ? (false as const) : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: 0.1 + i * 0.16, type: "spring" as const, stiffness: 130, damping: 20 },
  });

  return (
    <>
      <p className={`mt-6 text-xl leading-snug font-semibold ${checks.length ? "text-gold" : ""}`} data-testid="summary">
        {summary}
      </p>
      {checks.length === 0 && (
        <a href={`#${manualId}`} className="mt-1 inline-flex min-h-11 items-center text-gold underline underline-offset-4 hover:text-text">
          {t.summary.link}
        </a>
      )}
      <ul className="mt-6 grid gap-3">
        {[...checks, ...good].map((row, i) => {
          if (copied && row === nameRow)
            return (
              <m.li key={row.title} data-status="check" {...enter(i)}>
                <CopiedName row={row} difference={copied} label={labels.check} lang={lang} t={t.copy} />
              </m.li>
            );
          return (
            <m.li key={row.title} data-status={row.status} data-quiet={Boolean(copied) && row.status === "good"} className={signalRow} {...enter(i)}>
              <Signal label={labels[row.status]} {...row} />
            </m.li>
          );
        })}
        {unseen.length > 0 && (
          <m.li key="unseen" data-status="unknown" className="rounded-2xl border border-muted/30 px-5 pt-4 pb-2" {...enter(checks.length + good.length)}>
            <h3 className="font-sans text-[1.0625rem] font-semibold tracking-normal">{t.unseen.title}</h3>
            <ul className="mt-2 grid list-disc gap-1 pl-5 text-text/85 marker:text-muted">
              {unseen.map((row) => (
                <li key={row.title}>{row.title}</li>
              ))}
            </ul>
            <details className="mt-1">
              <summary className="inline-flex min-h-11 cursor-pointer items-center text-muted underline underline-offset-4 hover:text-text">{t.unseen.why}</summary>
              <ul className="grid gap-2 pb-3 text-[0.9688rem] text-text/80">
                {[...new Set(unseen.map((row) => row.text))].map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </details>
          </m.li>
        )}
      </ul>
    </>
  );
}
