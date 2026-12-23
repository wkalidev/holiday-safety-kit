import { afterEach, describe, expect, it, vi } from "vitest";
import { randomInt } from "@/lib/random";

afterEach(() => vi.restoreAllMocks());

describe("randomInt", () => {
  it("rejects values that would bias the result", () => {
    // For max = 3, 2^32 - 1 is the only biased value and must be drawn again.
    const draws = [0xffffffff, 7];
    const spy = vi.spyOn(crypto, "getRandomValues").mockImplementation((array) => {
      (array as Uint32Array)[0] = draws.shift()!;
      return array;
    });
    expect(randomInt(3)).toBe(1);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it("stays in range and reaches every value", () => {
    const seen = new Set(Array.from({ length: 2000 }, () => randomInt(10)));
    expect([...seen].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it.each([0, -1, 1.5, Number.NaN, 2 ** 32 + 1])("refuses max = %s", (max) => {
    expect(() => randomInt(max)).toThrow(RangeError);
  });
});
