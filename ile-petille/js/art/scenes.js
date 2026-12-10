// =============================================================
//  Décors des lieux (composés de calques pour s'adapter
//  à toutes les tailles d'écran : iPhone, iPad, portrait, paysage)
// =============================================================
import { cloudSvg, boatSvg } from './map.js';
import { darken, lighten } from '../util.js';
import { ITEMS } from '../content/items.js';

let n = 0;
const ST = (c, w = 3) => `stroke="${darken(c, .4)}" stroke-width="${w}" stroke-linejoin="round"`;
// Place un élément : style = positions CSS
const put = (svg, style, cls = '') => `<div class="prop ${cls}" style="${style}">${svg}</div>`;

// ---------- Éléments réutilisables ----------
const sun = () => `<svg viewBox="0 0 200 200"><defs><radialGradient id="sun${++n}"><stop offset=".5" stop-color="#FFE680"/><stop offset="1" stop-color="#FFE680" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="98" fill="url(#sun${n})" opacity=".6"/><g class="spin-slow" style="transform-origin:100px 100px">${[...Array(12)].map((_, i) => `<rect x="96" y="14" width="8" height="22" rx="4" fill="#FFD23F" transform="rotate(${i * 30} 100 100)"/>`).join('')}</g><circle cx="100" cy="100" r="48" fill="#FFD23F" ${ST('#FFD23F', 3)}/><circle cx="86" cy="96" r="5" fill="#7A4A00"/><circle cx="114" cy="96" r="5" fill="#7A4A00"/><path d="M88,112 Q100,122 112,112" stroke="#7A4A00" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="76" cy="110" rx="7" ry="4" fill="#FF8FAB" opacity=".6"/><ellipse cx="124" cy="110" rx="7" ry="4" fill="#FF8FAB" opacity=".6"/></svg>`;

const parasol = () => `<svg viewBox="0 0 220 260"><ellipse cx="110" cy="250" rx="70" ry="9" fill="#3D2C5E" opacity=".12"/><path d="M110,250 L118,70" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M110,250 L118,70" stroke="#C9D6E8" stroke-width="2" opacity=".6"/><path d="M10,96 Q118,-10 214,82 Z" fill="#FF6B6B" ${ST('#FF6B6B')}/><path d="M44,70 Q76,24 118,70 Q150,24 186,66" fill="none" stroke="#fff" stroke-width="18"/><path d="M10,96 Q36,80 62,88 Q90,74 118,86 Q146,72 172,82 Q196,74 214,82" fill="none" ${ST('#FF6B6B')}/><circle cx="118" cy="44" r="8" fill="#FFE066" ${ST('#FFE066', 2)}/></svg>`;

const palm = () => `<svg viewBox="0 0 220 420"><ellipse cx="96" cy="410" rx="60" ry="9" fill="#3D2C5E" opacity=".12"/><path d="M96,410 Q80,260 120,110" stroke="#C98A5B" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M96,410 Q80,260 120,110" stroke="#A8693F" stroke-width="26" fill="none" stroke-dasharray="6 22" stroke-linecap="butt" opacity=".5"/>${[[-90, 150], [90, 140], [-60, 40], [70, 50], [10, 20], [-100, 200], [110, 190]].map(([x, y], i) => `<path d="M120,110 Q${120 + x / 2},${y - 50} ${120 + x},${y}" stroke="${i % 2 ? '#5FC48A' : '#6FD09A'}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M120,110 Q${120 + x / 2},${y - 50} ${120 + x},${y}" stroke="#fff" stroke-opacity=".25" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="112" cy="118" r="12" fill="#8B5E3C"/><circle cx="130" cy="120" r="12" fill="#8B5E3C"/><circle cx="120" cy="134" r="12" fill="#7A4F31"/></svg>`;

const castle = () => `<svg viewBox="0 0 160 120"><ellipse cx="80" cy="112" rx="70" ry="8" fill="#3D2C5E" opacity=".1"/><path d="M20,110 L20,60 L32,60 L32,50 L44,50 L44,60 L56,60 L56,40 L68,40 L68,28 L92,28 L92,40 L104,40 L104,60 L116,60 L116,50 L128,50 L128,60 L140,60 L140,110 Z" fill="#F7D08A" ${ST('#F7D08A')}/><rect x="70" y="80" width="20" height="30" rx="10" fill="#D9A55F"/><path d="M80,28 L80,6 L98,14 L80,20" fill="#FF6B9A" stroke="#C94A70" stroke-width="2" stroke-linejoin="round"/><circle cx="40" cy="82" r="5" fill="#FF8FAB"/><circle cx="122" cy="80" r="5" fill="#fff"/></svg>`;

const ball = () => `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="94" rx="34" ry="5" fill="#3D2C5E" opacity=".12"/><circle cx="50" cy="50" r="40" fill="#fff" ${ST('#ffffff')}/><path d="M50,10 Q20,50 50,90 L50,10" fill="#FF6B6B"/><path d="M50,10 Q80,50 50,90" fill="#5BC8E8"/><path d="M10,50 Q50,30 90,50 Q50,62 10,50" fill="#FFE066" opacity=".9"/><circle cx="50" cy="50" r="40" fill="none" ${ST('#ffffff')}/><circle cx="36" cy="30" r="8" fill="#fff" opacity=".7"/></svg>`;

const starfish = (c = '#FF8A6B') => `<svg viewBox="0 0 60 60"><path d="M30,4 l7,15 16,2 -12,11 4,16 -15,-8 -15,8 4,-16 -12,-11 16,-2z" fill="${c}" ${ST(c, 2.5)}/><circle cx="30" cy="28" r="2" fill="#fff" opacity=".7"/><circle cx="24" cy="24" r="1.5" fill="#fff" opacity=".7"/></svg>`;

const hills = (c1, c2) => `<svg viewBox="0 0 1200 200" preserveAspectRatio="none"><path d="M0,120 Q150,30 300,100 Q450,170 600,80 Q760,0 900,90 Q1050,170 1200,70 L1200,200 L0,200 Z" fill="${c1}"/><path d="M0,160 Q200,90 380,150 Q560,200 760,130 Q960,70 1200,150 L1200,200 L0,200 Z" fill="${c2}"/></svg>`;

const bigTree = (g = '#7DD87A', fruits = true) => `<svg viewBox="0 0 260 360"><ellipse cx="130" cy="350" rx="80" ry="10" fill="#3D2C5E" opacity=".12"/><path d="M112,350 Q118,250 120,200 L140,200 Q142,250 150,350 Z" fill="#B67B54" ${ST('#B67B54')}/><path d="M124,240 Q100,220 90,200" stroke="#B67B54" stroke-width="10" stroke-linecap="round" fill="none"/><g ${ST(g)}><circle cx="130" cy="110" r="90" fill="${g}"/><circle cx="60" cy="160" r="54" fill="${g}"/><circle cx="200" cy="160" r="54" fill="${g}"/></g><circle cx="130" cy="110" r="86" fill="${g}"/><circle cx="62" cy="160" r="50" fill="${g}"/><circle cx="198" cy="160" r="50" fill="${g}"/><circle cx="100" cy="70" r="28" fill="${lighten(g, .4)}" opacity=".6"/><circle cx="56" cy="140" r="14" fill="${lighten(g, .4)}" opacity=".5"/>${fruits ? [[150, 90], [90, 130], [190, 150], [130, 170], [60, 180], [170, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#FF6B8B" ${ST('#FF6B8B', 2)}/><circle cx="${x - 3}" cy="${y - 3}" r="2.5" fill="#fff" opacity=".7"/>`).join('') : ''}</svg>`;

const fountain = () => `<svg viewBox="0 0 260 220"><ellipse cx="130" cy="200" rx="120" ry="18" fill="#3D2C5E" opacity=".1"/><ellipse cx="130" cy="180" rx="116" ry="30" fill="#D5DEEC" ${ST('#D5DEEC')}/><ellipse cx="130" cy="174" rx="98" ry="20" fill="#8FDCF5"/><ellipse cx="110" cy="170" rx="30" ry="5" fill="#fff" opacity=".6"/><rect x="118" y="90" width="24" height="84" rx="8" fill="#E4ECF7" ${ST('#E4ECF7')}/><ellipse cx="130" cy="92" rx="46" ry="14" fill="#E4ECF7" ${ST('#E4ECF7')}/><ellipse cx="130" cy="88" rx="36" ry="8" fill="#8FDCF5"/><g class="fountain-water" fill="none" stroke="#9FE2F8" stroke-width="6" stroke-linecap="round"><path d="M130,84 Q100,20 70,160"/><path d="M130,84 Q160,20 190,160"/><path d="M130,84 L130,30"/></g><g fill="#fff"><circle class="drop d1" cx="80" cy="150" r="4"/><circle class="drop d2" cx="180" cy="150" r="4"/><circle class="drop d3" cx="130" cy="34" r="4"/></g></svg>`;

const bench = () => `<svg viewBox="0 0 200 110"><ellipse cx="100" cy="104" rx="90" ry="6" fill="#3D2C5E" opacity=".1"/><rect x="14" y="20" width="172" height="16" rx="6" fill="#E7A76C" ${ST('#E7A76C')}/><rect x="14" y="42" width="172" height="16" rx="6" fill="#E7A76C" ${ST('#E7A76C')}/><rect x="8" y="62" width="184" height="18" rx="6" fill="#D9955A" ${ST('#D9955A')}/><path d="M30,80 L26,104 M170,80 L174,104" stroke="#6B5B7A" stroke-width="8" stroke-linecap="round"/></svg>`;

const flowerBed = () => {
  const cols = ['#FF8FAB', '#FFD23F', '#B79CFF', '#FF9F68', '#fff', '#FF6B8B'];
  return `<svg viewBox="0 0 300 80"><ellipse cx="150" cy="60" rx="146" ry="20" fill="#7CC66E"/>${[...Array(14)].map((_, i) => { const x = 20 + i * 19, y = 46 - (i % 3) * 8, c = cols[i % cols.length]; return `<path d="M${x},${y + 14} L${x},${y + 30}" stroke="#4FA35A" stroke-width="3"/><g transform="translate(${x} ${y + 8})" fill="${c}" ${ST(c, 1.5)}><circle cx="0" cy="-6" r="6"/><circle cx="6" cy="0" r="6"/><circle cx="0" cy="6" r="6"/><circle cx="-6" cy="0" r="6"/></g><circle cx="${x}" cy="${y + 8}" r="4" fill="#FFE066"/>`; }).join('')}</svg>`;
};

const butterfly = (c = '#FF8FAB') => `<svg viewBox="0 0 60 50"><g class="wings"><ellipse cx="18" cy="18" rx="14" ry="12" fill="${c}" ${ST(c, 2)}/><ellipse cx="42" cy="18" rx="14" ry="12" fill="${c}" ${ST(c, 2)}/><ellipse cx="20" cy="36" rx="9" ry="8" fill="${lighten(c, .3)}" ${ST(c, 2)}/><ellipse cx="40" cy="36" rx="9" ry="8" fill="${lighten(c, .3)}" ${ST(c, 2)}/></g><rect x="27" y="12" width="6" height="30" rx="3" fill="#3D2C5E"/></svg>`;

const archWindow = (inner) => `<svg viewBox="0 0 240 280"><path d="M20,270 L20,120 Q20,20 120,20 Q220,20 220,120 L220,270 Z" fill="#FFF8EE" ${ST('#E8C7A4', 4)}/><path d="M36,256 L36,122 Q36,36 120,36 Q204,36 204,122 L204,256 Z" fill="url(#winsky${n})"/>${inner}<path d="M120,36 L120,256 M36,150 L204,150" stroke="#FFF8EE" stroke-width="10"/><path d="M36,256 L36,122 Q36,36 120,36 Q204,36 204,122 L204,256 Z" fill="none" stroke="#E8C7A4" stroke-width="3"/><rect x="10" y="256" width="220" height="20" rx="8" fill="#F2D3B0" ${ST('#F2D3B0')}/><path d="M64,76 L92,56" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/></svg>`;

const cafeWindow = () => { n++; return archWindow(`<defs><linearGradient id="winsky${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ED8FF"/><stop offset="1" stop-color="#E2F5FF"/></linearGradient></defs><path d="M36,210 Q120,170 204,210 L204,256 L36,256 Z" fill="#9EE08E"/><circle cx="160" cy="150" r="30" fill="#7DD87A"/><rect x="155" y="170" width="10" height="40" fill="#B67B54"/><g fill="#fff"><circle cx="80" cy="90" r="14"/><circle cx="96" cy="84" r="18"/><circle cx="112" cy="92" r="12"/></g>`).replace(`url(#winsky${n})`, `url(#winsky${n})`); };

const lamp = (c = '#FFB38A') => `<svg viewBox="0 0 100 200"><path d="M50,0 L50,110" stroke="#8B6B5A" stroke-width="3"/><ellipse class="glow" cx="50" cy="160" rx="46" ry="36" fill="#FFE9A8" opacity=".45"/><path d="M14,150 Q50,90 86,150 Z" fill="${c}" ${ST(c)}/><ellipse cx="50" cy="152" rx="14" ry="7" fill="#FFF3B0"/><path d="M30,134 Q44,116 58,114" stroke="#fff" stroke-width="5" opacity=".5" fill="none" stroke-linecap="round"/></svg>`;

const counter = () => `<svg viewBox="0 0 360 230"><ellipse cx="180" cy="224" rx="170" ry="8" fill="#3D2C5E" opacity=".12"/><rect x="10" y="96" width="340" height="128" rx="14" fill="#E9A57A" ${ST('#E9A57A')}/><rect x="10" y="96" width="340" height="22" rx="10" fill="#F6C39E" ${ST('#F6C39E')}/>${[0, 1, 2, 3].map((i) => `<rect x="${30 + i * 80}" y="134" width="60" height="70" rx="10" fill="#DC9468" opacity=".6"/>`).join('')}<g transform="translate(40 18)"><rect x="0" y="0" width="74" height="80" rx="12" fill="#C9D6E8" ${ST('#C9D6E8')}/><rect x="10" y="12" width="54" height="22" rx="6" fill="#3D2C5E"/><circle cx="22" cy="23" r="4" fill="#7CF5D2"/><circle cx="36" cy="23" r="4" fill="#FF8FAB"/><rect x="24" y="44" width="26" height="10" rx="3" fill="#8E99B5"/><rect x="26" y="58" width="22" height="20" rx="4" fill="#fff" ${ST('#ffffff', 2)}/></g><g transform="translate(200 30)"><path d="M0,66 L120,66 L120,6 Q60,-20 0,6 Z" fill="#E2F5FF" opacity=".7" ${ST('#BDE8FF', 3)}/><rect x="14" y="40" width="30" height="24" rx="6" fill="#FF9EC4"/><rect x="14" y="34" width="30" height="8" rx="4" fill="#fff"/><circle cx="29" cy="32" r="4" fill="#FF4F6D"/><rect x="58" y="44" width="26" height="20" rx="6" fill="#B5734F"/><rect x="58" y="40" width="26" height="6" rx="3" fill="#FFE9C4"/><circle cx="102" cy="52" r="12" fill="#FFC94A"/><circle cx="102" cy="52" r="5" fill="#F7E3B0"/></g></svg>`;

const chalkboard = () => `<svg viewBox="0 0 180 150"><rect x="6" y="6" width="168" height="130" rx="12" fill="#3F5D52" stroke="#B5734F" stroke-width="10"/><text x="90" y="44" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="22" fill="#fff">MENU</text><g font-family="Nunito" font-weight="800" font-size="14" fill="#E9FFF6"><text x="26" y="72">☕ Café ........ 2</text><text x="26" y="94">🥐 Croissant .. 1</text><text x="26" y="116">🍰 Gâteau ..... 3</text></g><path d="M30,52 L150,52" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="4 4"/></svg>`;

const plant = () => `<svg viewBox="0 0 120 180"><ellipse cx="60" cy="174" rx="40" ry="6" fill="#3D2C5E" opacity=".12"/><path d="M30,120 L90,120 L82,172 L38,172 Z" fill="#FF9F68" ${ST('#FF9F68')}/><rect x="24" y="112" width="72" height="16" rx="6" fill="#FFB38A" ${ST('#FFB38A')}/>${[[-40, 40], [40, 30], [-20, 10], [20, 0], [0, 20], [-50, 80], [50, 74]].map(([x, y]) => `<path d="M60,114 Q${60 + x / 3},${y + 40} ${60 + x},${y}" stroke="#5FC48A" stroke-width="3" fill="none"/><ellipse cx="${60 + x}" cy="${y}" rx="14" ry="9" fill="#6FD09A" ${ST('#6FD09A', 2)} transform="rotate(${x / 2} ${60 + x} ${y})"/>`).join('')}</svg>`;

const table = () => `<svg viewBox="0 0 160 140"><ellipse cx="80" cy="134" rx="60" ry="6" fill="#3D2C5E" opacity=".12"/><path d="M80,40 L80,130 M50,132 L110,132" stroke="#8E6B5A" stroke-width="8" stroke-linecap="round"/><ellipse cx="80" cy="40" rx="76" ry="18" fill="#FFF3E6" ${ST('#F2D3B0')}/><g transform="translate(56 8)"><rect x="0" y="6" width="22" height="22" rx="5" fill="#fff" ${ST('#ffffff', 2)}/><path d="M22,12 Q30,14 22,22" stroke="#C9D6E8" stroke-width="3" fill="none"/><path d="M7,2 Q5,-4 9,-8 M14,2 Q12,-4 16,-8" stroke="#C9A58A" stroke-width="2" fill="none" stroke-linecap="round"/></g><circle cx="104" cy="30" r="10" fill="#FFC94A"/></svg>`;

const cabinet = (c, icon, label) => `<svg viewBox="0 0 160 300"><defs><linearGradient id="cab${++n}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${darken(c, .1)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${darken(c, .2)}"/></linearGradient></defs><ellipse cx="80" cy="294" rx="70" ry="6" fill="#000" opacity=".3"/><path d="M20,290 L20,130 L10,110 L10,30 Q10,10 30,10 L130,10 Q150,10 150,30 L150,110 L140,130 L140,290 Z" fill="url(#cab${n})" stroke="#1A1240" stroke-width="4" stroke-linejoin="round"/><rect x="24" y="18" width="112" height="28" rx="8" fill="#1A1240"/><text x="80" y="38" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="15" fill="#FFE066">${label}</text><rect class="screen" x="24" y="54" width="112" height="78" rx="10" fill="#0E0A2A" stroke="#7CF5FF" stroke-width="3"/><text x="80" y="108" text-anchor="middle" font-size="40">${icon}</text><path d="M14,140 L146,140 L146,170 L14,170 Z" fill="${darken(c, .25)}" stroke="#1A1240" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="152" r="7" fill="#1A1240"/><rect x="47" y="136" width="6" height="16" rx="3" fill="#1A1240"/><circle cx="50" cy="134" r="8" fill="#FF4F86"/><circle cx="96" cy="156" r="7" fill="#FFE066"/><circle cx="116" cy="152" r="7" fill="#7CF5FF"/><rect x="50" y="210" width="60" height="30" rx="6" fill="#1A1240"/><rect x="66" y="218" width="28" height="6" rx="3" fill="#FFE066"/></svg>`;

const neonSign = () => `<svg viewBox="0 0 420 120"><rect x="6" y="6" width="408" height="108" rx="24" fill="#1A1240" stroke="#FF6BD6" stroke-width="5"/><text class="neon-txt" x="210" y="78" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="54" fill="#7CF5FF" letter-spacing="4">PIXEL POP</text></svg>`;

const shelf = (emojis) => `<div class="shelf"><div class="shelf-items">${emojis.map((e) => `<span>${e}</span>`).join('')}</div><div class="shelf-board"></div></div>`;

const rack = () => {
  const cols = ['#FF8FAB', '#7FDDC0', '#B79CFF', '#FFD166', '#82C8FF', '#FF9F68'];
  return `<svg viewBox="0 0 300 260"><ellipse cx="150" cy="254" rx="130" ry="6" fill="#3D2C5E" opacity=".12"/><path d="M30,250 L30,40 M270,250 L270,40 M20,40 L280,40" stroke="#C9A64A" stroke-width="8" stroke-linecap="round"/>${cols.map((c, i) => { const x = 50 + i * 40; return `<path d="M${x},40 L${x},52" stroke="#8E99B5" stroke-width="3"/><path d="M${x - 18},58 L${x - 6},52 L${x + 6},52 L${x + 18},58 L${x + 22},80 L${x + 14},84 L${x + 14},150 L${x - 14},150 L${x - 14},84 L${x - 22},80 Z" fill="${c}" ${ST(c, 2.5)}/>`; }).join('')}<rect x="60" y="200" width="60" height="40" rx="8" fill="#FFB5C8" ${ST('#FFB5C8')}/><rect x="140" y="214" width="70" height="26" rx="8" fill="#B79CFF" ${ST('#B79CFF')}/></svg>`;
};

const mirror = () => `<svg viewBox="0 0 140 260"><ellipse cx="70" cy="254" rx="50" ry="6" fill="#3D2C5E" opacity=".12"/><path d="M50,230 L40,254 M90,230 L100,254" stroke="#C9A64A" stroke-width="6" stroke-linecap="round"/><ellipse cx="70" cy="120" rx="58" ry="110" fill="#FFE58A" ${ST('#FFE58A', 4)}/><ellipse cx="70" cy="120" rx="46" ry="96" fill="#DFF3FF"/><path d="M44,60 L74,30 M46,90 L90,46" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/></svg>`;

// ---------- Scènes ----------
export function sceneHtml(id, extra = {}) {
  switch (id) {
    case 'plage': return `<div class="scene sc-plage">
      <div class="sky"></div>
      ${put(sun(), 'right:6%;top:6%;width:min(26vmin,180px)')}
      ${put(cloudSvg(200), 'left:-10%;top:10%;width:min(34vmin,220px)', 'drift d1')}
      ${put(cloudSvg(160), 'left:40%;top:4%;width:min(24vmin,160px)', 'drift d2')}
      <div class="sea"><div class="waves"></div><div class="waves w2"></div></div>
      ${put(boatSvg(), 'left:58%;top:32%;width:min(12vmin,90px)', 'bob')}
      <div class="floor sand"><div class="foam-edge"></div></div>
      ${put(palm(), 'right:-6%;bottom:18%;height:min(52vh,110vw,520px)')}
      ${put(parasol(), 'left:-4%;bottom:26%;width:min(36vmin,260px)')}
      ${put(castle(), 'left:30%;bottom:36%;width:min(14vmin,120px)', 'back')}
      ${put(ball(), 'right:24%;bottom:37%;width:min(8vmin,70px)', 'back')}
      ${put(starfish(), 'left:12%;bottom:4%;width:min(7vmin,52px)')}
      ${put(starfish('#FFB5C8'), 'right:10%;bottom:6%;width:min(6vmin,44px)')}
    </div>`;
    case 'parc': return `<div class="scene sc-parc">
      <div class="sky"></div>
      ${put(cloudSvg(200), 'left:-8%;top:8%;width:min(30vmin,200px)', 'drift d1')}
      ${put(cloudSvg(160), 'left:50%;top:3%;width:min(22vmin,150px)', 'drift d2')}
      <div class="hills">${hills('#BFEAA8', '#A9E296')}</div>
      <div class="floor grass"></div>
      ${put(bigTree('#7DD87A'), 'left:-14%;bottom:30%;height:min(50vh,90vw,520px)')}
      ${put(bigTree('#8FE0A0', false), 'right:-16%;bottom:32%;height:min(44vh,80vw,460px)')}
      ${put(fountain(), 'left:50%;bottom:38%;width:min(38vmin,300px);transform:translateX(-50%)', 'back')}
      ${put(bench(), 'left:12%;bottom:40%;width:min(20vmin,170px)', 'back')}
      ${put(flowerBed(), 'left:-6%;bottom:calc(var(--dock-h) - 10px);width:min(40vmin,320px)')}
      ${put(flowerBed(), 'right:-6%;bottom:calc(var(--dock-h) - 10px);width:min(40vmin,320px)')}
      ${put(butterfly(), 'left:30%;top:30%;width:min(6vmin,40px)', 'flutter f1')}
      ${put(butterfly('#B79CFF'), 'left:70%;top:40%;width:min(5vmin,34px)', 'flutter f2')}
    </div>`;
    case 'cafe': return `<div class="scene sc-cafe">
      <div class="wall"></div><div class="wainscot"></div>
      ${put(cafeWindow(), 'left:50%;top:calc(var(--sat) + 64px);height:min(34vh,340px);transform:translateX(-50%)')}
      ${put(lamp(), 'left:14%;top:0;height:min(22vh,180px)', 'swing')}
      ${put(lamp('#FF9EC4'), 'right:14%;top:0;height:min(22vh,180px)', 'swing s2')}
      ${put(chalkboard(), 'right:3%;top:calc(var(--sat) + 120px);width:min(22vmin,170px)')}
      <div class="floor checker"></div>
      ${put(counter(), 'left:-8%;bottom:34%;width:min(52vmin,400px)', 'back')}
      ${put(table(), 'right:6%;bottom:38%;width:min(18vmin,150px)', 'back')}
      ${put(plant(), 'right:-3%;bottom:calc(var(--dock-h) + 2%);height:min(20vh,190px)')}
    </div>`;
    case 'arcade': return `<div class="scene sc-arcade">
      <div class="wall"></div>
      ${put(neonSign(), 'left:50%;top:calc(var(--sat) + 74px);width:min(64vmin,420px);transform:translateX(-50%)', 'neon')}
      <div class="floor neon-floor"></div>
      <div class="cabinets">
        <button class="cab" data-game="catch">${cabinet('#FF6BA8', '🍓', 'FRUITS')}</button>
        <button class="cab" data-game="bubbles">${cabinet('#5BC8E8', '🫧', 'BULLES')}</button>
        <button class="cab" data-game="memory">${cabinet('#FFC94A', '🃏', 'MEMORY')}</button>
      </div>
      <div class="arcade-stars"></div>
    </div>`;
    case 'epicerie': return `<div class="scene sc-epicerie">
      <div class="wall"></div>
      <div class="shelves">
        ${shelf(['🍓', '🍉', '🥐', '🍩', '🍪', '🧀', '🍫'])}
        ${shelf(['🍕', '🍔', '🍜', '🍣', '🥞', '🌮', '🧋'])}
      </div>
      <div class="floor tiles"></div>
      <div class="shop-counter"></div>
    </div>`;
    case 'boutique': return `<div class="scene sc-boutique">
      <div class="wall"></div>
      <div class="spot s1"></div><div class="spot s2"></div>
      ${put(rack(), 'left:-4%;bottom:40%;width:min(40vmin,300px)', 'back')}
      ${put(mirror(), 'right:4%;bottom:40%;height:min(30vh,260px)', 'back')}
      <div class="floor parquet-rose"></div>
    </div>`;
    default: return `<div class="scene"><div class="sky"></div><div class="floor grass"></div></div>`;
  }
}

// ---------- Chambre ----------
export function wallpaperCss(wpId) {
  const w = ITEMS[wpId] || ITEMS['wp-creme'];
  switch (w.pattern) {
    case 'stripes': return `background: repeating-linear-gradient(90deg, ${w.c1} 0 28px, ${w.c2} 28px 56px)`;
    case 'dots': return `background-color:${w.c1}; background-image: radial-gradient(${w.c2} 22%, transparent 24%), radial-gradient(${w.c2} 22%, transparent 24%); background-size: 44px 44px; background-position: 0 0, 22px 22px`;
    case 'checks': return `background-color:${w.c1}; background-image: linear-gradient(45deg, ${w.c2} 25%, transparent 25%, transparent 75%, ${w.c2} 75%), linear-gradient(45deg, ${w.c2} 25%, transparent 25%, transparent 75%, ${w.c2} 75%); background-size: 48px 48px; background-position: 0 0, 24px 24px`;
    case 'stars': return `background-color:${w.c1}; background-image: radial-gradient(${w.c2} 1.6px, transparent 2.4px), radial-gradient(#ffffff 1.2px, transparent 2px); background-size: 46px 46px, 31px 31px; background-position: 0 0, 15px 20px`;
    case 'clouds': return `background: radial-gradient(ellipse 60px 24px at 30% 30%, ${w.c2} 98%, transparent 100%) 0 0/180px 120px, radial-gradient(ellipse 40px 18px at 70% 70%, ${w.c2} 98%, transparent 100%) 0 0/180px 120px, ${w.c1}`;
    default: return `background:${w.c1}`;
  }
}
export function floorCss(flId) {
  const f = ITEMS[flId] || ITEMS['fl-bois'];
  if (flId === 'fl-damier') return `background-color:${f.c1}; background-image: linear-gradient(45deg, ${f.c2} 25%, transparent 25%, transparent 75%, ${f.c2} 75%), linear-gradient(45deg, ${f.c2} 25%, transparent 25%, transparent 75%, ${f.c2} 75%); background-size: 64px 64px; background-position: 0 0, 32px 32px`;
  if (flId === 'fl-bois') return `background: repeating-linear-gradient(90deg, ${f.c1} 0 70px, ${f.c2} 70px 73px), ${f.c1}`;
  return `background: radial-gradient(${f.c2} 1.5px, transparent 2px) 0 0/10px 10px, ${f.c1}`;
}

export function roomHtml(room) {
  const slot = (k, cls) => {
    const it = room.slots[k] ? ITEMS[room.slots[k]] : null;
    return `<button class="rslot ${cls} ${it ? 'full' : 'empty'}" data-slot="${k}">${it ? `<span class="furn">${it.emoji}</span>` : '<span class="plus">＋</span>'}</button>`;
  };
  n++;
  return `<div class="scene sc-room">
    <div class="wall" style="${wallpaperCss(room.wp)}"></div>
    <div class="baseboard"></div>
    <div class="room-window"><svg viewBox="0 0 200 170"><defs><linearGradient id="rw${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ED8FF"/><stop offset="1" stop-color="#E2F5FF"/></linearGradient></defs><rect x="8" y="8" width="184" height="150" rx="14" fill="url(#rw${n})" stroke="#fff" stroke-width="12"/><g fill="#fff"><circle cx="60" cy="60" r="14"/><circle cx="78" cy="54" r="18"/><circle cx="96" cy="62" r="12"/></g><path d="M100,8 L100,158 M8,84 L192,84" stroke="#fff" stroke-width="8"/><path d="M0,0 Q30,90 10,166 L0,166 Z" fill="#FF9EC4" opacity=".9"/><path d="M200,0 Q170,90 190,166 L200,166 Z" fill="#FF9EC4" opacity=".9"/></svg></div>
    <div class="floor" style="${floorCss(room.fl)}"></div>
    <div class="rug"></div>
    ${slot('wallL', 'wl')}${slot('wallR', 'wr')}${slot('floorL', 'fl')}${slot('floorR', 'fr')}${slot('floorC', 'fc')}
  </div>`;
}

// ---------- Pipou, la mascotte ----------
export function pipouSvg(expr = 'happy') {
  const eyes = expr === 'wink'
    ? `<circle cx="44" cy="52" r="6" fill="#3D2C5E"/><circle cx="46" cy="50" r="2" fill="#fff"/><path d="M70,53 Q76,47 82,53" stroke="#3D2C5E" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<circle cx="44" cy="52" r="6" fill="#3D2C5E"/><circle cx="46" cy="50" r="2" fill="#fff"/><circle cx="76" cy="52" r="6" fill="#3D2C5E"/><circle cx="78" cy="50" r="2" fill="#fff"/>`;
  return `<svg viewBox="0 0 120 100" class="pipou-svg"><defs><radialGradient id="pp${++n}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E4F1FF"/></radialGradient></defs><ellipse cx="60" cy="94" rx="30" ry="5" fill="#3D2C5E" opacity=".12"/><g stroke="#A9C4E8" stroke-width="3"><circle cx="34" cy="56" r="24" fill="url(#pp${n})"/><circle cx="60" cy="42" r="30" fill="url(#pp${n})"/><circle cx="86" cy="56" r="24" fill="url(#pp${n})"/><rect x="20" y="52" width="80" height="32" rx="16" fill="url(#pp${n})"/></g><g fill="url(#pp${n})"><circle cx="34" cy="56" r="22"/><circle cx="60" cy="42" r="28"/><circle cx="86" cy="56" r="22"/><rect x="22" y="54" width="76" height="28" rx="14"/></g>${eyes}<path d="M52,64 Q60,72 68,64" stroke="#3D2C5E" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="64" rx="7" ry="4" fill="#FF8FAB" opacity=".6"/><ellipse cx="86" cy="64" rx="7" ry="4" fill="#FF8FAB" opacity=".6"/><path d="M60,12 l3,7 7,1 -5,5 1,7 -6,-3 -6,3 1,-7 -5,-5 7,-1z" fill="#FFD23F" stroke="#E0A800" stroke-width="1.5"/></svg>`;
}

// Pièce dorée
export const coinSvg = () => `<svg viewBox="0 0 40 40" class="coin-svg"><circle cx="20" cy="21" r="17" fill="#E0A800"/><circle cx="20" cy="19" r="17" fill="#FFD23F"/><circle cx="20" cy="19" r="12" fill="#FFE680" stroke="#F0B90B" stroke-width="2"/><path d="M20,11 l2.4,5 5.4,.6 -4,3.7 1.1,5.4 -4.9,-2.7 -4.9,2.7 1.1,-5.4 -4,-3.7 5.4,-.6z" fill="#F0B90B"/><ellipse cx="13" cy="11" rx="4" ry="2.5" fill="#fff" opacity=".6" transform="rotate(-30 13 11)"/></svg>`;
