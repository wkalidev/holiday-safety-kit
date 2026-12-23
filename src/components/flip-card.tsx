"use client";

import { useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { LogoMark } from "./logo";

/** The cranberry card: tilts under the cursor, its border catches the light, and it turns over. */
export function FlipCard({
  front,
  back,
  flipped,
  tall = false,
  ref,
}: {
  front: React.ReactNode;
  back: React.ReactNode;
  flipped: boolean;
  /** Gives the back more room for phone numbers on small screens. */
  tall?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}) {
  const reduced = useReducedMotion();
  const px = useMotionValue(0.22);
  const py = useMotionValue(0);
  const spring = { stiffness: 130, damping: 18, mass: 0.6 };
  const x = useSpring(px, spring);
  const y = useSpring(py, spring);
  const tilt = useMotionValue(0);
  const amount = useSpring(tilt, spring);
  const rotateX = useTransform(() => (0.5 - y.get()) * 15 * amount.get() + 5 * (1 - amount.get()));
  const rotateY = useTransform(() => (x.get() - 0.5) * 20 * amount.get() - 9 * (1 - amount.get()));
  const lx = useMotionTemplate`${useTransform(x, (v) => v * 100)}%`;
  const ly = useMotionTemplate`${useTransform(y, (v) => v * 100)}%`;

  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width);
    py.set((event.clientY - box.top) / box.height);
    tilt.set(1);
  };
  const rest = () => {
    px.set(0.22);
    py.set(0);
    tilt.set(0);
  };

  return (
    <div className="card-scene mx-auto w-full max-w-[44rem]" onPointerMove={follow} onPointerLeave={rest}>
      <m.div style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}>
        <m.div
          ref={ref}
          className={`card-body ${tall ? "card-tall" : ""}`}
          style={{ "--lx": lx, "--ly": ly } as React.CSSProperties}
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 14 }}
        >
          <div
            inert={flipped}
            className="card-face flex flex-col p-[6.5cqw] shadow-[0_5cqw_14cqw_-4cqw_#d9334f8c]"
          >
            <LogoMark className="absolute -right-[7cqw] -bottom-[11cqw] size-[52cqw] rotate-12 text-[#ff8a5c]/20" />
            {front}
          </div>
          <div inert={!flipped} className="card-face card-back flex flex-col gap-2 px-[6.5cqw] py-[5cqw]">
            {back}
          </div>
        </m.div>
      </m.div>
    </div>
  );
}

export function CardRules({ rules, compact = false }: { rules: string[]; compact?: boolean }) {
  return (
    <ol
      className={`mt-auto grid font-medium ${
        compact
          ? "gap-[1cqw] text-[max(0.8125rem,2.7cqw)] leading-[1.3]"
          : "gap-[2.2cqw] text-[max(0.875rem,3.5cqw)] leading-snug"
      }`}
    >
      {rules.map((rule, i) => (
        <li key={rule} className="grid grid-cols-[1.6em_1fr]">
          <span aria-hidden className="font-display text-gold">
            {i + 1}
          </span>
          {rule}
        </li>
      ))}
    </ol>
  );
}
