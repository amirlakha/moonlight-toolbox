/* Toy Parade: toys march in along the carpet; tap the drum as each one steps on the glowing spot. */
registerGame({
  id: 'drums', name: 'Toy Parade', color: '#ff6b6b', maxLevel: 10,
  icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M8 20v14c0 4 7 7 16 7s16-3 16-7V20" fill="#ffa8a8"/><ellipse cx="24" cy="20" rx="16" ry="7" fill="#fff8ea"/><path d="M8 24l8 13 8-10 8 10 8-13" fill="none" stroke-width="2.200"/><path d="M12 4l9 11M37 4l-9 11" fill="none"/></svg>`,
  hint: 'Tap the drum in time!',
  start(ctx) {
    const L = ctx.level, K = L <= 2 ? 1 : L <= 5 ? 2 : L <= 8 ? 3 : 4;
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
    ctx.root.appendChild(cv);
    let V = fitCanvas(cv), g = V.g;
    const COLS = ['#ff6b6b', '#4dabf7', '#ffd43b', '#38d9a9'];
    const heroIm = toyImage(ctx.hero, 200);
    const faces = shuffle(ctx.friends).slice(0, 8).map(f => toyImage(f, 170));
    /* ---------- the song: an invented beat, different every time ---------- */
    const bpm = 70 + L * 4, beat = 60 / bpm, N = 16 + 3 * L;
    const gaps = L <= 2 ? [2, 2, 2, 1] : L <= 4 ? [2, 2, 1] : L <= 6 ? [2, 1, 1, 1.5] : L <= 8 ? [2, 1, 1, 1.5, 1.5] : [2, 1, 1, 1, 1.5, 1.5];
    const notes = [];
    for (let i = 0, b = 4, lane = irnd(0, K - 1); i < N; i++) {
      const gp = i ? pick(gaps) : 0; b += gp;
      if (i && K > 1 && Math.random() > .42) lane = gp <= 1 ? clamp(lane + pick([-1, 1]), 0, K - 1) : irnd(0, K - 1);
      notes.push({ b, lane, state: 0, face: i % faces.length, jt: 0, puff: 0 });
    }
    const endBeat = notes[N - 1].b + 2.4;
    const share = .6 + (L - 1) / 9 * .15, needHits = Math.ceil(N * share);
    const winGood = clamp(.3 - L * .012, .18, .3), winPerf = .09;
    const root = 110 * Math.pow(2, pick([0, 2, 3, 5]) / 12), PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
    const bass = Array.from({ length: 8 }, (_, i) => i ? pick([0, 0, 5, 7, 7, 10]) : 0);
    const mel = []; for (let i = 0, k = 2; i < N; i++) { mel.push(k); k = clamp(k + pick([-2, -1, -1, 1, 1, 2]), 0, 7); }

    let lay = null, songT = -.6, hits = 0, perfects = 0, judged = 0, over = false, lastHB = -1;
    let pops = [], parts = [], drumA = [0, 0, 0, 0], heroLane = 0, heroY = null, heroHop = 0, started = false;
    const st = { notes, beat, K, get now() { return songT; }, get lay() { return lay; }, get hits() { return hits; }, needHits };
    function layout() {
      const w = V.w, h = V.h, top = 58, bottom = h - 8, avail = bottom - top;
      const lh = Math.min(avail / K, 170, Math.max(64, avail * .62)), gh = lh * K, y0 = bottom - gh - (avail - gh) * .22;
      const dr = clamp(lh * .36, 22, 58), dx = 12 + dr * 1.15, th = Math.max(lh * .9, Math.min(74, lh * 1.15)), tw = th * .9, spotX = dx + dr + tw * .62;
      lay = { w, h, top, bottom, lh, gh, y0, dr, dx, th, tw, spotX, beatPx: Math.max(tw * .8, (w - spotX) / 4.2) };
      heroY = null;
    }
    const laneBase = i => lay.y0 + (i + .84) * lay.lh;
    const laneAt = y => clamp(Math.floor((y - lay.y0) / lay.lh), 0, K - 1);
    function burst(x, y, n, cols, sp = 150) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.3, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .4, g: 300, life: rnd(.4, .8), t: 0, r: rnd(2, 5), c: pick(cols), star: Math.random() < .5 }); } }
    function tap(lane) {
      if (over) return;
      S.unlock(); started = true; drumA[lane] = 1; heroLane = lane; heroHop = 1;
      let best = null, bd = 9;
      for (const n of notes) { if (n.state || n.lane !== lane) continue; const dd = Math.abs(n.b * beat - songT); if (dd < bd) { bd = dd; best = n; } if (n.b * beat > songT + 1) break; }
      if (best && bd <= winGood) {
        const perfect = bd <= winPerf, i = notes.indexOf(best), x = lay.spotX, y = laneBase(lane);
        best.state = 1; hits++; judged++; if (perfect) perfects++;
        S.drum(); S.tone(root * 4 * Math.pow(2, PENTA[mel[i]] / 12), .3, 'triangle', .16); if (perfect) S.tone(root * 8 * Math.pow(2, PENTA[mel[i]] / 12), .2, 'sine', .07, .05);
        ctx.hud.set('Hits', `${hits}/${needHits}`);
        pops.push({ x, y: y - lay.th * .95, t: 0, text: perfect ? 'Perfect!' : 'Good!', c: perfect ? '#ffd43b' : '#fff8ea' });
        burst(x, y - lay.th * .4, perfect ? 14 : 7, perfect ? ['#ffd43b', '#fff', '#ffe9a8', COLS[lane]] : ['#fff', COLS[lane]]);
      } else { S.tone(170, .16, 'sine', .22, 0, 70); }
    }
    const onDown = e => { e.preventDefault(); const r = cv.getBoundingClientRect(); tap(laneAt(e.clientY - r.top)); };
    cv.addEventListener('pointerdown', onDown);

    /* ---------- art ---------- */
    function drawRoom(t, cb) {
      const { w, h, y0, lh, gh } = lay, fy = y0 - 6;
      let gr = g.createLinearGradient(0, 0, 0, Math.max(60, fy)); gr.addColorStop(0, '#191545'); gr.addColorStop(1, '#3a3187'); g.fillStyle = gr; g.fillRect(0, 0, w, Math.max(60, fy) + 2);
      /* wallpaper dots and stars */
      for (let i = 0; i < 60; i++) { const x = (i * 83.7) % w, y = 56 + (i * 47.3) % Math.max(10, fy - 56); if (y > fy - 8) continue; g.fillStyle = `rgba(255,255,255,${i % 5 ? .06 : .14})`; if (i % 5) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } else { starPath(g, x, y, 7, i); g.fill(); } }
      if (fy > 240) {   /* a moonlit window */
        const wx = w * .7, wy = 96, ww = clamp(w * .2, 80, 150), wh = Math.min(fy - 150, ww * 1.1);
        gr = g.createRadialGradient(wx + ww / 2, wy + wh / 2, 10, wx + ww / 2, wy + wh / 2, ww * 1.5); gr.addColorStop(0, 'rgba(255,233,168,.2)'); gr.addColorStop(1, 'rgba(255,233,168,0)'); g.fillStyle = gr; g.fillRect(wx - ww, wy - wh * .6, ww * 3, wh * 2.2);
        rrect(g, wx, wy, ww, wh, 14); gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#0f0c2e'); gr.addColorStop(1, '#40368f'); g.fillStyle = gr; g.fill();
        g.save(); g.clip(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(wx + ww * .66, wy + wh * .36, ww * .16, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { g.globalAlpha = .4 + .5 * Math.abs(Math.sin(t + i)); g.beginPath(); g.arc(wx + (i * 37.1) % ww, wy + (i * 23.9) % wh, 1.4, 0, 7); g.fill(); } g.globalAlpha = 1; g.restore();
        rrect(g, wx, wy, ww, wh, 14); g.strokeStyle = '#8d6bd1'; g.lineWidth = 7; g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.moveTo(wx, wy + wh / 2); g.lineTo(wx + ww, wy + wh / 2); g.stroke();
      }
      if (fy > 100) {   /* bunting */
        const by = 60, n = Math.max(6, Math.round(w / 56)), sag = Math.min(26, fy - 92);
        g.strokeStyle = 'rgba(255,248,234,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, by); g.quadraticCurveTo(w / 2, by + sag * 2, w + 4, by); g.stroke();
        for (let i = 0; i < n; i++) { const f = (i + .5) / n, x = f * w, y = by + sag * 4 * f * (1 - f) * 1 + Math.sin(t * 2 + i) * 1; g.fillStyle = PALETTE[i % 8]; g.beginPath(); g.moveTo(x - 13, y); g.lineTo(x + 13, y); g.lineTo(x + Math.sin(t * 2 + i) * 2, y + 24); g.closePath(); g.fill(); g.strokeStyle = 'rgba(34,28,77,.5)'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(); }
      }
      /* floorboards */
      gr = g.createLinearGradient(0, fy, 0, h); gr.addColorStop(0, '#5a3d7a'); gr.addColorStop(1, '#2f2258'); g.fillStyle = gr; g.fillRect(0, fy, w, h - fy);
      g.fillStyle = '#7e5aa8'; g.fillRect(0, fy - 8, w, 8); g.fillStyle = 'rgba(11,9,38,.3)'; g.fillRect(0, fy, w, 5);
      g.strokeStyle = 'rgba(11,9,38,.22)'; g.lineWidth = 2; g.beginPath(); for (let x = -h; x < w + h; x += 90) { g.moveTo(x, h); g.lineTo(x + (w / 2 - x) * .35, fy); } g.stroke();
      /* carpet runners */
      for (let i = 0; i < K; i++) {
        const y = y0 + i * lh + lh * .52, ch = lh * .42, c = COLS[i];
        g.fillStyle = 'rgba(11,9,38,.3)'; rrect(g, 6, y + 4, w + 30, ch, ch * .3); g.fill();
        gr = g.createLinearGradient(0, y, 0, y + ch); gr.addColorStop(0, mix(c, '#2d2769', .35)); gr.addColorStop(1, mix(c, '#1b1740', .6)); rrect(g, 6, y, w + 30, ch, ch * .3); g.fillStyle = gr; g.fill();
        g.strokeStyle = mix(c, '#ffffff', .35); g.lineWidth = 2.5; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(16, y + 6); g.lineTo(w, y + 6); g.moveTo(16, y + ch - 6); g.lineTo(w, y + ch - 6); g.stroke(); g.setLineDash([]);
        g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
        for (let x = lay.spotX + lay.beatPx - ((cb % 1) * lay.beatPx); x < w + 20; x += lay.beatPx) { g.beginPath(); g.moveTo(x + ch * .14, y + ch * .3); g.lineTo(x - ch * .14, y + ch * .5); g.lineTo(x + ch * .14, y + ch * .7); g.stroke(); }
      }
    }
    function drawDrum(x, base, r, col, a) {
      const hgt = r * 1.05, ry = r * .34, top = base - hgt - ry * .2;
      g.fillStyle = 'rgba(11,9,38,.3)'; g.beginPath(); g.ellipse(x, base - ry * .6, r * 1.15, ry * .9, 0, 0, 7); g.fill();
      const gr = g.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, mix(col, '#ffffff', .3)); gr.addColorStop(.5, col); gr.addColorStop(1, mix(col, INK, .4));
      g.beginPath(); g.moveTo(x - r, top); g.lineTo(x - r, base - ry); g.ellipse(x, base - ry, r, ry, 0, Math.PI, 0, true); g.lineTo(x + r, top); g.closePath(); g.fillStyle = gr; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
      g.save(); g.clip(); g.strokeStyle = 'rgba(255,248,234,.85)'; g.lineWidth = Math.max(1.5, r * .06); g.beginPath(); for (let i = 0; i <= 6; i++) { const px = x - r + i * r / 3; g[i ? 'lineTo' : 'moveTo'](px, i % 2 ? base - ry * .4 : top + ry * .8); } g.stroke(); g.restore();
      g.strokeStyle = '#ffd43b'; g.lineWidth = Math.max(3, r * .13); g.beginPath(); g.ellipse(x, base - ry, r, ry, 0, Math.PI, 0, true); g.stroke();
      const sk = g.createLinearGradient(0, top - ry, 0, top + ry); sk.addColorStop(0, '#fffdf5'); sk.addColorStop(1, '#f1e3c4');
      g.beginPath(); g.ellipse(x, top, r, ry, 0, 0, 7); g.fillStyle = sk; g.fill(); g.strokeStyle = '#ffd43b'; g.lineWidth = Math.max(3, r * .14); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(x, top, r + r * .07, ry + r * .07, 0, 0, 7); g.stroke();
      if (a > 0) { g.fillStyle = `rgba(214,170,90,${.5 * a})`; g.beginPath(); g.ellipse(x, top + ry * .1, r * .6 * (1.2 - a * .3), ry * .6 * (1.2 - a * .3), 0, 0, 7); g.fill(); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, top, r * (1.1 + (1 - a) * .7), ry * (1.1 + (1 - a) * .7), 0, 0, 7); g.stroke(); }
      return top;
    }
    function drawToy(im, x, base, hh, rot, sx, sy, alpha) {
      if (!im.complete || !im.naturalWidth) return; const ww = hh * .9;
      g.save(); g.globalAlpha = alpha; g.translate(x, base); g.rotate(rot); g.scale(sx, sy); g.drawImage(im, -ww / 2, -hh * .89, ww, hh); g.restore();
    }
    function draw(t) {
      const { w, lh, dr, dx, th, spotX, beatPx } = lay, cb = songT / beat;
      drawRoom(t, cb);
      /* glowing spots, with a ring that closes in as the next toy arrives */
      for (let i = 0; i < K; i++) {
        const y = laneBase(i) - lh * .1, c = COLS[i], pulse = .5 + .5 * Math.cos((cb % 1) * 6.28), sr = lay.tw * .46;
        const gr = g.createRadialGradient(spotX, y, 2, spotX, y, sr * 1.7); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(.35, mix(c, '#ffffff', .4) + 'cc'); gr.addColorStop(1, mix(c, '#ffffff', .2) + '00');
        g.save(); g.translate(spotX, y); g.scale(1, .36); g.translate(-spotX, -y); g.fillStyle = gr; g.globalAlpha = .7 + .3 * pulse; g.beginPath(); g.arc(spotX, y, sr * 1.7, 0, 7); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(spotX, y, sr, 0, 7); g.stroke();
        const nx = notes.find(n => !n.state && n.lane === i);
        if (nx) { const db = nx.b - cb; if (db < 1.6 && db > -.3) { g.strokeStyle = `rgba(255,255,255,${clamp(1 - db / 1.6, .15, .9)})`; g.lineWidth = 5; g.beginPath(); g.arc(spotX, y, sr * (1 + Math.max(0, db) * 1.1), 0, 7); g.stroke(); } }
        g.restore();
      }
      /* marching toys (far lanes first) */
      for (let i = 0; i < K; i++) {
        const base = laneBase(i);
        for (const n of notes) {
          if (n.lane !== i) continue;
          const x = spotX + (n.b - cb) * beatPx; if (x > w + th || x < -th) continue;
          const im = faces[n.face];
          if (n.state === 1) { const e = n.jt / .7; if (e >= 1) continue; drawToy(im, spotX - e * beatPx * .2, base - Math.sin(e * Math.PI) * lh * .5 - e * lh * .1, th, Math.sin(e * 6.28) * .5, 1 + Math.sin(e * 9) * .1, 1 - Math.sin(e * 9) * .1, e > .6 ? (1 - e) / .4 : 1); continue; }
          const step = Math.abs(Math.sin(cb * Math.PI)), sad = n.state === 2;
          g.fillStyle = 'rgba(11,9,38,.3)'; g.beginPath(); g.ellipse(x, base - th * .02, th * .3, th * .07, 0, 0, 7); g.fill();
          drawToy(im, x, base - (sad ? step * lh * .02 : step * lh * .09), th, sad ? .12 : Math.sin(cb * Math.PI) * .09, 1, sad ? .94 : 1 - (1 - step) * .06, sad ? .75 : 1);
          if (sad && n.puff < 1) { const e = n.puff; g.globalAlpha = 1 - e; g.fillStyle = '#b8b0e0'; for (const [a, b, r] of [[-.2, 0, .14], [.05, -.08, .17], [.25, .02, .12]]) { g.beginPath(); g.arc(x + a * th, base - th * (.92 + e * .3) + b * th, r * th * (.7 + e * .5), 0, 7); g.fill(); } g.globalAlpha = 1; }
        }
      }
      /* the drummer hops to whichever drum was tapped */
      const hb = laneBase(heroLane) - dr * 1.1; if (heroY == null) heroY = hb;
      const hh = Math.min(lh * 1.05, dr * 3.4), hop = Math.sin(heroHop * Math.PI) * dr * .35;
      drawToy(heroIm, dx - dr * .1, heroY - hop + hh * .2, hh, Math.sin(t * 2) * .04, 1, 1 + Math.sin(heroHop * 6.28) * .06, 1);
      for (let i = 0; i < K; i++) {
        const top = drawDrum(dx, laneBase(i) + lh * .06, dr, COLS[i], drumA[i]);
        if (i === heroLane) { g.lineCap = 'round'; for (const sd of [-1, 1]) { const a = (sd * .5) + (drumA[i] > .5 ? sd * .5 : 0), x0 = dx + sd * dr * .95, y0 = top - dr * (.75 - drumA[i] * .35), x1 = dx + sd * dr * .25, y1 = top - dr * .08 - (1 - drumA[i]) * dr * .3 + a * 0; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#f1c27d'; g.lineWidth = 3.5; g.stroke(); g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(x1, y1, 5, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); } }
      }
      for (const p of parts) { g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.fillStyle = p.c; if (p.star) { starPath(g, p.x, p.y, p.r * 1.7, p.t * 6); g.fill(); } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } }
      g.globalAlpha = 1; g.textAlign = 'center'; g.lineJoin = 'round';
      for (const p of pops) { const e = p.t / .8, k = e < .15 ? e / .15 * 1.25 : 1.25 - Math.min(.25, (e - .15) * 1.5); g.globalAlpha = e > .7 ? (1 - e) / .3 : 1; g.font = `800 ${Math.round(clamp(lh * .3, 20, 34) * k)}px "Baloo 2", sans-serif`; const px = clamp(p.x, 70, w - 70), py = Math.max(84, p.y - e * 26); g.strokeStyle = INK; g.lineWidth = 6; g.strokeText(p.text, px, py); g.fillStyle = p.c; g.fillText(p.text, px, py); }
      g.globalAlpha = 1; g.textAlign = 'start';
    }

    layout();
    ctx.hud.set('Hits', `0/${needHits}`); ctx.hud.time(1);
    const stopLoop = loopRAF((dt, t) => {
      songT += dt; const cb = songT / beat;
      ctx.hud.time(1 - cb / endBeat);
      /* backing beat */
      const hb = Math.floor(cb * 2);
      if (hb !== lastHB && hb >= 0 && cb < endBeat - 1) {
        lastHB = hb;
        if (hb % 2 === 0) { const bi = (hb / 2) % 8; S.tone(root * Math.pow(2, bass[bi] / 12), .2, 'sine', .11); if (bi % 4 === 0) S.tone(95, .14, 'sine', .16, 0, 48); }
        else S.tone(3200, .03, 'triangle', .018);
      }
      for (const n of notes) {
        if (n.state === 0 && songT > n.b * beat + winGood) { n.state = 2; judged++; S.tone(196, .2, 'sine', .06, 0, 140); }
        if (n.state === 1) n.jt += dt; if (n.state === 2) n.puff = Math.min(1, n.puff + dt * 1.6);
      }
      for (let i = 0; i < 4; i++) drumA[i] = Math.max(0, drumA[i] - dt * 4.5);
      heroHop = Math.max(0, heroHop - dt * 3.2); if (heroY != null) heroY += (laneBase(heroLane) - lay.dr * 1.1 - heroY) * Math.min(1, dt * 14);
      for (const p of parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } parts = parts.filter(p => p.t < p.life);
      for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < .8);
      draw(t);
      if (!over && cb >= endBeat) { over = true; stopLoop(); const win = hits >= needHits; ctx.done({ win, score: hits, stars: hits >= N * .9 ? 3 : 2, msg: `${hits} of ${N} toys drummed in` + (perfects ? `, ${perfects} perfect` : '') }); }
    });
    return {
      stop() { stopLoop(); cv.removeEventListener('pointerdown', onDown); },
      resize() { V = fitCanvas(cv); g = V.g; layout(); },
      key(e) {
        if (e.repeat) return;
        if (e.key >= '1' && e.key <= String(K)) { tap(+e.key - 1); return; }
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); let best = notes.find(n => !n.state); tap(best ? best.lane : 0); }
      }
    };
  }
});
