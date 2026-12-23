"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#ffb547", "#ff6b81", "#ff9ad5", "#c4a0ff", "#8ccbff", "#5fe0b0"];
/** Enough for very wide screens. The rest is cut off, never stretched. */
const BULBS = 96;
const wire = Array.from({ length: BULBS }, (_, i) => `${i ? "" : "M0 3"}Q${i * 40 + 20} 13 ${i * 40 + 40} 3`).join("");

function Lights({ lit = false }: { lit?: boolean }) {
  return (
    <svg viewBox={`0 0 ${BULBS * 40} 24`} preserveAspectRatio="xMinYMin slice" className="h-6 w-full">
      <path d={wire} fill="none" stroke={lit ? "#ffb547" : "#3b4757"} strokeOpacity={lit ? 0.8 : 1} strokeWidth="1.200" />
      {Array.from({ length: BULBS }, (_, i) => (
        <g key={i} fill={lit ? COLORS[i % COLORS.length] : "#263241"}>
          {lit && <circle cx={i * 40 + 20} cy="13" r="9" opacity=".22" />}
          <ellipse cx={i * 40 + 20} cy="13" rx="3" ry="4.200" />
        </g>
      ))}
    </svg>
  );
}

/** A string of lights under the menu. It lights up from left to right as you scroll the page. */
export function Garland() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const done = room > 0 ? Math.min(1, window.scrollY / room) : 0;
      ref.current?.style.setProperty("clip-path", `inset(0 ${100 - done * 100}% 0 0)`);
    };
    const request = () => (frame ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);
  return (
    <div aria-hidden className="garland pointer-events-none absolute inset-x-0 top-full overflow-hidden">
      <Lights />
      <div ref={ref} className="absolute inset-0" style={{ clipPath: "inset(0 100% 0 0)" }}>
        <Lights lit />
      </div>
    </div>
  );
}
