// =============================================================
//  Navigation entre les écrans
// =============================================================
import { S, emit, save } from '../state.js';
import { sim } from '../game/sim.js';
import { closeAll } from './kit.js';
import { sfx, setMusicMode } from '../audio.js';
import { stat } from '../game/progress.js';

const screens = {};
export const nav = { name: null, params: {}, cleanup: null };

export function registerScreen(name, mod) { screens[name] = mod; }

export function go(name, params = {}, { keepLayers = false } = {}) {
  const mod = screens[name];
  if (!mod) return;
  if (!keepLayers) closeAll();
  try { nav.cleanup?.(); } catch (e) { console.error(e); }
  const root = document.getElementById('screen');
  root.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'screen-in';
  wrap.style.cssText = 'position:absolute;inset:0';
  root.appendChild(wrap);
  const prev = nav.name;
  nav.name = name;
  nav.params = params;
  // lieu courant (pour la simulation)
  const place = params.place || (name === 'residence' || name === 'room' ? 'residence' : null);
  sim.currentPlace = place;
  if (place && S.player.loc !== place) {
    S.player.loc = place;
    const day = S.statsDay;
    day.visited ||= [];
    if (!day.visited.includes(place)) { day.visited.push(place); stat('visits'); }
  }
  setMusicMode('island');
  if (prev && prev !== name) sfx.whoosh();
  nav.cleanup = mod.render(wrap, params) || null;
  emit('nav', { name, params });
  save();
}

export function back() {
  if (nav.name === 'room') go('residence', { place: 'residence' });
  else go('map');
}
