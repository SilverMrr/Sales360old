// Événements interactifs : réconciliation, déclaration d'amour
import { S, save } from '../../state.js';
import { byId } from '../../content/characters.js';
import { avatar } from '../../art/avatar.js';
import { resolveReconcile, resolveConfess } from '../../game/sim.js';
import { addCoins, addXp, spend } from '../../game/progress.js';
import { friendXp, celebrateCouple } from '../../game/chars.js';
import { openModal, charLike, toast } from '../kit.js';
import { sfx } from '../../audio.js';
import { haptic, confetti, burst, centerOf } from '../../fx.js';
import { esc, fem } from '../../util.js';

function duo(a, b, ea, eb, mid) {
  return `<div class="duo-stage">${avatar(charLike(a), { expr: ea })}<span class="mid emo">${mid}</span><div style="transform:scaleX(-1);height:100%">${avatar(charLike(b), { expr: eb })}</div></div>`;
}

export function openEvent(ev) {
  if (!S.pending.find((p) => p.id === ev.id)) return;
  const A = byId(ev.a), B = byId(ev.b);
  if (ev.type === 'reconcile') {
    const m = openModal(`${duo(ev.a, ev.b, 'angry', 'angry', '💢')}
      <h2>Dispute !</h2>
      <p>${esc(A.name)} et ${esc(B.name)} ne se parlent plus. Comment les aider à se réconcilier ?</p>
      <div class="actions">
        <button class="btn gold" data-c="gouter">🍩 Leur offrir un goûter <small style="opacity:.8">(20 🪙)</small></button>
        <button class="btn blue" data-c="jeu">🎲 Proposer un jeu à deux</button>
        <button class="btn violet" data-c="parler">💬 Leur parler doucement</button>
      </div>`);
    m.el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
      const c = b.dataset.c;
      if (c === 'gouter' && !spend(20)) { sfx.bad(); toast('Pas assez de pièces pour le goûter 😅', { icon: '🪙' }); return; }
      sfx.tap(); haptic();
      m.close();
      const ok = resolveReconcile(ev, c);
      setTimeout(() => outcome(ok
        ? { a: ev.a, b: ev.b, ea: 'joy', eb: 'joy', mid: '🤗', title: 'Réconciliés !', text: `${A.name} et ${B.name} se font un gros câlin. Bravo, médiat${fem(byId('moi'), 'rice', 'eur')} de l'île ! 🕊️`, coins: 45, xp: 35, good: true }
        : { a: ev.a, b: ev.b, ea: 'think', eb: 'sad', mid: '😶', title: 'Pas encore…', text: 'Ils ont besoin d\'un peu plus de temps. Réessaie plus tard !', coins: 5, xp: 5 }), 300);
    }));
  } else if (ev.type === 'confess') {
    const m = openModal(`${duo(ev.a, ev.b, 'shy', 'neutral', '💘')}
      <h2>Le cœur qui bat…</h2>
      <p>${esc(A.name)} est amoureux${fem(A, 'se', '')} de ${esc(B.name)} et n'ose pas le dire. Ton conseil ?</p>
      <div class="actions">
        <button class="btn primary" data-c="fonce">💌 Fonce, dis-lui tout !</button>
        <button class="btn gold" data-c="cadeau">🌹 Un cadeau d'abord <small style="opacity:.8">(30 🪙)</small></button>
        <button class="btn ghost" data-c="attendre">⏳ Attends encore un peu</button>
      </div>`);
    m.el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
      const c = b.dataset.c;
      if (c === 'cadeau' && !spend(30)) { sfx.bad(); toast('Pas assez de pièces pour le cadeau 😅', { icon: '🪙' }); return; }
      sfx.tap(); haptic();
      m.close();
      const res = resolveConfess(ev, c);
      if (res === 'wait') { toast(`${A.name} attendra le bon moment… 💭`, { chars: [ev.a] }); return; }
      if (res === 'yes') celebrateCouple(ev.a, ev.b);
      setTimeout(() => outcome(res === 'yes'
        ? { a: ev.a, b: ev.b, ea: 'love', eb: 'love', mid: '💞', title: 'C\'est OUI !', text: `${A.name} et ${B.name} sont officiellement en couple ! Une photo a été ajoutée à l'album 📸`, coins: 60, xp: 50, good: true, love: true }
        : { a: ev.a, b: ev.b, ea: 'sad', eb: 'shy', mid: '🫶', title: 'Rester amis', text: `${B.name} préfère rester ami${fem(B)}. ${A.name} a le cœur un peu lourd… Va ${A.g === 'f' ? 'la' : 'le'} consoler !`, coins: 10, xp: 10 }), 300);
    }));
  }
}

function outcome(o) {
  const m = openModal(`${o.good ? '<div class="rays"></div>' : ''}${duo(o.a, o.b, o.ea, o.eb, o.mid)}<h2>${esc(o.title)}</h2><p>${esc(o.text)}</p><div class="actions"><button class="btn ${o.good ? 'primary' : 'blue'} big ok">${o.good ? 'Trop bien !' : 'D\'accord'}</button></div>`);
  if (o.good) {
    sfx.great(); haptic('strong');
    setTimeout(() => (o.love ? burst(innerWidth / 2, innerHeight / 2, '💖', 18) : confetti(innerWidth / 2, innerHeight / 2 - 80, 90)), 200);
  } else sfx.soft();
  m.el.querySelector('.ok').addEventListener('click', () => {
    const pos = centerOf(m.el.querySelector('.ok'));
    addCoins(o.coins, pos);
    addXp(o.xp, pos);
    friendXp(o.a, o.good ? 12 : 4);
    friendXp(o.b, o.good ? 12 : 4);
    save();
    m.close();
  });
}
