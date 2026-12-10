// Résidence : l'immeuble avec l'appartement de chaque habitant
import { S, on } from '../../state.js';
import { RESIDENTS, byId } from '../../content/characters.js';
import { ITEMS } from '../../content/items.js';
import { avatar } from '../../art/avatar.js';
import { wallpaperCss, floorCss } from '../../art/scenes.js';
import { exprOf, wishIcon } from '../../game/chars.js';
import { PLACES } from '../../content/places.js';
import { charLike } from '../kit.js';
import { go } from '../nav.js';
import { sfx } from '../../audio.js';
import { haptic } from '../../fx.js';
import { esc } from '../../util.js';

export function render(root) {
  root.innerHTML = `<div class="residence-screen">
    <div class="building"><div class="b-roof">🏠 Résidence Pastel</div><div class="b-body"></div></div>
  </div>`;
  const body = root.querySelector('.b-body');
  const draw = () => {
    const ids = ['moi', ...RESIDENTS.map((r) => r.id)];
    body.innerHTML = ids.map((id) => {
      const room = S.rooms[id];
      const home = id === 'moi' || S.chars[id].loc === 'residence';
      const name = id === 'moi' ? `${S.player.name} (toi)` : byId(id).name;
      const furn = Object.values(room.slots).slice(0, 2).map((f, i) => `<span class="furn-mini" style="${i ? 'right' : 'left'}:8%">${ITEMS[f]?.emoji || ''}</span>`).join('');
      const wish = id !== 'moi' && home && S.chars[id].wish ? `<div class="npc-bubble emo">${wishIcon(S.chars[id].wish)}</div>` : '';
      return `<button class="apt" data-id="${id}">
        <div class="apt-wall" style="${wallpaperCss(room.wp)}"></div>
        <div class="apt-floor" style="${floorCss(room.fl)}"></div>
        ${furn}
        ${home ? avatar(charLike(id), { crop: 'bust', expr: id === 'moi' ? 'happy' : exprOf(id) }) : `<div class="apt-away"><span>${PLACES[S.chars[id].loc].emoji} ${PLACES[S.chars[id].loc].at}</span></div>`}
        <div class="apt-name">${esc(name)}</div>${wish}<div class="apt-light"></div>
      </button>`;
    }).join('');
    body.querySelectorAll('.apt').forEach((b) => b.addEventListener('click', () => { sfx.tap(); haptic(); go('room', { id: b.dataset.id, place: 'residence' }); }));
  };
  draw();
  const offs = [on('move', draw), on('wish', draw), on('char', draw)];
  return () => offs.forEach((f) => f());
}
