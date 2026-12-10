// =============================================================
//  TEXTES : dialogues, gazette, rêves, questions…
//  Variables : {P} = prénom du joueur · {A}/{B} = persos
//  {e} = accord du perso qui parle (e si féminin) · {eA}/{eB} idem pour A/B
//  {ilA}/{ilB} = il/elle · {item} = objet · {place} = lieu
//  Ajoute autant de phrases que tu veux : le jeu pioche au hasard.
// =============================================================

export const GREET = [
  'Coucou {P} ! 👋',
  'Oh ! {P} ! Ça me fait trop plaisir !',
  'Hé {P}, tu tombes bien !',
  'Salut salut {P} !',
  "{P} ! J'étais justement en train de penser à toi.",
];

export const NEED_LINES = {
  hunger: [
    'Mon ventre fait des bruits de baleine…',
    "J'ai tellement faim que je mangerais un nuage.",
    "Tu n'aurais pas un petit truc à grignoter ? 🥺",
    'Je crois que mon estomac vient de dire mon prénom.',
  ],
  fun: [
    "Je m'ennuie… on fait un truc fun ?",
    "J'ai compté les grains de sable. 3 fois. On joue ?",
    'Il me faut de l\'action ! Une partie ?',
  ],
  social: [
    'Tu restes un peu avec moi ?',
    'Raconte-moi un truc, n\'importe quoi !',
    "J'avais besoin de voir une tête sympa. La tienne, par exemple.",
  ],
};

export const HAPPY_LINES = [
  'Quelle journée magnifique ! ✨',
  "Je me sens léger{e}, léger{e}, comme une bulle de savon !",
  "Tu sais quoi ? T'es génial{e}. Voilà, c'est dit.",
  "J'ai envie de faire une roulade de joie.",
  'Merci d\'être là, vraiment. 💛',
];

export const RANDOM_LINES = [
  "J'ai vu une mouette porter un chapeau. Je te jure.",
  'Tu crois que les poissons ont des meilleurs amis ?',
  "Si j'étais un légume, je serais une patate. Douce, évidemment.",
  "Aujourd'hui j'ai décidé que le mardi s'appellerait « Super-di ».",
  "J'ai essayé de méditer. J'ai pensé à des crêpes pendant 10 minutes.",
  'Les escargots sont juste des limaces avec une maison. Respect.',
  'Je collectionne les cailloux qui ont une tête sympa.',
  "Imagine si les nuages tombaient. Ce serait doux, non ?",
  "Hier j'ai dit bonjour à un arbre. Il n'a rien dit. Timide.",
  "Mon rêve : un toboggan qui va du lit jusqu'au petit-déj.",
  "J'ai appris à siffler. Enfin, à souffler fort avec style.",
];

// Questions à choix (le perso retient ta réponse)
export const QUESTIONS = [
  { q: 'Plutôt mer ou montagne ?', a: ['La mer 🌊', 'La montagne ⛰️'], r: ['Team vagues ! On est pareils.', 'Ah ! Tu aimes grimper, toi.'] },
  { q: 'Tu préfères le sucré ou le salé ?', a: ['Sucré 🍩', 'Salé 🧀'], r: ['Un cœur en sucre, je le savais !', 'Un vrai gourmet, je vois.'] },
  { q: 'Si tu étais un animal, tu serais… ?', a: ['Un chat 🐱', 'Une loutre 🦦'], r: ['Élégance et siestes. Parfait.', 'Les loutres se tiennent la main en dormant ! 🥹'] },
  { q: 'Le matin, tu es plutôt… ?', a: ['En forme ☀️', 'Zombie 🧟'], r: ['Impressionnant. Respect.', 'Pareil. Le café est mon meilleur ami.'] },
  { q: 'Super-pouvoir préféré ?', a: ['Voler 🕊️', 'Téléportation ✨'], r: ['Imagine la vue d\'en haut !', 'Plus jamais en retard !'] },
  { q: 'Pizza à l\'ananas ?', a: ['Oui 🍍', 'Jamais ❌'], r: ['Courageux{e} ! J\'adore.', 'Haha, un grand classique.'] },
  { q: 'Musique à fond ou silence ?', a: ['À fond 🎶', 'Silence 🤫'], r: ['On danse alors !', 'Le silence, c\'est reposant aussi.'] },
  { q: 'Tu crois aux licornes ?', a: ['Évidemment 🦄', 'Bof 🤔'], r: ['Je savais qu\'on se comprendrait.', 'Elles existent. Elles sont juste timides.'] },
];

export const FOOD_REACT = {
  love: ["MON PLAT PRÉFÉRÉ !!! 😍", "C'est exactement ce dont je rêvais !", 'Tu me connais par cœur… 🥹'],
  like: ['Miam, merci !', "C'est trop bon !", 'Mmmh, délicieux ! 😋'],
  meh: ['Merci… je vais le manger quand même.', "Hmm, c'est pas trop mon truc, mais c'est gentil.", 'Je… vais faire un effort. 😅'],
  full: ["Oh là là, j'ai plus faim du tout !", 'Je vais exploser… mais merci ! 🫃'],
};

export const GIFT_REACT = {
  love: ["C'EST TROP BIEN ! Je vais le garder toute ma vie !", 'Comment tu savais ?! 😭💖', 'Meilleur cadeau du monde !'],
  like: ['Oh, merci beaucoup !', "Trop mignon, merci {P} !", "Ça me fait super plaisir !"],
};

export const OUTFIT_REACT = [
  'Je me sens trop stylé{e} ! ✨',
  "Oh ! J'adore ce look !",
  'On dirait une star de magazine, non ?',
  "Ça me va bien ? Dis oui. 😎",
];

export const PLAY_REACT = ['Encore ! Encore !', "C'était trop drôle !", 'Revanche bientôt, hein ! 😤', 'On forme une super équipe !'];

// ---------- Gazette & événements ----------
export const CHAT_TOPICS = [
  'la meilleure garniture de crêpe', 'des extraterrestres végétariens', 'leurs plans pour le week-end',
  'un film où le héros est un grille-pain', 'la météo des nuages', 'leurs souvenirs d\'enfance',
  'la vie secrète des mouettes', 'une idée de start-up de chaussettes', 'leur chanson préférée',
];

export const ARGUE_TOPICS = [
  'la bonne façon de manger un croissant', 'qui a mangé le dernier cookie', 'si un hot-dog est un sandwich',
  'la couleur exacte du ciel', 'les chaussettes dans les sandales', 'la meilleure saison',
];

export const NEWS = [
  "🐟 Un poisson aurait été aperçu en train de faire du vélo près de la plage. L'enquête continue.",
  '☁️ Un nuage en forme de croissant a survolé l\'île pendant 12 minutes. Plusieurs habitants ont faim.',
  '🦀 Le crabe de la plage a officiellement été élu « Voisin le plus calme ».',
  '🌻 Gérard, le tournesol du parc, a grandi de 2 cm. Lou a organisé une fête.',
  '🎈 Un ballon rouge s\'est envolé. Il va bien, il nous a écrit.',
  '🍩 Record battu : 7 donuts empilés sans tomber au Café Nuage.',
  '🐦 Une mouette a volé une frite, puis l\'a rendue. Excuses acceptées.',
  '🌈 Double arc-en-ciel ce matin. Les scientifiques parlent de « vibes ».',
  '🎶 Quelqu\'un siffle la même chanson depuis 3 jours. Personne ne sait qui.',
  '🐌 Course d\'escargots annulée : les participants sont partis dans la mauvaise direction.',
  '🧦 Une chaussette orpheline cherche sa jumelle. Récompense : un câlin.',
  '🌙 La lune serait passée plus près que d\'habitude. Elle voulait dire bonjour.',
];

export const DREAMS = [
  '{A} a rêvé qu\'{ilA} était une baguette de pain qui faisait du surf.',
  '{A} a rêvé que tous les arbres parlaient avec l\'accent du Sud.',
  '{A} a rêvé d\'une piscine remplie de chocolat chaud. {ilA} s\'est réveillé{eA} affamé{eA}.',
  '{A} a rêvé que {B} était devenu{eB} président{eB} des pingouins.',
  '{A} a rêvé qu\'{ilA} volait au-dessus de l\'île sur un croissant géant.',
  '{A} a rêvé que la lune lui demandait des conseils de mode.',
];

export const RANDOM_EVENTS = [
  '{A} a trouvé un caillou en forme de cœur et l\'a appelé « Bernard ».',
  '{A} a fait une sieste si longue qu\'{ilA} a raté son propre goûter.',
  '{A} a essayé d\'apprendre à jongler. Il y a eu des victimes (3 oranges).',
  '{A} a chanté sous la pluie. Il ne pleuvait pas.',
  '{A} a construit un château de sable avec une piscine à débordement.',
  '{A} a inventé une nouvelle danse : « la crevette heureuse ».',
];

// Tutoriel / conseils de Pipou (la mascotte)
export const TIPS = [
  'Les bulles au-dessus des habitants montrent leurs envies. Exauce-les pour gagner gros ! 🎁',
  'Touche les ✨ dans les lieux : il y a des trouvailles cachées !',
  'Fais tes 3 quêtes du jour pour ouvrir le coffre surprise ! 🧰',
  'Les persos se font des amis tout seuls. Regarde la Gazette pour suivre les potins ! 📰',
  'Chaque habitant a des plats préférés. Trouve-les tous ! ❤️',
  'Tu peux relooker tout le monde dans « Style » 👗',
];
