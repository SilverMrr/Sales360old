// Mini-jeu : Memory express (paires d'emojis)
import { sfx } from '../audio.js';
import { haptic, sparkles, centerOf } from '../fx.js';
import { shuffle, html } from '../util.js';

const SETS = ['🍓', '🐱', '🌈', '🍩', '🦄', '🌻', '🐳', '🎈', '🍕', '🐸', '⭐', '🎸', '🦊', '🍦'];

export function create(root, api) {
  const grid = html('<div class="memory-grid"></div>');
  root.appendChild(grid);
  let first = null, lock = false, combo = 0, round = 0;

  // choisit le nombre de colonnes qui donne les plus grandes cartes (portrait ou paysage)
  const layout = (n) => {
    const W = root.clientWidth, H = root.clientHeight - 130;
    let best = { cw: 0, cols: 3 };
    for (const cols of [3, 4, 6, 8]) {
      if (n % cols) continue;
      const rows = n / cols;
      const cw = Math.min(120, (W - 40 - (cols - 1) * 10) / cols, ((H - 20) / rows - 10) / 1.2);
      if (cw > best.cw) best = { cw, cols };
    }
    grid.style.gridTemplateColumns = `repeat(${best.cols}, var(--cw))`;
    grid.style.setProperty('--cw', best.cw + 'px');
  };

  const deal = () => {
    round++;
    const pairs = round === 1 ? 6 : 8;
    const emojis = shuffle(SETS).slice(0, pairs);
    const cards = shuffle([...emojis, ...emojis]);
    layout(cards.length);
    grid.innerHTML = cards.map((e, i) => `<button class="mcard" data-e="${e}" data-i="${i}"><div class="in"><div class="f">?</div><div class="b emo">${e}</div></div></button>`).join('');
    grid.querySelectorAll('.mcard').forEach((c) => c.addEventListener('click', () => flip(c)));
  };

  const flip = (c) => {
    if (!api.started || lock || c.classList.contains('flip') || c.classList.contains('done')) return;
    c.classList.add('flip');
    sfx.soft();
    if (!first) { first = c; return; }
    const a = first; first = null;
    if (a.dataset.e === c.dataset.e) {
      a.classList.add('done'); c.classList.add('done');
      combo = Math.min(5, combo + 1);
      const p = centerOf(c);
      api.add(20 * combo, p.x, p.y - 30);
      api.combo(combo);
      sfx.good(); haptic();
      sparkles(p.x, p.y, 10);
      if (!grid.querySelector('.mcard:not(.done)')) {
        api.add(30, innerWidth / 2, innerHeight / 2);
        setTimeout(deal, 600);
      }
    } else {
      lock = true;
      combo = 0; api.combo(0);
      setTimeout(() => { a.classList.remove('flip'); c.classList.remove('flip'); lock = false; }, 650);
    }
  };

  deal();
  return { start() {}, update() {}, destroy() {} };
}
