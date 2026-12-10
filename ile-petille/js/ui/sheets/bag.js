// Sac : tout ce que tu possèdes
import { S } from '../../state.js';
import { ITEMS } from '../../content/items.js';
import { itemIcon } from '../../art/avatar.js';
import { coinSvg } from '../../art/scenes.js';
import { openSheet } from '../kit.js';
import { go } from '../nav.js';
import { sfx } from '../../audio.js';
import { html, esc } from '../../util.js';

const CATS = [['food', '🍓 Nourriture'], ['gift', '🎁 Cadeaux'], ['furniture', '🛋️ Meubles']];

export function openBag() {
  let cat = 'food';
  const body = html(`<div>
    <div style="display:flex;align-items:center;gap:10px;background:#fff;border-radius:20px;padding:10px 14px;margin-bottom:6px">
      <span style="width:36px;height:36px;display:inline-block">${coinSvg()}</span><b style="font-family:Fredoka;font-size:24px">${S.coins}</b><span style="color:var(--ink-soft);font-size:14px;flex:1">pièces</span>
      <button class="btn small gold" data-go="epicerie">🧺 Épicerie</button>
    </div>
    <div class="tabs" style="padding:8px 0"></div><div class="grid" style="padding:0"></div>
    <p style="color:var(--ink-soft);font-size:14px;text-align:center;margin-top:14px">Astuce : touche un habitant puis « Nourrir » ou « Offrir » pour utiliser tes objets.</p>
  </div>`);
  const sh = openSheet({ title: '🎒 Mon sac', body });
  body.querySelector('[data-go]').addEventListener('click', () => { sh.close(true); go('shop', { place: 'epicerie' }); });
  const draw = () => {
    const t = body.querySelector('.tabs');
    t.innerHTML = CATS.map(([k, l]) => `<button class="tab ${k === cat ? 'on' : ''}" data-c="${k}">${l}</button>`).join('');
    t.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { sfx.tap(); cat = b.dataset.c; draw(); }));
    const items = Object.entries(S.inv).filter(([k, v]) => v > 0 && ITEMS[k]?.kind === cat);
    const g = body.querySelector('.grid');
    g.innerHTML = items.length
      ? items.map(([k, v]) => `<div class="item">${itemIcon(k)}<span class="nm">${esc(ITEMS[k].name)}</span><span class="cnt">×${v}</span></div>`).join('')
      : `<div class="empty-note" style="grid-column:1/-1">Rien ici pour l'instant ✨</div>`;
  };
  draw();
  return sh;
}
