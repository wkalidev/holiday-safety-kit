<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo.svg">
    <img src="public/brand/logo-mono.svg" alt="Holiday Safety Kit" width="360">
  </picture>
</p>

<p align="center">
  Two free tools for safer holidays, in English, French and Italian.<br>
  <a href="https://holiday-safety-kit.vercel.app">holiday-safety-kit.vercel.app</a>
</p>

<p align="center">
  <a href="https://github.com/wkalidev/holiday-safety-kit/actions/workflows/ci.yml"><img src="https://github.com/wkalidev/holiday-safety-kit/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
</p>

![The home page: a snow globe with a small lit house, next to the words "This Christmas, scams stay outside."](docs/hero.png)

## Family code word card

A voice can be copied and a phone number can be faked. A secret word your family agreed on is much harder to guess.

- Get a phrase of two or three simple words, or type your own. You get a gentle hint if it looks easy to guess.
- The card shows the word on the front, hidden until you reveal it. The back says what to do when a call feels wrong, with room for up to three numbers you trust.
- Print it at wallet size on A4 or US Letter, or save it as an image.

![The page where you make the family code word card.](docs/card.png)

## Is this shop real?

Paste a link and see what looks normal and what deserves a second look. It shows clues, not a verdict, and a clean result doesn't guarantee an honest shop.

- How long ago the domain was registered, when its registry shares that. Some endings, such as `.it` and `.de`, don't.
- Whether the name copies a popular shop, with swapped letters or extra words. The list of shops is small and maintained by hand.
- Whether the connection is encrypted. The padlock alone proves nothing.
- Whether the home page links to contact, returns and company details. Some sites turn away automatic visits, and then the answer is "unknown".

It also lists what to check yourself, and what to do if you already paid.

![The result of a real check of lego.com.](docs/shop.png)

## How privacy works

- The code word, family name and phone numbers stay in the page's memory. They are never sent, saved or put in a link. Refresh the page and they are gone.
- The printed card and the image are made in your browser. Both contain your word, so keep them private.
- The share button sends a fixed invitation and a link to the tool, nothing from your card.
- The shop check sends the link you paste to this site's server, which visits the shop's home page and asks the public domain registry. The link is not saved or logged.
- No accounts, cookies, analytics or database. The site loads nothing from other companies.
- The hosting provider may keep standard technical logs, such as the address of the page you visited.

A [browser test](tests/e2e/card.spec.ts) fills in a card, prints, downloads and shares it in all three languages, then checks that none of those details appear in a request, address, log or shared text.

Each language has a [privacy page](https://holiday-safety-kit.vercel.app/en/privacy) that says the same in plain words.

## How it works

- Every page is rendered on the server with a strict content security policy and a new code for each visit.
- Code words come from the browser's secure random generator and hand-picked word lists, one per language.
- The shop check treats every link as hostile. It accepts only web addresses on the usual ports, refuses private and internal addresses, connects to the exact address it checked, checks every redirect again (three at most), and stops after 5 seconds or 1 MB. The page it receives is read as text, never run or shown.
- Domain names are compared with the Public Suffix List and a [short list of known shops](src/lib/shop/shops.ts). Corrections are welcome.
- The 3D globe loads on large screens with a real graphics chip. Phones, and people who prefer less motion, get a still image.

## What it can't do

- It can't tell you whether a shop is honest. New shops can be fine and old addresses can be sold.
- It reads only the home page, and some sites refuse automatic visits.
- It knows a limited number of shops, so a copy of a smaller brand can go unnoticed.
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
