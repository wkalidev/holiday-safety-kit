"use client";

import { useId, useState } from "react";
import type { FridgeText } from "@/content/tools/fridge";
import { useEarlyInput } from "@/lib/early-input";
import { filledContacts, useCard, type Contact } from "@/lib/card-store";
import type { Locale } from "@/lib/i18n";
import { usePaper, type Paper } from "@/lib/paper";
import { ContactFields, PaperSelect, type FieldText } from "./private-fields";
import { ToolHero } from "./tool-hero";

/**
 * The sheet is told the rules and the numbers, and nothing else.
 * It has no way to know the secret word, so it can never print it.
 */
function Sheet({ t, contacts, title }: { t: FridgeText; contacts: Contact[]; title: string }) {
  return (
    <>
      <p className="fridge-title">{t.sheetTitle}</p>
      <ol>
        {t.rules.map((rule) => (
          <li key={rule.title}>
            <b>{rule.title}</b>
            <span>{rule.text}</span>
          </li>
        ))}
      </ol>
      {contacts.length > 0 && (
        <section>
          <p>{title}</p>
          <ul translate="no">
            {contacts.map((contact, i) => (
              <li key={i}>
                <span>{contact.name}</span> <b>{contact.phone}</b>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="fridge-note">{t.sheetNote}</p>
    </>
  );
}

export function FridgeTool({ lang, t, fields }: { lang: Locale; t: FridgeText; fields: FieldText }) {
  useEarlyInput();
  const id = useId();
  const contacts = filledContacts(useCard().contacts);
  const [paper, setPaper] = useState<Paper>(lang === "en" ? "letter" : "a4");
  usePaper(paper);

  return (
    <>
      <div className="relative overflow-clip pb-16 lg:pb-24" style={{ "--accent": "#5fe0b0" } as React.CSSProperties}>
        <ToolHero art="fridge" accent="#5fe0b0" title={t.title}>
          <p>{t.text}</p>
        </ToolHero>
        <div className="shell relative mt-9 grid gap-12 lg:mt-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="@container mx-auto w-full max-w-[36rem]">
            <div role="group" aria-label={t.preview} className="fridge fridge-preview" data-paper={paper}>
              <Sheet t={t} contacts={contacts} title={fields.contacts.replace(/ \(.*/, "")} />
            </div>
          </div>
          <div className="grid content-start gap-10">
            <p className="border-l-2 border-gold/60 pl-5 text-lg">{t.noWord}</p>
            <ContactFields t={fields} hint={t.contactsHint} />
            <section className="tool-panel p-6 sm:p-8">
              <PaperSelect id={`${id}-paper`} t={fields} paper={paper} onChange={setPaper} />
              <button type="button" onClick={() => window.print()} className="btn btn-gold mt-5 w-full">
                {t.print}
              </button>
              <p className="mt-3 text-[0.9688rem] text-muted">{t.printHint}</p>
            </section>
          </div>
        </div>
      </div>
      <div className="print-sheet fridge" aria-hidden>
        <Sheet t={t} contacts={contacts} title={fields.contacts.replace(/ \(.*/, "")} />
      </div>
    </>
  );
}
