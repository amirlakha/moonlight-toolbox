'use strict';
/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const INK = '#221c4d';
const STAR_PATH = 'M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6l-6.3 3.5 1.5-7L2 9.3l7-.8z';
const STAR = `<svg class="star" viewBox="0 0 24 24"><path d="${STAR_PATH}"/></svg>`;

/* ---------- saved state ---------- */
const SAVE_KEY = 'moonlight-toybox-v2';
const DEFAULT_HERO = { name: 'Bop', shape: 'ball', color: 'sky', pattern: 'plain', eyes: 'big', mouth: 'smile', hat: 'none', feet: 'legs', extra: 'none' };
const state = {
  stars: 0, plays: 0, hero: { ...DEFAULT_HERO }, heroMade: false, readAsked: false,
  friends: [0, 1, 2, 3, 4], treasures: [], best: {},
  sound: true, music: true, read: false,
  lv: {},            // per-game unlocked level, e.g. { bubbles: 3 }
  adv: { area: 0, done: {}, moons: 0, intro: false, ended: false, at: 0, round: 0 }   // adventure progress
};
function mergeState(d) {
  if (!d || typeof d !== 'object') return;
  for (const k of Object.keys(state)) if (k in d && typeof d[k] === typeof state[k]) state[k] = d[k];
  if (!Array.isArray(state.friends) || !state.friends.length) state.friends = [0, 1, 2, 3, 4];
  if (!Array.isArray(state.treasures)) state.treasures = [];
  state.hero = { ...DEFAULT_HERO, ...(state.hero || {}) };
  state.hero.name = String(state.hero.name || 'Bop').replace(/[<>"&]/g, '').slice(0, 24) || 'Bop';
  state.friends = [...new Set([0, 1, 2, 3, 4, ...state.friends.filter(i => Number.isInteger(i) && i >= 0 && i < 30)])];
  state.treasures = [...new Set(state.treasures.filter(i => Number.isInteger(i) && i >= 0 && i < 6))];
  for (const k of ['plays']) state[k] = Math.max(0, Math.floor(+state[k] || 0)) % 100000;
  state.stars = Number.isFinite(+state.stars) ? clamp(Math.floor(+state.stars), 0, 999999) : 0;
  if (!state.lv || typeof state.lv !== 'object' || Array.isArray(state.lv)) state.lv = {};
  for (const k of Object.keys(state.lv)) { const v = Math.floor(+state.lv[k]); if (v >= 1 && v <= 99) state.lv[k] = v; else delete state.lv[k]; }
  if (!state.best || typeof state.best !== 'object' || Array.isArray(state.best)) state.best = {};
  const a = state.adv && typeof state.adv === 'object' ? state.adv : {};
  state.adv = { area: Math.max(0, Math.floor(+a.area || 0)), done: a.done && typeof a.done === 'object' && !Array.isArray(a.done) ? a.done : {}, moons: Math.max(0, Math.floor(+a.moons || 0)), intro: !!a.intro, ended: !!a.ended, at: clamp(Math.floor(+a.at || 0), 0, 4), round: Math.max(0, Math.floor(+a.round || 0)) };
}
function loadState() { try { mergeState(JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')); } catch (e) { /* storage may be missing */ } }
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* play on without saving */ } }

/* ---------- sound (all synthesised, nothing to download) ---------- */
const S = (() => {
  let ctx = null;
  function ac() {
    if (!state.sound) return null;
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state !== 'running') { try { ctx.resume().catch(() => {}); } catch (e) { /* ignore */ } }
    return ctx;
  }
  function tone(f, d = .15, type = 'sine', v = .18, when = 0, f2 = 0) {
    const c = ac(); if (!c) return;
    try {
      const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + .012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .05);
    } catch (e) { /* ignore */ }
  }
  function noise(d = .12, v = .12, hp = 2000) {
    const c = ac(); if (!c) return;
    try {
      const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
      for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
      f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v;
      s.buffer = b; s.connect(f); f.connect(g); g.connect(c.destination); s.start();
    } catch (e) { /* ignore */ }
  }
  return {
    unlock: ac, tone, ready: () => !!ctx && ctx.state === 'running',
    note(f) { tone(f, .6, 'triangle', .22); tone(f * 2, .3, 'sine', .06); },
    tap() { tone(660, .06, 'triangle', .1); },
    pop() { tone(420, .09, 'sine', .2, 0, 900); },
    boing() { tone(180, .28, 'sine', .22, 0, 520); },
    nope() { tone(220, .18, 'triangle', .14, 0, 150); },
    star() { tone(988, .1, 'triangle', .14); tone(1319, .16, 'triangle', .14, .08); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .18, i * .11)); tone(1319, .5, 'triangle', .16, .46); },
    drop() { tone(300, .12, 'square', .06, 0, 120); },
    thud() { tone(120, .14, 'sine', .3, 0, 60); },
    whoosh() { noise(.25, .08, 1200); },
    drum() { tone(150, .22, 'sine', .4, 0, 50); },
    shake() { noise(.09, .16, 5000); },
    bell() { tone(1568, .7, 'sine', .15); tone(2093, .5, 'sine', .07); },
    giggle() { [700, 880, 760, 940].forEach((f, i) => tone(f, .08, 'sine', .12, i * .07)); },
    snore() { tone(110, .5, 'sawtooth', .05, 0, 80); }
  };
})();

/* ---------- read-aloud ---------- */
let speakT = 0;
function stopSpeak() { clearTimeout(speakT); try { window.speechSynthesis?.cancel(); } catch (e) { /* ignore */ } }
function speak(text) {
  if (!state.read || !state.sound || !text) return;
  stopSpeak();
  try {
    if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(text); u.rate = .9; u.pitch = 1.15; u.lang = 'en-GB'; speakT = setTimeout(() => { try { window.speechSynthesis.speak(u); } catch (e) { /* ignore */ } }, 70); }
  } catch (e) { /* ignore */ }
}

/* ---------- toy parts ---------- */
const COLORS = [
  { id: 'coral', c: '#ff6b6b', a: '#ffd43b', at: 0 }, { id: 'sun', c: '#ffd43b', a: '#ff6b6b', at: 0 }, { id: 'mint', c: '#38d9a9', a: '#f783ac', at: 0 },
  { id: 'sky', c: '#4dabf7', a: '#ffd43b', at: 0 }, { id: 'grape', c: '#9775fa', a: '#38d9a9', at: 0 }, { id: 'gum', c: '#f783ac', a: '#4dabf7', at: 0 },
  { id: 'tang', c: '#ff9f43', a: '#4dabf7', at: 5 }, { id: 'lime', c: '#a9e34b', a: '#9775fa', at: 15 }, { id: 'cream', c: '#fff3d6', a: '#ff6b6b', at: 30 },
  { id: 'teal', c: '#22b8cf', a: '#ffd43b', at: 50 }, { id: 'rainbow', c: 'rainbow', a: '#ffd43b', at: 80 }, { id: 'gold', c: 'gold', a: '#ff6b6b', at: 120 }
];
const PARTS = {
  shape: [['ball', 0], ['block', 0], ['bean', 0], ['drop', 4], ['star', 18], ['cloud', 28]],
  pattern: [['plain', 0], ['spots', 0], ['stripes', 5], ['tummy', 11], ['patch', 24]],
  eyes: [['dots', 0], ['big', 0], ['sleepy', 2], ['button', 9], ['one', 14], ['glasses', 22]],
  mouth: [['smile', 0], ['open', 0], ['oh', 0], ['tooth', 7], ['cat', 16]],
  hat: [['none', 0], ['bobble', 0], ['bow', 0], ['party', 3], ['antenna', 8], ['flower', 12], ['prop', 20], ['crown', 40], ['tophat', 60]],
  feet: [['legs', 0], ['wheels', 0], ['springs', 6], ['none', 0], ['rocket', 35]],
  extra: [['none', 0], ['key', 0], ['balloon', 10], ['cape', 25], ['wings', 45], ['sparkle', 100]]
};
const TABS = [['shape', 'Shape'], ['color', 'Colour'], ['pattern', 'Pattern'], ['eyes', 'Eyes'], ['mouth', 'Mouth'], ['hat', 'Hat'], ['feet', 'Feet'], ['extra', 'Extras']];
const UNLOCK_ATS = [...COLORS.map(c => c.at), ...Object.values(PARTS).flatMap(l => l.map(p => p[1]))].filter(n => n > 0);
function unlockAt(cat, id) {
  if (cat === 'color') return (COLORS.find(c => c.id === id) || { at: 0 }).at;
  return ((PARTS[cat] || []).find(p => p[0] === id) || [0, 0])[1];
}

const MIXC = new Map();
function mix(hex, to, f) {
  const ck = hex + to + f, hit = MIXC.get(ck); if (hit) return hit;
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const a = p(hex), b = p(to);
  const out = '#' + a.map((v, i) => Math.round(v + (b[i] - v) * f).toString(16).padStart(2, '0')).join('');
  if (MIXC.size < 3000) MIXC.set(ck, out);
  return out;
}
const star5 = (cx, cy, R, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return d + 'z'; };
const pathEl = d => a => `<path d="${d}" ${a}/>`;
const SHAPES = {
  ball: { top: 62, bot: 182, face: 120, half: 60, fx: 26, arms: 1, els: a => `<circle cx="100" cy="122" r="60" ${a}/>` },
  block: { top: 64, bot: 180, face: 120, half: 58, fx: 30, arms: 1, els: a => `<rect x="42" y="64" width="116" height="116" rx="24" ${a}/>` },
  bean: { top: 50, bot: 182, face: 110, half: 46, fx: 22, arms: 1, els: pathEl('M100 50a46 46 0 0 1 46 46v40a46 46 0 0 1-92 0V96a46 46 0 0 1 46-46z') },
  drop: { top: 56, bot: 182, face: 128, half: 56, fx: 28, arms: 1, els: pathEl('M100 54C138 54 158 110 158 146C158 172 140 182 100 182C60 182 42 172 42 146C42 110 62 54 100 54z') },
  star: { top: 62, bot: 178, face: 124, half: 40, ext: 56, fx: 40, arms: 0, els: pathEl(star5(100, 124, 72, 42)) },
  cloud: { top: 64, bot: 180, face: 126, half: 62, fx: 30, arms: 1, els: a => `<circle cx="68" cy="138" r="38" ${a}/><circle cx="132" cy="138" r="38" ${a}/><circle cx="100" cy="106" r="42" ${a}/><circle cx="100" cy="146" r="34" ${a}/>` }
};
let UID = 0;
function toySVG(t, o = {}) {
  const id = 't' + (++UID);
  const sh = SHAPES[t.shape] || SHAPES.ball;
  const cd = COLORS.find(c => c.id === t.color) || COLORS[0];
  let fill = cd.c, stroke, defs = '';
  if (cd.c === 'rainbow') {
    fill = `url(#g${id})`; stroke = '#5f3dc4';
    defs = `<linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".25" stop-color="#ffd43b"/><stop offset=".5" stop-color="#38d9a9"/><stop offset=".75" stop-color="#4dabf7"/><stop offset="1" stop-color="#9775fa"/></linearGradient>`;
  } else if (cd.c === 'gold') {
    fill = `url(#g${id})`; stroke = '#b86e00';
    defs = `<linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".45" stop-color="#ffd43b"/><stop offset="1" stop-color="#f59f00"/></linearGradient>`;
  } else stroke = mix(cd.c, INK, .42);
  const A = cd.a, T = sh.top, B = sh.bot, F = sh.face, H = sh.half, fx = sh.fx;
  const L = 100 - fx, R = 100 + fx, E = sh.ext || H, CX = Math.min(40, H - 4);
  let back = '', feet = '', arms = '', pat = '', hat = '', front = '';

  // behind the body
  if (t.extra === 'cape') back += `<path d="M${100 - E + 6} ${F - 14}Q100 ${F - 36} ${100 + E - 6} ${F - 14}L${100 + E + 18} ${B + 8}Q100 ${B - 14} ${100 - E - 18} ${B + 8}z" fill="#e03131" stroke="#a51111" stroke-width="4" stroke-linejoin="round"/>`;
  if (t.extra === 'wings') back += `<g fill="#fff" stroke="#bac8ff" stroke-width="4"><ellipse cx="${100 - E - 10}" cy="${F - 4}" rx="28" ry="17" transform="rotate(-24 ${100 - E - 10} ${F - 4})"/><ellipse cx="${100 + E + 10}" cy="${F - 4}" rx="28" ry="17" transform="rotate(24 ${100 + E + 10} ${F - 4})"/></g>`;
  if (t.extra === 'key') back += `<g stroke="#f59f00" stroke-width="6" fill="none" stroke-linecap="round"><path d="M${100 + E - 4} ${F + 14}h22"/><circle cx="${100 + E + 28}" cy="${F + 4}" r="9" fill="#ffd43b"/><circle cx="${100 + E + 28}" cy="${F + 24}" r="9" fill="#ffd43b"/></g>`;

  if (t.feet === 'legs') feet = `<ellipse cx="${L}" cy="${B + 8}" rx="18" ry="11" fill="${stroke}"/><ellipse cx="${R}" cy="${B + 8}" rx="18" ry="11" fill="${stroke}"/>`;
  else if (t.feet === 'wheels') feet = [L - 4, R + 4].map(x => `<circle cx="${x}" cy="${B + 6}" r="17" fill="#3b3470" stroke="${INK}" stroke-width="4"/><circle cx="${x}" cy="${B + 6}" r="6" fill="#ffe9a8"/>`).join('');
  else if (t.feet === 'springs') feet = [L, R].map(x => `<path d="M${x} ${B - 6}l-9 6 18 6-18 6 9 6" fill="none" stroke="#adb5bd" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="${x}" cy="${B + 24}" rx="16" ry="8" fill="${stroke}"/>`).join('');
  else if (t.feet === 'rocket') feet = `<path class="flame" d="M84 ${B + 6}q16 40 32 0z" fill="#ff9f43"/><path class="flame" d="M92 ${B + 6}q8 22 16 0z" fill="#ffe066"/><path d="M82 ${B - 8}h36l6 16H76z" fill="#868e96" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;

  if (sh.arms) arms = `<ellipse cx="${100 - H - 2}" cy="${F + 22}" rx="10" ry="16" transform="rotate(24 ${100 - H - 2} ${F + 22})" fill="${stroke}"/><ellipse cx="${100 + H + 2}" cy="${F + 22}" rx="10" ry="16" transform="rotate(-24 ${100 + H + 2} ${F + 22})" fill="${stroke}"/>`;

  // patterns, clipped to the body
  if (t.pattern === 'spots') pat = `<g fill="#fff" opacity=".42"><circle cx="62" cy="${F - 30}" r="11"/><circle cx="140" cy="${F - 22}" r="9"/><circle cx="66" cy="${F + 40}" r="9"/><circle cx="136" cy="${F + 44}" r="12"/><circle cx="100" cy="${F - 52}" r="8"/><circle cx="100" cy="${F + 56}" r="7"/></g>`;
  else if (t.pattern === 'stripes') pat = `<g fill="#fff" opacity=".36">${[0, 1, 2, 3, 4].map(i => `<rect x="20" y="${T + 8 + i * 28}" width="160" height="13"/>`).join('')}</g>`;
  else if (t.pattern === 'tummy') pat = `<ellipse cx="100" cy="${F + 40}" rx="36" ry="30" fill="#fff" opacity=".5"/>`;
  else if (t.pattern === 'patch') pat = `<g transform="rotate(12 128 ${F + 38})"><rect x="112" y="${F + 22}" width="32" height="32" rx="5" fill="${A}" stroke="${INK}" stroke-width="2.500" stroke-dasharray="5 4"/></g>`;
  pat += `<ellipse cx="72" cy="${T + 26}" rx="20" ry="11" transform="rotate(-28 72 ${T + 26})" fill="#fff" opacity=".28"/>`;

  // face
  const ey = F - 8, m = F + (t.eyes === 'one' ? 21 : 14);
  let eyes = '';
  const dot = x => `<circle cx="${x}" cy="${ey}" r="7.500" fill="${INK}"/><circle cx="${x + 2.500}" cy="${ey - 2.500}" r="2.400" fill="#fff"/>`;
  if (t.eyes === 'big') eyes = [78, 122].map(x => `<circle cx="${x}" cy="${ey}" r="15" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x + 2}" cy="${ey + 1}" r="8" fill="${INK}"/><circle cx="${x + 5}" cy="${ey - 3}" r="3" fill="#fff"/>`).join('');
  else if (t.eyes === 'sleepy') eyes = [78, 122].map(x => `<path d="M${x - 11} ${ey - 2}q11 11 22 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join('');
  else if (t.eyes === 'button') eyes = [78, 122].map(x => `<circle cx="${x}" cy="${ey}" r="12" fill="#5c4a2e" stroke="${INK}" stroke-width="3"/><circle cx="${x - 3.500}" cy="${ey}" r="2.200" fill="#ffe9a8"/><circle cx="${x + 3.500}" cy="${ey}" r="2.200" fill="#ffe9a8"/>`).join('');
  else if (t.eyes === 'one') eyes = `<circle cx="100" cy="${ey - 2}" r="22" fill="#fff" stroke="${INK}" stroke-width="3.500"/><circle cx="102" cy="${ey - 1}" r="11" fill="${INK}"/><circle cx="106" cy="${ey - 6}" r="4" fill="#fff"/>`;
  else if (t.eyes === 'glasses') eyes = dot(78) + dot(122) + `<g fill="rgba(255,255,255,.25)" stroke="${INK}" stroke-width="4"><circle cx="78" cy="${ey}" r="16"/><circle cx="122" cy="${ey}" r="16"/></g><path d="M94 ${ey}h12" stroke="${INK}" stroke-width="4"/>`;
  else eyes = dot(80) + dot(120);
  let mouth;
  if (t.mouth === 'open') mouth = `<path d="M84 ${m}h32a16 16 0 0 1-32 0z" fill="#7a1f3d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="100" cy="${m + 11}" rx="8" ry="4.500" fill="#ff8fa3"/>`;
  else if (t.mouth === 'oh') mouth = `<ellipse cx="100" cy="${m + 6}" rx="7.500" ry="9" fill="#7a1f3d" stroke="${INK}" stroke-width="3"/>`;
  else if (t.mouth === 'tooth') mouth = `<path d="M84 ${m}q16 18 32 0" fill="none" stroke="${INK}" stroke-width="4.500" stroke-linecap="round"/><rect x="95" y="${m + 5}" width="10" height="9" rx="2.500" fill="#fff" stroke="${INK}" stroke-width="2.500"/>`;
  else if (t.mouth === 'cat') mouth = `<path d="M82 ${m + 2}q9 11 18 0q9 11 18 0" fill="none" stroke="${INK}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>`;
  else mouth = `<path d="M85 ${m}q15 16 30 0" fill="none" stroke="${INK}" stroke-width="4.500" stroke-linecap="round"/>`;
  const cheeks = `<circle cx="${100 - CX}" cy="${F + 12}" r="8" fill="#ff8fa3" opacity=".55"/><circle cx="${100 + CX}" cy="${F + 12}" r="8" fill="#ff8fa3" opacity=".55"/>`;

  // hats
  const hs = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  if (t.hat === 'bobble') hat = `<path d="M68 ${T + 16}q32-50 64 0z" fill="${A}" ${hs}/><rect x="62" y="${T + 9}" width="76" height="14" rx="7" fill="#fff" ${hs}/><circle cx="100" cy="${T - 14}" r="11" fill="#fff" ${hs}/>`;
  else if (t.hat === 'bow') hat = `<path d="M100 ${T + 4}l-28-16v32zM100 ${T + 4}l28-16v32z" fill="${A}" ${hs}/><circle cx="100" cy="${T + 4}" r="8" fill="${A}" ${hs}/>`;
  else if (t.hat === 'party') hat = `<path d="M78 ${T + 14}l22-56 22 56z" fill="${A}" ${hs}/><circle cx="96" cy="${T - 4}" r="3.500" fill="#fff"/><circle cx="106" cy="${T + 4}" r="3.500" fill="#fff"/><circle cx="92" cy="${T + 8}" r="3" fill="#fff"/><circle cx="100" cy="${T - 44}" r="8" fill="#fff" ${hs}/>`;
  else if (t.hat === 'antenna') hat = `<path d="M100 ${T + 6}l-9-8 18-8-18-8 9-8" fill="none" stroke="#adb5bd" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle class="twk" cx="100" cy="${T - 32}" r="10" fill="${A}" ${hs}/>`;
  else if (t.hat === 'flower') hat = `<path d="M100 ${T + 6}v-18" stroke="#2f9e44" stroke-width="5" stroke-linecap="round"/><g fill="${A}" ${hs}>${[0, 72, 144, 216, 288].map(d => `<circle cx="100" cy="${T - 36}" r="9" transform="rotate(${d} 100 ${T - 24})"/>`).join('')}</g><circle cx="100" cy="${T - 24}" r="8" fill="#fff" ${hs}/>`;
  else if (t.hat === 'prop') hat = `<path d="M70 ${T + 16}a30 26 0 0 1 60 0z" fill="${A}" ${hs}/><path d="M100 ${T - 10}v-14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g class="spin"><ellipse cx="100" cy="${T - 26}" rx="26" ry="6" fill="#fff" ${hs}/></g>`;
  else if (t.hat === 'crown') hat = `<path d="M70 ${T + 14}l-5-34 18 15 17-26 17 26 18-15-5 34z" fill="#ffd43b" ${hs}/><circle cx="100" cy="${T + 2}" r="5" fill="#ff6b6b"/><circle cx="82" cy="${T + 4}" r="3.500" fill="#4dabf7"/><circle cx="118" cy="${T + 4}" r="3.500" fill="#4dabf7"/>`;
  else if (t.hat === 'tophat') hat = `<rect x="78" y="${T - 36}" width="44" height="46" rx="5" fill="#343a70" ${hs}/><rect x="78" y="${T - 6}" width="44" height="10" fill="${A}"/><rect x="62" y="${T + 6}" width="76" height="11" rx="5.500" fill="#343a70" ${hs}/>`;

  // in front
  if (t.extra === 'balloon') front += `<g class="bal"><path d="M${100 + E} ${F + 26}Q${100 + E + 30} ${F - 10} ${100 + E + 22} ${F - 44}" fill="none" stroke="#dee2e6" stroke-width="2.500"/><ellipse cx="${100 + E + 22}" cy="${F - 62}" rx="16" ry="20" fill="#ff6b6b" stroke="${INK}" stroke-width="3.500"/><ellipse cx="${100 + E + 16}" cy="${F - 68}" rx="4" ry="6" fill="#fff" opacity=".6"/></g>`;
  if (t.extra === 'sparkle') front += `<g fill="#fff3bf">${[[22, T + 10], [178, T + 30], [14, B - 30], [186, B - 10], [150, T - 14]].map(([x, y]) => `<path class="twk" d="M${x} ${y - 10}l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>`).join('')}</g>`;

  const delay = ((UID * 0.83) % 4.4).toFixed(2);
  const size = o.px ? ` width="${o.px}" height="${Math.round(o.px * 240 / 216)}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="toy" viewBox="-8 -12 216 240"${size} aria-hidden="true"><defs>${defs}<clipPath id="c${id}">${sh.els('')}</clipPath><radialGradient id="s${id}" cx=".32" cy=".24" r=".98"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1b1740" stop-opacity=".42"/></radialGradient></defs>` +
    (o.shadow ? `<ellipse cx="100" cy="${B + 20}" rx="62" ry="8" fill="#0b0926" opacity=".28"/>` : '') +
    back + feet + arms +
    sh.els(`fill="${stroke}" stroke="${stroke}" stroke-width="10" stroke-linejoin="round"`) + sh.els(`fill="${fill}"`) + sh.els(`fill="url(#s${id})"`) +
    `<g clip-path="url(#c${id})">${pat}</g>` + cheeks +
    `<g class="eyes" style="animation-delay:-${delay}s">${eyes}</g>` + mouth + hat + front + `</svg>`;
}
const mini = spec => `<span class="mini">${toySVG(spec)}</span>`;
const toyURL = (spec, px = 200) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(toySVG(spec, { px }));
function toyImage(spec, px = 240) { const im = new Image(); im.src = toyURL(spec, px); return im; }

/* ---------- the thirty toy friends ---------- */
const FRIENDS = [
  ['Bobbin', 'ball', 'coral', 'spots', 'big', 'smile', 'bobble', 'legs', 'none'],
  ['Clonk', 'block', 'mint', 'plain', 'dots', 'open', 'antenna', 'wheels', 'key'],
  ['Pibble', 'bean', 'grape', 'tummy', 'sleepy', 'smile', 'none', 'legs', 'none'],
  ['Zigzag', 'star', 'sun', 'plain', 'big', 'open', 'none', 'legs', 'none'],
  ['Dottie', 'drop', 'gum', 'spots', 'dots', 'oh', 'bow', 'wheels', 'none'],
  ['Captain Bloop', 'ball', 'sky', 'stripes', 'one', 'open', 'none', 'rocket', 'none'],
  ['Sir Wobble', 'drop', 'tang', 'tummy', 'glasses', 'smile', 'tophat', 'legs', 'none'],
  ['Mimsy', 'cloud', 'cream', 'plain', 'sleepy', 'smile', 'flower', 'none', 'none'],
  ['Noodle', 'bean', 'lime', 'stripes', 'dots', 'cat', 'none', 'springs', 'none'],
  ['Professor Plink', 'block', 'grape', 'patch', 'glasses', 'oh', 'antenna', 'legs', 'none'],
  ['Tumkin', 'ball', 'sun', 'tummy', 'dots', 'tooth', 'party', 'wheels', 'none'],
  ['Jellybop', 'drop', 'mint', 'spots', 'big', 'cat', 'none', 'springs', 'balloon'],
  ['Fizzwick', 'star', 'coral', 'plain', 'dots', 'tooth', 'prop', 'legs', 'none'],
  ['Lady Pompom', 'cloud', 'gum', 'spots', 'big', 'smile', 'crown', 'legs', 'none'],
  ['Gribble', 'block', 'teal', 'stripes', 'one', 'tooth', 'none', 'legs', 'none'],
  ['Crumpet', 'ball', 'cream', 'patch', 'button', 'smile', 'bow', 'legs', 'none'],
  ['Squonk', 'bean', 'sky', 'spots', 'button', 'oh', 'bobble', 'wheels', 'none'],
  ['Twiddle', 'drop', 'grape', 'stripes', 'sleepy', 'cat', 'party', 'legs', 'key'],
  ['Buzzle', 'ball', 'sun', 'stripes', 'big', 'smile', 'antenna', 'none', 'wings'],
  ['Pogo', 'block', 'coral', 'tummy', 'big', 'open', 'prop', 'springs', 'none'],
  ['Nibs', 'star', 'mint', 'plain', 'glasses', 'smile', 'none', 'legs', 'cape'],
  ['Whirly', 'cloud', 'sky', 'plain', 'dots', 'open', 'prop', 'none', 'balloon'],
  ['Doodle', 'bean', 'tang', 'patch', 'big', 'tooth', 'flower', 'legs', 'none'],
  ['Sprocket', 'block', 'lime', 'spots', 'one', 'smile', 'antenna', 'rocket', 'key'],
  ['Marzipan', 'drop', 'cream', 'tummy', 'sleepy', 'smile', 'crown', 'wheels', 'none'],
  ['Tuck', 'bean', 'teal', 'tummy', 'button', 'smile', 'bobble', 'legs', 'cape'],
  ['Pickle', 'bean', 'lime', 'spots', 'one', 'cat', 'tophat', 'springs', 'none'],
  ['Snorf', 'cloud', 'grape', 'stripes', 'button', 'oh', 'party', 'legs', 'none'],
  ['Moonbeam', 'star', 'gold', 'plain', 'sleepy', 'smile', 'none', 'none', 'sparkle'],
  ['King Kazoo', 'ball', 'rainbow', 'plain', 'big', 'open', 'crown', 'legs', 'cape']
].map(f => ({ name: f[0], shape: f[1], color: f[2], pattern: f[3], eyes: f[4], mouth: f[5], hat: f[6], feet: f[7], extra: f[8] }));
const myFriends = () => state.friends.filter(i => FRIENDS[i]).map(i => FRIENDS[i]);

/* ---------- little UI icons ---------- */
const ICON = {
  back: `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M14.5 5l-7 7 7 7"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M3 11.500L12 4l9 7.500"/><path d="M6 10v9.500h12V10" fill="#fff8ea"/><path d="M10.500 19.500v-5h3v5"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24" fill="#fff8ea" stroke="#fff8ea" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" fill="none"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24" fill="#fff8ea" stroke="#fff8ea" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M16 9.500l5 5M21 9.500l-5 5" fill="none"/></svg>`,
  dice: `<svg viewBox="0 0 24 24"><rect x="3.500" y="3.500" width="17" height="17" rx="4.500" fill="#fff8ea" stroke="${INK}" stroke-width="2.400"/><g fill="${INK}"><circle cx="8.500" cy="8.500" r="1.700"/><circle cx="15.500" cy="8.500" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="8.500" cy="15.500" r="1.700"/><circle cx="15.500" cy="15.500" r="1.700"/></g></svg>`,
  name: `<svg viewBox="0 0 24 24" fill="none" stroke="#fff8ea" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18l4.500-12h1L15 18M6.800 14h6.400"/><path d="M17 7.500v6M14 10.500h6"/></svg>`,
  read: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M3 15.500V9a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7z"/><path d="M16.500 8a4.500 4.500 0 0 1 0 6M19 5.500a8 8 0 0 1 0 11" fill="none"/></svg>`,
  lock: `<svg viewBox="0 0 24 24"><path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3" fill="none" stroke="#ffd43b" stroke-width="2.600" stroke-linecap="round"/><rect x="5" y="10.500" width="14" height="10" rx="3" fill="#ffd43b" stroke="${INK}" stroke-width="1.500"/></svg>`,
  undo: `<svg viewBox="0 0 24 24" fill="none" stroke="#fff8ea" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5L4 9l4 4"/><path d="M4 9h10a5.500 5.500 0 0 1 0 11H9"/></svg>`,
  bin: `<svg viewBox="0 0 24 24" fill="none" stroke="#fff8ea" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500"/></svg>`,
  eraser: `<svg viewBox="0 0 24 24" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M4 15l8.500-9.500 7 6.500-6 7H8z" fill="#f783ac"/><path d="M4 15l4 4h5.500l-5-7.500z" fill="#fff8ea"/></svg>`,
  brush: `<svg viewBox="0 0 24 24" stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M20 3.500l-9 9 2.500 2.500 8-10z" fill="#ffd43b"/><path d="M10 13.500c-3 0-4 2-4 4 0 1.500-1 2.500-2.500 3 4 1 9 0 9-4.500z" fill="#4dabf7"/></svg>`
};
const TILE_ICON = {
  maker: `<svg viewBox="0 0 48 48"><circle cx="22" cy="27" r="15" fill="#fff8ea" stroke="${INK}" stroke-width="3"/><circle cx="17" cy="25" r="2.500" fill="${INK}"/><circle cx="27" cy="25" r="2.500" fill="${INK}"/><path d="M17 31q5 5 10 0" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/><path d="M38 4v12M32 10h12" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></svg>`,
  story: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M5 11c7-3 13-3 19 1v27c-6-4-12-4-19-1z" fill="#fff8ea"/><path d="M43 11c-7-3-13-3-19 1v27c6-4 12-4 19-1z" fill="#fff8ea"/><path d="M10 18c3-1 6-1 9 .5M10 25c3-1 6-1 9 .5M29 18.500c3-1.500 6-1.500 9-.5M29 25.500c3-1.500 6-1.500 9-.5" fill="none" stroke-width="2.200" stroke-linecap="round"/></svg>`,
  tower: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="8" y="30" width="22" height="13" rx="3" fill="#ff6b6b"/><rect x="16" y="17" width="22" height="13" rx="3" fill="#fff8ea"/><rect x="11" y="4" width="22" height="13" rx="3" fill="#4dabf7"/></svg>`,
  catch: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M24 4l5.500 11.500 12.500 1.500-9.300 8.600 2.600 12.400L24 31.800 12.700 38l2.600-12.400L6 17l12.500-1.500z" fill="#fff8ea"/><path d="M8 42q16 6 32 0" fill="none" stroke-linecap="round"/></svg>`,
  seek: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><circle cx="16" cy="18" r="9" fill="#fff8ea"/><circle cx="32" cy="18" r="9" fill="#fff8ea"/><circle cx="18" cy="19" r="3.500" fill="${INK}"/><circle cx="34" cy="19" r="3.500" fill="${INK}"/><rect x="4" y="27" width="40" height="17" rx="5" fill="#ff9f43"/></svg>`,
  match: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="5" y="10" width="20" height="28" rx="4" fill="#9775fa" transform="rotate(-8 15 24)"/><rect x="23" y="10" width="20" height="28" rx="4" fill="#fff8ea" transform="rotate(8 33 24)"/><circle cx="33" cy="24" r="5" fill="#ff6b6b" stroke="none"/></svg>`,
  music: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M18 34V10l20-4v24" fill="none" stroke-linecap="round"/><ellipse cx="13" cy="35" rx="6.500" ry="5" fill="#fff8ea"/><ellipse cx="33" cy="31" rx="6.500" ry="5" fill="#fff8ea"/></svg>`,
  paint: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M40 6L22 24l5 5 16-19z" fill="#fff8ea"/><path d="M20 26c-7 0-9 5-9 9 0 3-2 5-5 6 8 2 19 0 19-10z" fill="#ff6b6b"/></svg>`,
  shelf: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="4" y="34" width="40" height="6" rx="2" fill="#c98b4a"/><circle cx="14" cy="24" r="8" fill="#ff6b6b"/><rect x="26" y="16" width="15" height="16" rx="4" fill="#38d9a9"/><circle cx="12" cy="23" r="1.600" fill="${INK}" stroke="none"/><circle cx="17" cy="23" r="1.600" fill="${INK}" stroke="none"/><circle cx="31" cy="23" r="1.600" fill="${INK}" stroke="none"/><circle cx="36" cy="23" r="1.600" fill="${INK}" stroke="none"/></svg>`
};

/* ---------- screens ---------- */
