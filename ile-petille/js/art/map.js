// =============================================================
//  Carte illustrée de l'île (SVG 800 x 1100)
// =============================================================
import { PLACES } from '../content/places.js';
import { darken, lighten } from '../util.js';

const ISLAND = 'M400,150 C540,140 690,200 718,330 C744,450 700,520 722,640 C746,760 720,900 620,985 C540,1046 260,1050 170,985 C80,915 56,780 84,650 C104,560 60,470 86,350 C112,226 260,160 400,150 Z';
const GRASS = 'M400,184 C530,176 668,228 690,338 C712,448 672,522 692,638 C710,742 690,840 612,880 C522,922 288,926 198,880 C118,840 100,752 114,652 C128,562 92,478 116,362 C138,250 268,192 400,184 Z';

// Générateur pseudo-aléatoire stable (pour que la carte soit toujours la même)
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function tree(x, y, s = 1, hue = 0) {
  const greens = ['#7DD87A', '#8FE0A0', '#6FCF97', '#A3E58A'];
  const g = greens[hue % greens.length];
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="4" rx="26" ry="8" fill="#3D2C5E" opacity=".12"/>
    <rect x="-5" y="-22" width="10" height="26" rx="4" fill="#B67B54" stroke="${darken('#B67B54', .35)}" stroke-width="2"/>
    <circle cx="0" cy="-40" r="28" fill="${g}" stroke="${darken(g, .35)}" stroke-width="2.5"/>
    <circle cx="-16" cy="-30" r="16" fill="${g}" stroke="${darken(g, .35)}" stroke-width="2.5"/>
    <circle cx="16" cy="-30" r="16" fill="${g}" stroke="${darken(g, .35)}" stroke-width="2.5"/>
    <circle cx="0" cy="-40" r="24" fill="${g}"/>
    <circle cx="-9" cy="-50" r="9" fill="${lighten(g, .45)}" opacity=".7"/>
    ${hue % 3 === 0 ? `<circle cx="10" cy="-36" r="3.5" fill="#FF6B8B"/><circle cx="-6" cy="-28" r="3.5" fill="#FF6B8B"/><circle cx="14" cy="-52" r="3.5" fill="#FF6B8B"/>` : ''}
  </g>`;
}

function pine(x, y, s = 1) {
  const g = '#5FC48A';
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="3" rx="18" ry="6" fill="#3D2C5E" opacity=".12"/>
    <rect x="-4" y="-12" width="8" height="15" rx="3" fill="#B67B54"/>
    <path d="M0,-70 L22,-30 L12,-30 L26,-8 L-26,-8 L-12,-30 L-22,-30 Z" fill="${g}" stroke="${darken(g, .35)}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-4,-58 L-12,-38" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

function flower(x, y, c) {
  return `<g transform="translate(${x} ${y})"><circle cx="0" cy="-3.5" r="3.2" fill="${c}"/><circle cx="3.5" cy="0" r="3.2" fill="${c}"/><circle cx="0" cy="3.5" r="3.2" fill="${c}"/><circle cx="-3.5" cy="0" r="3.2" fill="${c}"/><circle r="2.2" fill="#FFE066"/></g>`;
}

const ST = (c, w = 2.6) => `stroke="${darken(c, .4)}" stroke-width="${w}" stroke-linejoin="round"`;

// ---------- Bâtiments (origine = bas-centre) ----------
function residence() {
  const wall = '#FFD6E4', roof = '#FF7FA8';
  let win = '';
  const lit = [1, 0, 1, 1, 0, 1];
  [[-52, -108], [0, -108], [52, -108], [-52, -62], [52, -62]].forEach(([x, y], i) => {
    win += `<g transform="translate(${x} ${y})"><rect x="-15" y="-15" width="30" height="28" rx="8" fill="${lit[i] ? '#FFE9A3' : '#BDE8FF'}" ${ST('#BDE8FF', 2.2)}/><path d="M0,-15 L0,13 M-15,-1 L15,-1" stroke="#fff" stroke-width="3"/><rect x="-18" y="12" width="36" height="7" rx="3.5" fill="#FF9EC4" ${ST('#FF9EC4', 1.8)}/><circle cx="-8" cy="11" r="3" fill="#FF5C8A"/><circle cx="2" cy="10" r="3" fill="#FFD23F"/><circle cx="10" cy="11" r="3" fill="#7FD68B"/></g>`;
  });
  return `<g>
    <ellipse cx="0" cy="4" rx="96" ry="14" fill="#3D2C5E" opacity=".14"/>
    <rect x="44" y="-188" width="18" height="36" rx="4" fill="#E8A0B8" ${ST('#E8A0B8')}/>
    <rect x="-80" y="-138" width="160" height="140" rx="14" fill="${wall}" ${ST(wall)}/>
    <rect x="-80" y="-24" width="160" height="26" rx="6" fill="${darken(wall, .06)}"/>
    <path d="M-96,-132 Q-96,-142 -86,-146 L-8,-190 Q0,-195 8,-190 L86,-146 Q96,-142 96,-132 Z" fill="${roof}" ${ST(roof)}/>
    <path d="M-70,-150 L-6,-184" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="-158" r="12" fill="#FFF3F7" ${ST('#FFF3F7', 2)}/><path d="M0,-152 C-8,-157 -8,-164 -3,-165 C-1,-165 0,-163 0,-162 C0,-163 1,-165 3,-165 C8,-164 8,-157 0,-152Z" fill="#FF5C8A"/>
    ${win}
    <path d="M-20,2 L-20,-38 Q-20,-56 0,-56 Q20,-56 20,-38 L20,2 Z" fill="#A87BFF" ${ST('#A87BFF')}/>
    <circle cx="11" cy="-22" r="3" fill="#FFE066"/>
    <path d="M-30,2 L30,2 L26,10 L-26,10 Z" fill="#F4B8CC"/>
  </g>`;
}

function cafe() {
  const wall = '#FFF0DE', roof = '#E9926B';
  let aw = '';
  for (let i = 0; i < 7; i++) aw += `<path d="M${-63 + i * 18},-78 L${-45 + i * 18},-78 L${-45 + i * 18},-62 Q${-54 + i * 18},-52 ${-63 + i * 18},-62 Z" fill="${i % 2 ? '#fff' : '#FF8A6B'}"/>`;
  return `<g>
    <ellipse cx="0" cy="4" rx="78" ry="12" fill="#3D2C5E" opacity=".14"/>
    <rect x="-62" y="-92" width="124" height="94" rx="12" fill="${wall}" ${ST(wall)}/>
    <path d="M-74,-88 L-58,-122 Q-54,-128 -46,-128 L46,-128 Q54,-128 58,-122 L74,-88 Z" fill="${roof}" ${ST(roof)}/>
    <path d="M-50,-118 L40,-118" stroke="#fff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/>
    <g>${aw}</g><path d="M-63,-78 L63,-78" ${ST('#FF8A6B', 2.4)}/>
    <rect x="-50" y="-48" width="40" height="34" rx="8" fill="#BDE8FF" ${ST('#BDE8FF', 2.2)}/><path d="M-30,-48 L-30,-14" stroke="#fff" stroke-width="3"/>
    <path d="M10,2 L10,-34 Q10,-48 26,-48 Q42,-48 42,-34 L42,2 Z" fill="#B5734F" ${ST('#B5734F')}/>
    <circle cx="35" cy="-18" r="2.6" fill="#FFE066"/>
    <g transform="translate(0 -142)"><circle r="17" fill="#fff" ${ST('#ffffff', 2.4)}/><path d="M-8,-4 L8,-4 L6,8 Q0,11 -6,8 Z" fill="#B5734F"/><path d="M8,-1 Q13,0 8,5" stroke="#B5734F" stroke-width="2.4" fill="none"/><path d="M-3,-8 Q-5,-11 -2,-14 M3,-8 Q1,-11 4,-14" stroke="#C9A58A" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>
    <g transform="translate(-74 0)"><rect x="-8" y="-20" width="16" height="20" rx="4" fill="#FFB38A" ${ST('#FFB38A', 2)}/><circle cx="0" cy="-26" r="12" fill="#7FD68B" ${ST('#7FD68B', 2)}/></g>
  </g>`;
}

function boutique() {
  const wall = '#EFE4FF', roof = '#9F7CFF';
  let aw = '';
  for (let i = 0; i < 7; i++) aw += `<path d="M${-63 + i * 18},-86 L${-45 + i * 18},-86 L${-45 + i * 18},-70 Q${-54 + i * 18},-60 ${-63 + i * 18},-70 Z" fill="${i % 2 ? '#fff' : '#FF8FC4'}"/>`;
  return `<g>
    <ellipse cx="0" cy="4" rx="78" ry="12" fill="#3D2C5E" opacity=".14"/>
    <rect x="-62" y="-100" width="124" height="102" rx="12" fill="${wall}" ${ST(wall)}/>
    <path d="M-70,-96 Q-70,-140 0,-150 Q70,-140 70,-96 Z" fill="${roof}" ${ST(roof)}/>
    <path d="M-44,-122 Q-20,-138 10,-140" stroke="#fff" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M0,-146 l5,10 11,1.5 -8,7.5 2,11 -10,-5.5 -10,5.5 2,-11 -8,-7.5 11,-1.5z" fill="#FFE066" ${ST('#FFE066', 2)}/>
    <g>${aw}</g><path d="M-63,-86 L63,-86" ${ST('#FF8FC4', 2.4)}/>
    <rect x="-52" y="-56" width="58" height="48" rx="8" fill="#FFF6FB" ${ST('#FFF6FB', 2.2)}/>
    <path d="M-30,-48 L-14,-48 L-10,-40 L-14,-38 L-12,-14 L-32,-14 L-30,-38 L-34,-40 Z" fill="#FF7FA8" ${ST('#FF7FA8', 1.8)}/>
    <path d="M14,2 L14,-38 Q14,-52 30,-52 Q46,-52 46,-38 L46,2 Z" fill="#FF8FC4" ${ST('#FF8FC4')}/>
    <circle cx="39" cy="-20" r="2.6" fill="#FFE066"/>
  </g>`;
}

function epicerie() {
  const wall = '#FFF7D1';
  let aw = '';
  for (let i = 0; i < 7; i++) aw += `<path d="M${-63 + i * 18},-80 L${-45 + i * 18},-80 L${-45 + i * 18},-64 Q${-54 + i * 18},-54 ${-63 + i * 18},-64 Z" fill="${i % 2 ? '#fff' : '#5FC48A'}"/>`;
  const crate = (x, c) => `<g transform="translate(${x} 0)"><rect x="-16" y="-16" width="32" height="18" rx="3" fill="#D9A574" ${ST('#D9A574', 2)}/>${[-8, 0, 8].map((dx, i) => `<circle cx="${dx}" cy="-19" r="6.5" fill="${c[i % c.length]}" ${ST(c[i % c.length], 1.6)}/>`).join('')}</g>`;
  return `<g>
    <ellipse cx="0" cy="4" rx="80" ry="12" fill="#3D2C5E" opacity=".14"/>
    <rect x="-62" y="-94" width="124" height="96" rx="12" fill="${wall}" ${ST(wall)}/>
    <rect x="-70" y="-112" width="140" height="24" rx="10" fill="#FFC94A" ${ST('#FFC94A')}/>
    <text x="0" y="-95" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="15" fill="#7A4A00">MIAM</text>
    <g>${aw}</g><path d="M-63,-80 L63,-80" ${ST('#5FC48A', 2.4)}/>
    <path d="M-18,2 L-18,-36 Q-18,-50 0,-50 Q18,-50 18,-36 L18,2 Z" fill="#6FCF97" ${ST('#6FCF97')}/>
    <circle cx="10" cy="-18" r="2.6" fill="#FFE066"/>
    ${crate(-44, ['#FF5A5F', '#FF7A5A'])}${crate(44, ['#FFD23F', '#FF9F43', '#7FD68B'])}
  </g>`;
}

function arcade() {
  const wall = '#6A4AE0';
  return `<g>
    <ellipse cx="0" cy="4" rx="86" ry="13" fill="#3D2C5E" opacity=".16"/>
    <rect x="-70" y="-110" width="140" height="112" rx="14" fill="${wall}" ${ST(wall)}/>
    <rect x="-70" y="-110" width="140" height="18" rx="9" fill="${lighten(wall, .15)}"/>
    <g class="neon"><rect x="-56" y="-100" width="112" height="30" rx="10" fill="#2A1F5C" stroke="#FF6BD6" stroke-width="3"/>
    <text x="0" y="-79" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="17" fill="#7CF5FF" letter-spacing="1">ARCADE</text></g>
    <rect x="-56" y="-58" width="30" height="30" rx="6" fill="#7CF5FF" opacity=".85"/><rect x="26" y="-58" width="30" height="30" rx="6" fill="#FF9BE6" opacity=".85"/>
    <path d="M-18,2 L-18,-40 L18,-40 L18,2 Z" fill="#2A1F5C" ${ST('#2A1F5C')}/>
    <path d="M-18,-40 L18,-40" stroke="#FFE066" stroke-width="3"/>
    <g transform="translate(0 -122)"><rect x="-4" y="-14" width="8" height="18" rx="3" fill="#3D2C5E"/><circle cy="-18" r="9" fill="#FF4F86" ${ST('#FF4F86', 2)}/><circle cx="-3" cy="-21" r="3" fill="#fff" opacity=".6"/><rect x="-22" y="2" width="44" height="10" rx="5" fill="#3D2C5E"/></g>
  </g>`;
}

function parc() {
  return `<g>
    ${tree(-70, -20, 1.05, 3)}${tree(74, -18, 1, 1)}${pine(-40, -64, .8)}${pine(44, -66, .85)}
    <ellipse cx="0" cy="6" rx="60" ry="16" fill="#3D2C5E" opacity=".12"/>
    <ellipse cx="0" cy="0" rx="54" ry="18" fill="#C9D6E8" ${ST('#C9D6E8')}/>
    <ellipse cx="0" cy="-3" rx="44" ry="12" fill="#8FDCF5"/>
    <rect x="-7" y="-36" width="14" height="34" rx="5" fill="#E4ECF7" ${ST('#E4ECF7', 2)}/>
    <ellipse cx="0" cy="-36" rx="20" ry="7" fill="#E4ECF7" ${ST('#E4ECF7', 2)}/>
    <g class="fountain-water" fill="none" stroke="#7FD3F5" stroke-width="3.5" stroke-linecap="round"><path d="M0,-40 Q-14,-62 -26,-8"/><path d="M0,-40 Q14,-62 26,-8"/><path d="M0,-40 L0,-60"/></g>
    <g transform="translate(-40 22)"><rect x="-22" y="-12" width="44" height="7" rx="3" fill="#D9A574" ${ST('#D9A574', 1.8)}/><rect x="-22" y="-4" width="44" height="6" rx="3" fill="#D9A574" ${ST('#D9A574', 1.8)}/><path d="M-16,2 L-16,10 M16,2 L16,10" stroke="#8B5E3C" stroke-width="3"/></g>
  </g>`;
}

function plage() {
  return `<g>
    <g transform="translate(-60 -6)"><path d="M0,0 L4,-70" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M-40,-62 Q4,-110 48,-78 Z" fill="#FF6B6B" ${ST('#FF6B6B')}/><path d="M-26,-74 Q-8,-96 4,-70 Q14,-96 32,-84" fill="none" stroke="#fff" stroke-width="7"/><ellipse cx="4" cy="2" rx="30" ry="6" fill="#3D2C5E" opacity=".1"/></g>
    <rect x="-8" y="-10" width="56" height="22" rx="6" fill="#5BC8E8" transform="rotate(-6)" ${ST('#5BC8E8', 2)}/><path d="M2,-10 L2,12 M18,-12 L18,10 M34,-13 L34,9" stroke="#fff" stroke-width="5" transform="rotate(-6)"/>
    <g transform="translate(78 -8)"><path d="M0,0 Q-6,-50 6,-90" stroke="#C98A5B" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M0,0 Q-6,-50 6,-90" stroke="${darken('#C98A5B', .3)}" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="4 8"/>
      ${[[-48, -76], [44, -80], [-34, -110], [36, -112], [4, -118]].map(([x, y]) => `<path d="M6,-90 Q${x / 2 + 3},${y - 20} ${x},${y}" stroke="#5FC48A" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('')}
      <circle cx="0" cy="-86" r="6" fill="#8B5E3C"/><circle cx="10" cy="-84" r="6" fill="#8B5E3C"/></g>
    <circle cx="-14" cy="14" r="9" fill="#FFE066" ${ST('#FFE066', 2)}/><path d="M-22,12 Q-14,6 -6,12" stroke="#FF6B6B" stroke-width="3" fill="none"/>
  </g>`;
}

const BUILD = { residence, cafe, boutique, epicerie, arcade, parc, plage };

export function mapSvg() {
  const R = rng(42);
  // touffes d'herbe & fleurs
  let deco = '';
  const flowersCol = ['#FF8FAB', '#FFFFFF', '#FFD23F', '#B79CFF', '#FF9F68'];
  for (let i = 0; i < 70; i++) {
    const x = 130 + R() * 540, y = 220 + R() * 640;
    const nearPlace = Object.values(PLACES).some((p) => Math.abs(p.x - x) < 90 && y > p.y - 150 && y < p.y + 30);
    if (nearPlace) continue;
    if (R() < 0.45) deco += flower(x, y, flowersCol[Math.floor(R() * flowersCol.length)]);
    else deco += `<path d="M${x - 6},${y} q3,-8 6,0 q3,-8 6,0" stroke="#6CC26C" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }
  const trees = [[150, 410, 0.9, 0], [128, 590, 1, 1], [160, 680, .85, 2], [668, 360, .9, 3], [690, 600, 1, 4], [650, 680, .8, 0], [290, 250, .8, 1], [520, 246, .85, 2], [300, 840, .8, 3], [520, 842, .85, 1]];
  const pines = [[230, 300, .9], [580, 300, .9], [120, 500, .9], [700, 470, .85], [260, 640, .75], [540, 640, .75]];
  let veg = trees.map(([x, y, s, h]) => tree(x, y, s, h)).join('') + pines.map(([x, y, s]) => pine(x, y, s)).join('');

  // chemins entre les lieux
  const P = PLACES;
  const path = `M${P.residence.x},${P.residence.y + 10} C400,420 ${P.cafe.x + 40},${P.cafe.y - 20} ${P.cafe.x},${P.cafe.y + 8}
    M${P.residence.x},${P.residence.y + 10} C400,420 ${P.boutique.x - 40},${P.boutique.y - 20} ${P.boutique.x},${P.boutique.y + 8}
    M${P.cafe.x},${P.cafe.y + 8} C${P.cafe.x + 60},600 330,640 ${P.parc.x},${P.parc.y + 20}
    M${P.boutique.x},${P.boutique.y + 8} C${P.boutique.x - 60},600 470,640 ${P.parc.x},${P.parc.y + 20}
    M${P.parc.x},${P.parc.y + 20} C330,720 ${P.epicerie.x + 50},${P.epicerie.y - 40} ${P.epicerie.x},${P.epicerie.y + 8}
    M${P.parc.x},${P.parc.y + 20} C470,720 ${P.arcade.x - 50},${P.arcade.y - 40} ${P.arcade.x},${P.arcade.y + 8}
    M${P.parc.x},${P.parc.y + 20} C400,780 400,840 ${P.plage.x},${P.plage.y - 60}`;

  const buildings = Object.values(PLACES).sort((a, b) => a.y - b.y)
    .map((p) => `<g class="map-bld" data-place="${p.id}" transform="translate(${p.x} ${p.y})">${BUILD[p.id]()}</g>`).join('');

  return `<svg class="map-svg" viewBox="0 0 800 1100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="mg-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0CF"/><stop offset="1" stop-color="#FFDDA6"/></linearGradient>
    <linearGradient id="mg-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B5EBA0"/><stop offset=".6" stop-color="#9EE08E"/><stop offset="1" stop-color="#8ED47E"/></linearGradient>
    <radialGradient id="mg-light" cx=".35" cy=".25" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <path d="${ISLAND}" fill="#A9EEF2" stroke="#A9EEF2" stroke-width="70" stroke-linejoin="round" opacity=".7"/>
  <path class="foam" d="${ISLAND}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="18 14" stroke-linecap="round" opacity=".85" transform="translate(400 600) scale(1.045) translate(-400 -600)"/>
  <path d="${ISLAND}" fill="url(#mg-sand)" stroke="#F2C98A" stroke-width="4"/>
  <path d="${GRASS}" fill="url(#mg-grass)" stroke="#7CC66E" stroke-width="4"/>
  <path d="${GRASS}" fill="url(#mg-light)"/>
  <path d="${path}" fill="none" stroke="#F4DDB3" stroke-width="30" stroke-linecap="round"/>
  <path d="${path}" fill="none" stroke="#FFF3DA" stroke-width="22" stroke-linecap="round"/>
  <path d="${path}" fill="none" stroke="#F4DDB3" stroke-width="3" stroke-dasharray="2 16" stroke-linecap="round"/>
  ${deco}
  ${veg}
  <g transform="translate(150 960)"><circle r="6" fill="#FF8FAB"/><circle cx="16" cy="6" r="5" fill="#FFF"/><path d="M30,0 l4,8 l8,-2 l-6,6 l4,8 l-8,-4 l-6,6 l1,-8 l-8,-4 l8,-2z" fill="#FF9F68"/></g>
  <g transform="translate(640 950)"><path d="M0,0 l6,12 l13,2 l-10,9 l3,13 l-12,-7 l-12,7 l3,-13 l-10,-9 l13,-2z" fill="#FF8A6B" stroke="#D9604A" stroke-width="2" stroke-linejoin="round"/></g>
  <g class="lighthouse" transform="translate(735 200)">
    <ellipse cx="0" cy="6" rx="46" ry="16" fill="#B9C3D9" stroke="#8E99B5" stroke-width="3"/>
    <path d="M-16,0 L-11,-86 L11,-86 L16,0 Z" fill="#fff" stroke="#8E99B5" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-14,-22 L14,-22 L13,-40 L-13,-40 Z M-12,-58 L12,-58 L11,-74 L-11,-74 Z" fill="#FF6B6B"/>
    <rect x="-13" y="-104" width="26" height="18" rx="4" fill="#FFE58A" stroke="#8E99B5" stroke-width="3"/>
    <path d="M-16,-104 L0,-120 L16,-104 Z" fill="#FF6B6B" stroke="#C94A4A" stroke-width="3" stroke-linejoin="round"/>
    <path class="beam" d="M0,-95 L-120,-130 L-120,-60 Z" fill="#FFF6B0" opacity=".35"/>
  </g>
  ${buildings}
</svg>`;
}

// Petit nuage décoratif
export function cloudSvg(w = 160) {
  return `<svg viewBox="0 0 160 80" width="${w}" xmlns="http://www.w3.org/2000/svg"><g fill="#fff"><circle cx="50" cy="48" r="26"/><circle cx="82" cy="36" r="32"/><circle cx="114" cy="50" r="24"/><rect x="30" y="46" width="104" height="28" rx="14"/></g><g fill="#E6F2FF"><rect x="34" y="62" width="96" height="12" rx="6"/></g></svg>`;
}

export function boatSvg() {
  return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg"><path d="M58,8 L58,64" stroke="#8B5E3C" stroke-width="4"/><path d="M60,10 L98,58 L60,58 Z" fill="#fff" stroke="#C9D6E8" stroke-width="3" stroke-linejoin="round"/><path d="M56,16 L26,58 L56,58 Z" fill="#FF8FAB" stroke="#E0668A" stroke-width="3" stroke-linejoin="round"/><path d="M14,66 L106,66 L92,88 L28,88 Z" fill="#5B8CFF" stroke="#3A63C9" stroke-width="3" stroke-linejoin="round"/><circle cx="46" cy="76" r="4" fill="#fff"/><circle cx="62" cy="76" r="4" fill="#fff"/><circle cx="78" cy="76" r="4" fill="#fff"/></svg>`;
}
