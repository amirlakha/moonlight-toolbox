/* Star Catch: slide your toy along the hill to catch falling stars in its basket. Sleepy clouds make it snooze. */
(() => {
  registerGame({
    id: 'catch', name: 'Star Catch', color: '#ffd43b', maxLevel: 10,
    icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M24 3l4.600 9.600 10.400 1.300-7.700 7.100 2.100 10.300L24 26.100l-9.400 5.200 2.100-10.300L9 13.900l10.400-1.300z" fill="#fff3bf"/><path d="M8 34h32l-4 10H12z" fill="#ffd8a8"/></svg>`,
    hint: 'Slide to catch stars!',
    start(ctx) {
      const L = ctx.level, TIME = 45;
      const need = Math.round(8 + L * 2.5);      // stars to catch: 11..33
      const fallTime = 3 - L * .14;              // seconds a star takes from the top to the basket, on any screen: 2.86..1.6
      const cloudShare = .06 + L * .022;         // sleepy clouds: 8%..28% of what falls
      const gapA = .44 - L * .012, gapB = .72 - L * .014;   // seconds between drops
      const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
      ctx.root.appendChild(cv);
      let V = fitCanvas(cv), g = V.g;
      const img = toyImage(ctx.hero, 260);
      const sky = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random() * .8, r: rnd(.7, 2), p: rnd(0, 7) }));
      let tx = V.w / 2, target = V.w / 2, items = [], parts = [], pops = [], score = 0, left = TIME, spawn = .5, snooze = 0, sq = 0;
      let over = false, finished = false, endT = 0, keys = 0, pid = null, won = false, lastX = V.w / 2, lean = 0, sinceStar = 0, pidT = 0;
      ctx.hud.set('Stars', `0/${need}`); ctx.hud.time(1);

      const aim = e => { const r = cv.getBoundingClientRect(); target = e.clientX - r.left; };
      const onDown = e => { e.preventDefault(); S.unlock(); if (pid !== null && e.pointerId !== pid && e.pointerType !== 'mouse' && performance.now() - pidT < 700) return; pid = e.pointerId; pidT = performance.now(); aim(e); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } };
      const onMove = e => { if (e.pointerId === pid || (pid === null && e.pointerType === 'mouse')) { pidT = performance.now(); aim(e); } };
      const onUp = e => { if (e.pointerId === pid) pid = null; };
      cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);

      const burst = (x, y, n, cols, sp, star) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(.3, 1) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .5, t: 0, life: rnd(.4, .9), c: pick(cols), r: rnd(2, 5), star, grav: 620 }); } };

      function drawStar(it, t) {
        const R = it.R, big = it.type === 'big';
        const gl = g.createRadialGradient(it.x, it.y, R * .3, it.x, it.y, R * 2.3); gl.addColorStop(0, big ? 'rgba(255,170,220,.5)' : 'rgba(255,220,90,.45)'); gl.addColorStop(1, 'rgba(255,220,90,0)');
        g.fillStyle = gl; g.beginPath(); g.arc(it.x, it.y, R * 2.3, 0, 7); g.fill();
        g.save(); g.translate(it.x, it.y); g.rotate(Math.sin(t * 3 + it.sway) * .25);
        starPath(g, 0, 0, R, 0);
        const gr = g.createLinearGradient(-R, -R, R, R);
        if (big) { gr.addColorStop(0, '#ff8787'); gr.addColorStop(.35, '#ffd43b'); gr.addColorStop(.7, '#63e6be'); gr.addColorStop(1, '#74c0fc'); } else { gr.addColorStop(0, '#fff3bf'); gr.addColorStop(.5, '#ffd43b'); gr.addColorStop(1, '#fab005'); }
        g.fillStyle = gr; g.fill(); g.lineWidth = 3; g.strokeStyle = big ? '#7048e8' : '#c99700'; g.lineJoin = 'round'; g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(-R * .2, -R * .05, R * .09, 0, 7); g.arc(R * .2, -R * .05, R * .09, 0, 7); g.fill();
        g.strokeStyle = INK; g.lineWidth = Math.max(1.5, R * .08); g.lineCap = 'round'; g.beginPath(); g.arc(0, R * .08, R * .16, .15 * Math.PI, .85 * Math.PI); g.stroke();
        g.restore();
      }
      function drawCloud(it, t) {
        const s = it.R / 20;
        g.save(); g.translate(it.x, it.y); g.scale(s, s);
        g.fillStyle = 'rgba(20,12,60,.25)'; g.beginPath(); g.ellipse(2, 20, 26, 5, 0, 0, 7); g.fill();
        const gr = g.createLinearGradient(0, -22, 0, 18); gr.addColorStop(0, '#f1eeff'); gr.addColorStop(1, '#9d94e0');
        g.fillStyle = gr; g.strokeStyle = '#5f55b0'; g.lineWidth = 2.5;
        g.beginPath(); g.arc(-17, 5, 13, 0, 7); g.arc(17, 5, 13, 0, 7); g.arc(-3, -7, 17, 0, 7); g.arc(4, 8, 12, 0, 7); g.fill();
        g.strokeStyle = INK; g.lineWidth = 2.5; g.lineCap = 'round';
        g.beginPath(); g.arc(-8, 1, 4.5, .1 * Math.PI, .9 * Math.PI); g.stroke(); g.beginPath(); g.arc(8, 1, 4.5, .1 * Math.PI, .9 * Math.PI); g.stroke();
        g.fillStyle = '#7a1f3d'; g.beginPath(); g.ellipse(0, 10, 2.6, 3.2 + Math.sin(t * 3) * .8, 0, 0, 7); g.fill();
        g.fillStyle = '#fff8ea'; g.font = '800 13px "Baloo 2", sans-serif'; g.textAlign = 'center';
        g.globalAlpha = .9; g.fillText('z', 22 + Math.sin(t * 2) * 2, -16); g.font = '800 9px "Baloo 2", sans-serif'; g.fillText('z', 30, -25 + Math.sin(t * 2 + 1) * 2);
        g.restore();
      }

      const frame = (dt, t) => {
        const W = V.w, H = V.h, ts = clamp(Math.min(W * .24, H * .27), 56, 130), th = ts * 240 / 216, floor = H - Math.max(22, H * .05);
        const scale = clamp(ts / 96, .72, 1.3);
        if (keys) target = clamp(target + keys * 560 * dt, 0, W);
        if (!over) {
          left -= dt; ctx.hud.time(left / TIME);
          if (left <= 0) { left = 0; over = true; endT = .7; }
          if (snooze > 0) snooze -= dt; else tx += (target - tx) * Math.min(1, dt * 14);
          tx = clamp(tx, ts * .42, W - ts * .42);
          spawn -= dt; sinceStar += dt;
          if (spawn <= 0) {
            spawn = rnd(gapA, gapB);
            const r = Math.random();
            let type = r < cloudShare ? 'cloud' : r < cloudShare + .1 ? 'big' : 'star';
            if (sinceStar > 2.2) type = 'star';                    // never a long run of nothing but clouds
            if (type !== 'cloud') sinceStar = 0;
            const R = (type === 'big' ? 25 : type === 'cloud' ? 22 : 18) * scale;
            items.push({ x: rnd(R + 8, W - R - 8), y: -34, vy: (floor - th * .95 + 34) / fallTime * rnd(.87, 1.13) * (type === 'cloud' ? .85 : 1), type, R, sway: rnd(0, 6), tr: 0 });
          }
        } else if (!finished) {
          endT -= dt;
          if (endT <= 0) {
            finished = true;
            if (won) ctx.done({ win: true, score, stars: left > TIME * .35 ? 3 : 2, title: left > TIME * .35 ? 'Star champion!' : 'Great catching!', sub: `You caught ${score} stars.` });
            else ctx.done({ win: false, score, sub: `You caught ${score} of ${need} stars. Have another go!` });
            return;
          }
        }
        lean += (clamp((tx - lastX) / Math.max(dt, .001) / 900, -1, 1) * .16 - lean) * Math.min(1, dt * 10); lastX = tx;

        /* ---- backdrop ---- */
        const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#0d0a2b'); grd.addColorStop(.55, '#2a2466'); grd.addColorStop(1, '#5a3f9e');
        g.fillStyle = grd; g.fillRect(0, 0, W, H);
        g.fillStyle = '#fff';
        for (const s of sky) { g.globalAlpha = .3 + .6 * Math.abs(Math.sin(t * 1.1 + s.p)); g.beginPath(); g.arc(s.x * W, s.y * H, s.r, 0, 7); g.fill(); }
        g.globalAlpha = 1;
        const mr = clamp(H * .055, 16, 34), mx = Math.min(74, W * .16), my = 62 + mr * 1.6;
        const mg = g.createRadialGradient(mx, my, mr * .4, mx, my, mr * 3.6); mg.addColorStop(0, 'rgba(255,233,168,.55)'); mg.addColorStop(1, 'rgba(255,233,168,0)');
        g.fillStyle = mg; g.beginPath(); g.arc(mx, my, mr * 3.6, 0, 7); g.fill();
        g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
        g.fillStyle = '#2a2466'; g.globalAlpha = .9; g.beginPath(); g.arc(mx + mr * .45, my - mr * .25, mr * .82, 0, 7); g.fill(); g.globalAlpha = 1;
        const hill = (y0, amp, col, ph, k) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, y0 - amp * (.5 + .5 * Math.sin(x * k + ph))); g.lineTo(W + 16, H); g.fill(); };
        hill(floor - H * .16, H * .13, '#2b2468', 1, .009); hill(floor - H * .07, H * .09, '#3a2f80', 3.3, .013);
        // sleepy little houses on the far hill
        for (let i = 0; i < 4; i++) {
          const hx = W * (.14 + i * .25), hy = floor - H * .1 - H * .045 * (.5 + .5 * Math.sin(hx * .013 + 3.3)), hs = clamp(H * .05, 14, 30);
          g.fillStyle = '#231d5a'; g.fillRect(hx - hs / 2, hy - hs, hs, hs); g.beginPath(); g.moveTo(hx - hs * .7, hy - hs); g.lineTo(hx, hy - hs * 1.7); g.lineTo(hx + hs * .7, hy - hs); g.fill();
          g.fillStyle = `rgba(255,212,59,${.55 + .25 * Math.sin(t * .7 + i * 2)})`; g.fillRect(hx - hs * .2, hy - hs * .7, hs * .4, hs * .4);
        }
        const fg = g.createLinearGradient(0, floor - 14, 0, H); fg.addColorStop(0, '#3fbf8f'); fg.addColorStop(1, '#1d6f73');
        g.fillStyle = fg; g.beginPath(); g.moveTo(0, H); g.lineTo(0, floor - 6); g.quadraticCurveTo(W / 2, floor - 22, W, floor - 6); g.lineTo(W, H); g.fill();
        g.strokeStyle = 'rgba(190,255,220,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, floor - 6); g.quadraticCurveTo(W / 2, floor - 22, W, floor - 6); g.stroke();
        g.strokeStyle = '#2b8f6f'; g.lineWidth = 2.5; g.lineCap = 'round';
        for (let i = 0; i < Math.ceil(W / 60); i++) { const x = 20 + i * 60 + (i % 2) * 14, y = floor - 6 - 16 * (1 - Math.pow((x - W / 2) / (W / 2), 2)) + 4; g.beginPath(); g.moveTo(x - 5, y + 2); g.lineTo(x - 7, y - 6); g.moveTo(x, y + 2); g.lineTo(x, y - 8); g.moveTo(x + 5, y + 2); g.lineTo(x + 7, y - 6); g.stroke(); }

        /* ---- falling things ---- */
        const catchY = floor - th * .95, bkW = ts * .46;
        for (const it of items) {
          it.y += it.vy * dt; it.x = clamp(it.x + Math.sin(t * 2 + it.sway) * 18 * dt, it.R, W - it.R);
          if (!over && it.y > catchY - it.R * .6 && it.y < catchY + th * .45 && Math.abs(it.x - tx) < bkW + it.R * .55) {
            it.dead = true;
            if (it.type === 'cloud') {
              if (snooze <= 0) { snooze = 1.1; S.snore(); burst(it.x, it.y, 8, ['#d0bfff', '#f1eeff'], 120, false); }
            } else {
              const n = it.type === 'big' ? 3 : 1; score = Math.min(need, score + n); sq = 1; S.star(); if (n > 1) S.pop(); ctx.hud.set('Stars', `${score}/${need}`); ctx.hud.hint('');
              burst(it.x, it.y, 7 * n, it.type === 'big' ? PALETTE : ['#ffd43b', '#fff3bf', '#ffffff'], 190 + n * 20, true);
              pops.push({ x: it.x, y: it.y - 10, t: 0, txt: '+' + n, big: n > 1 });
              if (score >= need) { over = true; won = true; endT = .9; for (let i = 0; i < 4; i++) burst(rnd(W * .15, W * .85), rnd(70, H * .55), 14, PALETTE, 260, true); }
            }
            continue;
          }
          if (it.y > floor - 8) { it.dead = true; if (it.type !== 'cloud') burst(it.x, floor - 6, 4, ['#fff3bf', '#ffd43b'], 80, false); continue; }
          if (it.type !== 'cloud' && (it.tr -= dt) <= 0) { it.tr = .06; parts.push({ x: it.x + rnd(-it.R, it.R) * .5, y: it.y - it.R * .6, vx: 0, vy: -20, t: 0, life: .45, c: it.type === 'big' ? pick(PALETTE) : '#fff3bf', r: rnd(1.5, 3), grav: 0 }); }
          if (it.type === 'cloud') drawCloud(it, t); else drawStar(it, t);
        }
        items = items.filter(i => !i.dead);

        /* ---- the toy and its basket ---- */
        sq = Math.max(0, sq - dt * 5);
        const hop = snooze > 0 || over ? 0 : Math.abs(Math.sin(t * 6)) * ts * .04, wy = won ? Math.abs(Math.sin(t * 9)) * ts * .25 : hop;
        g.fillStyle = 'rgba(10,8,40,.3)'; g.beginPath(); g.ellipse(tx, floor - 4, ts * .42, ts * .08, 0, 0, 7); g.fill();
        g.save(); g.translate(tx, floor - 4 - wy); g.rotate(snooze > 0 ? .16 : lean); g.scale(1 + sq * .1, 1 - sq * .1);
        if (snooze > 0) g.globalAlpha = .82;
        if (img.complete && img.naturalWidth) g.drawImage(img, -ts / 2, -th, ts, th);
        else { g.fillStyle = '#4dabf7'; g.beginPath(); g.arc(0, -ts / 2, ts / 2, 0, 7); g.fill(); }
        g.globalAlpha = 1;
        const by = -th * .97, bh2 = ts * .26;                     // basket held up high
        g.fillStyle = '#8a5a2b'; g.beginPath(); g.ellipse(0, by, bkW, bh2 * .32, 0, 0, 7); g.fill();
        if (score > 0) { g.fillStyle = '#ffd43b'; for (let i = 0; i < Math.min(5, score); i++) { starPath(g, (i - Math.min(5, score) / 2 + .5) * bkW * .34, by - bh2 * .08, bh2 * .34, i); g.fill(); } }
        const bg = g.createLinearGradient(0, by, 0, by + bh2); bg.addColorStop(0, '#f0b266'); bg.addColorStop(1, '#b9742f');
        g.fillStyle = bg; g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(-bkW, by); g.quadraticCurveTo(0, by + bh2 * .5, bkW, by); g.lineTo(bkW * .72, by + bh2 * .85); g.quadraticCurveTo(0, by + bh2 * 1.15, -bkW * .72, by + bh2 * .85); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(122,70,20,.6)'; g.lineWidth = 2; g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(i * bkW * .32, by + bh2 * .28); g.lineTo(i * bkW * .26, by + bh2 * .92); } g.stroke();
        g.restore();
        if (snooze > 0) {
          g.fillStyle = '#fff8ea'; g.textAlign = 'center';
          for (let i = 0; i < 3; i++) { const k = (t * .9 + i * .33) % 1; g.globalAlpha = 1 - k; g.font = `800 ${Math.round(14 + k * 16)}px "Baloo 2", sans-serif`; g.fillText('z', tx + ts * (.42 + k * .3), floor - th * (.9 + k * .5)); }
          g.globalAlpha = 1;
        }

        /* ---- sparkles and +1s ---- */
        parts = parts.filter(p => (p.t += dt) < p.life);
        for (const p of parts) {
          p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.c;
          if (p.star) { starPath(g, p.x, p.y, p.r * 1.5, p.t * 6); g.fill(); } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
        }
        pops = pops.filter(p => (p.t += dt) < .8);
        g.textAlign = 'center'; g.lineJoin = 'round';
        for (const p of pops) { g.globalAlpha = 1 - p.t / .8; g.font = `800 ${p.big ? 30 : 22}px "Baloo 2", sans-serif`; g.lineWidth = 5; g.strokeStyle = INK; g.strokeText(p.txt, p.x, p.y - p.t * 50); g.fillStyle = p.big ? '#ffa8d8' : '#ffd43b'; g.fillText(p.txt, p.x, p.y - p.t * 50); }
        g.globalAlpha = 1;
      };
      const stopLoop = loopRAF(frame);
      return {
        stop() { stopLoop(); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); },
        resize() { const ow = V.w; V = fitCanvas(cv); g = V.g; const k = V.w / Math.max(2, ow); tx *= k; target *= k; lastX = tx; for (const it of items) it.x *= k; },
        key(e) { if (e.key === 'ArrowLeft') { keys = -1; target = Math.min(target, tx); } else if (e.key === 'ArrowRight') { keys = 1; target = Math.max(target, tx); } },
        keyup(e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') keys = 0; }
      };
    }
  });
})();
