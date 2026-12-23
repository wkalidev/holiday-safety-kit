"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { seasonOf, seasons, type Season } from "@/lib/season";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** A previewed season stays while moving around the site, until the next full load. */
let preview: Season | undefined;

/** Keeps the season after in-page navigation, and wakes the light in headlines that are on screen. */
export function Ambience() {
  const path = usePathname();
  const first = useRef(true);

  useBeforePaint(() => {
    const asked = new URLSearchParams(window.location.search).get("season");
    preview = seasons.find((season) => season === asked) ?? preview;
    document.documentElement.dataset.season = preview ?? seasonOf(new Date());
    // A short fade between pages. The first page is never delayed.
    if (first.current) first.current = false;
    else if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      document.getElementById("main")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" });
  }, [path]);

  useEffect(() => {
    const headlines = document.querySelectorAll<HTMLElement>(".living");
    const seen = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) target.toggleAttribute("data-live", isIntersecting);
    });
    const sparkle = (event: Event) => (event.currentTarget as HTMLElement).setAttribute("data-spark", "");
    const settle = (event: AnimationEvent) => {
      if (event.animationName === "spark") (event.currentTarget as HTMLElement).removeAttribute("data-spark");
    };
    for (const headline of headlines) {
      seen.observe(headline);
      headline.addEventListener("pointerenter", sparkle);
      headline.addEventListener("pointerdown", sparkle);
      headline.addEventListener("animationend", settle);
    }
    return () => {
      seen.disconnect();
      for (const headline of headlines) {
        headline.removeEventListener("pointerenter", sparkle);
        headline.removeEventListener("pointerdown", sparkle);
        headline.removeEventListener("animationend", settle);
      }
    };
  }, [path]);

  return null;
}
