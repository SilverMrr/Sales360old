// Boutiques : Épicerie Miam (nourriture, cadeaux) & Boutique Paillettes (mode, déco)
import { S, on, save } from '../../state.js';
import { SHOPKEEPERS } from '../../content/places.js';
import { FOODS, GIFTS, CLOTHES, FURNITURE, WALLPAPERS, FLOORS, ITEMS, SLOT_LABEL } from '../../content/items.js';
import { sceneHtml, coinSvg } from '../../art/scenes.js';
import { avatar, itemIcon } from '../../art/avatar.js';
import { spend, addItem, stat } from '../../game/progress.js';
import { toast } from '../kit.js';
import { sfx } from '../../audio.js';
import { haptic, flyTo, centerOf, shake, sparkles } from '../../fx.js';
import { html, esc, pick, shuffle, todayKey } from '../../util.js';

function dailyStock() {
  if (S.shop && S.shop.day === todayKey()) return S.shop;
  const deal = pick([...FOODS, ...GIFTS].filter((x) => x.lvl <= S.level)).id;
  const dealC = pick(CLOTHES.filter((x) => x.lvl <= S.level + 1 && !S.wardrobe.includes(x.id)) || CLOTHES)?.id || CLOTHES[0].id;
  S.shop = {
    day: todayKey(),
    clothes: shuffle(CLOTHES).slice(0, 18).map((c) => c.id),
    deal,
    dealC,
  };
  save();
  return S.shop;
}

const TABS = {
  epicerie: [['food', '🍓 Miam'], ['gift', '🎁 Cadeaux']],
  boutique: [['clothes', '👕 Mode'], ['furniture', '🛋️ Meubles'], ['walls', '🎨 Murs & sols']],
};

export function render(root, { place }) {
  const keeper = SHOPKEEPERS[place];
  const stock = dailyStock();
  let tab = TABS[place][0][0];
  root.innerHTML = `<div class="place-screen">${sceneHtml(place)}
    <div class="keeper" style="bottom:calc(var(--sab) + var(--dock-h) + 52%)">${avatar(keeper, { expr: 'happy', pose: 'wave' })}</div>
    <div class="keeper-say" style="left:calc(50% + min(14vmin, 90px));bottom:calc(var(--sab) + var(--dock-h) + 60%)">${esc(pick(keeper.hello))}</div>
    <div class="shop-panel"><div class="tabs"></div><div class="grid"></div></div></div>`;
  const tabsEl = root.querySelector('.tabs');
  const grid = root.querySelector('.grid');
  const say = root.querySelector('.keeper-say');
  const keeperEl = root.querySelector('.keeper');

  const list = () => {
    switch (tab) {
      case 'food': return FOODS;
      case 'gift': return GIFTS;
      case 'clothes': return stock.clothes.map((id) => ITEMS[id]).sort((a, b) => a.lvl - b.lvl);
      case 'furniture': return FURNITURE;
      case 'walls': return [...WALLPAPERS.filter((w) => w.price), ...FLOORS.filter((f) => f.price)];
      default: return [];
    }
  };
  const priceOf = (it) => (it.id === stock.deal || it.id === stock.dealC ? Math.round(it.price * 0.6) : it.price);
  const isOwned = (it) => (it.kind === 'clothes' && S.wardrobe.includes(it.id)) || ((it.kind === 'wallpaper' || it.kind === 'floor') && S.ownedDeco.includes(it.id));

  const draw = () => {
    tabsEl.innerHTML = TABS[place].map(([k, l]) => `<button class="tab ${k === tab ? 'on' : ''}" data-t="${k}">${l}</button>`).join('');
    tabsEl.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => { sfx.tap(); tab = t.dataset.t; draw(); }));
    const items = list();
    grid.innerHTML = items.map((it0) => {
      const it = ITEMS[it0.id];
      const owned = isOwned(it);
      const locked = !owned && (it.lvl || 1) > S.level;
      const deal = it.id === stock.deal || it.id === stock.dealC;
      const cnt = S.inv[it.id];
      return `<button class="item ${locked ? 'locked' : ''} ${owned ? 'owned' : ''} ${deal && !owned ? 'deal' : ''}" data-id="${it.id}" data-lvl="${it.lvl || 1}">
        ${deal && !owned ? '<span class="tag">-40% aujourd\'hui</span>' : ''}
        ${cnt ? `<span class="cnt">×${cnt}</span>` : ''}
        ${itemIcon(it.id)}<span class="nm">${esc(it.name)}</span>
        ${owned ? '<span class="pr">✓ À toi</span>' : `<span class="pr">${coinSvg()}${priceOf(it)}</span>`}
        ${it.kind === 'clothes' ? `<small style="font-size:11px;color:var(--ink-soft)">${SLOT_LABEL[it.slot]}</small>` : ''}
      </button>`;
    }).join('');
    grid.querySelectorAll('.item').forEach((b) => b.addEventListener('click', () => buy(b)));
  };

  const buy = (b) => {
    const it = ITEMS[b.dataset.id];
    if (isOwned(it)) { sfx.soft(); toast('Tu l\'as déjà ! Va dans <b>Style</b> pour l\'essayer 👗', { icon: '✅' }); return; }
    if ((it.lvl || 1) > S.level) { sfx.bad(); shake(b); toast(`Disponible au niveau ${it.lvl} ⭐`, { icon: '🔒' }); return; }
    const price = priceOf(it);
    if (!spend(price)) {
      sfx.bad(); shake(b); haptic();
      say.textContent = pick(['Oh… il te manque quelques pièces !', 'Les mini-jeux de l\'arcade rapportent des pièces 🎮', 'Exauce des envies pour gagner des pièces !']);
      return;
    }
    sfx.coin(); haptic();
    const pos = centerOf(b);
    sparkles(pos.x, pos.y, 10);
    if (it.kind === 'clothes') { S.wardrobe.push(it.id); }
    else if (it.kind === 'wallpaper' || it.kind === 'floor') { S.ownedDeco.push(it.id); }
    else addItem(it.id, 1);
    stat('bought');
    flyTo(pos.x, pos.y, '.dock-btn[data-d="bag"]', it.emoji || '🛍️', 1);
    say.textContent = pick(['Excellent choix !', 'Merci beaucoup !', 'Ça va faire des heureux ✨', 'Bonne idée, ça !']);
    keeperEl.classList.remove('bump'); void keeperEl.offsetWidth; keeperEl.classList.add('bump');
    save();
    draw();
  };

  draw();
  const off = on('hud', () => {});
  return () => off();
}
