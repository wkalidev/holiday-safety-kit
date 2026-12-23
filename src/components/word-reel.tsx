"use client";

import * as m from "framer-motion/m";

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const TURNS = 9;

/** Slot-machine letters: each column rolls, then settles from left to right. */
export function WordReel({ lines, rolling, onDone }: { lines: string[]; rolling: boolean; onDone?: () => void }) {
  const total = lines.join("").length;
  const starts = lines.map((_, i) => lines.slice(0, i).join("").length);
  return (
    <span aria-hidden className="block font-mono leading-[1.16] font-bold">
      {lines.map((line, w) => (
        <span key={w} className="flex">
          {[...line].map((letter, i) => {
            const order = starts[w]! + i;
            const strip = rolling
              ? [...Array.from({ length: TURNS }, (_, k) => LETTERS[(order * 7 + k * 5) % 26]!), letter]
              : [letter];
            return (
              <span key={i} className="relative block h-[1.16em] w-[0.6em] overflow-hidden">
                <m.span
                  className="absolute inset-x-0 top-0 block"
                  initial={{ y: 0 }}
                  animate={{ y: `${-(strip.length - 1) * 1.16}em` }}
                  transition={{ duration: 0.6 + Math.min(order, 18) * 0.06, ease: [0.16, 0.84, 0.3, 1] }}
                  onAnimationComplete={rolling && order === total - 1 ? onDone : undefined}
                >
                  {strip.map((char, k) => (
                    <span key={k} className="block h-[1.16em] whitespace-pre">
                      {char}
                    </span>
                  ))}
                </m.span>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
