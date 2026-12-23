/** Uniform integer in [0, max) from the browser's secure generator, without modulo bias. */
export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > 0x1_0000_0000) throw new RangeError("Invalid max");
  const limit = 0x1_0000_0000 - (0x1_0000_0000 % max);
  const buffer = new Uint32Array(1);
  for (;;) {
    const value = crypto.getRandomValues(buffer)[0]!;
    if (value < limit) return value % max;
  }
}
