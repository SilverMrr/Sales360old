// Fiche d'un habitant : humeur, besoins, envie, actions
import { S, on, getRel, save } from '../../state.js';
import { byId, RESIDENTS } from '../../content/characters.js';
import { ITEMS, FOODS, GIFTS } from '../../content/items.js';
import { PLACES } from '../../content/places.js';
import { avatar, itemIcon } from '../../art/avatar.js';
import { coinSvg } from '../../art/scenes.js';
import * as C from '../../game/chars.js';
import { sim } from '../../game/sim.js';
import { spend, addItem } from '../../game/progress.js';
import { openSheet, say, toast, charLike, hearts, bar } from '../kit.js';
import { openWardrobe } from './wardrobe.js';
import { startMinigame } from '../../minigames/runner.js';
import { go } from '../nav.js';
import { sfx } from '../../audio.js';
import { haptic, burst, floatText, confetti, centerOf } from '../../fx.js';
import { html, esc } from '../../util.js';

const REL_LABEL = { none: '', amis: 'Amis 🤝', bff: 'Meilleurs amis 💛', couple: 'En couple 💞', fache: 'Fâchés 💢' };

export function openChar(id) {
  const r = byId(id);
  sim.lockedChars.add(id);
  const body = html('<div></div>');
  const sh = openSheet({ body, onClose: () => { sim.lockedChars.delete(id); off(); } });

  const draw = () => {
    const c = S.chars[id];
    const m = C.mood(id);
    const low = C.lowestNeed(id);
    const hot = c[low] < 55 ? { hunger: 'feed', fun: 'play', social: 'talk' }[low] : null;
    const errandFrom = C.errandFor(id);
    const lvlPct = c.lvl >= 10 ? 100 : (c.hxp / C.hxpNeeded(c.lvl)) * 100;
    body.innerHTML = `
      <div class="char-top">
        <div class="char-portrait">${avatar(charLike(id), { crop: 'bust', expr: C.exprOf(id) })}</div>
        <div class="char-info">
          <h2>${esc(r.name)} <span class="emo" style="font-size:22px">${r.emoji || ''}</span></h2>
          <div class="sub">${esc(r.title || '')}</div>
          <span class="pill"><span class="emo">${C.MOOD_INFO[m].icon}</span>${C.moodLabel(id)}</span>
          <div class="friend-bar"><div class="lbl"><span>${C.friendLabel(id)} · niv. ${c.lvl}</span><span>${c.lvl >= 10 ? 'MAX' : Math.round(lvlPct) + '%'}</span></div>${bar(lvlPct, '#FF5C9A')}</div>
        </div>
      </div>
      <div class="needs">${Object.entries(C.NEEDS).map(([k, n]) => `<div class="need ${c[k] < 30 ? 'low' : ''}" style="--bc:${n.color}"><div class="top"><span class="emo">${n.icon}</span>${n.label}</div>${bar(c[k], n.color)}</div>`).join('')}</div>
      ${errandFrom ? `<div class="wish-card" style="border-color:#7CC6FF;background:linear-gradient(135deg,#E3F4FF,#F3EDFF)"><span class="big emo">✉️</span><div class="txt"><b>Livraison</b>Tu as un petit mot de ${esc(byId(errandFrom).name)} pour ${esc(r.name)} !</div><button class="btn blue small" data-a="deliver">Donner</button></div>` : ''}
      ${c.wish ? wishCard(id) : ''}
      <div class="actions-grid">
        <button class="act ${hot === 'talk' ? 'hot' : ''}" data-a="talk"><span class="emo">💬</span>Discuter</button>
        <button class="act ${hot === 'feed' ? 'hot' : ''}" data-a="feed"><span class="emo">🍽️</span>Nourrir</button>
        <button class="act" data-a="gift"><span class="emo">🎁</span>Offrir</button>
        <button class="act ${hot === 'play' ? 'hot' : ''}" data-a="play"><span class="emo">🎮</span>Jouer</button>
        <button class="act" data-a="dress"><span class="emo">👗</span>Relooker</button>
        <button class="act" data-a="home"><span class="emo">🏠</span>Sa chambre</button>
      </div>
      <div class="section-title">❤️ Goûts découverts <small style="font-family:Nunito;font-size:13px;color:var(--ink-soft)">(${c.likesFound.filter((k) => r.likes.foods.includes(k) || r.likes.gifts.includes(k)).length}/${r.likes.foods.length + r.likes.gifts.length})</small></div>
      <div class="likes">${likesHtml(id)}</div>
      <div class="section-title">📝 Profil</div>
      <div class="bio">${esc(r.bio)}<br><br>Phrase fétiche : <b>« ${esc(r.catchphrase)} »</b><br>Lieux préférés : ${r.likes.places.map((p) => PLACES[p].emoji + ' ' + PLACES[p].short).join(', ')}</div>
      <div class="section-title">🤝 Ses relations</div>
      <div>${relationsHtml(id)}</div>`;
    body.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); haptic(); act(b.dataset.a, b); }));
  };

  const act = async (a, btn) => {
    const from = centerOf(btn);
    if (a === 'talk') return doTalk(id, from);
    if (a === 'feed') return pickItem(id, 'food', from);
    if (a === 'gift') return pickItem(id, 'gift', from);
    if (a === 'play') return pickGame(id);
    if (a === 'dress') return openWardrobe(id);
    if (a === 'home') { sh.close(); go('room', { id, place: 'residence' }); return; }
    if (a === 'deliver') {
      const fromId = C.errandFor(id);
      C.deliverErrand(fromId, id, from);
      confetti(from.x, from.y, 50);
      sfx.great();
      await say(id, [`Un mot de ${byId(fromId).name} ? Pour moi ? 🥹`, 'Merci, tu es un amour !'], { expr: 'love' });
      return;
    }
    if (a === 'wish') return doWish(id, from, sh);
  };

  const off = on('char', (who) => { if (who === id) draw(); });
  draw();
  return sh;
}

function wishCard(id) {
  const w = S.chars[id].wish;
  let btn = 'Exaucer';
  if ((w.type === 'food' || w.type === 'gift')) {
    const have = S.inv[w.item];
    btn = have ? `Donner ${ITEMS[w.item].emoji}` : `Acheter ${ITEMS[w.item].price} 🪙`;
  }
  if (w.type === 'visit') btn = 'On y va !';
  if (w.type === 'errand') btn = 'Ok !';
  if (w.type === 'play') btn = 'Jouer !';
  if (w.type === 'talk') btn = 'Papoter';
  if (w.type === 'look') btn = 'Relooker';
  return `<div class="wish-card"><span class="big emo">${C.wishIcon(w)}</span><div class="txt"><b>Envie</b>${esc(C.wishText(id))}</div><button class="btn gold small pulse" data-a="wish">${btn}</button></div>`;
}

function likesHtml(id) {
  const c = S.chars[id], r = byId(id);
  const all = [...r.likes.foods, ...r.likes.gifts];
  const found = all.filter((k) => c.likesFound.includes(k));
  const hidden = all.length - found.length;
  const dis = (r.dislikes?.foods || []).filter((k) => c.likesFound.includes(k));
  return found.map((k) => `<span class="pill"><span class="emo">${ITEMS[k].emoji}</span>${ITEMS[k].name} ❤️</span>`).join('')
    + dis.map((k) => `<span class="pill" style="opacity:.7"><span class="emo">${ITEMS[k].emoji}</span>${ITEMS[k].name} 👎</span>`).join('')
    + (hidden ? `<span class="pill">❔ ×${hidden} à découvrir</span>` : '');
}

function relationsHtml(id) {
  return RESIDENTS.filter((o) => o.id !== id).map((o) => [o, getRel(id, o.id)]).sort((a, b) => b[1].v - a[1].v)
    .map(([o, rel]) => `<div class="rel-row"><div class="mini">${avatar(charLike(o.id), { crop: 'head', expr: rel.status === 'fache' ? 'angry' : rel.v > 60 ? 'happy' : 'neutral' })}</div><div class="nm">${esc(o.name)}</div>${bar(rel.v, rel.status === 'fache' ? '#FF5A6E' : rel.status === 'couple' ? '#FF5C9A' : '#2FD3A0')}<div class="st">${REL_LABEL[rel.status] || (rel.v > 30 ? 'Copains' : 'Connaissances')}</div></div>`).join('');
}

// ---------- Actions ----------
export async function doTalk(id, from) {
  const res = C.talk(id);
  let ans = null;
  const idx = await say(id, res.lines, { question: res.question, expr: C.exprOf(id) === 'neutral' ? 'happy' : C.exprOf(id) });
  if (res.question && idx !== null && idx !== undefined) {
    ans = C.answerQuestion(id, res.question, idx);
    await say(id, [ans], { expr: 'joy' });
  }
  C.afterTalk(id, res.rewarded, from);
  if (res.rewarded) floatText(from.x, from.y - 20, '+💗', '#FF5C9A');
  save();
}

function pickItem(id, kind, from) {
  const pool = kind === 'food' ? FOODS : GIFTS;
  const owned = pool.filter((f) => S.inv[f.id]);
  const c = S.chars[id];
  const body = html(`<div>${owned.length ? '<div class="grid" style="padding:0"></div>' : `<div class="empty-note">Ton sac est vide de ${kind === 'food' ? 'nourriture' : 'cadeaux'} 😢<br>Va à l'Épicerie Miam !</div><div style="text-align:center"><button class="btn gold go-shop">🧺 Aller à l'épicerie</button></div>`}</div>`);
  const sh = openSheet({ title: kind === 'food' ? `🍽️ Nourrir ${byId(id).name}` : `🎁 Offrir à ${byId(id).name}`, body });
  body.querySelector('.go-shop')?.addEventListener('click', () => { go('shop', { place: 'epicerie' }); });
  const grid = body.querySelector('.grid');
  if (!grid) return;
  grid.innerHTML = owned.map((f) => {
    const known = c.likesFound.includes(f.id);
    const loved = known && (byId(id).likes.foods.includes(f.id) || byId(id).likes.gifts.includes(f.id));
    return `<button class="item" data-id="${f.id}">${loved ? '<span class="heart-tag">❤️</span>' : known ? '<span class="heart-tag">👎</span>' : ''}<span class="cnt">×${S.inv[f.id]}</span>${itemIcon(f.id)}<span class="nm">${f.name}</span></button>`;
  }).join('');
  grid.querySelectorAll('.item').forEach((b) => b.addEventListener('click', async () => {
    sh.close(true);
    await giveItem(id, b.dataset.id, kind, from);
  }));
}

export async function giveItem(id, itemId, kind, from) {
  const it = ITEMS[itemId];
  const res = kind === 'food' ? C.feed(id, itemId, from) : C.gift(id, itemId, from);
  if (!res) return;
  kind === 'food' ? sfx.eat() : sfx.heart();
  haptic(res.taste === 'love' ? 'strong' : 'light');
  burst(from.x, from.y, res.taste === 'meh' ? '💧' : res.taste === 'love' ? '😍' : '💗', res.taste === 'love' ? 10 : 6);
  floatText(from.x, from.y - 40, kind === 'food' ? `+${it.fill} 🍔` : `+${it.fun} 🎈`, kind === 'food' ? '#FF9F43' : '#A66CFF');
  await say(id, [res.line], { expr: res.taste === 'love' ? 'love' : res.taste === 'meh' ? 'think' : 'happy' });
  if (res.discovered) {
    const r = byId(id);
    toast(res.taste === 'love' ? `Découverte : ${r.name} <b>adore</b> ${it.name.toLowerCase()} ${it.emoji} !` : `Noté : ${r.name} n'aime pas trop ${it.name.toLowerCase()}…`, { icon: res.taste === 'love' ? '❤️' : '📝', accent: res.taste === 'love' ? '#FF5C9A' : '#B5A9CC' });
  }
}

export function pickGame(id) {
  const body = html(`<div class="choice-list">
    <button class="btn big primary" data-g="catch"><span class="emo">🍓</span> Pluie de fruits</button>
    <button class="btn big blue" data-g="bubbles"><span class="emo">🫧</span> Pop les bulles</button>
    <button class="btn big gold" data-g="memory"><span class="emo">🃏</span> Memory express</button>
  </div>`);
  const sh = openSheet({ title: id ? `🎮 Jouer avec ${byId(id).name}` : '🎮 Mini-jeux', body });
  body.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => { sh.close(true); startMinigame(b.dataset.g, id); }));
}

async function doWish(id, from, parentSheet) {
  const w = S.chars[id].wish;
  if (!w) return;
  switch (w.type) {
    case 'food': case 'gift': {
      if (!S.inv[w.item]) {
        if (!spend(ITEMS[w.item].price)) { sfx.bad(); toast('Pas assez de pièces… Joue à l\'arcade pour en gagner ! 🎮', { icon: '🪙' }); return; }
        addItem(w.item);
      }
      await giveItem(id, w.item, w.type, from);
      confetti(from.x, from.y);
      sfx.great();
      return;
    }
    case 'play': return pickGame(id);
    case 'talk': return doTalk(id, from);
    case 'look': return openWardrobe(id);
    case 'visit': {
      const place = C.goTogether(id);
      parentSheet.close(true);
      go('place', { place });
      setTimeout(() => {
        C.fulfillWish(id, { x: innerWidth / 2, y: innerHeight / 2 });
        confetti(innerWidth / 2, innerHeight / 2);
        sfx.great();
        say(id, [`Youhou ! J'adore ${PLACES[place].name} ! Merci d'être venu${byId('moi').g === 'f' ? 'e' : ''} avec moi 💛`], { expr: 'joy' });
      }, 900);
      return;
    }
    case 'errand': {
      const to = byId(w.to);
      const loc = S.chars[w.to].loc;
      await say(id, [`Tu peux donner ce petit mot à ${to.name} ? ✉️`, `Je crois qu'${to.g === 'f' ? 'elle' : 'il'} est ${loc === 'residence' ? 'chez ' + (to.g === 'f' ? 'elle' : 'lui') : PLACES[loc].at} !`], { expr: 'shy' });
      toast(`Mission : trouve <b>${to.name}</b> ${PLACES[loc].emoji} et ouvre sa fiche ✉️`, { icon: '✉️', accent: '#7CC6FF', ms: 5000 });
      return;
    }
  }
}
