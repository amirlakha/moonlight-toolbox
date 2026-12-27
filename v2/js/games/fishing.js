/* Bathtub Fishing: hold to lower the magnet, let go to reel in. Catch the bath toys shown on the card. */
registerGame({
  id: 'fishing', name: 'Bathtub Fishing', color: '#22b8cf', maxLevel: 10,
  icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M24 2v7" fill="none"/><path d="M15 25h6v-8a3 3 0 0 1 6 0v8h6v-8a9 9 0 0 0-18 0z" fill="#ffa8a8"/><path d="M8 37c5-7 16-7 22 0-6 7-17 7-22 0z" fill="#fff8ea"/><path d="M30 37l9-6v12z" fill="#fff8ea"/><circle cx="15" cy="36" r="1.800" fill="${INK}" stroke="none"/></svg>`,
  hint: 'Hold to dip. Let go!',
  start(ctx) {
    const L = ctx.level;
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
    ctx.root.appendChild(cv);
    let V = fitCanvas(cv), g = V.g;
    const heroIm = toyImage(ctx.hero, 220);
    const KINDS = ['fish', 'ring', 'sub', 'crab'];
    const wanted = shuffle(KINDS).slice(0, L >= 7 ? 2 : 1);
    const need = 3 + Math.ceil(L * .8), time = 56 + L * 1.5;
    const isW = k => wanted.includes(k);
    let left = time, got = 0, wrong = 0, over = false, endT = 0, T = 0;
    let lay = null, lanes = [], sw = [], parts = [], fliers = [], bubbles = [];
    let holding = false, pid = null, keyHeld = false, hs = 'idle', d = 0, cargo = null;
    let heroJump = 0, heroWob = 0, cardPulse = 0, rodKick = 0;
    const st = { get got() { return got; }, need, wanted, get sw() { return sw; }, get lay() { return lay; }, get d() { return d; }, get hs() { return hs; }, get cargo() { return cargo; }, get over() { return over; } };

    function layout() {
      const w = V.w, h = V.h, old = lay;
      const surf = 52 + clamp((h - 52) * .2, 56, 140), floor = h - clamp(h * .03, 8, 22), span = floor - surf - 26;
      const n = clamp(Math.min(3 + Math.floor(L / 3), Math.floor(span / 40)), 2, 6), lh = span / n, s = clamp(lh * .4, 13, 30);
      lay = { w, h, surf, floor, span, n, lh, s, hx: Math.round(w * .62), ws: clamp(w / 480, .8, 1.5), hook0: surf - 16, maxD: floor - s * .5 - (surf - 16), cell: clamp(w * .13, 44, 56), hh: clamp((surf - 52) * 1.05, 56, 140) };
      if (old) { for (const o of sw) o.x *= w / old.w; d = Math.min(d, lay.maxD); }
      while (lanes.length < lay.n) lanes.push({ dir: (lanes.length % 2 ? 1 : -1) * (lanes.seed || (lanes.seed = pick([1, -1]))), vm: rnd(.82, 1.2), cool: 0 });
      if (!bubbles.length) for (let i = 0; i < 16; i++) bubbles.push({ x: Math.random(), y: Math.random(), r: rnd(1.5, 5), v: rnd(.03, .09), p: rnd(0, 7) });
    }
    const laneY = r => lay.surf + 26 + r * lay.span;
    const speedOf = ln => (46 + L * 8) * lay.ws * ln.vm;
    const gapPx = () => rnd(1, 1.7) * (330 - L * 12) * lay.ws;
    function chooseKind(i) {
      const r = (i + .5) / lay.n;
      const any = sw.some(o => !o.caught && isW(o.kind) && (o.dir > 0 ? o.x < lay.hx - 30 : o.x > lay.hx + 30));
      const pw = any ? (.75 - L * .04) * (1 + (L - 1) / 9 * .8 * (r - .5) * 2) : 1;
      if (Math.random() < pw) return pick(wanted);
      if (L >= 2 && Math.random() < Math.min(.55, .2 + .035 * L)) return 'sock';
      return pick(KINDS.filter(k => !isW(k)));
    }
    function spawn(i, x) {
      const ln = lanes[i], m = lay.s * 1.8;
      sw.push({ kind: chooseKind(i), r: (i + .5) / lay.n, x: x != null ? x : (ln.dir > 0 ? -m : lay.w + m), dir: ln.dir, v: speedOf(ln), ph: rnd(0, 7), caught: false });
    }
    function burst(x, y, n, cols, sp = 120, grav = 160) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.3, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, g: grav, life: rnd(.4, .8), t: 0, r: rnd(2, 5), c: pick(cols), star: Math.random() < .4 }); } }
    function splash(x, n = 8) { for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-10, 10), y: lay.surf, vx: rnd(-70, 70), vy: rnd(-170, -70), g: 420, life: rnd(.35, .6), t: 0, r: rnd(2, 4.5), c: '#e3fafc' }); }
    function cardSlot(k) { const i = Math.max(0, wanted.indexOf(k)); return { x: 10 + lay.cell * (i + .5) + 4, y: 58 + Math.min(lay.cell, lay.surf - 64) / 2 }; }
    function deliver() {
      const c = cargo; cargo = null; sw.splice(sw.indexOf(c), 1); rodKick = 1;
      const x = lay.hx, y = lay.hook0 + lay.s * .9;
      if (isW(c.kind)) {
        got++; S.star(); heroJump = 1; ctx.hud.set('Caught', `${got}/${need}`);
        fliers.push({ kind: c.kind, x, y, x0: x, y0: y, t: 0, to: 'card', rot: 0 }); burst(x, y, 12, ['#ffd43b', '#fff', '#ffe9a8']);
        if (got >= need && !over) { over = true; endT = .9; confetti(20); }
      } else {
        wrong++; heroWob = 1; if (c.kind === 'sock') S.boing(); else S.nope();
        fliers.push({ kind: c.kind, x, y, vx: pick([-1, 1]) * rnd(110, 170) * lay.ws, vy: -260, t: 0, to: 'sea', rot: 0, vr: rnd(-6, 6) });
      }
    }
    function press() { S.unlock(); holding = true; if (hs === 'idle' && !cargo) S.drop(); }
    const onDown = e => { e.preventDefault(); if (pid !== null) return; pid = e.pointerId; press(); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } };
    const onUp = e => { if (e.pointerId !== pid) return; pid = null; holding = keyHeld; };
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);

    /* ---------- art ---------- */
    function drawKind(k, s, a, dir) {
      g.save(); if (dir < 0) g.scale(-1, 1);
      const lw = Math.max(2, s * .13); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round';
      const key = (x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * .32); g.stroke(); g.beginPath(); g.ellipse(x, y - s * .52, s * .26 * Math.abs(Math.cos(a * 3)) + s * .07, s * .22, 0, 0, 7); g.fillStyle = '#ffe066'; g.fill(); g.stroke(); };
      const eye = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.beginPath(); g.arc(x + r * .25, y + r * .1, r * .5, 0, 7); g.fillStyle = INK; g.fill(); };
      if (k === 'fish') {
        g.save(); g.translate(-s * 1.05, 0); g.rotate(Math.sin(a * 6) * .35); g.beginPath(); g.moveTo(s * .1, 0); g.lineTo(-s * .7, -s * .62); g.quadraticCurveTo(-s * .42, 0, -s * .7, s * .62); g.closePath(); g.fillStyle = '#ffd43b'; g.fill(); g.stroke(); g.restore();
        key(-s * .15, -s * .7);
        const gr = g.createLinearGradient(0, -s * .8, 0, s * .8); gr.addColorStop(0, '#ffc078'); gr.addColorStop(1, '#f76707');
        g.beginPath(); g.ellipse(0, 0, s * 1.2, s * .78, 0, 0, 7); g.fillStyle = gr; g.fill(); g.stroke();
        g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-s * .5, -s, s * .28, s * 2); g.fillRect(-s * .02, -s, s * .16, s * 2); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(s * .1, -s * .5, s * .8, s * .2, 0, 0, 7); g.fill(); g.restore();
        eye(s * .66, -s * .14, s * .27);
        g.beginPath(); g.arc(s * .98, s * .28, s * .16, 2.4, 4.2); g.stroke();
      } else if (k === 'ring') {
        g.save(); g.rotate(Math.sin(a * 1.3) * .25);
        g.beginPath(); g.arc(0, 0, s * .98, 0, 7); g.arc(0, 0, s * .4, 0, 7, true); g.fillStyle = '#fff'; g.fill('evenodd');
        g.save(); g.clip('evenodd'); g.fillStyle = '#ff6b6b'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, s * 1.1, i * 1.5708 + .2, i * 1.5708 + .98); g.closePath(); g.fill(); }
        const rg = g.createRadialGradient(-s * .3, -s * .4, s * .1, 0, 0, s); rg.addColorStop(0, 'rgba(255,255,255,.5)'); rg.addColorStop(.5, 'rgba(255,255,255,0)'); rg.addColorStop(1, 'rgba(27,23,64,.3)'); g.fillStyle = rg; g.fillRect(-s, -s, s * 2, s * 2); g.restore();
        g.beginPath(); g.arc(0, 0, s * .98, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, s * .4, 0, 7); g.stroke();
        g.restore();
      } else if (k === 'sub') {
        g.save(); g.translate(-s * 1.2, 0); g.rotate(a * 9); g.fillStyle = '#ced4da'; g.beginPath(); g.ellipse(0, 0, s * .12, s * .5, 0, 0, 7); g.fill(); g.stroke(); g.restore();
        g.beginPath(); g.moveTo(s * .25, -s * .6); g.lineTo(s * .25, -s * 1.02); g.lineTo(s * .55, -s * 1.02); g.stroke();
        rrect(g, -s * .25, -s * .9, s * .7, s * .5, s * .16); g.fillStyle = '#fab005'; g.fill(); g.stroke();
        const gr = g.createLinearGradient(0, -s * .62, 0, s * .62); gr.addColorStop(0, '#ffe066'); gr.addColorStop(1, '#f59f00');
        rrect(g, -s * 1.15, -s * .6, s * 2.3, s * 1.2, s * .6); g.fillStyle = gr; g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-s * .1, -s * .38, s * .75, s * .1, 0, 0, 7); g.fill();
        for (const x of [-.5, .15]) { g.beginPath(); g.arc(s * x, s * .04, s * .25, 0, 7); g.fillStyle = '#a5d8ff'; g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * x - s * .08, -s * .04, s * .07, 0, 7); g.fill(); }
        g.fillStyle = '#ff6b6b'; g.beginPath(); g.arc(s * .78, s * .04, s * .13, 0, 7); g.fill(); g.stroke();
      } else if (k === 'crab') {
        const wig = Math.sin(a * 7) * .25;
        for (const sd of [-1, 1]) {
          g.save(); g.translate(sd * s * .8, -s * .1); g.rotate(sd * (.5 + wig * .5));
          g.beginPath(); g.moveTo(0, 0); g.lineTo(sd * s * .35, -s * .45); g.stroke();
          g.beginPath(); g.arc(sd * s * .42, -s * .62, s * .3, sd > 0 ? -1.2 : -2.6, sd > 0 ? 3.8 : 2.4); g.lineTo(sd * s * .42, -s * .62); g.closePath(); g.fillStyle = '#ff8787'; g.fill(); g.stroke(); g.restore();
          for (let j = 0; j < 2; j++) { g.beginPath(); g.moveTo(sd * s * (.45 + j * .3), s * .35); g.lineTo(sd * s * (.7 + j * .32), s * (.72 + (j ? -wig : wig) * .3)); g.stroke(); }
        }
        key(0, -s * .55);
        const gr = g.createLinearGradient(0, -s * .7, 0, s * .6); gr.addColorStop(0, '#ffa8c5'); gr.addColorStop(1, '#e64980');
        g.beginPath(); g.ellipse(0, 0, s * 1.0, s * .68, 0, 0, 7); g.fillStyle = gr; g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-s * .2, -s * .38, s * .5, s * .13, -.2, 0, 7); g.fill();
        eye(-s * .3, -s * .05, s * .22); eye(s * .3, -s * .05, s * .22);
        g.beginPath(); g.arc(0, s * .22, s * .2, .3, 2.84); g.stroke();
      } else {   // a soggy sock
        g.rotate(Math.sin(a * 2) * .3 - .2);
        g.beginPath(); g.moveTo(-s * .45, -s * 1.0); g.lineTo(s * .3, -s * 1.0); g.lineTo(s * .3, 0); g.quadraticCurveTo(s * 1.25, s * .1, s * 1.1, s * .62); g.quadraticCurveTo(s * .9, s * .95, s * .1, s * .8); g.quadraticCurveTo(-s * .5, s * .7, -s * .45, 0); g.closePath();
        const gr = g.createLinearGradient(0, -s, 0, s); gr.addColorStop(0, '#d0bfff'); gr.addColorStop(1, '#9c88e0'); g.fillStyle = gr; g.fill(); g.stroke();
        g.save(); g.clip(); g.fillStyle = '#fff8ea'; g.fillRect(-s, -s * 1.05, s * 2, s * .32); g.fillStyle = '#7b68c9'; g.fillRect(-s, -s * .5, s * 2, s * .16); g.fillRect(-s, -s * .2, s * 2, s * .16); g.beginPath(); g.arc(s * .95, s * .7, s * .42, 0, 7); g.fill(); g.restore();
        g.fillStyle = '#a5d8ff'; g.beginPath(); g.arc(-s * .2, s * 1.05 + (a * 20 % 10), s * .1, 0, 7); g.fill();
      }
      g.restore();
    }
    function drawMagnet(x, y, s) {
      g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineCap = 'butt';
      const r = s * .42;
      g.lineWidth = r * .9 + 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(-r, r * 1.3); g.lineTo(-r, 0); g.arc(0, 0, r, Math.PI, 0); g.lineTo(r, r * 1.3); g.stroke();
      g.lineWidth = r * .9; g.strokeStyle = '#fa5252'; g.beginPath(); g.moveTo(-r, r * .6); g.lineTo(-r, 0); g.arc(0, 0, r, Math.PI, 0); g.lineTo(r, r * .6); g.stroke();
      g.strokeStyle = '#e9ecef'; g.beginPath(); g.moveTo(-r, r * 1.2); g.lineTo(-r, r * .6); g.moveTo(r, r * 1.2); g.lineTo(r, r * .6); g.stroke();
      g.restore();
    }
    function drawScene(t) {
      const { w, h, surf, floor, s, hx } = lay;
      /* tiled wall */
      let gr = g.createLinearGradient(0, 0, 0, surf); gr.addColorStop(0, '#231d58'); gr.addColorStop(1, '#4b40a3'); g.fillStyle = gr; g.fillRect(0, 0, w, surf + 4);
      g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; const ts = 46; g.beginPath();
      for (let x = (w / 2) % ts; x < w; x += ts) { g.moveTo(x, 0); g.lineTo(x, surf); } for (let y = surf - 4; y > 0; y -= ts) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke();
      gr = g.createRadialGradient(w * .78, 40, 5, w * .78, 40, Math.max(160, w * .4)); gr.addColorStop(0, 'rgba(255,233,168,.22)'); gr.addColorStop(1, 'rgba(255,233,168,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, surf);
      /* water */
      gr = g.createLinearGradient(0, surf, 0, h); gr.addColorStop(0, '#4fd1e0'); gr.addColorStop(.3, '#2a9fd0'); gr.addColorStop(.75, '#2b56a8'); gr.addColorStop(1, '#27307e'); g.fillStyle = gr; g.fillRect(0, surf, w, h - surf);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) { const x = (i + .5) / 5 * w + Math.sin(t * .4 + i * 2) * 26, wd = 28 + (i % 3) * 16; const rg = g.createLinearGradient(0, surf, 0, floor); rg.addColorStop(0, 'rgba(255,255,255,.13)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.beginPath(); g.moveTo(x - wd / 2, surf); g.lineTo(x + wd / 2, surf); g.lineTo(x + wd * 1.4 - 40, floor); g.lineTo(x - wd * 1.4 - 40, floor); g.closePath(); g.fill(); }
      g.restore();
      /* tub floor with plug */
      gr = g.createLinearGradient(0, floor - 26, 0, h); gr.addColorStop(0, 'rgba(214,236,255,0)'); gr.addColorStop(.6, 'rgba(214,236,255,.5)'); gr.addColorStop(1, '#eef6ff'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, floor - 26); g.quadraticCurveTo(w / 2, floor + 6, w, floor - 26); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      const px = w * .14, py = floor - 3; g.fillStyle = '#3b3470'; g.beginPath(); g.ellipse(px, py, 13, 4.5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(233,236,239,.7)'; g.lineWidth = 2; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(px, py - 3); g.quadraticCurveTo(px - 16, py - 44, px - 34 + Math.sin(t) * 3, surf + 20); g.stroke(); g.setLineDash([]);
      /* rising bubbles */
      for (const b of bubbles) { const y = floor - ((b.y + t * b.v) % 1) * (floor - surf - 8), x = b.x * w + Math.sin(t * 1.3 + b.p) * 7; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, b.r, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); }
      /* swimmers */
      for (const o of sw) {
        if (o === cargo) continue;
        const y = laneY(o.r) + Math.sin(t * 1.7 + o.ph) * s * .14;
        g.save(); g.translate(o.x, y);
        g.fillStyle = 'rgba(11,9,38,.16)'; g.beginPath(); g.ellipse(0, s * 1.05, s * .9, s * .16, 0, 0, 7); g.fill();
        drawKind(o.kind, s, t + o.ph, o.dir); g.restore();
      }
      /* line, magnet, cargo */
      const hy = lay.hook0 + d, tipY = surf - lay.hh * .62 - 4 + Math.sin(t * 1.6) * 2 - rodKick * 5;
      g.strokeStyle = 'rgba(255,248,234,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx, tipY); g.lineTo(hx + (cargo ? Math.sin(t * 14) * 1.5 : 0), hy - s * .5); g.stroke();
      if (cargo) { g.save(); g.translate(hx + Math.sin(t * 9) * 2, hy + s * .95); g.rotate(Math.sin(t * 8) * .12); drawKind(cargo.kind, s, t, cargo.dir); g.restore(); }
      drawMagnet(hx, hy, Math.max(s, 20));
      /* surface: foam line in front of things */
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(0, surf + 5);
      for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, surf + Math.sin(x * .045 + t * 2) * 2.5 + Math.sin(x * .11 - t * 1.4) * 1.5);
      g.lineTo(w, surf + 7); for (let x = w; x >= 0; x -= 12) g.lineTo(x, surf + 6 + Math.sin(x * .06 + t * 1.7) * 2); g.closePath(); g.fill();
      for (let i = 0; i < 9; i++) { const x = ((i * 137.5 + t * 6) % (w + 40)) - 20, r = 4 + (i % 3) * 3; if (Math.abs(x - hx) < 18) continue; g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x, surf + 1 + Math.sin(t * 2 + i) * 2, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(77,171,247,.35)'; g.lineWidth = 1; g.stroke(); }
      /* soap-dish boat and the hero */
      const hh = lay.hh, bw = clamp(w * .17, 56, 80) * (hh > 70 ? 1 : .85), bx = hx - bw - 14, by = surf + 3 + Math.sin(t * 1.6) * 2.5, tilt = Math.sin(t * 1.1) * .03;
      g.save(); g.translate(bx, by); g.rotate(tilt);
      g.fillStyle = 'rgba(11,9,38,.2)'; g.beginPath(); g.ellipse(0, 9, bw * .95, 6, 0, 0, 7); g.fill();
      const jy = Math.sin(Math.min(1, heroJump) * Math.PI) * hh * .22, sq = 1 + Math.sin(heroJump * Math.PI * 2) * .08;
      if (heroIm.complete && heroIm.naturalWidth) { const ww = hh * .9; g.save(); g.translate(-bw * .08, -4 - jy); g.rotate(Math.sin(heroWob * 18) * heroWob * .22); g.scale(1 / sq, sq); g.drawImage(heroIm, -ww / 2, -hh * .86, ww, hh); g.restore(); }
      /* rod: a pencil */
      g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(bw * .2, -hh * .3 - jy); g.lineTo(hx - bx, tipY - by + 2); g.stroke();
      g.strokeStyle = '#ffd43b'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#ff8fa3'; g.beginPath(); g.moveTo(bw * .2, -hh * .3 - jy); g.lineTo(bw * .2 + (hx - bx - bw * .2) * .14, -hh * .3 - jy + (tipY - by + 2 + hh * .3 + jy) * .14); g.stroke();
      /* dish */
      gr = g.createLinearGradient(0, -12, 0, 16); gr.addColorStop(0, '#96f2d7'); gr.addColorStop(1, '#20c997');
      g.beginPath(); g.moveTo(-bw, -10); g.quadraticCurveTo(-bw * .9, 16, -bw * .5, 16); g.lineTo(bw * .5, 16); g.quadraticCurveTo(bw * .9, 16, bw, -10); g.closePath(); g.fillStyle = gr; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
      rrect(g, -bw - 4, -15, bw * 2 + 8, 9, 4.5); g.fillStyle = '#e6fcf5'; g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-bw * .4, 3, bw * .3, 3, 0, 0, 7); g.fill();
      g.restore();
      /* tossed and collected things */
      for (const f of fliers) { g.save(); g.translate(f.x, f.y); g.rotate(f.rot); const k = f.to === 'card' ? 1 - f.t * .5 : 1; g.scale(k, k); drawKind(f.kind, s, t, 1); g.restore(); }
      for (const p of parts) { const a = 1 - p.t / p.life; g.globalAlpha = Math.max(0, a); g.fillStyle = p.c; if (p.star) { starPath(g, p.x, p.y, p.r * 1.6, p.t * 6); g.fill(); } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } }
      g.globalAlpha = 1;
      /* the "catch these" card */
      const c = lay.cell, ch = Math.min(c, surf - 64), cw = c * wanted.length + 8, k = 1 + Math.sin(cardPulse * Math.PI) * .12;
      g.save(); g.translate(10 + cw / 2, 58 + ch / 2); g.scale(k, k); g.rotate(-.03);
      g.fillStyle = 'rgba(11,9,38,.3)'; rrect(g, -cw / 2 + 2, -ch / 2 + 4, cw, ch, 12); g.fill();
      rrect(g, -cw / 2, -ch / 2, cw, ch, 12); g.fillStyle = '#fff8ea'; g.fill(); g.strokeStyle = '#ffd43b'; g.lineWidth = 4; g.stroke();
      wanted.forEach((kd, i) => { g.save(); g.translate(-cw / 2 + 4 + c * (i + .5), kd === 'fish' || kd === 'crab' ? ch * .06 : 0); drawKind(kd, Math.min(ch * .28, c * .27), t, 1); g.restore(); });
      g.restore();
      /* soft vignette */
      gr = g.createLinearGradient(0, h - 40, 0, h); gr.addColorStop(0, 'rgba(27,23,64,0)'); gr.addColorStop(1, 'rgba(27,23,64,.25)'); g.fillStyle = gr; g.fillRect(0, h - 40, w, 40);
    }

    layout();
    for (let i = 0; i < lay.n; i++) { let x = rnd(0, .5) * lay.w; while (x < lay.w) { spawn(i, x); x += gapPx(); } lanes[i].cool = rnd(.3, 1) * gapPx() / speedOf(lanes[i]); }
    if (!sw.some(o => isW(o.kind))) sw[0].kind = wanted[0];
    ctx.hud.set('Caught', `0/${need}`); ctx.hud.time(1);

    const stopLoop = loopRAF((dt, t) => {
      T += dt;
      if (over) { endT -= dt; if (endT <= 0) { stopLoop(); ctx.done(got >= need ? { win: true, score: got, stars: wrong <= 1 && left > time * .25 ? 3 : 2 } : { win: false, score: got }); return; } }
      else { left -= dt; ctx.hud.time(left / time); if (left <= 0) { over = true; endT = .01; } }
      /* lanes */
      for (let i = 0; i < lay.n; i++) { const ln = lanes[i]; if ((ln.cool -= dt) <= 0) { spawn(i); ln.cool = gapPx() / speedOf(ln); } }
      const m = lay.s * 2.2;
      for (const o of sw) if (o !== cargo) o.x += o.dir * o.v * dt;
      sw = sw.filter(o => o === cargo || (o.x > -m && o.x < lay.w + m));
      /* hook */
      const vDown = lay.maxD / 1.25, vUp = lay.maxD / (cargo ? 1.0 : .8), d0 = d;
      if (holding && !cargo && !over) hs = 'down';
      if (hs === 'down') { d = Math.min(lay.maxD, d + vDown * dt); if (!holding || over) hs = 'up'; }
      else if (hs === 'up') { d -= vUp * dt; if (d <= 0) { d = 0; hs = 'idle'; if (cargo) deliver(); } }
      if ((d0 < 20) !== (d < 20)) { splash(lay.hx, 7); if (d > d0) S.tone(520, .08, 'sine', .08, 0, 260); }
      const hy = lay.hook0 + d;
      if (!cargo && hs !== 'idle' && hy > lay.surf + 4) {
        for (const o of sw) {
          const tx = isW(o.kind) ? lay.s * 1.3 + 9 : lay.s * .95, ty = isW(o.kind) ? lay.s * .9 + 8 : lay.s * .8;
          if (Math.abs(o.x - lay.hx) < tx && Math.abs(laneY(o.r) - (hy + lay.s * .3)) < ty) { cargo = o; o.caught = true; hs = 'up'; S.pop(); S.tone(1400, .07, 'triangle', .1, .03); burst(lay.hx, hy, 6, ['#fff', '#a5d8ff'], 70, 0); break; }
        }
      }
      /* effects */
      heroJump = Math.max(0, heroJump - dt * 1.8); heroWob = Math.max(0, heroWob - dt * 1.6); cardPulse = Math.max(0, cardPulse - dt * 2.5); rodKick = Math.max(0, rodKick - dt * 4);
      for (const f of fliers) {
        f.t += dt * (f.to === 'card' ? 2.2 : 1);
        if (f.to === 'card') { const c = cardSlot(f.kind), e = Math.min(1, f.t), q = e * e * (3 - 2 * e); f.x = f.x0 + (c.x - f.x0) * q; f.y = f.y0 + (c.y - f.y0) * q - Math.sin(e * Math.PI) * 30; f.rot = e * 6.28; if (f.t >= 1) { f.dead = true; cardPulse = 1; burst(c.x, c.y, 8, ['#ffd43b', '#fff']); } }
        else { f.vy += 620 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; if (f.vy > 0 && f.y > lay.surf) { f.dead = true; if (f.x > 0 && f.x < lay.w) { splash(f.x, 10); S.tone(300, .1, 'sine', .08, 0, 150); } } }
      }
      fliers = fliers.filter(f => !f.dead);
      for (const p of parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      parts = parts.filter(p => p.t < p.life);
      drawScene(t);
    });
    return {
      stop() { stopLoop(); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); },
      resize() { V = fitCanvas(cv); g = V.g; layout(); },
      key(e) { if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { keyHeld = true; press(); } } },
      keyup(e) { if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') { keyHeld = false; holding = pid !== null; } }
    };
  }
});
