// =============================================================
//  ÎLE PÉTILLE — démarrage du jeu
// =============================================================
import { S, load, save, on } from './state.js';
import { RESIDENTS, PLAYER, byId } from './content/characters.js';
import { initAudio, unlock, sfx } from './audio.js';
import { initFx, confetti, haptic, centerOf } from './fx.js';
import { avatar } from './art/avatar.js';
import { pipouSvg, coinSvg } from './art/scenes.js';
import { startSim } from './game/sim.js';
import { addCoins, journal } from './game/progress.js';
import { makeWish, friendLabel } from './game/chars.js';
import { registerScreen, go, nav } from './ui/nav.js';
import { initHud, goToChar } from './ui/hud.js';
import { openModal, toast, charLike } from './ui/kit.js';
import { openEvent } from './ui/sheets/events.js';
import { openQuests } from './ui/sheets/quests.js';
import * as mapScreen from './ui/screens/map.js';
import * as placeScreen from './ui/screens/place.js';
import * as residenceScreen from './ui/screens/residence.js';
import * as roomScreen from './ui/screens/room.js';
import * as shopScreen from './ui/screens/shop.js';
import { esc, pick, timeAgo } from './util.js';

registerScreen('map', mapScreen);
registerScreen('place', placeScreen);
registerScreen('residence', residenceScreen);
registerScreen('room', roomScreen);
registerScreen('shop', shopScreen);

load();
initAudio(S.settings);
initFx();
document.body.classList.toggle('calm', !!S.settings.calm);

// ---------- Écran titre ----------
const splashChars = document.getElementById('splash-chars');
splashChars.innerHTML = [RESIDENTS[0], RESIDENTS[1], { id: 'moi' }, RESIDENTS[4], RESIDENTS[6]]
  .map((r) => avatar(charLike(r.id), { expr: 'joy', pose: r.id === 'moi' ? 'cheer' : 'wave' })).join('');

document.getElementById('start-btn').addEventListener('click', () => {
  unlock();
  sfx.great();
  haptic();
  const sp = document.getElementById('splash');
  sp.classList.add('gone');
  setTimeout(() => sp.remove(), 700);
  boot();
}, { once: true });

function boot() {
  startSim();
  go('map');
  initHud();
  bindGlobalEvents();
  if (S.tutorial < 2) onboarding();
  else if (S.welcomeBack?.summary?.length) welcomeBack();
}

// ---------- Première partie ----------
function onboarding() {
  const m = openModal(`<div class="pipou-big">${pipouSvg()}</div>
    <h2>Bienvenue sur l'Île Pétille !</h2>
    <p>Moi c'est <b>Pipou</b>, le petit nuage gardien de l'île ☁️<br>Et toi, comment tu t'appelles ?</p>
    <input class="intro-name" maxlength="16" placeholder="Ton prénom" value="${S.player.name === PLAYER.name ? '' : esc(S.player.name)}">
    <div class="actions"><button class="btn primary big ok">C'est moi !</button></div>`, { dismiss: false });
  const input = m.el.querySelector('input');
  m.el.querySelector('.ok').addEventListener('click', () => {
    const v = input.value.trim();
    if (!v) { input.focus(); input.style.borderColor = '#FF5A6E'; sfx.bad(); return; }
    S.player.name = v.slice(0, 16);
    save();
    sfx.good();
    m.close();
    setTimeout(onboarding2, 300);
  });
}

function onboarding2() {
  const m = openModal(`<div class="rays"></div>
    <div style="height:200px;display:flex;justify-content:center;margin-top:-10px">${avatar(charLike('moi'), { expr: 'joy', pose: 'cheer' })}</div>
    <h2>Salut ${esc(S.player.name)} !</h2>
    <p>7 habitants vivent ici. Ils ont faim, s'ennuient, se font des copains… et parfois se disputent 👀</p>
    <div style="display:flex;flex-direction:column;gap:8px;text-align:left;background:#fff;border-radius:20px;padding:12px 14px;font-size:16px">
      <div>🌟 <b>Exauce leurs envies</b> = grosses récompenses</div>
      <div>⭐ <b>3 quêtes par jour</b> = un coffre surprise</div>
      <div>✨ <b>Touche les étincelles</b> = trésors cachés</div>
      <div>☁️ <b>Perdu ?</b> Touche-moi, je te dis quoi faire !</div>
    </div>
    <div class="reward-row"><span class="reward-chip">${coinSvg()} 150</span><span class="reward-chip">🎒 9 objets</span></div>
    <div class="actions"><button class="btn primary big ok">C'est parti ! 🚀</button></div>`, { dismiss: false });
  m.el.querySelector('.ok').addEventListener('click', (e) => {
    const p = centerOf(e.currentTarget);
    confetti(p.x, p.y, 90);
    sfx.levelup();
    haptic('strong');
    S.tutorial = 2;
    m.close();
    // un premier objectif clair tout de suite
    const first = RESIDENTS.find((r) => S.chars[r.id].loc !== 'residence') || RESIDENTS[0];
    if (!S.chars[first.id].wish) {
      S.chars[first.id].wish = { type: 'food', item: first.likes.foods[0], since: Date.now() };
      if (!S.inv[first.likes.foods[0]]) S.inv[first.likes.foods[0]] = 1;
    }
    journal(`${S.player.name} vient d'arriver sur l'île ! Tout le monde est très excité 🎉`, { icon: '🎉', type: 'news', important: true });
    save();
    setTimeout(() => {
      toast(`<b>${esc(first.name)}</b> a une envie ! Touche Pipou ☁️ en bas à droite`, { chars: [first.id], ms: 6000, onTap: () => goToChar(first.id) });
      import('./state.js').then(({ emit }) => emit('char', first.id));
    }, 900);
  });
}

function welcomeBack() {
  const { away, summary } = S.welcomeBack;
  S.welcomeBack = null;
  const h = Math.round(away / 3600);
  const m = openModal(`<div class="pipou-big">${pipouSvg('wink')}</div>
    <h2>Te revoilà, ${esc(S.player.name)} !</h2>
    <p>Pendant ton absence ${h >= 1 ? `(${h} h)` : ''}, il s'est passé des trucs :</p>
    <div style="display:flex;flex-direction:column;gap:8px;text-align:left">${summary.slice(0, 4).map((s) => `<div class="bio" style="font-size:15px">📰 ${esc(s)}</div>`).join('')}</div>
    <div class="actions"><button class="btn primary big ok">Voir l'île !</button></div>`);
  m.el.querySelector('.ok').addEventListener('click', () => { sfx.tap(); m.close(); });
  save();
}

// ---------- Réactions globales ----------
function bindGlobalEvents() {
  on('levelup', (lvl) => {
    setTimeout(() => {
      const m = openModal(`<div class="rays"></div><div class="big-icon">⭐</div><h2>Niveau ${lvl} !</h2>
        <p>L'île grandit ! De nouveaux objets sont disponibles dans les boutiques 🛍️</p>
        <div class="reward-row"><span class="reward-chip">${coinSvg()} +${40 + lvl * 10}</span></div>
        <div class="actions"><button class="btn gold big ok">Youpi !</button></div>`, { dismiss: false });
      sfx.levelup(); haptic('strong');
      confetti(innerWidth / 2, innerHeight / 2 - 100, 120);
      m.el.querySelector('.ok').addEventListener('click', (e) => { addCoins(40 + lvl * 10, centerOf(e.currentTarget)); m.close(); });
    }, 900);
  });
  on('friendup', ({ id, lvl }) => {
    const r = byId(id);
    setTimeout(() => {
      toast(`💗 ${esc(r.name)} et toi : <b>${friendLabel(id)}</b> (niv. ${lvl}) ! <b>+${lvl * 10}</b> 🪙`, { chars: [id], accent: '#FF5C9A' });
      addCoins(lvl * 10);
      sfx.heart();
    }, 1200);
  });
  on('questdone', ({ def }) => {
    toast(`Quête terminée : <b>${esc(def.text.replace('{n}', def.goal))}</b> ✅`, { icon: def.icon, accent: '#2FD3A0', onTap: () => openQuests() });
    sfx.good();
  });
  on('achievement', (a) => toast(`Trophée débloqué : <b>${esc(a.name)}</b> 🏆`, { icon: a.icon, accent: '#FFC93C', onTap: () => openQuests('trophees') }));
  on('bigevent', ({ kind, a, b }) => {
    const A = byId(a), B = byId(b);
    const ev = S.pending.find((p) => p.a === a && p.b === b);
    if (kind === 'argue') toast(`💢 <b>${esc(A.name)}</b> et <b>${esc(B.name)}</b> se sont disputés ! Touche pour aider`, { chars: [a, b], accent: '#FF5A6E', ms: 5500, onTap: () => ev && openEvent(ev) });
    if (kind === 'crush') toast(`💘 <b>${esc(A.name)}</b> a un faible pour <b>${esc(B.name)}</b>… Touche pour l'aider`, { chars: [a, b], accent: '#FF5C9A', ms: 5500, onTap: () => ev && openEvent(ev) });
    if (kind === 'bff') { toast(`💛 <b>${esc(A.name)}</b> et <b>${esc(B.name)}</b> sont meilleurs amis !`, { chars: [a, b], accent: '#FFC93C', ms: 5000 }); sfx.great(); }
  });
  let lastSocialToast = 0;
  on('social', ({ a, b, text }) => {
    if (Date.now() - lastSocialToast < 45000 || nav.name === 'minigame') return;
    lastSocialToast = Date.now();
    toast(esc(text), { chars: [a, b], accent: '#B79CFF', ms: 3800, onTap: () => goToChar(a) });
  });
  on('wish', (id) => {
    if (S.tutorial < 2) return;
    const r = byId(id);
    toast(`<b>${esc(r.name)}</b> a une nouvelle envie ! ✨`, { chars: [id], accent: '#FFD23F', ms: 3200, onTap: () => goToChar(id) });
  });
}

// ---------- Sauvegarde & app ----------
addEventListener('visibilitychange', () => { if (document.hidden && S) save(true); });
addEventListener('pagehide', () => S && save(true));
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
void makeWish; void pick; void timeAgo;
