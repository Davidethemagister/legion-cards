'use strict';
/* ========== Card war: a 6x6 tactical battle played with cards ========== */
const CardWar = (() => {
  const N = 6, HAND_MAX = 7, PLAYS = 2, UNIT_CARDS = 20;
  const RUSH_TURNS = 4;   // after this the enemy sends one unit a turn, so its reserves last longer (not in cities marked rush)
  const CAMP = [{ r:5, c:2 }, { r:0, c:3 }], HOME = [5, 0];
  const KIND = { hastati:'sword', principes:'sword', gauls:'sword', triarii:'spear', hoplite:'spear', phalangite:'spear', cretans:'missile', peltast:'missile', equites:'horse', thessalian:'horse', elephant:'horse', velites:'missile', general:'horse', eagle:'spear', numidian:'horse', balearic:'missile', libyan:'spear', iberian:'sword', african:'sword' };
  const KINDS = { sword:{ icon:'🗡', name:'Swords', beats:'spear' }, spear:{ icon:'🔱', name:'Spears', beats:'horse' }, horse:{ icon:'🐎', name:'Cavalry', beats:'missile' }, missile:{ icon:'🏹', name:'Missiles', beats:'spear' } };
  const counter = (a, d) => KINDS[a].beats === d ? 1.5 : (a === 'horse' && d === 'sword') ? 1.15 : KINDS[d].beats === a ? .75 : 1;
  const PIKES = ['hoplite', 'phalangite', 'libyan'];
  const TERRAIN = {
    '.':{ cls:'plain', name:'Open ground', icon:'', note:'No effect.' },
    h:{ cls:'hill', name:'Hill', icon:'⛰', note:'Hit 15% harder, take 20% less. Archers shoot 1 square further. Fortified here you take half damage from the front.' },
    w:{ cls:'wood', name:'Woods', icon:'🌲', note:'Arrows do half damage here. Cavalry must stop, and fights badly (-30%). A unit that stays still here lies in ambush.' },
    m:{ cls:'marsh', name:'Marsh', icon:'🌾', note:'You must stop on entering. Everyone fights worse (-20%), cavalry much worse (-40%).' },
    r:{ cls:'river', name:'River', icon:'🌊', note:'Nobody can cross here. Use a ford.' },
  };
  const CITIES = [
    { name:'Neapolis', rule:'walls', trait:'Shield walls', traitText:'Their men dig in whenever they stand still. Get round their side.', x:30, y:30, reward:220, ai:.3, edge:1.2, about:'Open coast with a few hills. Learn the board here.', map:['......','.w..h.','..h...','...h..','.h..w.','......'],
      foes:['hoplite','hoplite','hoplite','peltast','peltast','thessalian','hoplite','peltast','hoplite','hoplite','hoplite'] },
    { name:'Paestum', rule:'marsh', trait:'Marsh folk', traitText:'The Greeks are not slowed or weakened by marsh. You are.', x:44, y:44, reward:260, ai:.45, edge:1.35, about:'Marshland. Cavalry hates it.', map:['......','mm..w.','.mm...','...mm.','.w..mm','......'],
      foes:['hoplite','hoplite','hoplite','hoplite','peltast','peltast','peltast','thessalian','thessalian','hoplite','hoplite','hoplite'] },
    { name:'Lucania', rule:'hunters', trait:'Forest hunters', traitText:'A Greek who walks into woods vanishes, even after moving.', x:57, y:52, reward:320, ai:.6, edge:1.45, about:'Deep woods. Watch what comes out of them.', map:['......','.ww.h.','w..w..','..w..w','.h.ww.','......'],
      foes:['hoplite','hoplite','hoplite','phalangite','peltast','peltast','peltast','peltast','thessalian','hoplite','hoplite','hoplite','hoplite'] },
    { name:'Heraclea', rule:'elephants', trait:'War elephants', traitText:'Two elephants from the east. Spears stop them. War pigs terrify them.', x:66, y:65, reward:420, ai:.75, edge:1.5, about:'The river Siris. Two fords: whoever holds them holds the field.', map:['......','.h..w.','r.rr.r','......','.w..h.','......'],
      foes:['hoplite','hoplite','hoplite','phalangite','phalangite','peltast','peltast','peltast','thessalian','elephant','elephant','hoplite','hoplite'] },
    { name:'Tarentum', rule:'mercenaries', trait:'Bought swords', traitText:'Their gold has hired Gallic warbands that hit very hard.', x:79, y:55, reward:600, ai:.9, edge:1.5, about:'The great Greek city, its hills and its full phalanx.', map:['h....h','.h..w.','..h...','...h..','.w..h.','h....h'],
      foes:['phalangite','phalangite','phalangite','phalangite','hoplite','hoplite','gauls','gauls','peltast','peltast','peltast','thessalian','phalangite','phalangite'] },
    /* the war with Carthage */
    { war:'punic', name:'Agrigentum', rule:'walls', trait:'Behind the walls', traitText:'Their men dig in whenever they stand still. Get round their side.', x:56, y:76, reward:450, ai:.6, edge:1.4, about:'A walled city in Sicily.', map:['......','.h..h.','..hh..','..w...','.h..h.','......'],
      foes:['libyan','libyan','libyan','iberian','iberian','balearic','balearic','gauls','numidian','libyan','iberian','libyan','libyan'] },
    { war:'punic', name:'Trebia', rule:'hunters', trait:'Ambush in the reeds', traitText:'An enemy who walks into woods vanishes, even after moving.', x:34, y:14, reward:520, ai:.7, edge:1.45, about:'A freezing river in the north. Cross at the fords, and beware the woods.', map:['......','.w..w.','w...w.','rr.r.r','.w..h.','......'],
      foes:['iberian','iberian','iberian','gauls','gauls','libyan','numidian','numidian','balearic','balearic','elephant','iberian','iberian'] },
    { war:'punic', name:'Trasimene', rule:'mist', water:'Lake', trait:'Morning mist', traitText:'Fog for the first three turns, and an enemy in the woods is invisible.', x:45, y:31, reward:600, ai:.75, edge:1.45, about:'A narrow shore between the lake and the wooded hills.', map:['......','r..ww.','rr..h.','rr.w..','r..ww.','......'],
      foes:['gauls','gauls','gauls','iberian','iberian','iberian','libyan','libyan','numidian','numidian','balearic','balearic','gauls','gauls'] },
    { war:'punic', name:'Cannae', rule:'envelop', rush:true, trait:'Double envelopment', traitText:'Their horsemen ride three squares. Guard your sides.', x:68, y:41, reward:750, ai:.85, edge:1.5, about:'An open plain. Nowhere to hide from their cavalry.', map:['......','......','r..h..','r.....','......','......'],
      foes:['gauls','gauls','iberian','iberian','libyan','libyan','libyan','numidian','numidian','numidian','thessalian','balearic','balearic'] },
    { war:'punic', name:'Zama', rule:'hannibal', rush:true, trait:'Hannibal commands', traitText:'His men are veterans, his elephants lead, and he has more tricks than anyone.', x:18, y:77, reward:1200, ai:.85, edge:1.4, about:'Africa. The last battle, against Hannibal himself.', map:['......','.h....','......','...h..','....w.','......'],
      foes:['african','african','african','libyan','libyan','iberian','numidian','numidian','balearic','balearic','elephant','elephant'] },
  ];
  const GREEK = CITIES.filter(c => !c.war).length;
  /* who you are fighting */
  const punic = () => !!(S && S.city.war);
  const them = () => punic() ? 'Carthaginians' : 'Greeks';
  const their = () => punic() ? 'Carthaginian' : 'Greek';
  const ORDERS = {
    charge:{ name:'Charge!', target:'mine', art:'charge', text:'One of your units hits 50% harder this turn.' },
    hold:{ name:'Hold the line', target:'mine', art:'hold', text:'One of your units takes half damage until your next turn.' },
    march:{ name:'Forced march', target:'mine', art:'retreat', text:'One of your units may move again, for free.' },
    rally:{ name:'Rally', target:'mine', art:'hold', text:'One of your units gets back a third of its men.' },
    scouts:{ name:'Scouts', target:'none', art:'ambush', text:'See every hidden enemy until your next turn.' },
    snakes:{ name:'Jars of snakes', target:'foe', art:'snakes', text:'One enemy unit loses a quarter of its men.', weird:true },
    oxen:{ name:'Flaming oxen', target:'foe', art:'oxen', text:'One enemy unit panics: it cannot move or attack on its next turn.', weird:true },
    pigs:{ name:'War pigs', target:'foe', art:'pigs', text:'Enemy cavalry loses half its men. Others lose a few.', weird:true },
    elephant:{ name:'Mad elephant', target:'any', art:'elephant', text:'Pick a square: every unit there and next to it loses men. Yours too!', weird:true },
    chickens:{ name:'Sacred chickens', target:'none', art:'chickens', text:'A good omen: draw 2 more cards.', weird:true },
  };
  let S = null, fast = false, uid = 0;
  /* the battle's own dice: their state is saved, so reloading or undoing never rolls them again */
  const rng = () => { let t = S.seed = (S.seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rand = a => a[rng() * a.length | 0], die = () => 1 + (rng() * 6 | 0), wait = ms => new Promise(r => setTimeout(r, fast ? 0 : ms));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rng() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const root = () => document.getElementById('cardwar');
  const marshFolk = u => u.side === 1 && S.city.rule === 'marsh';
  const pic = t => t === 'elephant' ? CardArt.special('elephant') : CardArt.unit(t);
  const badge = t => t === 'elephant' ? '🐘' : t === 'eagle' ? '🦅' : KINDS[KIND[t]].icon;
  const progress = () => army.greek || 0;
  const dist = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
  const DIRS = [[-1,0],[0,1],[1,0],[0,-1]];   // north, east, south, west
  const inside = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
  const at = (r, c) => S.board.find(u => u.r === r && u.c === c);
  const side = s => S.board.filter(u => u.side === s);
  const ground = p => S.map[p.r][p.c];
  const isCamp = (r, c, s) => CAMP[s].r === r && CAMP[s].c === c;

  /* ----- the campaign map on the home page ----- */
  let chosen = null;
  const terrainMini = c => `<div class="mini">${c.map.map(row => [...row].map(t => `<i class="${TERRAIN[t].cls}">${TERRAIN[t].icon}</i>`).join('')).join('')}</div>`;
  const next = () => Math.min(progress(), CITIES.length - 1);
  function choose(i) { if (i <= progress()) chosen = i; }
  const LANDS = {
    greek:'<path d="M0 0 H38 Q48 12 62 20 Q76 26 80 34 L96 46 Q99 52 92 56 L84 48 Q76 44 70 52 Q68 62 76 66 Q74 74 64 78 L56 80 Q50 70 52 60 Q42 52 34 44 Q18 32 0 24Z"/>',
    punic:'<path d="M14 0 H62 Q58 10 56 18 Q62 30 74 36 L90 40 Q92 46 82 46 L76 44 Q72 50 76 58 Q70 62 66 58 Q64 48 56 40 Q44 32 40 24 Q30 14 14 8Z"/><path d="M44 58 Q56 56 68 60 Q60 72 56 70 Q46 66 44 58Z"/><path d="M0 52 Q14 54 24 58 Q34 62 36 70 Q44 74 56 80 H0Z"/>',
  };
  function campaign() {
    if (chosen === null || chosen > progress()) chosen = next();
    const c = CITIES[chosen], open = k => k <= progress(), war = c.war || 'greek';
    const towns = CITIES.map((k, n) => [k, n]).filter(([k]) => (k.war || 'greek') === war);
    const carthage = open(GREEK);
    return `<div class="campaign"><div class="wars"><button class="${war === 'greek' ? 'on' : ''}" data-town="${Math.min(progress(), GREEK - 1)}">The Greek cities</button><button class="${war === 'punic' ? 'on' : ''}" data-town="${carthage ? Math.min(progress(), CITIES.length - 1) : GREEK}" ${carthage ? '' : 'disabled'}>${carthage ? '' : '🔒 '}The war with Carthage</button></div>
      ${carthage ? '' : '<p class="decknote">Take Tarentum and Carthage declares war.</p>'}
      <div class="italy"><svg viewBox="0 0 100 80" preserveAspectRatio="none"><rect width="100" height="80" fill="#2f5f86"/>
        <g fill="#7a9a4a" stroke="#e8d9a8" stroke-width=".8">${LANDS[war]}</g>
        <polyline points="${towns.map(([k]) => k.x + ',' + k.y * .8).join(' ')}" fill="none" stroke="#f4e6c1" stroke-width=".7" stroke-dasharray="2 1.5"/></svg>
        ${towns.map(([k, n]) => `<button class="town ${k === c ? 'chosen' : ''} ${n < progress() ? 'won' : ''}" style="left:${k.x}%;top:${k.y}%" data-town="${n}" ${open(n) ? '' : 'disabled'}>${n < progress() ? '🦅' : open(n) ? '⚔' : '🔒'} ${k.name}</button>`).join('')}</div>
      <div class="brief">${terrainMini(c)}<div><b>${c.name}</b><br>${c.about}<br><i>${c.trait}: ${c.traitText}</i><br><small>${c.foes.length} enemy units · Reward ${c.reward} aurei</small></div></div>
      <div class="actions"><button class="go" data-a="battle">⚔ Fight ${c.war ? 'at' : 'for'} ${c.name}</button></div></div>`;
  }

  /* ----- start a battle ----- */
  const unit = (s, type, name, men, xp, src) => ({ id:++uid, side:s, type, name, men, max:TYPES[type].men, rank: xp >= RANKS[2].xp ? 2 : xp >= RANKS[1].xp ? 1 : 0, src, dealt:0, used:false, r:-1, c:-1, face: s ? 2 : 0, wpn: !!(src && src.wpn), arm: !!(src && src.arm) });
  const DISHONOUR = 20;
  const LEVY_CYCLE = ['hastati','equites','cretans','hastati','principes','gauls','hastati','triarii'];
  const LEVY_MAX = { hastati:12, principes:4, triarii:4, cretans:6, equites:5, gauls:5, velites:6 };
  let camp = null;
  const places_ = () => army.units.slice(0, UNIT_CARDS).length - camp.out.size + Object.values(camp.levy).reduce((a, b) => a + b, 0);
  function muster() {
    if (chosen === null) chosen = next();
    const levy = Object.fromEntries(Object.keys(LEVY_MAX).map(t => [t, 0]));
    for (let i = 0; i < UNIT_CARDS - Math.min(army.units.length, UNIT_CARDS); i++) levy[LEVY_CYCLE[i % LEVY_CYCLE.length]]++;
    camp = { out:new Set(), levy };
    drawMuster(); window.scrollTo(0, 0);
  }
  function drawMuster() {
    const c = CITIES[chosen], seenFoes = c.foes.reduce((n, t) => (n[t] = (n[t] || 0) + 1, n), {}), full = places_();
    const mine = army.units.slice(0, UNIT_CARDS).map((u, i) => `<button class="unitpick ${camp.out.has(i) ? 'out' : ''}" data-m="unit" data-i="${i}">${camp.out.has(i) ? '🏠' : '✅'} <b>${esc(u.name)}</b><small>${badge(u.type)} ${TYPES[u.type].label} · ${u.men}/${TYPES[u.type].men} men${'★'.repeat(rankOf(u)) && ' · ' + '★'.repeat(rankOf(u))}${seals(u)}</small></button>`).join('');
    const levies = Object.keys(LEVY_MAX).map(t => `<div class="levy"><span>${badge(t)} ${TYPES[t].label}</span><button data-m="less" data-i="${t}" ${camp.levy[t] ? '' : 'disabled'} aria-label="Fewer ${TYPES[t].label}">−</button><b>${camp.levy[t]}</b><button data-m="more" data-i="${t}" ${camp.levy[t] < LEVY_MAX[t] && full < UNIT_CARDS ? '' : 'disabled'} aria-label="More ${TYPES[t].label}">+</button></div>`).join('');
    document.getElementById('camp').innerHTML = `<div class="muster"><h2>March on ${c.name}</h2>
      <div class="brief">${terrainMini(c)}<div><b>Your scouts report</b><br>${Object.entries(seenFoes).map(([t, n]) => `${n} ${TYPES[t].label}`).join(', ')}.<br>${c.about}<br><i>${c.trait}: ${c.traitText}</i></div></div>
      <div class="march"><button data-m="back">← Back</button><span>Places filled <b class="${full === UNIT_CARDS ? '' : 'short'}">${full}/${UNIT_CARDS}</b></span><button class="go" data-m="go" ${full === UNIT_CARDS ? '' : 'disabled'}>⚔ March</button></div>
      <h3>Your units</h3><p class="decknote">Tap one to leave it at home. Then fill its place with a levy below.</p><div class="picks">${mine}</div>
      <h3>Levies</h3><div class="levies">${levies}</div></div>`;
  }
  function musterClick(what, i) {
    if (what === 'back') { camp = null; return showCamp(); }
    if (what === 'unit') {
      const n = +i, type = army.units[n].type;
      if (camp.out.has(n)) { camp.out.delete(n); if (places_() > UNIT_CARDS) { const t = camp.levy[type] ? type : Object.keys(camp.levy).sort((a, b) => camp.levy[b] - camp.levy[a])[0]; camp.levy[t]--; } }
      else camp.out.add(n);
    }
    if (what === 'less') camp.levy[i]--;
    if (what === 'more' && places_() < UNIT_CARDS) camp.levy[i]++;
    if (what === 'go') {
      if (places_() !== UNIT_CARDS) return;
      const own = army.units.slice(0, UNIT_CARDS).filter((_, n) => !camp.out.has(n));
      // the levies keep the usual mixed order
      const left = { ...camp.levy }, levy = [];
      while (Object.values(left).some(n => n > 0)) for (const t of [...LEVY_CYCLE, 'velites']) if (left[t] > 0) { left[t]--; levy.push(t); }
      camp = null; return battle({ own, levy });
    }
    drawMuster();
  }
  function battle(picks) {
    if (chosen === null) chosen = next();
    document.getElementById('camp').style.display = 'none'; root().style.display = 'block'; window.scrollTo(0, 0);
    const city = CITIES[chosen], count = {};
    const mine = (picks ? picks.own : army.units.slice(0, UNIT_CARDS)).map(u => unit(0, u.type, u.name, u.men, u.xp, u));
    for (let i = 0; mine.length < UNIT_CARDS; i++) { const t = picks ? picks.levy[i] : LEVY_CYCLE[i % LEVY_CYCLE.length]; mine.push(unit(0, t, 'Levy ' + TYPES[t].label + ' ' + (i + 1), TYPES[t].men, 0, null)); }
    S = { seed: Math.random() * 4294967296 | 0 };
    const deck = shuffle([...mine.map(u => ({ unit:u })), ...Object.keys(ORDERS).map(k => ({ order:k }))]);
    // the opening draw always holds at least two units
    for (let i = 0; i < 2; i++) if (!deck[i].unit) { const j = deck.findIndex((d, n) => n > 2 && d.unit); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    const foes = city.foes.map(t => unit(1, t, TYPES[t].label + ' ' + (count[t] = (count[t] || 0) + 1), TYPES[t].men, city.ai > .8 ? RANKS[1].xp : 0, null));
    const foeDeck = shuffle([...foes]); // a copy: every foe stays listed for saving
    S = { seed:S.seed, city, turn:0, board:[], deck, hand:[], foeDeck, hold:[0,0], phase:'play', offer:[], picked:[], plays:0, sel:null, look:null, over:null, busy:false, scout:false, eclipse:false, log:'', flash:null, history:[], pending:null, showLog:false, trail:[], undo:[], map:[...city.map], fog: city.rule === 'mist' ? 4 : 0, had:[], banners:[], events:[] };
    const first = 3 + (rng() * 4 | 0); S.events = rng() < .5 ? [first] : [first, first + 4 + (rng() * 3 | 0)];
    S.mine = mine; S.foes = foes;     // remembered so that experience can be handed out afterwards
    newTurn();
  }

  /* ----- saving the battle, and taking a move back ----- */
  const KEY = 'legion-battle-v1';
  const KEEP = ['seed','turn','hold','phase','picked','plays','over','scout','eclipse','log','history','trail','map','fog','had','banners','events'];
  function snapshot() {
    const id = u => u.id, card = c => c.unit ? { u:c.unit.id } : { order:c.order };
    const d = { v:1, city:CITIES.indexOf(S.city), units:[...S.mine, ...S.foes].map(u => ({ ...u, src: u.src && !S.over ? army.units.indexOf(u.src) : null })),
      mine:S.mine.map(id), foes:S.foes.map(id), board:S.board.map(id), foeDeck:S.foeDeck.map(id), deck:S.deck.map(card), hand:S.hand.map(card), offer:S.offer.map(card) };
    KEEP.forEach(k => d[k] = S[k]);
    return JSON.stringify(d);
  }
  function restore(json) {
    const d = JSON.parse(json); if (d.v !== 1 || !CITIES[d.city]) throw new Error('old save');
    const byId = new Map(d.units.map(u => [u.id, { ...u, src: u.src === null ? null : army.units[u.src] }]));
    const pick = i => { const u = byId.get(i); if (!u) throw new Error('broken save'); return u; };
    const card = c => c.order ? { order:c.order } : { unit:pick(c.u) };
    const next = { city:CITIES[d.city], mine:d.mine.map(pick), foes:d.foes.map(pick), board:d.board.map(pick), foeDeck:d.foeDeck.map(pick), deck:d.deck.map(card), hand:d.hand.map(card), offer:d.offer.map(card),
      sel:null, look:null, pending:null, flash:null, busy:false, showLog:false, undo: S ? S.undo : [], map:[...CITIES[d.city].map], fog:0, had:[], banners:[], events:[] };
    KEEP.forEach(k => { if (d[k] !== undefined) next[k] = d[k]; });
    S = next; uid = Math.max(uid, ...byId.keys());
  }
  const forget = () => { try { localStorage.removeItem(KEY); } catch (e) {} };
  function keep() { if (S && !S.busy) try { localStorage.setItem(KEY, snapshot()); } catch (e) {} }
  /* after a reload: carry on where the battle was */
  function resume() {
    let json = null; try { json = localStorage.getItem(KEY); } catch (e) {}
    if (!json) return false;
    try { S = null; restore(json); } catch (e) { S = null; forget(); return false; }
    chosen = CITIES.indexOf(S.city);
    document.getElementById('camp').style.display = 'none'; root().style.display = 'block';
    render(); return true;
  }
  /* a move can be taken back unless it showed you something new */
  const sighted = () => side(1).filter(seen).map(u => u.id);
  function act(fn, final) {
    const before = snapshot(), known = new Set(sighted()), hidden = side(1).filter(u => u.ambush).length, stack = S.undo;
    fn();
    if (!S || S.over) return;
    const learned = final || sighted().some(i => !known.has(i)) || side(1).filter(u => u.ambush).length < hidden;
    if (learned) stack.length = 0; else stack.push(before);
    render();
  }
  function undo() {
    if (!S || S.busy || S.over || !S.undo.length) return;
    restore(S.undo.pop()); S.log = 'Taken back.'; render();
  }

  /* ----- surprises: one or two a battle, and nobody controls them ----- */
  function announce(icon, title, text) { S.banners.push({ icon, title, text }); }
  function surprise() {
    const all = () => [...S.board], kinds = ['storm', 'fog', 'mutiny', 'plague', 'quake'].filter(k =>
      !S.had.includes(k) && !(k === 'fog' && S.fog) && (k === 'storm' || k === 'fog' || (k === 'quake' ? all().some(u => ground(u) === 'h') : all().length > 1)));
    if (!kinds.length) return;
    const k = rand(kinds), toll = hit => { const mine = hit.filter(u => u.side === 0).length; return `${mine} of your units and ${hit.length - mine} of theirs suffer.`; };
    S.had.push(k);
    let icon, title, text;
    if (k === 'storm') {
      const open = [];
      S.map.forEach((row, r) => [...row].forEach((t, c) => { if (t === '.' && r > 0 && r < N - 1) open.push({ r, c }); }));
      shuffle(open).slice(0, 4).forEach(p => S.map[p.r] = S.map[p.r].slice(0, p.c) + 'm' + S.map[p.r].slice(p.c + 1));
      [icon, title, text] = ['⛈', 'Sudden storm', 'Rain turns four patches of open ground into marsh for the rest of the battle.'];
    }
    if (k === 'fog') { S.fog = 1; [icon, title, text] = ['🌫', 'Thick fog', 'Until your next turn nobody can see or shoot beyond the next square.']; }
    if (k === 'mutiny') {
      const u = rand(all()); u.panic = true;
      [icon, title, text] = ['✊', 'Mutiny', u.side ? `A ${their()} unit refuses its orders this turn.` : `${u.name} refuse their orders this turn.`];
    }
    if (k === 'plague') {
      const s = rand([0, 1].filter(s => side(s).length)), hit = side(s); hit.forEach(u => loses(u, u.men * .12));
      [icon, title, text] = ['🤢', 'Sickness', `A fever runs through ${s ? 'the ' + their() : 'your'} camp: every unit of ${s ? 'theirs' : 'yours'} on the field loses men.`];
    }
    if (k === 'quake') { const hit = all().filter(u => ground(u) === 'h'); hit.forEach(u => loses(u, u.men * .2)); [icon, title, text] = ['🌋', 'Earthquake', 'The hills shake. ' + toll(hit)]; }
    announce(icon, title, text); note(`${icon} ${title}: ${text}`);
  }

  /* ----- your turn ----- */
  function newTurn() {
    S.turn++; S.plays = PLAYS; S.undo.length = 0; side(0).forEach(u => u.fought = false); S.sel = null; S.scout = false;
    side(0).forEach(u => { u.moved = false; u.bonus = false; u.charge = false; u.guard = false; u.closed = false; });
    if (campHeld(0)) return;
    const back = fallBack();
    if (S.fog) S.fog--;
    if (S.events[0] === S.turn) { S.events.shift(); surprise(); if (checkArmies()) return; }
    drawCards(); S.log = back + S.log;
    if (S.history.some(h => h.turn === S.turn - 1 && h.foe)) S.look = { report:S.turn - 1 };
    render();
  }
  function campHeld(s) {
    const there = side(s).some(u => isCamp(u.r, u.c, 1 - s));
    S.hold[s] = there ? S.hold[s] + 1 : 0;
    if (S.hold[s] >= 2) { finish(s === 0, s === 0 ? 'Your men held the enemy camp.' : `The ${them()} held your camp.`); return true; }
    return false;
  }
  /* draw three, take two; the third goes back into the deck at random */
  function drawCards() {
    S.offer = S.deck.splice(0, 3); S.picked = [];
    if (S.offer.length < 3) { S.hand.push(...S.offer); S.offer = []; return afterKeep(); }
    S.phase = 'pick'; S.log = `Turn ${S.turn}: choose 2 of these 3 cards. Tap one to read it, tap it again to take it.`;
  }
  function pickOffer(i) {
    const card = S.offer[i]; if (!card || S.busy) return;
    S.look = { card };
    if (!S.sel || S.sel.offer !== i) { S.sel = { offer:i }; return render(); }
    S.sel = null; S.offer.splice(i, 1); S.picked.push(card); S.hand.push(card);
    if (S.picked.length === 2) {
      S.offer.forEach(back => S.deck.splice(rng() * (S.deck.length + 1) | 0, 0, back));
      S.offer = []; S.look = null; afterKeep();
    } else S.log = 'Now choose one more.';
    render();
  }
  function afterKeep() {
    S.phase = S.hand.length > HAND_MAX ? 'discard' : 'play';
    S.log = S.phase === 'discard' ? `Your hand is full: throw away ${S.hand.length - HAND_MAX}. Tap a card to read it, tap it again to throw it away.` : `Play up to ${PLAYS} cards and move every unit once, then end your turn.`;
  }

  /* ----- moving ----- */
  const range = u => u.type && KIND[u.type] === 'missile' && !S.fog ? 2 + (ground(u) === 'h' ? 1 : 0) : 1;
  const engaged = u => S.board.some(f => f.side !== u.side && dist(u, f) === 1);
  function reach(u) {
    const steps = u.type === 'velites' ? 2 : KIND[u.type] === 'horse' && u.type !== 'elephant' && !engaged(u) ? (u.side && S.city.rule === 'envelop' ? 3 : 2) : 1, seen = new Map([[u.r * N + u.c, 0]]), out = [];
    let edge = [{ r:u.r, c:u.c }];
    for (let n = 0; n < steps; n++) {
      const next = [];
      for (const p of edge) DIRS.forEach(([dr, dc], face) => {
        const r = p.r + dr, c = p.c + dc, k = r * N + c;
        const o = inside(r, c) && at(r, c);
        const through = o && u.type === 'velites' && o.side === u.side;
        if (!inside(r, c) || seen.has(k) || S.map[r][c] === 'r' || (o && !through && !unseen(u, o))) return;
        seen.set(k, n); if (!through) out.push({ r, c, face, from:p });
        if (o && !through) return;
        const t = S.map[r][c];
        if ((t !== 'm' || marshFolk(u)) && !(t === 'w' && KIND[u.type] === 'horse')) next.push({ r, c });
      });
      edge = next;
    }
    return out;
  }
  const canMove = u => u.side === 0 && !u.moved && !u.panic;
  function move(u, to) {
    // walking into a hidden unit stops you just short of it
    const short = to.from && at(to.from.r, to.from.c) && at(to.from.r, to.from.c) !== u ? u : to.from;
    const stop = at(to.r, to.c) ? short : to, free = !engaged(u);
    u.bonus = false; u.fort = false; u.ambush = false; u.moved = true; u.used = true; u.r = stop.r; u.c = stop.c; u.face = to.face;
    u.closed = free && engaged(u);
    springAmbush(u);
  }
  /* swap: two friends side by side trade squares, each taking over the way the other was facing. It costs both their move */
  const partners = u => canMove(u) ? side(0).filter(o => o !== u && canMove(o) && dist(u, o) === 1) : [];
  function trade(a, b) {
    const free = [a, b].map(u => !engaged(u)), put = (u, p) => Object.assign(u, p, { moved:true, fort:false });
    const pa = { r:a.r, c:a.c, face:a.face }, pb = { r:b.r, c:b.c, face:b.face };
    put(a, pb); put(b, pa);
    [a, b].forEach((u, i) => u.closed = free[i] && engaged(u));
  }
  function swap(a, b) {
    const known = visible(a);
    trade(a, b);
    [a, b].forEach(u => { u.bonus = u.ambush = false; u.used = true; });
    // never name an enemy you could not see
    const said = [known && visible(b) ? `${a.name} and ${b.name} change places.` : 'Two enemy units change places.'];
    if (known || visible(b)) note(said[0], a.side); else said.pop();
    for (const u of [a, b]) { S.log = ''; if (!u.dead) springAmbush(u); if (S.log) said.push(S.log); }
    S.log = said.join(' ');
  }
  /* see how a swap would go without really doing it */
  function ifSwapped(a, b, fn) {
    const keep = [a, b].map(u => ({ r:u.r, c:u.c, face:u.face, moved:u.moved, fort:u.fort, closed:u.closed }));
    trade(a, b); const out = fn(); Object.assign(a, keep[0]); Object.assign(b, keep[1]); return out;
  }
  function swapMode() {
    const u = S.sel && S.sel.board;
    if (!u || S.busy || S.over || S.phase !== 'play' || !partners(u).length) return;
    S.sel = { board:u, swap:!S.sel.swap }; S.pending = null; S.look = { r:u.r, c:u.c };
    if (S.sel.swap) S.log = `Tap the unit that changes places with ${u.name}. Both use their move.`;
    render();
  }
  /* hidden units strike first, and harder, whoever comes next to them */
  function springAmbush(m) {
    for (const a of S.board.filter(a => a.side !== m.side && a.ambush && dist(a, m) === 1)) {
      if (m.dead) break;
      a.ambush = false; a.face = dirTo(a, m); a.used = m.used = true; m.closed = false;
      const hit = strike(a, m, [{ m:1.5, why:'ambush' }, ...flankWhy(m, angle(m, a))]), lost = loses(m, hit.n); a.dealt += lost;
      S.log = `Ambush! ${a.name} burst out of the woods: ${m.name} lose ${lost} men.` + (m.dead ? ' They are destroyed!' : '');
      note(S.log, a.side, chips(hit.why));
      const flash = S.flash = [{ u:m, n:lost, r:m.r, c:m.c }];
      setTimeout(() => { if (S && S.flash === flash) { S.flash = null; render(); } }, fast ? 0 : 1100);
    }
  }
  const unseen = (viewer, o) => o.side !== viewer.side && o.ambush;
  function fortify() {
    const u = S.sel && S.sel.board;
    if (!u || S.busy || S.over || S.phase !== 'play' || !canMove(u)) return;
    act(() => dig(u));
  }
  function dig(u) {
    u.fort = true; u.moved = true; u.bonus = false; u.used = true; S.sel = null; S.look = { r:u.r, c:u.c };
    S.log = `${u.name} dig in${ground(u) === 'h' ? ' on the hill' : ''}.`; note(S.log); S.pending = null; render();
  }
  /* regroup: once a battle for each unit. It stands where it is, open to attack, and if it lives it is back by the camp next turn */
  const REGROUP = .15;
  const canRegroup = u => canMove(u) && !u.regrouped && u.men < u.max;
  function regroup() {
    const u = S.sel && S.sel.board;
    if (!u || S.busy || S.over || S.phase !== 'play' || !canRegroup(u)) return;
    act(() => {
      const men = Math.min(u.max, u.men + Math.floor(u.max * REGROUP)), n = men - u.men;
      u.men = men; u.regroup = u.regrouped = true; u.moved = true; u.used = true; u.bonus = u.fort = u.charge = u.ambush = false;
      S.sel = null; S.pending = null; S.look = { r:u.r, c:u.c };
      S.log = `${u.name} regroup: ${n} ${n === 1 ? 'man returns' : 'men return'} to the ranks. If they survive, they fall back to your camp next turn.`; note(S.log);
    });
  }
  /* the free square in your first row nearest the camp; if that row is full, the next row up */
  function rallyPoint(u) {
    if (u.r === HOME[0]) return u;
    const free = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (S.map[r][c] !== 'r' && (!at(r, c) || at(r, c) === u)) free.push({ r, c });
    return free.sort((a, b) => b.r - a.r || dist(a, CAMP[0]) - dist(b, CAMP[0]) || Math.abs(a.c - u.c) - Math.abs(b.c - u.c))[0];
  }
  function fallBack() {
    const back = side(0).filter(u => u.regroup);
    back.forEach(u => { const p = rallyPoint(u); u.r = p.r; u.c = p.c; u.face = 0; u.regroup = false; note(`${u.name} have regrouped by your camp.`); });
    return back.map(u => `${u.name} are back by your camp. `).join('');
  }
  /* at the end of a side's turn, units that stayed quiet in the woods slip out of sight */
  const hide = s => side(s).forEach(u => { if (ground(u) === 'w' && (!u.moved || s === 1 && (S.city.rule === 'hunters' || S.city.rule === 'mist')) && !u.fresh && !u.fought) u.ambush = true; });

  /* ----- what you can see ----- */
  const sight = u => S.fog ? 1 : KIND[u.type] === 'horse' ? 3 : 2;
  const seen = f => S.scout || !f.ambush && (side(0).some(u => dist(u, f) <= sight(u)) || dist(CAMP[0], f) <= (S.fog ? 1 : 2));
  const seenByFoe = m => !m.ambush && (side(1).some(u => dist(u, m) <= sight(u)) || dist(CAMP[1], m) <= (S.fog ? 1 : 2));

  /* ----- playing a card ----- */
  const deploySquares = s => Array.from({ length:N }, (_, c) => ({ r:HOME[s], c })).filter(p => !at(p.r, p.c) && S.map[p.r][p.c] !== 'r');
  function targets() {
    if (!S.sel || S.busy || S.over || S.phase !== 'play') return [];
    if (S.sel.swap) return partners(S.sel.board);
    if (S.sel.board) return canMove(S.sel.board) ? reach(S.sel.board) : [];
    const card = S.hand[S.sel.hand];
    if (!card || S.plays < 1) return [];
    if (card.unit) return deploySquares(0);
    const o = ORDERS[card.order];
    if (o.target === 'mine') return side(0).filter(u => !(u.regroup && (card.order === 'march' || card.order === 'charge')) && (card.order !== 'march' || u.moved));
    if (o.target === 'foe') return side(1).filter(u => !u.ambush || S.scout);
    if (o.target === 'any') return Array.from({ length:N * N }, (_, i) => ({ r: i / N | 0, c: i % N }));
    return [];
  }
  function loses(u, n) {
    if (u.dead) return 0;
    n = Math.min(u.men, Math.max(1, Math.round(n))); u.men -= n;
    const breaks = u.max * (u.type === 'triarii' || u.rank === 2 ? .2 : .3);
    if (u.men < breaks) {
      u.dead = true; S.board.splice(S.board.indexOf(u), 1);
      if (u.side === 0 && u.src && u.rank) {
        const who = u.src.centurion ? `Centurion ${u.src.centurion} and ` : '';
        announce('🕯', `${u.name} have fallen`, `${who}the ${RANKS[u.rank].name.toLowerCase()}${u.src.battles ? ` of ${u.src.battles} battle${u.src.battles === 1 ? '' : 's'}` : ''} are cut down at ${S.city.name}. The survivors will come home weakened and in dishonour.`);
        note(`🕯 ${u.name} have fallen at ${S.city.name}.`);
      }
      if (u.type === 'eagle') {
        announce('🦅', 'The Eagle has fallen', 'Your men see the standard go down and lose heart: every unit of yours on the field loses men.');
        side(u.side).forEach(x => loses(x, x.men * .1));
      }
    }
    return n;
  }
  /* scouts, chickens and an elephant tell you things, so they cannot be taken back */
  function play(p) { const k = S.hand[S.sel.hand].order; act(() => playCard(p), k === 'scouts' || k === 'chickens' || k === 'elephant'); }
  function playCard(p) {
    const i = S.sel.hand, card = S.hand[i];
    S.hand.splice(i, 1); S.plays--; S.sel = null;
    if (card.unit) {
      const u = card.unit; u.r = p.r; u.c = p.c; u.face = 0; u.bonus = true; u.moved = false; u.used = true; u.fresh = true; S.board.push(u);
      S.sel = { board:u }; S.log = `${u.name} arrive. They can move straight away.`; return render();
    }
    const k = card.order, o = ORDERS[k], u = p && at(p.r, p.c);
    S.log = `${o.name}! `;
    if (k === 'charge') { u.charge = true; u.used = true; S.log += `${u.name} lower their weapons.`; }
    if (k === 'hold') { u.guard = true; S.log += `${u.name} lock shields.`; }
    if (k === 'march') { u.moved = false; u.bonus = true; S.sel = { board:u }; S.log += `${u.name} may move again.`; }
    if (k === 'rally') { u.men = Math.min(u.max, u.men + Math.ceil(u.max / 3)); S.log += `${u.name} rally.`; }
    if (k === 'scouts') { S.scout = true; S.log += 'Your scouts report every enemy.'; }
    if (k === 'snakes') S.log += `${u.name} lose ${loses(u, u.men * .25)} men.`;
    if (k === 'oxen') { u.panic = true; S.log += 'An enemy unit panics.'; }
    if (k === 'pigs') S.log += `${u.name} lose ${loses(u, u.men * (KIND[u.type] === 'horse' ? .5 : .12))} men.`;
    if (k === 'elephant') { const hit = S.board.filter(x => dist(x, p) <= 1); hit.forEach(x => loses(x, x.max * .3)); S.log += hit.length ? `It tramples ${hit.length} unit${hit.length > 1 ? 's' : ''}.` : 'It runs off without hitting anyone.'; }
    if (k === 'chickens') { const more = S.deck.splice(0, 2); S.hand.push(...more); afterKeep(); S.log = 'Sacred chickens! ' + S.log; }
    note(S.log);
    if (!checkArmies()) render();
  }

  /* ----- fighting ----- */
  const dirTo = (a, b) => Math.abs(b.r - a.r) >= Math.abs(b.c - a.c) ? (b.r < a.r ? 0 : 2) : (b.c > a.c ? 1 : 3);
  const angle = (def, att) => { const d = (dirTo(def, att) - def.face + 4) % 4; return d === 0 ? 'front' : d === 2 ? 'back' : 'side'; };
  const flankBonus = (d, from) => { if (from === 'front') return 1; let b = from === 'side' ? 1.5 : 2; if (PIKES.includes(d.type)) b *= 1.3; return d.type === 'triarii' ? 1 + (b - 1) / 2 : b; };
  const supported = d => S.board.some(f => f !== d && f.side === d.side && dist(f, d) === 1);
  const beside = (u, type) => S.board.some(f => f !== u && f.side === u.side && f.type === type && dist(f, u) === 1);
  /* gear bought in camp, and the general and the eagle */
  function kit(a, d, add) {
    if (a.wpn) add(1.2, 'better weapons'); if (d.arm) add(.83, 'target has better armour');
    if (beside(a, 'general')) add(1.2, 'the general is near');
    if (beside(a, 'eagle')) add(1.1, 'under the eagle'); if (beside(d, 'eagle')) add(.9, 'target under the eagle');
  }
  /* everything that makes a blow stronger or weaker, with the reason in words */
  function factors(a, d, extra, pierce) {
    const f = [], add = (m, why) => { if (Math.abs(m - 1) > .005) f.push({ m, why }); };
    const t = ground(a), dt = ground(d), k = KIND[a.type], dk = KIND[d.type], shot = dist(a, d) > 1;
    add(counter(k, dk), `${KINDS[k].name.toLowerCase()} vs ${KINDS[dk].name.toLowerCase()}`);
    extra.forEach(x => add(x.m, x.why));
    add(RANKS[a.rank].bonus, RANKS[a.rank].name.toLowerCase());
    add(Math.sqrt(a.men / a.max), 'attacker has lost men');
    if (t === 'h') add(1.15, 'attacking from a hill'); if (t === 'm' && !marshFolk(a)) add(k === 'horse' ? .6 : .8, 'fighting in a marsh'); if (t === 'w' && k === 'horse') add(.7, 'cavalry in woods');
    if (dt === 'h') add(.8, 'target on a hill'); if (dt === 'w' && shot) add(.5, 'arrows into woods'); if (isCamp(d.r, d.c, d.side)) add(.8, 'target in its camp');
    if (d.guard && !pierce) add(.5, 'shields locked');
    if (d.fort && !pierce && angle(d, a) === 'front') add(dt === 'h' ? .625 : .7, 'target dug in');     // dug in: 30% less, half on a hill
    if (supported(d)) add(.85, 'target has a friend beside it');
    kit(a, d, add);
    return f;
  }
  /* men lost for a given roll of the die */
  function blow(a, d, list, roll) {
    let p = TYPES[a.type].atk * (.7 + roll * .1) * list.reduce((v, x) => v * x.m, 1);
    if (a.side) p *= S.city.edge; else p /= S.city.edge;     // better troops hit harder and stand longer
    return p * 9 / (TYPES[d.type].def + 2);
  }
  function strike(a, d, extra, pierce) { const roll = die(), why = factors(a, d, extra, pierce); return { roll, why, n: blow(a, d, why, roll) }; }
  const flankWhy = (d, from) => from === 'front' ? [] : [{ m:flankBonus(d, from), why: from === 'side' ? 'flank attack' : 'attack from behind' }];
  /* one attack and the answer to it, before the dice */
  function clash(a, d) {
    const from = angle(d, a), shot = dist(a, d) > 1, charge = KIND[a.type] === 'horse' && a.moved;
    const extra = [...flankWhy(d, from)];
    if (charge) extra.push({ m:1.25, why:'cavalry charge' });
    if (a.charge) extra.push({ m:1.5, why:'Charge! card' });
    if (KIND[a.type] === 'missile' && !shot) extra.push({ m:.6, why:'archers caught up close' });
    // the defender hits back, much less well if taken from the side or behind
    const back = shot || d.panic ? null : [{ m: from === 'front' ? .7 : PIKES.includes(d.type) ? .25 : .4, why:'hitting back' }];
    return { from, shot, charge, extra, back };
  }
  const chips = why => why.map(x => `<i class="chip ${x.m > 1 ? 'up' : 'down'}">${x.m > 1 ? '▲' : '▼'} ${x.why} ${x.m > 1 ? '+' : '−'}${Math.round(Math.abs(x.m - 1) * 100)}%</i>`).join(' ');

  /* ----- pila: one volley, thrown by legionaries as they first close with the enemy ----- */
  const armed = u => u.side === 0 && !!TYPES[u.type].pila && !u.threw;
  const canThrow = (a, d) => armed(a) && a.closed && dist(a, d) === 1;
  const VOLLEY = .55;
  function volleyFactors(a, d) {
    const f = [{ m:VOLLEY, why:'javelins' }], add = (m, why) => { if (Math.abs(m - 1) > .005) f.push({ m, why }); };
    add(RANKS[a.rank].bonus, RANKS[a.rank].name.toLowerCase()); add(Math.sqrt(a.men / a.max), 'thrower has lost men');
    if (ground(a) === 'h') add(1.15, 'thrown from a hill');
    if (ground(d) === 'h') add(.8, 'target on a hill'); if (ground(d) === 'w') add(.5, 'javelins into woods'); if (isCamp(d.r, d.c, d.side)) add(.8, 'target in its camp');
    if (supported(d)) add(.85, 'target has a friend beside it');
    kit(a, d, add);
    return f;
  }

  /* ----- the forecast ----- */
  const visible = f => f.side === 0 || (!f.ambush || S.scout) && seen(f);
  /* try a square without really going there */
  function fromSquare(u, to, fn) {
    const keep = { r:u.r, c:u.c, face:u.face, moved:u.moved, fort:u.fort };
    const free = !engaged(u), closed = u.closed;
    Object.assign(u, { r:to.r, c:to.c, face:to.face, moved:true, fort:false });
    u.closed = free && engaged(u);
    const out = fn(); Object.assign(u, keep); u.closed = closed; return out;
  }
  const near = (a, to) => S.board.filter(f => f.side !== a.side && !(f.ambush && !S.scout) && dist(to, f) <= (KIND[a.type] === 'missile' ? range(a) : 1));
  function forecast(a) {
    const d = pickTarget(a, true); if (!d) return '';
    if (!visible(d)) return '⚔ An unknown enemy is in reach: no forecast until you see it.';
    const c = clash(a, d), pila = canThrow(a, d), why = factors(a, d, c.extra, pila);
    const roll = (x, y, list, n) => Math.max(1, Math.round(blow(x, y, list, n)));
    const breaks = u => u.max * (u.type === 'triarii' || u.rank === 2 ? .2 : .3);
    const men = d.men;
    // the volley lands first, so the melee is worked out against what is left after it
    const vlist = pila ? volleyFactors(a, d) : null, vlo = pila ? Math.min(men, roll(a, d, vlist, 1)) : 0, vhi = pila ? Math.min(men, roll(a, d, vlist, 6)) : 0;
    const after = (v, n) => {
      const left = men - v; if (left < breaks(d)) return { lost:v, back:0 };
      d.men = left;
      const lost = v + Math.min(left, roll(a, d, why, n)), back = c.back ? Math.min(a.men, roll(d, a, factors(d, a, c.back), n)) : 0;
      d.men = men; return { lost, back };
    };
    const low = after(vlo, 1), high = after(vhi, 6);
    const back = c.back ? (Math.min(low.back, high.back) === Math.max(low.back, high.back) ? String(low.back) : Math.min(low.back, high.back) + '–' + Math.max(low.back, high.back)) : 'none';
    const fate = men - high.lost >= breaks(d) ? '' : men - low.lost < breaks(d) ? ' <b class="good">They will break!</b>' : ' <b class="good">They may break.</b>';
    const risk = a.men - Math.max(low.back, high.back) >= breaks(a) ? '' : ' <b class="bad">Your unit may break.</b>';
    return `⚔ <b>${esc(a.name)} → ${esc(d.name)}</b><br>They lose <b class="good">${low.lost}–${high.lost}</b> of ${men} · you lose <b class="bad">${back}</b>.${fate}${risk}<br>${pila ? `<i class="chip up">➶ pila first: ${vlo}–${vhi}${d.fort || d.guard ? ', cover broken' : ''}</i> ` : ''}${chips(why) || (pila ? '' : '<i class="chip">an even fight</i>')}`;
  }
  const note = (text, foe, why, short) => { S.history.push({ turn:S.turn, text, foe:!!foe, why:why || '', short:short || text }); };
  function pickTarget(a, known) {
    let foes = S.board.filter(f => f.side !== a.side && dist(a, f) === 1 && !(known && f.ambush && !S.scout));
    if (!foes.length && KIND[a.type] === 'missile') foes = S.board.filter(f => f.side !== a.side && !f.ambush && dist(a, f) <= range(a));
    return foes.sort((x, y) => counter(KIND[a.type], KIND[y.type]) * flankBonus(y, angle(y, a)) - counter(KIND[a.type], KIND[x.type]) * flankBonus(x, angle(x, a)) || x.men - y.men)[0];
  }
  async function attack(s) {
    if (S.eclipse) return;
    for (const a of side(s)) {
      if (a.dead || a.panic || a.regroup) continue;
      const d = pickTarget(a); if (!d) continue;
      const pila = canThrow(a, d);
      a.face = dirTo(a, d);
      if (pila) {
        a.threw = true; a.used = d.used = true; a.fought = d.fought = true; a.ambush = d.ambush = false;
        const throwWhy = volleyFactors(a, d), n = loses(d, blow(a, d, throwWhy, die())); a.dealt += n;
        S.log = `${a.name} hurl their pila at ${d.name}: ${n} lost.` + (d.dead ? ` ${d.name} are destroyed!` : '');
        note(S.log, s, chips(throwWhy)); S.flash = [{ u:d, n, r:d.r, c:d.c }];
        render(); await wait(900); S.flash = null;
        if (checkArmies()) return;
        if (d.dead) continue;
      }
      const c = clash(a, d), { from, shot, charge } = c;
      const hit = strike(a, d, c.extra, pila), back = c.back ? strike(d, a, c.back) : null;
      a.used = d.used = true; a.fought = d.fought = true; a.ambush = d.ambush = false;
      const lost = loses(d, hit.n); a.dealt += lost;
      let back_n = 0, text = `${a.name} ${shot ? 'shoot' : charge ? 'charge' : 'attack'} ${s === 0 && !seen(d) ? 'the enemy' : d.name}${from === 'front' ? '' : from === 'side' ? ' in the flank' : ' in the rear'} (roll ${hit.roll}): ${lost} lost`;
      S.flash = [{ u:d, n:lost, from, r:d.r, c:d.c }];
      if (back) { const n = back_n = loses(a, back.n); d.dealt += n; text += `, ${n} lost in return`; S.flash.push({ u:a, n, r:a.r, c:a.c }); }
      S.log = text + '.' + (d.dead ? ` ${d.name} are destroyed!` : '') + (a.dead ? ` ${a.name} are destroyed!` : '');
      note(S.log, s, chips(hit.why), `${a.name} → ${d.name}${from === 'front' ? '' : from === 'side' ? ' (flank)' : ' (rear)'}: <b>−${lost}</b>${back_n ? `, lost ${back_n}` : ''}${d.dead ? ' ☠' : ''}${a.dead ? ' · attacker ☠' : ''}`);
      render(); await wait(1100); S.flash = null;
      if (checkArmies()) return;
    }
  }
  function checkArmies() {
    if (S.over) return true;
    const left = s => side(s).length + (s ? S.foeDeck.length : [...S.hand, ...S.deck, ...S.offer].filter(c => c.unit).length);
    if (!left(1)) { finish(true, `The ${their()} army is destroyed.`); return true; }
    if (!left(0)) { finish(false, 'Your army is destroyed.'); return true; }
    return false;
  }
  async function endTurn() {
    if (S.busy || S.over || S.phase !== 'play') return;
    S.busy = true; S.sel = null; S.pending = null; S.look = null; S.undo.length = 0; S.trail = [];
    side(0).forEach(u => u.bonus = false);
    await attack(0); if (checkArmies()) return;
    hide(0); side(0).forEach(u => u.fresh = false); side(1).forEach(u => u.fought = false);
    S.eclipse = false;
    side(0).forEach(u => { u.panic = false; u.charge = false; });
    await enemyTurn(); if (S.over) return;
    S.busy = false; newTurn();
  }

  /* ----- the computer ----- */
  /* walking distance to a square, going round the river */
  function walk(from, to) {
    const d = new Map([[to.r * N + to.c, 0]]), q = [to];
    for (const p of q) for (const [dr, dc] of DIRS) { const r = p.r + dr, c = p.c + dc, k = r * N + c;
      if (inside(r, c) && !d.has(k) && S.map[r][c] !== 'r') { d.set(k, d.get(p.r * N + p.c) + 1); q.push({ r, c }); } }
    return d.get(from.r * N + from.c) ?? 20;
  }
  function scoreSquare(u, p) {
    const smart = S.city.ai, goal = CAMP[0], here = { r:p.r, c:p.c };
    let v = -walk(here, goal) * (.6 + smart * .4) + rng() * (2.2 - smart * 1.6);
    if (isCamp(p.r, p.c, 0)) v += 20;
    const intruder = side(0).find(m => dist(m, CAMP[1]) <= 2);
    if (intruder) v += (6 - dist(here, intruder)) * (.6 + smart);
    for (const m of side(0)) {
      const d = dist(here, m), known = seenByFoe(m);
      if (d === 1 || (KIND[u.type] === 'missile' && d === 2 && !S.fog)) {
        const match = known ? counter(KIND[u.type], KIND[m.type]) : 1;
        v += (match - .7) * 4 * (.4 + smart) + (d === 1 ? (flankBonus(m, angle(m, here)) - 1) * 4 * smart : 1.5);
        if (known && d === 1) v -= (counter(KIND[m.type], KIND[u.type]) - 1) * 3 * smart;
      }
    }
    if (ground(here) === 'h') v += .8; if (ground(here) === 'm' && !marshFolk(u)) v -= 1;
    return v;
  }
  /* how well a unit would hold the line against the men next to this square */
  function holds(u, p) {
    const match = side(0).filter(m => dist(p, m) === 1).map(m => seenByFoe(m) ? counter(KIND[u.type], KIND[m.type]) / counter(KIND[m.type], KIND[u.type]) : 1);
    return (TYPES[u.type].atk + TYPES[u.type].def) * u.men / u.max * Math.min(...match) * (KIND[u.type] === 'missile' ? .6 : 1);
  }
  /* the enemy swaps too: a clearly better unit from behind takes over from one in the front line */
  async function relieve() {
    for (const u of side(1).filter(engaged)) {
      if (u.dead || u.panic || u.moved || rng() > .35 + .65 * S.city.ai) continue;
      const o = side(1).filter(o => o !== u && !o.moved && !o.panic && dist(u, o) === 1 && !engaged(o)).sort((a, b) => holds(b, u) - holds(a, u))[0];
      if (!o || holds(o, u) < holds(u, u) * 1.35) continue;
      const from = [u, o].map(x => ({ r:x.r, c:x.c }));
      swap(u, o);
      [u, o].forEach((x, i) => S.trail.push({ id:x.id, from:from[i], to:{ r:x.r, c:x.c } }));
      render(); await wait(S.flash ? 1100 : 800);
    }
  }
  async function enemyTurn() {
    if (campHeld(1)) return;
    S.log = `The ${them()} give their orders…`; render(); await wait(600);
    const fresh = [];
    const sends = S.turn > RUSH_TURNS && !S.city.rush ? 1 : PLAYS;
    for (let n = 0; n < sends; n++) {
      const free = deploySquares(1); if (!S.foeDeck.length || !free.length) break;
      const u = S.foeDeck.shift();
      const p = free.map(q => ({ q, v: scoreSquare(u, q) })).sort((a, b) => b.v - a.v)[0].q;
      u.r = p.r; u.c = p.c; u.face = 2; u.moved = false; S.board.push(u); fresh.push(u); S.trail.push({ id:u.id, from:null, to:{ r:u.r, c:u.c } });
    }
    if (fresh.length) { render(); await wait(500); }
    // a cunning city plays the odd trick
    if (side(0).length && rng() < S.city.ai * (S.city.rule === 'hannibal' ? .4 : .22)) {
      const m = rand(side(0)), trick = rand(['snakes','oxen','eclipse']);
      if (trick === 'snakes') S.log = `${their()} snake jars! ${m.name} lose ${loses(m, m.men * .2)} men.`;
      if (trick === 'oxen') { m.panic = true; S.log = `Flaming oxen! ${m.name} panic and miss your next turn.`; }
      if (trick === 'eclipse') { S.eclipse = true; S.log = 'An eclipse! Nobody fights until your next turn ends.'; }
      note(S.log, true); render(); await wait(1200); if (checkArmies()) return;
    }
    side(1).forEach(u => u.moved = false);
    await relieve();
    const moveOne = async u => {
      if (u.dead || u.panic || u.moved) return;
      const options = [{ r:u.r, c:u.c, face:u.face, stay:true }, ...reach(u)];
      // a unit sitting on your camp stays there
      const best = isCamp(u.r, u.c, 0) ? options[0] : options.map(q => ({ q, v: scoreSquare(u, q) })).sort((a, b) => b.v - a.v)[0].q;
      if (best.stay) return false;
      const stop = at(best.r, best.c) ? best.from : best;
      const from = { r:u.r, c:u.c };
      u.r = stop.r; u.c = stop.c; u.face = best.face; u.moved = true; u.fort = false; u.ambush = false;
      let t = S.trail.find(t => t.id === u.id); if (!t) S.trail.push(t = { id:u.id, from });
      t.to = { r:u.r, c:u.c };
      springAmbush(u); render(); await wait(S.flash ? 1100 : 650); return true;
    };
    for (const u of fresh) await moveOne(u);
    for (const u of side(1).filter(u => !fresh.includes(u)).sort((a, b) => dist(a, CAMP[0]) - dist(b, CAMP[0]) + (rng() - .5) * 4)) {
      if (!engaged(u)) await moveOne(u);
      if (S.over) return;
    }
    if (checkArmies()) return;
    // the Greeks dig in where the ground helps them
    side(1).forEach(u => { if (!u.moved && !fresh.includes(u) && (S.city.rule === 'walls' || ground(u) === 'h' || isCamp(u.r, u.c, 1) || engaged(u))) u.fort = true; });
    await attack(1); if (S.over) return;
    side(1).forEach(u => u.fresh = fresh.includes(u)); hide(1); side(1).forEach(u => u.fresh = false);
    side(1).forEach(u => { u.panic = false; u.moved = false; });
  }

  /* ----- after the battle ----- */
  function finish(won, why) {
    if (S.over) return;
    const news = [];
    for (const c of S.mine) {
      const u = c.src; if (!u || !c.used) continue;
      const before = rankOf(u), place = S.city.name;
      u.battles = (u.battles || 0) + 1; u.felled = (u.felled || 0) + Math.round(c.dealt); u.story = u.story || []; u.cities = u.cities || [];
      if (won) { u.won = (u.won || 0) + 1; if (!u.cities.includes(place)) { u.cities.push(place); u.story.push(S.city.war ? `Won at ${place}.` : `Took ${place}.`); } }
      const shamed = c.dead && c.rank > 0;      // a veteran unit cut down comes home in dishonour
      if (c.dead && !shamed) u.story.push(`Cut to pieces at ${place}. The survivors formed up again.`);
      u.men = Math.max(c.men, Math.ceil(c.max * .3));      // beaten units come back, weakened
      if (shamed) {
        const lost = Math.min(DISHONOUR, Math.round(u.xp));
        u.xp = Math.max(0, u.xp - DISHONOUR);   // nothing learned that day, and some of the old pride gone
        u.lostXp = (u.lostXp || 0) + lost;
        u.story.push(`Cut to pieces at ${place}. Came home in dishonour.`);
        news.push(`<b>${esc(u.name)}</b> come home in dishonour and lose ${lost} experience.`);
      } else u.xp += c.dealt * 2 + (won ? 30 : 10);
      if (rankOf(u) > before) {
        if (!u.centurion) { const taken = army.units.map(x => x.centurion); u.centurion = CENTURIONS.find(n => !taken.includes(n)) || 'Old Titus'; }
        news.push(`<b>${esc(u.name)}</b> are now ${RANKS[rankOf(u)].name}.`);
        u.story.push(`Became ${RANKS[rankOf(u)].name.toLowerCase()} at ${place}, under Centurion ${u.centurion}.`);
      }
      if (promote(u)) { news.push(`<b>${esc(u.name)}</b> are promoted to ${TYPES[u.type].label}!`); u.story.push(`Promoted to ${TYPES[u.type].label} after ${place}.`); }
    }
    const pay = won ? S.city.reward : 50; army.gold += pay;
    let taken = null, choices = [];
    if (won) { army.wins++; army.greek = Math.max(progress(), CITIES.indexOf(S.city) + 1); choices = [...new Set(S.city.foes)].filter(t => t !== 'elephant'); }
    else if (army.units.length > 4) {
      const takeable = u => !TYPES[u.type].legend;
      const fought = S.mine.filter(c => c.src && c.used).map(c => c.src).filter(takeable);
      taken = rand(fought.length ? fought : army.units.filter(takeable)); army.units.splice(army.units.indexOf(taken), 1);
    }
    save();
    S.over = { won, why, pay, news, taken, choices }; S.busy = false; S.sel = null; S.undo.length = 0; S.trail = []; render();
  }
  function capture(type) {
    if (type) {
      const u = newUnit(type);
      const names = { hoplite:'The Turned Hoplites', phalangite:'The Captured Phalanx', peltast:'The Greek Javelins', thessalian:'The Thessalian Riders', numidian:'The Desert Riders', balearic:'The Island Slingers', libyan:'The Libyan Spears', iberian:'The Spanish Blades', african:"Hannibal's Old Men" };
      if (!army.units.some(x => x.name === names[type])) u.name = names[type];
      army.units.push(u); S.over.news.push(`<b>${esc(u.name)}</b> now march for Rome.`);
    }
    leave();
  }
  function leave() {
    const o = S && S.over, city = S && S.city.name; root().style.display = 'none';
    const msg = !o ? '' : `${o.won ? 'Victory at' : 'Defeat at'} ${city}. You receive ${o.pay} aurei.<br>${o.taken ? `The ${them()} carry off <b>${esc(o.taken.name)}</b>.<br>` : ''}${o.news.join('<br>')}`;
    S = null; chosen = null; forget(); showCamp(msg);
  }

  /* ----- drawing ----- */
  const art = card => card.unit ? CardArt.unit(card.unit.type) : ORDERS[card.order].art === 'hold' && card.order === 'rally' ? CardArt.unit('triarii') : CardArt.special(ORDERS[card.order].art);
  /* the face of a unit card: in your hand, and when you pick a captured unit */
  const unitFace = (type, name, men, gear = {}) => { const T = TYPES[type];
    return `<div class="art">${CardArt.unit(type)}</div><span class="kind">${KINDS[KIND[type]].icon}</span>${seals(gear)}<b>${esc(name)}</b><small><span class="${gear.wpn ? 'up' : ''}">⚔${T.atk}</span> <span class="${gear.arm ? 'up' : ''}">🛡${T.def}</span>${men ? ` <span>👥${men}</span>` : ''}</small>`; };
  function handCard(card, i, attr = 'data-h') {
    const sel = S.sel && (attr === 'data-h' ? S.sel.hand === i : S.sel.offer === i);
    if (card.unit) { const u = card.unit;
      return `<div class="tc ${sel ? 'sel' : ''} r${u.rank}" ${attr}="${i}">${unitFace(u.type, u.name, u.men, u)}${u.rank ? `<span class="stars">${'★'.repeat(u.rank)}</span>` : ''}</div>`; }
    const o = ORDERS[card.order];
    return `<div class="tc order ${o.weird ? 'weird' : ''} ${sel ? 'sel' : ''}" ${attr}="${i}"><div class="art">${art(card)}</div><b>${o.name}</b><small>${o.target === 'mine' ? 'your unit' : o.target === 'foe' ? 'enemy unit' : o.target === 'any' ? 'any square' : 'at once'}</small></div>`;
  }
  function token(u) {
    if (u.side === 1 && u.ambush && !S.scout) return '';
    if (u.side === 1 && !seen(u)) return `<div class="tok foe hidden" data-u="${u.id}">?</div>`;
    const hit = S.flash && S.flash.find(f => f.u === u);
    return `<div data-u="${u.id}" class="tok ${u.side ? 'foe' : 'me'} ${S.sel && S.sel.board === u ? 'sel' : ''} ${hit ? 'hit' : ''} ${u.panic ? 'panic' : ''} ${u.side === 0 && canMove(u) && !S.busy && S.phase === 'play' ? 'ready' : ''}">${pic(u.type)}
      <span class="kind">${badge(u.type)}</span>${u.ambush ? '<span class="buff">🌿</span>' : u.regroup ? '<span class="buff">🏳</span>' : u.fort ? '<span class="buff">🏰</span>' : u.guard ? '<span class="buff">🛡</span>' : u.charge ? '<span class="buff">⚡</span>' : u.panic ? '<span class="buff">🔥</span>' : u.rank ? `<span class="buff">${'★'.repeat(u.rank)}</span>` : ''}
      ${seals(u)}${armed(u) ? '<span class="pilum">➶</span>' : ''}<span class="face f${u.face}"></span><span class="men"><i style="width:${u.men / u.max * 100}%"></i><em>${u.men}</em></span></div>`;
  }
  function lookText() {
    const l = S.look;
    if (!l) return 'Tap a card or a square to read about it.';
    if (l.report) return report(l.report);
    if (l.move) return fromSquare(l.move.u, l.move.to, () => forecast(l.move.u)) + '<br><i>Tap the square again to move there.</i>';
    if (l.swap) { const [a, b] = l.swap; return ifSwapped(a, b, () => [a, b].map(forecast).filter(Boolean).join('<br>')) + '<br><i>Tap the same unit again to change places.</i>'; }
    if (l.versus) { const [a, d] = l.versus, k = KIND[a.type], dk = KIND[d.type], m = counter(k, dk);
      return `<b>${esc(a.name)} against ${esc(d.name)}</b> (${d.men} men)<br>${chips([{ m, why:`${KINDS[k].name.toLowerCase()} vs ${KINDS[dk].name.toLowerCase()}` }].filter(x => x.m !== 1)) || 'Neither type has the upper hand.'}<br>Tap a yellow square beside it to see the forecast. Its side or back is best.`; }
    if (l.card) { const c = l.card;
      if (c.order) return `<b>${ORDERS[c.order].name}</b><br>${ORDERS[c.order].text}${ORDERS[c.order].target === 'none' ? '<br><i>Tap it again to play it.</i>' : ''}`;
      return unitText(c.unit); }
    const t = TERRAIN[S.map[l.r][l.c]], o = at(l.r, l.c), u = o && !(o.side === 1 && o.ambush && !S.scout) ? o : null;
    const camp = isCamp(l.r, l.c, 0) ? '<b>Your camp.</b> If they hold it 2 turns, you lose. ' : isCamp(l.r, l.c, 1) ? '<b>Their camp.</b> Hold it 2 turns to win. ' : '';
    const who = !u ? '' : u.side === 1 && !seen(u) ? 'Unknown enemy. Get closer or send scouts.<br>' : unitText(u) + '<br>';
    const coming = u && u.side === 0 && !u.regroup && !S.busy ? forecast(u) : '';
    if (coming) return `${coming}<br><small>${u.moved ? 'Happens when you end your turn.' : 'If you stay here.'}</small>`;
    return `${who}${camp}<span>${t.icon} ${S.map[l.r][l.c] === 'r' && S.city.water || t.name}: ${t.note}</span>`;
  }
  const line = h => `<div class="ev ${h.foe ? 'foe' : ''}">${h.text}${h.why ? '<br>' + h.why : ''}</div>`;
  const report = turn => `<b>The ${them()}:</b> <small>(Log shows why)</small>` + S.history.filter(h => h.turn === turn && h.foe).map(h => `<div class="ev foe">${h.short}</div>`).join('');
  function logPanel() {
    let out = '', last = 0;
    for (const h of [...S.history].reverse()) { if (h.turn !== last) { last = h.turn; out += `<h3>Turn ${h.turn}</h3>`; } out += line(h); }
    return `<div class="veil"><div class="result logbox"><h2>Battle log</h2><button class="go" data-b="logclose">Close</button>${out || '<p>Nothing has happened yet.</p>'}</div></div>`;
  }
  function unitText(u) {
    const T = TYPES[u.type], K = KINDS[KIND[u.type]];
    const past = u.src && u.src.battles ? `<br>${u.src.centurion ? 'Centurion ' + esc(u.src.centurion) + ' · ' : ''}fought ${u.src.battles}, won ${u.src.won || 0}` : '';
    return `<b>${esc(u.name)}</b>${past} · ${K.name}, beats ${KINDS[K.beats].name.toLowerCase()}<br>Attack ${T.atk} · Defence ${T.def} · Men ${u.men}/${u.max}${TYPES[u.type].legend ? '<br><i>' + TYPES[u.type].about + '</i>' : ''}${u.wpn || u.arm ? '<br>' + Object.entries(GEAR).filter(([k]) => u[k]).map(([k, x]) => `<span class="geartag">${CardArt.badge(k, x.label)}${x.note}</span>`).join(' ') : ''} · ${u.type === 'velites' ? 'moves 2 through your lines, throws 2' : u.type === 'elephant' ? 'moves 1, charges' : KIND[u.type] === 'horse' ? 'moves 2, charges' : KIND[u.type] === 'missile' ? 'moves 1, shoots 2' : 'moves 1'}${u.r < 0 ? '' : (u.regroup ? '<br>🏳 Regrouping: cannot move or attack. Back by your camp next turn, if they survive.' : u.regrouped ? '<br>🏳 Already regrouped this battle' : '') + (u.fort ? '<br>🏰 Fortified' : '') + (u.ambush ? '<br>🌿 In ambush' : '') + (supported(u) ? '<br>🤝 Supported: takes 15% less' : '')}${u.side === 0 && TYPES[u.type].pila ? (u.threw ? '<br>Pila already thrown.' : '<br>➶ Pila ready: thrown when they move into contact.') : ''}`;
  }
  /* arrows for the moves the Greeks have just made */
  function trails() {
    let out = '';
    for (const t of S.trail) {
      const u = S.board.find(u => u.id === t.id); if (u && u.ambush && !S.scout) continue;
      const x = t.to.c + .5, y = t.to.r + .5;
      if (!t.from) { out += `<circle cx="${x}" cy="${y}" r=".47" class="new"/>`; continue; }
      const a = t.from.c + .5, b = t.from.r + .5, len = Math.hypot(x - a, y - b); if (!len) continue;
      const dx = (x - a) / len, dy = (y - b) / len, ex = x - dx * .42, ey = y - dy * .42;
      out += `<circle cx="${a}" cy="${b}" r=".11"/><line x1="${a}" y1="${b}" x2="${ex}" y2="${ey}"/><path d="M${ex + dx * .13} ${ey + dy * .13} L${ex - dy * .14} ${ey + dx * .14} L${ex + dy * .14} ${ey - dx * .14}Z"/>`;
    }
    return out ? `<svg class="trails" viewBox="0 0 6 6">${out}</svg>` : '';
  }
  const places = () => new Map([...root().querySelectorAll('.tok[data-u]')].map(e => [e.dataset.u, e.getBoundingClientRect()]));
  function slide(old) {
    if (fast || !old.size) return;
    root().querySelectorAll('.tok[data-u]').forEach(e => {
      if (!e.animate) return;
      const was = old.get(e.dataset.u), now = e.getBoundingClientRect();
      if (!was) return void e.animate([{ transform:'scale(1.7)', opacity:0 }, { transform:'none', opacity:1 }], { duration:350 });
      const x = was.left - now.left, y = was.top - now.top; if (Math.abs(x) < 2 && Math.abs(y) < 2) return;
      const cell = e.parentNode; cell.classList.add('sliding');
      e.animate([{ transform:`translate(${x}px,${y}px)` }, { transform:'none' }], { duration:480, easing:'ease-in-out' }).onfinish = () => cell.classList.remove('sliding');
    });
  }
  function render() {
    if (!S) return;
    const old = places();
    const can = new Set(targets().map(p => p.r * N + p.c));
    let cells = '', mark = null;
    if (S.pending && S.pending.swap) mark = ifSwapped(S.pending.u, S.pending.swap, () => pickTarget(S.pending.u, true) || pickTarget(S.pending.swap, true));
    else if (S.pending) mark = fromSquare(S.pending.u, S.pending.to, () => pickTarget(S.pending.u, true));
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const t = TERRAIN[S.map[r][c]], u = at(r, c), f = S.flash && S.flash.find(f => f.r === r && f.c === c);
      cells += `<div class="cell ${t.cls} ${(r + c) % 2 ? 'odd' : ''} ${can.has(r * N + c) ? 'can' : ''} ${S.pending && S.pending.r === r && S.pending.c === c ? 'pending' : ''} ${mark && u === mark ? 'aim' : ''}" data-r="${r}" data-c="${c}">${t.icon ? `<span class="ground">${t.icon}</span>` : ''}${isCamp(r, c, 0) ? '<span class="camp mine">⛺</span>' : isCamp(r, c, 1) ? '<span class="camp theirs">⛺</span>' : ''}${u ? token(u) : ''}${f ? `<span class="dmg">-${f.n}</span>` : ''}</div>`;
    }
    const o = S.over;
    const hand = S.phase === 'pick' ? S.offer.map((c, i) => handCard(c, i, 'data-k')).join('') : S.hand.map((c, i) => handCard(c, i)).join('');
    const over = !o ? '' : `<div class="veil"><div class="result"><h2>${o.won ? '🏆 Victory at ' : 'Defeat at '}${S.city.name}</h2><p>${o.why} You receive ${o.pay} aurei.</p>
      ${o.news.length ? `<p>${o.news.join('<br>')}</p>` : ''}
      ${o.won ? (army.units.length < MAX_UNITS ? `<p><b>Take one of their units for Rome:</b></p><div class="choose">${o.choices.map(t => `<div class="tc" data-take="${t}">${unitFace(t, TYPES[t].label)}</div>`).join('')}</div>` : '<p>Your army is full, so their arms are sold.</p><button class="go" data-b="leave">Return to Rome</button>')
        : `${o.taken ? `<p>The ${them()} carry off <b>${esc(o.taken.name)}</b>.</p>` : ''}<button class="go" data-b="leave">Return to Rome</button>`}</div></div>`;
    const held = S.hold[0] ? '⛺ You hold their camp: one more turn!' : side(1).some(u => isCamp(u.r, u.c, 0)) ? '⚠ An enemy is in your camp!' : '';
    root().innerHTML = `<div class="game ${S.phase}">
      <div class="top"><b>${S.city.name}</b><span>Turn ${S.turn}</span><span>Enemy: ${side(1).length} on field, ${S.foeDeck.length} to come</span><span>Your deck ${S.deck.length}</span></div>
      <div class="board">${cells}${trails()}</div>
      <div class="side">
        <div class="log">${held ? `<b>${held}</b> ` : ''}${S.log}</div>
        <div class="look">${lookText()}</div>
        <div class="handhead">${S.phase === 'pick' ? `👇 Take <b>${2 - S.picked.length}</b>: tap to read, tap again to take` : S.phase === 'discard' ? '👇 Tap to read, tap again to throw away' : `Hand ${S.hand.length}/${HAND_MAX} · cards left to play <b>${S.plays}</b> · units still to move <b>${side(0).filter(canMove).length}</b>`}</div>
        <div class="hand">${hand || '<i>No cards in hand.</i>'}</div>
        <div class="buttons">${S.undo.length && !S.busy && !S.over ? '<button data-b="undo">↶ Undo</button>' : ''}${S.sel && S.sel.board && canMove(S.sel.board) ? '<button data-b="fort">🏰 Fortify</button>' : ''}${S.sel && S.sel.board && canRegroup(S.sel.board) ? '<button data-b="regroup">🏳 Regroup</button>' : ''}${S.sel && S.sel.board && partners(S.sel.board).length ? `<button data-b="swap">${S.sel.swap ? '✕ Cancel swap' : '⇄ Swap'}</button>` : ''}<button class="go" data-b="end" ${S.busy || S.over || S.phase !== 'play' ? 'disabled' : ''}>End turn ▶</button><button data-b="log">Log</button><button data-b="help" title="Rules" aria-label="Rules">❓</button><button data-b="quit" ${S.busy ? 'disabled' : ''}>Retreat</button></div>
      </div></div>${over}${S.showLog && !o ? logPanel() : ''}${S.banners.length && !o ? `<div class="veil"><div class="result banner"><div class="big">${S.banners[0].icon}</div><h2>${esc(S.banners[0].title)}</h2><p>${esc(S.banners[0].text)}</p><button class="go" data-b="ok">Carry on</button></div></div>` : ''}`;
    slide(old); keep();
  }
  const RULES = 'Tap a yellow square next to an enemy to see the forecast, and tap it again to move there. The Log button shows every fight and why it went that way. Undo takes back a move, unless it showed you something new. The battle is saved as you go.\n\nEach turn you draw 3 cards and take 2; the third goes back into the deck. Play up to 2 cards. Every unit on the field may move once, including the ones that have just arrived. Hand limit 7.\n\nWhen you end your turn, each of your units attacks an enemy next to it (archers can shoot from further). Then the enemy does the same.\n\nTHE ENEMY sends up to 2 units a turn, and in most battles 1 a turn from turn 5. The top line shows how many it has on the field, hidden ones included, and how many are still to come.\n\nPILA: Hastati and Principes carry one volley per battle. The first time they move next to an enemy and attack, the javelins land first, the enemy cannot answer them, and digging in does not count.\n\nSURPRISES: once or twice a battle something happens that neither side controls.\n\nSwords beat spears. Spears beat cavalry. Cavalry beats missiles. Missiles beat spears.\n\nFORTIFY: a unit gives up its move and takes 30% less damage from the front (half on a hill) until it moves.\nREGROUP: once per battle, a unit that has lost men can regroup instead of acting. It gets back 15% of its full strength, but it cannot move or attack this turn and stays where it is, open to attack. If it survives, it starts your next turn in the row by your camp.\nSWAP: two of your units side by side can change places, for example to pull a tired unit out of the front line and send a fresh one in. Both use their move for the turn. The enemy can do it too.\nSUPPORT: a friend next to you means 15% less damage.\nAMBUSH: a unit that stays quiet in woods disappears. It strikes first, and harder, when an enemy comes next to it.\n\nBADGES: a round seal with crossed swords means better weapons (+20% hitting). A gold shield means better armour (takes 17% less). You buy both in the camp.\n\nThe small gold edge shows where a unit faces. Attack its side or back to do much more damage.\n\nWin by holding their camp for 2 turns, or by destroying their whole army.';

  /* ----- your taps ----- */
  function click(e) {
    const t = s => e.target.closest(s);
    const b = t('[data-b]') && t('[data-b]').dataset.b;
    if (!S) return;
    if (b === 'leave') return leave();
    if (b === 'help') return window.alert(RULES);
    if (b === 'log' || b === 'logclose') { S.showLog = b === 'log'; return render(); }
    if (b === 'ok') { S.banners.shift(); return render(); }
    if ((S.showLog || S.banners.length) && !S.over) return;
    if (b === 'undo') return undo();
    if (b === 'end') return endTurn();
    if (b === 'fort') return fortify();
    if (b === 'regroup') return regroup();
    if (b === 'swap') return swapMode();
    if (b === 'quit') { if (S.busy) return; if (S.turn === 1 && !S.over) return leave(); if (window.confirm('Leave the battle? It counts as a defeat.')) finish(false, 'You left the field.'); return; }
    if (t('[data-take]')) return capture(t('[data-take]').dataset.take);
    if (S.over) return;
    if (t('[data-k]')) return pickOffer(+t('[data-k]').dataset.k);
    if (t('[data-h]')) return pickCard(+t('[data-h]').dataset.h);
    if (t('[data-r]')) return tap(+t('[data-r]').dataset.r, +t('[data-r]').dataset.c);
  }
  function pickCard(i) {
    const card = S.hand[i]; if (!card) return;
    S.look = { card }; S.pending = null;
    if (S.busy) return render();
    const again = S.sel && S.sel.hand === i, atOnce = card.order && ORDERS[card.order].target === 'none';
    if (S.phase === 'discard') {
      if (!again) { S.sel = { hand:i }; return render(); }
      S.hand.splice(i, 1); S.sel = null; S.look = null; afterKeep(); return render();
    }
    if (again && atOnce && S.plays > 0) return play(null);
    S.sel = again ? null : { hand:i };
    if (S.sel && S.plays < 1) S.log = `You have already played ${PLAYS} cards this turn.`;
    render();
  }
  function tap(r, c) {
    const u = at(r, c), pending = S.pending;
    S.look = { r, c }; S.pending = null;
    if (S.busy || S.phase !== 'play') return render();
    if (S.sel && targets().some(p => p.r === r && p.c === c)) {
      if (S.sel.swap) {
        const me = S.sel.board, again = pending && pending.swap === u;
        // like a move, a swap that leads to a fight shows the forecast first
        if (!again && ifSwapped(me, u, () => near(me, me).length + near(u, u).length)) { S.pending = { r, c, u:me, swap:u }; S.look = { swap:[me, u] }; return render(); }
        return act(() => { swap(me, u); S.sel = null; S.look = { r, c }; });
      }
      if (S.sel.board) {
        const me = S.sel.board, to = reach(me).find(p => p.r === r && p.c === c), again = pending && pending.u === me && pending.r === r && pending.c === c;
        // a move that leads to a fight shows the forecast first
        if (!again && !u && near(me, to).length) { S.pending = { r, c, u:me, to }; S.look = { move:{ u:me, to } }; return render(); }
        return act(() => { move(me, to); S.sel = null; S.look = { r:me.r, c:me.c }; });
      }
      return play({ r, c });
    }
    if (S.sel && S.sel.board && u && u.side === 1 && visible(u)) { S.look = { versus:[S.sel.board, u] }; return render(); }
    S.sel = u && u.side === 0 && !(S.sel && S.sel.board === u) ? { board:u } : null;
    render();
  }
  return { campaign, muster, musterClick, choose, click, CITIES, get state() { return S; }, set fast(v) { fast = v; }, battle, tap, pickCard, pickOffer, fortify, regroup, swapMode, endTurn, targets, reach, canMove, capture, leave, resume, undo };
})();
document.getElementById('cardwar').addEventListener('click', CardWar.click);
