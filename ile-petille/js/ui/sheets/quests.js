// Quêtes du jour, coffre surprise, série, trophées
import { S, emit, save } from '../../state.js';
import { ACHIEVEMENTS } from '../../content/quests.js';
import { CLOTHES, GIFTS, FURNITURE, ITEMS } from '../../content/items.js';
import { questDef, addCoins, addXp, addItem, allQuestsClaimed, ensureDay } from '../../game/progress.js';
import { itemIcon } from '../../art/avatar.js';
import { coinSvg } from '../../art/scenes.js';
import { openSheet, openModal, bar } from '../kit.js';
import { sfx } from '../../audio.js';
import { haptic, confetti, centerOf } from '../../fx.js';
import { html, esc, pick, randi } from '../../util.js';

export function openQuests(tab = 'jour') {
  ensureDay();
  const body = html('<div><div class="tabs" style="padding:0 0 10px"></div><div class="qbody"></div></div>');
  const sh = openSheet({ title: '⭐ Quêtes', body });
  const draw = () => {
    const t = body.querySelector('.tabs');
    const achReady = Object.values(S.achievements).filter((a) => !a.claimed).length;
    t.innerHTML = `<button class="tab ${tab === 'jour' ? 'on' : ''}" data-t="jour">📅 Aujourd'hui</button><button class="tab ${tab === 'trophees' ? 'on' : ''}" data-t="trophees">🏆 Trophées${achReady ? ` (${achReady})` : ''}</button>`;
    t.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { sfx.tap(); tab = b.dataset.t; draw(); }));
    const q = body.querySelector('.qbody');
    if (tab === 'jour') {
      const claimedAll = allQuestsClaimed();
      q.innerHTML = `
        <div class="chest-box">
          <div class="chest emo ${claimedAll && !S.quests.chest ? 'ready' : ''}">${S.quests.chest ? '🎉' : '🧰'}</div>
          <div style="font-family:Fredoka;font-size:19px">${S.quests.chest ? 'Coffre ouvert ! Reviens demain ✨' : claimedAll ? 'Le coffre surprise est prêt !' : 'Termine les 3 quêtes pour ouvrir le coffre surprise'}</div>
          ${claimedAll && !S.quests.chest ? '<button class="btn primary pulse open-chest" style="margin-top:10px">Ouvrir le coffre !</button>' : ''}
          <div class="streak">🔥 Série : ${S.streak.count} jour${S.streak.count > 1 ? 's' : ''}</div>
        </div>
        ${S.quests.list.map((x, i) => {
          const d = questDef(x.id);
          return `<div class="quest ${x.done ? 'done' : ''} ${x.claimed ? 'claimed' : ''}">
            <div class="qi emo">${d.icon}</div>
            <div class="qt"><b>${esc(d.text.replace('{n}', d.goal))}</b>${bar((x.prog / d.goal) * 100, x.done ? '#2FD3A0' : '#FFC93C')}<div class="rw">${x.prog}/${d.goal} · Récompense : ${d.coins} 🪙 + ${d.xp} ⭐</div></div>
            ${x.done && !x.claimed ? `<button class="btn green small claim" data-i="${i}">Prendre</button>` : x.claimed ? '<span class="emo" style="font-size:28px">✅</span>' : ''}
          </div>`;
        }).join('')}
        <p style="text-align:center;color:var(--ink-soft);font-size:14px">Nouvelles quêtes chaque jour à minuit 🌙</p>`;
      q.querySelectorAll('.claim').forEach((b) => b.addEventListener('click', () => {
        const x = S.quests.list[+b.dataset.i];
        const d = questDef(x.id);
        x.claimed = true;
        const pos = centerOf(b);
        sfx.good(); haptic();
        addCoins(d.coins, pos);
        addXp(d.xp, pos);
        confetti(pos.x, pos.y, 30);
        emit('quests');
        save();
        draw();
      }));
      q.querySelector('.open-chest')?.addEventListener('click', () => { openChest(); draw(); });
    } else {
      q.innerHTML = ACHIEVEMENTS.map((a) => {
        const st = S.achievements[a.id];
        const prog = Math.min(a.goal, S.stats[a.stat] || 0);
        return `<div class="ach ${st ? '' : 'locked'}"><div class="ai emo">${a.icon}</div><div class="an">${esc(a.name)}<small>${prog}/${a.goal} · ${a.coins} 🪙</small>${st ? '' : bar((prog / a.goal) * 100, '#FFC93C')}</div>
          ${st && !st.claimed ? `<button class="btn gold small claim-a" data-id="${a.id}">Prendre</button>` : st ? '<span class="emo" style="font-size:24px">🏆</span>' : ''}</div>`;
      }).join('');
      q.querySelectorAll('.claim-a').forEach((b) => b.addEventListener('click', () => {
        const a = ACHIEVEMENTS.find((x) => x.id === b.dataset.id);
        S.achievements[a.id].claimed = true;
        const pos = centerOf(b);
        sfx.great(); haptic('strong');
        addCoins(a.coins, pos);
        addXp(40, pos);
        confetti(pos.x, pos.y, 60);
        emit('quests');
        save();
        draw();
      }));
    }
  };
  draw();
  return sh;
}

export function openChest() {
  S.quests.chest = true;
  save();
  emit('quests');
  const coins = randi(80, 150);
  const pool = [
    ...CLOTHES.filter((c) => !S.wardrobe.includes(c.id) && c.lvl <= S.level + 1).map((c) => c.id),
    ...GIFTS.filter((g) => g.lvl <= S.level + 1).map((g) => g.id),
    ...FURNITURE.filter((f) => f.lvl <= S.level + 1).map((f) => f.id),
  ];
  const prize = pick(pool);
  const it = ITEMS[prize];
  const m = openModal(`<div class="rays"></div>
    <div class="big-icon emo chest-anim">🧰</div>
    <h2>Coffre surprise !</h2>
    <div class="reward-row prizes" style="visibility:hidden">
      <span class="reward-chip">${coinSvg()} +${coins}</span>
      <span class="reward-chip" style="animation-delay:.2s">${itemIcon(prize)} ${esc(it.name)}</span>
    </div>
    <div class="actions"><button class="btn primary big ok">Génial !</button></div>`);
  sfx.chest(); haptic('strong');
  setTimeout(() => {
    m.el.querySelector('.chest-anim').textContent = '🎁';
    m.el.querySelector('.prizes').style.visibility = 'visible';
    confetti(innerWidth / 2, innerHeight / 2 - 60, 110);
    sfx.levelup();
  }, 700);
  m.el.querySelector('.ok').addEventListener('click', () => {
    const pos = centerOf(m.el.querySelector('.ok'));
    if (it.kind === 'clothes') S.wardrobe.push(prize); else addItem(prize);
    addCoins(coins, pos);
    addXp(50, pos);
    save();
    m.close();
  });
}
