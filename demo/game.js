// Pythimoire gameplay demo: one stage, Archer + Noctis vs Iron Golem. Vanilla JS, no deps.
'use strict';
const W = 320, H = 180, GROUND = 150, STAGE_W = 960;
const $ = (id) => document.getElementById(id);
const cv = $('c'), ctx = cv.getContext('2d');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- assets (drawn with pxl, see demo/art/art.px.js) ----------
const IMG = {}, ANIM = { archer: { w: 14, n: 4 }, noctis: { w: 14, n: 2 }, golem: { w: 22, n: 2 } };
const loadImg = (n) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = n + '.png'; IMG[n] = i; });
const assets = Promise.all(['archer', 'noctis', 'golem', 'arrow', 'pillar', 'tree', 'ground'].map(loadImg));

function fit() {
  const s = Math.max(1, Math.floor(Math.min(innerWidth / W, innerHeight / H) * 2) / 2);
  cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
}
addEventListener('resize', fit); fit();

// ---------- sound: WebAudio synth only, off by default (BRIEF: sounds off by default) ----------
const SND = { on: false, ac: null, music: null };
function ac() { if (!SND.ac) SND.ac = new (window.AudioContext || window.webkitAudioContext)(); return SND.ac; }
function tone(f, d, type = 'square', v = 0.08, slide = 0, delay = 0) {
  if (!SND.on) return; const a = ac(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, v = 0.15, hp = 800, delay = 0) {
  if (!SND.on) return; const a = ac(), t = a.currentTime + delay, b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'highpass'; f.frequency.value = hp;
  s.buffer = b; g.gain.value = v; s.connect(f).connect(g).connect(a.destination); s.start(t);
}
const sfx = {
  step: () => noise(0.04, 0.04, 2500),
  shoot: () => { noise(0.12, 0.12, 1800); tone(880, 0.12, 'triangle', 0.06, -500); },
  hit: () => { noise(0.18, 0.2, 200); tone(110, 0.2, 'square', 0.1, -60); },
  correct: () => [523, 659, 784].forEach((f, i) => tone(f, 0.18, 'triangle', 0.07, 0, i * 0.07)),
  wrong: () => { tone(200, 0.25, 'sawtooth', 0.05, -80); tone(150, 0.3, 'sawtooth', 0.04, -60, 0.08); },
  hint: () => [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.15, 'sine', 0.05, 0, i * 0.05)),
  mind: () => { tone(220, 0.6, 'sine', 0.08, 440); tone(330, 0.6, 'sine', 0.05, 660, 0.1); },
  boss: () => { noise(0.4, 0.25, 80); tone(70, 0.45, 'square', 0.12, -30); },
  charge: () => tone(160, 0.5, 'sawtooth', 0.04, 200),
  chrono: () => { tone(1600, 0.9, 'sine', 0.08, -1500); tone(400, 0.9, 'triangle', 0.06, 800, 0.2); },
  win: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.08, 0, i * 0.12)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.35, 'triangle', 0.07, 0, i * 0.18)),
  ui: () => tone(660, 0.05, 'square', 0.03),
};
function startMusic(kind) {
  stopMusic(); if (!SND.on) return;
  const scale = kind === 'boss' ? [110, 131, 147, 165, 196, 220] : [262, 294, 330, 392, 440, 523];
  let i = 0; const tempo = kind === 'boss' ? 190 : 330;
  SND.music = setInterval(() => {
    const f = scale[[0, 2, 4, 3, 1, 4, 5, 2][i % 8]]; tone(f, tempo / 1000 * 1.6, kind === 'boss' ? 'square' : 'triangle', 0.025);
    if (i % 4 === 0) tone(scale[0] / 2, tempo / 1000 * 3.5, 'sine', 0.04); i++;
  }, tempo);
}
function stopMusic() { clearInterval(SND.music); SND.music = null; }
$('bSnd').onclick = () => { SND.on = !SND.on; $('bSnd').textContent = SND.on ? '🔊' : '🔇'; if (SND.on) { ac().resume(); startMusic(G.mode === 'combat' ? 'boss' : 'field'); } else stopMusic(); };
$('bLog').onclick = () => { const l = $('log'); l.style.display = l.style.display === 'block' ? 'none' : 'block'; };

// ---------- content: original Python questions; every option has a "why" ----------
const Q = [
  { c: 'Lists', q: 'x = [1, 2, 3]\nx.append(4)\nprint(len(x))', o: ['3', '4', '5', 'Error'], a: 1,
    why: ['append adds an item, so the length grows past 3.', 'append adds one item: 3 + 1 = 4.', 'Only one item was appended, not two.', 'append is a valid list method; no error.'],
    h: ['What does append do to the list?', 'Lists grow by one item for each append call.', 'Toy: y = []; y.append(9) → len(y) is 1.', 'x becomes [1, 2, 3, 4]; len counts 4 items.'],
    clue: 'Count the items after the change, not before.',
    e: { q: 'bag = ["map"]\nbag.append("rope")\nprint(len(bag))', o: ['1', '2', '3', '"rope"'], a: 1 } },
  { c: 'Indexing', q: 'word = "python"\nprint(word[1])', o: ["'p'", "'y'", "'t'", 'IndexError'], a: 1,
    why: ["'p' is word[0]; indexes start at 0.", 'Index 1 is the second character: y.', "'t' is word[2].", 'Index 1 exists in a 6-letter string.'],
    h: ['Where does Python start counting?', 'Indexes are zero-based: the first item is [0].', 'Toy: "abc"[0] is "a", "abc"[1] is "b".', 'p=0, y=1, so word[1] is "y".'],
    clue: 'The first letter has index zero.',
    e: { q: 'spell = "rune"\nprint(spell[1])', o: ["'r'", "'u'", "'n'", "'e'"], a: 1 } },
  { c: 'range', q: 'print(list(range(2, 8, 2)))', o: ['[2, 4, 6, 8]', '[2, 4, 6]', '[2, 3, 4, 5, 6, 7]', '[4, 6, 8]'], a: 1,
    why: ['The stop value 8 is never included.', 'Start 2, step 2, stop before 8: 2, 4, 6.', 'The step is 2, so it skips odd numbers.', 'It starts at 2, not 4.'],
    h: ['Is the stop value included?', 'range(start, stop, step) stops before stop.', 'Toy: range(0, 5, 2) → 0, 2, 4.', '2, 4, 6; the next would be 8 = stop, so it ends.'],
    clue: 'The stop number is a wall, not a door.',
    e: { q: 'print(list(range(1, 7, 3)))', o: ['[1, 4, 7]', '[1, 4]', '[3, 6]', '[1, 3, 6]'], a: 1 } },
  { c: 'Types', q: 'print(type(3 / 2))', o: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'tuple'>"], a: 1,
    why: ['/ always returns a float; // is floor division.', '3 / 2 is 1.5, a float.', 'No strings here.', 'No comma, so no tuple.'],
    h: ['What is 3 / 2 exactly?', 'True division / always gives a float.', 'Toy: 4 / 2 → 2.0 (still a float).', '3 / 2 = 1.5 → float.'],
    clue: 'Even 4 / 2 keeps a decimal point.',
    e: { q: 'print(type(10 / 5))', o: ["<class 'int'>", "<class 'float'>", "<class 'bool'>", "<class 'str'>"], a: 1 } },
  { c: 'Loops', q: 'for i in range(3):\n    pass\nprint(i)', o: ['3', '2', '0', 'NameError'], a: 1,
    why: ['range(3) never yields 3.', 'The last value i took was 2, and it stays after the loop.', '0 was only the first value.', 'Loop variables survive the loop in Python.'],
    h: ['What values does range(3) give?', 'The loop variable keeps its last value.', 'Toy: for k in "ab": pass → k is "b".', 'i was 0, 1, 2; it ends holding 2.'],
    clue: 'The variable remembers the last thing it held.',
    e: { q: 'for n in [5, 9, 4]:\n    pass\nprint(n)', o: ['5', '4', '9', 'None'], a: 1 } },
  { c: 'Dictionaries', q: 'd = {"a": 1}\nprint(d.get("b", 0))', o: ['None', 'KeyError', '0', '"b"'], a: 2,
    why: ['None is only the default when no fallback is given.', 'get never raises; d["b"] would.', '"b" is missing, so the fallback 0 is returned.', 'get returns values, not keys.'],
    h: ['Does "b" exist in d?', 'get(key, default) returns default when key is missing.', 'Toy: {}.get("x", 5) → 5.', '"b" is missing → returns 0.'],
    clue: 'get is the polite way to ask; it never shouts.',
    e: { q: 'stock = {"bow": 2}\nprint(stock.get("arrow", 10))', o: ['None', '2', '10', 'KeyError'], a: 2 } },
  { c: 'Mutability', q: 'a = [1]\nb = a\nb.append(2)\nprint(a)', o: ['[1]', '[1, 2]', '[2]', 'Error'], a: 1,
    why: ['b is not a copy; both names point to one list.', 'a and b are the same list object.', 'append keeps the old items.', 'Nothing invalid here.'],
    h: ['Does b = a copy the list?', 'Assignment binds a new name to the same object.', 'Toy: p = q = []; p.append(1) → q is [1].', 'One list, two names → a shows [1, 2].'],
    clue: 'Two names, one object.',
    e: { q: 'team = ["Lumi"]\npair = team\npair.append("Noctis")\nprint(team)', o: ['["Lumi"]', '["Lumi", "Noctis"]', '["Noctis"]', 'Error'], a: 1 } },
  { c: 'Slicing', q: 'print([0, 1, 2, 3, 4][1:4])', o: ['[1, 2, 3, 4]', '[1, 2, 3]', '[0, 1, 2, 3]', '[2, 3]'], a: 1,
    why: ['The end index 4 is excluded.', 'From index 1 up to, not including, 4.', 'It starts at index 1, not 0.', 'Index 1 (value 1) is included.'],
    h: ['Which end of a slice is excluded?', 'a[start:stop] includes start, excludes stop.', 'Toy: [9, 8, 7][0:2] → [9, 8].', 'Indexes 1, 2, 3 → [1, 2, 3].'],
    clue: 'Same rule as range: stop is not reached.',
    e: { q: 'print("arcane"[0:3])', o: ["'arca'", "'arc'", "'rca'", "'ar'"], a: 1 } },
  { c: 'Truthiness', q: 'print(bool(""))', o: ['True', 'False', 'None', 'Error'], a: 1,
    why: ['Non-empty strings are True; this one is empty.', 'Empty sequences are falsy.', 'bool always returns True or False.', 'bool accepts any object.'],
    h: ['Is the string empty?', 'Empty containers and "" are falsy.', 'Toy: bool([]) → False, bool([0]) → True.', '"" is empty → False.'],
    clue: 'Nothing inside means false.',
    e: { q: 'print(bool([]))', o: ['True', 'False', '[]', 'None'], a: 1 } },
  { c: 'Functions', q: 'def f():\n    return\nprint(f())', o: ['0', 'None', '""', 'Error'], a: 1,
    why: ['A bare return gives None, not 0.', 'return with no value returns None.', 'Not an empty string; None.', 'This is valid code.'],
    h: ['What does a bare return give back?', 'Functions return None when no value is given.', 'Toy: def g(): pass → g() is None.', 'print(None) shows None.'],
    clue: 'Silence is a value too.',
    e: { q: 'def cast():\n    x = 3\nprint(cast())', o: ['3', 'None', 'x', 'Error'], a: 1 } },
];
const TRIAL = { c: 'Variables', q: 'x = 5\nx = x + 2\nprint(x)', o: ['5', '7', '52', 'Error'], a: 1,
  why: ['x was reassigned after it held 5.', 'x + 2 is 7, stored back into x.', 'These are numbers, not strings.', 'Reassigning a name is allowed.'],
  h: ['What is x after line 2?', 'The right side runs first, then the result is stored.', 'Toy: n = 1; n = n * 3 → 3.', '5 + 2 = 7.'], clue: 'Right side first, then store.' };
const SCROLL = { c: 'Lists', q: 'A quartermaster logs supplies:\ncrates = ["ration"]\ncrates += ["lamp", "rope"]\nprint(len(crates))', o: ['2', '3', '1', 'Error'], a: 1,
  why: ['+= adds both new items.', '1 + 2 items = 3.', 'The list grew.', '+= works on lists.'], h: [], clue: '' };

// ---------- combat engine: deterministic, single state object, ordered events ----------
const CFG = { playerHp: 12, bossHp: 13, energyMax: 3, hintCost: 1, mindCost: 2, mindTurns: 2, comboCap: 3,
  amuletThreshold: 3, gainPerAnswer: 1, independentBonus: 1, revivePct: 0.5, recoveryTurns: 4 };
const BOSS_ACTIONS = [
  { id: 'fist', name: 'Stone Fist', dmg: 2, tell: 'raises a fist' },
  { id: 'fortify', name: 'Fortify', dmg: 0, tell: 'hardens its shell (next hit −1)' },
  { id: 'fist', name: 'Stone Fist', dmg: 2, tell: 'raises a fist' },
  { id: 'quake', name: 'Quake', dmg: 3, tell: 'charges a quake' },
];
function newCombat() {
  return { turn: 0, ended: false, result: null, opening: true,
    player: { hp: CFG.playerHp, maxHp: CFG.playerHp, cls: 'Archer', shield: 0, combo: 0, openingUsed: false },
    boss: { hp: CFG.bossHp, maxHp: CFG.bossHp, stunned: false, armor: 0, ai: 0, nextAction: BOSS_ACTIONS[0] },
    fairy: { name: 'Noctis', energy: CFG.energyMax, state: 'available', recoveryTurns: 0, abilityTurns: 0, abilityUsed: false, lockTurns: 0 },
    amulet: { resonance: 0, threshold: CFG.amuletThreshold, blessingUsed: false },
    deck: shuffle(Q.slice()), echoes: [], cur: null, hintLevel: 0, removed: -1, stats: {} };
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function nextQuestion(S) {
  const due = S.echoes.findIndex((e) => e.due <= S.turn);
  if (due >= 0) { const e = S.echoes.splice(due, 1)[0]; S.cur = { ...e.src, q: e.src.e.q, o: e.src.e.o, a: e.src.e.a, echo: true }; }
  else S.cur = S.deck.shift() || shuffle(Q.slice())[0];
  S.hintLevel = 0; S.removed = -1;
  if (S.fairy.abilityTurns > 0) S.removed = pickRemoval(S.cur);
  stat(S, S.cur.c).seen = true;
}
function stat(S, c) { return S.stats[c] || (S.stats[c] = { seen: false, wrong: 0, right: 0, solo: 0 }); }
function pickRemoval(q) { const w = q.o.map((_, i) => i).filter((i) => i !== q.a); return w[Math.floor(Math.random() * w.length)]; } // never the correct option
function requestHint(S) {
  const f = S.fairy; if (S.hintLevel >= 4) return null;
  const free = f.state === 'recovering' && S.hintLevel < 2; // proposal: recovery never blocks hint levels 1-2
  if (!free && (f.state !== 'available' || f.energy < CFG.hintCost)) return null;
  const ev = [{ t: 'HINT_REQUESTED', lvl: S.hintLevel + 1 }];
  if (!free) { f.energy -= CFG.hintCost; ev.push({ t: 'FAIRY_ENERGY_SPENT', e: f.energy }); if (f.energy <= 0) { f.state = 'recovering'; f.recoveryTurns = CFG.energyMax; } }
  S.hintLevel++; return { ev, text: S.cur.h[S.hintLevel - 1], free };
}
function useMind(S) {
  const f = S.fairy; if (f.abilityUsed || f.state !== 'available' || f.energy < CFG.mindCost || f.lockTurns > 0) return false;
  f.energy -= CFG.mindCost; f.abilityUsed = true; f.abilityTurns = CFG.mindTurns; S.removed = pickRemoval(S.cur);
  if (f.energy <= 0) { f.state = 'recovering'; f.recoveryTurns = CFG.energyMax; } return true;
}
function resolveAnswer(S, pick) {
  if (S.ended || S.cur.answered) return []; // one answer resolves once
  S.cur.answered = true; const P = S.player, B = S.boss, F = S.fairy, A = S.amulet, ev = [];
  const ok = pick === S.cur.a, solo = S.hintLevel === 0 && S.removed < 0, st = stat(S, S.cur.c);
  ev.push({ t: 'PLAYER_ANSWERS', pick }, { t: 'ANSWER_VALIDATED', ok, solo, assist: S.hintLevel });
  if (ok) { st.right++; if (solo) st.solo++; } else { st.wrong++; if (!S.cur.echo && S.cur.e) S.echoes.push({ src: S.cur, due: S.turn + 2 }); }
  let dmg = 0, arrows = 0;
  if (S.opening) {
    S.opening = false; P.openingUsed = true;
    if (ok) { dmg = 2; arrows = 2; P.combo = 1; ev.push({ t: 'CLASS_ABILITY_RESOLVED', name: 'Twin Arrow', arrows }); }
    else ev.push({ t: 'CLASS_ABILITY_RESOLVED', name: 'Twin Arrow', fizzle: true });
  } else if (ok) { P.combo++; dmg = Math.min(P.combo, CFG.comboCap); arrows = 1; ev.push({ t: 'CLASS_ABILITY_RESOLVED', name: 'Combo', combo: P.combo }); }
  else { if (P.combo > 0) ev.push({ t: 'CLASS_ABILITY_RESOLVED', name: 'Combo', reset: true }); P.combo = 0; }
  if (F.abilityTurns > 0) { F.abilityTurns--; ev.push({ t: 'FAIRY_ABILITY_RESOLVED', left: F.abilityTurns }); }
  if (dmg > 0 && B.armor > 0) { dmg = Math.max(1, dmg - B.armor); B.armor = 0; ev.push({ t: 'DEFENSES_APPLIED', who: 'boss' }); }
  ev.push({ t: 'DAMAGE_CALCULATED', dmg, arrows });
  B.hp = Math.max(0, B.hp - dmg);
  if (B.hp <= 0) { S.ended = true; S.result = 'win'; ev.push({ t: 'BOSS_DEFEATED' }); return ev; } // boss at 0 stops all later steps
  ev.push({ t: 'PLAYER_HP_UPDATED', hp: P.hp });
  const act = B.nextAction;
  if (B.stunned) { B.stunned = false; ev.push({ t: 'BOSS_ACTION_RESOLVED', skip: true }); }
  else {
    if (act.id === 'fortify') B.armor = 1;
    let d = act.dmg; const absorbed = Math.min(P.shield, d); P.shield -= absorbed; d -= absorbed;
    P.hp = Math.max(0, P.hp - d); ev.push({ t: 'BOSS_ACTION_RESOLVED', act, d, hp: P.hp });
  }
  ev.push({ t: 'LETHAL_CHECKED', lethal: P.hp <= 0 });
  if (P.hp <= 0) {
    ev.push({ t: 'FAIRY_SAVE_CHECKED', note: 'Noctis has no save' });
    if (!A.blessingUsed && A.resonance >= A.threshold) {
      A.blessingUsed = true; P.hp = Math.ceil(P.maxHp * CFG.revivePct); F.energy = CFG.energyMax; F.state = 'available'; F.lockTurns = CFG.recoveryTurns;
      ev.push({ t: 'AMULET_CHECKED', chrono: true, hp: P.hp });
    } else { ev.push({ t: 'AMULET_CHECKED', chrono: false }); S.ended = true; S.result = 'lose'; ev.push({ t: 'PLAYER_DEFEATED' }); return ev; }
  }
  ev.push({ t: 'END_OF_TURN_EFFECTS' });
  if (F.state === 'recovering') { F.energy = Math.min(CFG.energyMax, F.energy + 1); F.recoveryTurns = CFG.energyMax - F.energy; if (F.energy >= CFG.energyMax) F.state = 'available'; ev.push({ t: 'FAIRY_RECOVERS', e: F.energy }); }
  if (F.lockTurns > 0) F.lockTurns--;
  if (ok) { A.resonance = Math.min(A.threshold, A.resonance + CFG.gainPerAnswer + (solo ? CFG.independentBonus : 0)); }
  ev.push({ t: 'RESONANCE_UPDATED', r: A.resonance });
  S.turn++; B.ai = (B.ai + 1) % BOSS_ACTIONS.length; B.nextAction = BOSS_ACTIONS[B.ai];
  ev.push({ t: 'NEXT_TURN_STARTED', turn: S.turn });
  return ev;
}

// ---------- world state & fx ----------
const G = { mode: 'title', t: 0, camX: 0, camY: 0, shake: 0, flash: 0, flashC: '#fff', rewind: 0, keys: {}, quest: { meet: false, trial: false, boss: false, scroll: false }, xp: 0, busy: false };
const P = { x: 40, y: GROUND - 18, vx: 0, face: 1, frame: 0, ft: 0, shoot: 0, hurt: 0 };
const N = { x: 26, y: GROUND - 40, glow: 0 };
const BOSS = { x: 820, y: GROUND - 36, hurt: 0, atk: 0, alive: true, fade: 1 };
const PILLARS = [{ x: 300, trial: true, done: false }, { x: 560 }, { x: 700 }];
const TREES = [90, 190, 400, 470, 640, 900];
const parts = [], texts = [], arrows = [], rings = [], runes = [];
const stars = Array.from({ length: 90 }, () => ({ x: Math.random() * W * 2, y: Math.random() * 110, p: Math.random() * 6, s: Math.random() < 0.15 ? 2 : 1 }));
const fireflies = Array.from({ length: 18 }, () => ({ x: Math.random() * STAGE_W, y: rnd(90, 145), p: Math.random() * 6 }));
const hills = Array.from({ length: 40 }, (_, i) => 108 + Math.sin(i * 1.7) * 8 + Math.sin(i * 0.6) * 10);

function burst(x, y, color, n = 14, sp = 1.6, g = 0.04, life = 40) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = rnd(0.3, sp); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.4, g, life, max: life, c: color, s: Math.random() < 0.3 ? 2 : 1 }); }
}
function float(x, y, text, color = '#fff6e0') { texts.push({ x, y, text, c: color, life: 60 }); }
function shake(a) { if (!RM) G.shake = Math.min(4, Math.max(G.shake, a)); }
function ring(x, y, color, maxR = 26, life = 24) { rings.push({ x, y, r: 2, maxR, life, max: life, c: color }); }
function rune(x, y, color, r = 18, life = 40) { runes.push({ x, y, r, life, max: life, c: color, rot: 0 }); }
function fireArrow(delay = 0, power = 1) {
  return new Promise((res) => setTimeout(() => {
    P.shoot = 14; sfx.shoot();
    arrows.push({ x0: P.x + 12, y0: P.y + 7, x1: BOSS.x + 10, y1: BOSS.y + 14 + rnd(-4, 4), t: 0, dur: 22, power, done: res });
  }, delay));
}

// ---------- input ----------
addEventListener('keydown', (e) => { G.keys[e.key.toLowerCase()] = true; if (['e', ' ', 'enter'].includes(e.key.toLowerCase())) interact(); if (G.mode === 'combat' && /^[1-4]$/.test(e.key)) answer(+e.key - 1); });
addEventListener('keyup', (e) => { G.keys[e.key.toLowerCase()] = false; });
const hold = (id, k) => { const b = $(id); b.onpointerdown = () => (G.keys[k] = true); b.onpointerup = b.onpointerleave = () => (G.keys[k] = false); };
hold('tL', 'arrowleft'); hold('tR', 'arrowright'); $('tA').onclick = interact;

// ---------- UI helpers ----------
let bubbleT = 0;
function say(text, ms = 3800, who = 'Noctis') { const b = $('bubble'); b.innerHTML = `<span class="who">${who}:</span>${text}`; b.style.display = 'block'; clearTimeout(bubbleT); if (ms) bubbleT = setTimeout(() => (b.style.display = 'none'), ms); N.glow = 30; }
function renderQuest() {
  const q = G.quest, li = (d, t) => `<div class="${d ? 'done' : ''}">${d ? '☑' : '☐'} ${t}</div>`;
  $('quest').innerHTML = `<b>Quest · The Iron Golem</b>${li(q.meet, 'Meet Noctis')}${li(q.trial, 'Read the rune pillar (Trial)')}${li(q.boss, 'Defeat the Iron Golem')}${li(q.scroll, 'Open the Secret Scroll')}<div style="color:#b8b0d8">XP ${G.xp}</div>`;
}
const logLines = [];
function log(t) { logLines.push(t); if (logLines.length > 80) logLines.shift(); $('log').innerHTML = '<b style="color:#f2c94c">Chronicle · engine events</b><br>' + logLines.join('<br>'); $('log').scrollTop = 1e9; }
function screen(html) { const s = $('screen'); if (!html) { s.style.display = 'none'; return; } s.innerHTML = `<div class="card">${html}</div>`; s.style.display = 'flex'; }

// ---------- trial / scroll (non-combat questions) ----------
function openQuiz(q, { title, noHelp, onDone }) {
  G.mode = 'quiz'; $('panel').style.display = 'block'; $('acts').style.display = 'flex';
  $('mLeft').textContent = title; $('mRight').textContent = q.c + (noHelp ? ' · no help' : '');
  $('qtext').textContent = q.q; $('why').style.display = 'none'; $('bNext').style.display = 'none';
  $('bHint').style.display = noHelp ? 'none' : ''; $('bMind').style.display = 'none';
  let lvl = 0; $('bHint').disabled = false; $('bHint').textContent = '✦ Ask Noctis (free here)';
  G.quizHint = () => { if (lvl < 4) { sfx.hint(); say(`<i>Hint ${lvl + 1}/4</i> — ${q.h[lvl]}`, 6000); lvl++; } };
  drawOpts(q, -1, (i) => {
    const ok = i === q.a; ok ? sfx.correct() : sfx.wrong();
    showWhy(q, i); drawOpts(q, -1, null, i);
    const xp = ok ? [10, 8, 6, 4, 2][lvl] : 1; G.xp += xp; float(P.x + 6, P.y - 6, `+${xp} XP`, '#f2c94c'); renderQuest();
    $('bNext').style.display = ''; $('bNext').onclick = () => { $('panel').style.display = 'none'; G.mode = 'field'; onDone(ok); };
  });
  renderFairy(null);
}
function drawOpts(q, removed, onPick, picked = -1) {
  const box = $('opts'); box.innerHTML = '';
  q.o.forEach((t, i) => {
    const b = document.createElement('button'); b.textContent = `${i + 1}. ${t}`;
    if (i === removed) { b.className = 'gone'; b.disabled = true; }
    if (picked >= 0) { b.disabled = true; if (i === q.a) b.classList.add('right'); else if (i === picked) b.classList.add('wrong'); }
    else if (onPick && i !== removed) b.onclick = () => { sfx.ui(); onPick(i); };
    box.appendChild(b);
  });
  G.pick = picked < 0 && onPick ? onPick : null;
}
function showWhy(q, i) {
  const w = $('why'); w.style.display = 'block';
  const why = q.why ? q.why[i] : null;
  w.innerHTML = i === q.a ? `<b>Correct.</b> ${why || ''}` : `<b>Not quite.</b> ${why || ''} <br><b>Answer:</b> ${q.o[q.a]}${q.echo || !q.e ? '' : ' <i>(This idea will return as an Echo.)</i>'}`;
}

// ---------- combat presenter ----------
let S = null;
function startCombat() {
  G.mode = 'combat'; S = newCombat(); G.quest.meet = true; renderQuest(); startMusic('boss');
  P.x = BOSS.x - 120; P.face = 1; log('— COMBAT START: Archer + Noctis vs Iron Golem —');
  say('An Iron Golem. Its shell is thick, but it always shows what it will do next. Opening shot: answer well and <b>Twin Arrow</b> fires.', 6000);
  $('panel').style.display = 'block'; $('bMind').style.display = ''; $('bHint').style.display = '';
  nextQuestion(S); showTurn();
}
function showTurn() {
  const c = S.cur, B = S.boss;
  $('mLeft').innerHTML = (S.opening ? '<b style="color:#f2c94c">Opening · Twin Arrow</b>' : `Turn ${S.turn} · Combo ×${S.player.combo} → next hit ${Math.min(S.player.combo + 1, 3)}`) + (c.echo ? ' · <b style="color:#a8e0ec">Echo</b>' : '');
  $('mRight').innerHTML = `${c.c} · Golem: <b style="color:#ff8a3d">${B.stunned ? 'stunned' : B.nextAction.name + (B.nextAction.dmg ? ` (${B.nextAction.dmg})` : '')}</b>${B.armor ? ' · shell hardened' : ''}`;
  $('qtext').textContent = c.q; $('why').style.display = 'none'; $('bNext').style.display = 'none';
  drawOpts(c, S.removed, answer);
  if (S.removed >= 0) say(`<i>Mind Acceleration</i> — one path is closed. ${c.clue}`, 5000);
  renderFairy(S);
}
function renderFairy(S) {
  const f = S ? S.fairy : { energy: 3, state: 'available' };
  $('pips').innerHTML = Array.from({ length: 3 }, (_, i) => `<span class="${i < f.energy ? 'on' : ''}"></span>`).join('');
  $('fstate').textContent = f.state === 'recovering' ? `recovering · ${f.recoveryTurns} turn${f.recoveryTurns === 1 ? '' : 's'}` : f.lockTurns ? `resting · ${f.lockTurns}` : 'ready';
  $('res').firstElementChild.style.width = S ? (S.amulet.resonance / S.amulet.threshold) * 100 + '%' : '0';
  if (!S) return;
  const busy = G.busy || S.cur.answered;
  const free = f.state === 'recovering' && S.hintLevel < 2;
  $('bHint').disabled = busy || S.hintLevel >= 4 || !(free || (f.state === 'available' && f.energy >= 1));
  $('bHint').textContent = free ? '✦ Noctis whispers (free)' : `✦ Ask Noctis (1) · hint ${S.hintLevel}/4`;
  $('bMind').disabled = busy || f.abilityUsed || f.state !== 'available' || f.energy < 2 || f.lockTurns > 0 || S.removed >= 0;
  $('bMind').textContent = f.abilityTurns > 0 ? `◈ Mind Acceleration · ${f.abilityTurns} turn(s)` : f.abilityUsed ? '◈ Mind Acceleration (used)' : '◈ Mind Acceleration (2)';
}
$('bHint').onclick = () => {
  if (G.mode === 'quiz') return G.quizHint && G.quizHint();
  if (G.mode !== 'combat') return; const r = requestHint(S); if (!r) return;
  r.ev.forEach((e) => log(e.t + (e.lvl ? ` lvl ${e.lvl}` : '') + (e.e !== undefined ? ` energy ${e.e}` : '')));
  sfx.hint(); burst(N.x + 7, N.y + 5, '#b8a6ff', 12, 1.2, 0, 35);
  say(`<i>Hint ${S.hintLevel}/4 · ${['nudge', 'concept', 'toy example', 'full explanation'][S.hintLevel - 1]}</i> — ${r.text}`, 7000);
  renderFairy(S);
};
$('bMind').onclick = () => {
  if (G.mode !== 'combat' || !useMind(S)) return;
  log('FAIRY_ABILITY: Mind Acceleration (2 turns)'); sfx.mind(); rune(P.x + 7, P.y + 9, '#b8a6ff', 22, 60); burst(P.x + 7, P.y + 9, '#b8a6ff', 30, 2, -0.01, 50);
  G.flash = 8; G.flashC = '#7b5cd6'; showTurn();
};
async function answer(i) {
  if (G.mode === 'quiz' && G.pick) return G.pick(i);
  if (G.mode !== 'combat' || G.busy || !S || S.cur.answered || i === S.removed) return;
  G.busy = true; const q = S.cur; const ev = resolveAnswer(S, i);
  drawOpts(q, S.removed, null, i); showWhy(q, i); renderFairy(S);
  for (const e of ev) {
    log(e.t + (e.ok !== undefined ? (e.ok ? ' ✓' : ' ✗') + (e.solo ? ' solo' : ` assist ${e.assist}`) : '') + (e.dmg !== undefined ? ` dmg ${e.dmg}` : '') + (e.name ? ` ${e.name}` : ''));
    if (e.t === 'ANSWER_VALIDATED') { e.ok ? sfx.correct() : sfx.wrong(); if (e.ok) { G.xp += e.solo ? 10 : 6; renderQuest(); } else say('A miss costs nothing you have learned. Read the note; this one comes back as an Echo.', 4500); await sleep(350); }
    if (e.t === 'CLASS_ABILITY_RESOLVED') {
      if (e.fizzle) float(P.x, P.y - 4, 'Twin Arrow fizzles', '#b8b0d8');
      if (e.reset) { float(P.x, P.y - 4, 'Combo reset', '#e2585e'); }
      if (e.combo) float(P.x, P.y - 4, `Combo ×${e.combo}`, '#f2c94c');
      if (e.arrows === 2) { float(P.x - 4, P.y - 12, 'TWIN ARROW!', '#f2c94c'); rune(P.x + 7, P.y + 9, '#f2c94c', 16, 30); }
    }
    if (e.t === 'DEFENSES_APPLIED') float(BOSS.x + 10, BOSS.y - 10, 'shell −1', '#9aa0b4');
    if (e.t === 'DAMAGE_CALCULATED' && e.arrows) {
      const per = [], n = e.arrows; for (let k = 0; k < n; k++) per.push(fireArrow(k * 180, Math.min(3, S.player.combo)));
      await Promise.all(per); BOSS.hurt = 14; sfx.hit(); shake(2 + e.dmg); burst(BOSS.x + 22, BOSS.y + 18, '#ff8a3d', 10 + e.dmg * 8, 1.4 + e.dmg * 0.4);
      ring(BOSS.x + 22, BOSS.y + 18, '#ffd27a', 18 + e.dmg * 6); float(BOSS.x + 16, BOSS.y - 2, `-${e.dmg}`, '#ffd27a'); await sleep(450);
    }
    if (e.t === 'BOSS_DEFEATED') { await victory(); return; }
    if (e.t === 'BOSS_ACTION_RESOLVED' && !e.skip) {
      const a = e.act; rune(BOSS.x + 22, BOSS.y + 18, a.id === 'fortify' ? '#9aa0b4' : '#e2585e', 26, 45); sfx.charge(); BOSS.atk = 30; await sleep(500);
      if (a.id === 'fortify') { float(BOSS.x + 10, BOSS.y - 8, 'Fortify', '#9aa0b4'); burst(BOSS.x + 22, BOSS.y + 18, '#9aa0b4', 20, 1, 0, 30); }
      else {
        sfx.boss(); shake(a.id === 'quake' ? 4 : 3); P.hurt = 16; G.flash = 6; G.flashC = '#e2585e';
        for (let k = 0; k < (a.id === 'quake' ? 3 : 1); k++) ring(P.x + 7 + k * 10, GROUND, '#e2585e', 20 + k * 8, 26);
        burst(P.x + 7, P.y + 9, '#e2585e', 16); float(P.x + 2, P.y - 4, `-${e.d}`, '#e2585e');
      }
      await sleep(450);
    }
    if (e.t === 'AMULET_CHECKED' && e.chrono) {
      sfx.chrono(); G.rewind = 70; G.flash = 14; G.flashC = '#f2c94c'; rune(P.x + 7, P.y + 9, '#f2c94c', 30, 80); burst(P.x + 7, P.y + 9, '#f2c94c', 50, 2.5, -0.02, 70);
      say('…the amulet turns time backwards. <b>Chrono Reversal.</b> HP restored to half, my energy is full, but I must rest my power for a few turns.', 7000);
      float(P.x - 10, P.y - 14, 'CHRONO REVERSAL', '#f2c94c'); await sleep(1200);
    }
    if (e.t === 'PLAYER_DEFEATED') { await defeat(); return; }
    if (e.t === 'FAIRY_RECOVERS') burst(N.x + 7, N.y + 5, '#b8a6ff', 6, 0.8, 0, 25);
  }
  G.busy = false; renderFairy(S);
  $('bNext').style.display = ''; $('bNext').focus();
  $('bNext').onclick = () => { nextQuestion(S); showTurn(); };
}
async function victory() {
  BOSS.alive = false; sfx.win(); stopMusic(); shake(4); G.flash = 12; G.flashC = '#fff6e0';
  for (let k = 0; k < 4; k++) { burst(BOSS.x + 22, BOSS.y + 18, k % 2 ? '#ff8a3d' : '#9aa0b4', 30, 3, 0.05, 60); ring(BOSS.x + 22, BOSS.y + 18, '#ffd27a', 30 + k * 12, 40); await sleep(220); }
  G.quest.boss = true; G.xp += 50; renderQuest(); await sleep(700);
  $('panel').style.display = 'none'; G.busy = false; G.mode = 'field';
  const lvl = (s) => (s.solo && !s.wrong ? 'mastered' : s.right ? 'practiced' : s.wrong ? 'studied' : 'discovered');
  const rows = Object.entries(S.stats).map(([c, s]) => `<tr><td>${c}</td><td>${s.right}✓ ${s.wrong}✗</td><td style="color:#f2c94c">${lvl(s)}</td></tr>`).join('');
  screen(`<h2>Iron Golem defeated</h2><p>Turns: ${S.turn} · HP left: ${S.player.hp}/${S.player.maxHp}${S.amulet.blessingUsed ? ' · Chrono Reversal used' : ''}</p><p><b>Codex · Mastery</b></p><table>${rows}</table><p>A sealed <b>Secret Scroll</b> fell from the golem's core. Same idea, new place, no help.</p><button id="bS">Continue</button>`);
  $('bS').onclick = () => { screen(); startMusic('field'); say('The scroll lies where the golem stood. Walk over and open it, alone this time.', 5000); };
}
async function defeat() {
  sfx.lose(); stopMusic(); await sleep(600); $('panel').style.display = 'none'; G.busy = false;
  screen(`<h2>You fall… for now</h2><p>No XP lost. The questions you missed come back first. A lost fight is a second chance.</p><p style="font-size:12px">(The amulet's resonance grows with correct answers, especially ones you solve alone.)</p><button id="bR">Fight again</button>`);
  $('bR').onclick = () => { screen(); P.hp = 0; startCombat(); };
}

// ---------- world interaction ----------
function nearest() {
  if (BOSS.alive && Math.abs(P.x - BOSS.x) < 90) return 'boss';
  if (!BOSS.alive && !G.quest.scroll && Math.abs(P.x - BOSS.x) < 40) return 'scroll';
  const p = PILLARS.find((p) => p.trial && Math.abs(P.x - p.x) < 24); if (p && !p.done) return 'trial';
  return null;
}
function interact() {
  if (G.mode === 'title') return; if (G.mode !== 'field') return;
  const n = nearest();
  if (n === 'boss') { G.mode = 'transition'; $('prompt').style.display = 'none'; G.flash = 10; G.flashC = '#ff8a3d'; sfx.boss(); setTimeout(startCombat, 400); }
  if (n === 'trial') openQuiz(TRIAL, { title: 'Trial · Rune pillar', onDone: () => { PILLARS[0].done = true; G.quest.trial = true; renderQuest(); burst(PILLARS[0].x + 6, GROUND - 20, '#a8e0ec', 30, 2, -0.02, 50); say('The pillar remembers you now. The golem lies east.', 4000); } });
  if (n === 'scroll') openQuiz(SCROLL, { title: 'Secret Scroll', noHelp: true, onDone: (ok) => { G.quest.scroll = true; renderQuest(); sfx.win(); burst(BOSS.x + 20, GROUND - 10, '#f2c94c', 50, 2.5, -0.02, 70);
    setTimeout(() => screen(`<h2>Demo complete</h2><p>${ok ? 'You solved the Secret Scroll with no help: <b>transfer</b>, the real goal.' : 'The scroll stays open in your Codex; try it again later.'}</p><p>XP ${G.xp} · Quest → Trial → Echo → Boss → Codex → Secret Scroll</p><button id="bA">Play again</button>`), 900);
    setTimeout(() => ($('bA').onclick = () => location.reload()), 950); } });
}

// ---------- update & draw ----------
function update() {
  G.t++;
  if (G.mode === 'field') {
    const L = G.keys.arrowleft || G.keys.a, R = G.keys.arrowright || G.keys.d;
    P.vx = (R ? 1 : 0) - (L ? 1 : 0); if (P.vx) P.face = P.vx;
    P.x = Math.max(8, Math.min(STAGE_W - 24, P.x + P.vx * 1.2));
    if (BOSS.alive) P.x = Math.min(P.x, BOSS.x - 50);
    if (P.vx) { P.ft++; if (P.ft % 10 === 0) { sfx.step(); burst(P.x + 6, GROUND - 1, '#6b3e26', 2, 0.4, 0.05, 14); } } else P.ft = 0;
    if (!G.quest.meet && P.x > 70) { G.quest.meet = true; renderQuest(); sfx.hint(); say("I'm <b>Noctis</b>, mind and insight. I'll give you hints whenever you ask, and they never cost you progress. Try the rune pillar ahead.", 6500); }
    const n = nearest(), pr = $('prompt');
    if (n) { pr.textContent = { boss: '[E] / ✦  Challenge the Iron Golem', trial: '[E] / ✦  Read the rune pillar (Trial)', scroll: '[E] / ✦  Open the Secret Scroll' }[n]; pr.style.display = 'block'; } else pr.style.display = 'none';
  }
  if (G.mode === 'combat' || G.mode === 'transition') P.vx = 0;
  // animation frames: 0 idle, 1-2 walk, 3 shoot
  P.frame = P.shoot > 0 ? 3 : P.vx ? [1, 0, 2, 0][Math.floor(P.ft / 7) % 4] : 0; if (P.shoot > 0) P.shoot--; if (P.hurt > 0) P.hurt--;
  // Noctis follows with a lazy orbit
  const tx = P.x - 14 * P.face + Math.sin(G.t / 40) * 4, ty = P.y - 18 + Math.sin(G.t / 18) * 3;
  N.x += (tx - N.x) * 0.06; N.y += (ty - N.y) * 0.08; if (G.t % 6 === 0) parts.push({ x: N.x + 7, y: N.y + 6, vx: rnd(-0.2, 0.2), vy: rnd(0, 0.3), g: 0, life: 30, max: 30, c: '#b8a6ff', s: 1 });
  if (N.glow > 0) N.glow--;
  // camera
  const cx = G.mode === 'combat' ? (P.x + BOSS.x) / 2 - W / 2 + 10 : P.x - W / 2 + 40;
  G.camX += (Math.max(0, Math.min(STAGE_W - W, cx)) - G.camX) * 0.08;
  if (!BOSS.alive && BOSS.fade > 0) BOSS.fade -= 0.01;
  if (BOSS.hurt > 0) BOSS.hurt--; if (BOSS.atk > 0) BOSS.atk--;
  for (const a of arrows) { a.t++; if (a.t >= a.dur && a.done) { a.done(); a.done = null; } }
  for (let i = arrows.length - 1; i >= 0; i--) if (arrows[i].t >= arrows[i].dur) arrows.splice(i, 1);
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.life--; }
  for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
  for (const t of texts) { t.y -= 0.35; t.life--; } for (let i = texts.length - 1; i >= 0; i--) if (texts[i].life <= 0) texts.splice(i, 1);
  for (const r of rings) { r.life--; r.r += (r.maxR - r.r) * 0.15; } for (let i = rings.length - 1; i >= 0; i--) if (rings[i].life <= 0) rings.splice(i, 1);
  for (const r of runes) { r.life--; r.rot += 0.05; } for (let i = runes.length - 1; i >= 0; i--) if (runes[i].life <= 0) runes.splice(i, 1);
  if (G.shake > 0) G.shake *= 0.85; if (G.shake < 0.2) G.shake = 0; if (G.flash > 0) G.flash--; if (G.rewind > 0) G.rewind--;
}
function frame(img, n, f, x, y, flip = false, scale = 1) {
  const fw = img.width / n; ctx.save(); ctx.translate(Math.round(x), Math.round(y));
  if (flip) { ctx.scale(-1, 1); ctx.translate(-fw * scale, 0); }
  ctx.drawImage(img, f * fw, 0, fw, img.height, 0, 0, fw * scale, img.height * scale); ctx.restore();
}
function glowAt(x, y, r, color, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color.replace(')', `,${a})`).replace('rgb', 'rgba')); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  // sky: deep night with orbit rings and a planet (astronomy motif)
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0b0a1f'); sky.addColorStop(0.6, '#2a2150'); sky.addColorStop(1, '#3d2c5e'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const sx = (G.camX * 0.1) % (W * 2);
  for (const s of stars) { const a = 0.4 + 0.6 * Math.abs(Math.sin(G.t / 50 + s.p)); ctx.fillStyle = `rgba(255,246,224,${a})`; ctx.fillRect(Math.round((s.x - sx + W * 2) % (W * 2)) - 0, s.y, s.s, s.s); }
  const px = 230 - G.camX * 0.05; ctx.strokeStyle = 'rgba(184,166,255,0.25)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(px, 40, 60, 14, -0.2, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(px, 40, 90, 22, -0.2, 0, Math.PI * 2); ctx.stroke();
  glowAt(px, 40, 30, 'rgb(168,224,236)', 0.25); ctx.fillStyle = '#a8e0ec'; ctx.beginPath(); ctx.arc(px, 40, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#5f8fae'; ctx.beginPath(); ctx.arc(px + 2, 42, 8, 0, 7); ctx.fill();
  const mo = (G.t / 120) % (Math.PI * 2); ctx.fillStyle = '#fff6e0'; ctx.fillRect(Math.round(px + Math.cos(mo) * 60), Math.round(40 + Math.sin(mo) * 14 - Math.cos(mo) * 6), 2, 2);
  // far hills (parallax)
  ctx.fillStyle = '#231b44'; ctx.beginPath(); ctx.moveTo(0, H);
  for (let i = 0; i < hills.length; i++) ctx.lineTo(i * 30 - (G.camX * 0.3) % 30 - 30, hills[(i + Math.floor(G.camX * 0.3 / 30)) % hills.length]); ctx.lineTo(W, H); ctx.fill();
  ctx.fillStyle = '#1a1536'; ctx.beginPath(); ctx.moveTo(0, H);
  for (let i = 0; i < 30; i++) ctx.lineTo(i * 16 - (G.camX * 0.55) % 16 - 16, 126 + Math.sin((i + Math.floor(G.camX * 0.55 / 16)) * 2.3) * 5); ctx.lineTo(W, H); ctx.fill();
  // world layer
  G.camY += ((G.mode === 'combat' ? -52 : 0) - G.camY) * 0.08;
  let ox = -Math.round(G.camX), oy = Math.round(G.camY); if (G.shake) { ox += Math.round(rnd(-G.shake, G.shake)); oy += Math.round(rnd(-G.shake, G.shake)); }
  ctx.translate(ox, oy);
  for (const x of TREES) frame(IMG.tree, 1, 0, x, GROUND - 28, false, 2);
  for (const p of PILLARS) { frame(IMG.pillar, 1, 0, p.x, GROUND - 26, false, 2); ctx.globalCompositeOperation = 'lighter'; glowAt(p.x + 12, GROUND - 14, p.trial && !p.done ? 22 + Math.sin(G.t / 15) * 3 : 14, 'rgb(168,224,236)', p.trial && !p.done ? 0.35 : 0.18); ctx.globalCompositeOperation = 'source-over'; }
  for (let x = 0; x < STAGE_W; x += 16) ctx.drawImage(IMG.ground, x, GROUND);
  ctx.fillStyle = '#3f2416'; ctx.fillRect(0, GROUND + 16, STAGE_W, 90);
  // fireflies
  ctx.globalCompositeOperation = 'lighter';
  for (const f of fireflies) { const a = 0.5 + 0.5 * Math.sin(G.t / 20 + f.p); const fx = f.x + Math.sin(G.t / 60 + f.p) * 8, fy = f.y + Math.cos(G.t / 45 + f.p) * 5; glowAt(fx, fy, 5, 'rgb(242,201,76)', 0.3 * a); ctx.fillStyle = `rgba(255,236,150,${a})`; ctx.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
  ctx.globalCompositeOperation = 'source-over';
  // golem
  if (BOSS.fade > 0) {
    ctx.globalAlpha = Math.max(0, BOSS.fade); const bob = Math.round(Math.sin(G.t / 30)) + (BOSS.atk ? -Math.round(Math.sin(BOSS.atk / 4) * 2) : 0);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(BOSS.x + 22, GROUND + 1, 20, 3, 0, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; glowAt(BOSS.x + 22, BOSS.y + 18, 26 + (BOSS.atk ? 10 : 0), 'rgb(255,138,61)', 0.22); ctx.globalCompositeOperation = 'source-over';
    frame(IMG.golem, 2, Math.floor(G.t / 20) % 2, BOSS.x + (BOSS.hurt ? (BOSS.hurt % 4 < 2 ? 2 : -2) : 0), BOSS.y + bob, true, 2);
    if (BOSS.hurt > 8) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; frame(IMG.golem, 2, 0, BOSS.x, BOSS.y + bob, true, 2); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = 1;
    if (G.mode === 'combat' && S) { bar(BOSS.x + 2, BOSS.y - 8, 40, S.boss.hp / S.boss.maxHp, '#ff8a3d'); }
  }
  if (!BOSS.alive && !G.quest.scroll) { const sy = GROUND - 12 + Math.sin(G.t / 20) * 2; ctx.globalCompositeOperation = 'lighter'; glowAt(BOSS.x + 22, sy, 16, 'rgb(242,201,76)', 0.4); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff6e0'; ctx.fillRect(BOSS.x + 17, sy - 3, 10, 6); ctx.fillStyle = '#e2585e'; ctx.fillRect(BOSS.x + 21, sy - 1, 2, 2); }
  // archer
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(P.x + 7, GROUND + 1, 7, 2, 0, 0, 7); ctx.fill();
  if (!(P.hurt && P.hurt % 4 < 2)) frame(IMG.archer, 4, P.frame, P.x, P.y, P.face < 0);
  if (G.mode === 'combat' && S) { bar(P.x - 3, P.y - 6, 20, S.player.hp / S.player.maxHp, '#8ccf63'); }
  // Noctis + light
  ctx.globalCompositeOperation = 'lighter'; glowAt(N.x + 7, N.y + 5, 16 + N.glow / 2, 'rgb(123,92,214)', 0.35); ctx.globalCompositeOperation = 'source-over';
  frame(IMG.noctis, 2, Math.floor(G.t / 7) % 2, N.x, N.y, P.face < 0);
  // runes (telegraph circles)
  for (const r of runes) {
    const a = Math.min(1, r.life / 15) * Math.min(1, (r.max - r.life) / 8); ctx.strokeStyle = r.c; ctx.globalAlpha = a;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.45, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 0.65, r.r * 0.3, 0, 0, 7); ctx.stroke();
    for (let k = 0; k < 6; k++) { const an = r.rot + (k * Math.PI) / 3; ctx.fillStyle = r.c; ctx.fillRect(Math.round(r.x + Math.cos(an) * r.r * 0.82), Math.round(r.y + Math.sin(an) * r.r * 0.37), 2, 2); }
    ctx.globalAlpha = 1;
  }
  // arrows
  for (const a of arrows) {
    const k = a.t / a.dur, x = a.x0 + (a.x1 - a.x0) * k, y = a.y0 + (a.y1 - a.y0) * k - Math.sin(k * Math.PI) * 18;
    const ang = Math.atan2((a.y1 - a.y0) - Math.cos(k * Math.PI) * 18 * Math.PI, a.x1 - a.x0);
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ang); ctx.drawImage(IMG.arrow, -9, -1); ctx.restore();
    const col = ['#fff6e0', '#fff6e0', '#f2c94c', '#ff8a3d'][a.power] || '#fff6e0';
    parts.push({ x, y, vx: 0, vy: 0, g: 0, life: 12, max: 12, c: col, s: a.power >= 3 ? 2 : 1 });
  }
  // particles, rings, texts
  ctx.globalCompositeOperation = 'lighter';
  for (const p of parts) { ctx.globalAlpha = p.life / p.max; ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
  for (const r of rings) { ctx.globalAlpha = r.life / r.max; ctx.strokeStyle = r.c; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.5, 0, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
  for (const t of texts) { ctx.globalAlpha = Math.min(1, t.life / 20); ctx.fillStyle = '#1b1630'; ctx.fillText(t.text, Math.round(t.x) + 7, Math.round(t.y) + 1); ctx.fillStyle = t.c; ctx.fillText(t.text, Math.round(t.x) + 6, Math.round(t.y)); }
  ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
  // screen fx: vignette, flash, chrono rewind (sepia + scanlines)
  const v = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,3,15,0.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (G.rewind) { ctx.fillStyle = `rgba(242,201,76,${0.25 * G.rewind / 70})`; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,246,224,0.12)'; for (let y = (G.t * 3) % 6; y < H; y += 6) ctx.fillRect(0, y, W, 1); }
  if (G.flash && !RM) { ctx.globalAlpha = G.flash / 20; ctx.fillStyle = G.flashC; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}
function bar(x, y, w, f, c) { ctx.fillStyle = '#1b1630'; ctx.fillRect(x - 1, y - 1, w + 2, 5); ctx.fillStyle = '#3a3460'; ctx.fillRect(x, y, w, 3); ctx.fillStyle = c; ctx.fillRect(x, y, Math.round(w * Math.max(0, f)), 3); }
function loop() { update(); draw(); requestAnimationFrame(loop); }

assets.then(() => {
  renderQuest(); loop();
  screen(`<h1>PYTHIMOIRE</h1><p>Gameplay demo · one stage</p><p>Archer + Noctis vs the Iron Golem.<br>Move: ← → / A D · Act: E / Space · Answers: 1–4</p><p style="font-size:12px">Correct answers are your arrows. Hints never cost progress.</p><p><label><input type="checkbox" id="snd"> Sound (off by default)</label></p><button id="bGo">Begin</button>`);
  $('bGo').onclick = () => { if ($('snd').checked && !SND.on) $('bSnd').click(); screen(); G.mode = 'field'; startMusic('field'); say('…', 1200); };
});
