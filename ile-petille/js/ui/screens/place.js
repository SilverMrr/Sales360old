// Écran d'un lieu : décor + habitants présents + trouvailles
import { S, on, save } from '../../state.js';
import { PLACES } from '../../content/places.js';
import { byId } from '../../content/characters.js';
import { ITEMS } from '../../content/items.js';
import { sceneHtml } from '../../art/scenes.js';
import { avatar } from '../../art/avatar.js';
import { charsAt, exprOf, wishIcon, lowestNeed, NEEDS, mood } from '../../game/chars.js';
import { pendingAt, sim } from '../../game/sim.js';
import { addCoins, addItem, stat } from '../../game/progress.js';
import { charLike, miniSpeech, toast } from '../kit.js';
import { openChar } from '../sheets/char.js';
import { openWardrobe } from '../sheets/wardrobe.js';
import { openEvent } from '../sheets/events.js';
import { startMinigame } from '../../minigames/runner.js';
import { sfx } from '../../audio.js';
import { haptic, sparkles, centerOf, burst } from '../../fx.js';
import { html, pick, esc } from '../../util.js';

// Emplacements au sol : [left %, bottom %, échelle]
const SLOTS = {
  default: [[20, 0, 1], [52, 1.5, 1], [82, 0, 1], [35, 13, .82], [67, 14, .82], [10, 12, .78], [90, 12, .78], [51, 19, .72]],
  arcade: [[18, 0, 1], [50, 1, 1], [82, 0, 1], [8, 9, .82], [92, 9, .82], [34, 6, .9], [66, 6, .9], [50, 9, .85]],
};

export function npcHtml(id, slot, { isPlayer = false, cls = '' } = {}) {
  const [x, y, s] = slot;
  const c = isPlayer ? null : S.chars[id];
  let bubble = '';
  if (!isPlayer) {
    const ev = S.pending.find((p) => (p.a === id || p.b === id) && p.ts <= Date.now());
    if (ev) bubble = `<div class="npc-bubble ev emo">${ev.type === 'reconcile' ? '💢' : '💘'}</div>`;
    else if (c.wish) bubble = `<div class="npc-bubble emo">${wishIcon(c.wish)}</div>`;
    else {
      const k = lowestNeed(id);
      if (c[k] < 30) bubble = `<div class="npc-bubble need emo" style="--bc:${NEEDS[k].color}">${NEEDS[k].icon}</div>`;
    }
  }
  const expr = isPlayer ? 'happy' : exprOf(id);
  const r = byId(id);
  return `<div class="npc ${isPlayer ? 'is-player' : ''} ${cls}" data-id="${id}" style="left:${x}%;bottom:calc(var(--floor0) + ${y}%);--w:min(${30 * s}vw, ${23 * s}vh, ${230 * s}px);z-index:${100 - y}">
    ${bubble}${avatar(charLike(id), { expr })}
    <div class="npc-name" style="--c:${isPlayer ? '#3D2C5E' : '#FFD23F'}">${esc(isPlayer ? S.player.name : r.name)}</div>
    <button class="npc-tap" aria-label="${esc(r.name)}"></button>
  </div>`;
}

export function render(root, { place }) {
  const P = PLACES[place];
  root.innerHTML = `<div class="place-screen">${sceneHtml(place)}<div class="chars-layer"></div><div class="finds-layer" style="position:absolute;inset:0;z-index:6;pointer-events:none"></div></div>`;
  const layer = root.querySelector('.chars-layer');
  const findsLayer = root.querySelector('.finds-layer');
  const slots = SLOTS[place] || SLOTS.default;
  let present = [];
  const slotOf = {};

  const assign = () => {
    const used = new Set(Object.values(slotOf));
    for (const id of present) {
      if (slotOf[id] === undefined) {
        const free = slots.findIndex((_, i) => i > 0 && !used.has(i));
        slotOf[id] = free === -1 ? 1 + Math.floor(Math.random() * (slots.length - 1)) : free;
        used.add(slotOf[id]);
      }
    }
  };

  const drawAll = () => {
    present = charsAt(place);
    for (const k of Object.keys(slotOf)) if (!present.includes(k) && k !== 'moi') delete slotOf[k];
    slotOf.moi = 0;
    assign();
    layer.innerHTML = npcHtml('moi', slots[0], { isPlayer: true }) + present.map((id) => npcHtml(id, slots[slotOf[id]])).join('');
    bind();
    drawBanner();
  };

  const bind = () => {
    layer.querySelectorAll('.npc').forEach((el) => {
      el.querySelector('.npc-tap').onclick = () => {
        sfx.pop(); haptic();
        el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
        const id = el.dataset.id;
        if (id === 'moi') openWardrobe('moi');
        else openChar(id);
      };
    });
  };

  const redrawOne = (id) => {
    const el = layer.querySelector(`.npc[data-id="${id}"]`);
    if (!el || slotOf[id] === undefined) return;
    const n = html(npcHtml(id, slots[slotOf[id]]));
    el.replaceWith(n);
    bind();
  };

  // Bannière d'événement
  const drawBanner = () => {
    root.querySelector('.event-banner')?.remove();
    const ev = pendingAt(place)[0];
    if (!ev) return;
    const A = byId(ev.a), B = byId(ev.b);
    const txt = ev.type === 'reconcile' ? `💢 ${A.name} et ${B.name} sont fâchés…` : `💘 ${A.name} veut se déclarer à ${B.name} !`;
    const b = html(`<div class="event-banner"><span class="txt">${esc(txt)}</span><button class="btn small primary">Aider</button></div>`);
    b.querySelector('.btn').onclick = () => { sfx.tap(); openEvent(ev); };
    root.querySelector('.place-screen').appendChild(b);
  };

  // Trouvailles
  const drawFinds = () => {
    const list = S.finds[place] || [];
    findsLayer.innerHTML = list.map((f) => `<button class="find" data-f="${f.id}" style="left:${f.x}%;bottom:calc(var(--floor0) + ${f.y}%);pointer-events:auto"><span class="emo">✨</span></button>`).join('');
    findsLayer.querySelectorAll('.find').forEach((b) => b.addEventListener('click', () => collect(b)));
  };
  const collect = (b) => {
    const list = S.finds[place] || [];
    const f = list.find((x) => x.id === b.dataset.f);
    if (!f) return;
    S.finds[place] = list.filter((x) => x !== f);
    const pos = centerOf(b);
    b.remove();
    sfx.sparkle(); haptic();
    sparkles(pos.x, pos.y);
    stat('finds');
    if (f.kind === 'coin') addCoins(f.v, pos);
    else if (f.kind.startsWith('item:')) {
      const id = f.kind.slice(5);
      addItem(id, 1);
      burst(pos.x, pos.y, ITEMS[id].emoji, 4);
      toast(`Trouvé : <b>${ITEMS[id].name}</b> ${ITEMS[id].emoji} !`, { icon: ITEMS[id].emoji });
    } else if (f.kind === 'shell') { addCoins(25, pos); toast('Un coquillage rare ! Il vaut <b>25 pièces</b> 🐚', { icon: '🐚' }); }
    else if (f.kind === 'flower') { addItem('bouquet'); toast('Tu as cueilli un joli <b>bouquet</b> 💐', { icon: '💐' }); }
    else if (f.kind === 'ticket') { addCoins(30, pos); toast('Ticket gagnant à l\'arcade ! <b>+30</b> 🎟️', { icon: '🎟️' }); }
    save();
  };

  // Bornes d'arcade
  if (place === 'arcade') {
    root.querySelectorAll('.cab').forEach((c) => {
      const best = S.scores[c.dataset.game];
      if (best) c.insertAdjacentHTML('beforeend', `<span class="best">Record : ${best}</span>`);
      c.addEventListener('click', () => { sfx.tap(); haptic(); startMinigame(c.dataset.game, null); });
    });
  }

  drawAll();
  drawFinds();

  // Vie de la scène
  const ambient = setInterval(() => {
    const els = [...layer.querySelectorAll('.npc:not(.is-player)')];
    if (!els.length || document.querySelector('.sheet, .dialog')) return;
    const el = pick(els);
    const id = el.dataset.id;
    const r = byId(id);
    const m = mood(id);
    const line = m === 'hungry' ? '🍔 J\'ai faim…' : m === 'bored' ? '🥱 Je m\'ennuie' : m === 'lonely' ? '🥺 Un câlin ?' : m === 'upset' ? '😤 Grrr…' : S.chars[id].wish ? `${wishIcon(S.chars[id].wish)} J'ai une envie !` : pick([r.catchphrase, '🎵 La la la…', '✨', '😄', `Coucou ${S.player.name} !`]);
    miniSpeech(el, line);
    el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
  }, 7000);

  const offs = [
    on('move', ({ id, from, to }) => {
      if (to === place && !layer.querySelector(`.npc[data-id="${id}"]`)) {
        present = charsAt(place);
        assign();
        const el = html(npcHtml(id, slots[slotOf[id]], { cls: 'enter' }));
        layer.appendChild(el);
        bind();
        miniSpeech(el, `Coucou ! ${byId(id).catchphrase}`);
      } else if (from === place) {
        const el = layer.querySelector(`.npc[data-id="${id}"]`);
        if (el) { el.classList.add('leave'); setTimeout(() => el.remove(), 900); }
        delete slotOf[id];
      }
    }),
    on('char', (id) => redrawOne(id)),
    on('wish', (id) => redrawOne(id)),
    on('social', ({ a, b, place: p, icon }) => {
      if (p !== place) return;
      drawBanner();
      [a, b].forEach((id, i) => {
        const el = layer.querySelector(`.npc[data-id="${id}"]`);
        if (el) setTimeout(() => { miniSpeech(el, `${icon} ${i ? '😄' : '…!'}`); el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }, i * 500);
      });
    }),
    on('finds', (p) => { if (p === place) drawFinds(); }),
  ];
  return () => { clearInterval(ambient); offs.forEach((f) => f()); sim.currentPlace = null; };
}
