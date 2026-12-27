/* Train Tracks: rotate wooden railway tiles until the toy train can roll from the station to the toybox. */
(() => {
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];            // 0 = north, 1 = east, 2 = south, 3 = west; side bit = 1 << d
  const BASE = { s: 5, c: 3, t: 7 };                        // straight N+S, curve N+E, T-junction N+E+S
  const rotMask = (m, r) => ((m << r) | (m >> (4 - r))) & 15;
  const maskOf = cl => cl.type ? rotMask(BASE[cl.type], cl.rot) : 0;
  const okTile = cl => (maskOf(cl) & cl.need) === cl.need;
  /* [cols, rows] choices per level: the first is the usual one, the others suit wide and very wide, short screens. */
  const SHAPES = [null, [[3, 2]], [[3, 3]], [[4, 3]], [[4, 3]], [[4, 4], [5, 3]], [[5, 4], [6, 3]], [[5, 4], [6, 3]], [[5, 5], [6, 4], [8, 3]], [[6, 5], [7, 4], [9, 3]], [[6, 5], [7, 4], [9, 3]]];
  /* Pick the shape that gives the biggest tiles for this screen (long x short side of the free space, in px). */
  function bestShape(level, long, short) {
    const list = SHAPES[clamp(level, 1, 10)]; let bi = 0, bt = 0;
    list.forEach(([c, r], i) => { const t = Math.min(long / (c + 2.6), short / r); if (t > bt * 1.12) { bt = t; bi = i; } });
    return bi;
  }

  function randomPath(cols, rows, r0, r1) {
    const seen = new Uint8Array(cols * rows), stack = [r0 * cols], goal = r1 * cols + cols - 1;
    seen[r0 * cols] = 1;
    while (stack.length) {
      const cur = stack[stack.length - 1]; if (cur === goal) return stack.slice();
      const c = cur % cols, r = (cur - c) / cols;
      const d = shuffle([0, 1, 2, 3]).find(k => { const x = c + DX[k], y = r + DY[k]; return x >= 0 && y >= 0 && x < cols && y < rows && !seen[y * cols + x]; });
      if (d == null) { stack.pop(); continue; }
      const n = (r + DY[d]) * cols + c + DX[d]; seen[n] = 1; stack.push(n);
    }
    return [r0 * cols];
  }
  /* Which tiles are joined to the station, and is the toybox reached? */
  function flood(p) {
    const { cols, rows, cells } = p, lit = new Uint8Array(cols * rows), par = new Int16Array(cols * rows).fill(-1);
    const s = p.r0 * cols, e = p.r1 * cols + cols - 1;
    if (maskOf(cells[s]) & 8) {
      lit[s] = 1; const q = [s];
      while (q.length) {
        const cur = q.shift(), m = maskOf(cells[cur]), c = cur % cols, r = (cur - c) / cols;
        for (let d = 0; d < 4; d++) {
          if (!(m & (1 << d))) continue;
          const x = c + DX[d], y = r + DY[d]; if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
          const n = y * cols + x; if (lit[n] || !(maskOf(cells[n]) & (1 << ((d + 2) % 4)))) continue;
          lit[n] = 1; par[n] = cur; q.push(n);
        }
      }
    }
    return { lit, par, done: !!lit[e] && !!(maskOf(cells[e]) & 2) };
  }
  /* Carve a path first, lay the right tiles on it, add decoys, then scramble: always solvable. */
  function gen(level, variant) {
    const sh = SHAPES[clamp(level, 1, 10)], [cols, rows] = sh[clamp(variant | 0, 0, sh.length - 1)];
    const target = cols + level;
    let path = null, r0 = 0, r1 = 0, bs = 1e9;
    for (let i = 0; i < 16; i++) {
      const a = irnd(0, rows - 1), b = irnd(0, rows - 1), pth = randomPath(cols, rows, a, b), sc = Math.abs(pth.length - target) + Math.random() * .5;
      if (sc < bs) { bs = sc; path = pth; r0 = a; r1 = b; }
    }
    const tProb = clamp((level - 4) * .07, 0, .35), fill = clamp(.1 + level * .1, 0, 1);
    const cells = Array.from({ length: cols * rows }, () => ({ type: null, rot: 0, need: 0, lock: false, ang: 0, pop: 0, glow: 0, deco: irnd(0, 3), tint: Math.random() }));
    path.forEach((idx, i) => {
      const c = idx % cols, r = (idx - c) / cols;
      const dirTo = j => { const x = j % cols, y = (j - x) / cols; return DX.findIndex((dx, d) => c + dx === x && r + DY[d] === y); };
      const a = i ? dirTo(path[i - 1]) : 3, b = i < path.length - 1 ? dirTo(path[i + 1]) : 1;
      cells[idx].need = (1 << a) | (1 << b);
      cells[idx].type = Math.random() < tProb ? 't' : (a + 2) % 4 === b ? 's' : 'c';
    });
    cells.forEach(cl => {
      if (!cl.type && Math.random() < fill) cl.type = level >= 5 && Math.random() < .2 ? 't' : pick(['s', 'c']);
      if (cl.type) cl.rot = irnd(0, 3);
    });
    path.forEach(idx => {
      const cl = cells[idx];
      if (level <= 3 || Math.random() < .8) cl.rot = pick([0, 1, 2, 3].filter(k => (rotMask(BASE[cl.type], k) & cl.need) !== cl.need));
    });
    const p = { cols, rows, r0, r1, cells, path };
    for (let guard = 0; guard < 80 && flood(p).done; guard++) { const cl = cells[pick(path)]; cl.rot = (cl.rot + 1) % 4; }
    return p;
  }

  /* ---------- drawing helpers (screen space, size s in px) ---------- */
  function shadowBlob(g, x, y, rx, ry, a = .28) { g.fillStyle = `rgba(10,8,40,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
  function drawDeco(g, x, y, s, kind) {
    shadowBlob(g, x + s * .03, y + s * .26, s * .26, s * .08);
    g.lineJoin = 'round'; g.lineWidth = Math.max(1.5, s * .035); g.strokeStyle = INK;
    if (kind === 0) {                                             // toy tree
      g.fillStyle = '#b9773f'; rrect(g, x - s * .045, y + s * .04, s * .09, s * .22, s * .03); g.fill(); g.stroke();
      [['#2fb58c', .3, .02], ['#38d9a9', .24, -.14], ['#7bf0c9', .17, -.28]].forEach(([c, w, dy]) => {
        g.fillStyle = c; g.beginPath(); g.moveTo(x - s * w, y + s * (dy + .12)); g.quadraticCurveTo(x, y + s * (dy + .2), x + s * w, y + s * (dy + .12)); g.lineTo(x, y + s * (dy - .16)); g.closePath(); g.fill(); g.stroke();
      });
    } else if (kind === 1) {                                      // two toy blocks
      const blk = (bx, by, w, c) => { const gr = g.createLinearGradient(bx, by, bx + w, by + w); gr.addColorStop(0, mix(c, '#ffffff', .3)); gr.addColorStop(1, mix(c, INK, .18)); g.fillStyle = gr; rrect(g, bx, by, w, w, w * .2); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; starPath(g, bx + w / 2, by + w / 2, w * .22, 0); g.fill(); };
      blk(x - s * .27, y - s * .02, s * .3, '#4dabf7'); blk(x - s * .02, y - s * .02, s * .3, '#ff6b6b'); blk(x - s * .14, y - s * .3, s * .29, '#ffd43b');
    } else if (kind === 2) {                                      // striped ball
      const gr = g.createRadialGradient(x - s * .08, y - s * .06, s * .02, x, y + s * .02, s * .26); gr.addColorStop(0, '#ffd0e0'); gr.addColorStop(.6, '#f783ac'); gr.addColorStop(1, '#c2557f');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y + s * .02, s * .23, 0, 7); g.fill(); g.stroke();
      g.save(); g.clip(); g.strokeStyle = '#fff8ea'; g.lineWidth = s * .06; g.beginPath(); g.ellipse(x, y + s * .02, s * .1, s * .23, .5, 0, 7); g.stroke(); g.restore();
    } else {                                                      // spotted mushroom
      g.fillStyle = '#fff8ea'; rrect(g, x - s * .08, y - s * .02, s * .16, s * .26, s * .07); g.fill(); g.stroke();
      const gr = g.createLinearGradient(0, y - s * .3, 0, y + s * .04); gr.addColorStop(0, '#ff8e8e'); gr.addColorStop(1, '#e64d4d');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - s * .27, y + s * .02); g.bezierCurveTo(x - s * .27, y - s * .4, x + s * .27, y - s * .4, x + s * .27, y + s * .02); g.quadraticCurveTo(x, y + s * .09, x - s * .27, y + s * .02); g.fill(); g.stroke();
      g.fillStyle = '#fff8ea'; [[-.12, -.1, .05], [.08, -.17, .06], [.14, -.03, .035]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + s * a, y + s * b, s * r, 0, 7); g.fill(); });
    }
  }
  function drawStation(g, x, y, s, t) {
    shadowBlob(g, x, y + s * .4, s * .46, s * .1, .32);
    g.lineJoin = 'round'; g.lineWidth = Math.max(2, s * .04); g.strokeStyle = INK;
    let gr = g.createLinearGradient(x - s * .34, 0, x + s * .34, 0); gr.addColorStop(0, '#fff3d6'); gr.addColorStop(1, '#f2cf9a');
    g.fillStyle = gr; rrect(g, x - s * .34, y - s * .1, s * .68, s * .5, s * .08); g.fill(); g.stroke();
    gr = g.createLinearGradient(0, y - s * .46, 0, y - s * .06); gr.addColorStop(0, '#ff8787'); gr.addColorStop(1, '#e03131');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - s * .44, y - s * .06); g.lineTo(x - s * .2, y - s * .4); g.quadraticCurveTo(x, y - s * .46, x + s * .2, y - s * .4); g.lineTo(x + s * .44, y - s * .06); g.quadraticCurveTo(x, y + s * .0, x - s * .44, y - s * .06); g.fill(); g.stroke();
    g.fillStyle = '#5c3b1e'; g.beginPath(); g.moveTo(x - s * .1, y + s * .4); g.lineTo(x - s * .1, y + s * .2); g.arc(x, y + s * .2, s * .1, Math.PI, 0); g.lineTo(x + s * .1, y + s * .4); g.closePath(); g.fill(); g.stroke();
    const glow = .75 + .25 * Math.sin(t * 2.2);
    [-.22, .22].forEach(dx => { g.fillStyle = `rgba(255,221,120,${glow})`; rrect(g, x + s * dx - s * .07, y + s * .04, s * .14, s * .14, s * .03); g.fill(); g.stroke(); });
    g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(x, y - s * .22, s * .09, 0, 7); g.fill(); g.stroke();                 // clock
    g.lineWidth = Math.max(1.2, s * .025); g.beginPath(); g.moveTo(x, y - s * .22); g.lineTo(x, y - s * .28); g.moveTo(x, y - s * .22); g.lineTo(x + s * .045, y - s * .2); g.stroke();
  }
  function drawBoxBack(g, x, y, s) {
    shadowBlob(g, x, y + s * .42, s * .56, s * .11, .34);
    g.lineJoin = 'round'; g.lineWidth = Math.max(2, s * .04); g.strokeStyle = INK;
    const gr = g.createLinearGradient(0, y - s * .56, 0, y - s * .1); gr.addColorStop(0, '#b197fc'); gr.addColorStop(1, '#7950f2');
    g.fillStyle = gr; rrect(g, x - s * .46, y - s * .56, s * .92, s * .5, s * .1); g.fill(); g.stroke();           // open lid
    g.fillStyle = '#2b2470'; rrect(g, x - s * .4, y - s * .16, s * .8, s * .24, s * .05); g.fill();                 // dark inside
  }
  function drawBoxFront(g, x, y, s, t, shine) {
    g.lineJoin = 'round'; g.lineWidth = Math.max(2, s * .04); g.strokeStyle = INK;
    const gr = g.createLinearGradient(0, y - s * .08, 0, y + s * .44); gr.addColorStop(0, '#ff9f6b'); gr.addColorStop(1, '#e8590c');
    g.fillStyle = gr; rrect(g, x - s * .48, y - s * .08, s * .96, s * .52, s * .1); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.22)'; rrect(g, x - s * .42, y - s * .03, s * .84, s * .1, s * .05); g.fill();
    g.fillStyle = '#ffd43b'; g.strokeStyle = '#b8860b'; g.lineWidth = Math.max(1.5, s * .03);
    starPath(g, x, y + s * .2, s * (.15 + .015 * Math.sin(t * 3) + shine * .05), Math.sin(t * 1.3) * .15); g.fill(); g.stroke();
  }

  registerGame({
    id: 'tracks', name: 'Train Tracks', color: '#38d9a9', maxLevel: 10,
    icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M6 40c0-16 8-24 24-24h12" fill="none" stroke-width="13"/><path d="M6 40c0-16 8-24 24-24h12" fill="none" stroke="#fff8ea" stroke-width="8"/><rect x="24" y="6" width="18" height="13" rx="4" fill="#ff6b6b"/><circle cx="29" cy="21" r="3.500" fill="#fff8ea"/><circle cx="38" cy="21" r="3.500" fill="#fff8ea"/></svg>`,
    hint: 'Turn the tracks!',
    start(ctx) {
      const root = ctx.root, level = ctx.level;
      const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
      root.appendChild(cv);
      const help = document.createElement('button');
      help.type = 'button'; help.setAttribute('aria-label', 'Help: fix one track');
      help.style.cssText = `position:absolute;width:64px;height:64px;padding:0;border:3px solid ${INK};border-radius:22px;background:linear-gradient(#ffe066,#ffc93c);box-shadow:0 5px 0 #b8860b,0 8px 14px rgba(0,0,0,.3);color:${INK};font:800 13px/1 "Baloo 2",sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer;touch-action:manipulation;z-index:3`;
      help.innerHTML = `<svg viewBox="0 0 32 32" width="30" height="30"><path d="M16 3a9 9 0 0 0-5 16.500V23h10v-3.500A9 9 0 0 0 16 3z" fill="#fff8ea" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M12 27h8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M16 9l1.500 3.200 3.500.4-2.600 2.400.7 3.400L16 16.700l-3.100 1.700.7-3.400-2.600-2.400 3.500-.4z" fill="#ffc93c"/></svg><span>Help</span>`;
      root.appendChild(help);

      let V = fitCanvas(cv), g = V.g;
      const TOP = 54;
      const r0b = root.getBoundingClientRect(), landAtStart = r0b.width >= r0b.height;
      const longSide = landAtStart ? r0b.width - 16 : r0b.height - TOP - 10, shortSide = landAtStart ? r0b.height - TOP - 10 : r0b.width - 16;
      const P = gen(level, bestShape(level, longSide, Math.max(1, shortSide))), { cols, rows, cells } = P;
      const heroImg = toyImage(ctx.hero, 200), friendImg = toyImage(pick(ctx.friends.filter(f => f !== ctx.hero)) || ctx.hero, 200);
      const ok = im => im.complete && im.naturalWidth > 0;

      let T = 60, gx = 0, gy = 0, tr = false, bg = null;
      let mode = 'play', moves = 0, helped = false, idle = 0, over = false, cursor = -1;
      let fl = flood(P), litCount = 0, trainPath = null, trainS = -.42, trainT = 0, trainDur = 3, endT = 0, hopT = -1, chug = 0;
      const parts = [], timers = [];
      const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); };
      const scr = (lx, ly) => tr ? [gx + ly * T, gy + lx * T] : [gx + lx * T, gy + ly * T];
      const center = idx => scr((idx % cols) + .5, Math.floor(idx / cols) + .5);

      function layout() {
        V = fitCanvas(cv); g = V.g;
        const w = V.w, h = V.h;
        tr = w < h;
        const TMAX = Math.min(w, h) >= 560 ? 168 : 124;                 // tablets: a small board grows to fill the screen
        if (!tr) { T = Math.min((w - 16) / (cols + 2.6), (h - TOP - 10) / rows, TMAX); gx = (w - cols * T) / 2; gy = TOP + (h - TOP - 10 - rows * T) / 2; }
        else { T = Math.min((w - 16) / rows, (h - TOP - 10) / (cols + 2.6), TMAX); gx = (w - rows * T) / 2; gy = TOP + (h - TOP - 10 - (cols + 2.6) * T) / 2 + 1.3 * T; }
        const far = P.r1 < rows / 2 ? rows - .5 : .5, [hx, hy] = scr(cols + .68, far);
        const hs = clamp(T * 1.15, 46, T > 130 ? 84 : 64);                           // Help button shrinks a little on tiny screens so it never covers a tile
        let hl = hx - hs / 2, ht = hy - hs / 2;
        if (tr) ht = Math.max(ht, gy + cols * T + 5); else hl = Math.max(hl, gx + cols * T + 5);
        help.style.width = help.style.height = hs + 'px'; help.lastElementChild.style.display = hs < 56 ? 'none' : '';
        help.style.left = clamp(hl, 6, w - hs - 6) + 'px'; help.style.top = clamp(ht, tr ? TOP : 6, h - hs - 10) + 'px';
        paintBg();
      }
      function paintBg() {
        const w = V.w, h = V.h, d = V.d;
        bg = document.createElement('canvas'); bg.width = Math.round(w * d); bg.height = Math.round(h * d);
        const b = bg.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0);
        let gr = b.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#15113a'); gr.addColorStop(.55, '#2a2466'); gr.addColorStop(1, '#3b3288');
        b.fillStyle = gr; b.fillRect(0, 0, w, h);
        b.strokeStyle = 'rgba(12,9,40,.35)'; b.lineWidth = 2;                       // floorboards
        const bw = Math.max(54, w / 9);
        for (let x = -bw; x < w + bw; x += bw) { b.beginPath(); b.moveTo(x, 0); b.lineTo(x + h * .12, h); b.stroke(); }
        b.strokeStyle = 'rgba(255,255,255,.035)'; b.lineWidth = 1;
        for (let i = 0; i < 26; i++) { const x = (i * 131.7) % w, y = (i * 71.3) % h; b.beginPath(); b.moveTo(x, y); b.bezierCurveTo(x + 8, y + 30, x - 4, y + 60, x + 6, y + 90); b.stroke(); }
        gr = b.createRadialGradient(w * .8, h * .1, 10, w * .8, h * .1, Math.max(w, h) * .7); gr.addColorStop(0, 'rgba(255,233,168,.22)'); gr.addColorStop(1, 'rgba(255,233,168,0)');
        b.fillStyle = gr; b.fillRect(0, 0, w, h);
        /* play rug under the whole layout */
        const [ax, ay] = scr(-1.36, -.16), [bx2, by2] = scr(cols + 1.36, rows + .16);
        const rx = Math.max(4, Math.min(ax, bx2)), ry = Math.max(TOP - 2, Math.min(ay, by2)), rw = Math.min(w - 4, Math.max(ax, bx2)) - rx, rh = Math.min(h - 4, Math.max(ay, by2)) - ry;
        b.save(); b.shadowColor = 'rgba(5,3,30,.5)'; b.shadowBlur = 18; b.shadowOffsetY = 6;
        gr = b.createLinearGradient(rx, ry, rx + rw, ry + rh); gr.addColorStop(0, '#5a4fc0'); gr.addColorStop(1, '#3d3399');
        b.fillStyle = gr; rrect(b, rx, ry, rw, rh, 26); b.fill(); b.restore();
        b.save(); rrect(b, rx, ry, rw, rh, 26); b.clip();
        b.fillStyle = 'rgba(255,255,255,.05)';
        for (let yy = ry + 18, k = 0; yy < ry + rh; yy += 34, k++) for (let xx = rx + 18 + (k % 2) * 17; xx < rx + rw; xx += 34) { starPath(b, xx, yy, 5, 0); b.fill(); }
        b.restore();
        b.strokeStyle = 'rgba(177,151,252,.75)'; b.lineWidth = 3; b.setLineDash([2, 10]); b.lineCap = 'round'; rrect(b, rx + 8, ry + 8, rw - 16, rh - 16, 20); b.stroke(); b.setLineDash([]);
        gr = b.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .4, w / 2, h / 2, Math.max(w, h) * .75); gr.addColorStop(0, 'rgba(8,6,30,0)'); gr.addColorStop(1, 'rgba(8,6,30,.5)');
        b.fillStyle = gr; b.fillRect(0, 0, w, h);
      }

      function spark(x, y, n, col, sp = 90) {
        for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(.3, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: rnd(.4, .9), max: .9, r: rnd(2, 4.5), col: col || pick(['#ffd43b', '#fff8ea', '#ffe9a8']), star: Math.random() < .5 }); }
      }
      function refresh(sound) {
        const prev = fl; fl = flood(P);
        let n = 0, grew = 0;
        for (let i = 0; i < cells.length; i++) if (fl.lit[i]) { n++; if (!prev.lit[i]) { grew++; cells[i].pop = Math.max(cells[i].pop, .5); const [x, y] = center(i); spark(x, y, 5); } }
        if (sound && grew && !fl.done) S.note(392 * Math.pow(2, Math.min(n, 14) / 12));
        litCount = n; ctx.hud.set('Linked', String(n));
        if (fl.done && mode === 'play') {
          mode = 'wait'; help.style.display = 'none'; S.bell();
          const end = P.r1 * cols + cols - 1, seq = []; for (let k = end; k !== -1; k = fl.par[k]) seq.unshift(k);
          trainPath = seq.map((idx, i) => {
            const c = idx % cols, r = (idx - c) / cols, side = j => { const x = j % cols, y = (j - x) / cols; return DX.findIndex((dx, d) => c + dx === x && r + DY[d] === y); };
            return { c, r, a: i ? side(seq[i - 1]) : 3, b: i < seq.length - 1 ? side(seq[i + 1]) : 1 };
          });
          trainDur = clamp(trainPath.length * .34 + 1.2, 2.4, 5);
          later(() => { mode = 'train'; trainT = 0; S.whoosh(); }, 380);
        }
      }
      function rotate(idx, viaKey) {
        const cl = cells[idx]; if (!cl || !cl.type || mode !== 'play') return;
        idle = 0;
        if (cl.lock) { cl.pop = .35; S.tone(330, .08, 'sine', .06); return; }
        const dir = tr ? -1 : 1;                                   // always looks clockwise on screen
        cl.rot = (cl.rot + (tr ? 3 : 1)) % 4; cl.ang -= dir * Math.PI / 2; cl.pop = 1;
        moves++; S.tap(); S.tone(200 + (cl.rot * 30), .06, 'triangle', .07);
        if (!viaKey) cursor = -1;
        refresh(true);
      }
      function doHelp() {
        if (mode !== 'play') return;
        S.unlock(); idle = 0;
        const idx = P.path.find(i => !okTile(cells[i]));
        if (idx == null) return;
        const cl = cells[idx], want = [0, 1, 2, 3].filter(k => (rotMask(BASE[cl.type], k) & cl.need) === cl.need);
        const k = want.includes((cl.rot + 1) % 4) ? (cl.rot + 1) % 4 : want[0];
        cl.ang += (cl.rot - k) * Math.PI / 2 - Math.PI * 2; cl.rot = k; cl.lock = true; cl.pop = 1; helped = true;
        const [x, y] = center(idx); spark(x, y, 16, null, 150); S.star();
        help.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(.86)' }, { transform: 'scale(1)' }], { duration: 220 });
        refresh(false);
      }
      const onDown = e => {
        S.unlock();
        if (mode !== 'play') return;
        const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        const lx = tr ? (y - gy) / T : (x - gx) / T, ly = tr ? (x - gx) / T : (y - gy) / T;
        if (lx < 0 || ly < 0 || lx >= cols || ly >= rows) return;
        rotate(Math.floor(ly) * cols + Math.floor(lx));
      };
      cv.addEventListener('pointerdown', onDown);
      help.addEventListener('click', doHelp);

      /* train position along the route: s < 0 on the station stub, then one unit per tile, then the toybox stub */
      function trainPos(s) {
        const n = trainPath ? trainPath.length : 0;
        if (s < 0 || !n) return [s, P.r0 + .5];
        if (s >= n) return [cols + (s - n), P.r1 + .5];
        const i = Math.floor(s), u = s - i, tl = trainPath[i], cx = tl.c + .5, cy = tl.r + .5;
        const ex = cx + DX[tl.a] * .5, ey = cy + DY[tl.a] * .5, fx = cx + DX[tl.b] * .5, fy = cy + DY[tl.b] * .5;
        if ((tl.a + 2) % 4 === tl.b) return [ex + (fx - ex) * u, ey + (fy - ey) * u];
        const kx = cx + (DX[tl.a] + DX[tl.b]) * .5, ky = cy + (DY[tl.a] + DY[tl.b]) * .5;
        const a0 = Math.atan2(ey - ky, ex - kx); let da = Math.atan2(fy - ky, fx - kx) - a0;
        if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
        return [kx + Math.cos(a0 + da * u) * .5, ky + Math.sin(a0 + da * u) * .5];
      }
      const heading = s => { const a = trainPos(s - .04), b = trainPos(s + .04); return Math.atan2(b[1] - a[1], b[0] - a[0]); };

      /* ---------- drawing in grid units (canvas already scaled so 1 = one tile) ---------- */
      const px = n => n / T;
      function trackStrokes(type, fn) {
        g.beginPath();
        if (type === 'c') g.arc(.5, -.5, .5, Math.PI / 2, Math.PI);
        else { g.moveTo(0, -.5); g.lineTo(0, .5); if (type === 't') { g.moveTo(0, 0); g.lineTo(.5, 0); } }
        fn();
      }
      function rails(type, col) {
        g.strokeStyle = col; g.lineWidth = .034; g.lineCap = 'butt'; g.beginPath();
        if (type === 'c') { g.arc(.5, -.5, .39, Math.PI / 2, Math.PI); g.moveTo(.5, .11); g.arc(.5, -.5, .61, Math.PI / 2, Math.PI); }
        else {
          g.moveTo(-.11, -.5); g.lineTo(-.11, .5);
          if (type === 't') { g.moveTo(.11, -.5); g.lineTo(.11, -.11); g.lineTo(.5, -.11); g.moveTo(.11, .5); g.lineTo(.11, .11); g.lineTo(.5, .11); }
          else { g.moveTo(.11, -.5); g.lineTo(.11, .5); }
        }
        g.stroke();
      }
      function drawTrack(type, glow, t) {
        const band = mix('#f3d9a7', '#ffd84d', glow), edge = mix('#9a6a3a', '#e8890c', glow);
        g.lineCap = 'butt'; g.lineJoin = 'round';
        if (glow > .05) { g.save(); g.shadowColor = `rgba(255,214,90,${.85 * glow})`; g.shadowBlur = 16 * V.d; trackStrokes(type, () => { g.strokeStyle = edge; g.lineWidth = .44; g.stroke(); }); g.restore(); }
        else trackStrokes(type, () => { g.strokeStyle = edge; g.lineWidth = .44; g.stroke(); });
        trackStrokes(type, () => { g.strokeStyle = band; g.lineWidth = .37; g.stroke(); });
        trackStrokes(type, () => { g.strokeStyle = `rgba(255,255,255,${.22 + glow * .2})`; g.lineWidth = .06; g.stroke(); });
        rails(type, mix('#8a5a2b', '#c9670a', glow));
        if (glow > .5) {                                           // little lights running along the lit track
          g.save(); g.setLineDash([.04, .21]); g.lineDashOffset = -t * .5; g.lineCap = 'round';
          trackStrokes(type, () => { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = .045; g.stroke(); }); g.restore();
        }
      }
      function drawTile(cl, c, r, t, lit) {
        g.save(); g.translate(c + .5, r + .5);
        const sc = 1 + Math.sin(Math.min(1, cl.pop) * Math.PI) * .09; g.scale(sc, sc); g.rotate(cl.ang);
        let gr = g.createLinearGradient(-.46, -.46, .46, .46); gr.addColorStop(0, '#f6d7a4'); gr.addColorStop(1, '#cf9858');
        g.fillStyle = gr; rrect(g, -.47, -.47, .94, .94, .13); g.fill();
        g.strokeStyle = 'rgba(70,40,15,.55)'; g.lineWidth = px(1.5); g.stroke();
        gr = g.createLinearGradient(-.4, -.4, .4, .4);
        const a = cl.tint > .5 ? ['#8be3c6', '#4fbf9c'] : ['#9be7d0', '#5cc7a8'];
        gr.addColorStop(0, mix(a[0], '#fff3b0', lit * .25)); gr.addColorStop(1, mix(a[1], '#e9c46a', lit * .2));
        g.fillStyle = gr; rrect(g, -.41, -.41, .82, .82, .09); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = px(1.5); g.beginPath(); g.moveTo(-.36, .3); g.lineTo(-.36, -.3); g.quadraticCurveTo(-.36, -.36, -.3, -.36); g.lineTo(.3, -.36); g.stroke();
        g.save(); g.rotate(cl.rot * Math.PI / 2); drawTrack(cl.type, lit, t); g.restore();
        if (cl.lock) { g.fillStyle = '#ffd43b'; g.strokeStyle = '#b8860b'; g.lineWidth = px(1.5); starPath(g, .31, -.31, .1, 0); g.fill(); g.stroke(); }
        g.restore();
      }
      function drawEngine(alpha) {
        g.globalAlpha = alpha;
        g.fillStyle = 'rgba(10,8,40,.3)'; rrect(g, -.2, -.1, .44, .27, .08); g.fill();
        g.fillStyle = '#2b2350'; [-.13, 0, .13].forEach(x => { rrect(g, x - .045, -.165, .09, .33, .03); g.fill(); });
        let gr = g.createLinearGradient(0, -.13, 0, .13); gr.addColorStop(0, '#ff8f8f'); gr.addColorStop(1, '#e03131');
        g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = px(2); rrect(g, -.22, -.125, .44, .25, .08); g.fill(); g.stroke();
        gr = g.createLinearGradient(0, -.1, 0, .1); gr.addColorStop(0, '#ffc9c9'); gr.addColorStop(1, '#ff6b6b');
        g.fillStyle = gr; rrect(g, -.03, -.09, .22, .18, .08); g.fill();
        gr = g.createLinearGradient(0, -.13, 0, .13); gr.addColorStop(0, '#74c0fc'); gr.addColorStop(1, '#1c7ed6');
        g.fillStyle = gr; rrect(g, -.22, -.125, .17, .25, .06); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.4)'; rrect(g, -.19, -.09, .11, .06, .03); g.fill();
        g.fillStyle = '#2b2350'; g.beginPath(); g.arc(.1, 0, .055, 0, 7); g.fill();
        g.fillStyle = '#6b5fb5'; g.beginPath(); g.arc(.1, 0, .03, 0, 7); g.fill();
        g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(.0, 0, .033, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(.21, 0, .03, 0, 7); g.fill();
        g.globalAlpha = 1;
      }
      function drawWagon(alpha) {
        g.globalAlpha = alpha;
        g.fillStyle = 'rgba(10,8,40,.3)'; rrect(g, -.16, -.1, .36, .27, .07); g.fill();
        g.fillStyle = '#2b2350'; [-.09, .09].forEach(x => { rrect(g, x - .045, -.165, .09, .33, .03); g.fill(); });
        const gr = g.createLinearGradient(0, -.13, 0, .13); gr.addColorStop(0, '#ffe066'); gr.addColorStop(1, '#f59f00');
        g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = px(2); rrect(g, -.18, -.125, .36, .25, .07); g.fill(); g.stroke();
        g.fillStyle = '#b86e00'; rrect(g, -.13, -.08, .26, .16, .04); g.fill();
        g.globalAlpha = 1;
      }

      function frame(dt, t) {
        const w = V.w, h = V.h;
        idle += dt;
        for (const cl of cells) { if (cl.ang) { cl.ang *= Math.max(0, 1 - dt * 17); if (Math.abs(cl.ang) < .004) cl.ang = 0; } if (cl.pop > 0) cl.pop = Math.max(0, cl.pop - dt * 3.6); }
        for (let i = 0; i < cells.length; i++) { const cl = cells[i], goal = fl.lit[i] ? 1 : 0; cl.glow += (goal - cl.glow) * Math.min(1, dt * 9); }
        const n = trainPath ? trainPath.length : 0, sEnd = n + 1.45;
        if (mode === 'train') {
          trainT += dt; const u = clamp(trainT / trainDur, 0, 1), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          trainS = -.42 + (sEnd + .42) * e;
          if ((chug -= dt) <= 0) { chug = .2; S.tone(110 + (Math.random() * 20), .07, 'triangle', .06); const [lx, ly] = trainPos(trainS), [sx, sy] = scr(lx, ly); if (trainS < n + .4) parts.push({ x: sx, y: sy - T * .1, vx: rnd(-12, 12), vy: -rnd(26, 46), life: .9, max: .9, r: T * .09, col: '#ffffff', puff: true }); }
          if (u >= 1) { mode = 'end'; endT = 0; hopT = 0; S.star(); S.giggle(); const [bx, by] = scr(cols + .8, P.r1 + .5); spark(bx, by - T * .3, 30, null, 190); }
        } else if (mode === 'end') {
          endT += dt; hopT += dt;
          if (endT > 1.15 && !over) { over = true; ctx.done({ win: true, score: Math.max(1, 100 - moves), stars: helped ? 2 : 3, msg: helped ? '' : 'All by yourself!' }); return; }
        }

        g.drawImage(bg, 0, 0, w, h);
        /* grid-space layer: stubs and tiles */
        g.save();
        if (tr) g.transform(0, T, T, 0, gx, gy); else g.transform(T, 0, 0, T, gx, gy);
        g.save(); g.translate(-.65, P.r0 + .5); g.rotate(Math.PI / 2); g.scale(1, 1.3); drawTrack('s', 1, t); g.restore();
        g.save(); g.translate(cols + .45, P.r1 + .5); g.rotate(Math.PI / 2); g.scale(1, .9); drawTrack('s', fl.done ? 1 : 0, t); g.restore();
        g.fillStyle = 'rgba(8,6,34,.32)';
        cells.forEach((cl, i) => { if (!cl.type) return; const c = i % cols, r = (i - c) / cols; g.save(); g.translate(c + .5 + px(2), r + .5 + px(5)); g.rotate(cl.ang); rrect(g, -.47, -.47, .94, .94, .13); g.fill(); g.restore(); });
        cells.forEach((cl, i) => { if (cl.type && !cl.pop && !cl.ang) drawTile(cl, i % cols, Math.floor(i / cols), t, cl.glow); });
        cells.forEach((cl, i) => { if (cl.type && (cl.pop || cl.ang)) drawTile(cl, i % cols, Math.floor(i / cols), t, cl.glow); });
        if (cursor >= 0 && mode === 'play') { const c = cursor % cols, r = (cursor - c) / cols; g.strokeStyle = '#fff8ea'; g.lineWidth = px(4); g.setLineDash([.12, .08]); g.lineDashOffset = -t * .3; rrect(g, c + .02, r + .02, .96, .96, .15); g.stroke(); g.setLineDash([]); }
        if (mode === 'play' && level <= 3 && idle > 8) {             // gentle nudge for the youngest players
          const idx = P.path.find(i => !okTile(cells[i]));
          if (idx != null) { const c = idx % cols, r = (idx - c) / cols, k = (t * 1.2) % 1; g.strokeStyle = `rgba(255,248,234,${1 - k})`; g.lineWidth = px(5); g.beginPath(); g.arc(c + .5, r + .5, .2 + k * .4, 0, 7); g.stroke(); }
        }
        g.restore();
        /* scenery */
        cells.forEach((cl, i) => { if (!cl.type) { const [x, y] = center(i); drawDeco(g, x, y, T * .9, cl.deco); } });
        {
          let [x, y] = scr(-.72, P.r0 + .5);
          if (tr) x += (P.r0 < rows / 2 ? 1 : -1) * T * .52; else y += (y - T * .9 < TOP + 4 ? 1 : -1) * T * .5;
          drawStation(g, clamp(x, T * .45, w - T * .45), clamp(y, TOP + T * .42, h - T * .45), T * .86, t);
        }
        const [bx, by] = scr(cols + .8, P.r1 + .5), bs = T * .92;
        drawBoxBack(g, bx, by, bs);
        if (ok(friendImg)) { const fh = bs * .62, bob = Math.sin(t * 2.4) * bs * .03 - (mode === 'end' ? Math.abs(Math.sin(hopT * 9)) * bs * .12 : 0); g.drawImage(friendImg, bx - bs * .36, by - bs * .5 + bob, fh * .9, fh); }
        if (mode === 'end' && ok(heroImg)) { const fh = bs * .7, hop = Math.abs(Math.sin(Math.min(hopT, 1.4) * 7)) * bs * .22 * Math.max(.3, 1 - hopT * .5); g.drawImage(heroImg, bx - bs * .02, by - bs * .52 - hop, fh * .9, fh); }
        /* train */
        const eA = clamp((n + .75 - trainS) / .3, 0, 1), wS = trainS - .62, wA = clamp((n + .75 - wS) / .3, 0, 1);
        if (mode !== 'end') {
          g.save(); if (tr) g.transform(0, T, T, 0, gx, gy); else g.transform(T, 0, 0, T, gx, gy);
          const [wx, wy] = trainPos(wS), [ex, ey] = trainPos(trainS);
          g.strokeStyle = `rgba(34,28,77,${Math.min(eA, wA)})`; g.lineWidth = .04; g.beginPath(); g.moveTo(wx, wy); g.lineTo(ex, ey); g.stroke();
          g.save(); g.translate(wx, wy); g.rotate(heading(wS)); g.scale(1.45, 1.45); drawWagon(wA); g.restore();
          g.save(); g.translate(ex, ey); g.rotate(heading(trainS)); g.scale(1.45, 1.45); drawEngine(eA); g.restore();
          g.restore();
          if (ok(heroImg) && wA > 0) { const [sx, sy] = scr(wx, wy), hh = T * .8, bob = Math.sin(t * (mode === 'train' ? 14 : 3)) * T * .02; g.globalAlpha = wA; g.drawImage(heroImg, sx - hh * .45, sy - hh * .72 + bob, hh * .9, hh); g.globalAlpha = 1; }
        }
        drawBoxFront(g, bx, by, bs, t, mode === 'end' ? 1 : 0);
        /* particles */
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; if (!p.puff) p.vy += 160 * dt;
          const k = p.life / p.max; g.globalAlpha = p.puff ? k * .6 : Math.min(1, k * 1.6); g.fillStyle = p.col;
          if (p.star) { starPath(g, p.x, p.y, p.r * 1.5 * (.5 + k * .5), p.life * 5); g.fill(); } else { g.beginPath(); g.arc(p.x, p.y, p.puff ? p.r * (1.8 - k) : p.r * k, 0, 7); g.fill(); }
        }
        g.globalAlpha = 1;
      }

      layout(); refresh(false);
      const stopLoop = loopRAF(frame);
      return {
        stop() { stopLoop(); timers.forEach(clearTimeout); cv.removeEventListener('pointerdown', onDown); help.removeEventListener('click', doHelp); },
        resize() { layout(); },
        key(e) {
          if (mode !== 'play') return;
          const k = e.key; let dc = 0, dr = 0;
          if (k === 'ArrowLeft') dc = -1; else if (k === 'ArrowRight') dc = 1; else if (k === 'ArrowUp') dr = -1; else if (k === 'ArrowDown') dr = 1;
          else if (k === ' ' || k === 'Enter') { e.preventDefault(); if (cursor < 0) cursor = P.path[0]; rotate(cursor, true); return; }
          else if (k === 'h' || k === 'H') { doHelp(); return; }
          else return;
          e.preventDefault(); idle = 0;
          if (tr) [dc, dr] = [dr, dc];
          if (cursor < 0) { cursor = P.path[0]; return; }
          let c = cursor % cols, r = (cursor - c) / cols;
          for (let i = 0; i < Math.max(cols, rows); i++) { c += dc; r += dr; if (c < 0 || r < 0 || c >= cols || r >= rows) return; if (cells[r * cols + c].type) { cursor = r * cols + c; S.tone(520, .04, 'sine', .04); return; } }
        },
      };
    }
  });
})();
