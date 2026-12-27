/* ================= v2 engine: screens, rewards, levels, mini-game runner, music ================= */
const screens = {};
let current = 'home';
function go(name) {
  if (!screens[name]) name = 'home';
  try { screens[current]?.leave?.(); } catch (e) { console.error(e); }
  stopSpeak();
  $$('.screen').forEach(s => s.classList.toggle('on', s.id === 's-' + name));
  current = name;
  try { screens[name].enter?.(); } catch (e) { console.error(e); }
}
function updateStars(bump) {
  $$('.starcount').forEach(e => { e.textContent = state.stars; if (bump) { const p = e.parentElement; p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); } });
}
function loopRAF(fn) {
  let on = true, last = performance.now(), id = 0;
  const tick = t => { if (!on) return; const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; try { fn(dt, t / 1000); } catch (e) { console.error(e); on = false; return; } id = requestAnimationFrame(tick); };
  id = requestAnimationFrame(tick);
  return () => { on = false; cancelAnimationFrame(id); };
}
function fitCanvas(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.max(2, Math.round(r.width * d)); cv.height = Math.max(2, Math.round(r.height * d));
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  return { w: Math.max(2, r.width), h: Math.max(2, r.height), g, d };
}
function trick(el) {
  if (!el) return;
  const c = pick(['t-jump', 't-spin', 't-wob', 't-big']);
  el.classList.remove('t-jump', 't-spin', 't-wob', 't-big'); void el.offsetWidth; el.classList.add(c);
  setTimeout(() => el.classList.remove(c), 850);
}
/* canvas drawing helpers */
function rrect(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function starPath(g, cx, cy, R, rot = 0) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * .46 : R; g[i ? 'lineTo' : 'moveTo'](cx + q * Math.cos(a), cy + q * Math.sin(a)); } g.closePath(); }
const PALETTE = ['#ff6b6b', '#ffd43b', '#38d9a9', '#4dabf7', '#9775fa', '#f783ac', '#ff9f43', '#a9e34b'];
/* Paints a night-sky backdrop on a canvas context: gradient, stars, optional moon. */
function paintNight(g, w, h, t = 0, moon = true) {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#0f0c2e'); grd.addColorStop(.6, '#2a2466'); grd.addColorStop(1, '#40368f');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff';
  for (let i = 0; i < 40; i++) { const x = (i * 97.3) % w, y = (i * 53.7) % (h * .7); g.globalAlpha = .35 + .45 * Math.abs(Math.sin(t * 1.1 + i)); g.beginPath(); g.arc(x, y, 1 + (i % 3) * .6, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  if (moon) { const mg = g.createRadialGradient(w - 60, 70, 4, w - 60, 70, 70); mg.addColorStop(0, 'rgba(255,233,168,.5)'); mg.addColorStop(1, 'rgba(255,233,168,0)'); g.fillStyle = mg; g.fillRect(w - 140, 0, 140, 150); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(w - 60, 70, 24, 0, 7); g.fill(); }
}

/* ---------- confetti, toast ---------- */
function confetti(n = 44) {
  if (window.matchMedia?.('(prefers-reduced-motion:reduce)').matches) return;
  const box = $('#confetti');
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i');
    e.style.cssText = `left:${rnd(0, 100)}%;background:${pick(PALETTE)};--dx:${rnd(-80, 80)}px;--r:${rnd(-720, 720)}deg;animation-duration:${rnd(1.4, 2.8)}s;animation-delay:${rnd(0, .4)}s`;
    box.appendChild(e); setTimeout(() => e.remove(), 3400);
  }
}
let toastT = 0;
function toast(html) {
  const t = $('#toast'); t.innerHTML = html; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- stars, ranks, friends ---------- */
const RANKS = [[0, 'Toy Rookie'], [15, 'Playroom Pal'], [40, 'Bedroom Explorer'], [80, 'Shelf Climber'], [140, 'Night Captain'], [220, 'Moon Hero'], [320, 'Toybox Legend']];
function rankOf(stars = state.stars) { let i = 0; RANKS.forEach((r, k) => { if (stars >= r[0]) i = k; }); return { i, name: RANKS[i][1], next: RANKS[i + 1] ? RANKS[i + 1][0] : null, from: RANKS[i][0] }; }
function addStars(n) {
  const before = state.stars, r0 = rankOf(before).i; state.stars += n; save(); updateStars(true);
  return { parts: UNLOCK_ATS.filter(a => a > before && a <= state.stars).length, rankUp: rankOf().i > r0 };
}
function bonusStar(n = 1) { addStars(n); S.star(); toast(`${STAR} +${n} star${n > 1 ? 's' : ''}!`); }
function newFriend() {
  const left = FRIENDS.map((f, i) => i).filter(i => !state.friends.includes(i));
  if (!left.length) return null;
  const f = pick(left); state.friends.push(f); save(); return f;
}
const GIFT = `<svg viewBox="0 0 100 100"><rect x="14" y="42" width="72" height="48" rx="8" fill="#9775fa" stroke="${INK}" stroke-width="4"/><rect x="8" y="28" width="84" height="20" rx="8" fill="#b197fc" stroke="${INK}" stroke-width="4"/><rect x="43" y="28" width="14" height="62" fill="#ffd43b" stroke="${INK}" stroke-width="3"/><path d="M50 28c-8-22-30-16-22-4 4 5 14 5 22 4zM50 28c8-22 30-16 22-4-4 5-14 5-22 4z" fill="#ffd43b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;
function closeOverlay() { $('#overlay').hidden = true; $('#ovCard').innerHTML = ''; $('#ovCard').className = 'card'; }
/* Reward card. buttons: [{label, cls, fn}] — the first is the main one. */
function rewardCard({ title = 'Well done!', sub = '', stars = 0, lines = [], friend = null, buttons = [], icon = '' }) {
  let info = { parts: 0, rankUp: false };
  if (stars > 0) info = addStars(stars);
  const card = $('#ovCard'); card.className = 'card';
  const rk = rankOf();
  speak(title + '. ' + sub);
  card.innerHTML = `${icon}<h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}
    ${stars ? `<div class="earn" aria-label="You won ${stars} stars">${Array.from({ length: stars }, (_, i) => STAR.replace('class="star"', `class="star" style="animation-delay:${.2 + i * .15}s"`)).join('')}</div>` : ''}
    ${lines.map(l => `<p class="unl ${l.cls || ''}">${l.text}</p>`).join('')}
    ${info.rankUp ? `<p class="unl rank">New rank: ${rk.name}!</p>` : ''}
    ${info.parts ? `<p class="unl">${info.parts} new toy part${info.parts > 1 ? 's' : ''} in Make a Toy!</p>` : ''}
    ${friend != null ? `<button class="gift" id="gift">${GIFT}<span>Tap the present!</span></button>` : ''}
    <div class="row">${buttons.map((b, i) => `<button class="btn ${b.cls || (i ? '' : 'go')}" data-b="${i}">${b.label}</button>`).join('')}</div>`;
  $('#overlay').hidden = false;
  if (friend != null) $('#gift').addEventListener('click', e => {
    if (performance.now() - shownAt < 400) return;
    const f = FRIENDS[friend]; S.pop(); S.giggle(); confetti(24);
    const d = document.createElement('div'); d.className = 'meet';
    d.innerHTML = `<span class="toybox t-jump">${toySVG(f)}</span><span>A new friend!<br>Meet ${f.name}!</span>`;
    e.currentTarget.replaceWith(d);
  });
  const shownAt = performance.now();   // ignore taps that were already on their way when the card appeared
  card.querySelectorAll('[data-b]').forEach(el => el.addEventListener('click', () => { if (performance.now() - shownAt < 650) return; S.tap(); closeOverlay(); try { buttons[+el.dataset.b].fn?.(); } catch (err) { console.error(err); } }));
}

/* ---------- mini-game registry and runner ---------- */
const GAMES = {}, GAME_ORDER = [];
function registerGame(g) { if (!g || !g.id || GAMES[g.id]) return; GAMES[g.id] = g; GAME_ORDER.push(g.id); }
const levelOf = id => clamp(state.lv[id] || 1, 1, (GAMES[id] && GAMES[id].maxLevel) || 10);
let run = null;
const hud = {
  set(label, value) {
    const box = $('#gHud'); let c = box.querySelector(`[data-k="${label}"]`);
    if (!c) { c = document.createElement('span'); c.className = 'chip'; c.dataset.k = label; c.innerHTML = `${label} <b></b>`; box.appendChild(c); }
    c.querySelector('b').textContent = value;
  },
  time(frac) { const b = $('#gTime'); b.hidden = false; b.firstElementChild.style.transform = `scaleX(${clamp(frac, 0, 1)})`; },
  hearts(n, max = 3) {
    const box = $('#gHud'); let c = box.querySelector('.hearts'); if (!c) { c = document.createElement('span'); c.className = 'chip hearts'; box.appendChild(c); }
    c.innerHTML = Array.from({ length: max }, (_, i) => `<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 21C4 15 2 10 5 6.5c2.5-2.5 5.5-1.5 7 1 1.5-2.500 4.500-3.500 7-1 3 3.500 1 8.500-7 14.500z" fill="${i < n ? '#ff6b6b' : 'rgba(255,255,255,.22)'}"/></svg>`).join('');
  },
  hint(text) { const h = $('#gHint'); if (!text) { h.hidden = true; return; } h.textContent = text; h.hidden = false; }
};
function stopRun() { if (run && run.inst && !run.stopped) { run.stopped = true; try { run.inst.stop?.(); } catch (e) { console.error(e); } } if (run) run.live = false; }
/* Start a mini-game. opts: { level, from: 'arcade' | 'adventure', onDone(result) } */
function playGame(id, opts = {}) {
  const g = GAMES[id]; if (!g) { toast('That game is not ready yet'); return; }
  stopRun();
  const max = g.maxLevel || 10, lv = g.free ? 1 : clamp(opts.level || levelOf(id), 1, max);
  go('game');
  if (id === 'drums' || id === 'copycat' || g.quiet) Music.stop();   // listening games need silence
  $('#gTitle').textContent = g.name;
  $('#gLevel').hidden = !!g.free; $('#gLevel').textContent = (window.innerWidth < 440 ? 'Lv ' : 'Level ') + lv;
  $('#gHud').innerHTML = ''; $('#gTime').hidden = true;
  const root = $('#gRoot'); root.innerHTML = ''; root.style.background = '';
  hud.hint(g.hint || ''); speak(g.hint || '');
  const me = run = { g, id, lv, from: opts.from || 'arcade', onDone: opts.onDone, inst: null, live: true };
  const hideHint = () => hud.hint('');
  root.addEventListener('pointerdown', hideHint, { once: true });
  setTimeout(() => { if (run === me) hideHint(); }, 4500);
  const ctx = {
    root, level: lv, maxLevel: max, hero: state.hero, friends: myFriends(), hud,
    bonus(n = 1) { if (run === me && me.live && !me.bonused) { me.bonused = true; bonusStar(1); } },   // one bonus star per visit
    done(res = {}) {
      if (run !== me || !me.live) return;
      if (!me.inst) { me.early = res; me.live = false; return; }   // done() called inside start()
      me.live = false; if (!me.stopped) { me.stopped = true; try { me.inst?.stop?.(); } catch (e) { console.error(e); } }
      gameOver(me, res);
    }
  };
  me.ctx = ctx;
  try { me.inst = g.start(ctx) || {}; } catch (e) { console.error(e); toast('Oops! That game had a wobble.'); leaveGame(); return; }
  if (me.early) { me.stopped = true; try { me.inst.stop?.(); } catch (e) { console.error(e); } gameOver(me, me.early); }
}
function leaveGame() { const from = run ? run.from : 'arcade'; stopRun(); go(from === 'adventure' ? 'adventure' : 'arcade'); }
function gameOver(r, res) {
  const g = r.g, max = g.maxLevel || 10, win = res.win !== false;
  state.plays++;
  let levelUp = false;
  if (win && !g.free && levelOf(r.id) === r.lv && r.lv < max) { state.lv[r.id] = r.lv + 1; levelUp = true; }
  if (typeof res.score === 'number') { const k = r.id + ':' + r.lv; if (!(state.best[k] >= res.score)) state.best[k] = res.score; }
  const stars = win ? clamp(Math.round(res.stars || 2), 1, 3) + (levelUp ? 1 : 0) : 1;
  const friend = win && state.plays % 2 === 1 ? newFriend() : null;
  save();
  if (win) { S.win(); confetti(); } else S.boing();
  const lines = [];
  if (res.msg) lines.push({ text: res.msg, cls: 'plain' });
  if (levelUp) lines.push({ text: `Level ${r.lv + 1} unlocked!`, cls: 'lvl' });
  else if (win && !g.free && r.lv >= max) lines.push({ text: 'Top level! You are a champion.', cls: 'lvl' });
  let buttons;
  if (r.from === 'adventure') {
    buttons = win ? [{ label: 'Carry on', fn() { go('adventure'); r.onDone?.({ ...res, win: true }); } }]
      : [{ label: 'Try again', fn() { playGame(r.id, { level: r.lv, from: 'adventure', onDone: r.onDone }); } }, { label: 'Back', fn() { go('adventure'); r.onDone?.({ ...res, win: false }); } }];
  } else {
    buttons = [
      win && levelUp ? { label: 'Next level', fn() { playGame(r.id, { level: r.lv + 1 }); } } : { label: win ? 'Play again' : 'Try again', fn() { playGame(r.id, { level: r.lv }); } },
      { label: 'More games', fn() { go('arcade'); } }
    ];
  }
  rewardCard({ title: res.title || (win ? pick(['Well done!', 'Brilliant!', 'You did it!', 'Super!']) : 'So close!'), sub: res.sub || (win ? '' : 'Have another go. You get a star for trying.'), stars, lines, friend, buttons });
}
screens.game = { leave() { stopRun(); const r = $('#gRoot'); if (r) { if (!(run && run.g.free)) $$('canvas', r).forEach(c => { c.width = c.height = 0; }); r.innerHTML = ''; } hud.hint(''); }, resize() { try { run?.inst?.resize?.(); } catch (e) { console.error(e); } }, key(e) { if (run?.live) run.inst?.key?.(e); }, keyup(e) { if (run?.live) run.inst?.keyup?.(e); } };

/* ---------- gentle background music (generated, no files) ---------- */
const Music = (() => {
  const THEMES = {
    home: { bpm: 84, scale: [0, 2, 4, 7, 9], root: 60, wave: 'sine' },
    room: { bpm: 92, scale: [0, 2, 4, 7, 9], root: 62, wave: 'triangle' },
    cave: { bpm: 70, scale: [0, 3, 5, 7, 10], root: 57, wave: 'sine' },
    shelf: { bpm: 104, scale: [0, 2, 4, 5, 7, 9], root: 65, wave: 'triangle' },
    bath: { bpm: 96, scale: [0, 2, 4, 7, 9, 11], root: 67, wave: 'sine' },
    garden: { bpm: 78, scale: [0, 2, 5, 7, 9], root: 64, wave: 'sine' },
    arcade: { bpm: 116, scale: [0, 2, 4, 7, 9], root: 67, wave: 'triangle' }
  };
  let timer = 0, theme = null, step = 0, phrase = [];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function newPhrase(th) { phrase = Array.from({ length: 16 }, (_, i) => (i % 4 === 0 || Math.random() < .55) ? pick(th.scale) + (Math.random() < .25 ? 12 : 0) : null); }
  function tick() {
    const th = THEMES[theme]; if (!th || !state.music || !state.sound || document.hidden || !S.ready()) return;
    if (step % 16 === 0 && (step % 64 === 0 || Math.random() < .5)) newPhrase(th);
    const n = phrase[step % 16];
    if (n != null) S.tone(hz(th.root + n), .5, th.wave, .045);
    if (step % 8 === 0) S.tone(hz(th.root - 12 + pick([0, 0, 7, th.scale[2]])), 1.1, 'sine', .05);
    step++;
  }
  return {
    play(name) { if (theme === name && timer) return; this.stop(); theme = name; const th = THEMES[name]; if (!th) return; step = 0; newPhrase(th); timer = setInterval(tick, 60000 / th.bpm / 2); },
    stop() { clearInterval(timer); timer = 0; theme = null; }
  };
})();
