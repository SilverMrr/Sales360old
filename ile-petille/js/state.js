// =============================================================
//  État du jeu + sauvegarde locale (localStorage)
// =============================================================
import { RESIDENTS, PLAYER, ALL_IDS } from './content/characters.js';
import { HANGOUTS } from './content/places.js';
import { pick, rand, todayKey } from './util.js';

const KEY = 'ilepetille.save.v1';
export const VERSION = 1;

// ---- Petit bus d'événements ----
const listeners = {};
export function on(evt, fn) {
  (listeners[evt] ||= new Set()).add(fn);
  return () => listeners[evt].delete(fn);
}
export function emit(evt, data) {
  listeners[evt]?.forEach((fn) => {
    try { fn(data); } catch (e) { console.error(e); }
  });
}

export const relKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

function freshChar(r) {
  return {
    loc: r.likes?.places?.[0] && Math.random() < 0.6 ? r.likes.places[0] : pick(HANGOUTS),
    hunger: Math.round(rand(45, 85)),
    fun: Math.round(rand(45, 85)),
    social: Math.round(rand(45, 85)),
    friend: 8, // amitié avec le joueur (0-100)
    lvl: 1, // niveau de bonheur
    hxp: 0, // xp de bonheur
    wish: null,
    outfit: { ...r.outfit },
    moveAt: Date.now() + rand(30, 90) * 1000,
    likesFound: [], // goûts découverts
    answers: {},
    talkCount: 0,
    lastTalk: 0,
    gotToday: {}, // limites anti-farm par jour
  };
}

export function newState() {
  const chars = {};
  for (const r of RESIDENTS) chars[r.id] = freshChar(r);
  const rel = {};
  for (let i = 0; i < ALL_IDS.length; i++) {
    for (let j = i + 1; j < ALL_IDS.length; j++) {
      rel[relKey(ALL_IDS[i], ALL_IDS[j])] = { v: Math.round(rand(10, 40)), status: 'none' };
    }
  }
  const rooms = {};
  for (const id of ['moi', ...ALL_IDS]) rooms[id] = { wp: 'wp-creme', fl: 'fl-bois', slots: {} };
  // un peu de déco de départ
  rooms.moi.slots = { floorL: 'plante-xl' };
  return {
    v: VERSION,
    created: Date.now(),
    lastSeen: Date.now(),
    player: { name: PLAYER.name, outfit: { ...PLAYER.outfit }, loc: 'residence' },
    coins: 150,
    xp: 0,
    level: 1,
    inv: { fraises: 2, croissant: 2, pizza: 1, cookie: 2, bouquet: 1, canard: 1 },
    wardrobe: [PLAYER.outfit.top, ...RESIDENTS.flatMap((r) => Object.values(r.outfit))].filter(Boolean)
      .filter((v, i, a) => a.indexOf(v) === i),
    ownedDeco: ['wp-creme', 'fl-bois'],
    chars,
    rel,
    journal: [],
    souvenirs: [],
    pending: [], // événements interactifs en attente
    errand: null,
    stats: {},
    statsDay: { day: todayKey() },
    quests: null,
    achievements: {},
    streak: { count: 0, last: null, best: 0 },
    rooms,
    finds: {}, // trouvailles par lieu
    shop: null,
    scores: {},
    settings: { music: true, sfx: true, calm: false },
    seen: {}, // conseils déjà vus
    tutorial: 0,
    nextSocialAt: Date.now() + 20000,
    nextNewsAt: Date.now() + 60000,
  };
}

export let S = null;

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && data.v === VERSION) {
        S = repair(data);
        return S;
      }
    }
  } catch (e) {
    console.warn('Sauvegarde illisible, nouvelle partie', e);
  }
  S = newState();
  return S;
}

// Ajoute ce qui manque si de nouveaux persos/objets ont été ajoutés au contenu
function repair(d) {
  const base = newState();
  for (const k of Object.keys(base)) if (d[k] === undefined) d[k] = base[k];
  for (const r of RESIDENTS) if (!d.chars[r.id]) d.chars[r.id] = freshChar(r);
  for (const id of Object.keys(d.chars)) if (!RESIDENTS.find((r) => r.id === id)) delete d.chars[id];
  for (const k of Object.keys(base.rel)) if (!d.rel[k]) d.rel[k] = base.rel[k];
  for (const k of Object.keys(base.rooms)) if (!d.rooms[k]) d.rooms[k] = base.rooms[k];
  return d;
}

let saveTimer = null;
export function save(now = false) {
  if (!S) return;
  clearTimeout(saveTimer);
  const doSave = () => {
    S.lastSeen = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn(e); }
  };
  if (now) doSave();
  else saveTimer = setTimeout(doSave, 400);
}

export function reset() {
  localStorage.removeItem(KEY);
  S = newState();
  save(true);
}

export function exportSave() {
  return btoa(unescape(encodeURIComponent(JSON.stringify(S))));
}
export function importSave(str) {
  const data = JSON.parse(decodeURIComponent(escape(atob(str.trim()))));
  if (!data || data.v !== VERSION) throw new Error('Version de sauvegarde incompatible');
  S = repair(data);
  save(true);
}

export const getChar = (id) => S.chars[id];
export const getRel = (a, b) => S.rel[relKey(a, b)];
