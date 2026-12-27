/* Block Stack: a sleepy cloud carries a block from side to side; tap to drop it and build a tower up to the star line. */
(() => {
  const GROUND = 58;
  registerGame({
    id: 'tower', name: 'Block Stack', color: '#ff6b6b', maxLevel: 10,
    icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="8" y="30" width="22" height="13" rx="3" fill="#ffc9c9"/><rect x="16" y="17" width="22" height="13" rx="3" fill="#fff8ea"/><rect x="11" y="4" width="22" height="13" rx="3" fill="#d0ebff"/></svg>`,
    hint: 'Tap to drop!',
    start(ctx) {
      const L = ctx.level;
      const need = 4 + L;                       // blocks to reach the star line: 5..14
      const speed0 = 1.3 + L * .085;            // swing speed (rad/s): 1.39..2.15
      const ampU = 1.05 + L * .07;              // sway, in block widths: 1.12..1.75
      const tol = .64 - L * .008;               // how far off-centre still lands, in block widths: .63...56
      const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
      ctx.root.appendChild(cv);
      let V = fitCanvas(cv), g = V.g;
      const hero = toyImage(ctx.hero, 220);
      const sky = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 3000, r: rnd(.7, 2.1), p: Math.random() * 7 }));
      const puffs = Array.from({ length: 5 }, (_, i) => ({ x: Math.random(), y: 120 + i * 190 + rnd(-40, 40), s: rnd(.7, 1.3), v: rnd(.004, .012) }));
      let blocks = [], hearts = 3, cam = 0, phase = rnd(0, 6), parts = [], fx = [], mode = 'move', mover = null;
      let idle = 0, endT = 0, finished = false, heroJump = 0, heroSad = 0, cloudU = 0, shake = 0, lastGeo = null;
      const newMover = () => { mover = { u: 0, y: 0, vy: 0, vu: 0, rot: 0, col: pick(PALETTE.filter(c => c !== (blocks.length ? blocks[blocks.length - 1].col : ''))) }; mode = 'move'; idle = 0; };
      const hud = () => { ctx.hud.set('Blocks', `${blocks.length}/${need}`); ctx.hud.hearts(hearts, 3); };
      newMover(); hud();

      const drop = () => {
        if (mode !== 'move' || finished) return;
        S.unlock(); S.drop(); mode = 'fall'; mover.vy = 0; ctx.hud.hint('');
      };
      const onDown = e => { e.preventDefault(); drop(); };
      cv.addEventListener('pointerdown', onDown);

      const burst = (x, y, n, cols, sp = 200, star = false) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(.3, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .4, t: 0, life: rnd(.5, 1), c: pick(cols), r: rnd(2.5, 5.5), star }); } };

      function drawBlock(x, y, w, h, col, rot, face) {       // x centre, y bottom
        g.save(); g.translate(x, y - h / 2); g.rotate(rot);
        const r = h * .26, dk = mix(col, INK, .45);
        rrect(g, -w / 2, -h / 2, w, h, r); g.fillStyle = dk; g.fill();
        const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, mix(col, '#ffffff', .38)); gr.addColorStop(.45, col); gr.addColorStop(1, mix(col, INK, .16));
        rrect(g, -w / 2 + 3.5, -h / 2 + 3.5, w - 7, h - 10, r * .8); g.fillStyle = gr; g.fill();
        g.globalAlpha = .5; g.fillStyle = '#fff'; rrect(g, -w / 2 + w * .1, -h / 2 + h * .13, w * .34, h * .11, h * .06); g.fill();
        g.beginPath(); g.arc(-w / 2 + w * .52, -h / 2 + h * .185, h * .055, 0, 7); g.fill(); g.globalAlpha = 1;
        const ex = w * .15, ey = -h * .08, er = h * .09;
        g.fillStyle = '#ff8fa3'; g.globalAlpha = .55; g.beginPath(); g.arc(-ex * 1.9, h * .1, er * 1.1, 0, 7); g.arc(ex * 1.9, h * .1, er * 1.1, 0, 7); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = Math.max(2, h * .065); g.lineCap = 'round';
        if (face === 'sleep') { g.beginPath(); g.arc(-ex, ey, er, .1 * Math.PI, .9 * Math.PI); g.stroke(); g.beginPath(); g.arc(ex, ey, er, .1 * Math.PI, .9 * Math.PI); g.stroke(); }
        else {
          const dy = face === 'look' ? er * .35 : 0;
          g.beginPath(); g.arc(-ex, ey + dy, er, 0, 7); g.arc(ex, ey + dy, er, 0, 7); g.fill();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(-ex + er * .35, ey + dy - er * .35, er * .34, 0, 7); g.arc(ex + er * .35, ey + dy - er * .35, er * .34, 0, 7); g.fill();
        }
        g.beginPath();
        if (face === 'oh') { g.fillStyle = '#7a1f3d'; g.ellipse(0, h * .19, h * .07, h * .09, 0, 0, 7); g.fill(); }
        else if (face === 'wow') { g.fillStyle = '#7a1f3d'; g.moveTo(-h * .15, h * .1); g.lineTo(h * .15, h * .1); g.arc(0, h * .1, h * .15, 0, Math.PI); g.fill(); }
        else { g.arc(0, h * .06, h * .14, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
        g.restore();
      }
      function drawCloud(x, y, s, a) {
        g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
        const gr = g.createLinearGradient(0, -20, 0, 16); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#b9b3ee');
        g.fillStyle = gr; g.beginPath(); g.arc(-18, 4, 13, 0, 7); g.arc(18, 4, 13, 0, 7); g.arc(-2, -7, 17, 0, 7); g.arc(4, 7, 13, 0, 7); g.fill();
        g.restore();
      }

      const frame = (dt, t) => {
        const W = V.w, H = V.h, bw = clamp(Math.min(W * .3, (H - GROUND) * .3), 46, 150), bh = bw * .5;
        const base = H - GROUND, lim = Math.max(0, (W / 2 - bw / 2 - 6) / bw), topW = blocks.length * bh;
        const hovS = 58 + bh * .62 + bh;                                   // screen y of the gliding block's bottom (below the HUD)
        const keep = Math.max(0, Math.min(H * .38, base - hovS - bh * 1.5));
        cam += (Math.max(0, topW - keep) - cam) * Math.min(1, dt * 4);
        const sy = wy => base - (wy - cam), sx = u => W / 2 + u * bw;
        const hoverW = cam + base - hovS;
        lastGeo = { W, H, bw, lim };

        if (mode === 'move') {
          idle += dt;
          if (idle > 6 && idle - dt <= 6) ctx.hud.hint('Tap to drop!');
          phase += dt * (speed0 + Math.min(.3, blocks.length * .02));
          const amp = Math.min(lim, ampU), tp = blocks[blocks.length - 1];
          const mid = tp ? clamp(tp.u, -(lim - amp), lim - amp) : 0;
          mover.u = mid + Math.sin(phase) * amp; mover.y = Math.max(hoverW, topW + bh * 1.6); cloudU = mover.u;
          if (idle > 14) drop();                                           // a sleepy cloud lets go by itself: nobody gets stuck
        } else if (mode === 'fall') {
          mover.vy += 2600 * dt; mover.y -= mover.vy * dt;
          if (mover.y <= topW) {
            const top = blocks[blocks.length - 1], dx = top ? mover.u - top.u : 0;
            if (!top || Math.abs(dx) <= tol) {
              const perfect = !!top && Math.abs(dx) < .09;
              if (perfect) mover.u = top.u;
              blocks.push({ u: mover.u, col: mover.col, sq: 1 });
              const px = sx(mover.u), py = sy(topW);
              if (perfect) { S.star(); fx.push({ x: px, wy: topW + bh * 1.2, t: 0, txt: 'Perfect!' }); burst(px, py - bh / 2, 16, ['#ffd43b', '#fff3bf', '#ffffff'], 240, true); }
              else { S.thud(); burst(px - bw * .45, py, 5, ['#d0bfff', '#ffffff'], 90); burst(px + bw * .45, py, 5, ['#d0bfff', '#ffffff'], 90); }
              for (const b of blocks) b.sq = Math.max(b.sq, .35);
              heroJump = .6; shake = .12; hud();
              if (blocks.length >= need) {
                mode = 'won'; endT = 1.1; S.star();
                for (let i = 0; i < 5; i++) burst(rnd(W * .15, W * .85), rnd(70, H * .6), 14, PALETTE, 260, true);
              } else newMover();
            } else { mode = 'tumble'; mover.vu = Math.sign(dx) * 1.5; mover.vy = -260; S.nope(); heroSad = .7; }
          }
        } else if (mode === 'tumble') {
          mover.vy += 2200 * dt; mover.y -= mover.vy * dt; mover.u += mover.vu * dt; mover.rot += Math.sign(mover.vu) * 6 * dt;
          if (sy(mover.y) > H + 90) {
            hearts--; hud(); S.boing();
            if (hearts <= 0) { mode = 'over'; endT = .6; } else newMover();
          }
        }
        if ((mode === 'won' || mode === 'over') && !finished) {
          endT -= dt;
          if (endT <= 0) {
            finished = true; const n = blocks.length;
            if (mode === 'won') ctx.done({ win: true, score: n, stars: hearts === 3 ? 3 : 2, title: hearts === 3 ? 'Sky high!' : 'Tall tower!', sub: `You stacked ${n} blocks.` });
            else ctx.done({ win: false, score: n, sub: `You stacked ${n} block${n === 1 ? '' : 's'}. Have another go!` });
            return;
          }
        }

        /* ---- paint ---- */
        g.save();
        if (shake > 0) { shake -= dt; g.translate(0, Math.sin(shake * 90) * 2.5); }
        const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#0d0a2b'); grd.addColorStop(.55, '#2a2466'); grd.addColorStop(1, '#5a3f9e');
        g.fillStyle = grd; g.fillRect(0, -6, W, H + 12);
        g.fillStyle = '#fff';
        for (const s of sky) { const y = ((s.y + cam * .3) % (H + 40)) - 20; g.globalAlpha = .3 + .6 * Math.abs(Math.sin(t * 1.2 + s.p)); g.beginPath(); g.arc(s.x * W, y, s.r, 0, 7); g.fill(); }
        g.globalAlpha = 1;
        const mx = W - Math.min(70, W * .16), my = 104 + cam * .1, mr = clamp(H * .05, 16, 30);
        const mg = g.createRadialGradient(mx, my, mr * .4, mx, my, mr * 3.4); mg.addColorStop(0, 'rgba(255,233,168,.55)'); mg.addColorStop(1, 'rgba(255,233,168,0)');
        g.fillStyle = mg; g.beginPath(); g.arc(mx, my, mr * 3.4, 0, 7); g.fill();
        g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
        g.fillStyle = 'rgba(214,170,90,.35)'; g.beginPath(); g.arc(mx - mr * .3, my - mr * .2, mr * .2, 0, 7); g.arc(mx + mr * .3, my + mr * .3, mr * .14, 0, 7); g.fill();
        for (const p of puffs) { p.x = (p.x + p.v * dt) % 1.3; const y = ((p.y + cam * .5) % (H + 240)) - 120; drawCloud(p.x * W - W * .15, y, p.s * clamp(H / 500, .6, 1.2), .16); }
        // far hills and toy-town silhouettes, drifting down as the tower grows
        const hill = (par, amp, col, ph) => { const y0 = base + cam * par; if (y0 - amp > H) return; g.fillStyle = col; g.beginPath(); g.moveTo(0, H + 10); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, y0 - amp * (.55 + .45 * Math.sin(x * .011 + ph)) - amp * .2 * Math.sin(x * .031 + ph * 2)); g.lineTo(W + 20, H + 10); g.fill(); };
        hill(.3, H * .2, '#2b2468', 1.2); hill(.55, H * .12, '#3a2f80', 4);
        const gy = sy(0);
        if (gy < H + 12) {
          const fg = g.createLinearGradient(0, gy, 0, H); fg.addColorStop(0, '#7b55b8'); fg.addColorStop(1, '#3d2a6e');
          g.fillStyle = fg; g.fillRect(0, gy, W, H - gy + 12);
          g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, gy, W, 3);
          g.fillStyle = '#e8590c'; g.beginPath(); g.ellipse(W / 2, gy + GROUND * .46, Math.min(W * .44, bw * 3), GROUND * .3, 0, 0, 7); g.fill();
          g.fillStyle = '#ff8787'; g.beginPath(); g.ellipse(W / 2, gy + GROUND * .42, Math.min(W * .44, bw * 3), GROUND * .3, 0, 0, 7); g.fill();
          g.strokeStyle = '#ffc9c9'; g.lineWidth = 3; g.setLineDash([3, 9]); g.beginPath(); g.ellipse(W / 2, gy + GROUND * .42, Math.min(W * .38, bw * 2.6), GROUND * .2, 0, 0, 7); g.stroke(); g.setLineDash([]);
          g.fillStyle = 'rgba(20,12,60,.3)'; g.beginPath(); g.ellipse(sx(blocks[0] ? blocks[0].u : 0), gy + 4, bw * .6, 7, 0, 0, 7); g.fill();
          // the child's toy cheers from the rug
          const ts = clamp(bh * 1.7, 44, 110), th = ts * 240 / 216, hx = clamp(W / 2 - bw * 2.1, ts * .5 + 2, W / 2), jp = heroJump > 0 ? Math.sin((1 - heroJump / .6) * Math.PI) * ts * .35 : 0;
          heroJump = Math.max(0, heroJump - dt); heroSad = Math.max(0, heroSad - dt);
          if (hero.complete && hero.naturalWidth) { g.save(); g.translate(hx, gy + 6 - jp); g.rotate(heroSad > 0 ? Math.sin(heroSad * 26) * .12 : Math.sin(t * 2) * .03); g.drawImage(hero, -ts / 2, -th, ts, th); g.restore(); }
        }
        // the star line to reach
        const ly = sy(need * bh);
        if (ly > -30) {
          g.strokeStyle = 'rgba(255,212,59,.75)'; g.lineWidth = 3; g.setLineDash([10, 9]); g.lineDashOffset = -t * 18; g.beginPath(); g.moveTo(34, ly); g.lineTo(W - 12, ly); g.stroke(); g.setLineDash([]);
          const sg = g.createRadialGradient(W - 34, ly, 2, W - 34, ly, 34); sg.addColorStop(0, 'rgba(255,212,59,.6)'); sg.addColorStop(1, 'rgba(255,212,59,0)'); g.fillStyle = sg; g.beginPath(); g.arc(W - 34, ly, 34, 0, 7); g.fill();
          starPath(g, W - 34, ly, 15 + Math.sin(t * 4) * 1.5, Math.sin(t * 1.5) * .25); g.fillStyle = '#ffd43b'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#c99700'; g.lineJoin = 'round'; g.stroke();
        }
        // tower
        blocks.forEach((b, i) => {
          b.sq += (0 - b.sq) * Math.min(1, dt * 9);
          const y = sy(i * bh); if (y < -bh || y > H + bh * 2) return;
          const wig = mode === 'won' ? Math.sin(t * 9 + i * .7) * .05 : 0;
          drawBlock(clamp(sx(b.u), bw / 2, W - bw / 2), y, bw * (1 + b.sq * .09), bh * (1 - b.sq * .15), b.col, wig, mode === 'won' ? 'wow' : i === blocks.length - 1 ? 'smile' : 'sleep');
        });
        // carrier cloud, strings and the swinging block
        if (mode !== 'won' && mode !== 'over') {
          const cx = sx(cloudU), cs = bh / 44, cy = hovS - bh - bh * .12 + Math.sin(t * 3) * 2, my2 = sy(mover.y);
          if (mode === 'move') { g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 3; g.setLineDash([4, 10]); g.beginPath(); g.moveTo(cx, my2 + 4); g.lineTo(cx, sy(topW)); g.stroke(); g.setLineDash([]); }
          drawCloud(cx, cy, cs, .95);                                      // the cloud peeps out from behind the block it carries
          drawBlock(sx(mover.u), my2, bw, bh, mover.col, mover.rot, mode === 'tumble' ? 'oh' : 'look');
        }
        // sparkles and words
        parts = parts.filter(p => (p.t += dt) < p.life);
        for (const p of parts) {
          p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.c;
          if (p.star) { starPath(g, p.x, p.y, p.r * 1.5, p.t * 6); g.fill(); } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
        }
        g.globalAlpha = 1;
        fx = fx.filter(f => (f.t += dt) < 1);
        g.textAlign = 'center'; g.font = `800 ${Math.round(clamp(W * .07, 20, 34))}px "Baloo 2", sans-serif`; g.lineJoin = 'round';
        for (const f of fx) { const x = clamp(f.x, 80, W - 80), y = sy(f.wy) - f.t * 40; g.globalAlpha = 1 - f.t * f.t; g.lineWidth = 6; g.strokeStyle = INK; g.strokeText(f.txt, x, y); g.fillStyle = '#ffd43b'; g.fillText(f.txt, x, y); }
        g.globalAlpha = 1;
        // climb meter on the left: how close the tower is to the star
        const m0 = 68, m1 = base - 8;
        if (m1 - m0 > 60) {
          const fr = clamp(blocks.length / need, 0, 1), yy = m1 - (m1 - m0 - 18) * fr;
          rrect(g, 10, m0, 12, m1 - m0, 6); g.fillStyle = 'rgba(15,10,45,.6)'; g.fill();
          const pg = g.createLinearGradient(0, m1, 0, m0); pg.addColorStop(0, '#38d9a9'); pg.addColorStop(1, '#ffd43b');
          if (m1 - yy - 2 > 2) { rrect(g, 12, yy, 8, m1 - yy - 2, 4); g.fillStyle = pg; g.fill(); }
          starPath(g, 16, m0 + 2, 10, 0); g.fillStyle = fr >= 1 ? '#ffd43b' : '#8f86c9'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
        }
        g.restore();
      };
      const stopLoop = loopRAF(frame);
      return {
        stop() { stopLoop(); cv.removeEventListener('pointerdown', onDown); },
        resize() {
          V = fitCanvas(cv); g = V.g;
          // blocks are stored relative to the middle of the screen, so the stack re-centres by itself; just keep it on screen
          const bw = clamp(Math.min(V.w * .3, (V.h - GROUND) * .3), 46, 150), lim = Math.max(0, (V.w / 2 - bw / 2 - 6) / bw);
          if (blocks.length) { const sh = clamp(blocks[blocks.length - 1].u, -lim, lim) - blocks[blocks.length - 1].u; for (const b of blocks) b.u = clamp(b.u + sh, -lim, lim); }
        },
        key(e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) drop(); } }
      };
    }
  });
})();
