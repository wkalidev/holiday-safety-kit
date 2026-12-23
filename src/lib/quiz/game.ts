import { randomInt } from "@/lib/random";

/** Twelve situations in every language, in the same order. True means it's a trap. */
export const traps = [true, false, true, false, true, true, false, true, true, false, true, false] as const;
export const ROUNDS = 8;

/** Eight different situations in random order, always with a few of each kind. */
export function draw(random: (max: number) => number = randomInt): number[] {
  for (;;) {
    const deck = traps.map((_, i) => i);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = random(i + 1);
      [deck[i], deck[j]] = [deck[j]!, deck[i]!];
    }
    const game = deck.slice(0, ROUNDS);
    if (game.filter((i) => !traps[i]).length >= 2) return game;
  }
}
