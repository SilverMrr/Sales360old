// =============================================================
//  LIEUX DE L'ÎLE
//  x,y = position sur la carte (repère 800 x 1100)
//  hangout = les habitants peuvent y traîner
// =============================================================
export const PLACES = {
  residence: { id: 'residence', at: 'à la maison', name: 'Résidence Pastel', short: 'Maison', emoji: '🏠', x: 400, y: 345, hangout: true, color: '#FF9EC4' },
  cafe: { id: 'cafe', at: 'au café', name: 'Café Nuage', short: 'Café', emoji: '☕', x: 205, y: 500, hangout: true, color: '#FFB38A' },
  boutique: { id: 'boutique', at: 'à la boutique', name: 'Boutique Paillettes', short: 'Mode', emoji: '👗', x: 598, y: 497, hangout: false, color: '#B79CFF' },
  parc: { id: 'parc', at: 'au parc', name: 'Parc des Lucioles', short: 'Parc', emoji: '🌳', x: 400, y: 655, hangout: true, color: '#7FD68B' },
  epicerie: { id: 'epicerie', at: 'à l\'épicerie', name: 'Épicerie Miam', short: 'Épicerie', emoji: '🧺', x: 192, y: 792, hangout: false, color: '#FFC94A' },
  arcade: { id: 'arcade', at: 'à l\'arcade', name: 'Arcade Pixel Pop', short: 'Arcade', emoji: '🕹️', x: 610, y: 788, hangout: true, color: '#7C5CFF' },
  plage: { id: 'plage', at: 'à la plage', name: 'Plage Coquillage', short: 'Plage', emoji: '🏖️', x: 400, y: 968, hangout: true, color: '#5BC8E8' },
};

// Commerçants (décor des boutiques, ne sont pas des habitants)
export const SHOPKEEPERS = {
  epicerie: {
    id: 'gaston', name: 'Papi Gaston', g: 'm',
    look: { skin: '#F2C6A5', hair: 'rase', hairColor: '#D9D4CF', eyeColor: '#3D2C5E', beard: true, pants: '#6B5B4A', shoes: '#8B5E3C' },
    outfit: { top: 'tablier', hat: 'paille', glasses: 'lunettes-rondes', neck: null },
    hello: ['Bienvenue à l\'Épicerie Miam !', 'Tout est frais, cueilli ce matin… enfin presque.', 'Un petit creux ? Je m\'en occupe !'],
  },
  boutique: {
    id: 'stella', name: 'Stella', g: 'f',
    look: { skin: '#B97A57', hair: 'queue', hairColor: '#FFD1E8', eyeColor: '#3D2C5E', pants: '#3D2C5E', shoes: '#FF4F8B' },
    outfit: { top: 'veste-vert', hat: null, glasses: 'lunettes-coeur', neck: 'collier' },
    hello: ['Darling ! Bienvenue chez Paillettes ✨', 'Le style, c\'est une attitude.', 'Nouvelle collection du jour, regarde-moi ça !'],
  },
};

export const HANGOUTS = Object.values(PLACES).filter((p) => p.hangout).map((p) => p.id);

// Petites trouvailles qu'on ramasse dans chaque lieu (récompenses surprises)
export const FINDS = {
  plage: [['coin', 8], ['coin', 8], ['coin', 15], ['item:canard', 1], ['item:pasteque', 1], ['shell', 1]],
  parc: [['coin', 8], ['coin', 12], ['item:fraises', 1], ['item:bouquet', 1], ['flower', 1]],
  cafe: [['coin', 10], ['coin', 10], ['item:croissant', 1], ['item:cookie', 1]],
  arcade: [['coin', 12], ['coin', 20], ['ticket', 1]],
  residence: [['coin', 6], ['coin', 10], ['item:chocolat', 1]],
};
