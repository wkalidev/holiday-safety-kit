import { describe, expect, it } from "vitest";
import { message } from "@/content/tools/message";
import { locales } from "@/lib/i18n";
import { alwaysStop, assess, channels, questions, replies, requests, sendersFor, type Answers, type Request } from "@/lib/message/check";

/** Every set of requests, from none to all six. */
const allAsks = Array.from({ length: 2 ** requests.length }, (_, bits) => requests.filter((_, i) => bits & (1 << i)));

function* everyPath(): Generator<Answers> {
  for (const channel of channels)
    for (const sender of sendersFor[channel])
      for (const asks of allAsks)
        for (const rush of replies) for (const secret of replies) for (const expected of replies) yield { channel, sender, asks: asks as Request[], rush, secret, expected };
}

describe("message check", () => {
  it("asks at most five questions", () => {
    expect(questions.length).toBeLessThanOrEqual(5);
  });

  it("holds its promises on every possible path", () => {
    let paths = 0;
    const wrong: string[] = [];
    const levels = new Set<string>();
    for (const answers of everyPath()) {
      paths++;
      const { level, clues, trick, dont } = assess(answers);
      levels.add(level);
      const problem =
        (answers.asks.some((request) => alwaysStop.includes(request)) && level !== "stop" && "must stop") ||
        ((level === "few") !== (clues.length === 0) && "few only without clues") ||
        (level === "few" && trick && "no trick without clues") ||
        (answers.asks.some((request) => !clues.includes(request) || !dont.includes(request)) && "request missing") ||
        ((answers.rush === "yes") !== clues.includes("rush") && "rush") ||
        ((answers.secret === "yes") !== clues.includes("secret") && "secret") ||
        ((answers.expected === "no") !== clues.includes("unexpected") && "unexpected") ||
        (answers.asks.includes("money") && answers.rush === "yes" && level !== "stop" && "hurried money");
      if (problem) wrong.push(`${problem}: ${JSON.stringify(answers)}`);
    }
    expect(wrong.slice(0, 5)).toEqual([]);
    expect(paths).toBe(channels.reduce((sum, channel) => sum + sendersFor[channel].length, 0) * 64 * 27);
    expect([...levels].sort()).toEqual(["check", "few", "stop"]);
  });

  const calm = { asks: [], rush: "no", secret: "no", expected: "yes" } as const;
  it.each([
    [{ channel: "call", sender: "family", asks: ["money"], rush: "yes" }, "stop", "family"],
    [{ channel: "text", sender: "parcel", asks: ["link", "money"] }, "check", "parcel"],
    [{ channel: "call", sender: "bank", asks: ["code"] }, "stop", "bank"],
    [{ channel: "email", sender: "other", asks: ["giftcard"] }, "stop", "giftcard"],
    [{ channel: "text", sender: "prize", asks: ["money"] }, "stop", "prize"],
    [{ channel: "call", sender: "tech", asks: ["app"] }, "stop", "tech"],
    [{ channel: "market", sender: "buyer", asks: ["code"] }, "stop", "market"],
    [{ channel: "qr", sender: "sign", asks: ["link"] }, "check", "sign"],
    [{ channel: "text", sender: "other", asks: ["code"] }, "stop", "account"],
    [{ channel: "call", sender: "official", expected: "no" }, "check", "official"],
    [{ channel: "email", sender: "bank" }, "few", null],
  ] as [Partial<Answers>, string, string | null][])("%o is %s, %s", (part, level, trick) => {
    expect(assess({ ...calm, asks: [], ...part } as Answers)).toMatchObject({ level, trick });
  });

  it("has words for every result, and none of them is a verdict", () => {
    for (const lang of locales) {
      const t = message[lang];
      for (const channel of channels) for (const sender of sendersFor[channel]) expect(t.verify[sender] && t.senders[sender] && t.tips[channel]).toBeTruthy();
      expect(JSON.stringify(t)).not.toMatch(/\b(safe|scams?|fake|fraud|arnaques?|fiable|escroquerie|sans danger|truffa|truffe|sicuro|affidabile|frode)\b/i);
    }
  });
});
