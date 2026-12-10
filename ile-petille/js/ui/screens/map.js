// Écran principal : la carte de l'île
import { S, on } from '../../state.js';
import { PLACES } from '../../content/places.js';
import { RESIDENTS } from '../../content/characters.js';
import { mapSvg, cloudSvg, boatSvg } from '../../art/map.js';
import { avatar } from '../../art/avatar.js';
import { wishIcon } from '../../game/chars.js';
import { pendingAt } from '../../game/sim.js';
import { charLike } from '../kit.js';
import { go } from '../nav.js';
import { sfx } from '../../audio.js';
import { haptic } from '../../fx.js';
import { html } from '../../util.js';

let svgCache = null;

export function render(root) {
  svgCache ||= mapSvg();
  root.innerHTML = `<div class="map-screen">
    <div class="map-boat" style="left:4%;bottom:12%">${boatSvg()}</div>
    <div class="gull emo" style="top:18%">🕊️</div>
    <div class="map-wrap">${svgCache}<div class="map-overlay" style="position:absolute;inset:0"></div></div>
    <div class="cloud-layer">
      <div class="cl" style="top:14%;width:28vw;max-width:220px;animation-duration:70s;animation-delay:-10s">${cloudSvg()}</div>
      <div class="cl" style="top:46%;width:20vw;max-width:160px;animation-duration:90s;animation-delay:-50s;opacity:.75">${cloudSvg()}</div>
      <div class="cl" style="top:74%;width:24vw;max-width:190px;animation-duration:110s;animation-delay:-80s;opacity:.8">${cloudSvg()}</div>
    </div>
  </div>`;
  const overlay = root.querySelector('.map-overlay');

  const draw = () => {
    let h = '';
    for (const p of Object.values(PLACES)) {
      const left = (p.x / 800) * 100, top = (p.y / 1100) * 100;
      h += `<button class="map-hot" data-place="${p.id}" style="left:${left}%;top:${top + 1.5}%"><span class="map-label" style="--pc:${p.color}"><span class="emo">${p.emoji}</span>${p.short}</span></button>`;
      const here = RESIDENTS.filter((r) => S.chars[r.id].loc === p.id);
      const evs = pendingAt(p.id);
      if (here.length) {
        const ppl = here.slice(0, 4).map((r) => `<div class="map-head">${avatar(charLike(r.id), { crop: 'head', expr: S.chars[r.id].wish ? 'happy' : 'neutral' })}</div>`).join('')
          + (here.length > 4 ? `<div class="map-head" style="display:grid;place-items:center;font-family:Fredoka;font-size:16px">+${here.length - 4}</div>` : '');
        const py = top - (p.id === 'residence' ? 9 : p.id === 'plage' ? 7.5 : 8.5);
        h += `<div class="map-people" style="left:${left + 1}%;top:${py}%">${ppl}</div>`;
      }
      const wishes = here.filter((r) => S.chars[r.id].wish).map((r) => `<div class="wish-pop emo">${wishIcon(S.chars[r.id].wish)}</div>`);
      const evPop = evs.length ? [`<div class="wish-pop ev emo">${evs[0].type === 'reconcile' ? '💢' : '💘'}</div>`] : [];
      const pops = [...evPop, ...wishes].slice(0, 3).join('');
      if (pops) h += `<div class="map-wishes" style="left:${left + 1}%;top:${top - (p.id === 'residence' ? 14 : 13)}%">${pops}</div>`;
    }
    overlay.innerHTML = h;
    overlay.querySelectorAll('.map-hot').forEach((b) => b.addEventListener('click', () => enter(b.dataset.place)));
  };
  root.querySelectorAll('.map-bld').forEach((g) => g.addEventListener('click', () => enter(g.dataset.place)));
  draw();
  const offs = [on('move', draw), on('wish', draw), on('char', draw), on('social', draw), on('tick', throttle(draw, 4000))];
  return () => offs.forEach((f) => f());
}

function enter(id) {
  sfx.tap();
  haptic();
  const p = PLACES[id];
  if (id === 'residence') go('residence', { place: 'residence' });
  else if (id === 'epicerie' || id === 'boutique') go('shop', { place: id });
  else go('place', { place: id });
  void p;
}

function throttle(fn, ms) {
  let t = 0;
  return () => { const n = Date.now(); if (n - t > ms) { t = n; fn(); } };
}
void html;
