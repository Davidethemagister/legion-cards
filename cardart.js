'use strict';
/* Painted pictures for the cards, drawn as vector art (SVG). */
const CardArt = (() => {
  const P = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
  const C = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
  const L = (x1, y1, x2, y2, col, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  const O = 'stroke="#241409" stroke-width="1.6" stroke-linejoin="round"';
  let n = 0;
  function frame(sky, ground, body) {
    const id = 'g' + (++n);
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
      <rect width="100" height="100" fill="url(#${id})"/>${C(78, 22, 11, '#fff4c2', 'opacity=".85"')}
      ${P('M0 74 Q22 56 44 70 T100 64 V100 H0Z', ground, 'opacity=".55"')}${P('M0 84 Q30 74 58 82 T100 80 V100 H0Z', ground)}${body}</svg>`;
  }
  const face = (x, y) => C(x, y, 10, '#e9b48a', O) + C(x - 3.5, y - 1, 1.3, '#241409') + C(x + 4, y - 1, 1.3, '#241409') + L(x - 2, y + 5, x + 3, y + 5, '#8a4a3a', 1.4);
  const helmet = (x, y, metal, crest, side) =>
    (side ? P(`M${x - 15} ${y - 12} Q${x} ${y - 30} ${x + 15} ${y - 12} L${x + 11} ${y - 9} Q${x} ${y - 21} ${x - 11} ${y - 9}Z`, crest, O)
          : P(`M${x - 3} ${y - 14} Q${x - 9} ${y - 30} ${x + 2} ${y - 31} Q${x + 13} ${y - 28} ${x + 4} ${y - 14}Z`, crest, O)) +
    P(`M${x - 12} ${y - 2} Q${x - 13} ${y - 17} ${x} ${y - 17} Q${x + 13} ${y - 17} ${x + 12} ${y - 2} L${x + 9} ${y - 5} Q${x} ${y - 9} ${x - 9} ${y - 5}Z`, metal, O) +
    L(x - 11, y - 1, x - 8, y + 9, metal, 3) + L(x + 11, y - 1, x + 8, y + 9, metal, 3);
  const torso = (x, col, armour) => P(`M${x - 17} 100 L${x - 15} 56 Q${x} 47 ${x + 15} 56 L${x + 17} 100Z`, col, O) +
    P(`M${x - 11} 55 Q${x} 50 ${x + 11} 55 L${x + 9} 77 L${x - 9} 77Z`, armour, O) + L(x - 12, 79, x + 12, 79, '#6b4320', 4);
  const spear = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1);
    return L(x1, y1, x2, y2, '#5a3618', 2.6) + `<g transform="translate(${x2} ${y2}) rotate(${a * 180 / Math.PI})">${P('M0 -3.5 L12 0 L0 3.5Z', '#e8eef5', O)}</g>`; };
  const sword = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">${P('M-2.6 0 L-2.6 -30 L0 -36 L2.6 -30 L2.6 0Z', '#eef3fa', O)}${L(-7, 1, 7, 1, '#d9a520', 4)}${L(0, 3, 0, 10, '#6b4320', 4)}</g>`;
  const scutum = (x, y, col) => P(`M${x - 15} ${y - 24} Q${x} ${y - 29} ${x + 15} ${y - 24} L${x + 15} ${y + 24} Q${x} ${y + 29} ${x - 15} ${y + 24}Z`, col, 'stroke="#f2c94c" stroke-width="2.6"') +
    P(`M${x} ${y - 4} Q${x - 9} ${y - 18} ${x - 12} ${y - 14} L${x - 4} ${y} L${x - 12} ${y + 14} Q${x - 9} ${y + 18} ${x} ${y + 4} Q${x + 9} ${y + 18} ${x + 12} ${y + 14} L${x + 4} ${y} L${x + 12} ${y - 14} Q${x + 9} ${y - 18} ${x} ${y - 4}Z`, '#f2c94c') + C(x, y, 5, '#cfd6de', O);
  const aspis = (x, y, col, mark) => C(x, y, 22, '#c8912e', O) + C(x, y, 17.5, col, O) + P(`M${x - 8} ${y + 10} L${x} ${y - 11} L${x + 8} ${y + 10} L${x + 4} ${y + 10} L${x} ${y - 1} L${x - 4} ${y + 10}Z`, mark);
  const horse = col => P('M10 100 L18 74 Q22 62 40 62 L62 60 Q68 40 80 34 L84 26 L87 36 L96 50 L90 57 L80 50 Q76 66 70 74 L72 100 L62 100 L58 80 L36 80 L28 100Z', col, O) +
    P('M80 34 Q68 40 62 60 L70 56 Q72 44 84 38Z', '#2a170c') + P('M18 74 Q4 72 6 92 Q12 80 22 80Z', '#2a170c') + C(84, 42, 1.6, '#111');

  const roman = ['#f7b267', '#8e2f22'], greek = ['#8ecae6', '#2a5f8f'], grass = '#6b7f35', sand = '#b98a4b';
  const UNIT = {
    hastati: () => frame(roman, grass, torso(58, '#b32d24', '#b9863f') + face(58, 38) + helmet(58, 38, '#c99a45', '#d9342b') + spear(96, 90, 72, 12) + scutum(32, 68, '#a9231d')),
    principes: () => frame(['#f4a261', '#5d1a3a'], grass, torso(58, '#8f1f5c', '#c3ccd6') + face(58, 38) + helmet(58, 38, '#c3ccd6', '#7d1b4f', true) + sword(80, 68, 24) + scutum(32, 68, '#7d1b4f')),
    triarii: () => frame(['#ffd08a', '#6b4a2a'], grass, spear(86, 100, 76, 3) + torso(56, '#d8d2c0', '#aab3bd') + face(56, 38) + helmet(56, 38, '#aab3bd', '#f2efe4') + L(78, 68, 86, 66, '#e9b48a', 6) + scutum(32, 68, '#8b2a1f')),
    equites: () => frame(roman, grass, spear(14, 78, 92, 14) + horse('#8a4f24') + P('M38 64 L40 40 Q50 32 60 40 L60 62Z', '#b32d24', O) + face(50, 30) + helmet(50, 30, '#c99a45', '#d9342b') + P('M42 46 Q26 52 22 70 Q36 62 46 60Z', '#b32d24', O)),
    cretans: () => frame(['#bde0a8', '#2f6f5a'], grass, torso(46, '#2f7f6a', '#8a6a3a') + face(46, 38) + P('M34 36 Q36 18 50 20 Q62 24 58 34Z', '#2f7f6a', O) + P('M72 12 Q100 50 72 88', 'none', 'stroke="#6b4320" stroke-width="4"') + L(72, 12, 72, 88, '#fff', 1) + spear(34, 52, 84, 50) + L(58, 62, 70, 52, '#e9b48a', 6)),
    gauls: () => frame(['#c9d6a3', '#5a4a2a'], '#4f6b2f', torso(48, '#e9b48a', '#d9772b') + face(48, 38) + P('M35 40 Q30 14 48 20 Q58 8 62 22 Q72 26 61 42 Q58 24 48 29 Q38 26 35 40Z', '#d9772b', O) + P('M41 43 Q48 40 55 43 L58 54 Q52 47 48 46 Q44 47 38 54Z', '#d9772b', O) + L(40, 51, 56, 51, '#f2c94c', 3) + sword(76, 66, 38) + `<ellipse cx="24" cy="70" rx="13" ry="25" fill="#3f8f3a" stroke="#f2c94c" stroke-width="2.4"/>` + C(24, 70, 4.5, '#cfd6de', O)),
    hoplite: () => frame(greek, sand, torso(58, '#2f5f9f', '#b9863f') + face(58, 38) + helmet(58, 38, '#c99a45', '#2458a6', true) + L(58, 33, 58, 43, '#c99a45', 3) + spear(90, 100, 80, 8) + aspis(34, 68, '#2458a6', '#f4f1e4')),
    phalangite: () => frame(['#d6c2f6', '#3a2a6a'], sand, spear(100, 96, 34, 0) + spear(98, 100, 58, 2) + spear(86, 102, 14, 10) + torso(52, '#4a2f8a', '#c3ccd6') + face(52, 40) + helmet(52, 40, '#c99a45', '#f4f1e4') + aspis(32, 72, '#6a2f9a', '#f2c94c')),
    peltast: () => frame(['#ffe3a8', '#8a6a2a'], sand, torso(50, '#3a8a9a', '#8a6a3a') + face(50, 38) + P('M37 34 Q50 14 63 34 Q50 28 37 34Z', '#c9a86a', O) + spear(56, 66, 96, 16) + spear(66, 74, 98, 40) + P('M12 62 Q30 50 44 62 Q38 68 28 62 Q18 68 20 86 Q8 78 12 62Z', '#c8912e', O)),
    thessalian: () => frame(greek, sand, spear(12, 76, 94, 18) + horse('#e8e2d6') + P('M38 64 L40 40 Q50 32 60 40 L60 62Z', '#2458a6', O) + face(50, 30) + helmet(50, 30, '#c99a45', '#2458a6', true) + P('M42 46 Q24 48 18 66 Q34 60 46 60Z', '#f2c94c', O)),
  };
  const punicSky = ['#ffc48a', '#7a2f3a'], dune = '#c29a58';
  Object.assign(UNIT, {
    numidian: () => frame(punicSky, dune, spear(10, 60, 90, 26) + horse('#3a2a20') + P('M38 64 L41 40 Q50 32 59 40 L60 62Z', '#f4ecd8', O) + face(50, 30) + P('M39 27 Q50 8 61 27 Q50 20 39 27Z', '#2a170c', O) + C(32, 58, 11, '#8a5a2a', O) + C(32, 58, 3, '#f2c94c')),
    balearic: () => frame(punicSky, dune, torso(46, '#8a7a4a', '#c9b88a') + face(46, 38) + L(36, 29, 56, 29, '#a8402a', 4) + L(58, 62, 72, 38, '#e9b48a', 6) + P('M72 38 Q96 2 62 10 M72 38 Q100 12 70 6', 'none', 'stroke="#5a3618" stroke-width="2"') + C(66, 9, 5, '#8d99a8', O) + C(80, 84, 4, '#8d99a8', O) + C(88, 90, 4, '#8d99a8', O)),
    libyan: () => frame(punicSky, dune, spear(90, 100, 84, 6) + torso(56, '#a8402a', '#d8c79c') + face(56, 38) + helmet(56, 38, '#b0803a', '#1f5f4a') + `<ellipse cx="32" cy="70" rx="17" ry="25" fill="#e8dcc0" stroke="#a8402a" stroke-width="4"/>` + C(32, 70, 5, '#c8912e', O)),
    iberian: () => frame(punicSky, '#8a7a3a', torso(50, '#f4f1e4', '#7d1b4f') + face(50, 38) + P('M37 36 Q34 16 50 17 Q66 16 63 36 Q58 24 50 25 Q42 24 37 36Z', '#2a170c', O) + P('M70 70 Q92 56 88 24 Q82 40 72 46 Q80 52 66 64Z', '#eef3fa', O) + L(63, 68, 72, 74, '#6b4320', 6) + `<ellipse cx="26" cy="70" rx="14" ry="23" fill="#c8912e" stroke="#7d1b4f" stroke-width="3"/>` + C(26, 70, 4.5, '#cfd6de', O)),
    african: () => frame(['#ffd08a', '#4a1f4a'], dune, spear(94, 100, 82, 4) + torso(58, '#4a1f4a', '#c3ccd6') + face(58, 38) + helmet(58, 38, '#c99a45', '#f4f1e4', true) + L(52, 44, 64, 44, '#4a2a1a', 4) + P('M14 46 Q32 40 50 46 L48 84 Q32 100 16 84Z', '#5d1a3a', 'stroke="#f2c94c" stroke-width="2.6"') + P('M32 52 L37 66 L47 68 L39 76 L42 89 L32 81 L22 89 L25 76 L17 68 L27 66Z', '#f2c94c')),
  });
  Object.assign(UNIT, {
    velites: () => frame(roman, grass, spear(14, 92, 30, 8) + torso(52, '#e8dcc0', '#b32d24') + face(52, 38) + P('M38 32 Q34 14 44 18 L48 24 Q52 18 56 24 L60 18 Q70 14 66 32 Q52 20 38 32Z', '#7a6a5a', O) + spear(62, 70, 90, 14) + C(30, 72, 15, '#a9231d', O) + C(30, 72, 4, '#f2c94c')),
    general: () => frame(['#ffe29a', '#8e2f22'], grass, horse('#f4f1e8') + P('M42 44 Q14 46 10 80 Q30 66 48 62Z', '#c41e1e', O) + P('M38 64 L40 40 Q50 32 60 40 L60 62Z', '#d9a520', O) + face(50, 30) + helmet(50, 30, '#f2c94c', '#d9342b', true) + sword(70, 46, 28)),
    eagle: () => frame(['#ffd86b', '#7a1a14'], grass, L(70, 100, 70, 30, '#5a3618', 4) + P('M70 30 Q52 26 44 8 Q60 18 68 12 Q70 4 76 8 L72 14 Q82 18 96 8 Q88 26 70 30Z', '#f2c94c', O) + P('M58 34 H82 V46 H58Z', '#b32d24', O) + torso(38, '#8e2f22', '#c3ccd6') + face(38, 40) + P('M25 36 Q24 16 38 20 Q52 16 51 36 Q46 24 38 27 Q30 24 25 36Z', '#c9962f', O) + L(46, 68, 70, 64, '#e9b48a', 6)),
  });
  const sky = ['#43305c', '#120c1e'];
  const SPECIAL = {
    ambush: () => frame(['#2f6f3f', '#0f2a1a'], '#1d3a1d', P('M0 100 Q10 40 30 60 Q40 20 60 56 Q80 30 100 62 V100Z', '#1f4f2a') + C(42, 66, 4, '#ffe14a') + C(58, 66, 4, '#ffe14a') + C(42, 66, 1.6, '#000') + C(58, 66, 1.6, '#000') + spear(20, 96, 44, 36) + spear(84, 96, 62, 40)),
    retreat: () => frame(roman, grass, P('M82 30 H44 V16 L14 40 L44 64 V50 H82Z', '#f2c94c', O) + P('M22 74 Q50 98 82 72', 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="5 4"')),
    charge: () => frame(['#ffb347', '#a3190f'], sand, L(4, 40, 30, 40, '#fff', 3) + L(2, 54, 24, 54, '#fff', 3) + L(6, 68, 30, 68, '#fff', 3) + sword(56, 62, 62) + sword(54, 84, 84) + spear(30, 96, 86, 30)),
    hold: () => frame(['#9ab0c8', '#26364a'], '#4a5a3a', scutum(26, 60, '#8b1f1a') + scutum(74, 60, '#8b1f1a') + scutum(50, 68, '#a9231d')),
    oxen: () => frame(sky, '#2a1a12', P('M16 82 L22 62 Q40 50 62 58 L74 48 L90 56 L86 68 L74 68 L70 82 L62 82 L60 72 L36 72 L30 82Z', '#6b4a2e', O) + P('M76 50 Q70 34 80 30 M86 52 Q96 36 88 30', 'none', 'stroke="#f4e9c8" stroke-width="3"') + P('M74 34 Q66 18 76 8 Q76 20 82 22 Q80 30 74 34Z', '#ff7a1a', O) + P('M90 34 Q84 20 94 10 Q92 20 98 26 Q96 32 90 34Z', '#ffb21a', O) + C(78, 24, 4, '#ffe14a') + C(83, 56, 2, '#ff3a1a')),
    pigs: () => frame(['#ffd1dc', '#8a4a5a'], grass, `<ellipse cx="46" cy="66" rx="30" ry="20" fill="#f29aa8" ${O}/>` + C(72, 56, 16, '#f29aa8', O) + `<ellipse cx="84" cy="60" rx="8" ry="6" fill="#e06a80" ${O}/>` + C(82, 60, 1.4, '#3a1420') + C(87, 60, 1.4, '#3a1420') + C(72, 50, 2.4, '#111') + P('M62 46 L60 30 L74 42Z', '#f29aa8', O) + L(30, 82, 28, 94, '#c96a7a', 6) + L(58, 84, 60, 94, '#c96a7a', 6) + P('M17 62 q-10 -4 -6 -12 q6 0 2 6', 'none', 'stroke="#c96a7a" stroke-width="3"')),
    snakes: () => frame(sky, '#3a2a18', P('M32 52 Q18 90 40 94 H62 Q84 90 70 52 L66 44 H36Z', '#c06a3a', O) + L(34, 44, 68, 44, '#8a4520', 6) + P('M46 44 Q30 24 46 18 Q62 14 54 4', 'none', 'stroke="#5fbf3a" stroke-width="6" stroke-linecap="round"') + P('M58 44 Q74 34 76 22', 'none', 'stroke="#8ad43a" stroke-width="5" stroke-linecap="round"') + C(54, 5, 4.5, '#5fbf3a', O) + C(77, 20, 4, '#8ad43a', O) + L(54, 4, 62, 2, '#e8303a', 1.6)),
    chickens: () => frame(roman, sand, `<ellipse cx="48" cy="64" rx="24" ry="20" fill="#f7f2e4" ${O}/>` + C(66, 40, 13, '#f7f2e4', O) + P('M62 28 q0 -12 7 -5 q4 -8 8 3 q7 -3 3 8Z', '#d9342b', O) + P('M78 38 L92 43 L78 48Z', '#f2a71b', O) + C(69, 37, 2.2, '#111') + L(64, 31, 74, 34, '#111', 2) + P('M24 62 Q10 46 22 36 Q24 52 36 54Z', '#f7f2e4', O) + L(42, 83, 40, 94, '#f2a71b', 3) + L(56, 83, 58, 94, '#f2a71b', 3) + C(82, 88, 2, '#e8c24a') + C(88, 84, 2, '#e8c24a') + C(76, 92, 2, '#e8c24a')),
    eclipse: () => frame(['#1a1036', '#4a2a5a'], '#120c1e', C(50, 40, 27, '#ffd23f', 'opacity=".35"') + C(50, 40, 21, '#ffb21a') + C(54, 37, 20, '#0c0818') + C(14, 18, 1.2, '#fff') + C(30, 66, 1, '#fff') + C(86, 54, 1.3, '#fff') + C(22, 40, .9, '#fff')),
    elephant: () => frame(['#ff9e6d', '#7a2a2a'], sand, P('M12 96 L16 56 Q26 32 56 36 Q78 34 84 52 L84 96 L72 96 L70 76 L44 76 L42 96Z', '#8a8a96', O) + C(72, 50, 18, '#9a9aa8', O) + P('M62 38 Q40 36 46 62 Q56 72 66 58Z', '#7a7a88', O) + P('M84 58 Q94 72 88 86 Q86 94 96 92', 'none', 'stroke="#9a9aa8" stroke-width="8" stroke-linecap="round"') + P('M78 64 Q82 82 96 76', 'none', 'stroke="#fff4d6" stroke-width="4" stroke-linecap="round"') + C(79, 46, 3, '#ff3a1a') + L(74, 39, 85, 43, '#241409', 2) + P('M30 37 L34 20 H58 L62 36Z', '#8a5a2a', O)),
  };
  /* badges for units with better weapons (crossed swords on a round seal) and better armour (a gold shield) */
  const blade = rot => `<g transform="rotate(${rot} 20 20)">${P('M17.9 25 V8 L20 3.5 L22.1 8 V25Z', '#fff8dc', 'stroke="#3a0c09" stroke-width="1"')}${P('M14 25 H26 V28 H14Z M18.6 28 H21.4 V34 H18.6Z', '#ffd75e', 'stroke="#3a0c09" stroke-width=".8"')}</g>`;
  const BADGE = {
    wpn: C(20, 20, 18.5, '#ffd75e', 'stroke="#3a0c09" stroke-width="1.5"') + C(20, 20, 15, '#b3170f', 'stroke="#7a4a08" stroke-width="1"') + blade(-42) + blade(42),
    arm: P('M20 1.5 Q28 6 36.5 5.5 V19 Q35.5 32 20 39 Q4.5 32 3.5 19 V5.5 Q12 6 20 1.5Z', '#ffd75e', 'stroke="#3a0c09" stroke-width="1.5"') +
      P('M20 6 Q27 9.5 33 9.5 V19 Q32 29.5 20 35 Q8 29.5 7 19 V9.5 Q13 9.5 20 6Z', '#b3170f', 'stroke="#7a4a08" stroke-width="1"') +
      P('M20 17 Q13 15 9 10.5 Q9.5 17 15 20 Q10 22 10.5 27 Q15 25.5 20 21 Q25 25.5 29.5 27 Q30 22 25 20 Q30.5 17 31 10.5 Q27 15 20 17Z', '#ffd75e') + C(20, 19, 4.6, '#fff1b8', 'stroke="#7a4a08" stroke-width="1.4"'),
  };
  const badge = (k, title) => `<svg class="seal ${k}" viewBox="0 0 40 40" role="img" aria-label="${title}"><title>${title}</title>${BADGE[k]}</svg>`;
  return { badge, unit: t => (UNIT[t] || UNIT.hastati)(), special: k => SPECIAL[k]() };
})();
