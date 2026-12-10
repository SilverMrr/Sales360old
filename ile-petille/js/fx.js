// =============================================================
//  Effets visuels : confettis, cœurs, pièces qui volent, haptique
// =============================================================
import { S } from './state.js';
import { rand, pick } from './util.js';

let canvas, cx, parts = [], raf = null, dpr = 1;

export function initFx() {
  canvas = document.getElementById('fx');
  cx = canvas.getContext('2d');
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  };
  resize();
  addEventListener('resize', resize);
}

const calm = () => S?.settings?.calm;

function loop() {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.life > 0);
  for (const p of parts) {
    p.life -= 1;
    p.vy += p.g;
    p.vx *= p.drag;
    p.vy *= p.drag;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    const a = Math.min(1, p.life / 25);
    cx.save();
    cx.globalAlpha = a;
    cx.translate(p.x, p.y);
    cx.rotate(p.rot);
    if (p.kind === 'rect') {
      cx.fillStyle = p.color;
      cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    } else if (p.kind === 'circle') {
      cx.fillStyle = p.color;
      cx.beginPath();
      cx.arc(0, 0, p.s / 2, 0, Math.PI * 2);
      cx.fill();
    } else if (p.kind === 'star') {
      cx.fillStyle = p.color;
      star(cx, p.s / 2);
    } else {
      cx.font = `${p.s}px system-ui, "Apple Color Emoji"`;
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText(p.kind, 0, 0);
    }
    cx.restore();
  }
  if (parts.length) raf = requestAnimationFrame(loop);
  else { raf = null; cx.clearRect(0, 0, innerWidth, innerHeight); }
}

function star(c, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
  c.fill();
}

function add(p) {
  parts.push({ g: 0.25, drag: 0.985, vr: 0, rot: 0, life: 90, ...p });
  if (!raf) raf = requestAnimationFrame(loop);
}

const COLORS = ['#FF6B9A', '#FFD23F', '#5BC8E8', '#7FD68B', '#B79CFF', '#FF9F43', '#FFFFFF'];

export function confetti(x = innerWidth / 2, y = innerHeight / 2, n = 70) {
  if (calm()) n = Math.round(n / 4);
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(4, 13);
    add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 5, s: rand(7, 13), color: pick(COLORS), kind: pick(['rect', 'rect', 'circle', 'star']), vr: rand(-0.3, 0.3), life: rand(60, 110), drag: 0.97 });
  }
}

export function burst(x, y, emoji = '💖', n = 8) {
  if (calm()) n = Math.min(n, 3);
  for (let i = 0; i < n; i++) {
    const a = rand(-Math.PI, 0), sp = rand(2, 6);
    add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, s: rand(18, 30), kind: emoji, g: -0.04, drag: 0.97, life: rand(50, 80), vr: rand(-0.05, 0.05) });
  }
}

export function sparkles(x, y, n = 14) {
  if (calm()) n = 4;
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(1.5, 5);
    add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: rand(6, 14), color: pick(['#FFE066', '#FFFFFF', '#FFC83D']), kind: 'star', g: 0.02, drag: 0.94, life: rand(30, 55), vr: rand(-0.2, 0.2) });
  }
}

// Pièces/étoiles qui volent vers un compteur du HUD
export function flyTo(fromX, fromY, targetSel, emoji = '🪙', n = 6, onArrive) {
  const target = document.querySelector(targetSel);
  if (!target) { onArrive?.(); return; }
  const r = target.getBoundingClientRect();
  const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
  const count = calm() ? Math.min(2, n) : n;
  let arrived = 0;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'flyer';
    el.textContent = emoji;
    el.style.left = fromX + 'px';
    el.style.top = fromY + 'px';
    document.body.appendChild(el);
    const dx = rand(-60, 60), dy = rand(-70, -20);
    const anim = el.animate([
      { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.15)`, opacity: 1, offset: 0.3 },
      { transform: `translate(calc(-50% + ${tx - fromX}px), calc(-50% + ${ty - fromY}px)) scale(.6)`, opacity: 0.9 },
    ], { duration: 750 + i * 70, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    anim.onfinish = () => {
      el.remove();
      arrived++;
      target.classList.remove('bump');
      void target.offsetWidth;
      target.classList.add('bump');
      if (arrived === count) onArrive?.();
    };
  }
}

// Texte flottant (+20 🍔)
export function floatText(x, y, text, color = '#3D2C5E') {
  const el = document.createElement('div');
  el.className = 'float-text';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.color = color;
  document.body.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

export function shake(el) {
  if (!el || calm()) return;
  el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 300 });
}

// ---------- Haptique ----------
// iPhone (Safari 18+) : le clic sur un <input switch> déclenche une petite vibration
let hapLabel = null;
export function haptic(kind = 'light') {
  try {
    if (navigator.vibrate) { navigator.vibrate(kind === 'strong' ? [12, 40, 18] : 8); return; }
    if (!hapLabel) {
      hapLabel = document.createElement('label');
      hapLabel.style.cssText = 'position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';
      const inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.setAttribute('switch', '');
      hapLabel.appendChild(inp);
      document.body.appendChild(hapLabel);
    }
    hapLabel.click();
    if (kind === 'strong') setTimeout(() => hapLabel.click(), 90);
  } catch (e) { /* rien */ }
}

export function centerOf(el) {
  if (!el) return { x: innerWidth / 2, y: innerHeight / 2 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
