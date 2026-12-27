/* Toy Jigsaw: drag the pieces from the tray onto the board; they snap into place when they are close. */
(() => {
  /* [long side, short side, knobbed edges?] per level */
  const LV = [null, [2, 2, 0], [3, 2, 0], [3, 3, 0], [3, 3, 1], [4, 3, 1], [4, 3, 1], [4, 4, 1], [4, 4, 1], [5, 4, 1], [5, 4, 1]];
  const seeded = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const imgOk = im => im && im.complete && im.naturalWidth > 0;

  /* ---------- the picture: toy friends out for a moonlit (or sunny) picnic. Drawn fresh at any size from one seed. ---------- */
  function paintPicture(c, W, H, theme, seed, imgs) {
    const R = seeded(seed), u = Math.min(W, H) / 100, night = theme === 0;
    const blob = (x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
    const ink = lw => { c.strokeStyle = INK; c.lineWidth = lw * u; c.lineJoin = 'round'; c.lineCap = 'round'; };
    /* sky */
    let gr = c.createLinearGradient(0, 0, 0, H * .7);
    (night ? [[0, '#120e3f'], [.45, '#3a2f96'], [.8, '#8e55b8'], [1, '#f08fb0']] : [[0, '#2f9bf0'], [.5, '#8fd3ff'], [.85, '#d9f2ff'], [1, '#fff1c1']]).forEach(([p, col]) => gr.addColorStop(p, col));
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (night) for (let i = 0; i < 46; i++) { const x = R() * W, y = R() * H * .55, r = (.35 + R() * .8) * u; c.fillStyle = `rgba(255,255,255,${.5 + R() * .5})`; if (i % 5 === 0) { starPath(c, x, y, r * 2.2, R() * 3); c.fill(); } else { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
    else { for (let i = 0; i < 46; i++) R(); }
    /* moon or sun */
    const mx = W * .2, my = H * .19, mr = 11 * u;
    gr = c.createRadialGradient(mx, my, mr * .5, mx, my, mr * 3.2); gr.addColorStop(0, night ? 'rgba(255,233,168,.55)' : 'rgba(255,240,150,.8)'); gr.addColorStop(1, 'rgba(255,233,168,0)');
    c.fillStyle = gr; c.fillRect(mx - mr * 3.3, my - mr * 3.3, mr * 6.6, mr * 6.6);
    if (!night) { c.strokeStyle = '#ffd43b'; c.lineWidth = 2.2 * u; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .2; c.beginPath(); c.moveTo(mx + Math.cos(a) * mr * 1.3, my + Math.sin(a) * mr * 1.3); c.lineTo(mx + Math.cos(a) * mr * 1.75, my + Math.sin(a) * mr * 1.75); c.stroke(); } }
    gr = c.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(1, night ? '#ffe08a' : '#ffc93c');
    c.fillStyle = gr; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill(); ink(1.1); c.stroke();
    if (night) [[-.3, -.2, .2], [.3, .25, .26], [.1, -.5, .12], [-.45, .4, .13]].forEach(([a, b, r]) => blob(mx + a * mr, my + b * mr, r * mr, r * mr, 'rgba(214,160,60,.45)'));
    else { ink(1.1); c.fillStyle = INK; c.beginPath(); c.arc(mx - mr * .32, my - mr * .1, mr * .09, 0, 7); c.arc(mx + mr * .32, my - mr * .1, mr * .09, 0, 7); c.fill(); c.beginPath(); c.arc(mx, my + mr * .12, mr * .36, .2, Math.PI - .2); c.stroke(); }
    /* rainbow (day) */
    if (!night) { const cx = W * .62, cy = H * .7, rr = Math.min(W * .5, H * .62); ['#ff6b6b', '#ff9f43', '#ffd43b', '#38d9a9', '#4dabf7', '#9775fa'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 2.6 * u; c.beginPath(); c.arc(cx, cy, rr - i * 2.5 * u, Math.PI, 0); c.stroke(); }); }
    /* clouds */
    const cloud = (x, y, s, col) => { c.fillStyle = col; c.beginPath(); c.arc(x - 7 * s, y, 5 * s, 0, 7); c.arc(x, y - 3 * s, 7 * s, 0, 7); c.arc(x + 8 * s, y, 5.5 * s, 0, 7); c.rect(x - 7 * s, y, 15 * s, 5 * s); c.fill(); };
    cloud(W * .52, H * .13, u * 1.1, night ? 'rgba(180,160,255,.55)' : '#ffffff'); cloud(W * .9, H * .36, u * .9, night ? 'rgba(200,170,255,.45)' : 'rgba(255,255,255,.9)'); cloud(W * .08, H * .43, u * .7, night ? 'rgba(200,170,255,.4)' : 'rgba(255,255,255,.85)');
    /* hot-air balloon */
    { const bx = W * .8, by = H * .2, br = 9 * u; ink(1); c.beginPath(); c.moveTo(bx - br * .5, by + br * .8); c.lineTo(bx - br * .28, by + br * 1.5); c.moveTo(bx + br * .5, by + br * .8); c.lineTo(bx + br * .28, by + br * 1.5); c.stroke();
      c.save(); c.beginPath(); c.moveTo(bx, by + br * 1.15); c.bezierCurveTo(bx - br * 1.5, by + br * .2, bx - br * 1.1, by - br, bx, by - br); c.bezierCurveTo(bx + br * 1.1, by - br, bx + br * 1.5, by + br * .2, bx, by + br * 1.15); c.closePath(); c.fillStyle = '#ff6b6b'; c.fill(); c.clip();
      ['#ffd43b', '#4dabf7', '#ffd43b'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.ellipse(bx + (i - 1) * br * .62, by, br * .2, br * 1.3, 0, 0, 7); c.fill(); });
      c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(bx - br * .45, by - br * .45, br * .2, br * .35, -.5, 0, 7); c.fill(); c.restore();
      c.beginPath(); c.moveTo(bx, by + br * 1.15); c.bezierCurveTo(bx - br * 1.5, by + br * .2, bx - br * 1.1, by - br, bx, by - br); c.bezierCurveTo(bx + br * 1.1, by - br, bx + br * 1.5, by + br * .2, bx, by + br * 1.15); c.stroke();
      c.fillStyle = '#c98b4a'; rrect(c, bx - br * .34, by + br * 1.45, br * .68, br * .5, br * .1); c.fill(); c.stroke(); }
    /* bunting along the top */
    { const pts = []; for (let i = 0; i <= 12; i++) { const f = i / 12; pts.push([f * W, H * (.035 + .07 * Math.sin(f * Math.PI)) + (f > .5 ? H * .015 : 0)]); }
      ink(.8); c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke();
      for (let i = 0; i < 12; i++) { const a = pts[i], b = pts[i + 1], f1 = .12, f2 = .88; const x1 = a[0] + (b[0] - a[0]) * f1, y1 = a[1] + (b[1] - a[1]) * f1, x2 = a[0] + (b[0] - a[0]) * f2, y2 = a[1] + (b[1] - a[1]) * f2;
        c.fillStyle = PALETTE[(i * 3 + 1) % 8]; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo((x1 + x2) / 2, (y1 + y2) / 2 + Math.min(7 * u, W / 14)); c.closePath(); c.fill(); c.stroke(); } }
    /* hills */
    const hill = (y0, amp, ph, colA, colB) => { gr = c.createLinearGradient(0, y0 - amp, 0, H); gr.addColorStop(0, colA); gr.addColorStop(1, colB); c.fillStyle = gr; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 24; i++) { const f = i / 24; c.lineTo(f * W, y0 - amp * Math.sin(f * Math.PI * 1.6 + ph) - amp * .4 * Math.sin(f * 7 + ph * 2)); } c.lineTo(W, H); c.closePath(); c.fill(); ink(1); c.stroke(); };
    hill(H * .6, H * .06, .6, night ? '#2f7fb8' : '#63d2a0', night ? '#1f5a94' : '#3fb888');
    /* little house on the far hill */
    { const hx = W * .6, hy = H * .5, s = u * 1.05; ink(.9); c.fillStyle = '#fff3d6'; rrect(c, hx - 6 * s, hy - 5 * s, 12 * s, 10 * s, s); c.fill(); c.stroke(); c.fillStyle = '#f783ac'; c.beginPath(); c.moveTo(hx - 8 * s, hy - 4.5 * s); c.lineTo(hx, hy - 12 * s); c.lineTo(hx + 8 * s, hy - 4.5 * s); c.closePath(); c.fill(); c.stroke(); c.fillStyle = night ? '#ffd43b' : '#74c0fc'; rrect(c, hx - 4 * s, hy - 2.5 * s, 3.4 * s, 3.4 * s, .5 * s); c.fill(); c.stroke(); c.fillStyle = '#9775fa'; rrect(c, hx + 1 * s, hy - 1.5 * s, 3.2 * s, 6.5 * s, .8 * s); c.fill(); c.stroke(); }
    hill(H * .7, H * .05, 2.4, night ? '#27b89a' : '#8ee06a', night ? '#17917c' : '#5cc247');
    /* far tree */
    { const tx = W * .1, ty = H * .64, s = u * 1.2; ink(.9); c.fillStyle = '#b9773f'; rrect(c, tx - s, ty - 2 * s, 2 * s, 8 * s, s * .6); c.fill(); c.stroke(); [[0, -5, 6.5, '#2fb58c'], [-4, -9, 4.6, '#38d9a9'], [3.6, -10, 4.6, '#51e0b5'], [0, -13.500, 4.4, '#7bf0c9']].forEach(([a, b, r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(tx + a * s, ty + b * s, r * s, 0, 7); c.fill(); c.stroke(); }); }
    hill(H * .82, H * .035, 4.2, night ? '#49c774' : '#b6ec6a', night ? '#2c9d58' : '#7fcf45');
    /* winding path */
    c.fillStyle = night ? '#f4dba6' : '#ffe8b0'; ink(.9); c.beginPath(); c.moveTo(W * .36, H); c.bezierCurveTo(W * .42, H * .9, W * .64, H * .9, W * .58, H * .82); c.bezierCurveTo(W * .56, H * .79, W * .5, H * .79, W * .5, H * .775); c.lineTo(W * .545, H * .775); c.bezierCurveTo(W * .6, H * .79, W * .7, H * .8, W * .68, H * .86); c.bezierCurveTo(W * .66, H * .93, W * .58, H * .95, W * .56, H); c.closePath(); c.fill(); c.stroke();
    /* flowers and mushrooms */
    for (let i = 0; i < 16; i++) { const x = R() * W, y = H * (.86 + R() * .13), s = (.9 + R() * .7) * u, col = PALETTE[Math.floor(R() * 8)]; ink(.5); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 3 * s); c.stroke(); c.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k * 1.257; c.beginPath(); c.arc(x + Math.cos(a) * 1.4 * s, y + Math.sin(a) * 1.4 * s, s, 0, 7); c.fill(); } c.fillStyle = '#fff8ea'; c.beginPath(); c.arc(x, y, .8 * s, 0, 7); c.fill(); }
    /* toy block tower (right) and ball (left) */
    { const s = u * 1.25, x = W * .9, y = H * .9; ink(1);
      [[-9, -8, '#4dabf7'], [0, -8, '#ff6b6b'], [-4.500, -16, '#ffd43b'], [-4.500, -24, '#9775fa']].forEach(([a, b, col], i) => { gr = c.createLinearGradient(x + a * s, y + b * s, x + (a + 8) * s, y + (b + 8) * s); gr.addColorStop(0, mix(col, '#ffffff', .3)); gr.addColorStop(1, mix(col, INK, .15)); c.fillStyle = gr; rrect(c, x + a * s, y + b * s, 8 * s, 8 * s, 1.4 * s); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; if (i % 2) { c.beginPath(); c.arc(x + (a + 4) * s, y + (b + 4) * s, 2 * s, 0, 7); c.fill(); } else { starPath(c, x + (a + 4) * s, y + (b + 4) * s, 2.4 * s, 0); c.fill(); } }); }
    { const s = u * 1.2, x = W * .07, y = H * .9, r = 6 * s; blob(x, y + r * .95, r * .9, r * .22, 'rgba(10,8,40,.25)'); gr = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); gr.addColorStop(0, '#fff3bf'); gr.addColorStop(.5, '#ffd43b'); gr.addColorStop(1, '#f08c00'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); ink(1); c.stroke(); c.save(); c.clip(); c.strokeStyle = '#ff6b6b'; c.lineWidth = 2 * s; c.beginPath(); c.ellipse(x, y, r * .45, r, .4, 0, 7); c.stroke(); c.restore(); }
    /* picnic blanket under the hero */
    { const x = W * .5, y = H * .9, rw = Math.min(W * .3, 34 * u), rh = 5.5 * u; c.save(); c.beginPath(); c.ellipse(x, y, rw, rh, 0, 0, 7); c.fillStyle = '#ff8787'; c.fill(); c.clip(); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = -8; i <= 8; i++) for (let j = -2; j <= 2; j++) if ((i + j) & 1) c.fillRect(x + i * rw / 8, y + j * rh / 2, rw / 8, rh / 2); c.restore(); ink(1); c.beginPath(); c.ellipse(x, y, rw, rh, 0, 0, 7); c.stroke(); }
    /* fireflies / butterflies */
    for (let i = 0; i < 9; i++) { const x = R() * W, y = H * (.4 + R() * .45), r = (.7 + R() * .6) * u; if (night) { gr = c.createRadialGradient(x, y, 0, x, y, r * 3.5); gr.addColorStop(0, 'rgba(255,240,150,.95)'); gr.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = gr; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); } else { c.fillStyle = PALETTE[(i * 5 + 2) % 8]; ink(.4); c.beginPath(); c.ellipse(x - r, y, r, r * 1.4, -.5, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(x + r, y, r, r * 1.4, .5, 0, 7); c.fill(); c.stroke(); } }
    /* the toys */
    const toy = (im, x, y, hh, flip) => { const ww = hh * .9; blob(x, y - hh * .02, ww * .36, hh * .06, 'rgba(10,8,40,.28)'); if (imgOk(im)) { c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(im, -ww / 2, -hh, ww, hh); c.restore(); } else { c.fillStyle = PALETTE[Math.floor(x) % 8]; c.beginPath(); c.arc(x, y - hh * .45, hh * .36, 0, 7); c.fill(); ink(1.2); c.stroke(); } };
    const th = Math.min(H * .46, W * .5);
    toy(imgs[3], W * .36, H * .66, th * .46, false);
    toy(imgs[1], W * .2, H * .87, th * .74, false);
    toy(imgs[2], W * .78, H * .86, th * .7, true);
    toy(imgs[0], W * .5, H * .93, th, false);
  }

  /* one side of a piece: a straight line, or a line with a round knob that sticks out along (nx, ny) * e.s */
  function edge(g, x0, y0, x1, y1, nx, ny, e, rev, k) {
    if (!e || !e.s) { g.lineTo(x1, y1); return; }
    const L = Math.hypot(x1 - x0, y1 - y0), tx = (x1 - x0) / L, ty = (y1 - y0) / L, m = L * (rev ? 1 - e.pos : e.pos), h = k * e.s;
    const X = (a, b) => x0 + tx * (m + a * k) + nx * b * h, Y = (a, b) => y0 + ty * (m + a * k) + ny * b * h;
    const C = (a1, b1, a2, b2, a3, b3) => g.bezierCurveTo(X(a1, b1), Y(a1, b1), X(a2, b2), Y(a2, b2), X(a3, b3), Y(a3, b3));
    g.lineTo(X(-.36, 0), Y(-.36, 0));
    C(-.16, 0, -.14, .14, -.2, .3); C(-.26, .44, -.44, .48, -.42, .68); C(-.42, .9, -.2, 1, 0, 1);
    C(.2, 1, .42, .9, .42, .68); C(.44, .48, .26, .44, .2, .3); C(.14, .14, .16, 0, .36, 0);
    g.lineTo(x1, y1);
  }

  registerGame({
    id: 'jigsaw', name: 'Toy Jigsaw', color: '#9775fa', maxLevel: 10,
    icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M6 12h12c-2-5 1-8 6-8s8 3 6 8h12v12c5-2 8 1 8 6s-3 8-8 6v8H6V32c-5 2-8-1-8-6s3-8 8-6z" transform="translate(4 4) scale(.82)" fill="#fff8ea"/><circle cx="19" cy="29" r="2.200" fill="${INK}" stroke="none"/><circle cx="28" cy="29" r="2.200" fill="${INK}" stroke="none"/><path d="M19 35q4.500 4 9 0" fill="none" stroke-width="2.500" stroke-linecap="round"/></svg>`,
    hint: 'Drag the pieces!',
    start(ctx) {
      const root = ctx.root, level = clamp(ctx.level, 1, 10);
      const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
      root.appendChild(cv);
      let V = fitCanvas(cv), g = V.g;
      const TOP = 54, PAD = 8;
      const [long, short, knobby] = LV[level];
      const boardArea = (w, h) => w > h ? { x: PAD, y: TOP, w: w - clamp(w * .4, 150, w * .46) - 3 * PAD, h: h - TOP - PAD } : { x: PAD, y: TOP, w: w - 2 * PAD, h: (h - TOP) * .57 - PAD };
      const a0 = boardArea(V.w, V.h), land0 = a0.w >= a0.h, cols = land0 ? long : short, rows = land0 ? short : long, n = cols * rows;
      const ASPECT = (cols / rows) * clamp((a0.w / Math.max(40, a0.h)) / (cols / rows), .82, 1.3);
      const theme = Math.random() < .6 ? 0 : 1, seed = irnd(1, 1e9);
      const others = shuffle(ctx.friends.filter(f => f !== ctx.hero && f.name !== ctx.hero.name));
      const imgs = [ctx.hero, others[0] || FRIENDS[0], others[1] || FRIENDS[1], others[2] || FRIENDS[2]].map(sp => toyImage(sp, 400));
      const ghostA = clamp(.42 - level * .038, .04, .4), lineA = clamp(.42 - level * .025, .14, .4), tol = .56 - level * .026;
      /* edges: hE[r][c] is the cut above row r, vE[r][c] the cut left of column c */
      const mk = () => ({ s: knobby ? (Math.random() < .5 ? 1 : -1) : 0, pos: rnd(.42, .58) });
      const hE = Array.from({ length: rows }, () => Array.from({ length: cols }, mk)), vE = Array.from({ length: rows }, () => Array.from({ length: cols }, mk));
      const order = shuffle(Array.from({ length: n }, (_, i) => i));
      const pieces = Array.from({ length: n }, (_, i) => ({ i, c: i % cols, r: Math.floor(i / cols), slot: order[i], x: 0, y: 0, s: .5, tx: 0, ty: 0, ts: .5, hx: 0, hy: 0, placed: false, miss: 0, pop: 0, cv: null }));
      let draw = pieces.slice().sort((a, b) => a.slot - b.slot);   // paint order: last is on top
      let B = { x: 0, y: 0, w: 10, h: 10, fr: 8 }, TR = { x: 0, y: 0, w: 10, h: 10 }, cw = 10, ch = 10, K = 0, M = 4, bg = null, pic = null;
      let ready = false, waited = 0, drag = null, placed = 0, misses = 0, fin = -1, over = false, near = false, started = false;
      const parts = [];

      function piecePath(c2, p) {
        const x0 = -cw / 2, y0 = -ch / 2, x1 = cw / 2, y1 = ch / 2;
        c2.beginPath(); c2.moveTo(x0, y0);
        edge(c2, x0, y0, x1, y0, 0, 1, p.r > 0 ? hE[p.r][p.c] : null, false, K);
        edge(c2, x1, y0, x1, y1, 1, 0, p.c < cols - 1 ? vE[p.r][p.c + 1] : null, false, K);
        edge(c2, x1, y1, x0, y1, 0, 1, p.r < rows - 1 ? hE[p.r + 1][p.c] : null, true, K);
        edge(c2, x0, y1, x0, y0, 1, 0, p.c > 0 ? vE[p.r][p.c] : null, true, K);
        c2.closePath();
      }
      function layout(first) {
        V = fitCanvas(cv); g = V.g;
        const w = V.w, h = V.h, a = boardArea(w, h), land = w > h;
        const fr = clamp(Math.min(a.w, a.h) * .035, 6, 14);
        const bw = Math.min(a.w - 2 * fr, (a.h - 2 * fr) * ASPECT), bh = bw / ASPECT;
        /* the board hugs one side and the tray gets every bit of space that is left, so tray pieces stay as big as they can */
        if (land) { B = { x: PAD + fr, y: a.y + (a.h - bh) / 2, w: bw, h: bh, fr }; const tx = B.x + bw + fr + PAD + 2; TR = { x: tx, y: TOP, w: w - PAD - tx, h: h - TOP - PAD }; }
        else { B = { x: a.x + (a.w - bw) / 2, y: TOP + fr, w: bw, h: bh, fr }; const ty = B.y + bh + fr + PAD + 2; TR = { x: PAD, y: ty, w: w - 2 * PAD, h: h - PAD - ty }; }
        cw = bw / cols; ch = bh / rows; K = knobby ? .25 * Math.min(cw, ch) : 0; M = Math.ceil(K) + 4;
        /* tray slots: the grid that lets the pieces be as big as possible */
        const iw = TR.w - 16, ih = TR.h - 16, pw = cw + 1.3 * K, ph = ch + 1.3 * K; let best = { s: 0, sc: 1, sr: n };
        for (let sc = 1; sc <= n; sc++) { const sr = Math.ceil(n / sc), s = Math.min(1, iw / sc * .96 / pw, ih / sr * .96 / ph); if (s > best.s + 1e-6) best = { s, sc, sr }; }
        for (const p of pieces) {
          const col = p.slot % best.sc, row = Math.floor(p.slot / best.sc), inRow = row === best.sr - 1 ? n - row * best.sc : best.sc;
          p.hx = TR.x + 8 + (col + .5 + (best.sc - inRow) / 2) * iw / best.sc; p.hy = TR.y + 8 + (row + .5) * ih / best.sr; p.hs = best.s;
          p.gx = B.x + (p.c + .5) * cw; p.gy = B.y + (p.r + .5) * ch;
          if (p.placed) { p.tx = p.gx; p.ty = p.gy; p.ts = 1; } else { p.tx = p.hx; p.ty = p.hy; p.ts = p.hs; }
          if (first || p !== (drag && drag.p)) { p.x = p.tx; p.y = p.ty; p.s = p.ts; }
        }
        if (ready) buildArt(); else paintBg(null);
      }
      function buildArt() {
        const d = V.d;
        pic = document.createElement('canvas'); pic.width = Math.max(2, Math.round(B.w * d)); pic.height = Math.max(2, Math.round(B.h * d));
        const pc = pic.getContext('2d'); pc.setTransform(d, 0, 0, d, 0, 0); paintPicture(pc, B.w, B.h, theme, seed, imgs);
        for (const p of pieces) {
          const c1 = document.createElement('canvas'); c1.width = Math.ceil((cw + 2 * M) * d); c1.height = Math.ceil((ch + 2 * M) * d);
          const c2 = c1.getContext('2d'); c2.setTransform(d, 0, 0, d, 0, 0); c2.translate(cw / 2 + M, ch / 2 + M);
          c2.save(); piecePath(c2, p); c2.clip();
          c2.drawImage(pic, -(p.c + .5) * cw, -(p.r + .5) * ch, B.w, B.h);
          c2.lineJoin = 'round';                                     // bevel: light from the top-left
          c2.save(); c2.translate(1.2, 1.2); piecePath(c2, p); c2.strokeStyle = 'rgba(255,255,255,.6)'; c2.lineWidth = 2.4; c2.stroke(); c2.restore();
          c2.save(); c2.translate(-1.2, -1.2); piecePath(c2, p); c2.strokeStyle = 'rgba(20,14,60,.42)'; c2.lineWidth = 2.4; c2.stroke(); c2.restore();
          c2.restore();
          piecePath(c2, p); c2.strokeStyle = 'rgba(34,28,77,.75)'; c2.lineWidth = 1.1; c2.stroke();
          p.cv = c1;
        }
        paintBg(pic);
      }
      function paintBg(picture) {
        const w = V.w, h = V.h, d = V.d;
        bg = document.createElement('canvas'); bg.width = Math.round(w * d); bg.height = Math.round(h * d);
        const b = bg.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0);
        let gr = b.createLinearGradient(0, 0, w * .3, h); gr.addColorStop(0, '#16123c'); gr.addColorStop(.6, '#2c2670'); gr.addColorStop(1, '#40368f');
        b.fillStyle = gr; b.fillRect(0, 0, w, h);
        const R = seeded(7);
        for (let i = 0; i < 34; i++) { const x = R() * w, y = R() * h, r = 6 + R() * 26; gr = b.createRadialGradient(x, y, 0, x, y, r); const col = ['255,233,168', '151,117,250', '77,171,247', '247,131,172'][i % 4]; gr.addColorStop(0, `rgba(${col},.13)`); gr.addColorStop(1, `rgba(${col},0)`); b.fillStyle = gr; b.fillRect(x - r, y - r, r * 2, r * 2); }
        b.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 30; i++) { starPath(b, R() * w, R() * h, 1.5 + R() * 2.5, R() * 3); b.fill(); }
        /* board: wooden frame around dark felt */
        const f = B.fr, X = B.x - f, Y = B.y - f, Wd = B.w + 2 * f, Hd = B.h + 2 * f;
        b.save(); b.shadowColor = 'rgba(5,3,30,.55)'; b.shadowBlur = 18; b.shadowOffsetY = 7;
        gr = b.createLinearGradient(X, Y, X + Wd, Y + Hd); gr.addColorStop(0, '#f2c98f'); gr.addColorStop(.5, '#d79f5e'); gr.addColorStop(1, '#b97b3d');
        b.fillStyle = gr; rrect(b, X, Y, Wd, Hd, f + 6); b.fill(); b.restore();
        b.strokeStyle = 'rgba(90,50,20,.6)'; b.lineWidth = 2; rrect(b, X, Y, Wd, Hd, f + 6); b.stroke();
        b.strokeStyle = 'rgba(255,255,255,.4)'; b.lineWidth = 1.5; b.beginPath(); b.moveTo(X + 3, Y + Hd - f - 6); b.lineTo(X + 3, Y + f + 6); b.quadraticCurveTo(X + 3, Y + 3, X + f + 6, Y + 3); b.lineTo(X + Wd - f - 6, Y + 3); b.stroke();
        gr = b.createLinearGradient(0, B.y, 0, B.y + B.h); gr.addColorStop(0, '#1d1850'); gr.addColorStop(1, '#2a236a');
        b.fillStyle = gr; b.fillRect(B.x, B.y, B.w, B.h);
        if (picture) { b.globalAlpha = V.w < 500 ? Math.max(.18, ghostA) : ghostA; /* small screens always keep a guide they can see */ b.drawImage(picture, B.x, B.y, B.w, B.h); b.globalAlpha = 1; }
        b.save(); b.beginPath(); b.rect(B.x, B.y, B.w, B.h); b.clip();
        b.strokeStyle = `rgba(255,255,255,${lineA})`; b.lineWidth = 1.5; b.setLineDash([5, 5]);
        for (const p of pieces) { b.save(); b.translate(B.x + (p.c + .5) * cw, B.y + (p.r + .5) * ch); piecePath(b, p); b.stroke(); b.restore(); }
        b.restore(); b.setLineDash([]);
        gr = b.createLinearGradient(0, B.y, 0, B.y + 12); gr.addColorStop(0, 'rgba(5,3,30,.45)'); gr.addColorStop(1, 'rgba(5,3,30,0)'); b.fillStyle = gr; b.fillRect(B.x, B.y, B.w, 12);
        b.strokeStyle = 'rgba(60,30,10,.7)'; b.lineWidth = 1.5; b.strokeRect(B.x, B.y, B.w, B.h);
        /* tray */
        b.save(); b.shadowColor = 'rgba(5,3,30,.45)'; b.shadowBlur = 14; b.shadowOffsetY = 5;
        gr = b.createLinearGradient(0, TR.y, 0, TR.y + TR.h); gr.addColorStop(0, '#5548b8'); gr.addColorStop(1, '#3d3399');
        b.fillStyle = gr; rrect(b, TR.x, TR.y, TR.w, TR.h, 22); b.fill(); b.restore();
        gr = b.createLinearGradient(0, TR.y, 0, TR.y + TR.h); gr.addColorStop(0, '#2b2470'); gr.addColorStop(1, '#352c86');
        b.fillStyle = gr; rrect(b, TR.x + 5, TR.y + 5, TR.w - 10, TR.h - 10, 17); b.fill();
        b.strokeStyle = 'rgba(177,151,252,.55)'; b.lineWidth = 2; b.setLineDash([2, 9]); b.lineCap = 'round'; rrect(b, TR.x + 10, TR.y + 10, TR.w - 20, TR.h - 20, 13); b.stroke(); b.setLineDash([]);
      }
      function spark(x, y, k, sp = 120) {
        for (let i = 0; i < k; i++) { const a = rnd(0, 6.283), v = rnd(.3, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: rnd(.4, .9), max: .9, r: rnd(2, 5), col: pick(['#ffd43b', '#fff8ea', '#ffe9a8', '#f783ac', '#38d9a9']), star: Math.random() < .6 }); }
      }
      const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      const onDown = e => {
        S.unlock();
        if (!ready || drag || fin >= 0) return;
        const [x, y] = pos(e); let bp = null, bd = 1e9;
        for (const p of pieces) { if (p.placed) continue; const d = Math.hypot(p.x - x, p.y - y), reach = Math.max(34, Math.max(cw, ch) * p.s * .62 + 8); if (d < reach && d < bd) { bd = d; bp = p; } }
        if (!bp) return;
        e.preventDefault();
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
        drag = { p: bp, id: e.pointerId, x, y, lift: e.pointerType === 'mouse' ? 0 : Math.min(ch * .45, 34) };
        draw = draw.filter(q => q !== bp); draw.push(bp); near = false; started = true;
        S.tap(); S.tone(520, .05, 'sine', .05);
      };
      const onMove = e => { if (drag && e.pointerId === drag.id) { [drag.x, drag.y] = pos(e); } };
      function release(cancelled) {
        const p = drag.p, d = Math.hypot(p.x - p.gx, p.y - p.gy); drag = null; near = false;
        if (!cancelled && d < tol * Math.min(cw, ch)) {
          p.placed = true; p.tx = p.gx; p.ty = p.gy; p.ts = 1; p.pop = 1; placed++;
          draw = draw.filter(q => q !== p); draw.unshift(p);
          S.pop(); S.note(392 * Math.pow(2, [0, 2, 4, 7, 9, 12][placed % 6] / 12)); spark(p.gx, p.gy, 12);
          ctx.hud.set('Pieces', `${placed}/${n}`);
          if (placed === n) { fin = 0; S.star(); }
          return;
        }
        p.tx = p.hx; p.ty = p.hy; p.ts = p.hs;
        const onBoard = p.x > B.x - cw * .3 && p.x < B.x + B.w + cw * .3 && p.y > B.y - ch * .3 && p.y < B.y + B.h + ch * .3;
        if (!cancelled && onBoard) { misses++; p.miss++; S.tone(240, .12, 'sine', .07, 0, 180); } else S.drop();
      }
      const onUp = e => { if (drag && e.pointerId === drag.id) { [drag.x, drag.y] = pos(e); release(e.type === 'pointercancel'); } };
      cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);

      function drawPiece(p, shadow) {
        if (!p.cv) return;
        const pw = (cw + 2 * M) * p.s, ph = (ch + 2 * M) * p.s, k = 1 + Math.sin(Math.min(1, p.pop) * Math.PI) * .07;
        if (shadow) { g.save(); g.shadowColor = 'rgba(5,3,30,.5)'; g.shadowBlur = shadow * V.d; g.shadowOffsetY = shadow * .5 * V.d; g.drawImage(p.cv, p.x - pw * k / 2, p.y - ph * k / 2, pw * k, ph * k); g.restore(); }
        else g.drawImage(p.cv, p.x - pw * k / 2, p.y - ph * k / 2, pw * k, ph * k);
      }
      function frame(dt, t) {
        const w = V.w, h = V.h;
        if (!ready) {
          waited += dt;
          if (imgs.every(imgOk) || waited > 2.5) { ready = true; buildArt(); ctx.hud.set('Pieces', `0/${n}`); }
        }
        for (const p of pieces) {
          if (drag && drag.p === p) { const k = Math.min(1, dt * 30); p.x += (drag.x - p.x) * k; p.y += (drag.y - drag.lift - p.y) * k; p.s += (1 - p.s) * Math.min(1, dt * 16); }
          else { const k = Math.min(1, dt * (p.placed ? 22 : 11)); p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; p.s += (p.ts - p.s) * k; }
          if (p.pop > 0) p.pop = Math.max(0, p.pop - dt * 3);
        }
        g.drawImage(bg, 0, 0, w, h);
        if (!ready) return;
        for (const p of draw) if (p.placed) drawPiece(p, 0);
        if (drag) {                                                   // show where the held piece will click in
          const p = drag.p, d = Math.hypot(p.x - p.gx, p.y - p.gy), close = d < tol * Math.min(cw, ch);
          if (close && !near) S.tone(880, .04, 'sine', .04); near = close;
          if (close || p.miss >= 2) { g.save(); g.translate(p.gx, p.gy); piecePath(g, p); g.fillStyle = `rgba(255,233,168,${close ? .3 : .12 + .1 * Math.sin(t * 6)})`; g.fill(); g.strokeStyle = `rgba(255,233,168,${close ? .95 : .6})`; g.lineWidth = 3; g.shadowColor = '#ffe9a8'; g.shadowBlur = 12 * V.d; g.stroke(); g.restore(); }
        }
        if (fin >= 0) {
          fin += dt;
          g.save(); g.globalAlpha = clamp(fin * 2.5, 0, 1); g.drawImage(pic, B.x, B.y, B.w, B.h); g.globalAlpha = 1;
          g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip();
          const sx = B.x - B.w * .4 + (B.w * 1.8) * clamp((fin - .15) / .8, 0, 1), gr = g.createLinearGradient(sx - B.w * .25, 0, sx + B.w * .25, B.h * .3);
          gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(B.x, B.y, B.w, B.h); g.restore();
          if (Math.random() < dt * 22) spark(B.x + Math.random() * B.w, B.y + Math.random() * B.h, 2, 70);
          if (fin > 1.5 && !over) { over = true; ctx.done({ win: true, score: Math.max(1, n * 10 - misses), stars: misses <= Math.floor(n / 5) + 1 ? 3 : 2 }); return; }
        }
        for (const p of draw) if (!p.placed && !(drag && drag.p === p)) drawPiece(p, 5);
        if (!started && fin < 0 && draw.length) {                     // a little wiggle invites the first drag
          const p = draw[draw.length - 1], k = (t * .8) % 1; if (!p.placed) { g.strokeStyle = `rgba(255,248,234,${.8 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, Math.max(cw, ch) * p.s * (.45 + k * .35), 0, 7); g.stroke(); }
        }
        if (drag) drawPiece(drag.p, 14);
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 170 * dt;
          const k = p.life / p.max; g.globalAlpha = Math.min(1, k * 1.6); g.fillStyle = p.col;
          if (p.star) { starPath(g, p.x, p.y, p.r * 1.5 * (.5 + k * .5), p.life * 5); g.fill(); } else { g.beginPath(); g.arc(p.x, p.y, p.r * k, 0, 7); g.fill(); }
        }
        g.globalAlpha = 1;
      }
      layout(true);
      const stopLoop = loopRAF(frame);
      return {
        stop() { stopLoop(); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); },
        resize() { layout(false); },
      };
    }
  });
})();
