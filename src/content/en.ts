export const en = {
  meta: {
    title: "Holiday Safety Kit: a family code word and a shop check",
    description:
      "Two free tools for the holidays. Agree on a family code word so a cloned voice can’t fool you, and see the warning signs before you pay an unknown shop.",
    ogAlt: "A glass snow globe with a small house inside, its windows glowing gold.",
  },
  skip: "Skip to content",
  nav: {
    label: "Main",
    card: "Family code word",
    shop: "Shop check",
    cta: "Make our card",
    home: "Holiday Safety Kit, home",
    language: "Language",
  },
  hero: {
    title: "This Christmas, scams stay outside.",
    text: "Two free tools for your family. A secret word that proves who is really calling, and a quick look at a shop before you pay.",
    cta: "Make our family card",
    globeAlt:
      "A glass snow globe on a dark wooden base. Inside, a small snowy house with golden lit windows.",
  },
  card: {
    title: "One word only your family knows.",
    text: "A voice can be copied. A phone number can be faked. A secret word you chose together is much harder to guess.",
    text2:
      "If someone calls in a panic and says they are your daughter, your brother or your grandson, ask for the word.",
    example: "Example",
    exampleNote: "This is only an example. Pick a different word for your family.",
    family: "The Winter family",
    wordLabel: "Our code word",
    words: ["snowy teapot", "brave mitten", "quiet lantern", "maple sledge"],
    roll: "Show another example",
    flip: "Turn the card over",
    flipBack: "Back to the front",
    backTitle: "A strange call? Do this.",
    rules: [
      "Hang up.",
      "Call back on a number you already know.",
      "Ask for the code word.",
      "Never send money or codes under pressure.",
    ],
  },
  steps: {
    title: "Ready before dessert.",
    items: [
      {
        title: "Choose a word",
        text: "Two or three simple words that are easy to say on the phone. Skip pet names, birthdays and street names.",
      },
      {
        title: "Tell your family",
        text: "Say it out loud, around the table. Don’t send it in a message or a group chat.",
      },
      {
        title: "Hang up and check",
        text: "If a call feels wrong, hang up. Call back on a number you know, then ask for the word.",
      },
    ],
  },
  shop: {
    title: "Is this shop real?",
    soon: "Coming soon",
    text: "Found the perfect gift on a site you’ve never heard of? Paste the link. You’ll see what looks normal and what deserves a second look, in plain words.",
    text2: "It shows signs, not a verdict. You stay the judge.",
    example: "Example, not a real shop",
    pageLabel: "Drawing of a small toy shop website",
    sale: "Everything −80%",
    signalsTitle: "What we noticed",
    status: { good: "Good sign", check: "Worth checking", unknown: "Unknown" },
    signals: [
      {
        status: "check",
        title: "The site is 12 days old",
        text: "New shops can be honest. Take a closer look before you pay.",
      },
      {
        status: "good",
        title: "The name doesn’t copy a known shop",
        text: "We didn’t spot swapped letters or a borrowed brand name.",
      },
      {
        status: "good",
        title: "The connection is encrypted",
        text: "That’s normal today. The padlock alone proves nothing.",
      },
      {
        status: "unknown",
        title: "We couldn’t find a returns page",
        text: "It may exist. Some sites load in a way we can’t read.",
      },
    ],
  },
  closing: {
    title: "Tonight, pick a word together.",
    cta: "Make our family card",
  },
  footer: {
    promise: "Free. No account, no cookies, no tracking.",
    photo: "Photo by Anne Nygård on Unsplash",
    by: "Made by",
  },
  notFound: { title: "Nobody lives here.", text: "This page doesn’t exist.", cta: "Back to the home page" },
};

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : { [K in keyof T]: Widen<T[K]> };

export type Dictionary = Widen<typeof en>;
