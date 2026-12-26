import type { Dictionary } from "./en";

export const fr: Dictionary = {
  meta: {
    title: "Holiday Safety Kit : des outils gratuits contre les arnaques, pour toute la famille",
    description:
      "Choisissez un mot secret en famille, vérifiez une boutique ou un message étrange, trouvez de l’aide si vous avez cliqué ou payé, et jouez au quiz. Gratuit, privé, sans compte.",
    ogAlt: "Une boule à neige en verre avec une petite maison aux fenêtres dorées.",
  },
  skip: "Aller au contenu",
  nav: {
    label: "Outils",
    tools: {
      card: "Mot secret",
      shop: "Vérifier une boutique",
      message: "Message ou appel étrange",
      help: "J’ai cliqué ou payé",
      fridge: "Feuille du frigo",
      quiz: "Quiz de la famille",
    },
    cta: "Créer notre carte",
    home: "Holiday Safety Kit, accueil",
    language: "Langue",
  },
  hero: {
    titles: {
      christmas: "À Noël,\nles arnaques\nrestent dehors.",
      "new-year": "Nouvelle année,\nles arnaques\nrestent dehors.",
      winter: "Chez nous,\nles arnaques\nrestent dehors.",
    },
    text: "Des outils gratuits pour toute la famille. Un mot secret pour savoir qui appelle vraiment, un coup d’œil sur une boutique avant de payer, et une aide calme si quelque chose a mal tourné.",
    cta: "Créer notre carte",
    globeAlt:
      "Une boule à neige en verre sur un socle en bois sombre. À l’intérieur, une petite maison enneigée aux fenêtres dorées.",
  },
  hub: {
    title: "De quoi avez-vous besoin ?",
    tools: {
      card: { title: "Créer notre mot secret", text: "Choisissez un mot en famille, puis imprimez la carte. Si un appel vous semble étrange, demandez le mot." },
      shop: { title: "Vérifier une boutique avant de payer", text: "Collez un lien et voyez ce qui paraît normal, et ce qui mérite un second regard." },
      message: { title: "Un message ou un appel étrange ?", text: "Touchez quelques réponses, voyez les indices et comment vérifier auprès de la vraie personne." },
      help: { title: "À l’aide, j’ai cliqué ou payé", text: "Les premiers gestes dans l’ordre, et les contacts officiels de huit pays." },
      fridge: { title: "Imprimer la feuille du frigo", text: "Quatre règles simples en gros caractères, pour les grands-parents et les enfants." },
      quiz: { title: "Jouer à « Vrai ou piège ? »", text: "Huit situations inventées, à commenter autour de la table." },
    },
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
    cta: "Regarder une boutique",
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
  tool: {
    metaTitle: "Créer la carte du mot secret | Holiday Safety Kit",
    metaDescription:
      "Choisissez un mot secret en famille, imprimez une carte pour le portefeuille ou gardez-la en image. Tout reste sur votre appareil.",
    title: "Votre mot secret",
    privacy: "Ce que vous écrivez reste sur cette page. Rien n’est envoyé ni enregistré. Si vous l’actualisez, tout disparaît.",
    wordTitle: "Choisissez le mot",
    generate: "Trouver un mot pour nous",
    again: "Essayer un autre mot",
    count: "Combien de mots ?",
    counts: ["Deux mots", "Trois mots"],
    own: "Ou écrivez le vôtre",
    ownHint: "Évitez le nom d’un animal, un anniversaire, votre rue et tout ce qui se voit sur les réseaux sociaux.",
    usedWord: "Vous l’avez dit pendant un appel douteux ? Choisissez ensemble un nouveau mot.",
    askFirst: "Ne dites jamais le mot en premier et ne donnez aucun indice : demandez-le à la personne qui appelle.",
    warnings: {
      digits: "Il y a des chiffres. Si c’est une date ou une adresse, changez : ça se retrouve facilement.",
      street: "Ça ressemble à un nom de rue. Une adresse se retrouve facilement, mieux vaut un autre mot.",
      family: "Votre nom de famille est dedans. C’est la première chose qu’un inconnu essaierait.",
      short: "C’est un peu court. Deux ou trois mots sont plus difficiles à deviner.",
    },
    family: "Nom de la famille (facultatif)",
    familyHint: "Par exemple : La famille Flocon",
    contacts: "Numéros de confiance (facultatif)",
    contactsHint: "Jusqu’à trois numéros que vous connaissez déjà. Ils vont au dos de la carte.",
    contactName: "Nom",
    contactPhone: "Téléphone",
    contactN: "Contact",
    addContact: "Ajouter un numéro",
    show: "Afficher le mot",
    hide: "Masquer le mot",
    hidden: "Mot masqué",
    empty: "Aucun mot choisi",
    numbers: "Numéros de confiance",
    keepTitle: "Gardez votre carte",
    keepText: "Sur papier ou en image, elle contient votre mot. Ne la publiez pas et ne l’envoyez pas dans un groupe.",
    needWord: "Choisissez d’abord un mot.",
    paper: "Format du papier",
    papers: { a4: "A4", letter: "US Letter" },
    print: "Imprimer la carte",
    download: "Télécharger l’image",
    downloaded: "Image téléchargée. Gardez-la pour vous.",
    downloadError: "L’image n’a pas pu être créée. Réessayez, ou imprimez la carte.",
    shareTitle: "Parlez-en à une autre famille",
    shareText: "On partage seulement le lien vers l’outil. Votre mot, votre nom et vos numéros n’y sont jamais.",
    share: "Partager l’outil",
    shareMessage: "Et si on choisissait un mot secret en famille, pour ne pas se faire avoir par une voix clonée ? C’est gratuit, c’est ici :",
    copied: "Invitation copiée. Vous pouvez la coller dans un message.",
    copyError: "La copie n’a pas marché. Copiez ce lien :",
    private: "Privé",
    privateNote: "Privé. Ne pas photographier ni publier.",
    printTitle: "Votre carte de famille",
    printSteps: "Découpez le long des pointillés, pliez en deux et glissez la carte dans votre portefeuille.",
    file: "carte-privee",
  },
  check: {
    metaTitle: "Cette boutique est-elle vraie ? Vérifiez avant de payer | Holiday Safety Kit",
    metaDescription: "Collez le lien d’une boutique inconnue. Voyez l’âge du site, si son nom imite une enseigne connue, et ce que vous pouvez vérifier vous-même avant de payer.",
    text: "Collez le lien d’une boutique que vous ne connaissez pas. On vous montre ce qu’on voit de l’extérieur, avec des mots simples. C’est vous qui décidez.",
    label: "Lien ou nom du site",
    placeholder: "nom-boutique.fr",
    button: "Regarder la boutique",
    loading: "On regarde…",
    loadingLong: "On regarde la boutique. Cela peut prendre quelques secondes.",
    willCheck: "Site à vérifier :",
    privacy: "Seul le nom du site est envoyé, par exemple boutique.com. Le reste de votre lien reste sur cette page. Notre serveur visite la page d’accueil de la boutique et interroge le registre public des noms de domaine. Ce nom n’est ni enregistré ni noté dans un journal, et la boutique ne vous voit pas.",
    errors: {
      invalid: "On ne peut pas regarder cette adresse. Vérifiez le lien et réessayez, par exemple nom-boutique.fr.",
      failed: "Quelque chose s’est coincé de notre côté. Réessayez dans un instant.",
      busy: "Cela fait beaucoup de vérifications en peu de temps. Attendez une minute, puis réessayez.",
    },
    resultTitle: "Ce qu’on a remarqué",
    leadsTo: "Cette adresse mène à un autre site. Les indices ci-dessous concernent :",
    limits: "Ce sont des indices, pas un verdict. Un résultat sans alerte ne garantit pas que la boutique est honnête.",
    summary: {
      nothing: "On n’a rien pu apprendre sur cette adresse. Ce n’est pas une raison de lui faire confiance. Faites les vérifications ci-dessous avant de payer quoi que ce soit.",
      none: "Rien n’a attiré notre attention dans ce qu’on a pu voir. Faites les vérifications ci-dessous avant de payer.",
      one: "1 point mérite votre attention avant de payer.",
      many: "{n} points méritent votre attention avant de payer.",
      link: "Aller aux vérifications",
    },
    copy: {
      seen: "Cette adresse",
      usual: "Le nom habituel",
      look: "Regardez bien",
      advice: "N’entrez ni votre carte ni votre mot de passe ici. Ouvrez la boutique en tapant vous-même son adresse habituelle.",
      message: "Message ou appel étrange ?",
      paid: "J’ai déjà payé",
    },
    unseen: { title: "Ce qu’on n’a pas pu voir", why: "Pourquoi on n’a pas pu le voir" },
    parked: {
      title: "Cela ressemble à une adresse expirée ou inutilisée, pas à une boutique",
      text: "Elle est peut-être à vendre. C’est un indice, pas une preuve. Vérifiez l’orthographe, ne payez rien et ne saisissez rien sur cette page.",
    },
    age: {
      recent: {
        title: "Le nom de domaine a été créé il y a {age}",
        text: "Une boutique récente peut être honnête. Regardez de plus près avant de payer.",
      },
      old: {
        title: "Le nom de domaine a été créé il y a {age}",
        text: "Il existe depuis un moment. Une vieille adresse peut être revendue, alors regardez aussi le reste.",
      },
      gap: {
        "no-registry": {
          title: "Personne ne publie l’âge des adresses en .{ending}",
          text: "Cette extension n’a pas de registre public que l’on puisse interroger. Ce n’est ni bon ni mauvais signe.",
        },
        "no-answer": {
          title: "Le registre n’a pas répondu",
          text: "On a demandé l’âge du nom de domaine, sans réponse. Vous pouvez réessayer dans un instant.",
        },
        "no-date": {
          title: "Le registre n’a pas donné de date",
          text: "Il a répondu, mais sans dire quand le nom de domaine a été créé.",
        },
        hosted: {
          title: "L’âge de cette adresse ne dit rien",
          text: "La boutique utilise un nom qui appartient à un hébergeur, partagé avec beaucoup d’autres boutiques.",
        },
        parked: {
          title: "Ici, l’âge de cette adresse ne dit rien",
          text: "Une vieille adresse peut expirer et changer de mains, alors on ne compte pas son âge comme un bon signe.",
        },
        unregistered: {
          title: "Personne ne semble avoir réservé ce nom en ce moment",
          text: "Vérifiez l’orthographe. Si le lien vient d’un message, ne vous fiez pas à ce message sans vérifier.",
        },
      },
    },
    name: {
      known: {
        title: "C’est une adresse connue de {shop}",
        text: "Vérifiez que l’adresse dans votre navigateur s’écrit exactement comme celle-ci.",
      },
      "other-ending": {
        title: "Même nom que {shop}, à une adresse qu’on ne connaît pas",
        text: "C’est peut-être un de leurs sites. Comparez avec l’adresse que vous utilisez d’habitude.",
      },
      swapped: {
        title: "Le nom ressemble à {shop}, avec d’autres lettres",
        text: "Comparez chaque lettre avec l’adresse que vous utilisez d’habitude.",
      },
      close: {
        title: "Le nom est très proche de {shop}",
        text: "C’est peut-être un hasard. Vérifiez que c’est bien la boutique que vous cherchez.",
      },
      "extra-words": {
        title: "Le nom contient {shop}, avec des mots en plus",
        text: "N’importe qui peut réserver un nom pareil. Passez plutôt par l’adresse habituelle de l’enseigne.",
      },
      borrowed: {
        title: "{shop} est écrit au début, mais le site est à quelqu’un d’autre",
        text: "Ce qui compte, c’est la fin du nom, juste avant la première barre oblique.",
      },
      "mixed-letters": {
        title: "Le nom mélange plusieurs alphabets",
        text: "Certaines lettres se ressemblent sans être les mêmes. Tapez vous-même l’adresse de la boutique.",
      },
      clear: {
        title: "Le nom ne ressemble pas à une copie",
        text: "On l’a comparé à une liste d’enseignes connues. Notre liste n’est pas complète.",
      },
    },
    https: {
      on: {
        title: "La connexion est chiffrée",
        text: "C’est normal aujourd’hui. Le cadenas seul ne prouve rien.",
      },
      off: {
        title: "La connexion n’est pas chiffrée",
        text: "Ce que vous écrivez peut être lu en chemin. N’entrez pas votre carte ici.",
      },
      untrusted: {
        title: "Le certificat de sécurité du site a un problème",
        text: "C’est peut-être un simple oubli. N’entrez pas votre carte tant que ce n’est pas réglé.",
      },
      unknown: {
        title: "Le site n’a pas répondu",
        text: "On n’a donc pas pu regarder la connexion, les contacts, les retours ni les informations légales.",
      },
    },
    page: {
      contact: {
        found: "On a trouvé un moyen de les contacter",
        missing: "On n’a pas trouvé de contact",
        text: "Essayez-le avant d’acheter. Une simple question en dit long.",
      },
      returns: {
        found: "On a trouvé une page sur les retours",
        missing: "On n’a pas trouvé de page sur les retours",
        text: "Lisez-la. Regardez qui paie le retour et où il part.",
      },
      legal: {
        found: "On a trouvé des mentions légales ou des conditions",
        missing: "On n’a pas trouvé de mentions légales",
        text: "Vérifiez qu’un nom d’entreprise et une adresse y figurent.",
      },
      missingText: "On lit seulement la page d’accueil. C’est peut-être ailleurs sur le site.",
      unread: {
        title: "On n’a pas pu lire la page d’accueil",
        text: "Certains sites refusent les visites automatiques. On n’a donc pas pu chercher les contacts, les retours ni les informations légales.",
      },
    },
    manualTitle: "À vérifier vous-même",
    manual: [
      {
        title: "Cherchez le nom de la boutique et « avis »",
        text: "Lisez ce qu’on en dit ailleurs, pas seulement sur le site de la boutique.",
      },
      {
        title: "Payez par carte ou avec un service qui protège l’acheteur",
        text: "Vous aurez plus de chances de récupérer votre argent en cas de problème.",
      },
      {
        title: "Méfiez-vous du virement, des cryptos et des cartes cadeaux",
        text: "L’argent envoyé ainsi est très difficile à récupérer.",
      },
    ],
    helpLink: "Voir toutes les étapes",
    paidTitle: "Vous avez déjà payé ?",
    paid: [
      {
        title: "Appelez votre banque tout de suite",
        text: "Utilisez le numéro au dos de votre carte. Demandez à la bloquer et à contester le paiement.",
      },
      {
        title: "Gardez tout",
        text: "Conservez la commande, les e-mails, l’adresse du site et des captures d’écran.",
      },
      {
        title: "Signalez-le",
        text: "Prévenez le service officiel de votre pays. Cela protège aussi les autres.",
      },
    ],
    servicesNote: "Vous êtes ailleurs ? Votre banque ou la police peut vous dire où faire le signalement.",
  },
  closing: {
    title: "Ce soir, choisissez un mot ensemble.",
    cta: "Créer notre carte",
  },
  privacy: {
    metaTitle: "Confidentialité | Holiday Safety Kit",
    metaDescription: "Ce que devient ce que vous écrivez ici : la carte reste dans votre navigateur, et la boutique est visitée depuis notre serveur.",
    link: "Confidentialité",
    title: "Ce que devient ce que vous écrivez",
    text: "Pas de compte, pas de cookies, pas de mesure d’audience, pas de base de données. Voici ce que fait chaque outil.",
    sections: [
      {
        title: "La carte de famille",
        text: [
          "Votre mot secret, votre nom de famille et vos numéros restent dans cette page, dans votre navigateur. On ne les reçoit jamais. Actualisez ou fermez la page, et ils disparaissent.",
          "La carte imprimée et l’image sont créées sur votre appareil. Les deux contiennent votre mot, alors choisissez bien à qui vous les donnez. Le bouton de partage envoie seulement un lien vers l’outil.",
        ],
      },
      {
        title: "La vérification d’une boutique",
        text: [
          "Seul le nom du site est envoyé, par exemple boutique.com. Le reste de votre lien reste sur cette page. Notre serveur cherche l’adresse du site, visite sa page d’accueil et demande au registre public quand le nom a été créé.",
          "La boutique voit une visite de notre serveur, pas la vôtre. Elle ne reçoit jamais le reste de votre lien, comme un numéro de commande ou un code personnel.",
          "Le nom du site n’est ni enregistré ni noté dans un journal. La réponse s’affiche sur votre écran et n’est pas conservée.",
        ],
      },
      {
        title: "La feuille du frigo",
        text: ["Les numéros ajoutés restent sur cette page, comme ceux de la carte. Nous ne les recevons jamais. La feuille ne contient jamais votre mot secret, mais toute personne dans votre cuisine peut lire les numéros."],
      },
      {
        title: "La vérification d’un message",
        text: ["Tout se passe dans votre navigateur, avec une liste fixe de questions et de réponses. Aucun texte n’est demandé, aucune IA ne lit quoi que ce soit, et vos réponses ne nous parviennent jamais."],
      },
      {
        title: "La page d’aide",
        text: [
          "Vos choix, les étapes cochées et votre pays restent sur cette page. Nous ne les recevons jamais. Si vous appelez un numéro ou ouvrez un site officiel depuis cette page, les règles de ce service s’appliquent.",
        ],
      },
      {
        title: "Le quiz de la famille",
        text: ["Le jeu se passe dans votre navigateur et n’est pas enregistré. Le bouton de partage n’envoie que votre score et le lien du jeu, et seulement si vous appuyez dessus."],
      },
      {
        title: "L’hébergeur du site",
        text: [
          "Le site est hébergé par Vercel. Comme la plupart des hébergeurs, il peut garder un certain temps des journaux techniques, par exemple votre adresse IP, la page ouverte et les sites contactés par notre serveur. On ne s’en sert pas pour vous suivre.",
        ],
      },
      {
        title: "Les autres entreprises",
        text: [
          "Les pages ne chargent rien depuis d’autres entreprises. Les polices et les images viennent de ce site. Si vous suivez un lien vers un autre site, ce sont ses propres règles qui s’appliquent.",
        ],
      },
    ],
  },
  footer: {
    promise: "Gratuit. Sans compte, sans cookies, sans pistage.",
    photo: "Photo d’Anne Nygård sur Unsplash",
    by: "Fait par",
  },
  notFound: { title: "Personne n’habite ici.", text: "Cette page n’existe pas.", cta: "Retour à l’accueil" },
  error: { title: "Quelque chose s’est coincé.", text: "Rien n’a été envoyé. Réessayez.", cta: "Réessayer" },
};
