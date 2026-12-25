import { randomInt } from "@/lib/random";

/** Fourteen situations in every language, in the same order. True means it's a trap. */
export const traps = [true, false, true, false, true, true, false, true, true, false, true, false, true, false] as const;
export const ROUNDS = 8;
/** The hard moment to practice: this situation is part of every game. */
export const CRYING_CALL = 12;

function shuffle(deck: number[], random: (max: number) => number): number[] {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return deck;
}

/** The crying call and seven others in random order, with at least two of each kind among the seven. */
export function draw(random: (max: number) => number = randomInt): number[] {
  const others = traps.map((_, i) => i).filter((i) => i !== CRYING_CALL);
  for (;;) {
    const picked = shuffle(others, random).slice(0, ROUNDS - 1);
    const genuine = picked.filter((i) => !traps[i]).length;
    if (genuine >= 2 && picked.length - genuine >= 2) return shuffle([CRYING_CALL, ...picked], random);
  }
}
