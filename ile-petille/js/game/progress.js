// =============================================================
//  Progression : pièces, XP, niveaux, quêtes, trophées, journal
// =============================================================
import { S, emit, save } from '../state.js';
import { DAILY_POOL, ACHIEVEMENTS } from '../content/quests.js';
import { shuffle, todayKey, uid } from '../util.js';
import { flyTo, floatText } from '../fx.js';
import { sfx } from '../audio.js';

export const xpNeeded = (lvl) => 60 + lvl * 45;

export function addCoins(n, from) {
  if (!n) return;
  const apply = () => { S.coins += n; emit('hud'); save(); };
  if (from) { sfx.coin(); flyTo(from.x, from.y, '#hud-coins', '🪙', Math.min(8, 2 + Math.round(n / 12)), apply); floatText(from.x, from.y - 30, `+${n} 🪙`, '#C98A00'); }
  else apply();
}

export function spend(n) {
  if (S.coins < n) return false;
  S.coins -= n;
  emit('hud');
  save();
  return true;
}

export function addXp(n, from) {
  if (!n) return;
  const apply = () => {
    S.xp += n;
    while (S.xp >= xpNeeded(S.level)) {
      S.xp -= xpNeeded(S.level);
      S.level++;
      emit('levelup', S.level);
    }
    emit('hud');
    save();
  };
  if (from) flyTo(from.x + 20, from.y, '#hud-level', '⭐', 3, apply);
  else apply();
}

export function addItem(id, n = 1) {
  S.inv[id] = (S.inv[id] || 0) + n;
  emit('inv');
  save();
}
export function takeItem(id) {
  if (!S.inv[id]) return false;
  S.inv[id]--;
  if (S.inv[id] <= 0) delete S.inv[id];
  emit('inv');
  save();
  return true;
}

// ---------- Statistiques & quêtes ----------
export function ensureDay() {
  const day = todayKey();
  if (S.statsDay.day !== day) S.statsDay = { day };
  if (!S.quests || S.quests.day !== day) {
    const picked = [];
    const usedStats = new Set();
    for (const q of shuffle(DAILY_POOL)) {
      if (usedStats.has(q.stat)) continue;
      usedStats.add(q.stat);
      picked.push({ id: q.id, prog: 0, done: false, claimed: false });
      if (picked.length === 3) break;
    }
    S.quests = { day, list: picked, chest: false };
    // série de jours (indulgente : un jour raté n'efface pas tout)
    const last = S.streak.last;
    if (last !== day) {
      const yesterday = todayKey(new Date(Date.now() - 864e5));
      const before = todayKey(new Date(Date.now() - 2 * 864e5));
      S.streak.count = last === yesterday || last === before ? S.streak.count + 1 : 1;
      S.streak.last = day;
      S.streak.best = Math.max(S.streak.best, S.streak.count);
      S.stats.streakBest = S.streak.best;
    }
    // boutique renouvelée chaque jour
    S.shop = null;
    save();
  }
}

export function questDef(id) { return DAILY_POOL.find((q) => q.id === id); }

export function stat(name, inc = 1) {
  ensureDay();
  S.stats[name] = (S.stats[name] || 0) + inc;
  S.statsDay[name] = (S.statsDay[name] || 0) + inc;
  for (const q of S.quests.list) {
    const def = questDef(q.id);
    if (!def || def.stat !== name || q.done) continue;
    q.prog = Math.min(def.goal, S.statsDay[name]);
    if (q.prog >= def.goal) {
      q.done = true;
      emit('questdone', { q, def });
    }
  }
  for (const a of ACHIEVEMENTS) {
    if (a.stat === name && !S.achievements[a.id] && S.stats[name] >= a.goal) {
      S.achievements[a.id] = { ts: Date.now(), claimed: false };
      emit('achievement', a);
    }
  }
  emit('quests');
  save();
}

export function questsReady() {
  if (!S.quests) return 0;
  return S.quests.list.filter((q) => q.done && !q.claimed).length + (allQuestsClaimed() && !S.quests.chest ? 1 : 0)
    + Object.values(S.achievements).filter((a) => !a.claimed).length;
}
export const allQuestsClaimed = () => S.quests && S.quests.list.every((q) => q.claimed);

// ---------- Journal (Gazette) ----------
export function journal(text, { icon = '📰', chars = [], type = 'news', place = null, important = false } = {}) {
  S.journal.unshift({ id: uid(), ts: Date.now(), text, icon, chars, type, place, read: false, important });
  if (S.journal.length > 120) S.journal.length = 120;
  emit('journal');
  save();
}
export const unreadNews = () => S.journal.filter((j) => !j.read).length;

export function souvenir(title, chars, kind = 'friends', emoji = '📸') {
  S.souvenirs.unshift({ id: uid(), ts: Date.now(), title, chars, kind, emoji });
  emit('souvenir', S.souvenirs[0]);
  save();
}
