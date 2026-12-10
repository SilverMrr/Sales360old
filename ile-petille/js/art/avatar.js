// =============================================================
//  Dessin des personnages en SVG (style illustré pastel)
//  viewBox 0 0 200 260 — tête ronde géante, petit corps
// =============================================================
import { ITEMS } from '../content/items.js';
import { darken, lighten } from '../util.js';

let counter = 0;
const OUT = 2.6; // épaisseur du contour

const ARMS = {
  down: { l: 'M73,166 Q58,182 60,200', r: 'M127,166 Q142,182 140,200', hl: [60, 202], hr: [140, 202] },
  wave: { l: 'M73,166 Q58,182 60,200', r: 'M127,164 Q150,150 154,126', hl: [60, 202], hr: [154, 122] },
  cheer: { l: 'M73,164 Q50,150 46,126', r: 'M127,164 Q150,150 154,126', hl: [46, 122], hr: [154, 122] },
  hold: { l: 'M73,166 Q62,188 86,194', r: 'M127,166 Q138,188 114,194', hl: [88, 194], hr: [112, 194] },
  eat: { l: 'M73,166 Q58,182 60,200', r: 'M127,166 Q146,160 124,140', hl: [60, 202], hr: [122, 140] },
};

// ---------- Cheveux ----------
// back = derrière la tête ; front = devant (frange)
const HAIR = {
  court: {
    front: 'M34,112 C26,64 52,30 100,30 C150,30 176,62 166,112 C162,100 158,92 152,86 C146,95 136,95 128,85 C120,95 106,95 98,83 C90,94 74,95 66,85 C57,93 46,100 34,112 Z',
  },
  carre: {
    back: 'M32,100 C28,50 60,26 100,26 C140,26 172,50 168,100 L172,158 C172,168 160,172 150,168 L50,168 C40,172 28,168 28,158 Z',
    front: 'M36,106 C30,58 58,30 100,30 C142,30 170,58 164,106 C162,94 160,88 156,84 Q128,94 100,86 Q72,94 44,84 C40,88 38,94 36,106 Z',
  },
  long: {
    back: 'M32,96 C28,46 60,24 100,24 C140,24 172,46 168,96 L176,206 C176,217 164,221 154,215 L46,215 C36,221 24,217 24,206 Z',
    front: 'M34,112 C28,58 58,28 100,28 C144,28 172,58 166,112 C160,90 148,78 130,72 C112,81 84,87 58,84 C48,90 40,99 34,112 Z',
    extra: 'M38,104 C30,132 30,160 40,188 C44,192 52,190 52,184 C46,160 46,132 52,106 Z M162,104 C170,132 170,160 160,188 C156,192 148,190 148,184 C154,160 154,132 148,106 Z',
  },
  chignon: {
    bun: [100, 22, 22],
    front: 'M38,106 C32,56 62,30 100,30 C138,30 168,56 162,106 C156,82 140,64 100,62 C60,64 44,82 38,106 Z',
  },
  pics: {
    front: 'M34,112 L28,72 L46,64 L42,40 L66,44 L70,20 L92,34 L104,12 L118,34 L138,20 L142,44 L162,40 L158,64 L174,72 L166,112 C160,98 152,92 146,90 L138,98 L128,88 L116,98 L104,86 L92,98 L80,88 L70,98 L60,90 C50,94 40,102 34,112 Z',
  },
  couettes: {
    tails: true,
    front: 'M36,108 C30,58 60,30 100,30 C140,30 170,58 164,108 C160,92 150,80 136,74 C124,83 110,85 100,74 C90,85 76,83 64,74 C50,80 40,92 36,108 Z',
  },
  queue: {
    back: 'M142,48 C192,46 200,112 182,164 C176,180 162,176 166,160 C178,116 170,82 142,72 Z',
    front: 'M34,112 C26,62 54,30 102,30 C150,30 176,62 166,112 C162,98 156,88 146,80 C126,86 100,84 80,74 C66,84 46,96 34,112 Z',
  },
  rase: {
    front: 'M40,98 C38,54 66,36 100,36 C134,36 162,54 160,98 C152,82 132,72 100,72 C68,72 48,82 40,98 Z',
    thin: true,
  },
  meche: {
    front: 'M34,112 C26,60 56,28 104,28 C150,28 176,62 166,112 C162,98 158,88 150,82 C132,86 98,98 62,102 C50,104 40,108 34,112 Z',
  },
  boucle: { curls: true },
};

const CURLS = [
  [100, 34, 26], [72, 38, 24], [128, 38, 24], [50, 56, 22], [150, 56, 22], [38, 82, 19], [162, 82, 19],
  [36, 104, 14], [164, 104, 14], [84, 58, 18], [116, 58, 18], [100, 56, 18], [62, 72, 15], [138, 72, 15],
];

function hairSvg(look, p) {
  const h = HAIR[look.hair] || HAIR.court;
  const c = look.hairColor || '#6B4B3E';
  const o = darken(c, 0.38);
  const fill = `url(#${p}hg)`;
  let back = '', front = '';
  if (h.back) back += `<path d="${h.back}" fill="${fill}" stroke="${o}" stroke-width="${OUT}" stroke-linejoin="round"/>`;
  if (h.tails) {
    back += `<g fill="${fill}" stroke="${o}" stroke-width="${OUT}">
      <ellipse cx="26" cy="132" rx="18" ry="32" transform="rotate(18 26 132)"/>
      <ellipse cx="174" cy="132" rx="18" ry="32" transform="rotate(-18 174 132)"/></g>
      <circle cx="40" cy="104" r="7" fill="#FF6B9A" stroke="${darken('#FF6B9A', .35)}" stroke-width="2"/>
      <circle cx="160" cy="104" r="7" fill="#FF6B9A" stroke="${darken('#FF6B9A', .35)}" stroke-width="2"/>`;
  }
  if (h.bun) {
    const [x, y, r] = h.bun;
    back += `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${o}" stroke-width="${OUT}"/>
      <path d="M${x - 14},${y + 16} Q${x},${y + 24} ${x + 14},${y + 16}" stroke="#FF8FB1" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  }
  if (h.curls) {
    front += `<g stroke="${o}" stroke-width="${OUT * 2}" fill="${o}">${CURLS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
      <g fill="${fill}">${CURLS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
      <g fill="${lighten(c, .3)}" opacity=".35">${CURLS.slice(0, 5).map(([x, y, r]) => `<circle cx="${x - r * .3}" cy="${y - r * .4}" r="${r * .26}"/>`).join('')}</g>`;
  } else {
    front += `<path d="${h.front}" fill="${fill}" stroke="${o}" stroke-width="${OUT}" stroke-linejoin="round" ${h.thin ? 'opacity=".92"' : ''}/>`;
    if (h.extra) front += `<path d="${h.extra}" fill="${fill}" stroke="${o}" stroke-width="${OUT}" stroke-linejoin="round"/>`;
    if (!h.thin) front += `<path d="M60,52 Q76,40 96,38" stroke="#fff" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M112,38 Q120,38 126,40" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  }
  return { back, front };
}

// ---------- Yeux & bouche selon l'expression ----------
function eyesSvg(expr, look) {
  const ec = look.eyeColor || '#3D2C5E';
  const base = (x, s = 1) => `
    <ellipse cx="${x}" cy="110" rx="${7.6 * s}" ry="${9.8 * s}" fill="${ec}"/>
    <ellipse cx="${x}" cy="${110 + 4 * s}" rx="${5 * s}" ry="${4 * s}" fill="${lighten(ec, .25)}" opacity=".7"/>
    <circle cx="${x + 2.6 * s}" cy="${106 - 0.5 * s}" r="${3.1 * s}" fill="#fff"/>
    <circle cx="${x - 2.4 * s}" cy="${114}" r="${1.4 * s}" fill="#fff" opacity=".9"/>`;
  const arcUp = (x) => `<path d="M${x - 8},113 Q${x},102 ${x + 8},113" stroke="${ec}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const arcDown = (x) => `<path d="M${x - 8},108 Q${x},116 ${x + 8},108" stroke="${ec}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const heart = (x) => `<path transform="translate(${x - 10} 100) scale(1)" d="M10,18 C2,12 -1,6 3,2.5 C6,0 9,1.5 10,4 C11,1.5 14,0 17,2.5 C21,6 18,12 10,18 Z" fill="#FF4F86" stroke="${darken('#FF4F86', .3)}" stroke-width="1.5"/><circle cx="${x - 4}" cy="104" r="1.8" fill="#fff"/>`;
  const star = (x) => `<path transform="translate(${x} 110)" d="M0,-10 L3,-3 L10,-3 L4.5,1.8 L6.5,9 L0,4.8 L-6.5,9 L-4.5,1.8 L-10,-3 L-3,-3 Z" fill="#FFD23F" stroke="${darken('#FFD23F', .35)}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const look2 = (x, dx, dy) => `<ellipse cx="${x}" cy="110" rx="7.6" ry="9.8" fill="${ec}"/><circle cx="${x + dx}" cy="${106 + dy}" r="3.1" fill="#fff"/>`;
  switch (expr) {
    case 'joy': return `<g class="eyes">${arcUp(78)}${arcUp(122)}</g>`;
    case 'sleepy': return `<g>${arcDown(78)}${arcDown(122)}</g>`;
    case 'love': return `<g class="eyes">${heart(78)}${heart(122)}</g>`;
    case 'star': return `<g class="eyes">${star(78)}${star(122)}</g>`;
    case 'surprised': return `<g class="eyes"><circle cx="78" cy="109" r="9.5" fill="#fff" stroke="${ec}" stroke-width="3"/><circle cx="78" cy="109" r="4.5" fill="${ec}"/><circle cx="122" cy="109" r="9.5" fill="#fff" stroke="${ec}" stroke-width="3"/><circle cx="122" cy="109" r="4.5" fill="${ec}"/></g>`;
    case 'sad': return `<g class="eyes">${base(78, .9)}${base(122, .9)}</g>`;
    case 'think': return `<g class="eyes">${look2(78, 3, -3)}${look2(122, 3, -3)}</g>`;
    case 'shy': return `<g class="eyes">${look2(78, -2, 3)}${look2(122, -2, 3)}</g>`;
    case 'angry': return `<g class="eyes">${base(78, .85)}${base(122, .85)}</g>`;
    default: return `<g class="eyes">${base(78)}${base(122)}</g>`;
  }
}

function mouthSvg(expr) {
  const plum = '#5A2D4E';
  switch (expr) {
    case 'happy': case 'love': case 'star':
      return `<path d="M89,129 Q100,146 111,129 Z" fill="${plum}" stroke="${plum}" stroke-width="2.4" stroke-linejoin="round"/><path d="M94,137 Q100,143 106,137 Q100,134 94,137Z" fill="#FF7A9C"/>`;
    case 'joy':
      return `<path d="M86,127 Q100,152 114,127 Z" fill="${plum}" stroke="${plum}" stroke-width="2.4" stroke-linejoin="round"/><path d="M92,139 Q100,147 108,139 Q100,135 92,139Z" fill="#FF7A9C"/><path d="M89,128 L111,128 L110,131 L90,131Z" fill="#fff"/>`;
    case 'sad':
      return `<path d="M91,138 Q100,130 109,138" stroke="${plum}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    case 'angry':
      return `<path d="M90,137 Q95,132 100,136 Q105,140 110,134" stroke="${plum}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    case 'surprised':
      return `<ellipse cx="100" cy="135" rx="6" ry="7.5" fill="${plum}"/>`;
    case 'sleepy':
      return `<ellipse cx="100" cy="135" rx="4" ry="3.5" fill="${plum}"/>`;
    case 'hungry':
      return `<path d="M90,130 Q100,142 110,130 Z" fill="${plum}" stroke="${plum}" stroke-width="2.4" stroke-linejoin="round"/><path d="M108,134 Q111,142 108,146 Q105,142 108,134Z" fill="#8FD3FF" stroke="#5BB4E8" stroke-width="1"/>`;
    case 'think':
      return `<path d="M92,135 Q96,131 100,135 Q104,139 108,135" stroke="${plum}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'shy':
      return `<path d="M95,134 Q100,138 105,134" stroke="${plum}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    default:
      return `<path d="M91,131 Q100,140 109,131" stroke="${plum}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  }
}

function browsSvg(expr, look) {
  const c = darken(look.hairColor || '#6B4B3E', .3);
  const w = 'stroke-width="3.6" fill="none" stroke-linecap="round"';
  switch (expr) {
    case 'angry': return `<path d="M68,90 L87,97" stroke="${c}" ${w}/><path d="M132,90 L113,97" stroke="${c}" ${w}/>`;
    case 'sad': return `<path d="M68,96 Q76,92 86,89" stroke="${c}" ${w}/><path d="M132,96 Q124,92 114,89" stroke="${c}" ${w}/>`;
    case 'surprised': return `<path d="M68,88 Q77,81 86,86" stroke="${c}" ${w}/><path d="M114,86 Q123,81 132,88" stroke="${c}" ${w}/>`;
    case 'think': return `<path d="M68,94 Q77,90 86,93" stroke="${c}" ${w}/><path d="M114,90 Q123,86 132,91" stroke="${c}" ${w}/>`;
    default: return `<path d="M69,94 Q77,89 86,92" stroke="${c}" ${w}/><path d="M114,92 Q123,89 131,94" stroke="${c}" ${w}/>`;
  }
}

function extrasSvg(expr) {
  switch (expr) {
    case 'sad': return `<path d="M66,120 Q62,130 66,134 Q70,130 66,120Z" fill="#8FD3FF" stroke="#5BB4E8" stroke-width="1.2"/>`;
    case 'angry': return `<g transform="translate(146 62)" stroke="#FF4D6D" stroke-width="3.4" stroke-linecap="round" fill="none"><path d="M-8,-2 Q-2,-2 -2,-8"/><path d="M8,-2 Q2,-2 2,-8"/><path d="M-8,2 Q-2,2 -2,8"/><path d="M8,2 Q2,2 2,8"/></g>`;
    case 'think': return `<path d="M150,70 Q156,80 150,84 Q144,80 150,70Z" fill="#9AD8FF" opacity=".9"/>`;
    default: return '';
  }
}

// ---------- Hauts ----------
function patternDef(p, it) {
  if (!it.pattern) return '';
  const c2 = it.color2 || '#fff';
  const id = `${p}pt`;
  switch (it.pattern) {
    case 'stripes': return `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="6" fill="${c2}"/></pattern>`;
    case 'dots': return `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.6" fill="${c2}"/><circle cx="11" cy="11" r="2.6" fill="${c2}"/></pattern>`;
    case 'stars': return `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse"><path transform="translate(7 7) scale(.55)" d="M0,-10 L3,-3 L10,-3 L4.5,1.8 L6.5,9 L0,4.8 L-6.5,9 L-4.5,1.8 L-10,-3 L-3,-3 Z" fill="${c2}"/><circle cx="17" cy="17" r="1.6" fill="${c2}"/></pattern>`;
    case 'hearts': return `<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse"><path transform="translate(3 3) scale(.55)" d="M10,18 C2,12 -1,6 3,2.5 C6,0 9,1.5 10,4 C11,1.5 14,0 17,2.5 C21,6 18,12 10,18 Z" fill="${c2}"/></pattern>`;
    case 'flowers': return `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse"><g transform="translate(8 8)" fill="${c2}"><circle cx="0" cy="-4" r="3"/><circle cx="4" cy="0" r="3"/><circle cx="0" cy="4" r="3"/><circle cx="-4" cy="0" r="3"/></g><circle cx="8" cy="8" r="2" fill="#FF6B6B"/><circle cx="19" cy="19" r="2" fill="${c2}"/></pattern>`;
    default: return '';
  }
}

const BODY = 'M70,166 C70,152 82,146 100,146 C118,146 130,152 130,166 L136,212 C136,221 126,225 100,225 C74,225 64,221 64,212 Z';
const DRESS = 'M74,160 C74,150 84,146 100,146 C116,146 126,150 126,160 L144,214 C144,223 128,227 100,227 C72,227 56,223 56,214 Z';

function topSvg(it, p) {
  const c = it.color, o = darken(c, .38), c2 = it.color2 || '#fff';
  const fill = `url(#${p}tg)`;
  const shape = it.style === 'robe' ? DRESS : BODY;
  let s = `<path d="${shape}" fill="${fill}" stroke="${o}" stroke-width="${OUT}" stroke-linejoin="round"/>`;
  if (it.pattern) s += `<path d="${shape}" fill="url(#${p}pt)" opacity=".9"/>`;
  // reflets doux
  s += `<path d="M78,162 Q80,190 76,212" stroke="#fff" stroke-opacity=".25" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  switch (it.style) {
    case 'tee':
      s += `<path d="M88,148 Q100,158 112,148" stroke="${o}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      break;
    case 'hoodie':
      s += `<path d="M80,150 Q100,170 120,150" fill="${darken(c, .08)}" stroke="${o}" stroke-width="2.2"/>
        <path d="M94,158 L92,178 M106,158 L108,178" stroke="${c2 === '#fff' ? '#FFFFFF' : c2}" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="92" cy="180" r="2.4" fill="#fff"/><circle cx="108" cy="180" r="2.4" fill="#fff"/>
        <path d="M82,196 L118,196 L114,212 L86,212 Z" fill="${darken(c, .07)}" stroke="${o}" stroke-width="2" stroke-linejoin="round"/>`;
      break;
    case 'pull':
      s += `<path d="M86,148 Q100,160 114,148" stroke="${o}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>
        <path d="M66,214 Q100,222 134,214" stroke="${darken(c, .12)}" stroke-width="5" fill="none" opacity=".7"/>`;
      break;
    case 'robe':
      s += `<path d="M84,150 Q100,162 116,150" stroke="${o}" stroke-width="2.4" fill="none"/>
        <path d="M78,184 Q100,190 122,184" stroke="${darken(c, .15)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      break;
    case 'chemise':
      s += `<path d="M86,148 L100,164 L114,148 L108,146 L100,156 L92,146 Z" fill="#fff" stroke="${o}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M100,164 L100,222" stroke="${o}" stroke-width="1.8" opacity=".6"/>
        <circle cx="100" cy="176" r="2.2" fill="${o}"/><circle cx="100" cy="192" r="2.2" fill="${o}"/><circle cx="100" cy="208" r="2.2" fill="${o}"/>`;
      break;
    case 'salopette':
      s += `<path d="M78,182 L122,182 L134,212 C134,221 124,225 100,225 C76,225 66,221 66,212 Z" fill="${c2}" stroke="${darken(c2, .38)}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M82,182 L84,152 M118,182 L116,152" stroke="${c2}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="84" cy="184" r="3" fill="#FFD23F"/><circle cx="116" cy="184" r="3" fill="#FFD23F"/>
        <rect x="90" y="190" width="20" height="14" rx="4" fill="${darken(c2, .1)}"/>`;
      break;
    case 'veste':
      s += `<path d="M90,148 L100,224 L110,148 Z" fill="${c2}"/>
        <path d="M86,148 L98,190 L88,190 L78,160 Z M114,148 L102,190 L112,190 L122,160 Z" fill="${darken(c, .1)}" stroke="${o}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="96" cy="204" r="2.4" fill="${o}"/>`;
      break;
    case 'tablier':
      s += `<path d="M80,170 L120,170 L124,222 C112,226 88,226 76,222 Z" fill="${c2}" stroke="${darken(c2, .3)}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M84,170 L88,150 M116,170 L112,150" stroke="${c2}" stroke-width="4" stroke-linecap="round"/>
        <rect x="90" y="190" width="20" height="12" rx="3" fill="${darken(c2, .08)}"/>`;
      break;
  }
  return s;
}

// ---------- Chapeaux ----------
function hatSvg(it) {
  const c = it.color, o = darken(c, .38), c2 = it.color2 || '#fff';
  const st = `stroke="${o}" stroke-width="${OUT}" stroke-linejoin="round"`;
  switch (it.style) {
    case 'casquette':
      return `<path d="M42,80 C42,30 158,30 158,80 Z" fill="${c}" ${st}/>
        <path d="M58,52 Q78,38 100,38" stroke="#fff" stroke-opacity=".4" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M40,80 Q100,94 172,74 Q178,84 164,90 Q100,102 38,90 Z" fill="${darken(c, .12)}" ${st}/>
        <circle cx="100" cy="34" r="5" fill="${darken(c, .1)}" ${st}/>`;
    case 'bonnet':
      return `<circle cx="100" cy="22" r="13" fill="#fff" stroke="${darken('#ffffff', .25)}" stroke-width="2.4"/>
        <path d="M38,86 C36,26 164,26 162,86 Z" fill="${c}" ${st}/>
        <rect x="34" y="74" width="132" height="22" rx="11" fill="${darken(c, .1)}" ${st}/>
        <path d="M52,76 L52,94 M66,76 L66,94 M80,76 L80,94 M94,76 L94,94 M108,76 L108,94 M122,76 L122,94 M136,76 L136,94 M150,76 L150,94" stroke="${darken(c, .25)}" stroke-width="2" opacity=".5"/>`;
    case 'beret':
      return `<ellipse cx="94" cy="50" rx="64" ry="24" transform="rotate(-8 94 50)" fill="${c}" ${st}/>
        <path d="M96,26 L98,16" stroke="${o}" stroke-width="5" stroke-linecap="round"/>
        <path d="M58,44 Q80,32 104,32" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'fleurs': {
      const cols = ['#FF8FAB', '#FFD23F', '#9ED8FF', '#B79CFF', '#FF9F68', '#8EE3B8', '#FF8FAB'];
      const pts = [[44, 70], [58, 52], [78, 42], [100, 38], [122, 42], [142, 52], [156, 70]];
      return `<path d="M42,74 Q100,24 158,74" stroke="#6FCF97" stroke-width="5" fill="none" stroke-linecap="round"/>` +
        pts.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g fill="${cols[i]}" stroke="${darken(cols[i], .3)}" stroke-width="1.5"><circle cx="0" cy="-6" r="5.5"/><circle cx="6" cy="0" r="5.5"/><circle cx="0" cy="6" r="5.5"/><circle cx="-6" cy="0" r="5.5"/></g><circle r="3.6" fill="#FFE066"/></g>`).join('');
    }
    case 'paille':
      return `<ellipse cx="100" cy="62" rx="94" ry="22" fill="${c}" ${st}/>
        <path d="M52,62 C52,14 148,14 148,62 Z" fill="${lighten(c, .1)}" ${st}/>
        <path d="M52,54 Q100,66 148,54 L148,62 Q100,74 52,62 Z" fill="${c2}" stroke="${darken(c2, .3)}" stroke-width="2"/>
        <path d="M30,64 Q100,80 170,64" stroke="${darken(c, .15)}" stroke-width="2" fill="none" opacity=".6"/>`;
    case 'noeud':
      return `<g transform="translate(138 44) rotate(14)"><path d="M0,0 L-24,-16 Q-30,0 -24,16 Z" fill="${c}" ${st}/><path d="M0,0 L24,-16 Q30,0 24,16 Z" fill="${c}" ${st}/><circle r="8" fill="${darken(c, .1)}" ${st}/><circle cx="-14" cy="-4" r="3" fill="#fff" opacity=".5"/></g>`;
    case 'couronne':
      return `<path d="M56,62 L52,24 L76,44 L100,16 L124,44 L148,24 L144,62 Z" fill="${c}" ${st}/>
        <circle cx="100" cy="46" r="6" fill="#FF4F86" stroke="${darken('#FF4F86', .3)}" stroke-width="2"/>
        <circle cx="74" cy="52" r="4" fill="#4D96FF"/><circle cx="126" cy="52" r="4" fill="#4D96FF"/>
        <path d="M62,40 L66,58" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>`;
    case 'casque':
      return `<path d="M36,104 C30,30 170,30 164,104" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="M36,104 C30,30 170,30 164,104" stroke="${o}" stroke-width="2" fill="none" opacity=".5"/>
        <rect x="24" y="92" width="24" height="36" rx="12" fill="${c}" ${st}/>
        <rect x="152" y="92" width="24" height="36" rx="12" fill="${c}" ${st}/>
        <rect x="29" y="99" width="8" height="22" rx="4" fill="${lighten(c, .4)}"/>`;
    case 'chat':
      return `<path d="M44,66 L42,22 L78,46 Z" fill="${c}" ${st}/><path d="M49,56 L48,32 L68,46 Z" fill="${lighten(c, .45)}"/>
        <path d="M156,66 L158,22 L122,46 Z" fill="${c}" ${st}/><path d="M151,56 L152,32 L132,46 Z" fill="${lighten(c, .45)}"/>`;
    case 'sorcier':
      return `<ellipse cx="100" cy="62" rx="84" ry="16" fill="${c}" ${st}/>
        <path d="M58,60 Q80,-10 132,-4 Q118,10 142,60 Z" fill="${c}" ${st}/>
        <path d="M62,52 Q100,60 140,52 L141,60 Q100,68 60,60 Z" fill="${c2}"/>
        <path d="M104,20 l3,6 6,1 -5,4 1,6 -5,-3 -5,3 1,-6 -5,-4 6,-1z" fill="${c2}"/>`;
    default: return '';
  }
}

function glassesSvg(it) {
  const c = it.color;
  switch (it.style) {
    case 'rondes':
      return `<g fill="#fff" fill-opacity=".18" stroke="${c}" stroke-width="3"><circle cx="78" cy="110" r="14"/><circle cx="122" cy="110" r="14"/></g><path d="M92,108 Q100,103 108,108" stroke="${c}" stroke-width="3" fill="none"/><path d="M64,106 L40,102 M136,106 L160,102" stroke="${c}" stroke-width="3"/>`;
    case 'solaires':
      return `<g fill="${c}" stroke="#111" stroke-width="2"><rect x="60" y="99" width="34" height="24" rx="10"/><rect x="106" y="99" width="34" height="24" rx="10"/></g><path d="M94,106 L106,106" stroke="#111" stroke-width="3"/><path d="M66,104 L80,104" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/><path d="M112,104 L126,104" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>`;
    case 'coeur': {
      const h = (x) => `<path transform="translate(${x - 17} 96) scale(1.7)" d="M10,18 C2,12 -1,6 3,2.5 C6,0 9,1.5 10,4 C11,1.5 14,0 17,2.5 C21,6 18,12 10,18 Z" fill="${c}" fill-opacity=".55" stroke="${darken(c, .3)}" stroke-width="1.4"/>`;
      return h(78) + h(122) + `<path d="M93,106 L107,106" stroke="${darken(c, .3)}" stroke-width="2.5"/>`;
    }
    case 'etoile': {
      const s = (x) => `<path transform="translate(${x} 110) scale(1.6)" d="M0,-10 L3,-3 L10,-3 L4.5,1.8 L6.5,9 L0,4.8 L-6.5,9 L-4.5,1.8 L-10,-3 L-3,-3 Z" fill="${c}" fill-opacity=".6" stroke="${darken(c, .35)}" stroke-width="1.2" stroke-linejoin="round"/>`;
      return s(78) + s(122);
    }
    default: return '';
  }
}

function neckSvg(it) {
  const c = it.color, o = darken(c, .35), c2 = it.color2 || '#fff';
  switch (it.style) {
    case 'echarpe':
      return `<path d="M72,152 Q100,166 128,152 L130,162 Q100,178 70,162 Z" fill="${c}" stroke="${o}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M110,164 L116,196 L104,198 L100,166 Z" fill="${c}" stroke="${o}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M76,156 L124,156 M104,184 L114,183" stroke="${c2}" stroke-width="3" opacity=".8"/>`;
    case 'papillon':
      return `<g transform="translate(100 156)"><path d="M0,0 L-16,-9 Q-19,0 -16,9 Z" fill="${c}" stroke="${o}" stroke-width="2"/><path d="M0,0 L16,-9 Q19,0 16,9 Z" fill="${c}" stroke="${o}" stroke-width="2"/><circle r="4.5" fill="${darken(c, .1)}" stroke="${o}" stroke-width="2"/></g>`;
    case 'collier':
      return `<g fill="${c}" stroke="${darken(c, .25)}" stroke-width="1.4">${[...Array(9)].map((_, i) => { const a = Math.PI * (0.15 + 0.7 * i / 8); return `<circle cx="${100 - Math.cos(a) * 28}" cy="${152 + Math.sin(a) * 14}" r="3.6"/>`; }).join('')}</g>`;
    case 'bandana':
      return `<path d="M74,152 Q100,162 126,152 L100,182 Z" fill="${c}" stroke="${o}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="96" cy="162" r="2" fill="#fff"/><circle cx="106" cy="160" r="2" fill="#fff"/><circle cx="100" cy="170" r="2" fill="#fff"/>`;
    default: return '';
  }
}

// =============================================================
//  API
// =============================================================
// char : { look:{...}, outfit:{top, hat, glasses, neck} }
// opts : { expr, pose, crop:'full'|'head'|'bust', cls }
export function avatar(char, opts = {}) {
  const look = char.look || {};
  const outfit = char.outfit || {};
  const expr = opts.expr || 'neutral';
  const pose = opts.pose || 'down';
  const p = `a${++counter}_`;
  const skin = look.skin || '#FCD7BC';
  const so = darken(skin, .32);
  const top = ITEMS[outfit.top] || { style: 'tee', color: '#9ED8FF' };
  const hat = ITEMS[outfit.hat];
  const glasses = ITEMS[outfit.glasses];
  const neck = ITEMS[outfit.neck];
  const pants = look.pants || '#5B6C9A';
  const shoes = look.shoes || '#FF6B6B';
  const hair = hairSvg(look, p);
  const arms = ARMS[pose] || ARMS.down;
  const sleeve = top.style === 'salopette' ? top.color : top.color;
  const so2 = darken(sleeve, .38);

  const viewBox = opts.crop === 'head' ? '22 8 156 158' : opts.crop === 'bust' ? '10 0 180 210' : '0 0 200 260';
  const legsY = top.style === 'robe' ? 218 : 212;

  return `<svg class="av ${opts.cls || ''}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="${p}sk" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${lighten(skin, .3)}"/><stop offset=".55" stop-color="${skin}"/><stop offset="1" stop-color="${darken(skin, .1)}"/></radialGradient>
    <linearGradient id="${p}hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lighten(look.hairColor || '#6B4B3E', .22)}"/><stop offset=".6" stop-color="${look.hairColor || '#6B4B3E'}"/><stop offset="1" stop-color="${darken(look.hairColor || '#6B4B3E', .15)}"/></linearGradient>
    <linearGradient id="${p}tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lighten(top.color, .14)}"/><stop offset="1" stop-color="${darken(top.color, .1)}"/></linearGradient>
    ${patternDef(p, top)}
  </defs>
  ${opts.crop ? '' : `<ellipse class="av-shadow" cx="100" cy="246" rx="46" ry="8" fill="#3D2C5E" opacity=".16"/>`}
  <g class="av-body">
    ${hair.back}
    <g class="av-legs">
      <rect x="80" y="${legsY}" width="17" height="${238 - legsY}" rx="8" fill="${pants}" stroke="${darken(pants, .35)}" stroke-width="2.2"/>
      <rect x="103" y="${legsY}" width="17" height="${238 - legsY}" rx="8" fill="${pants}" stroke="${darken(pants, .35)}" stroke-width="2.2"/>
      <ellipse cx="87" cy="240" rx="13" ry="7.5" fill="${shoes}" stroke="${darken(shoes, .35)}" stroke-width="2.2"/>
      <ellipse cx="113" cy="240" rx="13" ry="7.5" fill="${shoes}" stroke="${darken(shoes, .35)}" stroke-width="2.2"/>
    </g>
    ${topSvg(top, p)}
    <g class="av-arms">
      <path d="${arms.l}" stroke="${so2}" stroke-width="${15 + OUT * 2}" fill="none" stroke-linecap="round"/>
      <path d="${arms.r}" stroke="${so2}" stroke-width="${15 + OUT * 2}" fill="none" stroke-linecap="round"/>
      <path d="${arms.l}" stroke="${sleeve}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="${arms.r}" stroke="${sleeve}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <circle cx="${arms.hl[0]}" cy="${arms.hl[1]}" r="8.5" fill="${skin}" stroke="${so}" stroke-width="2.2"/>
      <circle cx="${arms.hr[0]}" cy="${arms.hr[1]}" r="8.5" fill="${skin}" stroke="${so}" stroke-width="2.2"/>
    </g>
    ${neck ? neckSvg(neck) : ''}
    <ellipse cx="100" cy="152" rx="30" ry="7" fill="${darken(top.color, .3)}" opacity=".28"/>
    <g class="av-head">
      <circle cx="40" cy="113" r="11" fill="${skin}" stroke="${so}" stroke-width="2.4"/>
      <circle cx="160" cy="113" r="11" fill="${skin}" stroke="${so}" stroke-width="2.4"/>
      <circle cx="41" cy="114" r="5" fill="${darken(skin, .12)}" opacity=".6"/>
      <circle cx="159" cy="114" r="5" fill="${darken(skin, .12)}" opacity=".6"/>
      <ellipse cx="100" cy="100" rx="62" ry="58" fill="url(#${p}sk)" stroke="${so}" stroke-width="${OUT}"/>
      <ellipse cx="68" cy="127" rx="11" ry="6.5" fill="${look.blush || '#FF8FAB'}" opacity="${expr === 'shy' || expr === 'love' ? .8 : .45}"/>
      <ellipse cx="132" cy="127" rx="11" ry="6.5" fill="${look.blush || '#FF8FAB'}" opacity="${expr === 'shy' || expr === 'love' ? .8 : .45}"/>
      ${look.freckles ? `<g fill="${darken(skin, .3)}" opacity=".55"><circle cx="62" cy="121" r="1.6"/><circle cx="68" cy="118" r="1.6"/><circle cx="72" cy="123" r="1.6"/><circle cx="128" cy="123" r="1.6"/><circle cx="132" cy="118" r="1.6"/><circle cx="138" cy="121" r="1.6"/></g>` : ''}
      <ellipse cx="100" cy="121" rx="2.6" ry="1.8" fill="${darken(skin, .25)}" opacity=".55"/>
      ${eyesSvg(expr, look)}
      ${mouthSvg(expr)}
      ${hair.front}
      ${browsSvg(expr, look)}
      ${look.beard ? `<path d="M70,132 Q100,166 130,132 Q122,152 100,156 Q78,152 70,132Z" fill="${look.hairColor}" opacity=".85"/>` : ''}
      ${glasses ? glassesSvg(glasses) : ''}
      ${hat ? hatSvg(hat) : ''}
      ${extrasSvg(expr)}
    </g>
  </g>
</svg>`;
}

// Icône d'objet (emoji dans un médaillon) ou mini-vêtement
export function itemIcon(id) {
  const it = ITEMS[id];
  if (!it) return '';
  if (it.kind === 'clothes') return clothesIcon(it);
  if (it.kind === 'wallpaper' || it.kind === 'floor') {
    return `<span class="swatch" style="background:linear-gradient(135deg, ${it.c1} 0 50%, ${it.c2} 50% 100%)"></span>`;
  }
  return `<span class="emo">${it.emoji}</span>`;
}

const HAT_VB = {
  casquette: '30 22 152 84', bonnet: '28 4 144 98', beret: '26 8 136 72', fleurs: '30 22 140 62',
  paille: '4 8 192 82', noeud: '96 10 84 70', couronne: '44 8 112 62', casque: '16 20 168 116',
  chat: '34 14 132 60', sorcier: '12 -14 176 96',
};

// Dessine un vêtement seul (pour la boutique / garde-robe)
export function clothesIcon(it) {
  const p = `c${++counter}_`;
  let inner = '', vb = '0 0 200 260';
  if (it.slot === 'top') {
    inner = topSvg(it, p) + `<path d="M73,166 Q58,182 60,200" stroke="${darken(it.color, .38)}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M127,166 Q142,182 140,200" stroke="${darken(it.color, .38)}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M73,166 Q58,182 60,200" stroke="${it.color}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M127,166 Q142,182 140,200" stroke="${it.color}" stroke-width="15" fill="none" stroke-linecap="round"/>`;
    vb = '40 136 120 100';
  } else if (it.slot === 'hat') {
    inner = hatSvg(it);
    vb = HAT_VB[it.style] || '4 -14 192 120';
  } else if (it.slot === 'glasses') {
    inner = glassesSvg(it);
    vb = '50 80 100 60';
  } else if (it.slot === 'neck') {
    inner = neckSvg(it);
    vb = it.style === 'echarpe' ? '62 140 76 64' : '66 140 68 50';
  }
  return `<svg class="cloth" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${p}tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lighten(it.color, .14)}"/><stop offset="1" stop-color="${darken(it.color, .1)}"/></linearGradient>${patternDef(p, it)}</defs>${inner}</svg>`;
}
