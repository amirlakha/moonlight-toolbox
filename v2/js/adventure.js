/* ================= HOME ================= */
const PAD_ICON = {
  l: `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.500 5l-7 7 7 7"/></svg>`,
  r: `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.500 5l7 7-7 7"/></svg>`,
  j: `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V6M6 11l6-6 6 6"/></svg>`,
  talk: `<svg viewBox="0 0 24 24" fill="#fff8ea" stroke="${INK}" stroke-width="2.400" stroke-linejoin="round"><path d="M4 5h16v11h-8l-5 4v-4H4z"/><circle cx="9" cy="10.500" r="1.200" fill="${INK}"/><circle cx="12.500" cy="10.500" r="1.200" fill="${INK}"/><circle cx="16" cy="10.500" r="1.200" fill="${INK}"/></svg>`,
  door: `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>`,
  tick: `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l5 5 9-10"/></svg>`,
  music: `<svg viewBox="0 0 24 24" fill="#fff8ea" stroke="#fff8ea" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 17V5l10-2v12" fill="none"/><ellipse cx="6.500" cy="17.500" rx="3" ry="2.400"/><ellipse cx="16.500" cy="15.500" rx="3" ry="2.400"/></svg>`,
  adv: `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="#fff8ea" stroke="${INK}" stroke-width="3"/><path d="M24 9l5 12 10 3-10 3-5 12-5-12-10-3 10-3z" fill="#ff6b6b" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><circle cx="24" cy="24" r="3" fill="${INK}"/></svg>`,
  games: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="5" y="14" width="38" height="22" rx="11" fill="#fff8ea"/><path d="M15 21v8M11 25h8" stroke-linecap="round"/><circle cx="31" cy="22" r="2.500" fill="${INK}"/><circle cx="36" cy="27" r="2.500" fill="${INK}"/></svg>`
};
const SAYS = ['Boing!', 'Wheee!', 'Hee hee!', 'Tickles!', 'Ta-da!', 'Wobble!', 'Hello!', 'Yippee!', 'Zoom!', 'Bloop!'];
function paintRoom(g, w, h, t = 0) {            // shared backdrop: bedroom at night, toys' eye view
  const s = h / 600, GY = h * .76;
  const gr = g.createLinearGradient(0, 0, 0, GY); gr.addColorStop(0, '#221d5c'); gr.addColorStop(1, '#4a3f9f'); g.fillStyle = gr; g.fillRect(0, 0, w, GY);
  g.fillStyle = 'rgba(143,136,201,.5)'; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc((i * 173) % w, (i * 97) % GY, 3 * s + 1, 0, 7); g.fill(); }
  Paint.win(g, w * .5 - 115 * s, GY - 70 * s, s); Paint.beam(g, w * .5 - 115 * s, GY - 70 * s, s);
  Paint.box(g, -10, GY - 26 * s, w + 20, 26 * s, '#6b5cd6', { r: 0 });
  const fl = g.createLinearGradient(0, GY, 0, h); fl.addColorStop(0, '#6a4a9a'); fl.addColorStop(1, '#3d2a66'); g.fillStyle = fl; g.fillRect(0, GY, w, h - GY);
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let x = 40; x < w; x += 190 * s) { g.beginPath(); g.moveTo(x, GY); g.lineTo(x - 30 * s, h); g.stroke(); }
  g.fillStyle = '#ff8787'; g.beginPath(); g.ellipse(w / 2, GY + (h - GY) * .55, w * .44, (h - GY) * .34, 0, 0, 7); g.fill();
  g.strokeStyle = '#ffe9a8'; g.lineWidth = 4 * s + 1; g.setLineDash([2, 14 * s + 4]); g.lineCap = 'round'; g.beginPath(); g.ellipse(w / 2, GY + (h - GY) * .55, w * .37, (h - GY) * .25, 0, 0, 7); g.stroke(); g.setLineDash([]);
  Paint.box(g, w * .04, GY - 150 * s, 120 * s, 150 * s, '#ff6b6b', { letter: 'A' }); Paint.box(g, w * .04 + 14 * s, GY - 270 * s, 100 * s, 120 * s, '#4dabf7', { letter: 'B' });
  Paint.box(g, w - 210 * s, GY - 130 * s, 190 * s, 130 * s, '#ff9f43', { r: 12 * s }); Paint.box(g, w - 220 * s, GY - 150 * s, 210 * s, 26 * s, '#ffc078', { r: 10 * s });
  starPath(g, w - 115 * s, GY - 62 * s, 30 * s, 0); g.fillStyle = '#ffe9a8'; g.fill();
  const vg = g.createRadialGradient(w / 2, h * .5, h * .3, w / 2, h * .5, Math.max(w, h) * .8); vg.addColorStop(0, 'rgba(8,6,30,0)'); vg.addColorStop(1, 'rgba(8,6,30,.55)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
}
screens.home = (() => {
  let timer = 0, toys = [];
  function backdrop() { const cv = $('#hmCv'); const V = fitCanvas(cv); paintRoom(V.g, V.w, V.h); }
  function build() {
    const box = $('#hmToys'); box.innerHTML = ''; toys = [];
    const cast = [{ spec: state.hero, me: true }, ...shuffle(myFriends()).slice(0, 4).map(spec => ({ spec }))];
    const slots = shuffle([6, 24, 42, 60, 76]);
    cast.forEach((c, i) => {
      const b = document.createElement('button');
      b.className = 'rt' + (c.me ? ' me' : ''); b.setAttribute('aria-label', c.spec.name);
      b.style.left = slots[i] + '%'; b.style.bottom = (c.me ? 3 : rnd(5, 13)) + '%'; b.style.zIndex = c.me ? 3 : 1;
      b.innerHTML = `<span class="in">${toySVG(c.spec, { shadow: 1 })}</span>`;
      b.addEventListener('click', () => {
        S.unlock(); pick([S.boing, S.giggle, S.pop])(); trick(b.firstElementChild);
        b.querySelector('.say')?.remove();
        const s = document.createElement('span'); s.className = 'say'; s.textContent = Math.random() < .35 ? `I'm ${c.spec.name}!` : pick(SAYS);
        b.appendChild(s); setTimeout(() => s.remove(), 1300);
      });
      box.appendChild(b); toys.push(b);
    });
  }
  function wander() {
    const b = pick(toys); if (!b) return;
    const from = parseFloat(b.style.left), to = clamp(from + rnd(-34, 34), 2, 80);
    const tv = b.querySelector('.toy'); if (tv) tv.style.transform = to < from ? 'scaleX(-1)' : '';
    b.classList.add('walk'); b.style.left = to + '%'; setTimeout(() => b.classList.remove('walk'), 1800);
  }
  function nav() {
    const a = state.adv, lvls = GAME_ORDER.filter(id => !GAMES[id].free);
    $('#hmNav').innerHTML =
      `<button class="tile big${a.intro || !state.heroMade ? '' : ' pulse'}" data-nav="adventure" style="--c:var(--sun)">${PAD_ICON.adv}<span>Adventure<span class="sub"><span class="moons">${[0, 1, 2, 3, 4].map(i => `<i class="${i < a.moons ? 'on' : ''}"></i>`).join('')}</span> Moon Pieces</span></span></button>` +
      `<button class="tile" data-nav="arcade" style="--c:var(--sky)">${PAD_ICON.games}<span>Games<span class="sub">${GAME_ORDER.length} to play</span></span></button>` +
      `<button class="tile${state.heroMade ? '' : ' pulse'}" data-nav="maker" style="--c:var(--coral)">${TILE_ICON.maker}<span>Make a Toy</span></button>` +
      `<button class="tile" data-nav="shelf" style="--c:var(--grape)">${TILE_ICON.shelf}<span>Toy Shelf<span class="sub">${state.friends.length} of ${FRIENDS.length}</span></span></button>`;
    $('#hmRank').textContent = rankOf().name;
  }
  return {
    init() {
      const sb = $('#soundBtn'), mb = $('#musicBtn');
      const paint = () => { sb.innerHTML = state.sound ? ICON.soundOn : ICON.soundOff; sb.setAttribute('aria-pressed', state.sound); mb.innerHTML = PAD_ICON.music; mb.style.opacity = state.music && state.sound ? 1 : .45; mb.setAttribute('aria-pressed', state.music); };
      paint();
      sb.addEventListener('click', () => { state.sound = !state.sound; save(); paint(); window.paintSnd?.(); if (state.sound) S.pop(); else stopSpeak(); });
      mb.addEventListener('click', () => { state.music = !state.music; save(); paint(); S.tap(); toast(state.music ? 'Music on' : 'Music off'); });
      $('#hmNav').addEventListener('click', e => {
        const b = e.target.closest('[data-nav]'); if (!b) return; S.unlock(); S.tap();
        if (b.dataset.nav === 'adventure') startAdventure(); else go(b.dataset.nav);
      });
    },
    enter() { backdrop(); build(); nav(); updateStars(); Music.play('home'); $('#soundBtn').innerHTML = state.sound ? ICON.soundOn : ICON.soundOff; clearInterval(timer); timer = setInterval(wander, 2300); },
    leave() { clearInterval(timer); },
    resize() { backdrop(); }
  };
})();

/* ================= CUT-SCENES ================= */
const SCENES = {
  intro: [
    { text: 'Every night, when the moon shines through the window, the toys wake up to play.', kind: 'room' },
    { text: 'But tonight... CRACK! The moon broke, and five shiny Moon Pieces tumbled down into the house.', kind: 'crack' },
    { text: 'Without moonlight, the toys will get sleepier and sleepier.', kind: 'sleepy' },
    { text: '{hero}, you are the bravest toy of all. Find the five Moon Pieces, and help your friends on the way!', kind: 'hero' }
  ],
  ending: [
    { text: 'Up, up, up flew the rocket, with all five Moon Pieces on board.', kind: 'fly' },
    { text: 'Click, click, click! The pieces fitted together, and the moon shone brighter than ever.', kind: 'whole' },
    { text: 'All the toys cheered for {hero}, the hero of the Moonlight Toybox. The end... until tomorrow night!', kind: 'cheer' }
  ]
};
const Scene = (() => {
  let stop = null, list = [], i = 0, V = null, onEnd = null, imgs = [], heroImg = null;
  function sky(g, w, h, t) { paintNight(g, w, h, t, false); }
  function toysRow(g, w, h, t, mood) {
    const n = Math.min(5, imgs.length), sz = Math.min(w / (n + 1.5), h * .26), base = Math.min(h * .78, ($('#csText').offsetTop || h) - 8);
    imgs.slice(0, n).forEach((im, k) => {
      if (!(im.complete && im.naturalWidth)) return;
      const x = w * (k + 1) / (n + 1), hop = mood === 'cheer' ? Math.abs(Math.sin(t * 5 + k)) * sz * .35 : mood === 'sleepy' ? 0 : Math.abs(Math.sin(t * 2.4 + k * 1.3)) * sz * .12;
      g.save(); g.translate(x, base - hop); if (mood === 'sleepy') g.rotate(.18 * (k % 2 ? 1 : -1));
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, hop + 2, sz * .36, sz * .07, 0, 0, 7); g.fill();
      g.drawImage(im, -sz / 2, -sz * 1.11, sz, sz * 1.11); g.restore();
      if (mood === 'sleepy') { g.fillStyle = '#cfc8ff'; g.font = `800 ${Math.round(sz * .28)}px "Baloo 2", sans-serif`; g.fillText('z', x + sz * .3, base - sz * (1 + .15 * Math.sin(t * 2 + k))); }
    });
  }
  function bigMoon(g, x, y, r, t, broken) {
    Paint.glow(g, x, y, r * 2.6, '#ffe9a8', broken ? .25 : .6 + .1 * Math.sin(t * 2)); Paint.ball(g, x, y, r, broken ? '#cdbf8e' : '#ffe9a8');
    g.fillStyle = 'rgba(180,150,60,.35)'; [[-.3, -.2, .16], [.25, .3, .12], [.35, -.35, .09]].forEach(([a, b, c]) => { g.beginPath(); g.arc(x + a * r, y + b * r, c * r, 0, 7); g.fill(); });
    if (broken) { g.strokeStyle = '#3b3470'; g.lineWidth = r * .06; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - r * .1, y - r); g.lineTo(x + r * .1, y - r * .5); g.lineTo(x - r * .2, y - r * .1); g.lineTo(x + r * .15, y + r * .3); g.lineTo(x - r * .05, y + r); g.stroke(); }
  }
  function paint(dt, t) {
    const g = V.g, w = V.w, h = V.h, k = list[i].kind;
    if (k === 'room' || k === 'sleepy') { paintRoom(g, w, h, t); if (k === 'sleepy') { g.fillStyle = 'rgba(10,8,40,.5)'; g.fillRect(0, 0, w, h); } toysRow(g, w, h, t, k === 'sleepy' ? 'sleepy' : ''); }
    else if (k === 'crack') { sky(g, w, h, t); bigMoon(g, w / 2, h * .3, Math.min(w, h) * .2, t, true); for (let n = 0; n < 5; n++) { const p = ((t * .25 + n * .2) % 1), x = w * (.15 + n * .175) + Math.sin(n * 3) * 20, y = h * (.3 + p * .6); drawMoonPiece(g, x, y, Math.min(w, h) * .045, t + n); g.strokeStyle = 'rgba(255,233,168,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x, y - 70); g.stroke(); } }
    else if (k === 'hero') { sky(g, w, h, t); const sz = Math.min(w * .5, h * .42); Paint.glow(g, w / 2, h * .42, sz, '#ffe9a8', .5); if (heroImg.complete && heroImg.naturalWidth) g.drawImage(heroImg, w / 2 - sz / 2, h * .42 - sz * .6 - Math.abs(Math.sin(t * 3)) * 12, sz, sz * 1.11); for (let n = 0; n < 5; n++) { const a = t * .8 + n * 1.257; drawMoonPiece(g, w / 2 + Math.cos(a) * sz * .85, h * .42 + Math.sin(a) * sz * .5, sz * .09, t + n); } }
    else if (k === 'fly') { sky(g, w, h, t); bigMoon(g, w * .78, h * .16, Math.min(w, h) * .11, t, true); const p = (t * .12) % 1, x = w * (.2 + p * .5), y = h * (.75 - p * .5), sz = Math.min(w, h) * .2; g.save(); g.translate(x, y); g.rotate(-.5); Paint.pole(g, -sz * .3, -sz * .8, sz * .6, sz * 1.2, '#ff9f43', sz * .3); g.fillStyle = '#ff6b6b'; g.beginPath(); g.moveTo(-sz * .3, -sz * .5); g.lineTo(0, -sz * 1.25); g.lineTo(sz * .3, -sz * .5); g.closePath(); g.fill(); Paint.ball(g, 0, -sz * .2, sz * .17, '#d0ebff'); g.fillStyle = '#ffd43b'; g.beginPath(); g.moveTo(-sz * .2, sz * .4); g.lineTo(0, sz * (.8 + .2 * Math.sin(t * 30))); g.lineTo(sz * .2, sz * .4); g.closePath(); g.fill(); g.restore(); for (let n = 0; n < 5; n++) drawMoonPiece(g, x - 30 - n * 26, y + 30 + n * 20 + Math.sin(t * 4 + n) * 6, sz * .12, t + n); }
    else if (k === 'whole') { sky(g, w, h, t); const r = Math.min(w, h) * .22; for (let n = 0; n < 12; n++) { const a = n * Math.PI / 6 + t * .3; g.strokeStyle = 'rgba(255,233,168,.3)'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * r * 1.2, h * .34 + Math.sin(a) * r * 1.2); g.lineTo(w / 2 + Math.cos(a) * r * 1.9, h * .34 + Math.sin(a) * r * 1.9); g.stroke(); } bigMoon(g, w / 2, h * .34, r, t, false); }
    else { paintRoom(g, w, h, t); toysRow(g, w, h, t, 'cheer'); const sz = Math.min(w * .3, h * .3); if (heroImg.complete && heroImg.naturalWidth) g.drawImage(heroImg, w / 2 - sz / 2, h * .34 - Math.abs(Math.sin(t * 4)) * 20, sz, sz * 1.11); }
  }
  function show() {
    const tx = list[i].text.replaceAll('{hero}', state.hero.name);
    $('#csText').textContent = tx; $('#csNext').textContent = i === list.length - 1 ? 'Go!' : 'Next'; speak(tx);
  }
  function end() { stop?.(); stop = null; stopSpeak(); const f = onEnd; onEnd = null; f?.(); }
  return {
    init() {
      const rb = $('#csRead');
      const pr = () => { rb.innerHTML = ICON.read; rb.classList.toggle('on', state.read); rb.style.color = state.read ? INK : '#fff8ea'; rb.setAttribute('aria-pressed', state.read); };
      pr();
      rb.addEventListener('click', () => { state.read = !state.read; state.readAsked = true; save(); pr(); if (state.read) { S.unlock(); toast(state.sound ? 'Read to me: on' : 'Turn the sound on to hear stories'); speak($('#csText').textContent); } else { stopSpeak(); toast('Read to me: off'); } });
      $('#csNext').addEventListener('click', () => { S.unlock(); S.tap(); if (i < list.length - 1) { i++; show(); } else end(); });
      $('#csSkip').addEventListener('click', () => { S.tap(); end(); });
      this.paintRead = pr;
    },
    play(id, cb) {
      list = SCENES[id] || []; if (!list.length) { cb?.(); return; }
      i = 0; onEnd = cb; go('scene');
      if (!state.readAsked) { state.read = true; state.readAsked = true; save(); this.paintRead?.(); }   // stories start with read-aloud on; the speaker button turns it off
      heroImg = toyImage(state.hero, 400); imgs = shuffle(myFriends()).slice(0, 5).map(f => toyImage(f, 260));
      V = fitCanvas($('#csCv')); stop?.(); stop = loopRAF(paint); show(); Music.play('garden');
    },
    leave() { stop?.(); stop = null; stopSpeak(); },
    resize() { if (stop) V = fitCanvas($('#csCv')); }
  };
})();
screens.scene = { init() { Scene.init(); }, leave() { Scene.leave(); }, resize() { Scene.resize(); } };

/* ================= ADVENTURE ================= */
const MOON_ICON = `<svg viewBox="0 0 100 100" width="110" height="110" class="t-big"><circle cx="50" cy="50" r="46" fill="#ffe9a8" opacity=".35"/><path d="M50 12l30 30-15 44-36-10-12-36z" fill="#ffe066" stroke="#b8860b" stroke-width="5" stroke-linejoin="round"/><path d="M50 12l-3 38 30-8M47 50l18 36M47 50l-30-10" fill="none" stroke="#fff8dc" stroke-width="3" opacity=".8"/></svg>`;
function startAdventure() {
  if (!state.heroMade) { toast('First, make your very own toy!'); window.afterMaker = startAdventure; go('maker'); return; }
  const a = state.adv, all = [0, 1, 2, 3, 4].every(i => a.done[i + ':moon']);
  if (!a.intro) Scene.play('intro', () => { a.intro = true; save(); go('adventure'); });
  else if (all && !a.ended) Scene.play('ending', screens.adventure.ending);
  else if (all) rewardCard({ title: 'The moon is mended!', sub: 'Shall we start a new adventure?', buttons: [{ label: 'New adventure', fn: screens.adventure.newAdventure }, { label: 'Look around', fn() { go('adventure'); } }] });
  else go('adventure');
}
screens.adventure = (() => {
  const SPEED = 330, GRAV = 2300, JUMP = 980, HW = 104;
  let cv, V, G, stop = null, ai = -1, A = null, cam = 0, hero, keys = { l: 0, r: 0 }, target = null, autoTalk = null;
  let npcs = [], items = [], sparks = [], parts = [], amb = [], heroImg = null, banner = 0, near = null, talking = false, sparkCount = 0, fade = 0, pendingArea = null;
  const key = id => ai + ':' + id, done = id => !!state.adv.done[key(id)];
  const questsLeft = () => A.quests.filter(q => !done(q.id)).length;
  const advLevel = id => clamp(levelOf(id), 1, ai + 2 + state.adv.round * 2);

  function load(n, fromRight) {
    ai = clamp(n, 0, AREAS.length - 1); A = AREAS[ai]; state.adv.at = ai; save();
    hero = { x: fromRight ? A.w - 320 : 200, y: 0, vy: 0, dir: fromRight ? -1 : 1, onG: true, walk: 0, squash: 0 };
    cam = 0; target = null; autoTalk = null; talking = false; near = null; banner = 3; parts = [];
    heroImg = toyImage(state.hero, 320);
    npcs = A.quests.map(q => ({ q, x: q.x, h: q.h || 0, img: toyImage(FRIENDS[q.npc], 260), spec: FRIENDS[q.npc] }));
    const fq = A.quests.find(q => q.spots);
    items = fq ? fq.spots.map(([x, h], k) => ({ x, h, k, got: !!state.adv.done[key('it' + k)] })) : [];
    sparks = []; for (let x = 420; x < A.w - 300; x += 290) sparks.push({ x: x + (x * 7) % 60, h: 70 + (x * 13) % 120, got: false });
    amb = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(1, 3.5), v: rnd(.01, .04), p: rnd(0, 6) }));
    $('#advTitle').textContent = A.name; hudDraw(); say(null); Music.play(A.music);
  }
  function hudDraw() {
    $('#advMoons').innerHTML = [0, 1, 2, 3, 4].map(i => `<i class="${state.adv.done[i + ':moon'] ? 'on' : ''}"></i>`).join('');
    $('#advQuest').innerHTML = A.quests.map(q => `<span class="${done(q.id) ? 'on' : ''}">${mini(FRIENDS[q.npc])}${done(q.id) ? `<b>${PAD_ICON.tick}</b>` : ''}</span>`).join('');
  }
  function say(o) {
    const box = $('#advSay');
    if (!o) { box.hidden = true; box.innerHTML = ''; talking = false; stopSpeak(); return; }
    talking = true; keys.l = keys.r = 0; target = null;
    box.innerHTML = `<div class="who">${toySVG(o.spec)}<span>${o.spec.name}</span></div><div class="tx"><p>${o.text}</p><div class="row">${o.buttons.map((b, i) => `<button class="btn ${i ? '' : 'go'}" data-s="${i}">${b.label}</button>`).join('')}</div></div>`;
    box.hidden = false; speak(o.text);
    box.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; S.tap(); const f = o.buttons[+b.dataset.s].fn; say(null); f?.(); };
  }
  function burst(x, y, c, n = 10) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: rnd(-200, 200), vy: rnd(100, 380), t: 0, c }); }
  function finishQuest(n) {
    const q = n.q; if (done(q.id)) return;
    state.adv.done[key(q.id)] = 1; save(); hudDraw(); S.win(); confetti(26); burst(n.x, n.h + 120, '#ffd43b', 18);
    const after = () => { if (questsLeft() === 0) areaDone(); };
    say({ spec: n.spec, text: q.thanks, buttons: [{ label: 'Hooray!', fn: after }] });
  }
  function areaDone() {
    if (state.adv.done[ai + ':moon']) return;
    state.adv.done[ai + ':moon'] = 1; state.adv.moons = [0, 1, 2, 3, 4].filter(i => state.adv.done[i + ':moon']).length; state.adv.area = Math.max(state.adv.area, Math.min(4, ai + 1)); save(); hudDraw();
    S.win(); confetti(60);
    const last = ai === AREAS.length - 1;
    rewardCard({ icon: MOON_ICON, title: 'A Moon Piece!', sub: last ? 'That is all five. Time to mend the moon!' : `You helped everyone in ${A.name}. The way ahead is open!`, stars: 3, friend: newFriend(),
      buttons: [{ label: last ? 'To the moon!' : 'Onward!', fn() { if (last) Scene.play('ending', ending); } }] });
  }
  function ending() {
    state.adv.ended = true; save(); go('home');
    rewardCard({ title: 'You saved the moon!', sub: `${state.hero.name} is the hero of the Moonlight Toybox.`, stars: 5, friend: newFriend(),
      buttons: [{ label: 'New adventure', fn: newAdventure }, { label: 'Home', fn() { screens.home.enter(); } }] });
  }
  function newAdventure() { state.adv.ended = false; state.adv.done = {}; state.adv.moons = 0; state.adv.at = 0; state.adv.area = 0; state.adv.round++; save(); ai = -1; go('adventure'); }
  /* If the child left before the Moon Piece was handed over, hand it over now. */
  function heal() { if (A && questsLeft() === 0 && !state.adv.done[ai + ':moon'] && $('#overlay').hidden && !talking) areaDone(); }
  function talk(n) {
    const q = n.q; S.giggle();
    if (done(q.id)) {
      const b = [{ label: 'Bye bye!' }];
      if (q.game && GAMES[q.game]) b.unshift({ label: 'Play again', fn() { playGame(q.game, { level: advLevel(q.game), from: 'adventure' }); } });
      say({ spec: n.spec, text: pick(['Thank you for helping me!', 'You are my hero!', 'That was such fun!']), buttons: b }); return;
    }
    if (q.last && questsLeft() > 1) { say({ spec: n.spec, text: `The rocket is nearly ready! First, help my ${questsLeft() - 1} friend${questsLeft() - 1 === 1 ? '' : 's'} in the garden.`, buttons: [{ label: 'OK!' }] }); return; }
    if (q.spots) {
      const got = items.filter(i => i.got).length;
      if (got >= items.length) { bonusStar(2); finishQuest(n); return; }
      state.adv.done[key(q.id + ':on')] = 1; save();
      say({ spec: n.spec, text: got ? `You have found ${got} of ${items.length}. Keep looking! Try jumping up high.` : q.ask, buttons: [{ label: got ? 'OK!' : 'I will look!' }] }); return;
    }
    if (!GAMES[q.game]) { finishQuest(n); return; }
    say({ spec: n.spec, text: q.ask, buttons: [{ label: 'Yes!', fn() { playGame(q.game, { level: advLevel(q.game), from: 'adventure', onDone(res) { if (res.win) finishQuest(n); } }); } }, { label: 'Not now' }] });
  }
  function gateInfo() {
    if (hero.x > A.w - 230 && ai < AREAS.length - 1) return { dir: 1, open: !!state.adv.done[ai + ':moon'] };
    if (hero.x < 130 && ai > 0) return { dir: -1, open: true };
    return null;
  }
  function act() {
    if (talking || !$('#overlay').hidden) return;
    if (near && near.npc) { talk(near.npc); return; }
    const gi = gateInfo();
    if (gi) { if (gi.open) { S.whoosh(); pendingArea = { n: ai + gi.dir, fromRight: gi.dir < 0 }; fade = .01; } else if (questsLeft() === 0) heal(); else { S.nope(); const m = `Help ${questsLeft()} more friend${questsLeft() === 1 ? '' : 's'} to open the way`; toast(m); speak(m); } }
  }
  function jump() { if (talking) return; if (hero.onG) { hero.vy = JUMP; hero.onG = false; S.boing(); } }
  /* Scale so that about 720 world units fit across a phone; the ground sits above the touch pad. */
  function metrics() { const port = V.h > V.w, s = Math.min(V.h / 600, V.w / (port ? 500 : 720)), pad = port ? 96 : 0; return { s, GY: V.h - (600 - GROUND) * s - pad }; }
  function groundAt(x, yPrev) {           // highest platform top under x that is not above yPrev
    let g = 0; for (const p of A.plats) if (x > p.x - 18 && x < p.x + p.w + 18 && p.h <= yPrev + 1 && p.h > g) g = p.h; return g;
  }

  function frame(dt, t) {
    const W = V.w, H = V.h, { s, GY } = metrics(), viewW = W / s;
    /* ---- update ---- */
    if (fade > 0) { fade += dt * 2.5; if (fade >= 1 && pendingArea) { load(pendingArea.n, pendingArea.fromRight); pendingArea = null; fade = -1; } }
    else if (fade < 0) { fade += dt * 2.5; if (fade > 0) fade = 0; }
    let mv = 0;
    if (!talking && $('#overlay').hidden && fade === 0) {
      mv = keys.r - keys.l;
      if (!mv && target != null) { if (Math.abs(target - hero.x) > 12) mv = Math.sign(target - hero.x); else { target = null; if (autoTalk) { const n = autoTalk; autoTalk = null; if (Math.abs(n.x - hero.x) < 130) talk(n); } } }
      if (keys.l || keys.r) { target = null; autoTalk = null; }
    }
    if (mv) { hero.dir = mv; hero.x = clamp(hero.x + mv * SPEED * dt, 60, A.w - 60); hero.walk += dt; }
    const yPrev = hero.y;
    if (!hero.onG) { hero.vy -= GRAV * dt; hero.y += hero.vy * dt; const gl = groundAt(hero.x, yPrev); if (hero.vy <= 0 && hero.y <= gl) { hero.y = gl; hero.vy = 0; hero.onG = true; hero.squash = 1; S.thud(); burst(hero.x, hero.y + 6, 'rgba(255,255,255,.6)', 5); } }
    else { const gl = groundAt(hero.x, hero.y); if (gl < hero.y - 1) { hero.onG = false; hero.vy = 0; } }
    hero.squash = Math.max(0, hero.squash - dt * 5);
    cam += (clamp(hero.x - viewW / 2 + hero.dir * 60, 0, Math.max(0, A.w - viewW)) - cam) * Math.min(1, dt * 5);
    banner = Math.max(0, banner - dt);
    for (const it of items) if (!it.got && Math.abs(it.x - hero.x) < 70 && Math.abs(it.h - (hero.y + 50)) < 85) {
      it.got = true; state.adv.done[key('it' + it.k)] = 1; save(); S.star(); S.bell(); burst(it.x, it.h, '#ffe9a8', 16);
      const got = items.filter(i => i.got).length; toast(`${got} of ${items.length} ${ITEM_NAME[A.item][1]} found!`);
    }
    for (const sp of sparks) if (!sp.got && Math.abs(sp.x - hero.x) < 55 && Math.abs(sp.h - (hero.y + 50)) < 75) { sp.got = true; S.star(); burst(sp.x, sp.h, '#ffd43b', 8); if (++sparkCount % 5 === 0) bonusStar(1); }
    near = null;
    if (!talking) {
      let best = 130; for (const n of npcs) { const d = Math.abs(n.x - hero.x); if (d < best && Math.abs(n.h - hero.y) < 170) { best = d; near = { npc: n }; } }
      if (!near && gateInfo()) near = { gate: 1 };
    }
    const pa = $('#padA'); const want = near && !talking;
    if (pa.hidden === !!want) { pa.hidden = !want; }
    if (want) { const ic = near.npc ? 'talk' : 'door'; if (pa.dataset.ic !== ic) { pa.dataset.ic = ic; pa.innerHTML = PAD_ICON[ic]; } }

    /* ---- paint ---- */
    const g = G, sx = (x, f = 1) => (x - cam * f) * s;
    const sk = g.createLinearGradient(0, 0, 0, GY); sk.addColorStop(0, A.sky[0]); sk.addColorStop(.6, A.sky[1]); sk.addColorStop(1, A.sky[2]); g.fillStyle = sk; g.fillRect(0, 0, W, H);
    if (!A.tiles && !A.stars) { g.fillStyle = A.dark ? 'rgba(169,227,75,.16)' : 'rgba(255,255,255,.1)'; const sp = 150 * s, off = (cam * .3 * s) % sp; for (let y = GY - 420 * s; y > -sp; y -= sp) for (let x = -off + ((Math.round(y / sp) % 2) ? sp / 2 : 0); x < W + sp; x += sp) { g.beginPath(); g.arc(x, y, 5 * s + 1, 0, 7); g.fill(); } }
    if (A.tiles) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3 * s; const ts = 110 * s, off = (cam * .3 * s) % ts; for (let x = -off; x < W; x += ts) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, GY); g.stroke(); } for (let y = GY % ts; y < GY; y += ts) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
    if (A.stars) { g.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { const x = ((i * 137.5 - cam * .08 * s) % W + W) % W, y = (i * 61.3) % (GY * .7); g.globalAlpha = .3 + .5 * Math.abs(Math.sin(t + i)); g.beginPath(); g.arc(x, y, 1 + (i % 3) * .7, 0, 7); g.fill(); } g.globalAlpha = 1; }
    for (const p of A.far) { const X = sx(p[1], .3); if (X > W + 60 || X + propW(p) * s < -420 * s) continue; drawProp(g, p, X, GY, s); }
    if (A.ground === 'enamel') { g.fillStyle = 'rgba(51,154,240,.75)'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, GY - 70 * s + Math.sin(x * .02 + t * 2 + cam * .01) * 8 * s); g.lineTo(W, H); g.closePath(); g.fill(); }
    for (const p of A.mid) { const X = sx(p[1]); if (X > W + 60 || X + propW(p) * s < -60) continue; drawProp(g, p, X, GY, s); }
    /* ground */
    const GC = { wood: ['#6a4a9a', '#33235a'], dark: ['#1d1848', '#07061a'], shelf: ['#b9824b', '#6e4826'], enamel: ['#ffffff', '#c3ccd8'], grass: ['#2f9e44', '#12482a'] }[A.ground];
    const gg = g.createLinearGradient(0, GY, 0, H); gg.addColorStop(0, GC[0]); gg.addColorStop(1, GC[1]); g.fillStyle = gg; g.fillRect(0, GY, W, H - GY);
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, GY, W, 5 * s);
    if (A.ground === 'wood' || A.ground === 'dark' || A.ground === 'shelf') { g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 2 * s; const off = (cam * s) % (240 * s); for (let x = -off; x < W + 100; x += 240 * s) { g.beginPath(); g.moveTo(x, GY); g.lineTo(x - 40 * s, H); g.stroke(); } }
    if (A.ground === 'wood') { rrect(g, sx(120), GY + 22 * s, (A.w - 240) * s, 62 * s, 30 * s); g.fillStyle = '#ff8787'; g.fill(); g.strokeStyle = '#ffe9a8'; g.lineWidth = 5 * s; g.setLineDash([3 * s, 26 * s]); g.lineCap = 'round'; g.lineDashOffset = cam * s; g.beginPath(); g.moveTo(0, GY + 53 * s); g.lineTo(W, GY + 53 * s); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
    if (A.ground === 'grass') { const off = (cam * s) % (30 * s); for (let x = -off - 30 * s, i = Math.floor(cam / 30); x < W + 30; x += 30 * s, i++) Paint.blade(g, x, GY + 4 * s, (26 + ((i * 37) % 22 + 22) % 22) * s, ((i % 3) - 1) * 8 * s, '#37b24d'); }
    /* gates */
    const gate = (x, open, dir) => { const X = sx(x); if (X < -200 || X > W + 200) return; Paint.pole(g, X - 70 * s, GY - 250 * s, 26 * s, 250 * s, '#ffd43b', 10 * s); Paint.pole(g, X + 44 * s, GY - 250 * s, 26 * s, 250 * s, '#ffd43b', 10 * s); Paint.box(g, X - 86 * s, GY - 280 * s, 172 * s, 40 * s, '#ff6b6b', { r: 14 * s }); if (open) { Paint.glow(g, X, GY - 120 * s, 120 * s, '#ffe9a8', .5 + .2 * Math.sin(t * 3)); g.fillStyle = '#fff8ea'; g.beginPath(); const a = dir * 26 * s; g.moveTo(X - a, GY - 150 * s); g.lineTo(X + a, GY - 120 * s); g.lineTo(X - a, GY - 90 * s); g.closePath(); g.fill(); } else { Paint.box(g, X - 30 * s, GY - 150 * s, 60 * s, 52 * s, '#868e96', { r: 8 * s }); g.strokeStyle = '#868e96'; g.lineWidth = 9 * s; g.beginPath(); g.arc(X, GY - 150 * s, 18 * s, Math.PI, 0); g.stroke(); } };
    if (ai < AREAS.length - 1) gate(A.w - 110, !!state.adv.done[ai + ':moon'], 1);
    if (ai > 0) gate(70, true, -1);
    const hx = sx(hero.x), hy = GY - (hero.y + 60) * s;
    if (A.dark) { const lit = items.filter(i => i.got).length, dg = g.createRadialGradient(hx, hy, 90 * s, hx, hy, (460 + lit * 110) * s); dg.addColorStop(0, 'rgba(4,3,18,0)'); dg.addColorStop(1, `rgba(4,3,18,${.72 - lit * .14})`); g.fillStyle = dg; g.fillRect(0, 0, W, H); Paint.glow(g, hx, hy, 230 * s, '#ffe9a8', .2); }
    /* sparkles and items */
    for (const sp of sparks) { if (sp.got) continue; const X = sx(sp.x); if (X < -30 || X > W + 30) continue; starPath(g, X, GY - (sp.h + Math.sin(t * 3 + sp.x) * 8) * s, 13 * s, t); g.fillStyle = '#ffd43b'; g.fill(); }
    for (const it of items) { if (it.got) continue; const X = sx(it.x); if (X < -60 || X > W + 60) continue; drawItem(g, A.item, X, GY - (it.h + Math.sin(t * 2.5 + it.k) * 8) * s, 24 * s, t); }
    /* friends */
    for (const n of npcs) {
      const X = sx(n.x); if (X < -120 || X > W + 120) continue;
      const close = Math.abs(n.x - hero.x) < 170 && !done(n.q.id), w = HW * s, h = w * 240 / 216, by = GY - n.h * s, bob = Math.abs(Math.sin(t * (close ? 7 : 2.2) + n.x)) * (close ? 18 : 7) * s;
      if (A.dark) Paint.glow(g, X, by - h * .5, 120 * s, '#d8f5a2', .3);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(X, by + 2 * s, w * .36, w * .07, 0, 0, 7); g.fill();
      if (n.img.complete && n.img.naturalWidth) { g.save(); g.translate(X, by - bob); if (hero.x < n.x) g.scale(-1, 1); g.drawImage(n.img, -w / 2, -h + 6 * s, w, h); g.restore(); }
      const my = by - h - 26 * s - Math.sin(t * 4) * 5 * s, dq = done(n.q.id);
      Paint.ball(g, X, my, 20 * s, dq ? '#38d9a9' : '#ffd43b');
      g.strokeStyle = dq ? '#fff' : INK; g.lineWidth = 5 * s; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
      if (dq) { g.moveTo(X - 9 * s, my); g.lineTo(X - 2 * s, my + 7 * s); g.lineTo(X + 10 * s, my - 7 * s); } else { g.moveTo(X, my - 10 * s); g.lineTo(X, my + 2 * s); g.moveTo(X, my + 10 * s); g.lineTo(X, my + 10.500 * s); }
      g.stroke();
    }
    /* hero */
    {
      const X = sx(hero.x), w = HW * s, h = w * 240 / 216, by = GY - hero.y * s, gl = groundAt(hero.x, hero.y) * s;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(X, GY - gl + 2 * s, w * .38 * (hero.onG ? 1 : .7), w * .08, 0, 0, 7); g.fill();
      const walking = mv && hero.onG, hop = walking ? Math.abs(Math.sin(hero.walk * 10)) * 12 * s : 0;
      let kx = 1, ky = 1; if (!hero.onG) { ky = 1.08; kx = .94; } if (hero.squash) { ky = 1 - .18 * hero.squash; kx = 1 + .14 * hero.squash; }
      g.save(); g.translate(X, by - hop); g.rotate(walking ? Math.sin(hero.walk * 10) * .07 * hero.dir : !hero.onG ? -.1 * hero.dir * Math.sign(hero.vy || 1) : 0); g.scale(kx * hero.dir, ky);
      if (heroImg.complete && heroImg.naturalWidth) g.drawImage(heroImg, -w / 2, -h + 6 * s, w, h); else { g.fillStyle = '#4dabf7'; g.beginPath(); g.arc(0, -w / 2, w / 2, 0, 7); g.fill(); }
      g.restore();
    }
    parts = parts.filter(p => (p.t += dt) < .7);
    for (const p of parts) { p.vy -= 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = 1 - p.t / .7; g.fillStyle = p.c; g.beginPath(); g.arc(sx(p.x), GY - p.y * s, 5 * s, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    for (const p of A.fg) { const X = sx(p[1], 1.45); if (X > W + 60 || X + propW(p) * s < -60) continue; drawProp(g, p, X, GY + 110 * s, s); }
    /* light and air */
    if (!A.dark) { const vg = g.createRadialGradient(W / 2, H * .5, H * .35, W / 2, H * .5, Math.max(W, H) * .8); vg.addColorStop(0, 'rgba(8,6,30,0)'); vg.addColorStop(1, A.ground === 'enamel' ? 'rgba(8,40,80,.3)' : 'rgba(8,6,30,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
    for (const a of amb) {
      a.p += dt;
      if (A.amb === 'bubbles') { a.y -= a.v * dt * 3; if (a.y < -.05) a.y = 1.05; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(a.x * W + Math.sin(a.p) * 10, a.y * H, a.r * 4 * s + 2, 0, 7); g.stroke(); }
      else if (A.amb === 'fireflies') { const x = (a.x * W + Math.sin(a.p * .7) * 40) % W, y = a.y * GY + Math.cos(a.p) * 20; Paint.glow(g, x, y, 14 * s + 4, '#e9fac8', .35 + .35 * Math.sin(a.p * 3)); }
      else { a.y += a.v * dt * .6; a.x += Math.sin(a.p) * .0004; if (a.y > 1) a.y = 0; g.fillStyle = A.amb === 'motes' ? 'rgba(200,220,160,.35)' : 'rgba(255,233,168,.4)'; g.beginPath(); g.arc(a.x * W, a.y * H, a.r, 0, 7); g.fill(); }
    }
    { const nx = npcs.filter(n => !done(n.q.id) && !(n.q.last && questsLeft() > 1)).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0] || (questsLeft() === 0 && ai < AREAS.length - 1 ? { x: A.w - 110, gate: 1 } : null);
      if (nx && !talking) { const X = sx(nx.x); if (X < -20 || X > W + 20) { const right = X > W, ax = right ? W - 44 * Math.max(.7, s) : 44 * Math.max(.7, s), ay = GY - 190 * s, r = 30 * Math.max(.7, s), bobx = Math.sin(t * 5) * 6 * (right ? 1 : -1);
        Paint.ball(g, ax + bobx, ay, r, nx.gate ? '#38d9a9' : '#ffd43b'); g.fillStyle = INK; g.beginPath(); const d = right ? 1 : -1; g.moveTo(ax + bobx + d * r * .5, ay); g.lineTo(ax + bobx - d * r * .3, ay - r * .45); g.lineTo(ax + bobx - d * r * .3, ay + r * .45); g.closePath(); g.fill(); } } }
    if (banner > 0) { g.globalAlpha = Math.min(1, banner); g.textAlign = 'center'; g.font = `800 ${Math.round(clamp(W * .08, 26, 54))}px "Baloo 2", sans-serif`; g.lineWidth = 8; g.strokeStyle = INK; g.lineJoin = 'round'; const by = W > H ? H * .44 : H * .3; g.strokeText(A.name, W / 2, by); g.fillStyle = '#ffe9a8'; g.fillText(A.name, W / 2, by); g.globalAlpha = 1; }
    if (fade) { g.fillStyle = `rgba(8,6,30,${clamp(Math.abs(fade), 0, 1)})`; g.fillRect(0, 0, W, H); }
  }
  function hold(btn, k) {
    const dn = e => { e.preventDefault(); S.unlock(); keys[k] = 1; btn.classList.add('dn'); try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } };
    const up = () => { keys[k] = 0; btn.classList.remove('dn'); };
    btn.addEventListener('pointerdown', dn); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => btn.addEventListener(ev, up));
  }
  return {
    init() {
      cv = $('#advCv');
      $('#padL').innerHTML = PAD_ICON.l; $('#padR').innerHTML = PAD_ICON.r; $('#padJ').innerHTML = PAD_ICON.j;
      hold($('#padL'), 'l'); hold($('#padR'), 'r');
      window.addEventListener('blur', () => { keys.l = keys.r = 0; });
      $('#padJ').addEventListener('pointerdown', e => { e.preventDefault(); S.unlock(); jump(); });
      $('#padA').addEventListener('click', () => { S.unlock(); act(); });
      cv.addEventListener('pointerdown', e => {
        if (talking || !V) return; S.unlock();
        const r = cv.getBoundingClientRect(), { s, GY } = metrics(), wx = (e.clientX - r.left) / s + cam, wy = (GY - (e.clientY - r.top)) / s;
        const n = npcs.find(n => Math.abs(n.x - wx) < 80 && wy > n.h - 20 && wy < n.h + 190);
        if (n) { target = n.x - Math.sign(n.x - hero.x || 1) * 80; autoTalk = n; if (Math.abs(n.x - hero.x) < 130) { target = null; autoTalk = null; talk(n); } return; }
        target = clamp(wx, 60, A.w - 60); autoTalk = null;
        if (wy > hero.y + 150 && Math.abs(wx - hero.x) < 260) jump();
      });
    },
    enter() {
      updateStars(); V = fitCanvas(cv); G = V.g;
      if (ai < 0 || !A || state.adv.at !== ai) load(state.adv.at || 0); else { hudDraw(); Music.play(A.music); heroImg = toyImage(state.hero, 320); }
      keys.l = keys.r = 0; stop?.(); stop = loopRAF(frame); heal();
    },
    ending, newAdventure,
    leave() { stop?.(); stop = null; keys.l = keys.r = 0; say(null); $('#padA').hidden = true; },
    warp(x, y = 0) { if (hero) { hero.x = x; hero.y = y; hero.vy = 0; hero.onG = false; } },   // used by automated tests
    resize() { if (stop) { V = fitCanvas(cv); G = V.g; } },
    key(e) {
      if (e.repeat) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = 1; else if (e.key === 'ArrowRight' || e.key === 'd') keys.r = 1;
      else if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') { e.preventDefault(); jump(); }
      else if (e.key === 'Enter' || e.key === 'e') { e.preventDefault(); if (talking) $('#advSay [data-s="0"]')?.click(); else act(); }
    },
    keyup(e) { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = 0; else if (e.key === 'ArrowRight' || e.key === 'd') keys.r = 0; }
  };
})();
