"use client";

import type { Dictionary } from "@/content";
import { updateCard, useCard, type Contact } from "@/lib/card-store";
import type { Paper } from "@/lib/paper";

export const field =
  "block min-h-12 w-full rounded-xl border border-muted/45 bg-bg px-4 text-text placeholder:text-muted/80 hover:border-gold/60 focus-visible:outline-offset-2";

/**
 * Fields have no name and are in no <form>, so they can't end up in an address.
 * Spell checkers, autofill and translators are told to stay away: some of them send text to a server.
 */
export const privateField = {
  autoComplete: "off",
  autoCorrect: "off",
  spellCheck: false,
  translate: "no",
  "data-1p-ignore": true,
  "data-lpignore": "true",
  "data-gramm": "false",
} as const;

export type FieldText = Pick<
  Dictionary["tool"],
  "contacts" | "contactsHint" | "contactN" | "contactName" | "contactPhone" | "addContact" | "paper" | "papers"
>;

/** Up to three trusted numbers, shared by the card and the fridge sheet, kept in memory only. */
export function ContactFields({ t, hint = t.contactsHint }: { t: FieldText; hint?: string }) {
  const { contacts } = useCard();
  const change = (index: number, part: Partial<Contact>) =>
    updateCard({ contacts: contacts.map((contact, i) => (i === index ? { ...contact, ...part } : contact)) });
  return (
    <fieldset>
      <legend className="font-semibold">{t.contacts}</legend>
      <p className="mt-1 text-[0.9688rem] text-muted">{hint}</p>
      <div className="mt-3 grid gap-3">
        {contacts.map((contact, i) => (
          <div key={i} className="grid grid-cols-[1fr_1.25fr] gap-2">
            <input
              {...privateField}
              type="text"
              maxLength={18}
              aria-label={`${t.contactN} ${i + 1}, ${t.contactName}`}
              placeholder={t.contactName}
              value={contact.name}
              onChange={(event) => change(i, { name: event.target.value })}
              className={field}
            />
            <input
              {...privateField}
              type="tel"
              maxLength={20}
              aria-label={`${t.contactN} ${i + 1}, ${t.contactPhone}`}
              placeholder={t.contactPhone}
              value={contact.phone}
              onChange={(event) => change(i, { phone: event.target.value })}
              className={field}
            />
          </div>
        ))}
      </div>
      {contacts.length < 3 && (
        <button type="button" onClick={() => updateCard({ contacts: [...contacts, { name: "", phone: "" }] })} className="btn btn-quiet mt-3">
          {t.addContact}
        </button>
      )}
    </fieldset>
  );
}

export function PaperSelect({ id, t, paper, onChange }: { id: string; t: FieldText; paper: Paper; onChange: (paper: Paper) => void }) {
  return (
    <>
      <label htmlFor={id} className="block font-semibold">
        {t.paper}
      </label>
      <select id={id} value={paper} onChange={(event) => onChange(event.target.value as Paper)} className={`${field} mt-2`}>
        <option value="a4">{t.papers.a4}</option>
        <option value="letter">{t.papers.letter}</option>
      </select>
    </>
  );
}
