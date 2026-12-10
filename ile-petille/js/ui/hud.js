// =============================================================
//  HUD (niveau, pièces), dock du bas, et Pipou l'assistant
// =============================================================
import { S, on } from '../state.js';
import { html, esc } from '../util.js';
import { xpNeeded, questsReady, unreadNews, questDef } from '../game/progress.js';
import { coinSvg, pipouSvg } from '../art/scenes.js';
import { sfx } from '../audio.js';
import { haptic } from '../fx.js';
import { nav, go, back } from './nav.js';
import { PLACES } from '../content/places.js';
import { RESIDENTS, byId } from '../content/characters.js';
import { wishText, lowestNeed, NEEDS } from '../game/chars.js';
import { activePending } from '../game/sim.js';
import { TIPS } from '../content/texts.js';
import { pick } from '../util.js';
import { openChar } from './sheets/char.js';
import { openBag } from './sheets/bag.js';
import { openWardrobe } from './sheets/wardrobe.js';
import { openQuests } from './sheets/quests.js';
import { openGazette } from './sheets/gazette.js';
import { openSettings } from './sheets/settings.js';
import { openEvent } from './sheets/events.js';

const TITLES = { map: null, place: (p) => `${PLACES[p.place].emoji} ${PLACES[p.place].short}`, residence: () => '🏠 Résidence', room: (p) => (p.id === 'moi' ? '🏠 Chez toi' : `🏠 ${byId(p.id).name}`), shop: (p) => `${PLACES[p.place].emoji} ${PLACES[p.place].short}` };

export function initHud() {
  const hud = document.getElementById('hud');
  const dock = document.getElementById('dock');
  hud.hidden = false;
  dock.hidden = false;
  document.getElementById('helper').hidden = false;
  renderDock();
  renderHud();
  on('hud', updateStats);
  on('nav', () => { renderHud(); renderDock(); refreshHelper(true); });
  on('quests', renderDock);
  on('journal', renderDock);
  on('wish', () => refreshHelper(true));
  on('char', () => refreshHelper(false));
  setInterval(() => refreshHelper(false), 15000);
  refreshHelper(true);
}

function renderHud() {
  const hud = document.getElementById('hud');
  const t = TITLES[nav.name];
  const title = typeof t === 'function' ? t(nav.params) : t;
  hud.innerHTML = `
    ${nav.name !== 'map' ? `<button class="round-btn hud-back" aria-label="Retour"><svg viewBox="0 0 24 24"><path d="M15 5 L8 12 L15 19" stroke="#3D2C5E" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : ''}
    ${title ? `<div class="hud-title">${esc(title)}</div>` : ''}
    <div class="hud-spacer"></div>
    <button class="hud-level" id="hud-level" style="--p:0"><div class="lv"><small>NIV.</small><span>1</span></div></button>
    <button class="hud-coins" id="hud-coins">${coinSvg()}<span>0</span></button>
    <button class="round-btn" id="hud-set" aria-label="Réglages" style="width:46px;height:46px;font-size:20px">⚙️</button>`;
  hud.querySelector('.hud-back')?.addEventListener('click', () => { sfx.tap(); haptic(); back(); });
  hud.querySelector('#hud-set').addEventListener('click', () => { sfx.tap(); openSettings(); });
  hud.querySelector('#hud-level').addEventListener('click', () => { sfx.tap(); openQuests('trophees'); });
  hud.querySelector('#hud-coins').addEventListener('click', () => { sfx.tap(); openBag(); });
  updateStats();
}

function updateStats() {
  const lv = document.getElementById('hud-level');
  if (!lv) return;
  lv.style.setProperty('--p', Math.round((S.xp / xpNeeded(S.level)) * 100));
  lv.querySelector('span').textContent = S.level;
  document.querySelector('#hud-coins span').textContent = S.coins;
}

function renderDock() {
  const dock = document.getElementById('dock');
  const q = questsReady();
  const n = unreadNews();
  const items = [
    ['map', '🗺️', 'Carte', '#BDEBFF'],
    ['bag', '🎒', 'Sac', '#FFE2B8'],
    ['style', '👗', 'Style', '#FFD6EC'],
    ['quests', '⭐', 'Quêtes', '#FFF1A8', q],
    ['news', '📰', 'Gazette', '#E3DAFF', n],
  ];
  dock.innerHTML = items.map(([id, ic, lb, bg, badge]) => `<button class="dock-btn ${(id === 'map' && nav.name === 'map') ? 'on' : ''}" data-d="${id}" style="--bg:${bg}"><span class="ic emo">${ic}</span>${lb}${badge ? `<span class="badge">${badge > 9 ? '9+' : badge}</span>` : ''}</button>`).join('');
  dock.querySelectorAll('.dock-btn').forEach((b) => b.addEventListener('click', () => {
    sfx.tap(); haptic();
    const d = b.dataset.d;
    if (d === 'map') go('map');
    if (d === 'bag') openBag();
    if (d === 'style') openWardrobe();
    if (d === 'quests') openQuests();
    if (d === 'news') openGazette();
  }));
}

// ---------- Pipou : "Que faire maintenant ?" ----------
let lastKey = '', bubbleTimer = null, hiddenUntil = 0;

export function suggestion() {
  const ev = activePending()[0];
  if (ev) {
    const A = byId(ev.a), B = byId(ev.b);
    const text = ev.type === 'reconcile' ? `Oh non ! ${A.name} et ${B.name} sont fâchés. Tu peux les aider ?` : `Psst… ${A.name} est amoureux${A.g === 'f' ? 'se' : ''} de ${B.name} ! Viens voir 💘`;
    return { key: 'ev' + ev.id, text, btn: 'J\'y vais !', run: () => openEvent(ev) };
  }
  const q = S.quests?.list.find((x) => x.done && !x.claimed);
  if (q) return { key: 'q' + q.id, text: 'Une quête est terminée ! Viens chercher ta récompense 🎁', btn: 'Voir', run: () => openQuests() };
  const wisher = RESIDENTS.find((r) => S.chars[r.id].wish);
  if (wisher) {
    return { key: 'w' + wisher.id + S.chars[wisher.id].wish.since, text: `${wisher.name} : « ${wishText(wisher.id)} »`, btn: `Voir ${wisher.name}`, run: () => goToChar(wisher.id) };
  }
  const low = RESIDENTS.map((r) => [r, lowestNeed(r.id)]).filter(([r, k]) => S.chars[r.id][k] < 30).sort((a, b) => S.chars[a[0].id][a[1]] - S.chars[b[0].id][b[1]])[0];
  if (low) {
    const [r, k] = low;
    const what = { hunger: 'a faim', fun: 's\'ennuie', social: 'a besoin d\'un câlin' }[k];
    return { key: 'n' + r.id + k, text: `${r.name} ${what} ${NEEDS[k].icon}`, btn: `Aller voir`, run: () => goToChar(r.id) };
  }
  const todo = S.quests?.list.find((x) => !x.done);
  if (todo) {
    const d = questDef(todo.id);
    return { key: 'qt' + todo.id, text: `Quête du jour : ${d.text.replace('{n}', d.goal)} (${todo.prog}/${d.goal})`, btn: 'Mes quêtes', run: () => openQuests() };
  }
  return { key: 'tip', text: pick(TIPS), btn: null };
}

export function goToChar(id) {
  const loc = S.chars[id].loc;
  if (loc === 'residence') go('room', { id, place: 'residence' });
  else go('place', { place: loc });
  setTimeout(() => openChar(id), 450);
}

function refreshHelper(auto) {
  const h = document.getElementById('helper');
  if (!h) return;
  if (!h.querySelector('.pipou-btn')) {
    h.innerHTML = `<button class="pipou-btn" aria-label="Pipou, ton assistant">${pipouSvg()}</button>`;
    h.querySelector('.pipou-btn').addEventListener('click', () => { sfx.pop(); haptic(); showBubble(suggestion(), true); });
  }
  if (S.tutorial < 2) return;
  const s = suggestion();
  // pas d'apparition spontanée dans les boutiques / l'appartement : la bulle masquerait les objets
  const busy = nav.name === 'shop' || nav.name === 'room' || document.querySelector('.sheet, .modal');
  if (busy && nav.name !== 'map' && nav.name !== 'place' && nav.name !== 'residence') document.querySelector('#helper .helper-bubble')?.remove();
  if (auto && !busy && s.key !== lastKey && s.key !== 'tip' && Date.now() > hiddenUntil) showBubble(s, false);
}

function showBubble(s, manual) {
  const h = document.getElementById('helper');
  h.querySelector('.helper-bubble')?.remove();
  lastKey = s.key;
  const b = html(`<div class="helper-bubble"><div class="row"><span>${esc(s.text)}</span><button class="x" aria-label="Fermer">✕</button></div>${s.btn ? `<button class="btn green small">${esc(s.btn)} →</button>` : ''}</div>`);
  h.prepend(b);
  b.querySelector('.x').addEventListener('click', (e) => { e.stopPropagation(); b.remove(); hiddenUntil = Date.now() + 20000; });
  b.querySelector('.btn')?.addEventListener('click', () => { sfx.tap(); haptic(); b.remove(); s.run(); });
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => b.remove(), manual ? 10000 : 6500);
}
