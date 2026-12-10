// =============================================================
//  HABITANTS DE L'ÎLE  (personnages de TEST — à remplacer)
//  Chaque perso est programmé ici : apparence, goûts, phrases.
//  g : 'f' ou 'm' (pour accorder les phrases en français)
//  look : apparence fixe (skin, hair, hairColor, eyeColor, freckles, beard, pants, shoes)
//     hair : court | carre | long | chignon | pics | couettes | queue | rase | meche | boucle
//  outfit : tenue de départ (ids de js/content/items.js) — modifiable en jeu
//  likes / dislikes : ids d'objets et de lieux
//  voice : hauteur de la "voix" babillée (1 = normal)
//  lines : phrases perso (en plus des phrases générales)
//  romance : false pour désactiver les histoires d'amour de ce perso
// =============================================================

// Le perso de la personne qui joue
export const PLAYER = {
  id: 'moi',
  name: 'Toi',
  g: 'f',
  look: { skin: '#F6CFB0', hair: 'long', hairColor: '#7A4E3A', eyeColor: '#4A3426', pants: '#4C5C8A', shoes: '#FFFFFF' },
  outfit: { top: 'pull-raye', hat: null, glasses: null, neck: null },
};

export const RESIDENTS = [
  {
    id: 'mia', name: 'Mia', g: 'f', emoji: '🌸',
    title: 'Pile électrique',
    bio: 'Chante tout le temps, même sous la douche du voisin.',
    look: { skin: '#FCD7BC', hair: 'couettes', hairColor: '#F27BA6', eyeColor: '#5A2D4E', freckles: true, pants: '#FFFFFF', shoes: '#FF6B9A' },
    outfit: { top: 'robe-cerise', hat: null, glasses: null, neck: null },
    likes: { foods: ['fraises', 'donut', 'bubbletea'], gifts: ['guitare', 'licorne', 'bouquet'], places: ['plage', 'cafe'] },
    dislikes: { foods: ['fromage'] },
    traits: { energy: 0.9, social: 0.9, calm: 0.2 },
    voice: 1.35, romance: true,
    catchphrase: 'Youpiii !',
    lines: [
      "J'ai inventé une chanson sur les chaussettes perdues. Elle dure 14 minutes.",
      "Tu crois qu'un nuage peut être timide ?",
      "Aujourd'hui je me sens comme une paillette dans un smoothie !",
    ],
  },
  {
    id: 'leo', name: 'Léo', g: 'm', emoji: '🏄',
    title: 'Surfeur zen',
    bio: 'Parle aux vagues. Elles lui répondent (selon lui).',
    look: { skin: '#E8B48F', hair: 'pics', hairColor: '#F5C451', eyeColor: '#2E5E7E', pants: '#3E6E8E', shoes: '#FFD23F' },
    outfit: { top: 'hoodie-ocean', hat: null, glasses: 'solaires', neck: null },
    likes: { foods: ['pizza', 'pasteque', 'tacos'], gifts: ['ballon', 'appareil', 'canard'], places: ['plage', 'parc'] },
    dislikes: { foods: ['salade'] },
    traits: { energy: 0.6, social: 0.7, calm: 0.9 },
    voice: 0.85, romance: true,
    catchphrase: 'Tranquille…',
    lines: [
      "La vague de ce matin avait une super personnalité.",
      "Je fais une sieste de 5 minutes. Depuis 3 heures.",
      "Si t'écoutes bien un coquillage, il te donne la météo. Je crois.",
    ],
  },
  {
    id: 'ines', name: 'Inès', g: 'f', emoji: '🎨',
    title: 'Artiste rêveuse',
    bio: 'Dessine des portraits de gens… qui n\'existent pas encore.',
    look: { skin: '#C98F6B', hair: 'carre', hairColor: '#2B2340', eyeColor: '#3D2C5E', pants: '#3D2C5E', shoes: '#FFC94A' },
    outfit: { top: 'pull-moutarde', hat: 'beret', glasses: 'lunettes-rondes', neck: null },
    likes: { foods: ['croissant', 'gateau', 'chocolat'], gifts: ['peinture', 'livre', 'bougie'], places: ['cafe', 'parc'] },
    dislikes: { foods: ['burger'] },
    traits: { energy: 0.4, social: 0.5, calm: 0.8 },
    voice: 1.1, romance: true,
    catchphrase: 'Hmm, intéressant…',
    lines: [
      "J'ai peint un chat qui peint un chat. C'est méta.",
      "Le café ici a exactement la couleur de mes idées.",
      "Tu as déjà remarqué que les nuages font des tableaux gratuits ?",
    ],
  },
  {
    id: 'hugo', name: 'Hugo', g: 'm', emoji: '⚽',
    title: 'Sportif survolté',
    bio: 'A couru un marathon pour aller chercher du pain.',
    look: { skin: '#F4C7A1', hair: 'court', hairColor: '#B5532F', eyeColor: '#3E6B3A', freckles: true, pants: '#2B2D42', shoes: '#FFFFFF' },
    outfit: { top: 'tee-corail', hat: 'casquette-bleue', glasses: null, neck: null },
    likes: { foods: ['burger', 'pancakes', 'pizza'], gifts: ['ballon', 'console', 'canard'], places: ['parc', 'arcade'] },
    dislikes: { foods: ['sushis'] },
    traits: { energy: 1, social: 0.8, calm: 0.1 },
    voice: 0.95, romance: true,
    catchphrase: 'Allez, on bouge !',
    lines: [
      "J'ai fait 200 pompes ce matin. Enfin, 20. Mais avec passion.",
      "Tu veux faire la course jusqu'au café ? Go !",
      "Mon record : 3 burgers et une sieste. Champion.",
    ],
  },
  {
    id: 'zoe', name: 'Zoé', g: 'f', emoji: '🎮',
    title: 'Reine de l\'arcade',
    bio: 'Détient tous les records de l\'arcade. Même ceux des jeux cassés.',
    look: { skin: '#FFE0C8', hair: 'chignon', hairColor: '#8E6CFF', eyeColor: '#3D2C5E', pants: '#3D2C5E', shoes: '#7CF5D2' },
    outfit: { top: 'hoodie-lilas', hat: 'casque', glasses: null, neck: null },
    likes: { foods: ['ramen', 'bubbletea', 'cookie'], gifts: ['console', 'puzzle', 'cristal'], places: ['arcade', 'cafe'] },
    dislikes: { foods: ['pasteque'] },
    traits: { energy: 0.7, social: 0.5, calm: 0.5 },
    voice: 1.2, romance: true,
    catchphrase: 'GG !',
    lines: [
      "J'ai trouvé un bug dans la réalité : les lundis.",
      "Niveau 99 en sieste stratégique.",
      "Si la vie avait un bouton pause, je m'en servirais pour manger des ramen.",
    ],
  },
  {
    id: 'nathan', name: 'Nathan', g: 'm', emoji: '🍳',
    title: 'Chef au grand cœur',
    bio: 'Cuisine pour toute l\'île. Parfois pour les mouettes aussi.',
    look: { skin: '#8D5B42', hair: 'boucle', hairColor: '#2A1E1A', eyeColor: '#2A1E1A', beard: false, pants: '#5B4B3A', shoes: '#FF9F43' },
    outfit: { top: 'tablier', hat: null, glasses: null, neck: 'papillon' },
    likes: { foods: ['ramen', 'fromage', 'gateau', 'sushis'], gifts: ['plante', 'livre', 'nounours'], places: ['cafe', 'residence'] },
    dislikes: { foods: ['cookie'] },
    traits: { energy: 0.5, social: 0.9, calm: 0.8 },
    voice: 0.75, romance: true,
    catchphrase: 'À table !',
    lines: [
      "Le secret d'une bonne soupe ? Lui raconter des blagues pendant la cuisson.",
      "J'ai fait un gâteau en forme de toi. Il est très beau. Je l'ai mangé.",
      "Une île sans goûter, c'est juste un caillou.",
    ],
  },
  {
    id: 'lou', name: 'Lou', g: 'f', emoji: '🌿',
    title: 'Amie des plantes',
    bio: 'Donne un prénom à chaque fleur de l\'île. Il y en a 4 012.',
    look: { skin: '#FBE3D0', hair: 'long', hairColor: '#E8804A', eyeColor: '#3E6B3A', freckles: true, pants: '#6FCF97', shoes: '#FFE3A8' },
    outfit: { top: 'salopette', hat: 'fleurs', glasses: null, neck: null },
    likes: { foods: ['salade', 'mangue', 'fraises'], gifts: ['plante', 'bouquet', 'bougie'], places: ['parc', 'plage'] },
    dislikes: { foods: ['burger'] },
    traits: { energy: 0.5, social: 0.6, calm: 1 },
    voice: 1.15, romance: true,
    catchphrase: 'Respire…',
    lines: [
      "Gérard, le tournesol du parc, a grandi de 2 cm. Je suis si fière.",
      "Tu sens ? Ça sent la pluie qui hésite.",
      "J'ai appris à une fourmi à faire coucou. Enfin je crois.",
    ],
  },
];

export const ALL_IDS = RESIDENTS.map((r) => r.id);
export const byId = (id) => (id === 'moi' ? PLAYER : RESIDENTS.find((r) => r.id === id));
