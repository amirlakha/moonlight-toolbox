/* Bubble Pop: bath-time bubbles float up; pop the kind shown in the picture panel at the top. */
registerGame({
  id: 'bubbles', name: 'Bubble Pop', color: '#4dabf7', maxLevel: 10,
  icon: `<svg viewBox="0 0 48 48"><circle cx="19" cy="27" r="14" fill="#fff8ea" stroke="${INK}" stroke-width="3"/><path d="M11 23a9 9 0 0 1 6-6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="13" r="7" fill="#fff8ea" stroke="${INK}" stroke-width="3"/><circle cx="38" cy="36" r="4.500" fill="#fff8ea" stroke="${INK}" stroke-width="3"/></svg>`,
  hint: 'Pop the ones shown!',
  start(ctx) {
    const L = ctx.level;
    const COLS = ['#f783ac', '#4dabf7', '#ffd43b', '#38d9a9', '#9775fa', '#ff9f43'];
    const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
    ctx.root.appendChild(cv);
    let V = fitCanvas(cv), g = V.g;

    /* ----- level set-up (smooth formulas) ----- */
    const nCol = clamp(2 + Math.floor(L / 2), 2, 6);                 // 2,3,3,4,4,5,5,6,6,6
    const cols = shuffle(COLS.map((c, i) => i)).slice(0, nCol);
    const need = 8 + Math.round(L * 1.8);                           // 10 .. 26
    const TIME = 45;
    const spawnEvery = Math.max(.36, .9 - L * .055);                 // .85s .. .36s
    const sizeF = 1.12 - L * .035;                                   // 1.085 .. .77
    const speedF = .10 + L * .014;                                   // fraction of height per second
    const plan = [['c'], ['c'], ['s'], ['c'], ['t'], ['c', 's'], ['c', 'c'], ['c', 't'], ['s', 't'], ['c', 's']][L - 1] || ['c'];
    let ci = 0;
    const targets = plan.map(k => k === 'c' ? { type: 'c', ci: cols[ci++] } : { type: k });
    const tCols = targets.filter(t => t.type === 'c').map(t => t.ci);
    const tStar = targets.some(t => t.type === 's'), tToy = targets.some(t => t.type === 't');
    const freeCols = cols.filter(c => !tCols.includes(c));
    const isTarget = b => tCols.includes(b.ci) || (tStar && b.content === 's') || (tToy && b.content === 't');
    /* star-shaped toys are left out so a friend in a bubble is never mistaken for a star bubble */
    let pool = (ctx.friends && ctx.friends.length ? ctx.friends : FRIENDS.slice(0, 5)).filter(f => f.shape !== 'star').slice(0, 8);
    if (!pool.length) pool = FRIENDS.filter(f => f.shape !== 'star').slice(0, 5);
    const imgs = pool.map(f => toyImage(f, 120));
    const ok = im => im && im.complete && im.naturalWidth;

    let got = 0, wrong = 0, left = TIME, over = false, endT = -1, spawnT = .2, combo = 0, comboT = 0, T = 0;
    let bubbles = [], parts = [], deco = [], R = 40, lanes = [], topY = 110, panel = { x: 0, y: 56, w: 100, h: 60 }, bg = null, pulse = 0;
    ctx.hud.set('Popped', `0/${need}`); ctx.hud.time(1);

    function layout() {
      const w = V.w, h = V.h, wide = w >= 640;
      R = clamp(Math.min(w, h) * .105, 30, 56) * sizeF;
      const ph = wide ? clamp(h * .17, 56, 78) : clamp(h * .13, 50, 78), pw = ph * (targets.length * 1.02 + .95) + 14;
      panel = { x: (w - pw) / 2, y: wide ? 4 : 56, w: pw, h: ph };
      topY = panel.y + panel.h + 6;
      const n = Math.max(2, Math.floor((w - 12) / (R * 2 + 10))), lw = (w - 12) / n;
      const old = lanes;
      lanes = Array.from({ length: n }, (_, i) => ({ x: 6 + lw * (i + .5), lw, last: old[i] ? old[i].last : null }));
      for (const b of bubbles) { b.lane = Math.min(b.lane, n - 1); b.r = R * b.rf; }
      deco = Array.from({ length: 16 }, () => ({ x: rnd(0, w), y: rnd(0, h), r: rnd(2, 6), v: rnd(10, 26), p: rnd(0, 7) }));
      paintBg();
    }
    function paintBg() {
      const w = V.w, h = V.h, d = V.d;
      bg = document.createElement('canvas'); bg.width = Math.round(w * d); bg.height = Math.round(h * d);
      const b = bg.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0);
      let gr = b.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#130f3a'); gr.addColorStop(.5, '#27306f'); gr.addColorStop(.85, '#1f6c8d'); gr.addColorStop(1, '#2aa3ad');
      b.fillStyle = gr; b.fillRect(0, 0, w, h);
      /* bathroom wall tiles, lit by the moon */
      const ts = clamp(Math.min(w, h) / 6.5, 44, 86), ox = ((w % ts) / 2) - ts;
      for (let y = -ts * .3, r = 0; y < h; y += ts, r++) for (let x = ox + (r % 2 ? ts / 2 : 0), c = 0; x < w; x += ts, c++) {
        const k = ((r * 7 + c * 13) % 5) / 5;
        b.fillStyle = `rgba(150,190,255,${.035 + k * .05})`; rrect(b, x + 3, y + 3, ts - 6, ts - 6, ts * .16); b.fill();
        b.fillStyle = 'rgba(255,255,255,.05)'; rrect(b, x + 7, y + 6, ts - 14, ts * .14, ts * .07); b.fill();
      }
      /* moon glow and a soft light shaft */
      const mx = w * .84, my = Math.max(118, h * .2), mr = clamp(Math.min(w, h) * .09, 22, 46);
      gr = b.createRadialGradient(mx, my, mr * .4, mx, my, mr * 5); gr.addColorStop(0, 'rgba(255,233,168,.38)'); gr.addColorStop(1, 'rgba(255,233,168,0)');
      b.fillStyle = gr; b.fillRect(0, 0, w, h);
      b.save(); b.globalAlpha = .07; b.fillStyle = '#ffe9a8'; b.beginPath(); b.moveTo(mx - mr, my); b.lineTo(mx + mr, my); b.lineTo(mx - w * .35, h); b.lineTo(mx - w * .75, h); b.closePath(); b.fill(); b.restore();
      gr = b.createRadialGradient(mx - mr * .3, my - mr * .3, 2, mx, my, mr); gr.addColorStop(0, '#fff6d5'); gr.addColorStop(1, '#ffd96b');
      b.fillStyle = gr; b.beginPath(); b.arc(mx, my, mr, 0, 7); b.fill();
      b.fillStyle = 'rgba(214,160,60,.35)'; for (const [dx, dy, s] of [[-.3, .2, .2], [.35, -.2, .14], [.15, .45, .1]]) { b.beginPath(); b.arc(mx + dx * mr, my + dy * mr, mr * s, 0, 7); b.fill(); }
      /* vignette */
      gr = b.createRadialGradient(w / 2, h * .55, Math.min(w, h) * .3, w / 2, h * .55, Math.max(w, h) * .75); gr.addColorStop(0, 'rgba(10,8,40,0)'); gr.addColorStop(1, 'rgba(10,8,40,.45)');
      b.fillStyle = gr; b.fillRect(0, 0, w, h);
    }

    function spawn() {
      const free = lanes.map((l, i) => i).filter(i => { const lb = lanes[i].last; return !lb || lb.dead || lb.y < V.h + R - R * 2.7; });
      if (!free.length) return false;
      const li = pick(free), lane = lanes[li];
      const onScreenT = bubbles.filter(isTarget).length;
      const wantT = onScreenT < 2 ? true : Math.random() < .45;
      let c, content = 'n';
      const decoContent = () => { const r = Math.random(); if (L >= 3 && !tStar && r < .15) return 's'; if (L >= 4 && !tToy && r > .85) return 't'; return 'n'; };
      if (wantT) {
        const t = pick(targets);
        if (t.type === 'c') { c = t.ci; content = decoContent(); }
        else { c = pick(cols); content = t.type; }
      } else { c = freeCols.length ? pick(freeCols) : pick(cols); content = decoContent(); if (!freeCols.length && isTarget({ ci: c, content })) return false; }
      const rf = rnd(.92, 1.08);
      const b = { lane: li, ci: c, content, rf, r: R * rf, y: V.h + R * 1.2, x: lane.x, v: rnd(.86, 1.14), ph: rnd(0, 7), fq: rnd(.7, 1.3), age: 0, wob: 0, dead: false, img: content === 't' ? irnd(0, imgs.length - 1) : -1 };
      lane.last = b; bubbles.push(b); return true;
    }

    function burst(b) {
      const col = COLS[b.ci];
      parts.push({ k: 'ring', x: b.x, y: b.y, r: b.r, life: .32, t: 0, col });
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + rnd(-.2, .2), s = rnd(90, 210); parts.push({ k: 'drop', x: b.x + Math.cos(a) * b.r * .7, y: b.y + Math.sin(a) * b.r * .7, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, r: rnd(2.5, 5.5), life: rnd(.35, .6), t: 0, col }); }
      for (let i = 0; i < 4; i++) parts.push({ k: 'spark', x: b.x + rnd(-b.r, b.r), y: b.y + rnd(-b.r, b.r), vx: rnd(-40, 40), vy: rnd(-110, -40), r: rnd(5, 9), life: rnd(.5, .8), t: 0, rot: rnd(0, 6) });
      if (b.content === 's') parts.push({ k: 'star', x: b.x, y: b.y, vx: rnd(-50, 50), vy: -300, r: b.r * .5, life: .9, t: 0, rot: 0 });
      if (b.content === 't') parts.push({ k: 'toy', x: b.x, y: b.y, vx: rnd(-70, 70), vy: -330, r: b.r, life: 1.3, t: 0, rot: 0, img: b.img, sp: rnd(-3, 3) });
    }

    const onDown = e => {
      if (e.isPrimary === false) return;
      e.preventDefault(); S.unlock();
      if (over) return;
      const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      let best = null, bd = 1e9;
      for (const b of bubbles) {
        if (b.y < topY - b.r * .2) continue;
        const d = Math.hypot(b.x - x, b.y - y), reach = b.r + 14;
        if (d > reach) continue;
        const score = d / reach - (isTarget(b) ? .6 : 0);            // overlapping bubbles: favour the wanted kind
        if (score < bd) { bd = score; best = b; }
      }
      if (!best) { parts.push({ k: 'ring', x, y, r: 8, life: .25, t: 0, col: '#ffffff' }); S.tap(); return; }
      if (isTarget(best)) {
        best.dead = true; bubbles.splice(bubbles.indexOf(best), 1); burst(best);
        got++; combo = comboT > 0 ? combo + 1 : 0; comboT = 1.2; pulse = 1;
        S.pop(); S.tone(620 + Math.min(combo, 8) * 70, .12, 'triangle', .1, .03);
        if (best.content === 't') S.giggle(); else if (best.content === 's') S.star();
        ctx.hud.set('Popped', `${Math.min(got, need)}/${need}`);
        if (got >= need) { over = true; endT = .5; }
      } else { best.wob = 1; wrong++; S.nope(); }
    };
    cv.addEventListener('pointerdown', onDown);

    function drawBubble(x, y, r, ci, content, img, t, alpha, sx, sy) {
      const col = COLS[ci];
      g.save(); g.translate(x, y); g.scale(sx, sy); g.globalAlpha = alpha;
      const gr = g.createRadialGradient(-r * .32, -r * .36, r * .08, 0, 0, r);
      gr.addColorStop(0, 'rgba(255,255,255,.62)'); gr.addColorStop(.45, rgba(col, .34)); gr.addColorStop(.86, rgba(col, .72)); gr.addColorStop(1, rgba(col, .95));
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
      if (content === 's') {
        g.save(); g.rotate(Math.sin(t * 2 + x) * .25);
        starPath(g, 0, r * .04, r * .56, 0); g.fillStyle = '#ffe066'; g.fill(); g.lineWidth = Math.max(2, r * .08); g.lineJoin = 'round'; g.strokeStyle = '#c98a00'; g.stroke();
        starPath(g, -r * .06, -r * .04, r * .22, 0); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
        g.restore();
      } else if (content === 't' && ok(imgs[img])) {
        const iw = r * 1.42, ih = iw * 240 / 216;
        g.save(); g.rotate(Math.sin(t * 1.6 + y * .01) * .12); g.drawImage(imgs[img], -iw / 2, -ih / 2 + r * .02, iw, ih); g.restore();
      }
      g.lineWidth = Math.max(2, r * .075); g.strokeStyle = mix(col, '#ffffff', .45); g.beginPath(); g.arc(0, 0, r - g.lineWidth / 2, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineCap = 'round'; g.lineWidth = Math.max(2.5, r * .11);
      g.beginPath(); g.arc(0, 0, r * .7, Math.PI * 1.08, Math.PI * 1.42); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(-r * .2, -r * .68, r * .07, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(r * .42, r * .5, r * .17, r * .09, -.7, 0, 7); g.fill();
      g.restore();
    }

    function drawPanel(t) {
      const p = panel, s = 1 + pulse * .08;
      g.save(); g.translate(p.x + p.w / 2, p.y + p.h / 2); g.scale(s, s); g.translate(-p.w / 2, -p.h / 2);
      g.fillStyle = 'rgba(10,8,40,.35)'; rrect(g, 2, 5, p.w, p.h, p.h * .42); g.fill();
      const gr = g.createLinearGradient(0, 0, 0, p.h); gr.addColorStop(0, '#fffdf4'); gr.addColorStop(1, '#ffe9bd');
      g.fillStyle = gr; rrect(g, 0, 0, p.w, p.h, p.h * .42); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      /* a tapping finger with pop lines: "tap these" without words */
      const fx = p.h * .52, fy = p.h * .5, u = p.h * .3, bobk = Math.sin(t * 5) * u * .1;
      g.strokeStyle = '#ff6b6b'; g.lineWidth = Math.max(2.5, u * .16); g.lineCap = 'round';
      for (const a of [-2.3, -1.57, -.84]) { g.beginPath(); g.moveTo(fx + Math.cos(a) * u * .75, fy - u * .35 + Math.sin(a) * u * .75); g.lineTo(fx + Math.cos(a) * u * 1.15, fy - u * .35 + Math.sin(a) * u * 1.15); g.stroke(); }
      g.save(); g.translate(fx, fy + bobk);
      g.fillStyle = '#ffd43b'; g.strokeStyle = INK; g.lineWidth = Math.max(2, u * .14); g.lineJoin = 'round';
      rrect(g, -u * .26, -u * .5, u * .52, u * 1.1, u * .26); g.fill(); g.stroke();
      rrect(g, -u * .62, u * .12, u * 1.24, u * .92, u * .34); g.fill(); g.stroke();
      g.fillStyle = '#ffd43b'; g.fillRect(-u * .2, u * .1, u * .4, u * .3);
      g.restore();
      const br = p.h * .36;
      targets.forEach((tg, i) => {
        const cx = p.h * .95 + br + 6 + i * p.h * 1.02, cy = p.h * .5 + Math.sin(t * 2.4 + i * 1.7) * 2;
        if (tg.type === 'c') drawBubble(cx, cy, br, tg.ci, 'n', -1, t, 1, 1, 1);
        else {
          /* any colour counts: show a shimmering rainbow-rimmed bubble with the thing inside */
          const cyc = COLS[Math.floor(t * 1.2 + i) % COLS.length];
          g.save(); g.translate(cx, cy);
          const gg = g.createRadialGradient(-br * .3, -br * .35, br * .08, 0, 0, br); gg.addColorStop(0, 'rgba(255,255,255,.9)'); gg.addColorStop(.7, 'rgba(206,226,255,.75)'); gg.addColorStop(1, rgba(cyc, .9));
          g.fillStyle = gg; g.beginPath(); g.arc(0, 0, br, 0, 7); g.fill();
          g.lineWidth = 3; g.strokeStyle = mix(cyc, INK, .2); g.stroke();
          if (tg.type === 's') { starPath(g, 0, br * .04, br * .6, Math.sin(t * 2) * .2); g.fillStyle = '#ffd43b'; g.fill(); g.lineWidth = 2.5; g.lineJoin = 'round'; g.strokeStyle = '#c98a00'; g.stroke(); }
          else { const im = imgs[Math.floor(t * .8) % imgs.length]; if (ok(im)) { const iw = br * 1.45; g.drawImage(im, -iw / 2, -iw * 240 / 216 / 2, iw, iw * 240 / 216); } }
          g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineCap = 'round'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, br * .7, Math.PI * 1.08, Math.PI * 1.42); g.stroke();
          g.restore();
        }
      });
      g.restore();
    }

    function drawWater(t) {
      const w = V.w, h = V.h, base = h - clamp(h * .09, 22, 60);
      for (let k = 0; k < 2; k++) {
        g.beginPath(); g.moveTo(0, h);
        for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, base + k * 9 + Math.sin(x * .022 + t * (1.3 + k * .5) + k * 2) * 5);
        g.lineTo(w, h); g.closePath();
        const gr = g.createLinearGradient(0, base, 0, h); gr.addColorStop(0, k ? 'rgba(120,225,235,.55)' : 'rgba(90,190,225,.4)'); gr.addColorStop(1, 'rgba(30,110,160,.75)');
        g.fillStyle = gr; g.fill();
      }
      /* foam mounds */
      const fr = clamp(h * .035, 11, 22), n = Math.ceil(w / (fr * 1.5)) + 1;
      for (let i = 0; i < n; i++) {
        const x = i * fr * 1.5, y = base + 6 + Math.sin(i * 1.9) * fr * .3 + Math.sin(t * 1.5 + i) * 2.5, r = fr * (.8 + ((i * 37) % 10) / 22);
        g.fillStyle = 'rgba(190,220,255,.9)'; g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - r * .12, y - r * .12, r * .82, 0, 7); g.fill();
      }
    }

    layout();
    const stopLoop = loopRAF((dt, t) => {
      T = t;
      const w = V.w, h = V.h;
      if (!over) {
        left -= dt; ctx.hud.time(left / TIME);
        if (left <= 0) { over = true; ctx.done({ win: false, score: got, msg: `You popped ${got}!` }); return; }
        spawnT -= dt; if (spawnT <= 0) spawnT = spawn() ? spawnEvery * rnd(.85, 1.15) : .12;
      } else if (endT > 0) { endT -= dt; if (endT <= 0) { ctx.done({ win: true, score: got, stars: wrong <= 2 && left / TIME > .3 ? 3 : 2 }); return; } }
      comboT -= dt; pulse = Math.max(0, pulse - dt * 4);
      const vy = h * speedF;
      for (const b of bubbles) {
        b.age += dt; b.y -= vy * b.v * dt; b.wob = Math.max(0, b.wob - dt * 2.2);
        const lane = lanes[b.lane], amp = Math.max(4, lane.lw / 2 - b.r + 4);
        b.x = clamp(lane.x + Math.sin(t * b.fq + b.ph) * amp + Math.sin(t * 34) * b.wob * 7, b.r * .7, w - b.r * .7);
        if (b.y < topY - b.r * 1.2) b.dead = true;
      }
      bubbles = bubbles.filter(b => !b.dead);
      for (const p of parts) { p.t += dt; if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.k === 'spark' ? 60 : 620) * dt; } if (p.sp) p.rot += p.sp * dt; }
      parts = parts.filter(p => p.t < p.life);

      g.drawImage(bg, 0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.16)';
      for (const d of deco) { d.y -= d.v * dt; if (d.y < -8) { d.y = h + 8; d.x = rnd(0, w); } g.beginPath(); g.arc(d.x + Math.sin(t + d.p) * 6, d.y, d.r, 0, 7); g.fill(); }
      for (const b of bubbles) {
        const grow = Math.min(1, b.age * 4), br = Math.sin(t * 2.6 + b.ph) * .045, wv = Math.sin(t * 30) * b.wob * .1;
        const fade = clamp((b.y - (topY - b.r * 1.2)) / (b.r * 1.6), 0, 1);
        drawBubble(b.x, b.y, b.r * grow, b.ci, b.content, b.img, t, fade, 1 + br + wv, 1 - br - wv);
      }
      drawWater(t);
      for (const p of parts) {
        const f = p.t / p.life;
        if (p.k === 'ring') { g.globalAlpha = 1 - f; g.strokeStyle = mix(p.col, '#ffffff', .5); g.lineWidth = 4 * (1 - f) + 1; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + f * .7), 0, 7); g.stroke(); }
        else if (p.k === 'drop') { g.globalAlpha = 1 - f * f; g.fillStyle = mix(p.col, '#ffffff', .35); g.beginPath(); g.arc(p.x, p.y, p.r * (1 - f * .5), 0, 7); g.fill(); }
        else if (p.k === 'spark') { g.globalAlpha = 1 - f; g.fillStyle = '#fff6c9'; g.save(); g.translate(p.x, p.y); g.rotate(p.rot + f * 3); const r = p.r * (1 - f * .4); g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(0, 0, r, 0); g.quadraticCurveTo(0, 0, 0, r); g.quadraticCurveTo(0, 0, -r, 0); g.quadraticCurveTo(0, 0, 0, -r); g.fill(); g.restore(); }
        else if (p.k === 'star') { g.globalAlpha = 1 - f * f; starPath(g, p.x, p.y, p.r * (1 + f * .6), f * 5); g.fillStyle = '#ffe066'; g.fill(); g.lineWidth = 2.5; g.lineJoin = 'round'; g.strokeStyle = '#c98a00'; g.stroke(); }
        else if (p.k === 'toy' && ok(imgs[p.img])) { g.globalAlpha = clamp((1 - f) * 3, 0, 1); const iw = p.r * 1.6; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.drawImage(imgs[p.img], -iw / 2, -iw * 240 / 216 / 2, iw, iw * 240 / 216); g.restore(); }
        g.globalAlpha = 1;
      }
      drawPanel(t);
    });

    return {
      stop() { stopLoop(); cv.removeEventListener('pointerdown', onDown); over = true; },
      resize() { const oh = V.h; V = fitCanvas(cv); g = V.g; for (const b of bubbles) b.y *= V.h / oh; layout(); }
    };
  }
});
