/* Rug Run: the child's toy runs along the bedroom rug. Tap (or space) to hop over blocks, puddles and marbles; hold for a higher hop. */
registerGame({
  id: 'runner', name: 'Rug Run', color: '#ff9f43', maxLevel: 10,
  icon: `<svg viewBox="0 0 48 48"><path d="M4 41h40" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><rect x="29" y="27" width="13" height="13" rx="3" fill="#fff8ea" stroke="${INK}" stroke-width="3"/><circle cx="17" cy="17" r="10" fill="#fff8ea" stroke="${INK}" stroke-width="3"/><circle cx="14" cy="15" r="2" fill="${INK}"/><circle cx="21" cy="15" r="2" fill="${INK}"/><path d="M5 31q5-6 11-3M24 30q4 0 6-5" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>`,
  hint: 'Tap to hop!',
  start(ctx) {
    const L = ctx.level;
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
    ctx.root.appendChild(cv);
    let V = fitCanvas(cv), g = V.g;
    const heroImg = toyImage(ctx.hero || FRIENDS[0], 240);
    const ok = im => im && im.complete && im.naturalWidth;

    /* ----- level set-up. All distances are in "hero heights" so every screen size plays the same. ----- */
    const SPEED = 2.7 + L * .19;                           // 2.9 .. 4.6 hero-heights per second
    const RUN_T = 28 + L * 1.8;                            // seconds of running: 30 .. 46
    const LEN = SPEED * RUN_T;
    const gapMin = Math.max(1.2, 3.1 - L * .21);           // seconds between obstacles: 2.9 .. 1.2 (+ up to .7 random)
    const marbleV = .7 + L * .06;                          // how fast rolling things come at you
    const JUMP_V = 8.6, G_FALL = 22, G_HOLD = 15, HOLD_MAX = .3;       // floaty and forgiving: tap hop ~1.7 high (.78s), held hop ~2.3 high (.94s)
    const kinds = ['block'];
    if (L >= 2) kinds.push('puddle', 'block');
    if (L >= 3) kinds.push('marble');
    if (L >= 5) kinds.push('wide', 'marble');
    if (L >= 6) kinds.push('tall');
    if (L >= 8) kinds.push('car', 'wide');
    const DIM = { block: [.62, .56], puddle: [1.3, .1], marble: [.52, .52], wide: [1.26, .56], tall: [.64, 1.06], car: [1.0, .5] };
    const BCOL = ['#ff6b6b', '#ffd43b', '#38d9a9', '#4dabf7', '#f783ac', '#a9e34b'];
    let obs = [], stars = [];
    (function build() {
      let t = 2.3, prev = 0;
      while (true) {
        const k = t < 2.4 ? 'block' : pick(kinds), moving = k === 'marble' || k === 'car';
        if (moving) t += .4;
        const x = SPEED * t; if (x > LEN - 5) break;
        const [w, h] = DIM[k];
        obs.push({ k, x, w, h, mv: moving ? marbleV * (k === 'car' ? 1.25 : 1) : 0, active: false, hit: false, seed: irnd(0, 99), rot: 0, fx: 0, fy: 0, fr: 0 });
        if (k !== 'puddle' || Math.random() < .5) stars.push({ x, y: h + (k === 'tall' ? .75 : .85), got: false });
        const mid = (prev + x) / 2;
        if (x - prev > SPEED * 1.7 && prev > 0) for (let i = -1; i <= 1; i++) stars.push({ x: mid + i * .75, y: .55, got: false });
        prev = x; t += gapMin + rnd(0, .7);
      }
      for (let i = 0; i < 3; i++) stars.push({ x: LEN - 3.2 + i * .8, y: .55 + (i === 1 ? .2 : 0), got: false });
      if (L <= 3) obs.slice(0, 2).forEach(o => { o.cue = true; });      // the first two get a big "tap now" sign (and a moment of slow motion)
    })();
    const FREE = L <= 2;                                   // levels 1 and 2: a bump is only a tumble, it never costs a heart
    const HAND = new Path2D('M9 12V4.5a1.8 1.8 0 0 1 3.6 0V11l4.7 1.2a2.5 2.5 0 0 1 1.9 2.7l-.6 4.6a2 2 0 0 1-2 1.7H11a3 3 0 0 1-2.5-1.3L5 14.5a1.7 1.7 0 0 1 2.7-2z');
    let tumbles = 0, cueOn = null, cueA = 0;
    /* the obstacle (if any) that should be hopped right now: a tap anywhere in this window clears it */
    function cueTarget() {
      if (state !== 'run' || !onGround) return null;
      for (const o of obs) {
        if (!o.cue || o.hit) continue;
        const dx = o.x - dist, c = speed + (o.mv || 0), half = o.w / 2 + .14;
        if (dx < half + .06 * c) { o.cue = false; continue; }
        return dx <= .72 * c - half ? o : null;
      }
      return null;
    }

    let dist = 0, y = 0, vy = 0, onGround = true, holding = false, holdT = 0, buffer = 0, speed = 0;
    let state = 'run', stT = 0, hearts = 3, got = 0, invuln = 0, over = false, squash = 0, step = 0, parts = [], spin = 0, pid = null, T0 = 0;
    let hs = 70, hx = 90, gy = 400, fy = 340, fu = 90;
    ctx.hud.hearts(3, 3); ctx.hud.set('Stars', '0'); ctx.hud.time(1);

    function layout() {
      const w = V.w, h = V.h;
      hs = clamp(Math.min(h * .2, w * .19), 44, 110);
      hx = clamp(w * .17, 58, 230);
      gy = h < 420 ? h * .8 : h * .76;
      fy = gy - hs * .5;
      fu = clamp((fy - 56) / 4.1, 34, hs * 1.7);
    }
    layout();
    const sx = wx => hx + (wx - dist) * hs;

    function press() {
      S.unlock(); if (over) return;
      holding = true; buffer = .16;
    }
    function release() { holding = false; }
    const onDown = e => { e.preventDefault(); if (pid !== null) return; pid = e.pointerId; press(); };
    const onUp = e => { if (e.pointerId !== pid) return; pid = null; release(); };
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.addEventListener('pointerleave', onUp);
    const isJumpKey = e => e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'Enter' || e.code === 'Space';

    function dust(n, px, py, col) { for (let i = 0; i < n; i++) parts.push({ k: 'dust', x: px + rnd(-8, 8), y: py + rnd(-3, 3), vx: rnd(-70, 10), vy: rnd(-50, -5), r: rnd(4, 9), t: 0, life: rnd(.3, .55), col: col || '#e9dcff', world: 1 }); }
    function sparkle(px, py, n) { for (let i = 0; i < n; i++) parts.push({ k: 'spark', x: px, y: py, vx: rnd(-150, 150), vy: rnd(-220, -40), r: rnd(5, 10), t: 0, life: rnd(.45, .8), rot: rnd(0, 6) }); }

    function bump(o) {
      tumbles++; if (!FREE) { hearts--; ctx.hud.hearts(hearts, 3); } state = 'tumble'; stT = 0; speed = 0; o.hit = true; holding = false; buffer = 0;
      S.thud(); S.boing(); spin = 0;
      if (o.k === 'puddle') { for (let i = 0; i < 12; i++) parts.push({ k: 'dust', x: sx(o.x) + rnd(-20, 20), y: gy, vx: rnd(-120, 120), vy: rnd(-300, -120), r: rnd(3, 7), t: 0, life: rnd(.5, .8), col: '#8fd3ff', grav: 700 }); S.drop(); }
      else { o.fx = rnd(2.5, 5); o.fy = rnd(6, 9); o.fr = rnd(-9, 9); dust(8, sx(o.x), gy - hs * .2); }
      for (let i = 0; i < 5; i++) parts.push({ k: 'dizzy', a: i / 5 * 6.283, t: 0, life: .9 });
    }

    /* ---------- scenery ---------- */
    function wall(t) {
      const w = V.w, h = V.h;
      let gr = g.createLinearGradient(0, 0, 0, fy); gr.addColorStop(0, '#15113c'); gr.addColorStop(1, '#342c7a');
      g.fillStyle = gr; g.fillRect(0, 0, w, fy + 2);
      const sp = clamp(fu * .9, 44, 96), off = (dist * hs * .14) % (sp * 2);
      for (let x = -off, i = 0; x < w + sp; x += sp, i++) {
        if (i % 2 === 0) { g.fillStyle = 'rgba(255,255,255,.028)'; g.fillRect(x, 0, sp, fy); }
        g.fillStyle = 'rgba(255,233,168,.13)';
        for (let yy = 70 + (i % 2) * sp * .5, j = 0; yy < fy - 20; yy += sp, j++) { starPath(g, x + sp / 2, yy, 3.2 + ((i + j) % 2), .2); g.fill(); }
      }
    }
    const BK = ['#ff8787', '#ffd866', '#63e6be', '#74c0fc', '#b197fc', '#faa2c1'];
    const FURN = [
      function windowF(u, t) {
        const ww = u * 1.9, wh = u * 2.2, y0 = -u * 3.7;
        g.fillStyle = 'rgba(255,233,168,.07)'; g.beginPath(); g.moveTo(-ww / 2, y0 + wh); g.lineTo(ww / 2, y0 + wh); g.lineTo(ww * .2, 0); g.lineTo(-ww * 1.1, 0); g.closePath(); g.fill();
        rrect(g, -ww / 2, y0, ww, wh, u * .16); const sk = g.createLinearGradient(0, y0, 0, y0 + wh); sk.addColorStop(0, '#0d0a2c'); sk.addColorStop(1, '#3d47a8'); g.fillStyle = sk; g.fill();
        g.save(); g.clip();
        const mg = g.createRadialGradient(ww * .12, y0 + wh * .34, 2, ww * .12, y0 + wh * .34, u * 1.1); mg.addColorStop(0, 'rgba(255,233,168,.55)'); mg.addColorStop(1, 'rgba(255,233,168,0)'); g.fillStyle = mg; g.fillRect(-ww / 2, y0, ww, wh);
        g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(ww * .12, y0 + wh * .34, u * .3, 0, 7); g.fill();
        g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { g.globalAlpha = .4 + .5 * Math.abs(Math.sin(t * 1.3 + i * 2)); g.beginPath(); g.arc(-ww * .42 + ((i * 53) % 90) / 100 * ww, y0 + ((i * 37) % 80) / 100 * wh + 6, 1.6, 0, 7); g.fill(); } g.globalAlpha = 1;
        g.restore();
        g.lineWidth = Math.max(4, u * .1); g.strokeStyle = '#5c50b8'; rrect(g, -ww / 2, y0, ww, wh, u * .16); g.stroke();
        g.beginPath(); g.moveTo(0, y0); g.lineTo(0, y0 + wh); g.moveTo(-ww / 2, y0 + wh * .5); g.lineTo(ww / 2, y0 + wh * .5); g.stroke();
        for (const sd of [-1, 1]) { g.fillStyle = '#7048c8'; g.beginPath(); g.moveTo(sd * ww * .5, y0 - u * .1); g.lineTo(sd * ww * .78, y0 - u * .1); g.quadraticCurveTo(sd * ww * .7, y0 + wh * .6, sd * ww * .82, y0 + wh * 1.08); g.lineTo(sd * ww * .5, y0 + wh * 1.02); g.quadraticCurveTo(sd * ww * .6, y0 + wh * .5, sd * ww * .5, y0 - u * .1); g.fill(); }
        g.fillStyle = '#8a63e0'; rrect(g, -ww * .86, y0 - u * .26, ww * 1.72, u * .2, u * .1); g.fill();
      },
      function bed(u) {
        g.fillStyle = '#4a3a9e'; rrect(g, -u * 1.7, -u * 1.75, u * .4, u * 1.75, u * .16); g.fill();
        g.fillStyle = '#5a48b4'; rrect(g, -u * 1.5, -u * .78, u * 3.1, u * .5, u * .14); g.fill();
        g.fillStyle = '#e6dcff'; rrect(g, -u * 1.36, -u * 1.08, u * .9, u * .4, u * .18); g.fill();
        g.fillStyle = '#d6508e'; g.beginPath(); g.moveTo(-u * .6, -u * .98); g.quadraticCurveTo(u * .5, -u * 1.24, u * 1.6, -u * .96); g.lineTo(u * 1.6, -u * .3); g.lineTo(-u * .6, -u * .3); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-u * .3 + i * u * .42, -u * (.62 + (i % 2) * .22), u * .08, 0, 7); g.fill(); }
        g.fillStyle = '#4a3a9e'; rrect(g, u * 1.5, -u * 1.1, u * .28, u * 1.1, u * .12); g.fill();
        g.fillStyle = '#3d318a'; g.fillRect(-u * 1.5, -u * .3, u * 3.1, u * .16);
      },
      function shelf(u) {
        g.fillStyle = '#4a3a9e'; rrect(g, -u * .9, -u * 2.9, u * 1.8, u * 2.9, u * .12); g.fill();
        for (let r = 0; r < 3; r++) {
          const yb = -u * (.2 + r * .9); g.fillStyle = '#2a2168'; rrect(g, -u * .76, yb - u * .72, u * 1.52, u * .72, u * .06); g.fill();
          let x = -u * .7; for (let i = 0; x < u * .5; i++) { const bw = u * (.13 + ((i * 7 + r * 3) % 4) * .03), bh = u * (.44 + ((i * 5 + r) % 4) * .06); g.fillStyle = BK[(i + r * 2) % 6]; g.globalAlpha = .72; rrect(g, x, yb - bh, bw, bh, 3); g.fill(); x += bw + 2; } g.globalAlpha = 1;
        }
        g.fillStyle = '#ffd866'; g.globalAlpha = .8; g.beginPath(); g.arc(-u * .3, -u * 3.14, u * .26, 0, 7); g.fill(); g.fillStyle = '#ff8787'; rrect(g, u * .1, -u * 3.3, u * .44, u * .42, u * .08); g.fill(); g.globalAlpha = 1;
      },
      function lamp(u, t) {
        const gl = g.createRadialGradient(0, -u * 1.9, u * .1, 0, -u * 1.9, u * 2.2); gl.addColorStop(0, 'rgba(255,214,120,.42)'); gl.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, -u * 1.9, u * 2.2, 0, 7); g.fill();
        g.fillStyle = '#5a48b4'; rrect(g, -u * .9, -u * 1.15, u * 1.8, u * 1.15, u * .12); g.fill();
        g.fillStyle = '#3d318a'; rrect(g, -u * .74, -u * 1.0, u * 1.48, u * .38, u * .06); g.fill(); rrect(g, -u * .74, -u * .5, u * 1.48, u * .38, u * .06); g.fill();
        g.fillStyle = '#ffd866'; g.beginPath(); g.arc(0, -u * .81, u * .06, 0, 7); g.arc(0, -u * .31, u * .06, 0, 7); g.fill();
        g.fillStyle = '#8a63e0'; g.fillRect(-u * .05, -u * 1.7, u * .1, u * .56); rrect(g, -u * .24, -u * 1.24, u * .48, u * .1, u * .05); g.fill();
        g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(-u * .28, -u * 2.2); g.lineTo(u * .28, -u * 2.2); g.lineTo(u * .46, -u * 1.62); g.lineTo(-u * .46, -u * 1.62); g.closePath(); g.fill();
      },
      function chest(u) {
        g.fillStyle = '#b2542e'; g.globalAlpha = .85; rrect(g, -u * .95, -u * .9, u * 1.9, u * .9, u * .12); g.fill();
        g.fillStyle = '#d97a3a'; g.save(); g.translate(-u * .95, -u * .9); g.rotate(-.5); rrect(g, 0, -u * .3, u * 1.9, u * .3, u * .1); g.fill(); g.restore();
        g.fillStyle = '#ffd866'; rrect(g, -u * .12, -u * .66, u * .24, u * .28, u * .05); g.fill();
        g.fillStyle = '#63e6be'; g.beginPath(); g.arc(u * .3, -u * 1.02, u * .3, Math.PI, 0); g.fill(); g.fillStyle = '#74c0fc'; g.beginPath(); g.moveTo(-u * .5, -u * .9); g.lineTo(-u * .3, -u * 1.5); g.lineTo(-u * .1, -u * .9); g.fill();
        g.globalAlpha = 1;
      },
      function blocks(u) {
        const B = [[-.5, 0, 0], [.1, 0, 1], [.7, 0, 2], [-.2, 1, 3], [.4, 1, 4], [.1, 2, 5]];
        for (const [bx, by, c] of B) { g.fillStyle = BK[c]; g.globalAlpha = .7; rrect(g, bx * u - u * .28, -u * (.58 + by * .58), u * .56, u * .56, u * .1); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; rrect(g, bx * u - u * .2, -u * (.5 + by * .58), u * .4, u * .1, u * .05); g.fill(); }
        g.globalAlpha = 1;
      }
    ];
    function furniture(t) {
      const w = V.w, gap = fu * 4.3, total = gap * FURN.length, off = dist * hs * .32 + gap * .2;
      const first = Math.floor((off - fu * 2.4) / gap);
      for (let i = first; i * gap - off < w + fu * 2.4; i++) {
        const idx = ((i % FURN.length) + FURN.length) % FURN.length;
        g.save(); g.translate(i * gap - off + fu * 2, fy + 1); FURN[idx](fu, t); g.restore();
      }
    }
    function floor(t) {
      const w = V.w, h = V.h;
      /* skirting board */
      g.fillStyle = '#4b3fa0'; g.fillRect(0, fy - hs * .16, w, hs * .16); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, fy - hs * .16, w, 3);
      let gr = g.createLinearGradient(0, fy, 0, h); gr.addColorStop(0, '#2a1f57'); gr.addColorStop(.3, '#4a3272'); gr.addColorStop(1, '#2d2156');
      g.fillStyle = gr; g.fillRect(0, fy, w, h - fy);
      /* floorboards with a little perspective */
      const bw = hs * 2.2, off = (dist * hs) % bw; g.strokeStyle = 'rgba(15,10,45,.4)'; g.lineWidth = 2;
      for (let x = -off - bw; x < w + bw * 2; x += bw) { g.beginPath(); g.moveTo(hx + (x - hx) * .9, fy); g.lineTo(hx + (x - hx) * 1.35, h); g.stroke(); }
      g.fillStyle = 'rgba(8,6,30,.3)'; g.fillRect(0, fy, w, hs * .12);
      /* the long rug */
      const r0 = gy - hs * .3, r1 = Math.min(h - 6, gy + hs * .9), rh = r1 - r0, xs = Math.max(-20, sx(-2.5)), xe = Math.min(w + 20, sx(LEN + 3.5));
      g.fillStyle = 'rgba(8,6,30,.35)'; rrect(g, xs + 2, r0 + 6, xe - xs, rh, 12); g.fill();
      gr = g.createLinearGradient(0, r0, 0, r1); gr.addColorStop(0, '#c2456f'); gr.addColorStop(.25, '#e0527a'); gr.addColorStop(1, '#a8325f');
      g.fillStyle = gr; rrect(g, xs, r0, xe - xs, rh, 12); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      g.save(); rrect(g, xs, r0, xe - xs, rh, 12); g.clip();
      g.fillStyle = '#ffd43b'; g.fillRect(xs, r0 + rh * .1, xe - xs, Math.max(3, rh * .06)); g.fillRect(xs, r1 - rh * .16, xe - xs, Math.max(3, rh * .06));
      const pw = hs * 1.3, po = (dist * hs) % pw, cy = r0 + rh * .52, dh = rh * .2;
      for (let x = -po - pw, i = Math.floor(dist * hs / pw); x < w + pw; x += pw, i++) {
        g.fillStyle = i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(77,171,247,.45)';
        g.beginPath(); g.moveTo(x, cy); g.lineTo(x + pw * .25, cy - dh); g.lineTo(x + pw * .5, cy); g.lineTo(x + pw * .25, cy + dh); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,233,168,.5)'; g.beginPath(); g.arc(x + pw * .75, cy, dh * .32, 0, 7); g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(xs, r0, xe - xs, rh * .08);
      g.restore();
      /* tassels at each end */
      g.strokeStyle = '#ffd9a0'; g.lineWidth = 3; g.lineCap = 'round';
      for (const [ex, sd] of [[xs, -1], [xe, 1]]) if (ex > -15 && ex < w + 15) for (let yy = r0 + 8; yy < r1 - 4; yy += 9) { g.beginPath(); g.moveTo(ex, yy); g.lineTo(ex + sd * 12, yy + 2); g.stroke(); }
    }

    /* ---------- things on the rug ---------- */
    function shadow(px, wd, a) { g.fillStyle = `rgba(20,8,40,${a})`; g.beginPath(); g.ellipse(px, gy + hs * .03, wd, hs * .07, 0, 0, 7); g.fill(); }
    function toyBlock(x, yb, s, col, em) {            // one wooden toy block; (x, yb) is bottom centre
      const gr = g.createLinearGradient(0, yb - s, 0, yb); gr.addColorStop(0, mix(col, '#ffffff', .3)); gr.addColorStop(1, mix(col, INK, .25));
      rrect(g, x - s / 2, yb - s, s, s, s * .18); g.fillStyle = gr; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2.5; rrect(g, x - s * .36, yb - s * .86, s * .72, s * .72, s * .1); g.stroke();
      g.fillStyle = '#fff8ea';
      if (em === 0) { starPath(g, x, yb - s * .5, s * .24, 0); g.fill(); }
      else if (em === 1) { g.beginPath(); g.arc(x, yb - s * .5, s * .19, 0, 7); g.fill(); }
      else { g.beginPath(); g.moveTo(x, yb - s * .74); g.lineTo(x + s * .22, yb - s * .32); g.lineTo(x - s * .22, yb - s * .32); g.closePath(); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.35)'; rrect(g, x - s * .4, yb - s * .94, s * .5, s * .1, s * .05); g.fill();
    }
    function drawObs(o, t) {
      const px = sx(o.x), u = hs;
      if (px < -u * 2.5 || px > V.w + u * 2.5) return;
      g.save();
      if (o.hit && o.k !== 'puddle') { g.translate(px, gy - u * .3 - (o.py || 0)); g.rotate(o.pr || 0); g.translate(-px, -(gy - u * .3)); g.globalAlpha = clamp(1.4 - (o.pt || 0) * 1.6, 0, 1); }
      else if (o.k !== 'puddle') shadow(px, o.w * u * .56, .32);
      if (o.k === 'block') toyBlock(px, gy, u * .6, BCOL[o.seed % 6], o.seed % 3);
      else if (o.k === 'wide') { toyBlock(px - u * .32, gy, u * .6, BCOL[o.seed % 6], o.seed % 3); toyBlock(px + u * .32, gy, u * .6, BCOL[(o.seed + 2) % 6], (o.seed + 1) % 3); }
      else if (o.k === 'tall') { toyBlock(px, gy, u * .62, BCOL[o.seed % 6], o.seed % 3); toyBlock(px + u * .04, gy - u * .6, u * .5, BCOL[(o.seed + 3) % 6], (o.seed + 2) % 3); }
      else if (o.k === 'puddle') {
        const rw = o.w * u * .5, rh = u * .13, cy = gy + u * .1;
        g.beginPath(); g.ellipse(px, cy, rw, rh, 0, 0, 7); g.ellipse(px - rw * .7, cy + rh * .3, rw * .34, rh * .7, 0, 0, 7); g.ellipse(px + rw * .66, cy - rh * .2, rw * .4, rh * .75, 0, 0, 7);
        const gr = g.createLinearGradient(0, cy - rh, 0, cy + rh); gr.addColorStop(0, '#9be0ff'); gr.addColorStop(1, '#3c8fe0'); g.fillStyle = gr; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#1f5fae'; g.stroke();
        g.fillStyle = gr; g.beginPath(); g.ellipse(px, cy, rw * .96, rh * .9, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.ellipse(px - rw * .2, cy - rh * .1, rw * .42, rh * .4, 0, 3.4, 5.4); g.stroke();
        const rp = (t * .8 + o.seed) % 1; g.globalAlpha = 1 - rp; g.beginPath(); g.ellipse(px + rw * .2, cy + rh * .1, rw * .5 * rp, rh * .5 * rp, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
      } else if (o.k === 'marble') {
        const r = u * .27, cy = gy - r, col = BCOL[o.seed % 6];
        const gr = g.createRadialGradient(px - r * .35, cy - r * .4, r * .1, px, cy, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.35, mix(col, '#ffffff', .35)); gr.addColorStop(1, mix(col, INK, .3));
        g.beginPath(); g.arc(px, cy, r, 0, 7); g.fillStyle = gr; g.fill();
        g.save(); g.clip(); g.translate(px, cy); g.rotate(o.rot); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = r * .22; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-r * .6, -r * .1); g.bezierCurveTo(-r * .2, -r * .7, r * .2, r * .7, r * .6, r * .1); g.stroke();
        g.strokeStyle = mix(col, INK, .45); g.lineWidth = r * .12; g.beginPath(); g.moveTo(-r * .5, r * .3); g.bezierCurveTo(-r * .1, -r * .3, r * .1, r * .9, r * .5, r * .5); g.stroke(); g.restore();
        g.beginPath(); g.arc(px, cy, r, 0, 7); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(px - r * .36, cy - r * .42, r * .2, r * .12, -.6, 0, 7); g.fill();
      } else if (o.k === 'car') {
        const col = BCOL[o.seed % 6], bw = u * 1.0, bh = u * .3, by = gy - u * .14 - bh + Math.sin(t * 30) * 1;
        /* wind-up key at the back (right side: it drives towards the hero) */
        g.save(); g.translate(px + bw * .5, by + bh * .3); g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = '#ffd43b'; g.fillRect(0, -2.5, u * .14, 5); g.strokeRect(0, -2.5, u * .14, 5);
        g.translate(u * .16, 0); g.scale(Math.cos(t * 9), 1); g.beginPath(); g.arc(0, -u * .1, u * .09, 0, 7); g.arc(0, u * .1, u * .09, 0, 7); g.fill(); g.stroke(); g.restore();
        g.fillStyle = mix(col, '#ffffff', .2); g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(px - bw * .2, by); g.quadraticCurveTo(px - bw * .14, by - u * .24, px + bw * .04, by - u * .24); g.lineTo(px + bw * .2, by - u * .24); g.quadraticCurveTo(px + bw * .32, by - u * .2, px + bw * .34, by); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#cfeaff'; g.beginPath(); g.moveTo(px - bw * .12, by - u * .02); g.quadraticCurveTo(px - bw * .08, by - u * .17, px + bw * .03, by - u * .17); g.lineTo(px + bw * .03, by - u * .02); g.closePath(); g.fill();
        const gr = g.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, mix(col, '#ffffff', .25)); gr.addColorStop(1, mix(col, INK, .3));
        rrect(g, px - bw / 2, by, bw, bh, bh * .45); g.fillStyle = gr; g.fill(); g.stroke();
        g.fillStyle = '#fff3bf'; g.beginPath(); g.arc(px - bw * .44, by + bh * .4, u * .06, 0, 7); g.fill(); g.lineWidth = 2; g.stroke();
        for (const wx of [-.28, .28]) { g.save(); g.translate(px + bw * wx, gy - u * .14); g.rotate(o.rot); g.beginPath(); g.arc(0, 0, u * .14, 0, 7); g.fillStyle = '#3b3470'; g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = '#ffe9a8'; g.fillRect(-u * .02, -u * .09, u * .04, u * .18); g.fillRect(-u * .09, -u * .02, u * .18, u * .04); g.restore(); }
      }
      g.restore();
    }
    function drawStar(st, t) {
      const px = sx(st.x); if (px < -30 || px > V.w + 30) return;
      const py = gy - st.y * hs + Math.sin(t * 3 + st.x) * hs * .05, r = hs * .2;
      const gl = g.createRadialGradient(px, py, 1, px, py, r * 2.2); gl.addColorStop(0, 'rgba(255,224,102,.45)'); gl.addColorStop(1, 'rgba(255,224,102,0)'); g.fillStyle = gl; g.beginPath(); g.arc(px, py, r * 2.2, 0, 7); g.fill();
      g.save(); g.translate(px, py); g.scale(Math.cos(t * 2.4 + st.x) * .25 + .85, 1);
      starPath(g, 0, 0, r, Math.sin(t * 2 + st.x) * .15); g.fillStyle = '#ffe066'; g.fill(); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#c98a00'; g.stroke();
      starPath(g, -r * .1, -r * .1, r * .4, 0); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); g.restore();
    }
    function drawFlag(t) {
      const px = sx(LEN); if (px > V.w + hs * 2) return;
      const ph = hs * 2.3, top = gy - ph;
      shadow(px, hs * .3, .3);
      g.fillStyle = '#fff8ea'; g.strokeStyle = INK; g.lineWidth = 3; rrect(g, px - hs * .05, top, hs * .1, ph, hs * .05); g.fill(); g.stroke();
      g.beginPath(); g.arc(px, top, hs * .1, 0, 7); g.fillStyle = '#ffd43b'; g.fill(); g.stroke();
      const fw = hs * 1.15, fh = hs * .75; g.beginPath(); g.moveTo(px + hs * .05, top + hs * .12);
      for (let i = 0; i <= 8; i++) g.lineTo(px + hs * .05 + fw * i / 8, top + hs * .12 + Math.sin(t * 5 + i * .8) * hs * .05 * (i / 8));
      for (let i = 8; i >= 0; i--) g.lineTo(px + hs * .05 + fw * i / 8, top + hs * .12 + fh + Math.sin(t * 5 + i * .8) * hs * .05 * (i / 8));
      g.closePath(); const gr = g.createLinearGradient(px, 0, px + fw, 0); gr.addColorStop(0, '#38d9a9'); gr.addColorStop(1, '#20b08a'); g.fillStyle = gr; g.fill(); g.lineJoin = 'round'; g.stroke();
      starPath(g, px + fw * .5, top + hs * .12 + fh * .5, fh * .3, Math.sin(t * 3) * .2); g.fillStyle = '#fff8ea'; g.fill();
      g.fillStyle = '#c98b4a'; rrect(g, px - hs * .22, gy - hs * .1, hs * .44, hs * .14, hs * .06); g.fill(); g.stroke();
    }
    function drawHero(t) {
      const u = hs, ih = u * 1.08, iw = ih * 216 / 240;
      let py = gy - y * u, rot = 0, sxk = 1, syk = 1, alpha = 1, px = hx;
      if (state === 'tumble') { const k = Math.min(1, stT / .8); rot = -spin; py -= Math.sin(k * Math.PI) * u * .7; px -= Math.sin(k * Math.PI * .5) * u * .25 * (1 - k) * 2; }
      else if (state === 'finish') { py -= Math.abs(Math.sin(stT * 9)) * u * .45; rot = Math.sin(stT * 9) * .12; }
      else if (onGround) { py -= Math.abs(Math.sin(step)) * u * .07; rot = .07 + Math.sin(step * 2) * .03; }
      else { rot = clamp(-vy * .018, -.2, .22); const st = clamp(Math.abs(vy) * .012, 0, .14); syk = 1 + st; sxk = 1 - st * .7; }
      if (squash > 0) { syk *= 1 - squash * .22; sxk *= 1 + squash * .2; }
      if (invuln > 0 && state === 'run') alpha = .55 + .35 * Math.sin(t * 22);
      const hgt = Math.max(0, (gy - py) / u);
      shadow(hx, u * .36 * (1 - Math.min(.5, hgt * .22)), .34 * (1 - Math.min(.6, hgt * .25)));
      g.save(); g.globalAlpha = alpha; g.translate(px, py); g.scale(sxk, syk); g.translate(0, -ih * .46); g.rotate(rot);
      if (ok(heroImg)) g.drawImage(heroImg, -iw / 2, -ih * .5, iw, ih);
      else { g.beginPath(); g.arc(0, 0, u * .4, 0, 7); g.fillStyle = '#4dabf7'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
      g.restore();
      for (const p of parts) if (p.k === 'dizzy') { const f = p.t / p.life, a = p.a + t * 7; g.globalAlpha = 1 - f; starPath(g, px + Math.cos(a) * u * .5, py - u * 1.05 + Math.sin(a) * u * .14, u * .11, a); g.fillStyle = '#ffe066'; g.fill(); g.globalAlpha = 1; }
    }
    function foreground() {
      const w = V.w, h = V.h, room = h - (gy + hs * .9); if (room < 26) return;
      const gap = hs * 9, off = (dist * hs * 1.7) % gap, s = Math.min(room * 1.5, hs * 1.5);
      g.fillStyle = 'rgba(18,12,48,.82)';
      for (let x = -off + gap * .6, i = 0; x < w + s * 2; x += gap, i++) {
        const k = (Math.floor((dist * hs * 1.7 + x) / gap) % 3 + 3) % 3;
        if (k === 0) { rrect(g, x, h - s * .62, s, s, s * .16); g.fill(); rrect(g, x + s * .7, h - s * .3, s * .7, s * .7, s * .12); g.fill(); }
        else if (k === 1) { g.beginPath(); g.arc(x + s * .5, h + s * .1, s * .62, 0, 7); g.fill(); }
        else { g.beginPath(); g.moveTo(x, h); g.lineTo(x + s * .45, h - s * .75); g.lineTo(x + s * .9, h); g.fill(); g.beginPath(); g.arc(x + s * .45, h - s * .75, s * .12, 0, 7); g.fill(); }
      }
    }

    function drawCue(t) {                                  // pulsing ring with a tapping finger: "tap now!"
      const u = hs, cx = clamp(hx + u * 2.3, u, V.w - u), cy = Math.max(56 + u * .95, gy - u * 2.45), p = (t * 1.7) % 1, tapY = Math.abs(Math.sin(t * 5.4)) * u * .16;
      g.save(); g.globalAlpha = cueA;
      const gl = g.createRadialGradient(cx, cy, 1, cx, cy, u * 1.1); gl.addColorStop(0, 'rgba(255,224,102,.5)'); gl.addColorStop(1, 'rgba(255,224,102,0)'); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, u * 1.1, 0, 7); g.fill();
      for (const q of [p, (p + .5) % 1]) { g.globalAlpha = cueA * (1 - q); g.strokeStyle = '#ffe066'; g.lineWidth = Math.max(4, u * .09); g.beginPath(); g.arc(cx, cy, u * (.34 + q * .6), 0, 7); g.stroke(); }
      g.globalAlpha = cueA; g.beginPath(); g.arc(cx, cy, u * .36, 0, 7); g.fillStyle = 'rgba(255,248,234,.92)'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffd43b'; g.stroke();
      const k = u * .9 / 24; g.translate(cx - 10.8 * k, cy - 1 * k + tapY); g.scale(k, k);
      g.fillStyle = '#fff8ea'; g.fill(HAND); g.lineWidth = 2.2; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(HAND);
      g.restore();
      /* a dotted hop over the thing to jump */
      if (cueOn) { const ox = sx(cueOn.x); g.save(); g.globalAlpha = cueA * .9; g.setLineDash([u * .12, u * .14]); g.lineCap = 'round'; g.lineWidth = Math.max(4, u * .07); g.strokeStyle = '#fff8ea';
        g.beginPath(); g.moveTo(hx + u * .3, gy - u * .9); g.quadraticCurveTo((hx + ox) / 2 + u * .3, gy - u * 2.6, ox + u * .9, gy - u * .5); g.stroke(); g.restore(); }
    }

    const stopLoop = loopRAF((dt, t) => {
      const w = V.w, h = V.h;
      if (!T0) T0 = t;
      stT += dt; squash = Math.max(0, squash - dt * 6); buffer -= dt; invuln -= dt;
      cueOn = cueTarget(); cueA = clamp(cueA + (cueOn ? dt * 8 : -dt * 6), 0, 1);
      if (cueOn) dt *= .3;                                               // slow motion while the "tap now" sign is up
      if (state === 'run') {
        speed = Math.min(SPEED, speed + SPEED * dt * 2.2);
        dist += speed * dt;
        if (onGround) {
          const before = Math.floor(step / Math.PI); step += dt * speed * 2.6;
          if (Math.floor(step / Math.PI) !== before) { dust(1, hx - hs * .2, gy); }
          if (buffer > 0) { if (cueOn) cueOn.cue = false; vy = JUMP_V; onGround = false; holdT = 0; buffer = 0; squash = 0; S.tone(300, .16, 'sine', .14, 0, 640); dust(4, hx, gy); }
        } else {
          const hold = holding && vy > 0 && holdT < HOLD_MAX; holdT += dt;
          vy -= (hold ? G_HOLD : G_FALL) * dt; y += vy * dt;
          if (y <= 0) { y = 0; vy = 0; onGround = true; squash = 1; dust(5, hx, gy); S.tone(140, .07, 'sine', .12, 0, 90); }
        }
        const range = (w - hx) / hs + .6;
        for (const o of obs) {
          if (o.hit) continue;
          if (o.mv) { if (!o.active && o.x - dist < range) o.active = true; if (o.active) { o.x -= o.mv * dt; o.rot -= (o.mv + speed) * dt * 3.4; } }
          if (invuln > 0) continue;
          const dx = Math.abs(o.x - dist);
          if (o.k === 'puddle') { if (y < .1 && dx < o.w / 2 - .2) bump(o); }
          else if (dx < o.w / 2 + .14 && y < o.h - .14) bump(o);
        }
        for (const st of stars) if (!st.got && Math.abs(st.x - dist) < .6 && Math.abs(st.y - (y + .5)) < .72) {
          st.got = true; got++; ctx.hud.set('Stars', String(got)); S.star(); sparkle(sx(st.x), gy - st.y * hs, 5);
        }
        ctx.hud.time(1 - dist / LEN);
        if (state === 'run' && dist >= LEN) { state = 'finish'; stT = 0; over = true; y = 0; onGround = true; S.bell(); sparkle(hx, gy - hs, 14); }
      } else if (state === 'tumble') {
        spin += dt * 7.85; if (y > 0) { vy -= G_FALL * dt; y = Math.max(0, y + vy * dt); }
        if (stT >= .8) {
          if (hearts <= 0) { over = true; state = 'end'; ctx.done({ win: false, score: got, sub: 'What a tumble! Have another go.' }); return; }
          state = 'run'; invuln = 1.5; y = 0; vy = 0; onGround = true; squash = 1;
        }
      } else if (state === 'finish') {
        if (Math.random() < dt * 14) sparkle(hx + rnd(-hs, hs * 1.5), gy - rnd(hs * .5, hs * 2.2), 1);
        if (stT >= 1.1) { state = 'end'; ctx.done({ win: true, score: got, stars: (FREE ? tumbles === 0 : hearts === 3) ? 3 : 2, msg: got ? `${got} stars on the way!` : '' }); return; }
      }
      for (const o of obs) if (o.hit && o.k !== 'puddle') { o.pt = (o.pt || 0) + dt; o.fy -= 24 * dt; o.py = (o.py || 0) + o.fy * hs * dt; o.pr = (o.pr || 0) + o.fr * dt; o.x += o.fx * dt; }
      obs = obs.filter(o => o.x > dist - 6 && !(o.hit && o.pt > 1));
      const scroll = state === 'run' ? speed * hs * dt : 0;
      for (const p of parts) { p.t += dt; if (p.vx !== undefined) { p.x += p.vx * dt - (p.world ? scroll : 0); p.y += p.vy * dt; if (p.k === 'spark') p.vy += 420 * dt; if (p.grav) p.vy += p.grav * dt; } }
      parts = parts.filter(p => p.t < p.life);

      wall(t); furniture(t); floor(t);
      drawFlag(t);
      for (const o of obs) if (o.k === 'puddle') drawObs(o, t);
      for (const st of stars) if (!st.got) drawStar(st, t);
      for (const o of obs) if (o.k !== 'puddle') drawObs(o, t);
      drawHero(t);
      for (const p of parts) {
        const f = p.t / p.life;
        if (p.k === 'dust') { g.globalAlpha = (1 - f) * .7; g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + f * .8), 0, 7); g.fill(); }
        else if (p.k === 'spark') { g.globalAlpha = 1 - f; starPath(g, p.x, p.y, p.r * (1 - f * .3), p.rot + f * 4); g.fillStyle = '#ffe066'; g.fill(); }
        g.globalAlpha = 1;
      }
      foreground();
      if (cueA > 0) drawCue(t);
      const vg = g.createRadialGradient(w / 2, h * .55, Math.min(w, h) * .4, w / 2, h * .55, Math.max(w, h) * .8); vg.addColorStop(0, 'rgba(10,8,40,0)'); vg.addColorStop(1, 'rgba(10,8,40,.42)');
      g.fillStyle = vg; g.fillRect(0, 0, w, h);
    });

    return {
      stop() { stopLoop(); over = true; cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); cv.removeEventListener('pointerleave', onUp); },
      resize() { V = fitCanvas(cv); g = V.g; layout(); },
      key(e) { if (isJumpKey(e)) { e.preventDefault(); if (!e.repeat) press(); } },
      keyup(e) { if (isJumpKey(e)) { e.preventDefault(); release(); } }
    };
  }
});
