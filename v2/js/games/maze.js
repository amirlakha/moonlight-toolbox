/* Marble Maze: roll a glass marble through a wooden toy maze to a waiting friend, picking up stars on the way. */
(() => {
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];            // 0 = north, 1 = east, 2 = south, 3 = west; open-side bit = 1 << d
  const RAD = .27, WT = .075, LIM = RAD + WT;               // marble radius and wall half-thickness, in cells: corridors stay wide
  const imgOk = im => im && im.complete && im.naturalWidth > 0;

  function bfs(open, cols, rows, from) {
    const dist = new Int16Array(cols * rows).fill(-1), par = new Int16Array(cols * rows).fill(-1), q = [from]; dist[from] = 0;
    for (let h = 0; h < q.length; h++) {
      const cur = q[h], c = cur % cols, r = (cur - c) / cols;
      for (let d = 0; d < 4; d++) if (open[cur] & (1 << d)) { const n = (r + DY[d]) * cols + c + DX[d]; if (dist[n] < 0) { dist[n] = dist[cur] + 1; par[n] = cur; q.push(n); } }
    }
    return { dist, par };
  }
  /* A perfect maze (recursive backtracker) shaped like the free screen space, with a start, a far-away friend and three stars. */
  function gen(level, aspect, maxCols, maxRows) {
    level = clamp(level, 1, 10);
    const N = Math.round(20 + (level - 1) * 88 / 9), a = clamp(aspect || .75, .7, 3.4);
    let cols = clamp(Math.round(Math.sqrt(N * a)), 3, 20), rows = Math.max(3, Math.round(N / cols));
    if (cols * (rows + 1) <= N * 1.250 && Math.abs(cols / (rows + 1) - a) < Math.abs(cols / rows - a)) rows++;   // closer to the shape of the screen: the board fills it better
    /* on a very small screen, trim the grid so that corridors never get narrower than a small finger can steer */
    if (maxRows && rows > maxRows) { rows = Math.max(3, maxRows); cols = clamp(Math.round(N / rows), 3, Math.min(20, maxCols || 20)); }
    if (maxCols && cols > maxCols) { cols = Math.max(3, maxCols); rows = clamp(Math.round(N / cols), 3, maxRows || 99); }
    const open = new Uint8Array(cols * rows), seen = new Uint8Array(cols * rows);
    const stack = [irnd(0, cols * rows - 1)]; seen[stack[0]] = 1;
    while (stack.length) {
      const cur = stack[stack.length - 1], c = cur % cols, r = (cur - c) / cols;
      const d = shuffle([0, 1, 2, 3]).find(k => { const x = c + DX[k], y = r + DY[k]; return x >= 0 && y >= 0 && x < cols && y < rows && !seen[y * cols + x]; });
      if (d == null) { stack.pop(); continue; }
      const n = (r + DY[d]) * cols + c + DX[d]; open[cur] |= 1 << d; open[n] |= 1 << ((d + 2) % 4); seen[n] = 1; stack.push(n);
    }
    const start = pick([0, cols - 1, (rows - 1) * cols, rows * cols - 1]);
    const A = bfs(open, cols, rows, start); let goal = start;
    for (let i = 0; i < cols * rows; i++) if (A.dist[i] > A.dist[goal]) goal = i;
    const path = []; for (let k = goal; k !== -1; k = A.par[k]) path.unshift(k);
    /* stars: early levels put them all on the way; later levels hide one or two just up a side passage */
    const onPath = new Uint8Array(cols * rows); path.forEach(i => { onPath[i] = 1; });
    const offWanted = level <= 3 ? 0 : level <= 6 ? 1 : 2, maxDepth = 1 + Math.floor(level / 3), stars = [];
    if (offWanted) {
      const depth = new Int16Array(cols * rows).fill(-1), q = path.slice(); path.forEach(i => { depth[i] = 0; });
      const root = new Int16Array(cols * rows).fill(-1); path.forEach((i, k) => { root[i] = k; });
      for (let h = 0; h < q.length; h++) { const cur = q[h], c = cur % cols, r = (cur - c) / cols; for (let d = 0; d < 4; d++) if (open[cur] & (1 << d)) { const n = (r + DY[d]) * cols + c + DX[d]; if (depth[n] < 0) { depth[n] = depth[cur] + 1; root[n] = root[cur]; q.push(n); } } }
      const cand = shuffle(Array.from({ length: cols * rows }, (_, i) => i).filter(i => depth[i] >= 1 && depth[i] <= maxDepth)).sort((x, y) => depth[y] - depth[x]);
      for (const i of cand) { if (stars.length >= offWanted) break; if (stars.every(s => Math.abs(root[s] - root[i]) >= 2)) stars.push(i); }
    }
    const inner = path.slice(1, -1), need = 3 - stars.length;
    for (let k = 0; k < need; k++) {
      let i = inner[clamp(Math.round((k + 1) * inner.length / (need + 1)) - 1, 0, inner.length - 1)];
      if (i == null || stars.includes(i)) i = inner.find(j => !stars.includes(j));
      if (i == null) i = Array.from({ length: cols * rows }, (_, j) => j).find(j => j !== start && j !== goal && !stars.includes(j));
      stars.push(i);
    }
    return { cols, rows, open, start, goal, stars, path };
  }
  /* wall centre-lines as segments [x0, y0, x1, y1] in cell units */
  function wallSegs(m) {
    const segs = [], { cols, rows, open } = m;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const o = open[r * cols + c];
      if (!(o & 1)) segs.push([c, r, c + 1, r]);
      if (!(o & 8)) segs.push([c, r, c, r + 1]);
      if (r === rows - 1) segs.push([c, rows, c + 1, rows]);
      if (c === cols - 1) segs.push([cols, r, cols, r + 1]);
    }
    return segs;
  }
  /* Push a marble at (x, y) out of every wall it overlaps. Pushing straight along the wall's normal keeps all sideways motion, so it slides. */
  function resolve(segs, p) {
    for (let it = 0; it < 4; it++) {
      let hit = false;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (p.x < Math.min(s[0], s[2]) - LIM || p.x > Math.max(s[0], s[2]) + LIM || p.y < Math.min(s[1], s[3]) - LIM || p.y > Math.max(s[1], s[3]) + LIM) continue;
        const vx = s[2] - s[0], vy = s[3] - s[1], u = clamp(((p.x - s[0]) * vx + (p.y - s[1]) * vy) / (vx * vx + vy * vy), 0, 1);
        const qx = s[0] + vx * u, qy = s[1] + vy * u; let dx = p.x - qx, dy = p.y - qy; const d = Math.hypot(dx, dy);
        if (d >= LIM) continue;
        if (d < 1e-6) { dx = -vy; dy = vx; const l = Math.hypot(dx, dy) || 1; p.x = qx + dx / l * LIM; p.y = qy + dy / l * LIM; }
        else { p.x = qx + dx / d * LIM; p.y = qy + dy / d * LIM; }
        hit = true;
      }
      if (!hit) break;
    }
  }
  /* Move toward (tx, ty) by at most maxStep, in small sub-steps so the marble can never tunnel through a wall. */
  function moveToward(segs, p, tx, ty, maxStep) {
    const dx = tx - p.x, dy = ty - p.y, dist = Math.hypot(dx, dy); if (dist < 1e-5) return;
    const step = Math.min(dist, maxStep), n = Math.max(1, Math.ceil(step / .06));
    for (let i = 0; i < n; i++) { p.x += dx / dist * step / n; p.y += dy / dist * step / n; resolve(segs, p); }
  }

  registerGame({
    id: 'maze', name: 'Marble Maze', color: '#4dabf7', maxLevel: 10,
    icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="5" y="5" width="38" height="38" rx="7" fill="#fff8ea"/><path d="M17 5v14h10M31 43V29H17M5 31h4M39 17h4" fill="none"/><circle cx="34" cy="13" r="5" fill="#4dabf7"/></svg>`,
    hint: 'Roll to your friend!',
    start(ctx) {
      const root = ctx.root, level = clamp(ctx.level, 1, 10);
      const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
      root.appendChild(cv);
      let V = fitCanvas(cv), g = V.g;
      const TOP = 54;
      const SMALL = Math.min(V.w, V.h) < 500;                                 // a phone: corridors must never be narrower than 46 px between the walls
      const fw = V.w - 32, fh = Math.max(40, V.h - TOP - 28), MINC = SMALL ? Math.ceil(46 / (1 - 2 * WT)) + 1 : 38;
      const M = gen(level, fw / fh, Math.floor(fw / MINC), Math.floor(fh / MINC)), { cols, rows } = M, segs = wallSegs(M);
      const friend = pick(ctx.friends.filter(f => f !== ctx.hero && f.name !== ctx.hero.name)) || ctx.friends[0] || ctx.hero;
      const heroImg = toyImage(ctx.hero, 160), friendImg = toyImage(friend, 240);
      const wallCol = ['#ff6b6b', '#4dabf7', '#38d9a9', '#9775fa', '#ff9f43', '#f783ac'][level % 6];
      const cc = i => [(i % cols) + .5, Math.floor(i / cols) + .5];
      const mar = { x: cc(M.start)[0], y: cc(M.start)[1] }, goalC = cc(M.goal);
      const stars = M.stars.map(i => ({ i, x: cc(i)[0], y: cc(i)[1], got: false, ph: Math.random() * 6 }));
      let cell = 40, ox = 0, oy = 0, tr = false, fr = 10, bg = null, vw = 0, vh = 0, camX = 0, camY = 0;
      let drag = null, got = 0, mode = 'play', winT = 0, over = false, roll = 0, rollDir = 0, bumpT = 0, moved = 0, sparkT = 0;
      const keys = new Set(), parts = [];
      /* board space -> picture space (vscr), and -> screen (scr: the camera only moves if a rotated screen is too small for the whole maze) */
      const vscr = (lx, ly) => tr ? [ox + ly * cell, oy + lx * cell] : [ox + lx * cell, oy + ly * cell];
      const scr = (lx, ly) => { const p = vscr(lx, ly); p[0] -= camX; p[1] -= camY; return p; };
      const unscr = (sx, sy) => tr ? [(sy + camY - oy) / cell, (sx + camX - ox) / cell] : [(sx + camX - ox) / cell, (sy + camY - oy) / cell];

      function layout() {
        V = fitCanvas(cv); g = V.g;
        const w = V.w, h = V.h, W = w - 12, H = h - TOP - 8;
        const f = n => clamp(n * .2, 7, 16);
        let ca = Math.min(W / cols, H / rows), cb = Math.min(W / rows, H / cols);
        ca = Math.min((W - 2 * f(ca)) / cols, (H - 2 * f(ca)) / rows); cb = Math.min((W - 2 * f(cb)) / rows, (H - 2 * f(cb)) / cols);
        tr = cb > ca * 1.02; cell = clamp(tr ? cb : ca, SMALL ? MINC - 1 : 30, Math.min(w, h) >= 560 ? 160 : 112); fr = f(cell);
        const bw = (tr ? rows : cols) * cell, bh = (tr ? cols : rows) * cell;
        vw = Math.max(w, bw + 2 * fr + 12); vh = Math.max(h, TOP + bh + 2 * fr + 12);   // bigger than the screen only when the maze cannot fit at a playable size
        ox = (vw - bw) / 2; oy = TOP + (vh - TOP - 8 - bh) / 2;
        camera(1);
        paintBg(bw, bh);
      }
      function camera(k) {
        const [mx, my] = vscr(mar.x, mar.y), tx = clamp(mx - V.w / 2, 0, vw - V.w), ty = clamp(my - (TOP + V.h) / 2, 0, vh - V.h);
        camX += (tx - camX) * k; camY += (ty - camY) * k;
      }
      function paintBg(bw, bh) {
        const w = vw, h = vh, d = V.d;
        bg = document.createElement('canvas'); bg.width = Math.round(w * d); bg.height = Math.round(h * d);
        const b = bg.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0);
        let gr = b.createLinearGradient(0, 0, w * .25, h); gr.addColorStop(0, '#15113a'); gr.addColorStop(.6, '#2b2569'); gr.addColorStop(1, '#3f358e');
        b.fillStyle = gr; b.fillRect(0, 0, w, h);
        let sd = 11; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
        for (let i = 0; i < 30; i++) { const x = R() * w, y = R() * h, r = 8 + R() * 30, col = ['255,233,168', '151,117,250', '77,171,247', '56,217,169'][i % 4]; gr = b.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},.12)`); gr.addColorStop(1, `rgba(${col},0)`); b.fillStyle = gr; b.fillRect(x - r, y - r, r * 2, r * 2); }
        b.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 26; i++) { starPath(b, R() * w, R() * h, 1.5 + R() * 2.5, R() * 3); b.fill(); }
        /* wooden tray */
        const X = ox - fr, Y = oy - fr, Wd = bw + 2 * fr, Hd = bh + 2 * fr, rad = fr + 8;
        b.save(); b.shadowColor = 'rgba(4,2,26,.6)'; b.shadowBlur = 22; b.shadowOffsetY = 9;
        gr = b.createLinearGradient(X, Y, X + Wd, Y + Hd); gr.addColorStop(0, '#d9a066'); gr.addColorStop(.5, '#b97b3d'); gr.addColorStop(1, '#94592a');
        b.fillStyle = gr; rrect(b, X, Y, Wd, Hd, rad); b.fill(); b.restore();
        b.strokeStyle = 'rgba(70,35,10,.7)'; b.lineWidth = 2; rrect(b, X, Y, Wd, Hd, rad); b.stroke();
        b.strokeStyle = 'rgba(255,235,200,.45)'; b.lineWidth = 2; b.beginPath(); b.moveTo(X + 3, Y + Hd - rad); b.lineTo(X + 3, Y + rad); b.quadraticCurveTo(X + 3, Y + 3, X + rad, Y + 3); b.lineTo(X + Wd - rad, Y + 3); b.stroke();
        /* floor: pale wood with grain */
        b.save(); rrect(b, ox - 1, oy - 1, bw + 2, bh + 2, 6); b.clip();
        gr = b.createLinearGradient(ox, oy, ox + bw, oy + bh); gr.addColorStop(0, '#fbe6bd'); gr.addColorStop(1, '#ecc68c');
        b.fillStyle = gr; b.fillRect(ox - 1, oy - 1, bw + 2, bh + 2);
        b.lineWidth = 1.2;
        for (let i = 0; i < Math.round(bh / 7); i++) { const y = oy + R() * bh, x = ox + R() * bw * .8 - bw * .1, len = bw * (.2 + R() * .5); b.strokeStyle = `rgba(160,105,50,${.07 + R() * .1})`; b.beginPath(); b.moveTo(x, y); b.bezierCurveTo(x + len * .3, y + 3 - R() * 6, x + len * .7, y + 3 - R() * 6, x + len, y); b.stroke(); }
        for (let i = 0; i < 4; i++) { const x = ox + R() * bw, y = oy + R() * bh; b.strokeStyle = 'rgba(150,95,45,.14)'; for (let k = 1; k < 4; k++) { b.beginPath(); b.ellipse(x, y, k * 5, k * 2.6, 0, 0, 7); b.stroke(); } }
        gr = b.createLinearGradient(0, oy, 0, oy + 16); gr.addColorStop(0, 'rgba(70,35,10,.35)'); gr.addColorStop(1, 'rgba(70,35,10,0)'); b.fillStyle = gr; b.fillRect(ox, oy, bw, 16);
        gr = b.createLinearGradient(ox, 0, ox + 16, 0); gr.addColorStop(0, 'rgba(70,35,10,.28)'); gr.addColorStop(1, 'rgba(70,35,10,0)'); b.fillStyle = gr; b.fillRect(ox, oy, 16, bh);
        /* start pad and friend's pad, painted on the wood */
        const [sx, sy] = vscr(cc(M.start)[0], cc(M.start)[1]), [gx, gy] = vscr(goalC[0], goalC[1]);
        b.strokeStyle = 'rgba(77,171,247,.75)'; b.lineWidth = Math.max(2, cell * .06); b.setLineDash([cell * .1, cell * .09]); b.beginPath(); b.arc(sx, sy, cell * .33, 0, 7); b.stroke(); b.setLineDash([]);
        gr = b.createRadialGradient(gx, gy, 0, gx, gy, cell * .48); gr.addColorStop(0, 'rgba(255,212,59,.95)'); gr.addColorStop(.7, 'rgba(255,212,59,.5)'); gr.addColorStop(1, 'rgba(255,212,59,0)');
        b.fillStyle = gr; b.beginPath(); b.arc(gx, gy, cell * .48, 0, 7); b.fill();
        b.restore();
        /* walls: soft shadow, darker side face, bright top, highlight */
        const ww = WT * 2 * cell, path = () => { b.beginPath(); for (const s of segs) { const [x0, y0] = vscr(s[0], s[1]), [x1, y1] = vscr(s[2], s[3]); b.moveTo(x0, y0); b.lineTo(x1, y1); } };
        b.lineCap = 'round'; b.lineJoin = 'round';
        b.save(); b.shadowColor = 'rgba(60,28,6,.5)'; b.shadowBlur = ww * .9 * d; b.shadowOffsetX = ww * .35 * d; b.shadowOffsetY = ww * .6 * d;
        b.translate(0, ww * .2); path(); b.strokeStyle = mix(wallCol, INK, .5); b.lineWidth = ww + 2; b.stroke(); b.restore();
        b.save(); b.translate(0, -ww * .16); path(); b.strokeStyle = wallCol; b.lineWidth = ww; b.stroke(); b.restore();
        b.save(); b.translate(-ww * .1, -ww * .36); path(); b.strokeStyle = 'rgba(255,255,255,.4)'; b.lineWidth = Math.max(1, ww * .24); b.stroke(); b.restore();
      }
      function spark(x, y, n, sp = 120, cols2) {
        for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(.3, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: rnd(.4, .9), max: .9, r: rnd(2, 5), col: pick(cols2 || ['#ffd43b', '#fff8ea', '#ffe9a8']), star: Math.random() < .6 }); }
      }
      const spos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      const onDown = e => {
        S.unlock();
        if (mode !== 'play' || drag) return;
        e.preventDefault();
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
        const [sx, sy] = spos(e), [fx, fy] = unscr(sx, sy), near = Math.hypot(fx - mar.x, fy - mar.y) < 1.6;
        /* near the marble: it keeps its place under the finger and copies every finger movement; far away: it rolls over to the finger */
        drag = { id: e.pointerId, sx, sy, tx: near ? mar.x : fx, ty: near ? mar.y : fy, chase: !near };
        S.tap();
      };
      const onMove = e => {
        if (!drag || e.pointerId !== drag.id) return;
        const [sx, sy] = spos(e), dx = (sx - drag.sx) / cell, dy = (sy - drag.sy) / cell;
        drag.sx = sx; drag.sy = sy; drag.tx += tr ? dy : dx; drag.ty += tr ? dx : dy;
      };
      const onUp = e => { if (drag && e.pointerId === drag.id) drag = null; };
      cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);

      function update(dt) {
        const px = mar.x, py = mar.y;
        if (drag) {
          if (drag.chase) {
            moveToward(segs, mar, drag.tx, drag.ty, 7 * dt);
            if (Math.hypot(drag.tx - mar.x, drag.ty - mar.y) < .5) drag.chase = false;
          } else {
            moveToward(segs, mar, drag.tx, drag.ty, 22 * dt);
            /* short leash: if a wall holds the marble back, forget the extra pull so it answers at once when the finger turns */
            const ex = drag.tx - mar.x, ey = drag.ty - mar.y, el = Math.hypot(ex, ey);
            if (el > .75) { drag.tx = mar.x + ex * .75 / el; drag.ty = mar.y + ey * .75 / el; }
          }
        } else if (keys.size) {
          let kx = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), ky = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0);
          if (tr) [kx, ky] = [ky, kx];
          const l = Math.hypot(kx, ky);
          if (l) {
            const sp = 5.5 * dt; let tx = mar.x + kx / l * sp, ty = mar.y + ky / l * sp;
            if (!ky) ty += (Math.floor(mar.y) + .5 - mar.y) * Math.min(1, dt * 7);   // drift to the middle of the corridor so turns are easy
            if (!kx) tx += (Math.floor(mar.x) + .5 - mar.x) * Math.min(1, dt * 7);
            moveToward(segs, mar, tx, ty, sp * 1.5);
          }
        }
        const mx = mar.x - px, my = mar.y - py, md = Math.hypot(mx, my);
        if (md > 1e-4) { roll += md / RAD; rollDir = Math.atan2(my, mx); moved += md; sparkT += md; }
        if (sparkT > .5) { sparkT = 0; const [sx, sy] = scr(mar.x, mar.y); parts.push({ x: sx + rnd(-4, 4), y: sy + rnd(-4, 4), vx: rnd(-10, 10), vy: rnd(-25, -5), life: .5, max: .5, r: rnd(1.5, 3), col: '#ffffff', star: true, light: true }); }
        for (const s of stars) if (!s.got && Math.hypot(s.x - mar.x, s.y - mar.y) < .42) {
          s.got = true; got++; ctx.hud.set('Stars', `${got}/3`); S.star(); const [sx, sy] = scr(s.x, s.y); spark(sx, sy, 16, 150);
        }
        if (Math.hypot(goalC[0] - mar.x, goalC[1] - mar.y) < .4) {
          mode = 'win'; winT = 0; drag = null; keys.clear(); S.giggle(); S.bell();
          const [sx, sy] = scr(goalC[0], goalC[1]); spark(sx, sy, 34, 210, ['#ffd43b', '#fff8ea', '#f783ac', '#38d9a9', '#4dabf7']);
        }
      }
      function drawMarble(sx, sy, r) {
        g.fillStyle = 'rgba(60,30,8,.3)'; g.beginPath(); g.ellipse(sx + r * .28, sy + r * .5, r * .95, r * .72, 0, 0, 7); g.fill();
        g.save(); g.beginPath(); g.arc(sx, sy, r, 0, 7); g.clip();
        let gr = g.createRadialGradient(sx - r * .3, sy - r * .35, r * .1, sx, sy, r); gr.addColorStop(0, '#e8fbff'); gr.addColorStop(.55, '#8fd8ff'); gr.addColorStop(1, '#3b8fe0');
        g.fillStyle = gr; g.fillRect(sx - r, sy - r, r * 2, r * 2);
        g.save(); g.translate(sx, sy); g.rotate(rollDir); g.globalAlpha = .55;                // cat's-eye swirl that turns as it rolls
        const ph = roll % (Math.PI * 2);
        ['#ff6b6b', '#ffd43b', '#9775fa'].forEach((col, i) => { const a = ph + i * 2.094, off = Math.cos(a) * r * .7; g.fillStyle = col; g.beginPath(); g.ellipse(off, 0, Math.abs(Math.sin(a)) * r * .28 + r * .05, r * .95, 0, 0, 7); g.fill(); });
        g.restore(); g.globalAlpha = 1;
        if (imgOk(heroImg)) { const hh = r * 1.75; g.drawImage(heroImg, sx - hh * .45, sy - hh * .52, hh * .9, hh); }   // your own toy rides inside
        gr = g.createRadialGradient(sx, sy, r * .45, sx, sy, r); gr.addColorStop(0, 'rgba(30,60,170,0)'); gr.addColorStop(1, 'rgba(30,60,170,.5)');
        g.fillStyle = gr; g.fillRect(sx - r, sy - r, r * 2, r * 2);
        g.restore();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(sx - r * .38, sy - r * .45, r * .26, r * .15, -.7, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(sx + r * .42, sy + r * .48, r * .1, 0, 7); g.fill();
        g.strokeStyle = 'rgba(34,28,77,.85)'; g.lineWidth = Math.max(1.5, r * .12); g.beginPath(); g.arc(sx, sy, r, 0, 7); g.stroke();
      }
      function frame(dt, t) {
        const w = V.w, h = V.h;
        if (mode === 'play') update(dt);
        else { winT += dt; mar.x += (goalC[0] - .0 - mar.x) * Math.min(1, dt * 6); mar.y += (goalC[1] + .0 - mar.y) * Math.min(1, dt * 6); if (winT > 1.15 && !over) { over = true; ctx.done({ win: true, score: got, stars: got >= 3 ? 3 : 2, msg: got >= 3 ? 'All 3 stars!' : '' }); return; } }
        camera(Math.min(1, dt * 6));
        g.drawImage(bg, -camX, -camY, vw, vh);
        /* stars */
        for (const s of stars) {
          if (s.got) continue;
          const [sx, sy] = scr(s.x, s.y), rr = cell * .25, bob = Math.sin(t * 2.6 + s.ph) * cell * .03;
          const gr = g.createRadialGradient(sx, sy, 0, sx, sy, rr * 1.9); gr.addColorStop(0, 'rgba(255,224,102,.55)'); gr.addColorStop(1, 'rgba(255,224,102,0)'); g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, rr * 1.9, 0, 7); g.fill();
          g.fillStyle = 'rgba(60,30,8,.22)'; g.beginPath(); g.ellipse(sx + 1, sy + rr * .95, rr * .6, rr * .18, 0, 0, 7); g.fill();
          starPath(g, sx, sy + bob, rr, Math.sin(t * 1.7 + s.ph) * .25); g.fillStyle = '#ffd43b'; g.fill(); g.lineJoin = 'round'; g.lineWidth = Math.max(1.5, rr * .14); g.strokeStyle = '#c98a00'; g.stroke();
          g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(sx - rr * .2, sy + bob - rr * .22, rr * .13, 0, 7); g.fill();
        }
        /* the friend waiting at the end */
        {
          const [gx, gy] = scr(goalC[0], goalC[1]), fh = Math.min(cell * 1.02, 100), hop = mode === 'win' ? Math.abs(Math.sin(winT * 9)) * fh * .22 : Math.abs(Math.sin(t * 2.2)) * fh * .05;
          const k = (t * .7) % 1; g.strokeStyle = `rgba(255,212,59,${.7 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.arc(gx, gy, cell * (.3 + k * .3), 0, 7); g.stroke();
          g.fillStyle = 'rgba(60,30,8,.25)'; g.beginPath(); g.ellipse(gx, gy + fh * .4, fh * .3, fh * .08, 0, 0, 7); g.fill();
          if (imgOk(friendImg)) g.drawImage(friendImg, gx - fh * .45, gy - fh * .56 - hop, fh * .9, fh);
          else { g.fillStyle = '#f783ac'; g.beginPath(); g.arc(gx, gy - hop, fh * .3, 0, 7); g.fill(); }
        }
        { const [sx, sy] = scr(mar.x, mar.y); drawMarble(sx + (mode === 'win' ? cell * .34 : 0) * Math.min(1, winT * 4), sy, Math.max(7, RAD * cell)); }
        if (mode === 'play' && moved < .3 && !drag) {                 // show which way a finger should go at the very start
          const [sx, sy] = scr(mar.x, mar.y), k = (t * .8) % 1; g.strokeStyle = `rgba(255,255,255,${.85 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.arc(sx, sy, cell * (.32 + k * .35), 0, 7); g.stroke();
        }
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; if (!p.light) p.vy += 170 * dt;
          const k = p.life / p.max; g.globalAlpha = Math.min(1, k * 1.6); g.fillStyle = p.col;
          if (p.star) { starPath(g, p.x, p.y, p.r * 1.5 * (.5 + k * .5), p.life * 5); g.fill(); } else { g.beginPath(); g.arc(p.x, p.y, p.r * k, 0, 7); g.fill(); }
        }
        g.globalAlpha = 1;
      }
      const onBlur = () => keys.clear();
      window.addEventListener('blur', onBlur);
      layout(); ctx.hud.set('Stars', '0/3');
      const stopLoop = loopRAF(frame);
      const ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
      return {
        stop() { stopLoop(); keys.clear(); window.removeEventListener('blur', onBlur); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); },
        resize() { layout(); },
        key(e) { if (ARROWS.includes(e.key)) { e.preventDefault(); if (mode === 'play') keys.add(e.key); } },
        keyup(e) { keys.delete(e.key); },
      };
    }
  });
})();
