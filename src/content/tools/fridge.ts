import type { Locale } from "@/lib/i18n";
import type { Widen } from "../en";

const en = {
  metaTitle: "A sheet for the fridge: four rules in large print | Holiday Safety Kit",
  metaDescription: "One page in large print for grandparents and children: hang up, call back, ask for the secret word, never send money or codes in a hurry.",
  title: "Four rules for the fridge",
  text: "One page in large print, for grandparents, children and everyone in between. Print it and put it where people see it.",
  noWord: "Your secret word is never on this sheet. Visitors can see a fridge, so keep the word on your wallet card.",
  contactsHint: "Up to three numbers you already know, the same as on your card. They stay on this page and are never sent. Visitors will be able to read them too.",
  preview: "Preview of the sheet",
  print: "Print the sheet",
  printHint: "Black on white, one page. It needs very little ink.",
  sheetTitle: "Strange call or message?",
  rules: [
    { title: "Hang up.", text: "Even if the voice sounds like family." },
    { title: "Call back on a number you know.", text: "Not the one they give you." },
    { title: "Ask for our secret word.", text: "No word? Hang up again." },
    { title: "Never send money or codes in a hurry.", text: "Honest people can wait." },
  ],
  sheetNote: "Our word isn’t written here on purpose.",
};
export type FridgeText = Widen<typeof en>;

const fr: FridgeText = {
  metaTitle: "La feuille du frigo : quatre règles en gros caractères | Holiday Safety Kit",
  metaDescription: "Une page en gros caractères pour les grands-parents et les enfants : raccrocher, rappeler, demander le mot secret, ne jamais envoyer d’argent ni de code dans l’urgence.",
  title: "Quatre règles pour le frigo",
  text: "Une page en gros caractères, pour les grands-parents, les enfants et tous les autres. Imprimez-la et mettez-la bien en vue.",
  noWord: "Votre mot secret n’est jamais sur cette feuille. Les visiteurs voient le frigo : gardez le mot sur la carte, dans votre portefeuille.",
  contactsHint: "Jusqu’à trois numéros que vous connaissez déjà, les mêmes que sur votre carte. Ils restent sur cette page et ne sont jamais envoyés. Les visiteurs pourront les lire aussi.",
  preview: "Aperçu de la feuille",
  print: "Imprimer la feuille",
  printHint: "En noir sur blanc, une seule page. Elle demande très peu d’encre.",
  sheetTitle: "Un appel ou un message étrange ?",
  rules: [
    { title: "Raccrochez.", text: "Même si la voix ressemble à celle d’un proche." },
    { title: "Rappelez un numéro que vous connaissez.", text: "Pas celui que l’on vous donne." },
    { title: "Demandez notre mot secret.", text: "Pas de mot ? Raccrochez encore." },
    { title: "Jamais d’argent ni de code dans l’urgence.", text: "Une personne honnête peut attendre." },
  ],
  sheetNote: "Notre mot n’est pas écrit ici, c’est voulu.",
};

const it: FridgeText = {
  metaTitle: "Il foglio per il frigo: quattro regole a caratteri grandi | Holiday Safety Kit",
  metaDescription: "Una pagina a caratteri grandi per nonni e bambini: riattacca, richiama, chiedi la parola segreta, non mandare mai soldi o codici di fretta.",
  title: "Quattro regole per il frigo",
  text: "Una pagina a caratteri grandi, per i nonni, i bambini e tutti gli altri. Stampala e mettila bene in vista.",
  noWord: "La tua parola segreta non è mai su questo foglio. Chi viene a trovarti vede il frigo: tieni la parola sulla tessera, nel portafoglio.",
  contactsHint: "Fino a tre numeri che conosci già, gli stessi della tua tessera. Restano su questa pagina e non vengono mai inviati. Potrà leggerli anche chi viene a trovarti.",
  preview: "Anteprima del foglio",
  print: "Stampa il foglio",
  printHint: "Nero su bianco, una sola pagina. Serve pochissimo inchiostro.",
  sheetTitle: "Una chiamata o un messaggio strano?",
  rules: [
    { title: "Riattacca.", text: "Anche se la voce sembra quella di un parente." },
    { title: "Richiama un numero che conosci.", text: "Non quello che ti danno loro." },
    { title: "Chiedi la nostra parola segreta.", text: "Niente parola? Riattacca di nuovo." },
    { title: "Mai soldi o codici di fretta.", text: "Una persona onesta può aspettare." },
  ],
  sheetNote: "La nostra parola non è scritta qui: è voluto.",
};

export const fridge: Record<Locale, FridgeText> = { en, fr, it };
