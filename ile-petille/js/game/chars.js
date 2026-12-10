// =============================================================
//  Habitants : humeur, besoins, envies, interactions avec le joueur
// =============================================================
import { S, emit, save, getRel } from '../state.js';
import { RESIDENTS, byId } from '../content/characters.js';
import { ITEMS, FOODS, GIFTS } from '../content/items.js';
import { PLACES, HANGOUTS } from '../content/places.js';
import * as T from '../content/texts.js';
import { pick, clamp, chance, fem, weighted } from '../util.js';
import { addCoins, addXp, stat, takeItem, journal, souvenir } from './progress.js';

export const NEEDS = {
  hunger: { label: 'Ventre', icon: '🍔', color: '#FF9F43' },
  fun: { label: 'Fun', icon: '🎈', color: '#A66CFF' },
  social: { label: 'Câlins', icon: '💗', color: '#FF5C9A' },
};

export const FRIEND_LEVELS = ['', 'Connaissance', 'Connaissance', 'Copain', 'Copain', 'Ami', 'Ami', 'Grand ami', 'Grand ami', 'Inséparable', 'Âme sœur'];
export function friendLabel(id) {
  const c = S.chars[id], r = byId(id);
  let l = FRIEND_LEVELS[Math.min(10, c.lvl)];
  if (r.g === 'f') l = l.replace('Copain', 'Copine').replace('Ami', 'Amie').replace('Grand amie', 'Grande amie').replace('Grand ami', 'Grande amie');
  return l;
}
export const hxpNeeded = (lvl) => 50 + lvl * 25;

export function fill(str, ctx = {}) {
  const { A, B, S: sp } = ctx;
  return str
    .replace(/\{P\}/g, S.player.name)
    .replace(/\{A\}/g, A?.name ?? '')
    .replace(/\{B\}/g, B?.name ?? '')
    .replace(/\{eA\}/g, fem(A))
    .replace(/\{eB\}/g, fem(B))
    .replace(/\{e\}/g, fem(sp || A))
    .replace(/\{ilA\}/g, A?.g === 'f' ? 'elle' : 'il')
    .replace(/\{ilB\}/g, B?.g === 'f' ? 'elle' : 'il')
    .replace(/\{item\}/g, ctx.item ?? '')
    .replace(/\{place\}/g, ctx.place ?? '')
    .replace(/(^|[.!?]\s+)(il|elle)\b/g, (m, a, b) => a + b[0].toUpperCase() + b.slice(1))
    .replace(/qu'(il|elle)/g, "qu'$1");
}

// ---------- Humeur ----------
export function lowestNeed(id) {
  const c = S.chars[id];
  return ['hunger', 'fun', 'social'].reduce((a, b) => (c[a] <= c[b] ? a : b));
}
export function isFachee(id) {
  return Object.entries(S.rel).some(([k, r]) => r.status === 'fache' && k.split('|').includes(id));
}
export function partnerOf(id) {
  for (const [k, r] of Object.entries(S.rel)) if (r.status === 'couple' && k.split('|').includes(id)) return k.split('|').find((x) => x !== id);
  return null;
}
export function mood(id) {
  const c = S.chars[id];
  const low = lowestNeed(id);
  if (c[low] < 25) return low === 'hunger' ? 'hungry' : low === 'fun' ? 'bored' : 'lonely';
  if (isFachee(id)) return 'upset';
  if (S.pending.some((p) => p.type === 'confess' && p.a === id)) return 'crush';
  const avg = (c.hunger + c.fun + c.social) / 3;
  if (avg > 72) return 'great';
  if (avg > 48) return 'good';
  return 'meh';
}
export const MOOD_INFO = {
  hungry: { label: 'Affamé', expr: 'hungry', icon: '🍔' },
  bored: { label: 'S\'ennuie', expr: 'sad', icon: '🥱' },
  lonely: { label: 'Se sent seul', expr: 'sad', icon: '🥺' },
  upset: { label: 'Fâché', expr: 'angry', icon: '😤' },
  crush: { label: 'Amoureux', expr: 'shy', icon: '💘' },
  great: { label: 'Aux anges', expr: 'happy', icon: '😄' },
  good: { label: 'De bonne humeur', expr: 'neutral', icon: '🙂' },
  meh: { label: 'Bof', expr: 'think', icon: '😐' },
};
export function moodLabel(id) {
  const m = MOOD_INFO[mood(id)];
  const r = byId(id);
  let l = m.label;
  if (r.g === 'f') l = l.replace('Affamé', 'Affamée').replace('Fâché', 'Fâchée').replace('Amoureux', 'Amoureuse').replace('seul', 'seule');
  return l;
}
export const exprOf = (id) => MOOD_INFO[mood(id)].expr;

// ---------- Progression d'amitié avec le joueur ----------
export function friendXp(id, n, from) {
  const c = S.chars[id];
  if (c.lvl >= 10) return;
  c.hxp += n;
  while (c.lvl < 10 && c.hxp >= hxpNeeded(c.lvl)) {
    c.hxp -= hxpNeeded(c.lvl);
    c.lvl++;
    emit('friendup', { id, lvl: c.lvl, from });
  }
  emit('char', id);
  save();
}

function bump(id, need, n) {
  const c = S.chars[id];
  c[need] = clamp(c[need] + n, 0, 100);
}

function daily(id, key, max) {
  const c = S.chars[id];
  const day = S.statsDay.day;
  if (c.gotToday.day !== day) c.gotToday = { day };
  c.gotToday[key] = (c.gotToday[key] || 0) + 1;
  return c.gotToday[key] <= max;
}

// ---------- Envies ----------
export function makeWish(id) {
  const r = byId(id), c = S.chars[id];
  const low = lowestNeed(id);
  const opts = [];
  if (low === 'hunger' || c.hunger < 60) opts.push([{ type: 'food', item: chance(0.6) ? pick(r.likes.foods) : pick(FOODS.filter((f) => f.lvl <= S.level + 1)).id }, 4]);
  if (low === 'fun' || c.fun < 60) { opts.push([{ type: 'play' }, 3]); opts.push([{ type: 'gift', item: chance(0.6) ? pick(r.likes.gifts) : pick(GIFTS.filter((g) => g.lvl <= S.level + 1)).id }, 2]); }
  if (low === 'social' || c.social < 60) { opts.push([{ type: 'talk' }, 3]); opts.push([{ type: 'visit', place: pick(HANGOUTS.filter((p) => p !== c.loc)) }, 2]); }
  opts.push([{ type: 'look', slot: pick(['top', 'hat', 'glasses', 'neck']) }, 1.5]);
  const others = RESIDENTS.filter((o) => o.id !== id);
  opts.push([{ type: 'errand', to: pick(others).id }, 1.2]);
  const w = weighted(opts);
  w.since = Date.now();
  c.wish = w;
  emit('char', id);
  emit('wish', id);
  save();
}

export function wishText(id) {
  const w = S.chars[id].wish;
  if (!w) return '';
  switch (w.type) {
    case 'food': return `Envie de ${ITEMS[w.item].name.toLowerCase()} ${ITEMS[w.item].emoji}`;
    case 'gift': return `Rêve d'un cadeau : ${ITEMS[w.item].name.toLowerCase()} ${ITEMS[w.item].emoji}`;
    case 'play': return 'Veut jouer à un mini-jeu 🎮';
    case 'talk': return 'Veut papoter avec toi 💬';
    case 'visit': return `Veut aller à : ${PLACES[w.place].name} ${PLACES[w.place].emoji}`;
    case 'look': return 'Veut changer de look 👗';
    case 'errand': return `Veut que tu portes un mot à ${byId(w.to).name} ✉️`;
    default: return '';
  }
}
export function wishIcon(w) {
  if (!w) return '';
  switch (w.type) {
    case 'food': case 'gift': return ITEMS[w.item].emoji;
    case 'play': return '🎮';
    case 'talk': return '💬';
    case 'visit': return PLACES[w.place].emoji;
    case 'look': return '👗';
    case 'errand': return '✉️';
    default: return '❔';
  }
}

export function fulfillWish(id, from) {
  const c = S.chars[id];
  if (!c.wish) return;
  c.wish = null;
  const coins = 35 + Math.round(Math.random() * 30) + S.level * 3;
  addCoins(coins, from);
  addXp(30, from);
  friendXp(id, 30, from);
  bump(id, 'social', 15);
  stat('wishes');
  emit('wishdone', { id, from });
  journal(`${byId(id).name} est ravi${fem(byId(id))} : tu as exaucé son envie ! 🌟`, { icon: '🌟', chars: [id], type: 'wish' });
  save();
}

// ---------- Interactions ----------
export function talk(id) {
  const r = byId(id), c = S.chars[id];
  const m = mood(id);
  const ctx = { A: r, S: r };
  const lines = [];
  if (Date.now() - c.lastTalk > 5 * 60e3) lines.push(fill(pick(T.GREET), ctx));
  let question = null;
  if (m === 'hungry') lines.push(fill(pick(T.NEED_LINES.hunger), ctx));
  else if (m === 'bored') lines.push(fill(pick(T.NEED_LINES.fun), ctx));
  else if (m === 'lonely') lines.push(fill(pick(T.NEED_LINES.social), ctx));
  else if (m === 'upset') {
    const k = Object.entries(S.rel).find(([k2, rr]) => rr.status === 'fache' && k2.split('|').includes(id))[0];
    const other = byId(k.split('|').find((x) => x !== id));
    lines.push(`Je suis encore fâché${fem(r)} avec ${other.name}… 😤`);
  } else if (m === 'crush') {
    const p = S.pending.find((pp) => pp.type === 'confess' && pp.a === id);
    lines.push(`Tu promets de garder un secret ? Je crois que j'aime bien ${byId(p.b).name}… 🙈`);
  } else {
    const unanswered = T.QUESTIONS.filter((q) => !(q.q in c.answers));
    const roll = Math.random();
    if (unanswered.length && roll < 0.3) {
      question = pick(unanswered);
    } else if (roll < 0.6 && r.lines?.length) lines.push(fill(pick(r.lines), ctx));
    else if (roll < 0.8) lines.push(fill(pick(T.RANDOM_LINES), ctx));
    else lines.push(fill(pick(T.HAPPY_LINES), ctx));
  }
  const partner = partnerOf(id);
  if (partner && chance(0.25)) lines.push(`${byId(partner).name} et moi, c'est le grand amour 💞`);
  if (!lines.length && !question) lines.push(fill(pick(T.HAPPY_LINES), ctx));

  // effets
  c.lastTalk = Date.now();
  c.talkCount++;
  bump(id, 'social', 22);
  const rewarded = daily(id, 'talk', 5);
  stat('talked');
  return { lines, question, rewarded };
}

export function answerQuestion(id, q, idx) {
  S.chars[id].answers[q.q] = idx;
  save();
  return fill(q.r[idx], { A: byId(id), S: byId(id) });
}

export function afterTalk(id, rewarded, from) {
  if (rewarded) {
    friendXp(id, 8, from);
    addXp(4);
    if (chance(0.35)) addCoins(4 + Math.round(Math.random() * 6), from);
  }
  const w = S.chars[id].wish;
  if (w?.type === 'talk') fulfillWish(id, from);
}

export function foodTaste(id, foodId) {
  const r = byId(id);
  if (r.likes.foods.includes(foodId)) return 'love';
  if (r.dislikes?.foods?.includes(foodId)) return 'meh';
  return 'like';
}

export function feed(id, foodId, from) {
  const r = byId(id), c = S.chars[id];
  if (!takeItem(foodId)) return null;
  const it = ITEMS[foodId];
  const full = c.hunger > 92;
  const taste = foodTaste(id, foodId);
  bump(id, 'hunger', taste === 'meh' ? it.fill * 0.6 : it.fill);
  if (taste === 'love') bump(id, 'fun', 10);
  let discovered = false;
  if (taste !== 'like' && !c.likesFound.includes(foodId)) {
    c.likesFound.push(foodId);
    discovered = true;
    if (taste === 'love') stat('likesFound');
  }
  const ok = daily(id, 'feed', 6);
  if (ok) {
    friendXp(id, taste === 'love' ? 22 : taste === 'meh' ? 4 : 12, from);
    addXp(taste === 'love' ? 12 : 6);
  }
  stat('fed');
  const w = c.wish;
  if (w?.type === 'food' && w.item === foodId) fulfillWish(id, from);
  const line = fill(pick(full ? T.FOOD_REACT.full : T.FOOD_REACT[taste]), { A: r, S: r });
  save();
  return { taste, line, discovered };
}

export function giftTaste(id, giftId) {
  return byId(id).likes.gifts.includes(giftId) ? 'love' : 'like';
}

export function gift(id, giftId, from) {
  const r = byId(id), c = S.chars[id];
  if (!takeItem(giftId)) return null;
  const it = ITEMS[giftId];
  const taste = giftTaste(id, giftId);
  bump(id, 'fun', it.fun);
  bump(id, 'social', 10);
  let discovered = false;
  if (taste === 'love' && !c.likesFound.includes(giftId)) { c.likesFound.push(giftId); discovered = true; stat('likesFound'); }
  friendXp(id, taste === 'love' ? 35 : 18, from);
  addXp(taste === 'love' ? 18 : 10);
  stat('gifts');
  if (c.wish?.type === 'gift' && c.wish.item === giftId) fulfillWish(id, from);
  const line = fill(pick(T.GIFT_REACT[taste]), { A: r, S: r });
  save();
  return { taste, line, discovered };
}

export function dress(id, slot, itemId) {
  const isPlayer = id === 'moi';
  const outfit = isPlayer ? S.player.outfit : S.chars[id].outfit;
  if (outfit[slot] === itemId) return null;
  outfit[slot] = itemId;
  stat('dressed');
  if (!isPlayer) {
    const c = S.chars[id];
    bump(id, 'fun', 12);
    if (daily(id, 'dress', 2)) friendXp(id, 10);
    if (c.wish?.type === 'look' && itemId) fulfillWish(id);
  }
  emit('char', id);
  save();
  return isPlayer ? null : fill(pick(T.OUTFIT_REACT), { A: byId(id), S: byId(id) });
}

export function playedWith(id, stars, from) {
  if (!id || id === 'moi') return;
  const c = S.chars[id];
  bump(id, 'fun', 25 + stars * 8);
  bump(id, 'social', 10);
  friendXp(id, 10 + stars * 4, from);
  if (c.wish?.type === 'play') fulfillWish(id, from);
}

// Livrer un mot (envie "errand") : on parle à la cible
export function errandFor(targetId) {
  return Object.entries(S.chars).find(([, c]) => c.wish?.type === 'errand' && c.wish.to === targetId)?.[0] || null;
}
export function deliverErrand(fromId, toId, from) {
  const a = byId(fromId), b = byId(toId);
  const rel = getRel(fromId, toId);
  rel.v = clamp(rel.v + 12, 0, 100);
  if (rel.status === 'fache') rel.status = 'none';
  friendXp(toId, 8, from);
  bump(toId, 'social', 15);
  journal(`${S.player.name} a livré un petit mot de ${a.name} à ${b.name}. ${b.name} sourit jusqu'aux oreilles ✉️`, { icon: '✉️', chars: [fromId, toId], type: 'errand' });
  fulfillWish(fromId, from);
}

// Aller quelque part avec un perso (envie "visit")
export function goTogether(id) {
  const c = S.chars[id];
  if (c.wish?.type !== 'visit') return null;
  const place = c.wish.place;
  c.loc = place;
  c.moveAt = Date.now() + 120e3;
  emit('move', { id, to: place });
  return place;
}

export function charsAt(place) {
  return RESIDENTS.filter((r) => S.chars[r.id].loc === place).map((r) => r.id);
}

export function celebrateCouple(a, b) {
  souvenir(`${byId(a).name} & ${byId(b).name} sont en couple 💞`, [a, b], 'couple', '💞');
  stat('couples');
}
