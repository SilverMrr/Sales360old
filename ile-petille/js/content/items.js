// =============================================================
//  OBJETS DU JEU — nourriture, cadeaux, vêtements, déco
//  Pour ajouter un objet : copie une ligne et change l'id (unique).
//  price = prix en pièces · lvl = niveau d'île requis pour l'acheter
// =============================================================

// ---------- NOURRITURE ----------
// fill = combien ça remplit le ventre (sur 100)
export const FOODS = [
  { id: 'fraises', name: 'Fraises', emoji: '🍓', price: 14, fill: 22, lvl: 1 },
  { id: 'croissant', name: 'Croissant', emoji: '🥐', price: 12, fill: 25, lvl: 1 },
  { id: 'pizza', name: 'Pizza', emoji: '🍕', price: 28, fill: 45, lvl: 1 },
  { id: 'burger', name: 'Burger', emoji: '🍔', price: 26, fill: 45, lvl: 1 },
  { id: 'donut', name: 'Donut', emoji: '🍩', price: 13, fill: 20, lvl: 1 },
  { id: 'glace', name: 'Glace', emoji: '🍦', price: 15, fill: 18, lvl: 1 },
  { id: 'cookie', name: 'Cookie', emoji: '🍪', price: 9, fill: 14, lvl: 1 },
  { id: 'pasteque', name: 'Pastèque', emoji: '🍉', price: 16, fill: 24, lvl: 1 },
  { id: 'ramen', name: 'Ramen', emoji: '🍜', price: 30, fill: 50, lvl: 2 },
  { id: 'sushis', name: 'Sushis', emoji: '🍣', price: 36, fill: 45, lvl: 2 },
  { id: 'pancakes', name: 'Pancakes', emoji: '🥞', price: 22, fill: 38, lvl: 2 },
  { id: 'tacos', name: 'Tacos', emoji: '🌮', price: 24, fill: 40, lvl: 2 },
  { id: 'bubbletea', name: 'Bubble tea', emoji: '🧋', price: 18, fill: 16, lvl: 2 },
  { id: 'salade', name: 'Salade', emoji: '🥗', price: 17, fill: 30, lvl: 3 },
  { id: 'gateau', name: 'Gâteau', emoji: '🍰', price: 34, fill: 35, lvl: 3 },
  { id: 'fromage', name: 'Fromage', emoji: '🧀', price: 20, fill: 28, lvl: 3 },
  { id: 'mangue', name: 'Mangue', emoji: '🥭', price: 16, fill: 22, lvl: 4 },
  { id: 'chocolat', name: 'Chocolat', emoji: '🍫', price: 10, fill: 15, lvl: 1 },
];

// ---------- CADEAUX ----------
// fun = combien ça amuse
export const GIFTS = [
  { id: 'bouquet', name: 'Bouquet', emoji: '💐', price: 30, fun: 25, lvl: 1 },
  { id: 'livre', name: 'Livre', emoji: '📚', price: 35, fun: 30, lvl: 1 },
  { id: 'nounours', name: 'Nounours', emoji: '🧸', price: 40, fun: 30, lvl: 1 },
  { id: 'ballon', name: 'Ballon', emoji: '⚽', price: 25, fun: 30, lvl: 1 },
  { id: 'canard', name: 'Canard en plastique', emoji: '🦆', price: 15, fun: 20, lvl: 1 },
  { id: 'plante', name: 'Petite plante', emoji: '🪴', price: 28, fun: 20, lvl: 1 },
  { id: 'peinture', name: 'Kit de peinture', emoji: '🎨', price: 45, fun: 35, lvl: 2 },
  { id: 'console', name: 'Console', emoji: '🎮', price: 90, fun: 50, lvl: 2 },
  { id: 'guitare', name: 'Guitare', emoji: '🎸', price: 80, fun: 45, lvl: 2 },
  { id: 'appareil', name: 'Appareil photo', emoji: '📷', price: 70, fun: 40, lvl: 3 },
  { id: 'puzzle', name: 'Puzzle', emoji: '🧩', price: 30, fun: 30, lvl: 2 },
  { id: 'cristal', name: 'Cristal brillant', emoji: '💎', price: 120, fun: 50, lvl: 3 },
  { id: 'bougie', name: 'Bougie parfumée', emoji: '🕯️', price: 22, fun: 18, lvl: 1 },
  { id: 'planete', name: 'Mini-planète', emoji: '🪐', price: 150, fun: 60, lvl: 4 },
  { id: 'licorne', name: 'Licorne gonflable', emoji: '🦄', price: 60, fun: 45, lvl: 3 },
];

// ---------- VÊTEMENTS & ACCESSOIRES ----------
// slot : 'top' (haut), 'hat' (tête), 'glasses' (lunettes), 'neck' (cou)
// style : la forme dessinée (voir js/art/avatar.js)
export const CLOTHES = [
  // Hauts
  { id: 'tee-corail', slot: 'top', style: 'tee', color: '#FF8A80', name: 'T-shirt corail', price: 30, lvl: 1 },
  { id: 'tee-menthe', slot: 'top', style: 'tee', color: '#7FDDC0', name: 'T-shirt menthe', price: 30, lvl: 1 },
  { id: 'tee-ciel', slot: 'top', style: 'tee', color: '#82C8FF', name: 'T-shirt ciel', price: 30, lvl: 1 },
  { id: 'tee-etoile', slot: 'top', style: 'tee', color: '#5B6CFF', pattern: 'stars', color2: '#FFE066', name: 'T-shirt étoilé', price: 55, lvl: 2 },
  { id: 'hoodie-lilas', slot: 'top', style: 'hoodie', color: '#B79CFF', name: 'Sweat lilas', price: 50, lvl: 1 },
  { id: 'hoodie-ocean', slot: 'top', style: 'hoodie', color: '#3CC4C8', name: 'Sweat océan', price: 50, lvl: 1 },
  { id: 'hoodie-peche', slot: 'top', style: 'hoodie', color: '#FFB38A', name: 'Sweat pêche', price: 50, lvl: 2 },
  { id: 'pull-raye', slot: 'top', style: 'pull', color: '#FFF4E0', pattern: 'stripes', color2: '#FF6B8B', name: 'Pull marinière rose', price: 45, lvl: 1 },
  { id: 'pull-moutarde', slot: 'top', style: 'pull', color: '#FFC94A', name: 'Pull moutarde', price: 40, lvl: 1 },
  { id: 'pull-pois', slot: 'top', style: 'pull', color: '#FF9EC4', pattern: 'dots', color2: '#FFFFFF', name: 'Pull à pois', price: 50, lvl: 2 },
  { id: 'robe-cerise', slot: 'top', style: 'robe', color: '#FF6F91', pattern: 'dots', color2: '#FFE3EC', name: 'Robe cerise', price: 60, lvl: 1 },
  { id: 'robe-lavande', slot: 'top', style: 'robe', color: '#A78BFA', name: 'Robe lavande', price: 60, lvl: 2 },
  { id: 'robe-soleil', slot: 'top', style: 'robe', color: '#FFD166', pattern: 'hearts', color2: '#FF8FAB', name: 'Robe soleil', price: 75, lvl: 3 },
  { id: 'chemise-bleue', slot: 'top', style: 'chemise', color: '#9ED8FF', name: 'Chemise bleue', price: 45, lvl: 1 },
  { id: 'chemise-hawai', slot: 'top', style: 'chemise', color: '#FF9F43', pattern: 'flowers', color2: '#FFF3B0', name: 'Chemise hawaïenne', price: 65, lvl: 2 },
  { id: 'salopette', slot: 'top', style: 'salopette', color: '#FFFFFF', color2: '#5E8BFF', name: 'Salopette', price: 55, lvl: 2 },
  { id: 'veste-vert', slot: 'top', style: 'veste', color: '#6FCF97', color2: '#FFFFFF', name: 'Veste sapin', price: 70, lvl: 2 },
  { id: 'tablier', slot: 'top', style: 'tablier', color: '#FFE9A8', color2: '#FFFFFF', name: 'Tablier de chef', price: 40, lvl: 1 },
  { id: 'smoking', slot: 'top', style: 'veste', color: '#3D2C5E', color2: '#FFFFFF', name: 'Smoking chic', price: 120, lvl: 4 },
  // Chapeaux
  { id: 'casquette-rouge', slot: 'hat', style: 'casquette', color: '#FF5A5F', name: 'Casquette rouge', price: 30, lvl: 1 },
  { id: 'casquette-bleue', slot: 'hat', style: 'casquette', color: '#4D96FF', name: 'Casquette bleue', price: 30, lvl: 1 },
  { id: 'bonnet-rose', slot: 'hat', style: 'bonnet', color: '#FF8FB1', name: 'Bonnet rose', price: 32, lvl: 1 },
  { id: 'bonnet-jaune', slot: 'hat', style: 'bonnet', color: '#FFD23F', name: 'Bonnet jaune', price: 32, lvl: 1 },
  { id: 'beret', slot: 'hat', style: 'beret', color: '#E63946', name: 'Béret', price: 35, lvl: 1 },
  { id: 'fleurs', slot: 'hat', style: 'fleurs', color: '#FF8FAB', name: 'Couronne de fleurs', price: 45, lvl: 1 },
  { id: 'paille', slot: 'hat', style: 'paille', color: '#F4D58D', color2: '#FF6B6B', name: 'Chapeau de paille', price: 40, lvl: 2 },
  { id: 'noeud', slot: 'hat', style: 'noeud', color: '#FF4F8B', name: 'Gros nœud', price: 25, lvl: 1 },
  { id: 'couronne', slot: 'hat', style: 'couronne', color: '#FFC83D', name: 'Couronne royale', price: 150, lvl: 4 },
  { id: 'casque', slot: 'hat', style: 'casque', color: '#7C5CFF', name: 'Casque audio', price: 55, lvl: 2 },
  { id: 'chat', slot: 'hat', style: 'chat', color: '#FFB5C8', name: 'Oreilles de chat', price: 35, lvl: 2 },
  { id: 'sorcier', slot: 'hat', style: 'sorcier', color: '#6C4AB6', color2: '#FFD23F', name: 'Chapeau de sorcier', price: 80, lvl: 3 },
  // Lunettes
  { id: 'lunettes-rondes', slot: 'glasses', style: 'rondes', color: '#3D2C5E', name: 'Lunettes rondes', price: 30, lvl: 1 },
  { id: 'solaires', slot: 'glasses', style: 'solaires', color: '#2B2D42', name: 'Lunettes de soleil', price: 35, lvl: 1 },
  { id: 'lunettes-coeur', slot: 'glasses', style: 'coeur', color: '#FF4F8B', name: 'Lunettes cœur', price: 45, lvl: 2 },
  { id: 'lunettes-etoile', slot: 'glasses', style: 'etoile', color: '#FFC83D', name: 'Lunettes étoiles', price: 45, lvl: 2 },
  // Cou
  { id: 'echarpe', slot: 'neck', style: 'echarpe', color: '#FF6B6B', color2: '#FFFFFF', name: 'Écharpe', price: 30, lvl: 1 },
  { id: 'papillon', slot: 'neck', style: 'papillon', color: '#E63946', name: 'Nœud papillon', price: 25, lvl: 1 },
  { id: 'collier', slot: 'neck', style: 'collier', color: '#FFF6E9', name: 'Collier de perles', price: 50, lvl: 2 },
  { id: 'bandana', slot: 'neck', style: 'bandana', color: '#4D96FF', name: 'Bandana', price: 28, lvl: 1 },
];

// ---------- DÉCO DES CHAMBRES ----------
export const FURNITURE = [
  { id: 'canape', name: 'Canapé', emoji: '🛋️', price: 80, lvl: 1, spot: 'floor' },
  { id: 'lit', name: 'Lit douillet', emoji: '🛏️', price: 90, lvl: 1, spot: 'floor' },
  { id: 'plante-xl', name: 'Grande plante', emoji: '🪴', price: 35, lvl: 1, spot: 'floor' },
  { id: 'tele', name: 'Télé', emoji: '📺', price: 70, lvl: 1, spot: 'floor' },
  { id: 'piano', name: 'Piano', emoji: '🎹', price: 120, lvl: 2, spot: 'floor' },
  { id: 'aquarium', name: 'Aquarium', emoji: '🐠', price: 95, lvl: 2, spot: 'floor' },
  { id: 'nounours-geant', name: 'Nounours géant', emoji: '🧸', price: 60, lvl: 1, spot: 'floor' },
  { id: 'cactus', name: 'Cactus', emoji: '🌵', price: 25, lvl: 1, spot: 'floor' },
  { id: 'lampe', name: 'Lampe', emoji: '💡', price: 30, lvl: 1, spot: 'floor' },
  { id: 'tableau', name: 'Tableau', emoji: '🖼️', price: 50, lvl: 1, spot: 'wall' },
  { id: 'horloge', name: 'Horloge', emoji: '🕰️', price: 40, lvl: 1, spot: 'wall' },
  { id: 'disco', name: 'Boule disco', emoji: '🪩', price: 85, lvl: 2, spot: 'wall' },
  { id: 'guirlande', name: 'Guirlande', emoji: '🎏', price: 35, lvl: 1, spot: 'wall' },
  { id: 'miroir', name: 'Miroir', emoji: '🪞', price: 45, lvl: 2, spot: 'wall' },
  { id: 'arcenciel', name: 'Arc-en-ciel', emoji: '🌈', price: 70, lvl: 3, spot: 'wall' },
];

// Papiers peints & sols (couleur + motif)
export const WALLPAPERS = [
  { id: 'wp-creme', name: 'Crème', c1: '#FFF4E4', c2: '#FFE9CC', pattern: 'stripes', price: 0 },
  { id: 'wp-rose', name: 'Rose bonbon', c1: '#FFE1EC', c2: '#FFC9DC', pattern: 'dots', price: 40 },
  { id: 'wp-menthe', name: 'Menthe', c1: '#DDF7EE', c2: '#C2EEDF', pattern: 'stripes', price: 40 },
  { id: 'wp-ciel', name: 'Ciel', c1: '#E3F1FF', c2: '#FFFFFF', pattern: 'clouds', price: 55 },
  { id: 'wp-nuit', name: 'Nuit étoilée', c1: '#3B3570', c2: '#FFE58A', pattern: 'stars', price: 70 },
  { id: 'wp-lilas', name: 'Lilas', c1: '#EEE5FF', c2: '#DCCBFF', pattern: 'checks', price: 45 },
];
export const FLOORS = [
  { id: 'fl-bois', name: 'Parquet', c1: '#E8B98A', c2: '#D9A574', price: 0 },
  { id: 'fl-damier', name: 'Damier', c1: '#FFFFFF', c2: '#FFD6E4', price: 40 },
  { id: 'fl-menthe', name: 'Moquette menthe', c1: '#A8E6CF', c2: '#97DDC2', price: 40 },
  { id: 'fl-nuit', name: 'Moquette nuit', c1: '#5B4B9A', c2: '#4E3F88', price: 50 },
];

// ---------- Index pratiques ----------
export const ITEMS = {};
for (const f of FOODS) ITEMS[f.id] = { ...f, kind: 'food' };
for (const g of GIFTS) ITEMS[g.id] = { ...g, kind: 'gift' };
for (const c of CLOTHES) ITEMS[c.id] = { ...c, kind: 'clothes' };
for (const f of FURNITURE) ITEMS[f.id] = { ...f, kind: 'furniture' };
for (const w of WALLPAPERS) ITEMS[w.id] = { ...w, kind: 'wallpaper' };
for (const w of FLOORS) ITEMS[w.id] = { ...w, kind: 'floor' };

export const SLOT_LABEL = { top: 'Haut', hat: 'Tête', glasses: 'Lunettes', neck: 'Cou' };
