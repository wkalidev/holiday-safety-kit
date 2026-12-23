import { useEffect } from "react";

export type Paper = "a4" | "letter";

/** Sets the printed page. A constructed sheet: the security policy blocks inline <style> elements. */
export function usePaper(paper: Paper) {
  useEffect(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`@page { size: ${paper === "a4" ? "A4" : "letter"}; margin: 12mm; }`);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return () => {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((other) => other !== sheet);
    };
  }, [paper]);
}
