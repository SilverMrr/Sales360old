// Mini-jeu : Pluie de fruits (attraper avec le panier)
import { sfx } from '../audio.js';
import { haptic, sparkles, shake } from '../fx.js';
import { pick, rand } from '../util.js';

const FRUITS = ['🍓', '🍉', '🍊', '🍌', '🍇', '🍒', '🍑', '🥝', '🍍'];

export function create(root, api) {
  const cv = document.createElement('canvas');
  root.prepend(cv);
  const cx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = root.clientWidth; H = root.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
  };
  resize();
  addEventListener('resize', resize);

  const basket = { x: W / 2, w: Math.min(150, W * 0.3), y: 0, tx: W / 2, squash: 0 };
  let items = [], spawnT = 0, elapsed = 0, combo = 0, pops = [];
  const clouds = [...Array(4)].map((_, i) => ({ x: rand(0, W), y: rand(H * 0.1, H * 0.5), s: rand(0.6, 1.2), v: rand(8, 20) * (i % 2 ? 1 : -1) }));

  const move = (e) => { const r = cv.getBoundingClientRect(); basket.tx = e.clientX - r.left; };
  cv.addEventListener('pointerdown', move);
  cv.addEventListener('pointermove', move);

  function spawn() {
    const r = Math.random();
    const kind = r < 0.14 + Math.min(0.12, elapsed / 200) ? 'bomb' : r < 0.2 ? 'star' : 'fruit';
    items.push({
      x: rand(30, W - 30), y: -40, vy: rand(170, 240) + elapsed * 9, rot: rand(-1, 1), vr: rand(-2, 2),
      kind, e: kind === 'bomb' ? '💣' : kind === 'star' ? '🌟' : pick(FRUITS), size: kind === 'star' ? 44 : 40,
    });
  }

  function drawBasket() {
    const { x, w } = basket;
    const y = H - Math.max(110, H * 0.14);
    basket.y = y;
    const h = w * 0.5 * (1 - basket.squash * 0.25);
    const ww = w * (1 + basket.squash * 0.15);
    cx.save();
    cx.translate(x, y);
    cx.fillStyle = 'rgba(61,44,94,.15)';
    cx.beginPath(); cx.ellipse(0, h + 10, ww * 0.5, 10, 0, 0, Math.PI * 2); cx.fill();
    const g = cx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#FFB38A'); g.addColorStop(1, '#E8875A');
    cx.fillStyle = g;
    cx.strokeStyle = '#B5603A'; cx.lineWidth = 4;
    cx.beginPath();
    cx.moveTo(-ww / 2, 0);
    cx.lineTo(ww / 2, 0);
    cx.quadraticCurveTo(ww / 2 - 6, h, ww / 2 - 22, h);
    cx.lineTo(-ww / 2 + 22, h);
    cx.quadraticCurveTo(-ww / 2 + 6, h, -ww / 2, 0);
    cx.closePath(); cx.fill(); cx.stroke();
    cx.strokeStyle = 'rgba(181,96,58,.5)'; cx.lineWidth = 3;
    for (let i = 1; i < 3; i++) { cx.beginPath(); cx.moveTo(-ww / 2 + 6 * i, h * i / 3); cx.lineTo(ww / 2 - 6 * i, h * i / 3); cx.stroke(); }
    cx.fillStyle = '#FF8FAB';
    cx.beginPath(); cx.roundRect ? cx.roundRect(-ww / 2 - 6, -8, ww + 12, 14, 7) : cx.rect(-ww / 2 - 6, -8, ww + 12, 14); cx.fill();
    cx.restore();
  }

  function cloud(x, y, s) {
    cx.fillStyle = 'rgba(255,255,255,.85)';
    cx.beginPath();
    cx.arc(x, y, 26 * s, 0, 7); cx.arc(x + 30 * s, y - 12 * s, 32 * s, 0, 7); cx.arc(x + 62 * s, y, 24 * s, 0, 7);
    cx.fill();
  }

  return {
    update(dt, started) {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      for (const c of clouds) { c.x += c.v * dt; if (c.x > W + 100) c.x = -120; if (c.x < -140) c.x = W + 80; cloud(c.x, c.y, c.s); }
      basket.x += (basket.tx - basket.x) * Math.min(1, dt * 18);
      basket.squash = Math.max(0, basket.squash - dt * 4);
      if (started) {
        elapsed += dt;
        spawnT -= dt;
        if (spawnT <= 0) { spawn(); spawnT = Math.max(0.28, 0.75 - elapsed * 0.015); }
      }
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      for (const it of items) {
        it.y += it.vy * dt;
        it.rot += it.vr * dt;
        cx.save(); cx.translate(it.x, it.y); cx.rotate(it.rot);
        cx.font = `${it.size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        if (it.kind === 'star') { cx.shadowColor = '#FFE066'; cx.shadowBlur = 20; }
        cx.fillText(it.e, 0, 0);
        cx.restore();
        // collision
        if (!it.dead && it.y > basket.y - 20 && it.y < basket.y + 30 && Math.abs(it.x - basket.x) < basket.w * 0.55) {
          it.dead = true;
          const r = cv.getBoundingClientRect();
          if (it.kind === 'bomb') {
            combo = 0; api.combo(0);
            api.add(-15, r.left + it.x, r.top + it.y);
            sfx.bad(); haptic('strong'); shake(root);
            pops.push({ x: it.x, y: it.y, t: 0, e: '💥' });
          } else {
            combo = Math.min(5, combo + 1);
            const pts = (it.kind === 'star' ? 30 : 10) * combo;
            api.add(pts, r.left + it.x, r.top + it.y - 20);
            api.combo(combo);
            it.kind === 'star' ? sfx.sparkle() : sfx.pop();
            haptic();
            if (it.kind === 'star') sparkles(r.left + it.x, r.top + it.y);
            basket.squash = 1;
          }
        }
        if (!it.dead && it.y > H + 40) { it.dead = true; if (it.kind !== 'bomb') { combo = 0; api.combo(0); } }
      }
      items = items.filter((i) => !i.dead);
      pops = pops.filter((p) => (p.t += dt) < 0.4);
      for (const p of pops) { cx.font = `${50 + p.t * 80}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`; cx.globalAlpha = 1 - p.t / 0.4; cx.fillText(p.e, p.x, p.y); cx.globalAlpha = 1; }
      drawBasket();
    },
    destroy() { removeEventListener('resize', resize); },
  };
}
