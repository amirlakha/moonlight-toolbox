/* Dust Bunny Bop: fluffy dust bunnies pop up from behind cushions. Tap them to shoo them away; let sleepy toy friends snooze. */
registerGame({
  id: 'whack', name: 'Dust Bunny Bop', color: '#9775fa', maxLevel: 10,
  icon: `<svg viewBox="0 0 48 48"><path d="M16 20c-4-9-3-16 1-16s5 7 3 15M32 20c4-9 3-16-1-16s-5 7-3 15" fill="#fff8ea" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="28" r="13" fill="#fff8ea" stroke="${INK}" stroke-width="3"/><circle cx="19" cy="26" r="2.500" fill="${INK}"/><circle cx="29" cy="26" r="2.500" fill="${INK}"/><path d="M21 33q3 3 6 0" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/><path d="M4 44h40" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>`,
  hint: 'Bop the dust bunnies!',
  start(ctx) {
    const L = ctx.level;
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
    ctx.root.appendChild(cv);
    let V = fitCanvas(cv), g = V.g;

    /* ----- level set-up ----- */
    const nHoles = [4, 4, 5, 6, 6, 7, 8, 9, 9, 9][L - 1] || 9;
    const stay = Math.max(.95, 2.3 - L * .135);            // seconds a critter stays up: 2.17 .. .95
    const every = Math.max(.42, 1.1 - L * .068);           // seconds between pop-ups: 1.03 .. .42
    const maxUp = 1 + Math.floor(L / 3);                   // how many up at once: 1 .. 4
    const pFriend = L < 2 ? 0 : Math.min(.3, .04 + L * .026);   // sleepy-friend decoys: 0, 9% .. 30%
    const need = 10 + L * 2;                               // 12 .. 30
    const TIME = 50;
    const pool = (ctx.friends && ctx.friends.length ? ctx.friends : FRIENDS.slice(0, 5)).slice(0, 8);
    const imgs = pool.map(f => toyImage({ ...f, eyes: 'sleepy', mouth: 'smile' }, 180));   // fast asleep: closed eyes
    const ok = im => im && im.complete && im.naturalWidth;

    let got = 0, hearts = 3, left = TIME, over = false, endT = -1, endWin = false, spawnT = .7, lastHole = -1, friendRun = 0, shake = 0;
    let holes = Array.from({ length: nHoles }, (_, i) => ({ i, cx: 0, cy: 0, col: PALETTE[(i * 3 + L) % PALETTE.length], crit: null, squish: 0, pat: i % 3 }));
    let parts = [], S_ = 100, cellW = 100, cellH = 100, bg = null;
    ctx.hud.set('Bopped', `0/${need}`); ctx.hud.hearts(hearts, 3); ctx.hud.time(1);

    function layout() {
      const w = V.w, h = V.h, top = 58, aw = w - 16, ah = h - top - 8;
      let best = null;
      for (let c = 1; c <= nHoles; c++) {
        const r = Math.ceil(nHoles / c), s = Math.min(aw / c * .96, ah / r / 1.3);
        if (!best || s > best.s + .5) best = { c, r, s };
      }
      S_ = Math.min(best.s, 210); cellW = Math.min(aw / best.c, S_ * 1.25); cellH = Math.min(ah / best.r, S_ * 1.36);
      const gh = cellH * best.r, y0 = top + (ah - gh) / 2;
      holes.forEach((ho, i) => {
        const row = Math.floor(i / best.c), inRow = Math.min(best.c, nHoles - row * best.c), col = i - row * best.c;
        ho.cx = w / 2 + (col - (inRow - 1) / 2) * cellW; ho.cy = y0 + cellH * (row + .5) - S_ * .05;
      });
      paintBg();
    }

    function paintBg() {
      const w = V.w, h = V.h, d = V.d;
      bg = document.createElement('canvas'); bg.width = Math.round(w * d); bg.height = Math.round(h * d);
      const b = bg.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0);
      /* floorboards */
      let gr = b.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#221b52'); gr.addColorStop(1, '#3a2c6b');
      b.fillStyle = gr; b.fillRect(0, 0, w, h);
      const bw = clamp(w / 9, 46, 96);
      for (let x = 0, i = 0; x < w; x += bw, i++) {
        b.fillStyle = `rgba(255,255,255,${.02 + ((i * 5) % 3) * .018})`; b.fillRect(x + 1, 0, bw - 2, h);
        b.fillStyle = 'rgba(10,8,40,.35)'; b.fillRect(x, 0, 2, h);
        const jy = ((i * 173) % 100) / 100 * h; b.fillRect(x, jy, bw, 2);
      }
      /* the rug */
      const m = clamp(Math.min(w, h) * .03, 8, 22), rx = m + 10, ry = 50 + m * .3, rw = w - rx * 2, rh = h - ry - m;
      b.fillStyle = 'rgba(8,6,30,.4)'; rrect(b, rx + 3, ry + 6, rw, rh, 26); b.fill();
      /* tassels */
      b.strokeStyle = '#ffd9a0'; b.lineWidth = 3; b.lineCap = 'round';
      for (let y = ry + 22; y < ry + rh - 16; y += 13) { b.beginPath(); b.moveTo(rx, y); b.lineTo(rx - 10, y + 2); b.moveTo(rx + rw, y); b.lineTo(rx + rw + 10, y + 2); b.stroke(); }
      gr = b.createLinearGradient(0, ry, 0, ry + rh); gr.addColorStop(0, '#6c3fa8'); gr.addColorStop(1, '#49308f');
      b.fillStyle = gr; rrect(b, rx, ry, rw, rh, 24); b.fill(); b.lineWidth = 3; b.strokeStyle = INK; b.stroke();
      b.save(); rrect(b, rx, ry, rw, rh, 24); b.clip();
      b.lineWidth = Math.max(6, m * .6); b.strokeStyle = '#ff9f43'; rrect(b, rx + m * .9, ry + m * .9, rw - m * 1.8, rh - m * 1.8, 18); b.stroke();
      b.lineWidth = 2.5; b.strokeStyle = '#ffd43b'; b.setLineDash([2, 12]); b.lineCap = 'round'; rrect(b, rx + m * 1.7, ry + m * 1.7, rw - m * 3.4, rh - m * 3.4, 14); b.stroke(); b.setLineDash([]);
      /* woven moons and stars */
      const st = clamp(Math.min(w, h) / 5, 64, 120);
      for (let y = ry + st * .5, r = 0; y < ry + rh; y += st, r++) for (let x = rx + st * .5 + (r % 2 ? st / 2 : 0), c = 0; x < rx + rw; x += st, c++) {
        b.fillStyle = 'rgba(255,255,255,.07)';
        if ((r + c) % 2) { starPath(b, x, y, st * .16, .3); b.fill(); }
        else { b.beginPath(); b.arc(x, y, st * .15, .6, 5.2); b.arc(x + st * .07, y - st * .03, st * .12, 4.9, .9, true); b.fill(); }
      }
      /* moonlight through the window panes */
      b.globalAlpha = .1; b.fillStyle = '#ffe9a8'; b.transform(1, 0, -.45, 1, 0, 0);
      const px = w * .62 + h * .2, pw = Math.min(w * .22, 170), phh = rh * .42;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) rrect(b, px + i * (pw + 10), ry + rh * .08 + j * (phh + 10), pw, phh, 8), b.fill();
      b.restore();
      gr = b.createRadialGradient(w / 2, h * .55, Math.min(w, h) * .35, w / 2, h * .55, Math.max(w, h) * .8); gr.addColorStop(0, 'rgba(10,8,40,0)'); gr.addColorStop(1, 'rgba(10,8,40,.5)');
      b.fillStyle = gr; b.fillRect(0, 0, w, h);
    }

    /* ----- drawing: our own dust bunny, a grey fluff ball with ears ----- */
    function fluff(r, grow, t) {
      g.beginPath(); g.arc(0, 0, r * .86 + grow, 0, 7);
      for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + Math.sin(t * 3 + i) * .04; g.moveTo(Math.cos(a) * r * .8 + r * .3 + grow, Math.sin(a) * r * .8); g.arc(Math.cos(a) * r * .8, Math.sin(a) * r * .8, r * .3 + grow, 0, 7); }
    }
    function drawBunny(r, t, mood, seed) {
      const wig = Math.sin(t * 7 + seed) * .08;
      for (const sd of [-1, 1]) {                                       // ears
        g.save(); g.translate(sd * r * .42, -r * .7); g.rotate(sd * (.3 + wig * sd));
        g.beginPath(); g.ellipse(0, -r * .42, r * .21, r * .52, 0, 0, 7); g.fillStyle = '#b9bad6'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.ellipse(0, -r * .4, r * .1, r * .34, 0, 0, 7); g.fillStyle = '#f7a8c4'; g.fill();
        g.restore();
      }
      fluff(r, 2.5, t); g.fillStyle = INK; g.fill();
      const gr = g.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r * 1.15); gr.addColorStop(0, '#f1f1fb'); gr.addColorStop(.6, '#c3c4de'); gr.addColorStop(1, '#8d8eb6');
      fluff(r, 0, t); g.fillStyle = gr; g.fill();
      g.fillStyle = 'rgba(255,255,255,.5)'; for (const [x, y, s] of [[-.5, -.5, .12], [.55, .3, .09], [-.2, .62, .1]]) { g.beginPath(); g.arc(x * r, y * r, s * r, 0, 7); g.fill(); }
      g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round';        // head tuft
      g.beginPath(); g.moveTo(-r * .08, -r * .86); g.quadraticCurveTo(-r * .16, -r * 1.12, 0, -r * 1.08); g.moveTo(r * .06, -r * .88); g.quadraticCurveTo(r * .2, -r * 1.05, r * .24, -r * .96); g.stroke();
      if (mood === 'hit') {                                             // squeezed-shut eyes
        g.lineWidth = Math.max(3, r * .09); g.lineJoin = 'round';
        for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * r * .5, -r * .3); g.lineTo(sd * r * .22, -r * .14); g.lineTo(sd * r * .5, 0); g.stroke(); }
        g.beginPath(); g.ellipse(0, r * .32, r * .13, r * .16, 0, 0, 7); g.fillStyle = '#7a1f3d'; g.fill(); g.lineWidth = 2.5; g.stroke();
      } else {
        const look = Math.sin(t * 2.3 + seed) * r * .05;
        for (const sd of [-1, 1]) {
          g.beginPath(); g.ellipse(sd * r * .34, -r * .16, r * .22, r * .26, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
          g.beginPath(); g.arc(sd * r * .34 + look, -r * .12, r * .12, 0, 7); g.fillStyle = INK; g.fill();
          g.beginPath(); g.arc(sd * r * .34 + look + r * .04, -r * .18, r * .045, 0, 7); g.fillStyle = '#fff'; g.fill();
        }
        g.fillStyle = 'rgba(255,143,163,.6)'; g.beginPath(); g.arc(-r * .62, r * .2, r * .12, 0, 7); g.arc(r * .62, r * .2, r * .12, 0, 7); g.fill();
        g.fillStyle = '#f783ac'; g.beginPath(); g.ellipse(0, r * .14, r * .1, r * .07, 0, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
        g.lineWidth = 2.5; g.beginPath(); g.moveTo(-r * .16, r * .3); g.quadraticCurveTo(-r * .06, r * .42, 0, r * .28); g.quadraticCurveTo(r * .06, r * .42, r * .16, r * .3); g.stroke();
      }
    }
    function drawFriend(r, t, c) {
      const im = imgs[c.img], iw = r * 2.5, ih = iw * 240 / 216;
      g.save(); g.rotate(Math.sin(t * 1.4 + c.seed) * .09 + (c.state === 'oops' ? Math.sin(t * 40) * .12 : 0));
      if (ok(im)) g.drawImage(im, -iw / 2, -ih * .56, iw, ih);
      else { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#4dabf7'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
      g.restore();
      /* sleepy z z z drifting up beside the head */
      g.font = `800 ${Math.round(r * .5)}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      for (let i = 0; i < 3; i++) {
        const f = ((t * .55 + i / 3 + c.seed) % 1), zx = r * (.95 + f * .5 + Math.sin(f * 6 + i) * .08), zy = -r * (.5 + f * 1.0), sc = .6 + f * .6;
        g.save(); g.translate(zx, zy); g.scale(sc, sc); g.rotate(-.2); g.globalAlpha *= Math.sin(f * Math.PI);
        g.lineWidth = 5; g.strokeStyle = INK; g.strokeText('z', 0, 0); g.fillStyle = '#ffe9a8'; g.fillText('z', 0, 0); g.restore();
      }
    }
    function drawCushion(ho, s) {
      const cw = s * .9, ch = s * .44, col = ho.col, sq = ho.squish;
      g.save(); g.translate(0, s * .2 + ch / 2); g.scale(1 + sq * .08, 1 - sq * .16); g.translate(0, -ch / 2);
      g.fillStyle = 'rgba(8,6,30,.35)'; g.beginPath(); g.ellipse(0, ch * .96, cw * .52, ch * .2, 0, 0, 7); g.fill();
      const gr = g.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, mix(col, '#ffffff', .32)); gr.addColorStop(.5, col); gr.addColorStop(1, mix(col, INK, .38));
      /* plump pillow: corners pinched outward */
      const x0 = -cw / 2, x1 = cw / 2, p = ch * .16;
      g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(0, p * 1.2, x1, 0); g.quadraticCurveTo(x1 - p * 1.3, ch / 2, x1, ch); g.quadraticCurveTo(0, ch - p, x0, ch); g.quadraticCurveTo(x0 + p * 1.3, ch / 2, x0, 0); g.closePath();
      g.fillStyle = gr; g.fill(); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke();
      g.save(); g.clip();
      g.fillStyle = 'rgba(255,255,255,.22)';
      if (ho.pat === 0) for (let x = x0 + cw * .1; x < x1; x += cw * .2) g.fillRect(x, 0, cw * .08, ch);
      else if (ho.pat === 1) for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(x0 + cw * (.1 + (i % 5) * .2), ch * (.3 + Math.floor(i / 5) * .42) + (i % 2) * ch * .08, ch * .07, 0, 7); g.fill(); }
      else for (let i = 0; i < 4; i++) { starPath(g, x0 + cw * (.16 + i * .23), ch * (.36 + (i % 2) * .3), ch * .12, .2); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-cw * .18, ch * .2, cw * .26, ch * .1, -.06, 0, 7); g.fill();
      g.restore();
      g.beginPath(); g.arc(0, ch * .52, ch * .1, 0, 7); g.fillStyle = mix(col, INK, .25); g.fill(); g.lineWidth = 2.5; g.stroke();
      g.strokeStyle = 'rgba(34,28,77,.35)'; g.lineWidth = 2; g.lineCap = 'round';
      for (const a of [.5, 2.64, 3.9, 5.5]) { g.beginPath(); g.moveTo(Math.cos(a) * ch * .14, ch * .52 + Math.sin(a) * ch * .14); g.lineTo(Math.cos(a) * ch * .3, ch * .52 + Math.sin(a) * ch * .24); g.stroke(); }
      g.restore();
    }

    const hittable = c => c && (c.state === 'up' || c.state === 'rise') && c.rise > .3;
    function pop() {
      const upNow = holes.filter(h => h.crit).length;
      if (upNow >= maxUp) return false;
      const free = holes.filter(h => !h.crit && h.i !== lastHole);
      if (!free.length) return false;
      const ho = pick(free); lastHole = ho.i;
      const friendsUp = holes.filter(h => h.crit && h.crit.type === 'friend').length;
      const friend = Math.random() < pFriend && friendRun < 2 && friendsUp < Math.max(1, maxUp - 1);
      friendRun = friend ? friendRun + 1 : 0;
      ho.crit = { type: friend ? 'friend' : 'bunny', img: irnd(0, imgs.length - 1), state: 'rise', rise: 0, t: 0, stay: stay * rnd(.9, 1.1) * (friend ? 1.15 : 1), seed: rnd(0, 7), k: 0 };
      ho.squish = .7; S.tone(friend ? 330 : rnd(480, 560), .08, 'sine', .07, 0, friend ? 392 : 700);
      return true;
    }
    function puff(x, y, r) {
      for (let i = 0; i < 12; i++) { const a = rnd(0, 6.283), sp = rnd(40, 170); parts.push({ k: 'puff', x: x + Math.cos(a) * r * .3, y: y + Math.sin(a) * r * .3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50, r: rnd(r * .18, r * .38), t: 0, life: rnd(.4, .75) }); }
      for (let i = 0; i < 5; i++) parts.push({ k: 'spark', x, y, vx: rnd(-160, 160), vy: rnd(-260, -90), r: rnd(6, 11), t: 0, life: rnd(.5, .8), rot: rnd(0, 6) });
      parts.push({ k: 'ring', x, y, r: r * .8, t: 0, life: .3 });
    }
    function tapHole(ho) {
      const c = ho.crit; ho.squish = 1;
      if (!hittable(c)) { S.tap(); return; }
      const y = ho.cy + S_ * (.62 - .76 * c.rise);
      if (c.type === 'bunny') {
        c.state = 'hit'; c.k = 0; got++; puff(ho.cx, y, S_ * .27);
        S.pop(); S.whoosh(); S.tone(700 + (got % 5) * 60, .1, 'triangle', .1, .04);
        ctx.hud.set('Bopped', `${Math.min(got, need)}/${need}`);
        if (got >= need) { over = true; endWin = true; endT = .55; }
      } else {
        c.state = 'oops'; c.k = 0; hearts--; shake = 1; ctx.hud.hearts(hearts, 3);
        S.nope(); S.tone(260, .25, 'sine', .12, .08, 200);
        parts.push({ k: 'oops', x: ho.cx, y: y - S_ * .42, t: 0, life: .9 });
        if (hearts <= 0) { over = true; endWin = false; endT = .8; }
      }
    }
    const onDown = e => {
      e.preventDefault(); S.unlock();
      if (over) return;
      const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      let best = null, bd = 1e9;
      for (const ho of holes) { const dx = Math.abs(x - ho.cx) / (cellW / 2), dy = Math.abs(y - (ho.cy + S_ * .05)) / (cellH / 2); if (dx <= 1 && dy <= 1 && dx + dy < bd) { bd = dx + dy; best = ho; } }
      if (best) tapHole(best); else S.tap();
    };
    cv.addEventListener('pointerdown', onDown);

    layout();
    const stopLoop = loopRAF((dt, t) => {
      const w = V.w, h = V.h;
      if (!over) {
        left -= dt; ctx.hud.time(left / TIME);
        if (left <= 0) { over = true; ctx.done({ win: false, score: got, msg: `You shooed ${got} dust bunnies!` }); return; }
        spawnT -= dt; if (spawnT <= 0) spawnT = pop() ? every * rnd(.85, 1.15) : .1;
      } else if (endT > 0) {
        endT -= dt;
        if (endT <= 0) { ctx.done(endWin ? { win: true, score: got, stars: hearts === 3 && left / TIME > .3 ? 3 : 2 } : { win: false, score: got, sub: 'Shh! Let the sleepy toys snooze.' }); return; }
      }
      shake = Math.max(0, shake - dt * 3);
      for (const ho of holes) {
        ho.squish = Math.max(0, ho.squish - dt * 5);
        const c = ho.crit; if (!c) continue;
        c.t += dt;
        if (c.state === 'rise') { c.rise = Math.min(1, c.rise + dt / .2); if (c.rise >= 1) c.state = 'up'; }
        else if (c.state === 'up') { if (c.t > c.stay + .2) c.state = 'down'; }
        else if (c.state === 'down') { c.rise -= dt / .24; if (c.rise <= 0) ho.crit = null; }
        else if (c.state === 'hit') { c.k += dt / .28; if (c.k >= 1) ho.crit = null; }
        else if (c.state === 'oops') { c.k += dt / .5; if (c.k >= 1) c.state = 'down'; }
      }
      for (const p of parts) { p.t += dt; if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2.5; p.vy += (p.k === 'spark' ? 420 : 20) * dt; } }
      parts = parts.filter(p => p.t < p.life);

      g.save();
      if (shake > 0) g.translate(Math.sin(t * 50) * shake * 4, 0);
      g.drawImage(bg, 0, 0, w, h);
      const s = S_;
      for (const ho of holes) {
        g.save(); g.translate(ho.cx, ho.cy);
        /* dark hollow behind the cushion */
        const hg = g.createRadialGradient(0, s * .16, s * .05, 0, s * .16, s * .46); hg.addColorStop(0, 'rgba(8,6,30,.75)'); hg.addColorStop(1, 'rgba(8,6,30,0)');
        g.fillStyle = hg; g.beginPath(); g.ellipse(0, s * .16, s * .5, s * .2, 0, 0, 7); g.fill();
        const c = ho.crit;
        if (c) {
          const e = c.rise, ease = c.state === 'rise' ? 1 - Math.pow(1 - e, 3) * (1 - 1.6 * e * (1 - e)) : e;       // little overshoot on the way up
          const r = s * .27, y = s * .62 - ease * s * .76;
          g.save(); g.beginPath(); g.rect(-s * .7, -s * 1.2, s * 1.4, s * 1.2 + s * .3); g.clip();
          g.translate(0, y);
          if (c.state === 'hit') { const k = c.k; g.rotate(k * 5 * (c.seed > 3.5 ? 1 : -1)); g.scale(1 - k * .7, 1 - k * .7); g.globalAlpha = 1 - k * k; }
          const bob = 1 + Math.sin(t * 6 + c.seed) * .03;
          g.scale(2 - bob, bob);
          if (c.type === 'bunny') drawBunny(r, t, c.state === 'hit' ? 'hit' : '', c.seed); else drawFriend(r, t, c);
          g.restore();
        }
        drawCushion(ho, s);
        g.restore();
      }
      for (const p of parts) {
        const f = p.t / p.life;
        if (p.k === 'puff') { g.globalAlpha = (1 - f) * .85; g.fillStyle = '#d9daee'; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + f * .8), 0, 7); g.fill(); }
        else if (p.k === 'ring') { g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 5 * (1 - f) + 1; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + f), 0, 7); g.stroke(); }
        else if (p.k === 'spark') { g.globalAlpha = 1 - f; starPath(g, p.x, p.y, p.r * (1 - f * .3), p.rot + f * 4); g.fillStyle = '#ffe066'; g.fill(); }
        else if (p.k === 'oops') {
          const sc = Math.min(1, f * 6) * (1 + Math.sin(f * 20) * .05), r = clamp(s * .16, 16, 30);
          g.globalAlpha = clamp((1 - f) * 4, 0, 1); g.save(); g.translate(p.x, Math.max(74, p.y - f * 14)); g.scale(sc, sc);
          g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#fff8ea'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
          g.strokeStyle = '#ff6b6b'; g.lineWidth = Math.max(4, r * .26); g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * .52); g.lineTo(0, r * .08); g.stroke();
          g.fillStyle = '#ff6b6b'; g.beginPath(); g.arc(0, r * .5, r * .15, 0, 7); g.fill(); g.restore();
        }
        g.globalAlpha = 1;
      }
      g.restore();
    });

    return {
      stop() { stopLoop(); cv.removeEventListener('pointerdown', onDown); over = true; },
      resize() { V = fitCanvas(cv); g = V.g; layout(); },
      key(e) { if (over || e.repeat) return; const n = '123456789'.indexOf(e.key); if (n >= 0 && holes[n]) tapHole(holes[n]); }
    };
  }
});
