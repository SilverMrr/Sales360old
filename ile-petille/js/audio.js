// =============================================================
//  Audio : musique générative douce, bruitages, voix babillées
//  (tout est synthétisé, aucun fichier son)
// =============================================================
let ctx = null, master, musicGain, sfxGain, noiseBuf;
let settings = { music: true, sfx: true };
let started = false;

export function initAudio(s) {
  settings = s;
}

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* */ }
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = settings.music ? 0.22 : 0;
    musicGain.connect(master);
    sfxGain = ctx.createGain();
    sfxGain.gain.value = settings.sfx ? 0.5 : 0;
    sfxGain.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  if (!started) {
    started = true;
    startMusic();
  }
}

export function applySettings(s) {
  settings = s;
  if (!ctx) return;
  musicGain.gain.setTargetAtTime(s.music ? 0.22 : 0, ctx.currentTime, 0.3);
  sfxGain.gain.setTargetAtTime(s.sfx ? 0.5 : 0, ctx.currentTime, 0.05);
}

// ---------- Briques de synthèse ----------
function tone(freq, t, dur, { type = 'sine', vol = 0.3, attack = 0.005, out = sfxGain, glide = 0, filter = 0 } = {}) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * glide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  let node = o;
  if (filter) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filter;
    o.connect(f);
    node = f;
  }
  node.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(t, dur, { vol = 0.15, freq = 6000, q = 1, type = 'bandpass', out = sfxGain } = {}) {
  if (!ctx) return;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(f).connect(g).connect(out);
  s.start(t);
  s.stop(t + dur + 0.02);
}

const N = (n) => 440 * Math.pow(2, (n - 69) / 12); // midi -> Hz

// ---------- Bruitages ----------
export const sfx = {
  tap() { if (!ctx) return; const t = ctx.currentTime; tone(N(84), t, 0.07, { type: 'triangle', vol: 0.18 }); },
  soft() { if (!ctx) return; const t = ctx.currentTime; tone(N(76), t, 0.08, { type: 'sine', vol: 0.15 }); },
  open() { if (!ctx) return; const t = ctx.currentTime; tone(N(72), t, 0.12, { type: 'sine', vol: 0.2, glide: 1.5 }); },
  close() { if (!ctx) return; const t = ctx.currentTime; tone(N(79), t, 0.12, { type: 'sine', vol: 0.16, glide: 0.65 }); },
  pop() { if (!ctx) return; const t = ctx.currentTime; tone(N(80 + Math.random() * 8), t, 0.09, { type: 'sine', vol: 0.3, glide: 2.2 }); },
  coin() { if (!ctx) return; const t = ctx.currentTime; tone(N(88), t, 0.08, { type: 'square', vol: 0.07, filter: 5000 }); tone(N(95), t + 0.07, 0.25, { type: 'square', vol: 0.07, filter: 5000 }); },
  good() { if (!ctx) return; const t = ctx.currentTime; [72, 76, 79, 84].forEach((n, i) => tone(N(n), t + i * 0.06, 0.25, { type: 'triangle', vol: 0.18 })); },
  great() { if (!ctx) return; const t = ctx.currentTime; [72, 76, 79, 84, 88, 91].forEach((n, i) => tone(N(n), t + i * 0.055, 0.35, { type: 'triangle', vol: 0.18 })); noise(t + 0.3, 0.4, { vol: 0.05, freq: 9000 }); },
  levelup() { if (!ctx) return; const t = ctx.currentTime; [[72, 0], [76, 0.1], [79, 0.2], [84, 0.3], [79, 0.42], [84, 0.52]].forEach(([n, d]) => { tone(N(n), t + d, 0.4, { type: 'square', vol: 0.06, filter: 3500 }); tone(N(n - 12), t + d, 0.4, { type: 'triangle', vol: 0.12 }); }); noise(t + 0.5, 0.8, { vol: 0.06, freq: 10000 }); },
  bad() { if (!ctx) return; const t = ctx.currentTime; tone(N(58), t, 0.18, { type: 'triangle', vol: 0.2, glide: 0.8 }); tone(N(55), t + 0.12, 0.25, { type: 'triangle', vol: 0.18, glide: 0.8 }); },
  whoosh() { if (!ctx) return; const t = ctx.currentTime; noise(t, 0.3, { vol: 0.12, freq: 1200, q: 0.6 }); },
  eat() { if (!ctx) return; const t = ctx.currentTime; for (let i = 0; i < 3; i++) noise(t + i * 0.12, 0.07, { vol: 0.22, freq: 1800 + i * 300, q: 2 }); },
  heart() { if (!ctx) return; const t = ctx.currentTime; tone(N(81), t, 0.15, { vol: 0.15 }); tone(N(88), t + 0.1, 0.3, { vol: 0.15 }); },
  sparkle() { if (!ctx) return; const t = ctx.currentTime; [96, 100, 103, 108].forEach((n, i) => tone(N(n), t + i * 0.04, 0.2, { type: 'sine', vol: 0.08 })); },
  notify() { if (!ctx) return; const t = ctx.currentTime; tone(N(79), t, 0.12, { vol: 0.14 }); tone(N(86), t + 0.1, 0.2, { vol: 0.14 }); },
  chest() { if (!ctx) return; const t = ctx.currentTime; noise(t, 0.2, { vol: 0.15, freq: 400, q: 1 }); sfx.great(); },
  tick() { if (!ctx) return; const t = ctx.currentTime; tone(N(91), t, 0.04, { type: 'square', vol: 0.04, filter: 4000 }); },
  go() { if (!ctx) return; const t = ctx.currentTime; tone(N(84), t, 0.3, { type: 'square', vol: 0.07, filter: 4000 }); },
};

// ---------- Voix babillée ----------
export function babble(text, pitch = 1) {
  if (!ctx || !settings.sfx) return;
  const syl = Math.min(14, Math.max(2, Math.round((text.match(/[aeiouyéèêàâîôûù]/gi) || []).length * 0.55)));
  let t = ctx.currentTime + 0.02;
  const base = 330 * pitch;
  const scale = [0, 2, 4, 7, 9, 12];
  for (let i = 0; i < syl; i++) {
    const f = base * Math.pow(2, scale[Math.floor(Math.random() * scale.length)] / 12);
    const o = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(f, t);
    o.frequency.linearRampToValueAtTime(f * (Math.random() < 0.5 ? 1.06 : 0.95), t + 0.06);
    bp.type = 'bandpass';
    bp.frequency.value = 1200 + Math.random() * 900;
    bp.Q.value = 1.6;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
    o.connect(bp).connect(g).connect(sfxGain);
    o.start(t);
    o.stop(t + 0.1);
    t += 0.075 + Math.random() * 0.03;
  }
}

// ---------- Musique générative ----------
const CHORDS = [
  [60, 64, 67, 71], // Cmaj7
  [57, 60, 64, 67], // Am7
  [53, 57, 60, 64], // Fmaj7
  [55, 59, 62, 65], // G7
  [60, 64, 67, 74], // Cadd9
  [52, 55, 59, 62], // Em7
  [53, 57, 60, 67], // F
  [55, 59, 62, 67], // G
];
const PENTA = [0, 2, 4, 7, 9];
let mode = 'island';
let step = 0, nextTime = 0, timer = null, bar = 0;
let melodyCache = [];

export function setMusicMode(m) {
  mode = m;
}

function startMusic() {
  nextTime = ctx.currentTime + 0.1;
  timer = setInterval(schedule, 30);
}

function schedule() {
  if (!ctx || ctx.state !== 'running') return;
  const bpm = mode === 'game' ? 132 : 94;
  const stepDur = 60 / bpm / 2; // croches
  while (nextTime < ctx.currentTime + 0.15) {
    playStep(step, nextTime, stepDur);
    nextTime += stepDur;
    step++;
    if (step % 8 === 0) bar++;
  }
}

function playStep(s, t, d) {
  const inBar = s % 8;
  const chord = CHORDS[bar % CHORDS.length];
  const out = musicGain;
  // Nappe douce au début de chaque mesure
  if (inBar === 0) {
    chord.forEach((n, i) => tone(N(n), t + i * 0.012, d * 8.2, { type: 'triangle', vol: 0.035, attack: 0.25, out, filter: 1400 }));
    tone(N(chord[0] - 24), t, d * 3.5, { type: 'sine', vol: 0.16, attack: 0.02, out });
    // nouvelle phrase mélodique toutes les 2 mesures
    if (bar % 2 === 0) melodyCache = makePhrase(chord);
  }
  if (inBar === 4) tone(N(chord[0] - 24 + 7), t, d * 3, { type: 'sine', vol: 0.12, attack: 0.02, out });
  // Mélodie type marimba
  const note = melodyCache[(bar % 2) * 8 + inBar];
  if (note) {
    tone(N(note), t, d * 2.2, { type: 'sine', vol: 0.09, attack: 0.004, out });
    tone(N(note + 12), t, d * 0.8, { type: 'sine', vol: 0.025, attack: 0.002, out });
  }
  // Petit shaker
  if (inBar % 2 === 1) noise(t, 0.05, { vol: mode === 'game' ? 0.05 : 0.025, freq: 8000, q: 0.8, out });
  if (mode === 'game' && inBar % 4 === 0) tone(80, t, 0.18, { type: 'sine', vol: 0.25, glide: 0.4, out });
}

function makePhrase(chord) {
  const root = 72;
  const arr = [];
  let idx = Math.floor(Math.random() * PENTA.length);
  for (let i = 0; i < 16; i++) {
    const rest = Math.random() < (mode === 'game' ? 0.25 : 0.45);
    if (rest) { arr.push(0); continue; }
    idx = Math.max(0, Math.min(PENTA.length * 2 - 1, idx + Math.floor(Math.random() * 5) - 2));
    const oct = Math.floor(idx / PENTA.length);
    let n = root + PENTA[idx % PENTA.length] + oct * 12 - 12;
    if (i % 4 === 0) n = chord[1 + Math.floor(Math.random() * 3)] + 12;
    arr.push(n);
  }
  return arr;
}
