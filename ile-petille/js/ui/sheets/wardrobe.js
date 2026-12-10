// Garde-robe : changer les habits et accessoires de n'importe qui
import { S, save } from '../../state.js';
import { RESIDENTS, byId } from '../../content/characters.js';
import { ITEMS, SLOT_LABEL } from '../../content/items.js';
import { avatar, itemIcon } from '../../art/avatar.js';
import { dress } from '../../game/chars.js';
import { openSheet, charLike, toast } from '../kit.js';
import { go } from '../nav.js';
import { sfx } from '../../audio.js';
import { haptic, sparkles, centerOf } from '../../fx.js';
import { html, esc } from '../../util.js';

const SLOTS = [['top', '👕'], ['hat', '🎩'], ['glasses', '👓'], ['neck', '🧣']];

export function openWardrobe(who = 'moi') {
  let slot = 'top';
  const body = html(`<div class="wardrobe">
    <div class="who-pick"></div>
    <div class="ward-stage"><span class="spark" style="left:14%;top:18%">✨</span><span class="spark" style="right:16%;top:30%;animation-delay:-1s">✨</span><div class="stage-av" style="height:100%;display:flex;align-items:flex-end"></div></div>
    <div class="tabs" style="padding:0 0 6px"></div>
    <div class="grid" style="padding:4px 0 0"></div>
  </div>`);
  const sh = openSheet({ title: '👗 Style', body });

  const outfitOf = () => (who === 'moi' ? S.player.outfit : S.chars[who].outfit);

  const drawWho = () => {
    const ids = ['moi', ...RESIDENTS.map((r) => r.id)];
    const wp = body.querySelector('.who-pick');
    wp.innerHTML = ids.map((id) => `<button class="${id === who ? 'on' : ''}" data-id="${id}"><div class="face">${avatar(charLike(id), { crop: 'head', expr: 'happy' })}</div>${esc(id === 'moi' ? 'Toi' : byId(id).name)}</button>`).join('');
    wp.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { sfx.tap(); who = b.dataset.id; drawAll(); }));
  };
  const drawStage = (expr = 'happy', pose = 'down') => {
    body.querySelector('.stage-av').innerHTML = avatar(charLike(who), { expr, pose });
  };
  const drawTabs = () => {
    const t = body.querySelector('.tabs');
    t.innerHTML = SLOTS.map(([k, e]) => `<button class="tab ${k === slot ? 'on' : ''}" data-s="${k}">${e} ${SLOT_LABEL[k]}</button>`).join('');
    t.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { sfx.tap(); slot = b.dataset.s; drawTabs(); drawGrid(); }));
  };
  const drawGrid = () => {
    const owned = S.wardrobe.filter((id) => ITEMS[id]?.slot === slot);
    const cur = outfitOf()[slot];
    const g = body.querySelector('.grid');
    g.innerHTML = (slot !== 'top' ? `<button class="item ${!cur ? 'sel' : ''}" data-id=""><span class="emo">🚫</span><span class="nm">Rien</span></button>` : '')
      + owned.map((id) => `<button class="item ${cur === id ? 'sel' : ''}" data-id="${id}">${itemIcon(id)}<span class="nm">${esc(ITEMS[id].name)}</span></button>`).join('')
      + `<button class="item shop-link"><span class="emo">🛍️</span><span class="nm">Plus de choix à la boutique</span></button>`;
    g.querySelectorAll('.item').forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('shop-link')) { go('shop', { place: 'boutique' }); return; }
      const id = b.dataset.id || null;
      const line = dress(who, slot, id);
      sfx.pop(); haptic();
      const pos = centerOf(body.querySelector('.ward-stage'));
      sparkles(pos.x, pos.y - 40, 16);
      drawStage('joy', 'cheer');
      setTimeout(() => drawStage('happy'), 900);
      drawGrid();
      drawWho();
      if (line) toast(`<b>${esc(byId(who).name)}</b> : « ${esc(line)} »`, { chars: [who], accent: '#FF8FC4' });
      save();
    }));
  };
  const drawAll = () => { drawWho(); drawStage(); drawTabs(); drawGrid(); };
  drawAll();
  return sh;
}
