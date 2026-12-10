// =============================================================
//  Lanceur de mini-jeux : intro, compte à rebours, score, résultats
// =============================================================
import { S, save } from '../state.js';
import { byId } from '../content/characters.js';
import { avatar } from '../art/avatar.js';
import { coinSvg } from '../art/scenes.js';
import { sim } from '../game/sim.js';
import { addCoins, addXp, stat } from '../game/progress.js';
import { playedWith } from '../game/chars.js';
import { closeAll, openModal, charLike } from '../ui/kit.js';
import { sfx, setMusicMode } from '../audio.js';
import { haptic, confetti, floatText, centerOf } from '../fx.js';
import { html, esc, pick } from '../util.js';
import { PLAY_REACT } from '../content/texts.js';
import * as catchGame from './catch.js';
import * as bubbles from './bubbles.js';
import * as memory from './memory.js';

export const GAMES = {
  catch: { mod: catchGame, name: 'Pluie de fruits', icon: '🍓', how: 'Glisse ton doigt pour attraper les fruits. Évite les bombes 💣 !', stars: [150, 320, 520], bg: 'linear-gradient(180deg,#9FE3FF,#FFE3F0)' },
  bubbles: { mod: bubbles, name: 'Pop les bulles', icon: '🫧', how: 'Éclate seulement les bulles de la couleur demandée. Elle change souvent !', stars: [120, 260, 420], bg: 'linear-gradient(180deg,#6FD0EC,#B79CFF)' },
  memory: { mod: memory, name: 'Memory express', icon: '🃏', how: 'Retrouve les paires le plus vite possible !', stars: [80, 170, 280], bg: 'linear-gradient(180deg,#FFE3A8,#FF9EC4)' },
};

export function startMinigame(id, partner) {
  const G = GAMES[id];
  closeAll();
  const m = openModal(`<div class="big-icon emo">${G.icon}</div><h2>${G.name}</h2><p>${G.how}</p>
    ${partner ? `<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin:-4px 0 6px"><div style="width:64px;height:64px;border-radius:22px;overflow:hidden;background:#fff">${avatar(charLike(partner), { crop: 'head', expr: 'joy' })}</div><b>${esc(byId(partner).name)} joue avec toi !</b></div>` : ''}
    ${S.scores[id] ? `<p style="margin:0">🏆 Ton record : <b>${S.scores[id]}</b></p>` : ''}
    <div class="actions"><button class="btn primary big go">C'est parti !</button></div>`);
  m.el.querySelector('.go').addEventListener('click', () => { sfx.go(); haptic(); m.close(); run(id, partner); });
}

function run(id, partner) {
  const G = GAMES[id];
  sim.paused = true;
  setMusicMode('game');
  const root = html(`<div class="mg" style="background:${G.bg}">
    <div class="mg-hud"><button class="round-btn quit" aria-label="Quitter" style="width:46px;height:46px;font-size:20px">✕</button><div class="mg-score">0</div><div class="mg-time"><i></i></div><div class="mg-combo"></div></div>
    <div class="mg-center"></div>
  </div>`);
  document.getElementById('layer').appendChild(root);
  const scoreEl = root.querySelector('.mg-score');
  const timeEl = root.querySelector('.mg-time i');
  const comboEl = root.querySelector('.mg-combo');
  const center = root.querySelector('.mg-center');
  let score = 0, ended = false, game = null;
  const DURATION = id === 'memory' ? 45 : 30;
  let tLeft = DURATION, last = 0, raf = null, started = false;

  const api = {
    root,
    add(n, x, y) {
      score = Math.max(0, score + n);
      scoreEl.textContent = score;
      scoreEl.classList.remove('bump'); void scoreEl.offsetWidth; scoreEl.classList.add('bump');
      if (x !== undefined) floatText(x, y, (n > 0 ? '+' : '') + n, n > 0 ? '#2FB37E' : '#FF5A6E');
    },
    combo(c) { comboEl.textContent = c > 1 ? `Combo ×${c} 🔥` : ''; },
    end: () => finish(),
    get timeLeft() { return tLeft; },
    get started() { return started; },
  };

  const loop = (t) => {
    if (ended) return;
    if (!last) last = t;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (started) {
      tLeft -= dt;
      timeEl.style.transform = `scaleX(${Math.max(0, tLeft / DURATION)})`;
      if (tLeft <= 5 && Math.floor(tLeft + dt) !== Math.floor(tLeft)) sfx.tick();
      if (tLeft <= 0) { finish(); return; }
    }
    game.update?.(dt, started);
    raf = requestAnimationFrame(loop);
  };

  game = G.mod.create(root, api);
  raf = requestAnimationFrame(loop);

  // compte à rebours
  let n = 3;
  const count = () => {
    center.innerHTML = `<div class="mg-count">${n || 'GO !'}</div>`;
    n ? sfx.tick() : sfx.go();
    if (n === 0) { started = true; game.start?.(); setTimeout(() => { center.innerHTML = ''; }, 700); return; }
    n--;
    setTimeout(count, 750);
  };
  count();

  root.querySelector('.quit').addEventListener('click', () => { sfx.tap(); cleanup(); });

  function cleanup() {
    ended = true;
    cancelAnimationFrame(raf);
    game.destroy?.();
    root.remove();
    sim.paused = false;
    setMusicMode('island');
  }

  function finish() {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(raf);
    game.stop?.();
    const best = S.scores[id] || 0;
    const record = score > best;
    if (record) S.scores[id] = score;
    const stars = G.stars.filter((s) => score >= s).length;
    const coins = 8 + Math.round(score / 9) + stars * 5;
    const xp = 10 + stars * 8;
    stat('games');
    if (id === 'catch' && score >= 300) stat('catch300');
    save();
    const line = partner ? pick(PLAY_REACT) : '';
    const m = openModal(`${stars >= 2 ? '<div class="rays"></div>' : ''}
      <h2>${stars === 3 ? 'INCROYABLE !' : stars === 2 ? 'Super partie !' : stars === 1 ? 'Bien joué !' : 'Pas mal !'}</h2>
      <div class="stars-row">${[1, 2, 3].map((i) => `<span class="${i <= stars ? '' : 'off'}" style="animation-delay:${i * 0.18}s">⭐</span>`).join('')}</div>
      <div style="font-family:Fredoka;font-size:44px">${score}</div>
      ${record ? '<div class="pill" style="background:#FFF1A8;margin:4px 0">🏆 Nouveau record !</div>' : `<p style="margin:2px 0">Record : ${best}</p>`}
      <div class="reward-row"><span class="reward-chip">${coinSvg()} +${coins}</span><span class="reward-chip" style="animation-delay:.15s">⭐ +${xp}</span></div>
      ${partner ? `<div style="display:flex;align-items:center;gap:10px;background:#fff;border-radius:20px;padding:8px;text-align:left"><div style="width:54px;height:54px;border-radius:18px;overflow:hidden;flex:0 0 auto">${avatar(charLike(partner), { crop: 'head', expr: 'joy' })}</div><span>${esc(byId(partner).name)} : « ${esc(line)} »</span></div>` : ''}
      <div class="actions row"><button class="btn blue again">🔁 Rejouer</button><button class="btn primary done">Terminer</button></div>`, { dismiss: false });
    if (stars) { sfx.great(); setTimeout(() => confetti(innerWidth / 2, innerHeight / 2 - 120, 40 + stars * 30), 300); } else sfx.good();
    haptic(stars >= 2 ? 'strong' : 'light');
    const collect = (btn) => {
      const pos = centerOf(btn);
      cleanup();
      addCoins(coins, pos);
      addXp(xp, pos);
      if (partner) playedWith(partner, stars, pos);
      m.close();
    };
    m.el.querySelector('.again').addEventListener('click', (e) => { collect(e.currentTarget); setTimeout(() => startMinigame(id, partner), 400); });
    m.el.querySelector('.done').addEventListener('click', (e) => collect(e.currentTarget));
  }
}
