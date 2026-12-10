// Chambre d'un habitant (ou la tienne) : déco + perso s'il est là
import { S, on, save } from '../../state.js';
import { byId } from '../../content/characters.js';
import { ITEMS, FURNITURE, WALLPAPERS, FLOORS } from '../../content/items.js';
import { roomHtml } from '../../art/scenes.js';
import { itemIcon } from '../../art/avatar.js';
import { npcHtml } from './place.js';
import { openChar } from '../sheets/char.js';
import { openWardrobe } from '../sheets/wardrobe.js';
import { openSheet, toast, miniSpeech } from '../kit.js';
import { stat } from '../../game/progress.js';
import { friendXp } from '../../game/chars.js';
import { sfx } from '../../audio.js';
import { haptic, burst, centerOf } from '../../fx.js';
import { html, esc, pick } from '../../util.js';

export function render(root, { id }) {
  const isMe = id === 'moi';
  root.innerHTML = `<div class="place-screen"><div class="room-host" style="position:absolute;inset:0"></div><div class="chars-layer"></div>
    <div class="place-actions"><button class="btn violet deco-btn"><span class="emo">🛋️</span> Décorer</button></div></div>`;
  const host = root.querySelector('.room-host');
  const layer = root.querySelector('.chars-layer');

  const drawRoom = () => {
    host.innerHTML = roomHtml(S.rooms[id]);
    host.querySelectorAll('.rslot').forEach((b) => b.addEventListener('click', () => { sfx.tap(); pickFurniture(b.dataset.slot); }));
  };
  const drawChar = () => {
    const home = isMe || S.chars[id].loc === 'residence';
    layer.innerHTML = home ? npcHtml(id, [50, 9, 1.1], { isPlayer: isMe }) : '';
    if (!home) {
      layer.innerHTML = `<div class="event-banner" style="border-color:#B79CFF;pointer-events:auto"><span class="txt">${esc(byId(id).name)} n'est pas chez ${byId(id).g === 'f' ? 'elle' : 'lui'} en ce moment. Tu peux quand même décorer !</span></div>`;
    }
    layer.querySelector('.npc-tap')?.addEventListener('click', () => { sfx.pop(); haptic(); isMe ? openWardrobe('moi') : openChar(id); });
  };
  drawRoom();
  drawChar();

  const pickFurniture = (slot) => {
    const isWall = slot.startsWith('wall');
    const owned = Object.keys(S.inv).filter((k) => ITEMS[k]?.kind === 'furniture' && (ITEMS[k].spot === 'wall') === isWall);
    const current = S.rooms[id].slots[slot];
    const body = html(`<div><p style="margin:0 0 10px;color:var(--ink-soft)">${isWall ? 'Objets muraux' : 'Meubles'} de ton sac. Achète-en plus à la Boutique Paillettes ✨</p><div class="grid" style="padding:0"></div></div>`);
    const grid = body.querySelector('.grid');
    grid.innerHTML = (current ? `<button class="item" data-k=""><span class="emo">🧹</span><span class="nm">Ranger</span></button>` : '')
      + owned.map((k) => `<button class="item" data-k="${k}">${itemIcon(k)}<span class="nm">${ITEMS[k].name}</span><span class="cnt">×${S.inv[k]}</span></button>`).join('');
    if (!owned.length && !current) grid.outerHTML = `<div class="empty-note">Pas encore de ${isWall ? 'déco murale' : 'meuble'} 😢<br>Va faire un tour à la boutique !</div>`;
    const sh = openSheet({ title: isWall ? '🖼️ Mur' : '🛋️ Meuble', body });
    body.querySelectorAll('.item').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k;
      const room = S.rooms[id];
      if (room.slots[slot]) S.inv[room.slots[slot]] = (S.inv[room.slots[slot]] || 0) + 1; // on range l'ancien
      if (k) { S.inv[k]--; if (!S.inv[k]) delete S.inv[k]; room.slots[slot] = k; } else delete room.slots[slot];
      sh.close(true);
      placed(k ? ITEMS[k].emoji : '🧹');
    }));
  };

  const placed = (emoji) => {
    drawRoom();
    sfx.good(); haptic();
    const c = centerOf(host);
    burst(c.x, c.y, emoji, 5);
    stat('decorated');
    if (!isMe && S.chars[id].loc === 'residence') {
      friendXp(id, 6);
      S.chars[id].fun = Math.min(100, S.chars[id].fun + 8);
      const el = layer.querySelector('.npc');
      miniSpeech(el, pick(['Trop joli ! 😍', 'J\'adore ma chambre !', 'C\'est tellement moi ✨']));
    }
    save();
  };

  root.querySelector('.deco-btn').addEventListener('click', () => { sfx.tap(); openDeco(); });

  const openDeco = () => {
    const body = html(`<div>
      <div class="section-title" style="margin-top:0">🎨 Papier peint</div><div class="grid wp" style="padding:0"></div>
      <div class="section-title">🪵 Sol</div><div class="grid fl" style="padding:0"></div>
      <div class="section-title">🛋️ Meubles</div><p style="margin:0;color:var(--ink-soft);font-size:15px">Touche les cases ＋ dans la pièce pour placer tes meubles.</p>
    </div>`);
    const room = S.rooms[id];
    const fill = (sel, list, key) => {
      const g = body.querySelector(sel);
      g.innerHTML = list.map((w) => {
        const owned = S.ownedDeco.includes(w.id);
        return `<button class="item ${room[key] === w.id ? 'sel' : ''}" data-id="${w.id}">${itemIcon(w.id)}<span class="nm">${w.name}</span>${owned ? '' : `<span class="pr" style="font-size:13px">🔒 Boutique</span>`}</button>`;
      }).join('');
      g.querySelectorAll('.item').forEach((b) => b.addEventListener('click', () => {
        if (!S.ownedDeco.includes(b.dataset.id)) { sfx.bad(); toast('Achète-le d\'abord à la Boutique Paillettes ✨', { icon: '🛍️' }); return; }
        room[key] = b.dataset.id;
        g.querySelectorAll('.item').forEach((x) => x.classList.toggle('sel', x === b));
        placed(key === 'wp' ? '🎨' : '✨');
      }));
    };
    fill('.wp', WALLPAPERS, 'wp');
    fill('.fl', FLOORS, 'fl');
    openSheet({ title: '🛋️ Décorer', body });
  };

  const offs = [on('move', ({ id: who }) => { if (who === id) drawChar(); }), on('char', (who) => { if (who === id) drawChar(); })];
  void FURNITURE;
  return () => offs.forEach((f) => f());
}
