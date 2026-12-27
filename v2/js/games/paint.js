/* Paint Pad: a free-play drawing toy. Brushes, rainbow, glitter, a rubber, toy and shape stamps, undo and new pages. */
(() => {
  const COLS = ['#221c4d', '#ff6b6b', '#ff9f43', '#ffd43b', '#38d9a9', '#4dabf7', '#9775fa', '#f783ac', '#8d5a2b', 'rainbow'];
  const SIZES = [6, 14, 28], STAMP_H = [84, 124, 176], PAPERS = ['#fff8ea', '#241d57', '#dff3ff', '#ffe8f0'];
  const RAINBOW = 'conic-gradient(#ff6b6b,#ffd43b,#38d9a9,#4dabf7,#9775fa,#ff6b6b)';
  const SHAPES = {
    star: `<svg viewBox="0 0 48 48"><path d="M24 4l5.500 11.500 12.500 1.500-9.300 8.600 2.600 12.400L24 31.800 12.700 38l2.600-12.400L6 17l12.500-1.500z" fill="#ffd43b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`,
    heart: `<svg viewBox="0 0 48 48"><path d="M24 41C9 30 4 21 9 13c4-6 12-5 15 1 3-6 11-7 15-1 5 8 0 17-15 28z" fill="#ff6b6b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`,
    moon: `<svg viewBox="0 0 48 48"><path d="M32 6a19 19 0 1 0 10 26A16 16 0 0 1 32 6z" fill="#ffe9a8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`
  };
  const IC = {
    glitter: `<svg viewBox="0 0 24 24" fill="#ffd43b" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"><path d="M9 3l1.800 4.700L15.500 9.500l-4.700 1.800L9 16l-1.800-4.700L2.500 9.500l4.700-1.800z"/><path d="M17.500 12.500l1.100 2.900 2.900 1.100-2.900 1.100-1.100 2.900-1.100-2.900-2.900-1.100 2.900-1.100z" fill="#f783ac"/><circle cx="18" cy="5.500" r="1.800" fill="#4dabf7"/></svg>`,
    page: `<svg viewBox="0 0 24 24" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3h9l4 4v14H6z" fill="#fff8ea"/><path d="M15 3v4h4" fill="#ffe9a8"/><path d="M12.500 11v6M9.500 14h6" fill="none" stroke="#2f9e44" stroke-width="2.600"/></svg>`,
    tick: `<svg viewBox="0 0 24 24" fill="none" stroke="#1a9c78" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M4.500 12.500l5 5 10-11"/></svg>`
  };
  const CSS = `
.pp{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 20%,#4b40a3 0,#1b1740 75%);user-select:none;-webkit-user-select:none}
.pp.side{flex-direction:row}
.pp-page{position:relative;flex:1;min-width:0;min-height:0;margin:8px 8px 6px;border-radius:18px;overflow:hidden;box-shadow:0 0 0 4px #ffe9a8,0 8px 0 2px rgba(11,9,38,.35)}
.pp.side .pp-page{margin:8px 6px 10px 8px}
.pp-page::after{content:'';position:absolute;inset:0;border-radius:18px;box-shadow:inset 0 0 26px rgba(34,28,77,.16);pointer-events:none}
.pp-bar{flex:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:4px;padding:6px 8px 8px;background:linear-gradient(#3a3187,#2d2769);box-shadow:0 -4px 0 rgba(0,0,0,.22);max-height:60%;overflow-x:hidden;overflow-y:auto;z-index:2}
.pp.side .pp-bar{width:248px;grid-template-columns:repeat(4,1fr);max-height:none;align-content:start;box-shadow:-4px 0 0 rgba(0,0,0,.22)}
.pp-b{position:relative;height:54px;min-width:0;border-radius:16px;background:#463d9c;box-shadow:0 4px 0 #1b1740;display:grid;place-items:center;transition:transform .08s}
.pp-b:active{transform:translateY(3px);box-shadow:0 1px 0 #1b1740}
.pp-b.on{background:#fff8ea;box-shadow:0 4px 0 #c99700;outline:3px solid #ffd43b;outline-offset:-3px}
.pp-b svg{width:32px;height:32px;display:block}
.pp-b .toy{width:42px;height:auto}
.pp-c i{display:block;width:34px;height:34px;border-radius:50%;background:var(--c);border:3px solid rgba(255,255,255,.9);box-shadow:inset 0 -5px 0 rgba(0,0,0,.16)}
.pp-c.on i{border-color:#221c4d;transform:scale(1.12)}
.pp-s i{display:block;border-radius:50%;background:var(--c);border:2px solid rgba(255,255,255,.9)}
.pp-s.on i{border-color:#221c4d}
.pp-b.arm{background:#b2f2bb;animation:ppw .35s ease-in-out infinite alternate}
@keyframes ppw{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
.pp-tray{position:absolute;left:8px;right:8px;bottom:8px;max-height:72%;overflow-x:hidden;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:6px;padding:8px;border-radius:18px;background:rgba(45,39,105,.96);box-shadow:0 6px 0 rgba(0,0,0,.3);z-index:3}
.pp-tray[hidden]{display:none}
.pp-tray button{height:62px;min-width:0;border-radius:14px;background:#463d9c;display:grid;place-items:center}
.pp-tray button.on{background:#fff8ea;outline:3px solid #ffd43b;outline-offset:-3px}
.pp-tray svg{width:46px;height:46px;display:block}
.pp-tray .toy{width:48px;height:auto}`;
  let keep = null;   // the picture is kept (in memory only) between visits

  registerGame({
    id: 'paint', name: 'Paint Pad', color: '#f783ac', free: true,
    icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="5" y="9" width="30" height="34" rx="5" fill="#fff8ea"/><path d="M11 33c4-9 7 3 10-5s5 2 8-3" fill="none" stroke="#ff6b6b"/><path d="M43 5L27 22l4 4 15-18z" fill="#ffd43b"/><path d="M27 22c-4 0-5 3-5 5 3 1 8 1 9-1z" fill="#4dabf7"/></svg>`,
    hint: 'Draw a picture!',
    start(ctx) {
      const root = ctx.root, hero = ctx.hero, friends = ctx.friends.filter(f => f !== hero);
      const stampList = [{ shape: 'star' }, { shape: 'heart' }, { shape: 'moon' }, { toy: hero }, ...friends.map(f => ({ toy: f }))];
      root.innerHTML = `<style>${CSS}</style><div class="pp"><div class="pp-page"><div class="pp-tray" hidden></div></div><div class="pp-bar" role="toolbar" aria-label="Paint tools"></div></div>`;
      const wrap = $('.pp', root), page = $('.pp-page', root), bar = $('.pp-bar', root), tray = $('.pp-tray', root);
      let cv, g, dpr, paper = 0;
      if (keep) { cv = keep.cv; dpr = keep.dpr; paper = keep.paper; }
      else { cv = document.createElement('canvas'); cv.width = cv.height = 2; dpr = Math.min(1.5, window.devicePixelRatio || 1); }
      g = cv.getContext('2d');
      page.insertBefore(cv, tray);
      let col = COLS[1], size = 1, tool = 'brush', stamp = stampList[3], stampIm = toyImage(hero, 340);
      let pid = null, last = null, mid = null, hue = rnd(0, 360), undo = [], strokes = 0, gotBonus = false, armT = 0, armed = false, lastStampAt = null, shakeT = 0, trayUsed = false;
      const paperCol = () => PAPERS[paper % PAPERS.length];
      const st = { get strokes() { return strokes; }, get undo() { return undo.length; }, get tool() { return tool; }, get cv() { return cv; } };

      function fit() {
        const pr = root.getBoundingClientRect();
        wrap.classList.toggle('side', pr.width > pr.height * 1.25 && pr.height < 520);
        const r = page.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
        const w = Math.max(cv.width, Math.ceil(r.width * dpr)), h = Math.max(cv.height, Math.ceil(r.height * dpr));
        if (w !== cv.width || h !== cv.height) {   // grow only: nothing drawn is ever thrown away by turning the screen
          const old = document.createElement('canvas'); old.width = cv.width; old.height = cv.height; if (cv.width > 2) old.getContext('2d').drawImage(cv, 0, 0);
          cv.width = w; cv.height = h; g = cv.getContext('2d'); g.fillStyle = paperCol(); g.fillRect(0, 0, w, h); if (old.width > 2) g.drawImage(old, 0, 0);
        }
        cv.style.cssText = `position:absolute;left:0;top:0;right:auto;bottom:auto;width:${cv.width / dpr}px;height:${cv.height / dpr}px;touch-action:none;display:block`;
        page.style.background = paperCol();
      }
      function snap() { const c = undo.length >= 5 ? undo.shift() : document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const cg = c.getContext('2d'); cg.drawImage(cv, 0, 0); c.paper = paper; undo.push(c); }
      const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr }; };
      const ink = () => { if (col !== 'rainbow') return col; return `hsl(${hue} 90% 60%)`; };
      function seg(a, c, b) {   // a smooth piece of line from a to b, bending through c
        const d = Math.hypot(b.x - a.x, b.y - a.y) + 1;
        if (col === 'rainbow') hue = (hue + d * .5 / dpr + 1.5) % 360;
        g.lineCap = 'round'; g.lineJoin = 'round';
        if (tool === 'glitter') {
          const R = (SIZES[size] * .9 + 6) * dpr, n = Math.max(1, Math.round(d / (3.2 * dpr)));
          g.globalAlpha = .16; g.lineWidth = R * 1.1; g.strokeStyle = ink(); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(c.x, c.y, b.x, b.y); g.stroke();
          for (let i = 0; i < n; i++) {
            const f = Math.random(), x = a.x + (b.x - a.x) * f + rnd(-R, R), y = a.y + (b.y - a.y) * f + rnd(-R, R), r = rnd(2, 5.5) * dpr, k = Math.random();
            g.fillStyle = k < .14 ? '#fff' : k < .3 ? '#ffc93c' : col === 'rainbow' ? `hsl(${(hue + rnd(-40, 40) + 360) % 360} 90% ${rnd(50, 68)}%)` : mix(col, '#ffffff', rnd(0, .3));
            g.globalAlpha = rnd(.75, 1);
            if (k > .5) { g.beginPath(); g.moveTo(x, y - r * 1.6); g.quadraticCurveTo(x, y, x + r * 1.6, y); g.quadraticCurveTo(x, y, x, y + r * 1.6); g.quadraticCurveTo(x, y, x - r * 1.6, y); g.quadraticCurveTo(x, y, x, y - r * 1.6); g.fill(); }
            else { g.beginPath(); g.arc(x, y, r * .6, 0, 7); g.fill(); }
          }
          g.globalAlpha = 1; return;
        }
        g.lineWidth = (tool === 'rubber' ? SIZES[size] * 2.2 + 8 : SIZES[size]) * dpr;
        g.strokeStyle = tool === 'rubber' ? paperCol() : ink();
        g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(c.x, c.y, b.x, b.y); g.stroke();
      }
      function shapePath(k, x, y, R) {
        if (k === 'star') starPath(g, x, y, R, 0);
        else if (k === 'heart') { g.beginPath(); g.moveTo(x, y + R * .9); g.bezierCurveTo(x - R * 1.5, y - R * .1, x - R * .8, y - R * 1.2, x, y - R * .45); g.bezierCurveTo(x + R * .8, y - R * 1.2, x + R * 1.5, y - R * .1, x, y + R * .9); g.closePath(); }
        else { g.beginPath(); g.arc(x, y, R, .9, 5.4); g.arc(x + R * .42, y - R * .12, R * .78, 5.05, 1.2, true); g.closePath(); }
      }
      function putStamp(p) {
        const hgt = STAMP_H[size] * dpr;
        if (stamp.toy) {
          const im = stampIm, w = hgt * .9, put = () => { if (cv.isConnected || keep) g.drawImage(im, p.x - w / 2, p.y - hgt * .56, w, hgt); };
          if (im.complete && im.naturalWidth) put(); else im.addEventListener('load', put, { once: true });
        } else {
          const R = hgt * .36; let fill = col;
          if (col === 'rainbow') { fill = g.createLinearGradient(p.x - R, p.y - R, p.x + R, p.y + R); ['#ff6b6b', '#ffd43b', '#38d9a9', '#4dabf7', '#9775fa'].forEach((c, i) => fill.addColorStop(i / 4, c)); }
          g.save(); g.translate(p.x, p.y); g.rotate(rnd(-.25, .25)); g.translate(-p.x, -p.y);
          shapePath(stamp.shape, p.x, p.y, R); g.fillStyle = fill; g.fill(); g.lineJoin = 'round'; g.lineWidth = Math.max(3, R * .09); g.strokeStyle = col === '#221c4d' ? '#fff8ea' : INK; g.stroke();
          g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(p.x - R * .32, p.y - R * .3, R * .16, R * .09, -.6, 0, 7); g.fill(); g.restore();
        }
        lastStampAt = p; S.pop();
      }
      function count() { if (++strokes >= 12 && !gotBonus) { gotBonus = true; ctx.bonus(1); } }
      function down(e) {
        e.preventDefault(); if (pid !== null) return;
        S.unlock(); tray.hidden = true; disarm();
        if (cv.width <= 2) fit(); if (cv.width <= 2) return;
        pid = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        snap(); const p = pt(e);
        if (tool === 'stamp') { putStamp(p); return; }
        last = mid = p; seg(p, p, { x: p.x + .01, y: p.y + .01 });
        if (tool === 'glitter') S.shake(); else S.tone(tool === 'rubber' ? 260 : 380 + COLS.indexOf(col) * 45, .07, 'sine', .06);
      }
      function move(e) {
        if (e.pointerId !== pid) return;
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
        for (const ev of evs && evs.length ? evs : [e]) {
          const p = pt(ev);
          if (tool === 'stamp') { if (lastStampAt && Math.hypot(p.x - lastStampAt.x, p.y - lastStampAt.y) > STAMP_H[size] * dpr * .75) putStamp(p); continue; }
          if (Math.hypot(p.x - last.x, p.y - last.y) < 1.5 * dpr) continue;
          const m = { x: (last.x + p.x) / 2, y: (last.y + p.y) / 2 }; seg(mid, last, m); mid = m; last = p;
          if (tool === 'glitter' && performance.now() - shakeT > 260) { shakeT = performance.now(); S.tone(rnd(2200, 3600), .05, 'sine', .03); }
        }
      }
      function up(e) {
        if (e.pointerId !== pid) return;
        if (tool !== 'stamp' && last && mid) seg(mid, last, last);
        pid = null; last = mid = null; count();
      }
      function disarm() { if (!armed) return; armed = false; clearTimeout(armT); tools(); }
      function tools() {
        const dot = col === 'rainbow' ? RAINBOW : col;
        bar.innerHTML =
          COLS.map(c => `<button class="pp-b pp-c${c === col && (tool === 'brush' || tool === 'glitter') ? ' on' : ''}" data-c="${c}" aria-label="Colour" style="--c:${c === 'rainbow' ? RAINBOW : c}"><i></i></button>`).join('') +
          SIZES.map((s, i) => `<button class="pp-b pp-s${i === size ? ' on' : ''}" data-s="${i}" aria-label="${['Small', 'Medium', 'Big'][i]} brush" style="--c:${dot}"><i style="width:${8 + i * 9}px;height:${8 + i * 9}px"></i></button>`).join('') +
          `<button class="pp-b${tool === 'glitter' ? ' on' : ''}" data-t="glitter" aria-label="Glitter brush">${IC.glitter}</button>` +
          `<button class="pp-b${tool === 'stamp' ? ' on' : ''}" data-t="stamp" aria-label="Stamps">${stamp.toy ? toySVG(stamp.toy) : SHAPES[stamp.shape]}</button>` +
          `<button class="pp-b${tool === 'rubber' ? ' on' : ''}" data-t="rubber" aria-label="Rubber">${ICON.eraser}</button>` +
          `<button class="pp-b" data-t="undo" aria-label="Undo">${ICON.undo}</button>` +
          `<button class="pp-b${armed ? ' arm' : ''}" data-t="new" aria-label="${armed ? 'Tap again for a new page' : 'New page'}">${armed ? IC.tick : IC.page}</button>`;
      }
      function showTray() {
        tray.innerHTML = stampList.map((s, i) => `<button data-st="${i}" class="${s === stamp ? 'on' : ''}" aria-label="${s.toy ? s.toy.name : s.shape} stamp">${s.toy ? toySVG(s.toy) : SHAPES[s.shape]}</button>`).join('');
        tray.hidden = false;
      }
      function barClick(e) {
        const b = e.target.closest('button'); if (!b) return;
        S.unlock();
        const k = b.dataset.t;
        if (k !== 'new' && armed) { armed = false; clearTimeout(armT); }
        if (b.dataset.c) { col = b.dataset.c; if (tool !== 'glitter') tool = 'brush'; tray.hidden = true; S.tone(380 + COLS.indexOf(col) * 45, .09, 'triangle', .1); }
        else if (b.dataset.s) { size = +b.dataset.s; tray.hidden = true; S.tone(700 - size * 140, .08, 'triangle', .1); }
        else if (k === 'stamp') { S.tap(); if (tool !== 'stamp' && trayUsed) { tool = 'stamp'; tray.hidden = true; } else if (tool === 'stamp' && !tray.hidden) tray.hidden = true; else { tool = 'stamp'; showTray(); } }
        else if (k === 'glitter') { tool = tool === 'glitter' ? 'brush' : 'glitter'; tray.hidden = true; S.shake(); }
        else if (k === 'undo') { tray.hidden = true; const c = undo.pop(); if (c) { paper = c.paper; g.fillStyle = paperCol(); g.fillRect(0, 0, cv.width, cv.height); g.drawImage(c, 0, 0); page.style.background = paperCol(); S.tone(520, .12, 'sine', .12, 0, 300); } else S.nope(); }
        else if (k === 'new') {
          tray.hidden = true;
          if (!armed) { armed = true; S.tap(); clearTimeout(armT); armT = setTimeout(disarm, 3000); }
          else { armed = false; clearTimeout(armT); snap(); paper++; g.fillStyle = paperCol(); g.fillRect(0, 0, cv.width, cv.height); page.style.background = paperCol(); S.whoosh(); S.bell(); }
        }
        else if (k) { tool = k; tray.hidden = true; S.tap(); }
        tools();
      }
      function trayClick(e) {
        const b = e.target.closest('[data-st]'); if (!b) return;
        stamp = stampList[+b.dataset.st]; if (stamp.toy) stampIm = toyImage(stamp.toy, 340);
        tool = 'stamp'; trayUsed = true; tray.hidden = true; S.pop(); tools();
      }
      cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      bar.addEventListener('click', barClick); tray.addEventListener('click', trayClick);
      tools(); fit();
      return {
        stop() {
          clearTimeout(armT);
          cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up);
          bar.removeEventListener('click', barClick); tray.removeEventListener('click', trayClick);
          undo = []; if (cv.width > 2) keep = { cv, dpr, paper };
        },
        resize() { fit(); },
        key(e) { if ((e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') && pid === null) { e.preventDefault(); $('[data-t="undo"]', bar)?.click(); } }
      };
    }
  });
})();
