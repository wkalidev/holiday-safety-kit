import { useEffect } from "react";
import type { Dictionary } from "@/content";
import { filledContacts, type Card } from "@/lib/card-store";
import { phraseLines, phraseSize } from "@/lib/code-word";
import { LogoMark } from "./logo";

export type Paper = "a4" | "letter";

const COPIES = 3;

/** Paper only: thin black lines on white, both sides next to each other to fold. */
export function PrintSheet({ card, t, paper }: { card: Card; t: Dictionary; paper: Paper }) {
  // A constructed sheet: the security policy blocks inline <style> elements.
  useEffect(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`@page { size: ${paper === "a4" ? "A4" : "letter"}; margin: 12mm; }`);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return () => {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((other) => other !== sheet);
    };
  }, [paper]);

  const lines = phraseLines(card.word);
  const contacts = filledContacts(card.contacts);
  return (
    <div className="print-sheet notranslate" translate="no" aria-hidden>
      <header>
        <strong>{t.tool.printTitle}</strong>
        <span>{t.tool.privateNote}</span>
        <p>{t.tool.printSteps}</p>
      </header>
      {Array.from({ length: COPIES }, (_, copy) => (
        <div key={copy} className="print-card">
          <section>
            <div className="print-top">
              <LogoMark />
              <b>{card.family}</b>
              <em>{t.tool.private}</em>
            </div>
            <div className="print-word">
              <small>{t.card.wordLabel}</small>
              <p style={{ fontSize: `${phraseSize(lines) * 85.6}mm` }}>
                {lines.map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              </p>
            </div>
          </section>
          <section>
            <b className="print-title">{t.card.backTitle}</b>
            <ol>
              {t.card.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
            {contacts.length > 0 && (
              <ul>
                {contacts.map((contact, i) => (
                  <li key={i}>
                    <span>{contact.name}</span> <b>{contact.phone}</b>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ))}
    </div>
  );
}
