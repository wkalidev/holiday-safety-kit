import type { Dictionary } from "./en";

export const fr: Dictionary = {
  meta: {
    title: "Holiday Safety Kit : le mot secret de la famille et le test des boutiques",
    description:
      "Deux outils gratuits pour les fêtes. Un mot secret en famille pour ne pas se faire avoir par une voix clonée, et les signes à regarder avant de payer sur une boutique inconnue.",
    ogAlt: "Une boule à neige en verre avec une petite maison aux fenêtres dorées.",
  },
  skip: "Aller au contenu",
  nav: {
    label: "Menu principal",
    card: "Mot secret",
    shop: "Test des boutiques",
    cta: "Créer notre carte",
    home: "Holiday Safety Kit, accueil",
    language: "Langue",
  },
  hero: {
    title: "À Noël, les arnaques restent dehors.",
    text: "Deux outils gratuits pour toute la famille. Un mot secret pour savoir qui appelle vraiment, et un coup d’œil sur une boutique avant de payer.",
    cta: "Créer notre carte",
    globeAlt:
      "Une boule à neige en verre sur un socle en bois sombre. À l’intérieur, une petite maison enneigée aux fenêtres dorées.",
  },
  card: {
    title: "Un mot que seule la famille connaît.",
    text: "Une voix, ça s’imite. Un numéro, ça se falsifie. Un mot secret choisi ensemble est bien plus difficile à deviner.",
    text2:
      "Si quelqu’un appelle en panique et dit être votre fille, votre frère ou votre petit-fils, demandez le mot.",
    example: "Exemple",
    exampleNote: "C’est juste un exemple. Choisissez un autre mot pour votre famille.",
    family: "La famille Flocon",
    wordLabel: "Notre mot secret",
    words: ["théière polaire", "moufle dorée", "lanterne douce", "luge en sucre"],
    roll: "Voir un autre exemple",
    flip: "Retourner la carte",
    flipBack: "Revenir au recto",
    backTitle: "Un appel bizarre ?",
    rules: [
      "Raccrochez.",
      "Rappelez sur un numéro que vous connaissez déjà.",
      "Demandez le mot secret.",
      "N’envoyez jamais d’argent ni de code dans l’urgence.",
    ],
  },
  steps: {
    title: "C’est prêt avant le dessert.",
    items: [
      {
        title: "Choisissez un mot",
        text: "Deux ou trois mots simples, faciles à dire au téléphone. Évitez le nom du chat, les dates de naissance et le nom de votre rue.",
      },
      {
        title: "Dites-le à la famille",
        text: "À voix haute, autour de la table. Ne l’envoyez pas par message ni dans un groupe.",
      },
      {
        title: "Raccrochez et vérifiez",
        text: "Un appel vous semble louche ? Raccrochez, rappelez sur un numéro connu et demandez le mot.",
      },
    ],
  },
  shop: {
    title: "Cette boutique existe vraiment ?",
    soon: "Bientôt disponible",
    text: "Le cadeau parfait, sur un site dont vous n’avez jamais entendu parler ? Collez le lien. Vous verrez ce qui semble normal et ce qui mérite un second regard, avec des mots simples.",
    text2: "L’outil montre des indices, pas un verdict. C’est vous qui décidez.",
    example: "Exemple, boutique inventée",
    pageLabel: "Dessin d’un petit site de jouets",
    sale: "Tout à −80 %",
    signalsTitle: "Ce qu’on a remarqué",
    status: { good: "Bon signe", check: "À vérifier", unknown: "Inconnu" },
    signals: [
      {
        status: "check",
        title: "Le site a 12 jours",
        text: "Une boutique récente peut être honnête. Regardez de plus près avant de payer.",
      },
      {
        status: "good",
        title: "Le nom n’imite pas une boutique connue",
        text: "Pas de lettres échangées ni de marque empruntée, d’après notre liste.",
      },
      {
        status: "good",
        title: "La connexion est chiffrée",
        text: "C’est normal aujourd’hui. Le cadenas seul ne prouve rien.",
      },
      {
        status: "unknown",
        title: "Pas de page de retours trouvée",
        text: "Elle existe peut-être. Certains sites s’affichent d’une façon qu’on ne sait pas lire.",
      },
    ],
  },
  closing: {
    title: "Ce soir, choisissez un mot ensemble.",
    cta: "Créer notre carte",
  },
  footer: {
    promise: "Gratuit. Sans compte, sans cookies, sans pistage.",
    photo: "Photo d’Anne Nygård sur Unsplash",
    by: "Fait par",
  },
  notFound: { title: "Personne n’habite ici.", text: "Cette page n’existe pas.", cta: "Retour à l’accueil" },
};
