// Réglages : son, mode calme, sauvegarde, installation
import { S, save, reset, exportSave, importSave } from '../../state.js';
import { applySettings, sfx } from '../../audio.js';
import { openSheet, toast } from '../kit.js';
import { html, esc } from '../../util.js';

export function openSettings() {
  const body = html(`<div>
    <div class="setting"><div>🎵 Musique<small>Petite mélodie d'ambiance</small></div><button class="toggle" data-k="music"></button></div>
    <div class="setting"><div>🔊 Bruitages & voix<small>Sons des actions et babillages</small></div><button class="toggle" data-k="sfx"></button></div>
    <div class="setting"><div>🌙 Mode calme<small>Moins d'animations et de confettis</small></div><button class="toggle" data-k="calm"></button></div>
    <div class="setting"><div>✏️ Ton prénom<small>Comment les habitants t'appellent</small></div><input class="intro-name" style="width:150px;height:46px;font-size:18px" maxlength="16" value="${esc(S.player.name)}"></div>
    <div class="section-title">📲 Installer sur l'écran d'accueil</div>
    <div class="bio">Sur iPhone / iPad : ouvre ce jeu dans <b>Safari</b>, touche le bouton <b>Partager</b> (carré avec flèche ↑), puis <b>« Sur l'écran d'accueil »</b>. Le jeu s'ouvrira en plein écran, comme une vraie app, même sans internet.</div>
    <div class="section-title">💾 Sauvegarde</div>
    <div class="bio" style="margin-bottom:10px">La partie est enregistrée automatiquement sur cet appareil. Pour la transférer : copie le code ci-dessous et colle-le sur l'autre appareil.</div>
    <textarea class="save-box" readonly></textarea>
    <div style="display:flex;gap:10px;margin:10px 0;flex-wrap:wrap">
      <button class="btn small blue copy">📋 Copier mon code</button>
      <button class="btn small violet imp">📥 Coller un code</button>
    </div>
    <div class="section-title">⚠️ Zone sensible</div>
    <button class="btn small ghost reset">🔄 Recommencer une nouvelle partie</button>
    <p style="color:var(--ink-faint);font-size:12px;text-align:center;margin-top:20px">Île Pétille · version test 0.1</p>
  </div>`);
  const sh = openSheet({ title: '⚙️ Réglages', body });
  const sync = () => body.querySelectorAll('.toggle').forEach((t) => t.classList.toggle('on', !!S.settings[t.dataset.k]));
  sync();
  body.querySelectorAll('.toggle').forEach((t) => t.addEventListener('click', () => {
    S.settings[t.dataset.k] = !S.settings[t.dataset.k];
    applySettings(S.settings);
    document.body.classList.toggle('calm', !!S.settings.calm);
    sfx.tap();
    sync();
    save();
  }));
  const nameIn = body.querySelector('input');
  nameIn.addEventListener('change', () => { const v = nameIn.value.trim(); if (v) { S.player.name = v.slice(0, 16); save(); toast(`Enchanté, <b>${esc(S.player.name)}</b> ! 👋`, { icon: '✏️' }); } });
  const box = body.querySelector('.save-box');
  box.value = exportSave();
  body.querySelector('.copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(box.value); toast('Code copié ! 📋', { icon: '✅' }); } catch (e) { box.select(); }
  });
  body.querySelector('.imp').addEventListener('click', () => {
    const code = prompt('Colle ici le code de sauvegarde :');
    if (!code) return;
    try { importSave(code); location.reload(); } catch (e) { toast('Code invalide 😕', { icon: '⚠️' }); }
  });
  body.querySelector('.reset').addEventListener('click', () => {
    if (confirm('Effacer toute la partie et recommencer ? (impossible à annuler)')) { reset(); location.reload(); }
  });
  return sh;
}
