// =============================================================
//  Simulation de la vie de l'île (tourne en continu)
// =============================================================
import { S, emit, save, getRel, relKey } from '../state.js';
import { RESIDENTS, byId } from '../content/characters.js';
import { PLACES, HANGOUTS, FINDS } from '../content/places.js';
import { GIFTS } from '../content/items.js';
import * as T from '../content/texts.js';
import { pick, rand, chance, clamp, weighted, uid, fem } from '../util.js';
import { journal, souvenir, stat, ensureDay } from './progress.js';
import { makeWish, fill, partnerOf } from './chars.js';

export const sim = { lockedChars: new Set(), paused: false, currentPlace: null };

const DECAY = { hunger: 1 / 15, fun: 1 / 18, social: 1 / 16 }; // points par seconde

let last = Date.now();
let timer = null;

export function startSim() {
  ensureDay();
  catchUp();
  for (const p of HANGOUTS) ensureFinds(p, 2);
  last = Date.now();
  timer = setInterval(tick, 1000);
}

// Ce qui s'est passé pendant l'absence (sans jamais punir)
function catchUp() {
  const away = (Date.now() - S.lastSeen) / 1000;
  if (away < 60) return;
  const dt = Math.min(away, 4 * 3600);
  for (const r of RESIDENTS) {
    const c = S.chars[r.id];
    for (const k of Object.keys(DECAY)) c[k] = Math.max(Math.min(c[k], 20), c[k] - dt * DECAY[k] * 0.5);
    c.loc = weightedPlace(r.id);
    c.moveAt = Date.now() + rand(20, 80) * 1000;
  }
  const n = Math.min(4, 1 + Math.floor(dt / 900));
  const summary = [];
  for (let i = 0; i < n; i++) {
    const ev = socialEvent(true);
    if (ev) summary.push(ev);
  }
  if (chance(0.7)) newsItem();
  S.welcomeBack = { away, summary };
  S.nextSocialAt = Date.now() + 15000;
}

function tick() {
  if (sim.paused) { last = Date.now(); return; }
  const now = Date.now();
  const dt = Math.min(5, (now - last) / 1000);
  last = now;
  ensureDay();

  let changed = false;
  for (const r of RESIDENTS) {
    const c = S.chars[r.id];
    for (const k of Object.keys(DECAY)) c[k] = Math.max(5, c[k] - dt * DECAY[k]);
    // Envies (3 max sur l'île en même temps)
    const active = RESIDENTS.filter((x) => S.chars[x.id].wish).length;
    if (!c.wish && active < 3 && chance(dt / (active === 0 ? 40 : 110))) makeWish(r.id);
    // Déplacements
    if (now > c.moveAt && !sim.lockedChars.has(r.id) && !(sim.currentPlace && c.loc === sim.currentPlace && chance(0.6))) {
      const to = weightedPlace(r.id);
      c.moveAt = now + rand(70, 160) * 1000;
      if (to !== c.loc) {
        const from = c.loc;
        c.loc = to;
        emit('move', { id: r.id, from, to });
        changed = true;
      }
    }
  }
  if (now > S.nextSocialAt) {
    S.nextSocialAt = now + rand(28, 55) * 1000;
    socialEvent(false);
  }
  if (now > S.nextNewsAt) {
    S.nextNewsAt = now + rand(80, 160) * 1000;
    newsItem();
  }
  for (const p of HANGOUTS) if (chance(dt / 70)) ensureFinds(p, 3, 1);
  emit('tick');
  if (changed) save();
  else if (Math.random() < 0.1) save();
}

function weightedPlace(id) {
  const r = byId(id);
  const partner = partnerOf(id);
  const entries = HANGOUTS.map((p) => {
    let w = 1;
    if (r.likes.places.includes(p)) w += 2.2;
    if (p === 'residence') w += 0.6;
    if (partner && S.chars[partner].loc === p) w += 2;
    // attirance vers les amis
    for (const o of RESIDENTS) {
      if (o.id === id || S.chars[o.id].loc !== p) continue;
      const rel = getRel(id, o.id);
      if (rel.status === 'fache') w *= 0.4;
      else w += rel.v / 120;
    }
    return [p, w];
  });
  return weighted(entries);
}

// ---------- Trouvailles ✨ ----------
export function ensureFinds(place, max, add = 99) {
  const list = (S.finds[place] ||= []);
  let n = 0;
  while (list.length < max && n < add) {
    const [kind, v] = pick(FINDS[place]);
    list.push({ id: uid(), x: rand(8, 88), y: rand(2, 22), kind, v });
    n++;
  }
  if (n) emit('finds', place);
}

// ---------- Événements sociaux automatiques ----------
const ACTIVITIES = {
  plage: ['construisent un château de sable', 'font un concours de ricochets', 'cherchent des coquillages', 'font la course jusqu\'à l\'eau'],
  parc: ['jouent au frisbee', 'pique-niquent sous un arbre', 'font des bulles de savon', 'nourrissent les canards'],
  cafe: ['partagent un chocolat chaud', 'refont le monde autour d\'un café', 'goûtent tous les gâteaux'],
  arcade: ['battent un record en duo', 'font un tournoi de flipper', 'dansent sur la borne de danse'],
  residence: ['regardent un film', 'font un gâteau (raté mais délicieux)', 'jouent aux cartes'],
};

function relUp(a, b, n, quiet) {
  const r = getRel(a, b);
  const A = byId(a), B = byId(b);
  const before = r.v;
  r.v = clamp(r.v + n, 0, 100);
  if (r.status === 'none' && r.v >= 50 && before < 50) {
    r.status = 'amis';
    journal(`${A.name} et ${B.name} sont devenus amis ! 🤝`, { icon: '🤝', chars: [a, b], type: 'rel' });
  }
  if ((r.status === 'amis' || r.status === 'none') && r.v >= 85) {
    r.status = 'bff';
    journal(`${A.name} et ${B.name} sont maintenant meilleurs amis ! 💛`, { icon: '💛', chars: [a, b], type: 'rel', important: true });
    souvenir(`${A.name} & ${B.name} : meilleurs amis`, [a, b], 'bff', '💛');
    stat('bffs');
    if (!quiet) emit('bigevent', { kind: 'bff', a, b });
  }
}

function socialEvent(quiet) {
  // trouve un lieu avec au moins 2 habitants
  const groups = {};
  for (const r of RESIDENTS) (groups[S.chars[r.id].loc] ||= []).push(r.id);
  const places = Object.keys(groups).filter((p) => groups[p].length >= 2);
  if (!places.length) {
    // rapproche deux amis
    const a = pick(RESIDENTS).id;
    const others = RESIDENTS.filter((o) => o.id !== a).map((o) => [o.id, 1 + getRel(a, o.id).v / 20]);
    const b = weighted(others);
    S.chars[a].loc = S.chars[b].loc;
    emit('move', { id: a, to: S.chars[b].loc });
    return null;
  }
  const place = pick(places);
  const [a, b] = pickPair(groups[place]);
  const A = byId(a), B = byId(b);
  const rel = getRel(a, b);
  let text = '', icon = '💬', important = false;

  if (rel.status === 'fache') {
    if (chance(0.15)) {
      rel.status = rel.v >= 50 ? 'amis' : 'none';
      rel.v = clamp(rel.v + 10, 0, 100);
      S.pending = S.pending.filter((p) => !(p.type === 'reconcile' && relKey(p.a, p.b) === relKey(a, b)));
      text = `${A.name} et ${B.name} se sont réconciliés tout seuls. Câlin général ! 🤗`;
      icon = '🤗';
    } else {
      text = `${A.name} fait semblant de ne pas voir ${B.name} ${PLACES[place].at}… 😶`;
      icon = '😶';
    }
  } else {
    const clash = Math.abs(A.traits.calm - B.traits.calm) > 0.6 ? 0.08 : 0.04;
    const canCrush = A.romance && B.romance && rel.v >= 60 && rel.status !== 'couple' && !partnerOf(a) && !partnerOf(b)
      && !S.pending.some((p) => p.type === 'confess');
    const kind = weighted([
      ['chat', 4], ['joke', 2], ['activity', 2.5], ['gift', 0.7],
      ['argue', S.pending.filter((p) => p.type === 'reconcile').length ? 0 : clash * 10],
      ['crush', canCrush ? 1.2 : 0],
      ['couple', rel.status === 'couple' ? 2 : 0],
    ]);
    switch (kind) {
      case 'chat':
        text = `${A.name} et ${B.name} papotent à propos de ${pick(T.CHAT_TOPICS)}.`;
        relUp(a, b, Math.round(rand(3, 7)), quiet);
        break;
      case 'joke':
        text = `${A.name} a fait rire ${B.name} aux larmes avec une blague sur les ${pick(['pingouins', 'brocolis', 'chaussettes', 'mouettes', 'lundis'])} 😂`;
        icon = '😂';
        relUp(a, b, 6, quiet);
        break;
      case 'activity':
        text = `${A.name} et ${B.name} ${pick(ACTIVITIES[place] || ACTIVITIES.parc)}.`;
        icon = PLACES[place].emoji;
        relUp(a, b, 5, quiet);
        break;
      case 'gift': {
        const g = pick(GIFTS);
        text = `${A.name} a offert ${g.emoji} ${g.name.toLowerCase()} à ${B.name}. Trop chou !`;
        icon = '🎁';
        relUp(a, b, 8, quiet);
        break;
      }
      case 'argue':
        rel.status = 'fache';
        rel.v = clamp(rel.v - 18, 0, 100);
        text = `${A.name} et ${B.name} se sont disputés à propos de ${pick(T.ARGUE_TOPICS)} ! 💢`;
        icon = '💢';
        important = true;
        S.pending.push({ id: uid(), type: 'reconcile', a, b, place, ts: Date.now() });
        if (!quiet) emit('bigevent', { kind: 'argue', a, b });
        break;
      case 'crush':
        text = `On murmure que ${A.name} a un petit faible pour ${B.name}… 💘`;
        icon = '💘';
        important = true;
        S.pending.push({ id: uid(), type: 'confess', a, b, place, ts: Date.now() });
        if (!quiet) emit('bigevent', { kind: 'crush', a, b });
        break;
      case 'couple':
        text = `${A.name} et ${B.name} se promènent main dans la main. 💞`;
        icon = '💞';
        relUp(a, b, 3, quiet);
        break;
    }
  }
  journal(text, { icon, chars: [a, b], type: 'social', place, important });
  if (!quiet) emit('social', { a, b, place, text, icon });
  save();
  return text;
}

function pickPair(ids) {
  const a = pick(ids);
  const b = pick(ids.filter((x) => x !== a));
  return [a, b];
}

function newsItem() {
  const r = Math.random();
  const A = pick(RESIDENTS);
  const B = pick(RESIDENTS.filter((x) => x.id !== A.id));
  if (r < 0.4) journal(pick(T.NEWS), { icon: '📰', type: 'news' });
  else if (r < 0.7) journal(fill(pick(T.DREAMS), { A, B }), { icon: '💭', chars: [A.id], type: 'dream' });
  else journal(fill(pick(T.RANDOM_EVENTS), { A, B }), { icon: '✨', chars: [A.id], type: 'fun' });
}

// ---------- Résolution des événements interactifs ----------
export function resolveReconcile(p, approach) {
  const rel = getRel(p.a, p.b);
  const odds = { gouter: 1, jeu: 0.85, parler: 0.65 }[approach] ?? 0.7;
  const ok = Math.random() < odds;
  S.pending = S.pending.filter((x) => x.id !== p.id);
  if (ok) {
    rel.status = rel.v >= 50 ? 'amis' : 'none';
    rel.v = clamp(rel.v + 20, 0, 100);
    stat('reconciled');
    journal(`Grâce à ${S.player.name}, ${byId(p.a).name} et ${byId(p.b).name} se sont réconciliés ! 🕊️`, { icon: '🕊️', chars: [p.a, p.b], type: 'rel', important: true });
  } else {
    rel.v = clamp(rel.v + 5, 0, 100);
    // on retentera plus tard
    S.pending.push({ ...p, id: uid(), ts: Date.now() + 60e3 });
  }
  save();
  return ok;
}

export function resolveConfess(p, approach) {
  const rel = getRel(p.a, p.b);
  S.pending = S.pending.filter((x) => x.id !== p.id);
  if (approach === 'attendre') {
    rel.v = clamp(rel.v + 4, 0, 100);
    save();
    return 'wait';
  }
  const odds = clamp((rel.v - 35) / 55 + (approach === 'cadeau' ? 0.2 : 0), 0.25, 0.95);
  const ok = Math.random() < odds;
  const A = byId(p.a), B = byId(p.b);
  if (ok) {
    rel.status = 'couple';
    rel.v = clamp(rel.v + 15, 0, 100);
    journal(`${A.name} a déclaré sa flamme à ${B.name}… et c'est OUI ! 💞`, { icon: '💞', chars: [p.a, p.b], type: 'rel', important: true });
  } else {
    rel.v = clamp(rel.v - 3, 0, 100);
    S.chars[p.a].social = Math.max(10, S.chars[p.a].social - 20);
    journal(`${A.name} s'est déclaré${fem(A)} à ${B.name}… qui préfère rester ami${fem(B)}. Courage ${A.name} ! 🫶`, { icon: '🫶', chars: [p.a, p.b], type: 'rel' });
  }
  save();
  return ok ? 'yes' : 'no';
}

export const pendingAt = (place) => S.pending.filter((p) => p.place === place && p.ts <= Date.now());
export const activePending = () => S.pending.filter((p) => p.ts <= Date.now());
