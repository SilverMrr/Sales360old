// Mini-jeu : Pop les bulles (attention à la couleur demandée !)
import { sfx } from '../audio.js';
import { haptic } from '../fx.js';
import { pick, rand, html } from '../util.js';

const COLORS = [
  { c: '#FF5C9A', n: 'ROSE' },
  { c: '#FFC93C', n: 'JAUNE' },
  { c: '#2FD3A0', n: 'VERTE' },
  { c: '#4FC3F7', n: 'BLEUE' },
  { c: '#A66CFF', n: 'VIOLETTE' },
];

export function create(root, api) {
  const cv = document.createElement('canvas');
  root.prepend(cv);
  const cx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const resize = () => { dpr = Math.min(2, devicePixelRatio || 1); W = root.clientWidth; H = root.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  resize();
  addEventListener('resize', resize);
  const tgEl = html('<div class="mg-target"><span>Éclate les bulles</span><i></i><b></b></div>');
  root.appendChild(tgEl);
  let target = pick(COLORS), switchT = 6, bubbles = [], spawnT = 0, combo = 0, parts = [], t = 0;
  const setTarget = () => {
    let n;
    do { n = pick(COLORS); } while (n === target);
    target = n;
    tgEl.querySelector('i').style.background = target.c;
    tgEl.querySelector('b').textContent = target.n + 'S';
    tgEl.querySelector('b').style.color = target.c;
    tgEl.classList.remove('flash'); void tgEl.offsetWidth; tgEl.classList.add('flash');
    sfx.notify();
  };
  setTarget();

  const spawn = () => {
    const r = rand(28, 46) * Math.min(1.3, Math.max(0.8, W / 500));
    const col = Math.random() < 0.38 ? target : pick(COLORS);
    bubbles.push({ x: rand(r, W - r), y: H + r, r, vy: rand(70, 130) + t * 3, wob: rand(0, 6), col });
  };

  cv.addEventListener('pointerdown', (e) => {
    if (!api.started) return;
    const rc = cv.getBoundingClientRect();
    const x = e.clientX - rc.left, y = e.clientY - rc.top;
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (Math.hypot(b.x - x, b.y - y) < b.r + 10) {
        bubbles.splice(i, 1);
        for (let k = 0; k < 10; k++) { const a = rand(0, 7); parts.push({ x: b.x, y: b.y, vx: Math.cos(a) * rand(60, 200), vy: Math.sin(a) * rand(60, 200), c: b.col.c, life: 0.5 }); }
        if (b.col === target) {
          combo = Math.min(6, combo + 1);
          api.add(10 * combo, e.clientX, e.clientY - 30);
          api.combo(combo);
          sfx.pop(); haptic();
        } else {
          combo = 0; api.combo(0);
          api.add(-5, e.clientX, e.clientY - 30);
          sfx.bad(); haptic('strong');
        }
        return;
      }
    }
  });

  return {
    update(dt, started) {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      if (started) {
        t += dt;
        switchT -= dt;
        if (switchT <= 0) { setTarget(); switchT = Math.max(3.5, 6 - t * 0.08); }
        spawnT -= dt;
        if (spawnT <= 0) { spawn(); spawnT = Math.max(0.22, 0.6 - t * 0.012); }
      }
      for (const b of bubbles) {
        b.y -= b.vy * dt;
        b.wob += dt * 2;
        const x = b.x + Math.sin(b.wob) * 8;
        const g = cx.createRadialGradient(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.1, x, b.y, b.r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.25, b.col.c + 'CC');
        g.addColorStop(1, b.col.c);
        cx.fillStyle = g;
        cx.beginPath(); cx.arc(x, b.y, b.r, 0, Math.PI * 2); cx.fill();
        cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 3; cx.stroke();
        cx.fillStyle = 'rgba(255,255,255,.75)';
        cx.beginPath(); cx.ellipse(x - b.r * 0.35, b.y - b.r * 0.45, b.r * 0.22, b.r * 0.12, -0.6, 0, Math.PI * 2); cx.fill();
      }
      bubbles = bubbles.filter((b) => b.y > -b.r - 20);
      for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; cx.globalAlpha = Math.max(0, p.life * 2); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, 5, 0, 7); cx.fill(); }
      cx.globalAlpha = 1;
      parts = parts.filter((p) => p.life > 0);
    },
    destroy() { removeEventListener('resize', resize); },
  };
}
