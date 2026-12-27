/* Moon Hop: hold to rise, let go to sink. Fly the cardboard rocket past sleepy clouds and kites to the moon. */
registerGame({
  id: 'rocket', name: 'Moon Hop', color: '#9775fa', maxLevel: 10,
  icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M9 39c1-6 4-9 8-11l5 5c-2 4-5 7-11 8z" fill="#ffd43b"/><path d="M15 26c3-11 11-19 25-20 0 14-9 22-20 25z" fill="#fff8ea"/><circle cx="29" cy="17" r="4" fill="#a5d8ff"/><path d="M15 26l-7-1 6-7M21 32l1 7 7-6" fill="#ffa8a8"/></svg>`,
  hint: 'Hold to fly up!',
  start(ctx) {
    const L = ctx.level;
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
    ctx.root.appendChild(cv);
    let V = fitCanvas(cv), g = V.g;
    const heroIm = toyImage(ctx.hero, 200);
    const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    /* ---------- the course: built once, in seconds along the flight and 0..1 up-down ---------- */
    const dur = 30 + L * 3, G = Math.max(1.9, 3.4 - L * .15), gh = (.62 - L * .02) / 2, RN = .105;
    const obs = [], stars = [];
    let pc = .5, pt = 1.2;
    for (let k = 1; k <= 3; k++) stars.push({ tx: 1 + k * .7, ny: .5 });
    pt = 3.1;
    for (let tx = 4.2, c = .5; tx < dur - 2.6; tx += G) {
      c = clamp(c + rnd(-.34, .34), .22, .78);
      let sides = L >= 4 && Math.random() < (L - 3) * .17 ? [-1, 1] : [pick([-1, 1])];
      if (sides.length === 1 && (c + sides[0] * (gh + RN) < .04 || c + sides[0] * (gh + RN) > .96)) sides = [-sides[0]];
      for (const sd of sides) {
        const n = L >= 7 && Math.random() < .5 ? 2 : 1;
        for (let j = 0; j < n; j++) {
          const kite = L >= 2 && Math.random() < .3, amp = kite && L >= 4 ? Math.min(.09, .022 * (L - 3)) : 0;
          const ny = c + sd * (gh + RN + amp + j * RN * 2.1);
          if (ny < -.06 || ny > 1.06) continue;
          obs.push({ tx: tx + (j ? rnd(-.2, .2) : 0), ny, kind: kite ? 'kite' : 'cloud', amp, ph: rnd(0, 7), sp: rnd(1.1, 1.8), wake: 0, col: irnd(0, 3) });
        }
      }
      for (let k = 1; k <= 3; k++) { const f = k / 3, q = f * f * (3 - 2 * f); stars.push({ tx: pt + (tx - pt) * f, ny: pc + (c - pc) * q }); }
      pc = c; pt = tx;
    }
    for (let k = 1; k <= 3; k++) stars.push({ tx: pt + (dur - .4 - pt) * k / 3, ny: pc + (.5 - pc) * k / 3 });
    const total = stars.length;

    let lay = null, T = 0, ny = .5, vy = 0, hold = false, pid = null, keyHeld = false;
    let hearts = 3, got = 0, inv = 0, phase = 'fly', pT = 0, over = false, shake = 0, squash = 0, putt = 0, combo = 0, comboT = 0;
    let parts = [], shoot = null;
    const st = { obs, stars, dur, get T() { return T; }, get ny() { return ny; }, get vy() { return vy; }, get hearts() { return hearts; }, get phase() { return phase; } };
    function layout() {
      const w = V.w, h = V.h, top = 58, bot = h - 26, ph = bot - top;
      lay = { w, h, top, bot, ph, rx: w * .26, sp: (120 + 8 * L) * clamp(w / 520, .8, 1.45), rr: Math.min(clamp(ph * .075, 20, 36), w * .085), R: Math.min(clamp(RN * ph, 26, 70), w * .13), Rm: Math.min(ph * .3, w * .24, 150) };
    }
    const yOf = n => lay.top + n * lay.ph;
    const obY = (o, t) => yOf(o.ny + (o.amp ? Math.sin(t * o.sp + o.ph) * o.amp : 0));
    const xOf = tx => lay.rx + (tx - T) * lay.sp;
    function burst(x, y, n, cols, sp = 130) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.3, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.4, .8), t: 0, r: rnd(2, 5), c: pick(cols), star: Math.random() < .5 }); } }
    const press = () => { S.unlock(); hold = true; };
    const onDown = e => { e.preventDefault(); if (pid !== null) return; pid = e.pointerId; press(); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } };
    const onUp = e => { if (e.pointerId !== pid) return; pid = null; hold = keyHeld; };
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);

    /* ---------- art ---------- */
    function drawSky(t) {
      const { w, h, ph } = lay, sc = T * lay.sp;
      let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c0929'); gr.addColorStop(.55, '#272064'); gr.addColorStop(.88, '#4b3c9e'); gr.addColorStop(1, '#7a55b0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const depth = .03 + hash(i) * .1, x = ((hash(i + 100) * (w + 60) - sc * depth) % (w + 60) + w + 60) % (w + 60) - 30, y = hash(i + 200) * h * .86, r = .8 + hash(i + 300) * 1.6;
        g.globalAlpha = .35 + .6 * Math.abs(Math.sin(t * (.6 + hash(i + 400)) + i)); g.fillStyle = i % 9 === 0 ? '#ffe9a8' : '#fff';
        if (i % 13 === 0) { starPath(g, x, y, r * 2.6, t * .3 + i); g.fill(); } else { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      }
      g.globalAlpha = 1;
      if (shoot) { const a = 1 - shoot.t / .9; gr = g.createLinearGradient(shoot.x, shoot.y, shoot.x + 90, shoot.y - 40); gr.addColorStop(0, `rgba(255,255,255,${.9 * a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = gr; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(shoot.x, shoot.y); g.lineTo(shoot.x + 90, shoot.y - 40); g.stroke(); }
      /* far cloud bank */
      const bankH = clamp(ph * .16, 34, 90);
      g.fillStyle = 'rgba(92,74,176,.55)'; g.beginPath(); g.moveTo(0, h);
      for (let i = Math.floor(sc * .15 / 70) - 1; i * 70 - sc * .15 < w + 70; i++) { const x = i * 70 - sc * .15; g.lineTo(x - 35, h); g.arc(x, h - bankH * (.25 + hash(i + 7) * .3), 38 + hash(i + 9) * 22, Math.PI, 0); }
      g.lineTo(w, h); g.closePath(); g.fill();
      /* toy-block skyline with little lit windows */
      const bw = clamp(ph * .09, 26, 46), off = sc * .32;
      for (let i = Math.floor(off / bw) - 1; i * bw - off < w + bw; i++) {
        const x = i * bw - off, hh = bw * (.4 + hash(i * 3 + 1) * 1.7), kind = Math.floor(hash(i * 3 + 2) * 4), y = h - hh;
        g.fillStyle = '#1d1750'; g.fillRect(x, y, bw + 1, hh);
        if (kind === 0) { g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + bw / 2, y - bw * .55); g.lineTo(x + bw, y + 1); g.fill(); }
        else if (kind === 1) { g.beginPath(); g.arc(x + bw / 2, y + 1, bw / 2, Math.PI, 0); g.fill(); }
        if (hash(i * 3) > .45 && hh > bw * .9) { g.fillStyle = 'rgba(255,224,102,.75)'; rrect(g, x + bw * .32, y + bw * .3, bw * .36, bw * .36, 3); g.fill(); }
      }
      gr = g.createLinearGradient(0, h - bankH, 0, h); gr.addColorStop(0, 'rgba(122,85,176,0)'); gr.addColorStop(1, 'rgba(255,170,200,.18)'); g.fillStyle = gr; g.fillRect(0, h - bankH, w, bankH);
    }
    function drawCloud(o, x, y, R, t) {
      g.save(); g.translate(x, y + Math.sin(t * 1.2 + o.ph) * 3);
      const k = o.wake > 0 ? 1 + Math.sin(o.wake * 12) * .06 * o.wake : 1 + Math.sin(t * 1.5 + o.ph) * .025; g.scale(k, 2 - k);
      const lumps = [[-.75, .18, .5], [.75, .2, .48], [-.3, -.22, .58], [.32, -.14, .5], [0, .25, .6]];
      g.fillStyle = 'rgba(11,9,38,.25)'; for (const [a, b, r] of lumps) { g.beginPath(); g.arc(a * R, b * R + 6, r * R + 3, 0, 7); g.fill(); }
      g.fillStyle = '#5d4fb8'; for (const [a, b, r] of lumps) { g.beginPath(); g.arc(a * R, b * R, r * R + 3, 0, 7); g.fill(); }
      const gr = g.createLinearGradient(0, -R * .8, 0, R * .9); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.6, '#d9d2ff'); gr.addColorStop(1, '#a99be8'); g.fillStyle = gr;
      g.beginPath(); for (const [a, b, r] of lumps) { g.moveTo(a * R + r * R, b * R); g.arc(a * R, b * R, r * R, 0, 7); } g.fill();
      g.strokeStyle = INK; g.lineWidth = Math.max(2, R * .06); g.lineCap = 'round'; g.fillStyle = INK;
      if (o.wake > 0) { for (const sx of [-.24, .24]) { g.beginPath(); g.arc(sx * R, 0, R * .09, 0, 7); g.fill(); } g.beginPath(); g.arc(0, R * .25, R * .08, 0, 7); g.stroke(); }
      else { for (const sx of [-.24, .24]) { g.beginPath(); g.arc(sx * R, -R * .02, R * .11, .25, 2.9); g.stroke(); } g.beginPath(); g.arc(0, R * .2, R * .07, .2, 2.94); g.stroke(); }
      g.fillStyle = 'rgba(255,143,163,.5)'; for (const sx of [-.46, .46]) { g.beginPath(); g.arc(sx * R, R * .14, R * .09, 0, 7); g.fill(); }
      if (o.wake <= 0) { g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 2; i++) { const f = ((t * .5 + o.ph + i * .5) % 1); g.globalAlpha = 1 - f; g.font = `800 ${Math.round(R * (.26 + i * .1))}px "Baloo 2", sans-serif`; g.fillText('z', R * (.5 + f * .4), -R * (.6 + f * .7)); } g.globalAlpha = 1; }
      g.restore();
    }
    function drawKite(o, x, y, R, t) {
      const c1 = ['#ff6b6b', '#38d9a9', '#ffd43b', '#f783ac'][o.col], c2 = ['#ffd43b', '#4dabf7', '#ff9f43', '#9775fa'][o.col], kw = R * .68, kh = R * .92;
      g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.4 + o.ph) * .12 + (o.wake > 0 ? Math.sin(o.wake * 20) * .3 * o.wake : 0) - .12);
      g.strokeStyle = 'rgba(255,248,234,.7)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, kh);
      for (let i = 1; i <= 8; i++) g.lineTo(Math.sin(t * 3 + i * .9 + o.ph) * R * .16 - i * R * .05, kh + i * R * .16); g.stroke();
      for (let i = 2; i <= 6; i += 2) { const bx = Math.sin(t * 3 + i * .9 + o.ph) * R * .16 - i * R * .05, by = kh + i * R * .16; g.fillStyle = i % 4 ? c2 : c1; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - R * .16, by - R * .1); g.lineTo(bx - R * .16, by + R * .1); g.closePath(); g.moveTo(bx, by); g.lineTo(bx + R * .16, by - R * .1); g.lineTo(bx + R * .16, by + R * .1); g.closePath(); g.fill(); }
      const quad = (ax, ay, bx, by, c) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(ax, ay); g.lineTo(bx, by); g.closePath(); g.fillStyle = c; g.fill(); };
      quad(0, -kh, kw, -kh * .2, c1); quad(kw, -kh * .2, 0, kh, c2); quad(0, kh, -kw, -kh * .2, c1); quad(-kw, -kh * .2, 0, -kh, c2);
      g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(0, -kh); g.lineTo(-kw, -kh * .2); g.lineTo(0, -kh * .2); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = Math.max(2.5, R * .07); g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -kh); g.lineTo(kw, -kh * .2); g.lineTo(0, kh); g.lineTo(-kw, -kh * .2); g.closePath(); g.stroke();
      g.lineWidth = 2; g.beginPath(); g.moveTo(0, -kh); g.lineTo(0, kh); g.moveTo(-kw, -kh * .2); g.lineTo(kw, -kh * .2); g.stroke();
      g.fillStyle = INK; for (const sx of [-.28, .28]) { g.beginPath(); g.arc(sx * kw * 1.1, -kh * .42, R * .06, 0, 7); g.fill(); }
      g.beginPath(); g.arc(0, -kh * .32, R * .12, .3, 2.84); g.stroke();
      g.restore();
    }
    function drawRocket(x, y, u, rot, thrust, t) {
      g.save(); g.translate(x, y); g.rotate(rot); const q = 1 + squash * .18; g.scale(q, 1 / q);
      g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(2.5, u * .11);
      /* flame: flickering tissue paper */
      const fl = (thrust ? 1.5 : .6) * u * (1 + Math.sin(t * 40) * .12);
      g.fillStyle = '#ff922b'; g.beginPath(); g.moveTo(-u * 1.5, -u * .42); g.quadraticCurveTo(-u * 1.5 - fl * 1.1, 0, -u * 1.5 - fl * (1.2 + Math.sin(t * 31) * .15), Math.sin(t * 23) * u * .12); g.quadraticCurveTo(-u * 1.5 - fl * 1.1, 0, -u * 1.5, u * .42); g.closePath(); g.fill();
      g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(-u * 1.5, -u * .24); g.quadraticCurveTo(-u * 1.5 - fl * .6, 0, -u * 1.5 - fl * .7, 0); g.quadraticCurveTo(-u * 1.5 - fl * .6, 0, -u * 1.5, u * .24); g.closePath(); g.fill();
      /* fins */
      g.fillStyle = '#20c997'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-u * .7, sd * u * .6); g.lineTo(-u * 1.75, sd * u * 1.25); g.lineTo(-u * 1.45, sd * u * .5); g.closePath(); g.fill(); g.stroke(); }
      /* the rider pokes out of the top */
      if (heroIm.complete && heroIm.naturalWidth) { const hh = u * 2.5, ww = hh * .9; g.save(); g.translate(-u * .15, u * .32); g.rotate(Math.sin(t * 5) * .04); g.drawImage(heroIm, -ww / 2, -hh * .86, ww, hh); g.restore(); }
      /* cardboard tube */
      const gr = g.createLinearGradient(0, -u * .72, 0, u * .72); gr.addColorStop(0, '#e8b77c'); gr.addColorStop(.55, '#d39a5c'); gr.addColorStop(1, '#a8703b');
      g.beginPath(); g.moveTo(-u * 1.5, -u * .18); g.quadraticCurveTo(-u * 1.5, -u * .3, -u * 1.3, -u * .3); g.lineTo(u * 1.0, -u * .3); g.lineTo(u * 1.0, u * .72); g.lineTo(-u * 1.3, u * .72); g.quadraticCurveTo(-u * 1.5, u * .72, -u * 1.5, u * .55); g.closePath(); g.fillStyle = gr; g.fill(); g.stroke();
      g.save(); g.clip(); g.strokeStyle = 'rgba(120,70,30,.28)'; g.lineWidth = 1.5; for (let i = -1; i < 4; i++) { g.beginPath(); g.moveTo(-u * 1.6, -u * .16 + i * u * .22); g.lineTo(u, -u * .16 + i * u * .22); g.stroke(); }
      g.fillStyle = 'rgba(255,248,234,.8)'; g.fillRect(-u * .95, -u * .4, u * .3, u * 1.3); g.restore();
      starPath(g, u * .25, u * .22, u * .3, -.2); g.fillStyle = '#ffd43b'; g.fill(); g.lineWidth = Math.max(1.5, u * .07); g.stroke(); g.lineWidth = Math.max(2.5, u * .11);
      /* paper nose cone */
      g.beginPath(); g.moveTo(u * 1.0, -u * .42); g.quadraticCurveTo(u * 1.75, -u * .2, u * 2.05, u * .2); g.quadraticCurveTo(u * 1.7, u * .7, u * 1.0, u * .82); g.closePath(); g.fillStyle = '#ff6b6b'; g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(u * 1.4, -u * .1, u * .3, u * .09, .35, 0, 7); g.fill();
      g.restore();
    }
    function drawMoon(x, y, R, t) {
      let gr = g.createRadialGradient(x, y, R * .6, x, y, R * 2.1); gr.addColorStop(0, 'rgba(255,233,168,.45)'); gr.addColorStop(1, 'rgba(255,233,168,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R * 2.1, 0, 7); g.fill();
      gr = g.createRadialGradient(x - R * .35, y - R * .4, R * .1, x, y, R); gr.addColorStop(0, '#fff7d6'); gr.addColorStop(.7, '#ffe08a'); gr.addColorStop(1, '#f2b84b'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
      g.strokeStyle = '#c98a1e'; g.lineWidth = 4; g.stroke();
      g.fillStyle = 'rgba(214,150,40,.35)'; for (const [a, b, r] of [[-.45, .3, .2], [.4, .45, .14], [.5, -.25, .12], [-.1, .65, .1], [-.6, -.3, .09]]) { g.beginPath(); g.ellipse(x + a * R, y + b * R, r * R, r * R * .8, 0, 0, 7); g.fill(); }
      g.strokeStyle = INK; g.lineWidth = Math.max(2.5, R * .04); g.lineCap = 'round'; for (const sx of [-.22, .22]) { g.beginPath(); g.arc(x + sx * R, y + R * .02, R * .1, 3.4, 6.0); g.stroke(); }
      g.beginPath(); g.arc(x, y + R * .14, R * .16, .3, 2.84); g.stroke();
      g.fillStyle = 'rgba(255,143,163,.5)'; for (const sx of [-.42, .42]) { g.beginPath(); g.arc(x + sx * R, y + R * .2, R * .09, 0, 7); g.fill(); }
    }
    function draw(t) {
      const { w, h, rr, R } = lay;
      g.save(); if (shake > 0) g.translate(Math.sin(t * 70) * shake * 5, Math.cos(t * 55) * shake * 4);
      drawSky(t);
      const e = phase === 'land' ? Math.min(1, pT / 2.2) : 0, q = e * e * (3 - 2 * e);
      const mx = lay.w + lay.Rm * 1.2 + (lay.w * .7 - lay.w - lay.Rm * 1.2) * q, my = lay.top + lay.ph * .56;
      if (phase === 'land') drawMoon(mx, my, lay.Rm, t);
      for (const s of stars) {
        if (s.got) continue; const x = xOf(s.tx); if (x < -30 || x > w + 30) continue;
        const y = yOf(s.ny) + Math.sin(t * 3 + s.tx * 2) * 3, r = rr * .5;
        const gr = g.createRadialGradient(x, y, 1, x, y, r * 2.4); gr.addColorStop(0, 'rgba(255,224,102,.55)'); gr.addColorStop(1, 'rgba(255,224,102,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill();
        starPath(g, x, y, r * (1 + Math.sin(t * 5 + s.tx) * .08), Math.sin(t * 2 + s.tx) * .25); g.fillStyle = '#ffd43b'; g.fill(); g.strokeStyle = '#c99700'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - r * .2, y - r * .2, r * .14, 0, 7); g.fill();
      }
      for (const o of obs) { const x = xOf(o.tx); if (x < -R * 2.4 || x > w + R * 2.4) continue; (o.kind === 'kite' ? drawKite : drawCloud)(o, x, obY(o, t), R, t); }
      for (const p of parts) { const a = Math.max(0, 1 - p.t / p.life); g.globalAlpha = a * (p.a || 1); g.fillStyle = p.c; if (p.star) { starPath(g, p.x, p.y, p.r * 1.7, p.t * 5); g.fill(); } else { g.beginPath(); g.arc(p.x, p.y, p.r * (p.grow ? 1 + p.t * 2 : 1), 0, 7); g.fill(); } }
      g.globalAlpha = 1;
      /* rocket */
      let x = lay.rx, y = yOf(ny), rot = clamp(vy * .9, -.38, .38);
      if (phase === 'land') { const tx = mx - lay.Rm * .15, ty = my - lay.Rm - rr * .55; x += (tx - x) * q; y += (ty - y) * q; rot = rot * (1 - q) - q * .5 * Math.sin(Math.min(1, e * 1.4) * Math.PI); }
      if (phase === 'fall') { rot = Math.sin(t * 2.5) * .25; g.strokeStyle = 'rgba(255,248,234,.8)'; g.lineWidth = 2; const cy = y - rr * 3.4; g.beginPath(); g.moveTo(x - rr * 1.5, cy); g.lineTo(x - rr * .6, y - rr * .4); g.moveTo(x + rr * 1.5, cy); g.lineTo(x + rr * .6, y - rr * .4); g.stroke(); g.fillStyle = '#ff6b6b'; g.beginPath(); g.arc(x, cy, rr * 1.5, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff8ea'; g.beginPath(); g.moveTo(x, cy - rr * 1.5); g.arc(x, cy, rr * 1.5, -Math.PI / 2 - .5, -Math.PI / 2 + .5); g.lineTo(x, cy); g.closePath(); g.fill(); }
      if (!(inv > 0 && Math.floor(t * 12) % 2 === 0 && phase === 'fly')) drawRocket(x, y, rr, rot, hold && phase === 'fly' || phase === 'land' && e < .8, t);
      st.sx = x; st.sy = y;
      /* how far to the moon */
      const bh = clamp(Math.round(h * .024), 12, 18), pw = Math.min(w * .62, 520), px = (w - pw) / 2 - bh * .6, py = h - bh / 2 - 17, f = clamp(T / dur, 0, 1), rx = px + pw * f, mr = bh * 1.2, ms = bh * 1.45;
      rrect(g, px - 5, py - bh / 2 - 4, pw + 10 + mr, bh + 8, bh / 2 + 4); g.fillStyle = 'rgba(11,9,38,.74)'; g.fill(); g.strokeStyle = 'rgba(255,248,234,.4)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.28)'; for (let k = 1; k < 10; k++) { g.beginPath(); g.arc(px + pw * k / 10, py, 2, 0, 7); g.fill(); }
      const pg = g.createLinearGradient(px, 0, px + pw, 0); pg.addColorStop(0, '#ff922b'); pg.addColorStop(1, '#ffd43b');
      rrect(g, px, py - bh / 2, Math.max(bh, pw * f), bh, bh / 2); g.fillStyle = pg; g.fill();
      g.fillStyle = 'rgba(255,255,255,.4)'; rrect(g, px + 3, py - bh / 2 + 2, Math.max(4, pw * f - 6), bh * .28, bh * .14); g.fill();
      /* the moon at the end */
      const mgl = g.createRadialGradient(px + pw + mr * .5, py, mr * .5, px + pw + mr * .5, py, mr * 2); mgl.addColorStop(0, 'rgba(255,233,168,.5)'); mgl.addColorStop(1, 'rgba(255,233,168,0)'); g.fillStyle = mgl; g.beginPath(); g.arc(px + pw + mr * .5, py, mr * 2, 0, 7); g.fill();
      g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(px + pw + mr * .5, py, mr, 0, 7); g.fill(); g.strokeStyle = '#c98a1e'; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = 'rgba(201,138,30,.45)'; g.beginPath(); g.arc(px + pw + mr * .2, py - mr * .3, mr * .24, 0, 7); g.arc(px + pw + mr * .9, py + mr * .25, mr * .3, 0, 7); g.fill();
      /* a little rocket shows how far we have flown */
      g.save(); g.translate(rx, py + Math.sin(t * 6) * 1.5); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5;
      g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(-ms * .6, -ms * .22); g.lineTo(-ms * (1.05 + Math.sin(t * 30) * .08), 0); g.lineTo(-ms * .6, ms * .22); g.closePath(); g.fill();
      g.fillStyle = '#20c997'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-ms * .2, sd * ms * .3); g.lineTo(-ms * .78, sd * ms * .68); g.lineTo(-ms * .6, sd * ms * .2); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = '#ff6b6b'; g.beginPath(); g.moveTo(ms * .85, 0); g.quadraticCurveTo(ms * .3, -ms * .52, -ms * .62, -ms * .38); g.lineTo(-ms * .62, ms * .38); g.quadraticCurveTo(ms * .3, ms * .52, ms * .85, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#cfeaff'; g.beginPath(); g.arc(ms * .08, 0, ms * .17, 0, 7); g.fill(); g.lineWidth = 2; g.stroke();
      g.restore();
      g.restore();
    }

    layout();
    ctx.hud.hearts(hearts, 3); ctx.hud.set('Stars', '0');
    const stopLoop = loopRAF((dt, t) => {
      pT += dt;
      if (over) { if (pT > (phase === 'land' ? 3.1 : 1.5)) { stopLoop(); ctx.done(phase === 'land' ? { win: true, score: got, stars: hearts === 3 && got >= total * .6 ? 3 : 2, msg: `${got} of ${total} stars` } : { win: false, score: got }); return; } }
      if (phase === 'fly') {
        T += dt;
        vy += (hold ? -1.5 : .85) * dt; vy = clamp(vy, -.5, .38); ny += vy * dt;
        if (ny < .03) { ny = .03; vy = Math.max(0, vy); } if (ny > .97) { ny = .97; vy = Math.min(0, vy); }
        inv = Math.max(0, inv - dt);
        const x = lay.rx, y = yOf(ny), rc = lay.rr * .7;
        if (hold && (putt -= dt) <= 0) { putt = .16; S.tone(120 + Math.random() * 30, .09, 'triangle', .035); }
        if (Math.random() < (hold ? .9 : .3)) parts.push({ x: x - lay.rr * 2 + rnd(-3, 3), y: y + rnd(-4, 4), vx: -lay.sp * .5, vy: rnd(-14, 14), life: rnd(.4, .7), t: 0, r: rnd(2, 4.5), c: hold ? pick(['#ffe9a8', '#ffd8a8', '#fff']) : '#d0bfff', a: .6, grow: true });
        for (const s of stars) {
          if (s.got) continue; const sx = xOf(s.tx); if (sx > x + 80) break;
          if (Math.hypot(sx - x, yOf(s.ny) - y) < lay.rr * 1.5 + 12) { s.got = true; got++; combo = comboT > 0 ? Math.min(7, combo + 1) : 0; comboT = 1.2; S.tone([784, 880, 988, 1175, 1319, 1568, 1760, 2093][combo], .14, 'triangle', .13); ctx.hud.set('Stars', String(got)); burst(sx, yOf(s.ny), 6, ['#ffd43b', '#fff', '#ffe9a8'], 90); }
        }
        comboT -= dt;
        for (const o of obs) {
          o.wake = Math.max(0, o.wake - dt * .7);
          const ox = xOf(o.tx); if (inv > 0 || Math.abs(ox - x) > lay.R * 2.5) continue;
          const oy = obY(o, t), ex = (o.kind === 'kite' ? lay.R * .6 : lay.R * 1.2) * .85 + rc * .8, ey = (o.kind === 'kite' ? lay.R * .85 : lay.R * .72) * .85 + rc * .8;
          if (((ox - x) / ex) ** 2 + ((oy - y) / ey) ** 2 < 1) {
            hearts--; inv = 1.1; o.wake = 1; shake = 1; squash = 1; vy = oy > y ? -.3 : .3; ctx.hud.hearts(hearts, 3); S.thud(); S.boing(); burst((ox + x) / 2, (oy + y) / 2, 9, ['#fff', '#d0bfff'], 110);
            if (hearts <= 0) { phase = 'fall'; pT = 0; over = true; hold = false; }
            break;
          }
        }
        if (phase === 'fly' && T >= dur) { phase = 'land'; pT = 0; S.whoosh(); }
        if (!shoot && Math.random() < dt * .12) shoot = { x: rnd(.2, .9) * lay.w, y: rnd(60, lay.h * .4), t: 0 };
      } else if (phase === 'land') {
        T += dt * Math.max(0, 1 - pT / 1.6);
        if (!over && pT >= 2.2) { over = true; S.bell(); S.giggle(); squash = 1; burst(st.sx, st.sy, 22, ['#ffd43b', '#fff', '#ffe9a8', '#ff8fa3'], 190); confetti(18); }
      } else { ny = Math.min(.9, ny + .16 * dt); }
      if (shoot) { shoot.t += dt; shoot.x -= 260 * dt; shoot.y += 115 * dt; if (shoot.t > .9) shoot = null; }
      shake = Math.max(0, shake - dt * 3); squash = Math.max(0, squash - dt * 4);
      for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      parts = parts.filter(p => p.t < p.life);
      draw(t);
    });
    const isKey = e => e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter';
    return {
      stop() { stopLoop(); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); },
      resize() { V = fitCanvas(cv); g = V.g; layout(); },
      key(e) { if (isKey(e)) { e.preventDefault(); if (!e.repeat) { keyHeld = true; press(); } } },
      keyup(e) { if (isKey(e)) { keyHeld = false; hold = pid !== null; } }
    };
  }
});
