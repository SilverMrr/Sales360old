// =============================================================
//  Composants d'interface : feuilles, fenêtres, dialogues, toasts
// =============================================================
import { html, esc } from '../util.js';
import { sfx, babble } from '../audio.js';
import { haptic } from '../fx.js';
import { avatar } from '../art/avatar.js';
import { byId } from '../content/characters.js';
import { S } from '../state.js';

const layer = () => document.getElementById('layer');
export const stack = [];

export function openSheet({ title = '', body = '', cls = '', onClose, head = '' } = {}) {
  sfx.open();
  const bd = html('<div class="backdrop"></div>');
  const el = html(`<div class="sheet ${cls}" role="dialog">
    <div class="sheet-grab"></div>
    <div class="sheet-head">${head}${title ? `<h2>${title}</h2>` : '<div style="flex:1"></div>'}<button class="sheet-close" aria-label="Fermer">✕</button></div>
    <div class="sheet-body"></div>
  </div>`);
  const bodyEl = el.querySelector('.sheet-body');
  if (typeof body === 'string') bodyEl.innerHTML = body;
  else if (body) bodyEl.appendChild(body);
  layer().append(bd, el);
  let closed = false;
  const close = (silent) => {
    if (closed) return;
    closed = true;
    if (!silent) sfx.close();
    bd.classList.add('out');
    el.classList.add('out');
    setTimeout(() => { bd.remove(); el.remove(); }, 280);
    const i = stack.indexOf(api);
    if (i >= 0) stack.splice(i, 1);
    onClose?.();
  };
  bd.addEventListener('click', () => close());
  el.querySelector('.sheet-close').addEventListener('click', () => close());
  // glisser vers le bas pour fermer
  let y0 = null;
  el.querySelector('.sheet-grab').addEventListener('pointerdown', (e) => { y0 = e.clientY; });
  el.querySelector('.sheet-head').addEventListener('pointerdown', (e) => { y0 = e.clientY; });
  el.addEventListener('pointerup', (e) => { if (y0 !== null && e.clientY - y0 > 60) close(); y0 = null; });
  const api = { el, body: bodyEl, close, setTitle: (t) => { el.querySelector('h2').textContent = t; } };
  stack.push(api);
  return api;
}

export function openModal(inner, { cls = '', onClose, dismiss = true } = {}) {
  const bd = html('<div class="backdrop"></div>');
  const wrap = html(`<div class="modal-wrap"><div class="modal ${cls}"></div></div>`);
  const m = wrap.querySelector('.modal');
  if (typeof inner === 'string') m.innerHTML = inner;
  else m.appendChild(inner);
  layer().append(bd, wrap);
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    bd.classList.add('out');
    m.classList.add('out');
    setTimeout(() => { bd.remove(); wrap.remove(); }, 250);
    const i = stack.indexOf(api);
    if (i >= 0) stack.splice(i, 1);
    onClose?.();
  };
  if (dismiss) wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  const api = { el: m, close };
  stack.push(api);
  return api;
}

export function closeAll() {
  [...stack].forEach((s) => s.close(true));
}

// ---------- Toasts ----------
export function toast(content, { icon = '✨', chars = null, accent = '#FFD23F', ms = 3600, onTap } = {}) {
  const box = document.getElementById('toasts');
  while (box.children.length >= 2) box.firstElementChild.remove();
  const ic = chars
    ? `<div class="duo">${chars.map((id) => `<div class="t-ic">${avatar(charLike(id), { crop: 'head', expr: 'happy' })}</div>`).join('')}</div>`
    : `<div class="t-ic emo">${icon}</div>`;
  const el = html(`<div class="toast" style="--accent:${accent};--accent-soft:${accent}22">${ic}<div>${content}</div></div>`);
  box.appendChild(el);
  sfx.notify();
  const kill = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); };
  const t = setTimeout(kill, ms);
  el.addEventListener('click', () => { clearTimeout(t); kill(); onTap?.(); });
}

export function charLike(id) {
  const r = byId(id);
  if (id === 'moi') return { look: r.look, outfit: S.player.outfit };
  return { look: r.look, outfit: S.chars[id]?.outfit || r.outfit };
}

// ---------- Dialogue avec un perso ----------
// lines : tableau de phrases. question : {q, a:[...]} -> renvoie l'index choisi
export function say(id, lines, { question = null, expr = 'happy', color } = {}) {
  return new Promise((resolve) => {
    const r = byId(id);
    const c = color || '#FF7EB3';
    const wrap = html(`<div class="dialog-wrap">
      <div class="dialog-portrait">${avatar(charLike(id), { expr, crop: 'bust', pose: 'wave' })}</div>
      <div class="dialog" style="--c:${c}"><div class="who">${esc(r.name)}</div><div class="txt"></div><div class="choices"></div><div class="next">▼</div></div>
    </div>`);
    const bd = html('<div class="backdrop"></div>');
    layer().append(bd, wrap);
    const txt = wrap.querySelector('.txt');
    const choices = wrap.querySelector('.choices');
    const next = wrap.querySelector('.next');
    const all = [...lines];
    if (question) all.push(question.q);
    let i = 0, typing = null, full = '';
    const close = (val) => {
      bd.classList.add('out');
      wrap.style.transition = 'opacity .25s';
      wrap.style.opacity = '0';
      setTimeout(() => { bd.remove(); wrap.remove(); }, 250);
      resolve(val);
    };
    const show = () => {
      full = all[i];
      txt.textContent = '';
      next.style.visibility = 'hidden';
      choices.innerHTML = '';
      babble(full, r.voice || 1);
      let k = 0;
      clearInterval(typing);
      typing = setInterval(() => {
        k += 2;
        txt.textContent = full.slice(0, k);
        if (k >= full.length) done();
      }, 22);
    };
    const done = () => {
      clearInterval(typing);
      typing = null;
      txt.textContent = full;
      const isQ = question && i === all.length - 1;
      if (isQ) {
        question.a.forEach((a, idx) => {
          const b = html(`<button class="btn ${idx ? 'blue' : 'primary'}">${esc(a)}</button>`);
          b.addEventListener('click', (e) => { e.stopPropagation(); sfx.tap(); haptic(); close(idx); });
          choices.appendChild(b);
        });
      } else next.style.visibility = 'visible';
    };
    wrap.addEventListener('click', () => {
      if (question && i === all.length - 1 && !typing) return;
      if (typing) { done(); return; }
      sfx.soft();
      i++;
      if (i >= all.length) close(null);
      else show();
    });
    show();
  });
}

// Petite bulle temporaire au-dessus d'un perso dans la scène
export function miniSpeech(npcEl, text, ms = 2200) {
  if (!npcEl) return;
  npcEl.querySelector('.speech-mini')?.remove();
  const b = html(`<div class="speech-mini">${esc(text)}</div>`);
  npcEl.appendChild(b);
  setTimeout(() => b.remove(), ms);
}

export function hearts(lvl) {
  let s = '<div class="hearts">';
  for (let i = 1; i <= 10; i++) s += `<span class="emo ${i <= lvl ? '' : 'off'}">💗</span>`;
  return s + '</div>';
}

export function bar(v, color) {
  return `<div class="bar" style="--bc:${color}"><i style="--v:${Math.round(v)}%"></i></div>`;
}
