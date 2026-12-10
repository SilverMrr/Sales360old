// La Gazette de Pétille : actus, relations, album souvenirs
import { S, emit, save, getRel } from '../../state.js';
import { RESIDENTS, byId } from '../../content/characters.js';
import { avatar } from '../../art/avatar.js';
import { openSheet, charLike, bar } from '../kit.js';
import { sfx } from '../../audio.js';
import { html, esc, timeAgo, hashStr } from '../../util.js';

const ST = { amis: 'Amis 🤝', bff: 'Meilleurs amis 💛', couple: 'En couple 💞', fache: 'Fâchés 💢' };

export function openGazette(tab = 'actus') {
  let who = RESIDENTS[0].id;
  const body = html('<div><div class="gazette-head">La Gazette<small>Toutes les nouvelles de l\'Île Pétille</small></div><div class="tabs" style="padding:8px 0 10px;justify-content:center"></div><div class="gbody"></div></div>');
  const sh = openSheet({ title: '', body, onClose: () => { S.journal.forEach((j) => { j.read = true; }); emit('journal'); save(); } });
  const draw = () => {
    const t = body.querySelector('.tabs');
    t.innerHTML = [['actus', '📰 Actus'], ['rel', '🤝 Relations'], ['album', '📸 Album']].map(([k, l]) => `<button class="tab ${k === tab ? 'on' : ''}" data-t="${k}">${l}</button>`).join('');
    t.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { sfx.tap(); tab = b.dataset.t; draw(); }));
    const g = body.querySelector('.gbody');
    if (tab === 'actus') {
      g.innerHTML = S.journal.length ? S.journal.slice(0, 60).map((j) => `<div class="news ${j.read ? '' : 'unread'} ${j.important ? 'important' : ''}">
        <div class="ni ${j.chars?.length ? '' : 'emo'}">${j.chars?.length ? avatar(charLike(j.chars[0]), { crop: 'head', expr: j.icon === '💢' ? 'angry' : 'happy' }) : j.icon}</div>
        <div class="nt">${j.chars?.length ? `<span class="emo">${j.icon}</span> ` : ''}${esc(j.text)}<small>${timeAgo(j.ts)}</small></div></div>`).join('')
        : '<div class="empty-note">Rien de neuf pour l\'instant… mais ça ne va pas durer ! 👀</div>';
    } else if (tab === 'rel') {
      g.innerHTML = `<div class="rel-pick">${RESIDENTS.map((r) => `<button class="${r.id === who ? 'on' : ''}" data-id="${r.id}">${avatar(charLike(r.id), { crop: 'head', expr: 'happy' })}</button>`).join('')}</div>
        <div class="section-title" style="margin-top:6px">${esc(byId(who).name)} et les autres</div>
        ${RESIDENTS.filter((o) => o.id !== who).map((o) => [o, getRel(who, o.id)]).sort((a, b) => b[1].v - a[1].v).map(([o, rel]) => `<div class="rel-row"><div class="mini">${avatar(charLike(o.id), { crop: 'head', expr: rel.status === 'fache' ? 'angry' : rel.v > 60 ? 'happy' : 'neutral' })}</div><div class="nm">${esc(o.name)}</div>${bar(rel.v, rel.status === 'fache' ? '#FF5A6E' : rel.status === 'couple' ? '#FF5C9A' : '#2FD3A0')}<div class="st">${ST[rel.status] || (rel.v > 30 ? 'Copains' : 'Connaissances')}</div></div>`).join('')}`;
      g.querySelectorAll('.rel-pick button').forEach((b) => b.addEventListener('click', () => { sfx.tap(); who = b.dataset.id; draw(); }));
    } else {
      g.innerHTML = S.souvenirs.length ? `<div class="album">${S.souvenirs.map((s) => `<div class="photo" style="--rot:${(hashStr(s.id) % 7) - 3}deg"><div class="pic">${s.chars.map((id) => avatar(charLike(id), { expr: 'joy', pose: 'cheer' })).join('')}<span class="big-emo emo">${s.emoji}</span></div><div class="cap">${esc(s.title)}</div></div>`).join('')}</div>`
        : '<div class="empty-note">L\'album est vide.<br>Les grands moments (meilleurs amis, couples…) seront photographiés ici ! 📸</div>';
    }
  };
  draw();
  return sh;
}
