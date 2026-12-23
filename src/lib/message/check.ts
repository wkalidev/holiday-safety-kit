export const channels = ["call", "text", "email", "qr", "market"] as const;
export type Channel = (typeof channels)[number];
export const senders = ["family", "bank", "parcel", "tech", "official", "prize", "buyer", "seller", "sign", "other"] as const;
export type Sender = (typeof senders)[number];
export const requests = ["money", "code", "password", "app", "giftcard", "link"] as const;
export type Request = (typeof requests)[number];
export const replies = ["yes", "no", "unsure"] as const;
export type Reply = (typeof replies)[number];

export type Answers = { channel: Channel; sender: Sender; asks: Request[]; rush: Reply; secret: Reply; expected: Reply };

/** Five questions after the first choice, never more. */
export const questions = ["sender", "asks", "rush", "secret", "expected"] as const;
export type Question = (typeof questions)[number];

/** Who it can be depends on where it came from. */
export const sendersFor: Record<Channel, readonly Sender[]> = {
  call: ["family", "bank", "official", "tech", "parcel", "prize", "other"],
  text: ["family", "bank", "parcel", "official", "tech", "prize", "other"],
  email: ["bank", "parcel", "official", "tech", "family", "prize", "other"],
  qr: ["sign", "parcel", "bank", "official", "prize", "other"],
  market: ["buyer", "seller", "parcel", "bank", "other"],
};

export type Clue = Request | "rush" | "secret" | "unexpected";
export type Trick = "family" | "bank" | "parcel" | "tech" | "official" | "prize" | "market" | "sign" | "giftcard" | "account";
export type Level = "stop" | "check" | "few";
export type Result = { level: Level; clues: Clue[]; trick: Trick | null; dont: Request[]; links: ("card" | "shop")[] };

/** Asking for one of these is always a reason to stop, whoever is asking. */
export const alwaysStop: readonly Request[] = ["code", "password", "app", "giftcard"];

const bySender: Partial<Record<Sender, Trick>> = {
  family: "family",
  bank: "bank",
  parcel: "parcel",
  tech: "tech",
  official: "official",
  prize: "prize",
  buyer: "market",
  seller: "market",
  sign: "sign",
};

export function assess({ channel, sender, asks, rush, secret, expected }: Answers): Result {
  const clues: Clue[] = requests.filter((request) => asks.includes(request));
  if (rush === "yes") clues.push("rush");
  if (secret === "yes") clues.push("secret");
  if (expected === "no") clues.push("unexpected");

  const pressed = rush === "yes" || secret === "yes";
  const stop = asks.some((request) => alwaysStop.includes(request)) || (asks.includes("money") && (pressed || sender === "family" || sender === "prize"));

  let trick: Trick | null = null;
  if (clues.length)
    trick =
      bySender[sender] ??
      (channel === "market" ? "market" : asks.includes("giftcard") ? "giftcard" : asks.includes("app") ? "tech" : asks.includes("code") || asks.includes("password") ? "account" : null);

  const links: Result["links"] = [];
  if (sender === "family") links.push("card");
  if (channel === "market" || channel === "qr" || asks.includes("link") || sender === "prize") links.push("shop");
  return { level: stop ? "stop" : clues.length ? "check" : "few", clues, trick, dont: requests.filter((request) => asks.includes(request)), links };
}
