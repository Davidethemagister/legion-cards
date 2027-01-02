'use strict';
/* ========== Numbers you can tune ========== */
const TYPES = {
  hastati:  { label:'Hastati',  men:30, atk:10, def:9,  morale:70,  speed:38, cost:60,  pila:1, col:'#b32d24', about:'Young front line. One volley of pila, then swords.' },
  principes:{ label:'Principes',men:28, atk:13, def:12, morale:85,  speed:34, cost:90,  pila:1, col:'#8f1f5c', about:'Experienced second line. Strong all round.' },
  triarii:  { label:'Triarii',  men:20, atk:12, def:18, morale:110, speed:28, cost:110, col:'#d8d2c0', about:'Old spearmen, the last line. Very hard to break.' },
  cretans:  { label:'Cretan archers', men:20, atk:5, def:5, morale:55, speed:40, cost:70, range:230, col:'#2f7f6a', merc:true, about:'Mercenary bowmen.' },
  gauls:    { label:'Gallic warband', men:34, atk:15, def:6, morale:65, speed:44, cost:80, col:'#d9772b', merc:true, about:'Mercenary shock troops. Fierce charge.' },
  equites:  { label:'Equites',   men:20, atk:14, def:8,  morale:75,  speed:70, cost:100, col:'#e0b040', about:'Roman cavalry. Rides down archers.' },
  hoplite:  { label:'Hoplites',  men:28, atk:11, def:13, morale:80,  speed:32, cost:90,  captured:true, col:'#2458a6' },
  phalangite:{ label:'Phalanx',  men:32, atk:13, def:15, morale:90,  speed:28, cost:110, captured:true, col:'#6a2f9a' },
  peltast:  { label:'Peltasts',  men:20, atk:8,  def:6,  morale:55,  speed:46, cost:60,  captured:true, range:180, col:'#3a8a9a' },
  elephant:{ label:'War elephants', men:24, atk:17, def:14, morale:90, speed:30, col:'#7a6a5a' },
  thessalian:{ label:'Thessalian cavalry', men:20, atk:14, def:8, morale:75, speed:70, cost:100, captured:true, col:'#e8e2d6' },
  numidian:{ label:'Numidian horse', men:18, atk:11, def:8, morale:70, speed:78, cost:90, captured:true, col:'#8a5a2a', about:'Light riders from Africa.' },
  balearic:{ label:'Balearic slingers', men:20, atk:8, def:5, morale:55, speed:44, cost:70, captured:true, range:220, col:'#8a7a4a', about:'The best slingers in the world.' },
  libyan:  { label:'Libyan spearmen', men:30, atk:11, def:14, morale:85, speed:30, cost:100, captured:true, col:'#a8402a', about:'Steady African spearmen.' },
  iberian: { label:'Iberian swordsmen', men:30, atk:13, def:10, morale:75, speed:40, cost:90, captured:true, col:'#e8e0d0', about:'Spanish blades.' },
  african: { label:'African veterans', men:28, atk:14, def:15, morale:110, speed:32, cost:130, captured:true, col:'#c99a45', about:"Hannibal's own, veterans of Italy." },
  velites: { label:'Velites', men:22, atk:7, def:5, morale:55, speed:60, cost:50, range:150, col:'#9a7a4a', about:'Light skirmishers. Move 2, slip through your own lines, throw javelins 2 squares.' },
  general: { label:'General', men:16, atk:15, def:16, morale:130, speed:60, cost:800, legend:true, col:'#f0c541', about:'Famous general. Your units next to him hit 20% harder.' },
  eagle:   { label:'Eagle standard', men:16, atk:9, def:16, morale:130, speed:30, cost:600, legend:true, col:'#f0c541', about:'The legion standard. Units next to it hit 10% harder and take 10% less. Do not lose it.' }
};
const RANKS = [ {name:'Recruits', xp:0, bonus:1}, {name:'Veterans', xp:60, bonus:1.15}, {name:'Elite', xp:120, bonus:1.3} ];
const CENTURIONS = ['Marcus Ferox','Gaius Corvus','Titus Valens','Quintus Ursus','Aulus Scaeva','Lucius Brutus','Decimus Lupus','Publius Rufus','Sextus Magnus','Gnaeus Varro','Spurius Ligus','Manius Dento'];
const UNIT_NAMES = { hastati:['The Young Wolves','The Red Boars','The River Lads','The Bold Fifth','The Tiber Hawks','The Swift Hounds','The Bronze Rams','The Hill Foxes'], principes:['The Eagles','The Bulls of Latium','The Iron Sons','The Lions of Alba','The Black Ravens','The Sons of Mars'], equites:['The Swift Horse','The White Riders','The Silver Spurs'], triarii:['The Old Guard','The Stone Wall','The Grey Spears','The Last Line','The Oak Shields'], cretans:['Arrows of Crete','The Cretan Falcons','The Far Shots'], gauls:['The Howling Gauls','The Red Manes','The Wild Sons'], velites:['The Wolf Cloaks','The Quick Darts','The Young Javelins'], general:['Scipio Africanus'], eagle:['The Aquila'] };

/* ========== Campaign (saved in this browser) ========== */
const SAVE = 'legion-save-v1';
let army;
function newUnit(type) {
  const used = army ? army.units.map(u => u.name) : [];
  const name = (UNIT_NAMES[type] || []).find(n => !used.includes(n)) || TYPES[type].label + ' ' + (used.length+1);
  return { type, name, men: TYPES[type].men, xp: 0, centurion: null };
}
function freshArmy() {
  army = { name: 'The Wolves of Rome', gold: 150, wins: 0, greek: 0, units: [] };
  for (const t of ['hastati','hastati','principes','triarii']) army.units.push(newUnit(t));
  return army;
}
function save() { try { localStorage.setItem(SAVE, JSON.stringify(army)); } catch (e) {} }
function load() { try { army = JSON.parse(localStorage.getItem(SAVE)); } catch (e) {} if (!army || !army.units) freshArmy(); }
/* Promotion: at this much experience hastati become principes, and principes become triarii */
const MAX_UNITS = 16;
const GEAR = { wpn:{ price:200, label:'Better weapons', icon:'⚔', note:'+20% hitting' }, arm:{ price:200, label:'Better armour', icon:'🛡', note:'takes 17% less' } };
/* the gold badges a unit wears for its better weapons and armour */
const seals = u => u.wpn || u.arm ? `<span class="seals">${Object.entries(GEAR).filter(([k]) => u[k]).map(([k, x]) => CardArt.badge(k, `${x.label}: ${x.note}`)).join('')}</span>` : '';
const honourPrice = u => (u.lostXp || 0) * 6;
const PROMOTE_XP = 200, NEXT = { hastati:'principes', principes:'triarii' };
function promote(u) {
  if (!NEXT[u.type] || u.xp < PROMOTE_XP) return false;
  const to = NEXT[u.type];
  u.men = Math.max(1, Math.round(u.men * TYPES[to].men / TYPES[u.type].men));
  u.type = to; u.xp = RANKS[1].xp;      // starts the new line as veterans
  return true;
}
const nextStep = u => u.xp < RANKS[1].xp ? 'Veteran at ' + RANKS[1].xp : NEXT[u.type] ? (u.xp < RANKS[2].xp ? 'Elite at ' + RANKS[2].xp : 'Promotion at ' + PROMOTE_XP) : u.xp < RANKS[2].xp ? 'Elite at ' + RANKS[2].xp : 'Top rank';
const rankOf = u => u.xp >= RANKS[2].xp ? 2 : u.xp >= RANKS[1].xp ? 1 : 0;

/* ========== Camp screen ========== */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const refillPrice = u => Math.ceil((TYPES[u.type].men - u.men) * TYPES[u.type].cost / TYPES[u.type].men * 0.6);
function refill(u) {
  const t = TYPES[u.type], miss = t.men - u.men, price = refillPrice(u);
  if (!miss || army.gold < price) return;
  u.xp *= 1 - miss / t.men * 0.5;   // new men water down experience
  u.men = t.men; army.gold -= price;
}
function showCamp(report) {
  $('camp').style.display = 'block';
  const cards = army.units.map((u, i) => {
    const t = TYPES[u.type], rank = rankOf(u), missing = t.men - u.men, price = refillPrice(u);
    const can = p => army.gold < p ? 'disabled' : '';
    const pen = (a, label) => `<button class="pen" data-a="${a}" data-i="${i}" title="${label}" aria-label="${label}">✎</button>`;
    return `<div class="card r${rank}"><div class="portrait">${CardArt.unit(u.type)}<span class="rank">${'★'.repeat(rank)} ${RANKS[rank].name}</span>${seals(u)}</div>
      <div class="plaque"><b>${esc(u.name)}</b>${pen('name', 'Rename unit')}</div><div class="key"></div>
      <div class="body"><div class="who">${t.label}${u.centurion ? ` · Centurion ${esc(u.centurion)}${pen('cent', 'Rename centurion')}` : ''}</div>
      <div class="duo"><span class="stat ${u.wpn ? 'up' : ''}"><i>Attack</i><b>${t.atk}</b></span><span class="stat ${u.arm ? 'up' : ''}"><i>Defence</i><b>${t.def}</b></span></div>
      <div class="hp"><i style="width:${100*u.men/t.men}%"></i><span>${u.men}/${t.men} men</span></div>
      <small>XP ${Math.round(u.xp)} · ${nextStep(u)}</small>
      ${u.battles ? `<small>Fought ${u.battles} · won ${u.won || 0} · ${u.felled || 0} enemies felled</small>` : ''}
      <div class="duo">${Object.entries(GEAR).map(([k, x]) => u[k] ? `<div class="gear own">${CardArt.badge(k, x.label)}<span>${x.label}<em>${x.note}</em></span></div>`
        : `<button class="gear" data-a="gear" data-g="${k}" data-i="${i}" title="${x.note}" ${can(x.price)}>${CardArt.badge(k, x.label)}<span>${x.label}<em>Buy: ${x.price}</em></span></button>`).join('')}</div>
      ${u.lostXp ? `<button class="wide" data-a="honour" data-i="${i}" ${can(honourPrice(u))}>Restore honour: +${u.lostXp} XP for ${honourPrice(u)}</button>` : ''}
      ${missing ? `<button class="wide" data-a="heal" data-i="${i}" ${can(price)}>Heal ${price}</button>` : ''}
      ${u.battles && (u.story || []).length ? `<details><summary>History</summary><small>${u.story.map(esc).join('<br>')}</small></details>` : ''}</div></div>`;
  }).join('');
  const due = army.units.reduce((n, u) => n + refillPrice(u), 0);
  const healAll = due ? `<button data-a="healall" ${army.units.some(u => refillPrice(u) && refillPrice(u) <= army.gold) ? '' : 'disabled'}>${due <= army.gold ? 'Heal all (' + due + ' aurei)' : 'Heal what you can (all costs ' + due + ')'}</button>` : '';
  const full = army.units.filter(u => !TYPES[u.type].legend).length >= MAX_UNITS;
  const owns = k => army.units.some(u => u.type === k);
  const shop = Object.entries(TYPES).filter(([,t]) => t.cost && !t.captured).map(([k,t]) =>
    `<button class="hire" title="${t.about}" data-a="buy" data-i="${k}" ${army.gold < t.cost || (t.legend ? owns(k) : full) ? 'disabled' : ''}><span class="face-art">${CardArt.unit(k)}</span>
     <span>${t.label}<br><small>⚔${t.atk} 🛡${t.def} · ${t.legend && owns(k) ? 'yours' : t.cost + ' aurei'}</small></span></button>`).join('');
  const levies = Math.max(0, 20 - army.units.length);
  $('camp').innerHTML = `<header><span class="eagle">🦅</span><div><h1>${esc(army.name)}</h1>
      <div class="stats">🪙 <b>${army.gold}</b> aurei · 🏆 ${army.wins} victories</div></div>
      <div><button data-a="army">Rename army</button><button data-a="reset">New campaign</button></div></header>
    ${report ? `<div class="report">${report}</div>` : ''}
    <main><section>${CardWar.campaign()}</section>
    <aside><h2>Your deck</h2><p class="decknote">20 unit cards + 10 order cards. You own <b>${army.units.length}</b> units${levies ? `; the other <b>${levies}</b> are plain Levies` : ''}.</p>${healAll}<div class="roster">${cards || 'No units of your own. Buy some.'}</div>
      <h2>Buy new cards</h2><p class="decknote">${full ? `Your army is full (${MAX_UNITS}).` : 'Each one replaces a Levy, keeps its name and gains experience.'}</p><div class="shop">${shop}</div></aside></main>`;
  save();
}
$('camp').addEventListener('click', e => {
  const el = e.target.closest('button'); if (!el) return;
  const a = el.dataset.a, i = el.dataset.i, u = army.units[i];
  const ask = (q, old) => (window.prompt(q, old) || '').trim().slice(0, 30) || old;
  if (el.dataset.town !== undefined) { CardWar.choose(+el.dataset.town); return showCamp(); }
  if (el.dataset.m) return CardWar.musterClick(el.dataset.m, i);
  if (a === 'battle') return CardWar.muster();
  if (a === 'name') u.name = ask('Name this unit', u.name);
  if (a === 'cent') u.centurion = ask('Name your centurion', u.centurion);
  if (a === 'army') army.name = ask('Name your army', army.name);
  if (a === 'reset') { if (!window.confirm('Start again? Your army and veterans will be lost.')) return; freshArmy(); CardWar.choose(0); }
  if (a === 'heal') refill(u);
  if (a === 'healall') [...army.units].sort((x, y) => y.xp - x.xp).forEach(refill);   // veterans first
  if (a === 'gear') { const k = el.dataset.g; if (!u[k] && army.gold >= GEAR[k].price) { u[k] = true; army.gold -= GEAR[k].price; } }
  if (a === 'honour' && army.gold >= honourPrice(u)) { army.gold -= honourPrice(u); u.xp += u.lostXp; u.lostXp = 0; }
  if (a === 'buy') { army.units.push(newUnit(i)); army.gold -= TYPES[i].cost; }
  showCamp();
});

load();
window.addEventListener('DOMContentLoaded', () => { showCamp(); CardWar.resume(); });
