<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo.svg">
    <img src="public/brand/logo-mono.svg" alt="Holiday Safety Kit" width="360">
  </picture>
</p>

<p align="center">
  Six free tools that help families spot scams, in English, French and Italian.<br>
  <a href="https://holiday.wkalidev.com">holiday.wkalidev.com</a>
</p>

<p align="center">
  <a href="https://github.com/wkalidev/holiday-safety-kit/actions/workflows/ci.yml"><img src="https://github.com/wkalidev/holiday-safety-kit/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
</p>

![The home page: a snow globe with a small lit house, next to the words "This Christmas, scams stay outside."](docs/hero.png)

The site follows the visitor's own date: Christmas in December, New Year from December 27 to January 6, and a calm winter look for the rest of the year. Add `?season=christmas`, `?season=new-year` or `?season=winter` to an address to preview one.

![The six tools on the home page, under the question "What do you need right now?"](docs/tools.png)

## Family code word card

A voice can be copied and a phone number can be faked. A secret word your family agreed on is much harder to guess.

- Get a phrase of two or three simple words, or type your own. You get a gentle hint if it looks easy to guess.
- The card shows the word on the front, hidden until you reveal it. The back says what to do when a call feels wrong, with room for up to three numbers you trust.
- The word is single use. If someone said it on a doubtful call, the page suggests picking a new one together. Never say it first or give a hint: ask the caller for it.
- Print it at wallet size on A4 or US Letter, or save it as an image.

![The page where you make the family code word card.](docs/card.png)

## Is this shop real?

Paste a link and see what looks normal and what deserves a second look. Only the site name is sent, for example `shop.com`, and you see it before the check. It shows clues, not a verdict, and a clean result doesn't guarantee an honest shop.

- How long ago the domain was registered, when its registry shares that. Some endings, such as `.it` and `.de`, don't.
- Whether the name copies a popular shop, with swapped letters or extra words. A copied name comes first, with the characters that differ. The list of shops is small and maintained by hand.
- Whether the connection is encrypted. The padlock alone proves nothing.
- Whether the home page links to contact, returns and company details.
- Whether the address looks expired, parked or for sale. This comes first, and the age of the domain is then no longer shown as a good sign.

Whatever the site or the registry didn't show is grouped at the end, with the reason.

It also lists what to check yourself, and what to do if you already paid.

![The result of a real check of lego.com.](docs/shop.png)

## A strange message or call?

Pick how it reached you, then answer five quick questions with big buttons. You see the clues, the trick they look like, what to do and what not to do.

- There is no typing and no AI. A [short list of rules](src/lib/message/check.ts) runs in the browser, and a test goes through every possible set of answers.
- Any request for a code, a password, an app or gift cards always leads to "Stop here and check first".
- For a family emergency, calling back on the saved number comes first. The family word is an extra check, for when nobody answers or the caller claims to have a new number.
- With few clues, it still explains how to check with the real person or company.

![The result for a caller who says they are from the bank and asks for a code.](docs/message.png)

## I clicked or paid

A calm page with the first steps in order, to tick off one by one. Choose a country to see official contacts for France, Belgium, Italy, Switzerland, Luxembourg, Canada, the United Kingdom and the United States.

Each contact is stored with its [official source and the date it was checked](src/lib/help/contacts.ts). Numbers change, so corrections are welcome.

![The help page, with "I paid" picked and the first step below it.](docs/help.png)

## Fridge sheet

Four rules in large print on one page, A4 or US Letter, for grandparents and children. You can add up to three trusted numbers. The sheet never shows the secret word, because visitors can see a fridge, and a [test](tests/e2e/fridge.spec.ts) checks that.

![The fridge sheet next to its options.](docs/fridge.png)

## Real or trap?

A quiz to play around the table: eight situations drawn from fourteen, some of them traps and some perfectly normal. Everything in it is invented. Sharing sends only the score and the link.

One situation is in every game: a crying voice that sounds like a relative and wants money now. It explains what to do when you feel shaken, then suggests trying it out loud, with one person as the caller and the other hanging up. There are no violent or frightening details, since children may play.

![A quiz question about a call from a bank, with its explanation.](docs/quiz.png)

## How privacy works

- The code word, family name and phone numbers stay in the page's memory. They are never sent, saved or put in a link. Refresh the page and they are gone.
- The printed card and the image are made in your browser. Both contain your word, so keep them private.
- What you tick, pick or answer in the other tools stays in the page too.
- The share buttons send a fixed text and a link to the tool. The quiz adds the score. Nothing from your card is ever shared.
- The shop check sends only the site name to this site's server, for example `shop.com`. The rest of your link (path, query, fragment, username, password and port) stays on the page. The server visits the shop's home page and asks the public domain registry. The name is not saved or logged.
- No accounts, cookies, analytics or database. The site loads nothing from other companies.
- The hosting provider may keep standard technical logs, such as the address of the page you visited.

[Browser tests](tests/e2e) use every tool in all three languages, then check that nothing private appears in a request, an address, a log or a shared text.

Each language has a [privacy page](https://holiday.wkalidev.com/en/privacy) that says the same in plain words.

## How it works

- Every page is rendered on the server with a strict content security policy and a new code for each visit.
- Code words come from the browser's secure random generator and hand-picked word lists, one per language.
- The shop check treats every address as hostile. The server accepts only a host name, refuses a full link, and always opens `/`. It uses only the usual web ports, refuses private and internal addresses, connects to the exact address it checked, checks every redirect again (three at most), and stops after 5 seconds or 1 MB. The page it receives is read as text, never run or shown.
- Domain names are compared with the Public Suffix List and a [short list of known shops](src/lib/shop/shops.ts). Corrections are welcome.
- The 3D globe loads on large screens with a real graphics chip. Phones, and people who prefer less motion, get a still image.

## What it can't do

- It can't tell you whether a shop is honest. New shops can be fine and old addresses can be sold.
- It reads only the home page, and some sites refuse automatic visits.
- A short link is checked as the shortening service itself, because the part that says where it leads stays on your page.
- It recognizes expired, parked or for-sale addresses from [common phrases](src/lib/shop/parked.ts) in English, French and Italian, and from known parking services. It misses other wordings, sites that answer too slowly and most pages drawn by a script, and it can be wrong. It's a clue, not a verdict.
- It knows a limited number of shops, so a copy of a smaller brand can go unnoticed.
- The message check looks only at your answers. Few clues doesn't mean the message is genuine.
- The help page can't get money back. It helps you act quickly and reach the right people.
- A code word helps only if everyone keeps it private and asks for it.

## Run it on your computer

You need Node.js 22 or newer. The first build needs internet access, because it downloads the fonts so the site can serve them itself.

```bash
git clone https://github.com/wkalidev/holiday-safety-kit.git
cd holiday-safety-kit
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run lint` | Checks the code style |
| `npm run typecheck` | Checks the types |
| `npm test` | Runs the unit tests |
| `npm run build` | Makes the production build |
| `npm run test:e2e` | Runs the browser tests on that build. Run `npx playwright install chromium` once first |

Built with Next.js, TypeScript, Tailwind CSS, Framer Motion and Three.js.

## License

[MIT](LICENSE). Photo credit in [CREDITS.md](CREDITS.md).
