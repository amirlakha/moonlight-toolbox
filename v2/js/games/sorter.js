/* Tidy Up: a sorting game. Drag every toy on the rug into the bin with the matching picture label. */
(() => {
  const COL = [['red', '#ff6b6b'], ['blue', '#4dabf7'], ['yellow', '#ffd43b'], ['green', '#51cf66']];
  const SHAPES = ['ball', 'block', 'wedge', 'star'];
  const star = (cx, cy, R, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return d + 'z'; };
  /* one toy: a shaded ball, block, wedge or star. plain = the colourless version used on shape labels */
  function shapeArt(shape, c, plain) {
    const dk = plain ? INK : mix(c, INK, .5), lt = plain ? '#ffffff' : mix(c, '#ffffff', .45);
    const st = `stroke="${dk}" stroke-width="3" stroke-linejoin="round"${plain ? ' stroke-dasharray="5 4" stroke-linecap="round"' : ''}`;
    if (shape === 'ball') return `<circle cx="30" cy="30" r="25" fill="${c}" ${st}/>${plain ? '' : `<path d="M8 22q22 15 44 0" fill="none" stroke="${lt}" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M53 36a25 25 0 0 1-44 6a27 27 0 0 0 44-6z" fill="${INK}" opacity=".16"/>`}<ellipse cx="20" cy="15" rx="7" ry="4" fill="#fff" opacity="${plain ? 0 : .6}" transform="rotate(-30 20 15)"/>`;
    if (shape === 'block') return `<rect x="6" y="6" width="48" height="48" rx="9" fill="${c}" ${st}/>${plain ? '' : `<rect x="14" y="14" width="32" height="32" rx="5" fill="${lt}" opacity=".6"/><path d="M8 44h44v2a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" fill="${INK}" opacity=".16"/><path d="M13 12h18" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`}`;
    if (shape === 'wedge') return `<path d="M30 7L55 52H5z" fill="${c}" ${st}/>${plain ? '' : `<path d="M30 21L43 45H17z" fill="${lt}" opacity=".6"/><path d="M11 44h38l4 7H7z" fill="${INK}" opacity=".16"/><path d="M27 16l-9 16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`}`;
    return `<path d="${star(30, 32, 27, 13)}" fill="${c}" ${st}/>${plain ? '' : `<path d="${star(30, 32, 15, 7)}" fill="${lt}" opacity=".6"/><path d="M22 17l-4 9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`}`;
  }
  const svg60 = (inner, cls = '') => `<svg class="${cls}" viewBox="0 0 60 60">${inner}</svg>`;
  const splodge = c => `<path d="M30 6c9-3 17 3 18 11 8 3 10 14 3 19 2 9-8 16-16 12-7 6-19 3-19-7-9-3-10-15-2-19-2-9 7-17 16-16z" fill="${c}" stroke="${mix(c, INK, .5)}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="22" cy="17" rx="7" ry="4" fill="#fff" opacity=".55" transform="rotate(-24 22 17)"/><circle cx="50" cy="50" r="4" fill="${c}" stroke="${mix(c, INK, .5)}" stroke-width="2.500"/>`;
  const cluster = `<g transform="translate(2 4) scale(.55)">${shapeArt('block', '#fff8ea', true)}</g><g transform="translate(26 0) scale(.55)">${shapeArt('ball', '#fff8ea', true)}</g><g transform="translate(13 25) scale(.58)">${shapeArt('star', '#fff8ea', true)}</g>`;
  const sized = (inner, big) => `<g transform="translate(${big ? 0 : 16} ${big ? 0 : 16}) scale(${big ? 1 : .46})">${inner}</g>`;
  const NOPE = `<circle cx="30" cy="30" r="26" fill="none" stroke="#f03e3e" stroke-width="5"/><path d="M11.600 11.600l36.800 36.800" stroke="#f03e3e" stroke-width="5" stroke-linecap="round"/>`;
  const CSS = `
  .tdy{position:absolute;inset:0;overflow:hidden;touch-action:none;font-family:var(--display);
    background:repeating-linear-gradient(90deg,rgba(0,0,0,0) 0 92px,rgba(15,12,46,.3) 92px 95px),linear-gradient(#2a2368 0,#3d3390 55%,#2b2470 100%)}
  .tdy-moon{position:absolute;left:8%;top:0;width:46%;height:120%;background:linear-gradient(rgba(255,233,168,.2),rgba(255,233,168,0) 80%);transform:skewX(-22deg);transform-origin:top;pointer-events:none}
  .tdy-moon::after{content:'';position:absolute;left:48%;top:0;bottom:0;width:6%;background:rgba(27,23,64,.35)}
  .tdy-rug{position:absolute;border-radius:50%;pointer-events:none;
    background:radial-gradient(ellipse at center,#efe6ff 0 34%,#c9b8f7 34% 41%,#efe6ff 41% 56%,#ff9eb5 56% 62%,#efe6ff 62% 100%);
    box-shadow:0 0 0 7px #9d8be8,0 0 0 11px #efe6ff,0 0 0 15px #9d8be8,0 14px 26px 12px rgba(15,12,46,.45),inset 0 0 40px rgba(86,70,190,.35)}
  .tdy-hero{position:absolute;z-index:1;pointer-events:none;transform-origin:50% 100%}
  .tdy-bin{position:absolute;z-index:2;touch-action:none;cursor:pointer;transform-origin:50% 100%}
  .tdy-bin.bounce{animation:tdy-bounce .4s}
  .tdy-bin.shake{animation:tdy-shake .45s}
  @keyframes tdy-bounce{30%{transform:scale(1.1,.86)}65%{transform:scale(.95,1.08)}}
  @keyframes tdy-shake{20%{transform:translateX(-8px) rotate(-3deg)}45%{transform:translateX(7px) rotate(3deg)}70%{transform:translateX(-4px)}}
  .tdy-hole{position:absolute;left:3%;right:3%;top:0;height:34%;border-radius:50%;background:radial-gradient(ellipse at 50% 70%,#0f0c2e,#2b2470);box-shadow:inset 0 6px 0 rgba(0,0,0,.35),0 0 0 4px var(--bd)}
  .tdy-front{position:absolute;left:0;right:0;top:16%;bottom:0;border-radius:10px 10px 22px 22px/10px 10px 26px 26px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.1) 0 3px,rgba(0,0,0,0) 3px 26px),linear-gradient(var(--b1),var(--b2));
    box-shadow:0 6px 0 var(--bd),0 12px 14px rgba(15,12,46,.4),inset 0 5px 0 rgba(255,255,255,.28);display:grid;place-items:center;clip-path:polygon(0 0,100% 0,100% 120%,0 120%)}
  .tdy-front::before{content:'';position:absolute;left:-2px;right:-2px;top:-9%;height:22%;border-radius:0 0 50% 50%;background:radial-gradient(ellipse at 50% 0,#0f0c2e,#2b2470)}
  .tdy-tag{position:relative;border-radius:16%;background:linear-gradient(#fffdf6,#ffe9c2);box-shadow:0 4px 0 rgba(15,12,46,.3),inset 0 0 0 3px rgba(201,139,74,.5);display:grid;place-items:center;transform:rotate(-2deg);margin-top:9%}
  .tdy-tag svg{width:82%;height:82%;display:block}
  .tdy-bin.ready .tdy-tag{animation:tdy-ready .7s ease-in-out infinite alternate}
  .tdy-bin.glow .tdy-tag{box-shadow:0 0 0 5px #ffd43b,0 0 22px 8px rgba(255,212,59,.8);animation:tdy-ready .45s ease-in-out infinite alternate}
  .tdy-bin.over .tdy-front{filter:brightness(1.18)}
  @keyframes tdy-ready{to{transform:rotate(2deg) scale(1.08)}}
  .tdy-it{position:absolute;left:0;top:0;z-index:3;display:grid;place-items:center;touch-action:none;cursor:grab;transition:transform .32s cubic-bezier(.3,1.3,.5,1),opacity .25s;will-change:transform}
  .tdy-it svg{display:block;pointer-events:none;filter:drop-shadow(0 5px 0 rgba(34,28,77,.3));transition:transform .15s;overflow:visible}
  .tdy-it.new svg{animation:tdy-pop .4s backwards cubic-bezier(.3,1.6,.5,1)}
  @keyframes tdy-pop{from{transform:scale(0) rotate(-60deg)}}
  .tdy-it.drag{transition:none;z-index:9;cursor:grabbing}
  .tdy-it.drag svg,.tdy-it.sel svg{transform:scale(1.2) rotate(-7deg);filter:drop-shadow(0 12px 5px rgba(34,28,77,.35))}
  .tdy-it.sel svg{animation:tdy-sel .5s ease-in-out infinite alternate;filter:drop-shadow(0 0 0 #ffd43b) drop-shadow(0 0 8px #ffd43b) drop-shadow(0 10px 4px rgba(34,28,77,.35))}
  @keyframes tdy-sel{to{transform:scale(1.26) rotate(7deg)}}
  .tdy-it.no svg{animation:tdy-no .5s}
  @keyframes tdy-no{20%{transform:rotate(-18deg)}45%{transform:rotate(16deg)}70%{transform:rotate(-9deg)}}
  .tdy-it.in{transition:transform .34s cubic-bezier(.5,-.4,.8,1),opacity .2s .2s;opacity:0;pointer-events:none;z-index:8}
  .tdy-prog{position:absolute;top:16px;left:0;right:0;display:flex;justify-content:center;gap:4px;pointer-events:none;z-index:6}
  .tdy-prog i{width:13px;height:13px;border-radius:50%;background:rgba(27,23,64,.75);box-shadow:inset 0 0 0 2px rgba(255,255,255,.35);transition:background .2s}
  .tdy-prog i.on{background:#38d9a9;box-shadow:inset 0 0 0 2px #1a9c78;animation:tdy-dot .35s}
  @keyframes tdy-dot{50%{transform:scale(1.7)}}
  .tdy-fx{position:absolute;inset:0;pointer-events:none;z-index:10}
  .tdy-p{position:absolute;pointer-events:none}
  `;
  const BIN_TINT = ['#e2b47c', '#c08a4e', '#855428'];                 // every bin is the same warm wood: only the picture label says what goes in
  registerGame({
    id: 'sorter', name: 'Tidy Up', color: '#38d9a9', maxLevel: 10, hint: 'Put the toys away!',
    icon: `<svg viewBox="0 0 48 48"><path d="M7 22h34l-3 20H10z" fill="#fff8ea" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M4 22h40" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="17" cy="13" r="7" fill="#ffd9d9" stroke="${INK}" stroke-width="3"/><rect x="26" y="6" width="12" height="12" rx="3" fill="#d6ecff" stroke="${INK}" stroke-width="3"/></svg>`,
    start(ctx) {
      const L = clamp(ctx.level | 0 || 1, 1, 10);
      const nItems = Math.round(6 + (L - 1) * 8 / 9);                    // 6,7,8,9,10,10,11,12,13,14 toys
      const timers = new Set(); let dead = false, over = false;
      const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); };

      /* ----- the sorting rule for this level: bins (picture label + test) and the toys ----- */
      const cs = shuffle([0, 1, 2, 3]), ss = shuffle([0, 1, 2, 3]);
      const mode = L <= 3 ? 'colour' : L <= 5 ? 'shape' : L === 6 ? 'size' : L === 7 ? pick(['colour', 'shape']) : L === 8 ? 'both-or-not' : L === 9 ? 'both' : 'colour-size';
      const nBins = [2, 2, 3, 2, 3, 2, 4, 2, 3, 4][L - 1];
      let bins = [], makeFor;                                             // makeFor(binIndex) -> a toy {c, s, z} that belongs in that bin
      const rc = () => irnd(0, 3), rs = () => irnd(0, 3);
      if (mode === 'colour') {
        const oneShape = L === 1 ? ss[0] : -1;
        bins = cs.slice(0, nBins).map(c => ({ tag: splodge(COL[c][1]), ok: t => t.c === c }));
        makeFor = b => ({ c: cs[b], s: oneShape >= 0 ? oneShape : rs(), z: 1 });
      } else if (mode === 'shape') {
        bins = ss.slice(0, nBins).map(s => ({ tag: shapeArt(SHAPES[s], '#fff8ea', true), ok: t => t.s === s }));
        makeFor = b => ({ c: rc(), s: ss[b], z: 1 });
      } else if (mode === 'size') {
        bins = [1, 0].map(z => ({ tag: sized(cluster, z), ok: t => t.z === z }));
        makeFor = b => ({ c: rc(), s: rs(), z: b === 0 ? 1 : 0 });
      } else if (mode === 'both-or-not') {
        const c = cs[0], s = ss[0], pic = shapeArt(SHAPES[s], COL[c][1]);
        bins = [{ tag: pic, ok: t => t.c === c && t.s === s }, { tag: `<g transform="translate(7.500 7.500) scale(.75)">${pic}</g>${NOPE}`, ok: t => !(t.c === c && t.s === s) }];
        makeFor = (b, k) => b === 0 ? { c, s, z: 1 } : k % 3 === 0 ? { c, s: ss[1 + k % 2], z: 1 } : k % 3 === 1 ? { c: cs[1 + k % 2], s, z: 1 } : { c: cs[1], s: ss[1], z: 1 };
      } else if (mode === 'both') {
        const a = [cs[0], ss[0]], b2 = [cs[1], ss[1]], pa = shapeArt(SHAPES[a[1]], COL[a[0]][1]), pb = shapeArt(SHAPES[b2[1]], COL[b2[0]][1]);
        const isA = t => t.c === a[0] && t.s === a[1], isB = t => t.c === b2[0] && t.s === b2[1];
        bins = [{ tag: pa, ok: isA }, { tag: pb, ok: isB }, { tag: `<g transform="translate(-1 14) scale(.52)">${pa}${NOPE}</g><g transform="translate(30 14) scale(.52)">${pb}${NOPE}</g>`, ok: t => !isA(t) && !isB(t) }];
        makeFor = (b, k) => b === 0 ? { c: a[0], s: a[1], z: 1 } : b === 1 ? { c: b2[0], s: b2[1], z: 1 } : [{ c: a[0], s: b2[1] }, { c: b2[0], s: a[1] }, { c: cs[2], s: a[1] }, { c: a[0], s: ss[2] }].map(o => ({ ...o, z: 1 }))[k % 4];
      } else {
        const pairs = [[cs[0], 1], [cs[0], 0], [cs[1], 1], [cs[1], 0]];
        bins = pairs.map(([c, z]) => ({ tag: sized(splodge(COL[c][1]), z), ok: t => t.c === c && t.z === z }));
        makeFor = b => ({ c: pairs[b][0], s: rs(), z: pairs[b][1] });
      }
      const toys = shuffle(Array.from({ length: nItems }, (_, i) => { const b = i % bins.length; return { ...makeFor(b, Math.floor(i / bins.length)), bin: b }; }));
      const sizeMatters = mode === 'size' || mode === 'colour-size';

      const wrap = document.createElement('div'); wrap.className = 'tdy';
      wrap.innerHTML = `<style>${CSS}</style><div class="tdy-moon"></div><div class="tdy-rug"></div>
        <div class="tdy-hero">${toySVG(ctx.hero || FRIENDS[0])}</div>
        ${bins.map((b, i) => { const t = BIN_TINT; return `<div class="tdy-bin" data-b="${i}" style="--b1:${t[0]};--b2:${t[1]};--bd:${t[2]}"><div class="tdy-hole"></div><div class="tdy-front"><div class="tdy-tag">${svg60(b.tag)}</div></div></div>`; }).join('')}
        <div class="tdy-prog">${'<i></i>'.repeat(nItems)}</div><div class="tdy-fx"></div>`;
      ctx.root.appendChild(wrap);
      const q = s => wrap.querySelector(s), fx = q('.tdy-fx'), elRug = q('.tdy-rug'), elHero = q('.tdy-hero');
      const binEls = [...wrap.querySelectorAll('.tdy-bin')], prog = [...wrap.querySelectorAll('.tdy-prog i')];
      let W = 0, H = 0, G = { bins: [], sz: 60 }, drag = null, sel = null, mistakes = 0, sorted = 0, busy = false;
      const items = toys.map((t, i) => {
        const el = document.createElement('div'); el.className = 'tdy-it new'; el.innerHTML = svg60(shapeArt(SHAPES[t.s], COL[t.c][1])); el.firstChild.style.animationDelay = (i * 40) + 'ms';
        const it = { ...t, el, x: 0, y: 0, fx: 0, fy: 0, gone: false, wrong: 0, sc: sizeMatters ? (t.z ? 1 : .58) : .86 };
        el.addEventListener('pointerdown', e => down(e, it)); el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', e => up(e, false)); el.addEventListener('pointercancel', e => up(e, true));
        el.addEventListener('lostpointercapture', e => { if (drag && drag.it === it && drag.id === e.pointerId) up(e, true); });
        wrap.insertBefore(el, fx); return it;
      });

      function layout(first) {
        const r = wrap.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(200, r.height);
        const top = 56, n = bins.length, bh = clamp(H * (W > H * 1.2 ? .3 : .25), 90, 190), bw = Math.min((W - 12) / n - 8, bh * 1.250, 210), gap = Math.min(24, (W - bw * n) / (n + 1));
        const x0 = (W - bw * n - gap * (n - 1)) / 2, by = H - bh - 12;
        G.bins = binEls.map((el, i) => { const o = { x: x0 + i * (bw + gap), y: by, w: bw, h: bh }; el.style.cssText += `;left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px`; const tg = Math.min(bw * .76, bh * .56); const tag = el.querySelector('.tdy-tag'); tag.style.width = tag.style.height = tg + 'px'; return o; });
        const A = { x: 10, y: top + 4, w: W - 20, h: by - top - 14 };
        elRug.style.cssText = `left:${A.x + 4}px;top:${A.y + 2}px;width:${A.w - 8}px;height:${A.h}px`;
        const room = W - (x0 + n * bw + (n - 1) * gap) - 8;
        if (room > 74) { const hw = Math.min(room - 10, bh / 1.11, 150); elHero.style.cssText = `left:${W - 8 - room + (room - hw) / 2}px;top:${H - 10 - hw * 1.11}px;width:${hw}px`; }
        else { const hw = clamp(bh * .62, 44, 110); elHero.style.cssText = `left:${W - hw - 4}px;top:${by - hw * .62}px;width:${hw}px`; }
        const live = items.filter(i => !i.gone), cnt = items.length;
        const cell = Math.sqrt(A.w * A.h / cnt), cols = Math.max(1, Math.min(cnt, Math.round(A.w / cell))), rows = Math.ceil(cnt / cols), cw = A.w / cols, ch = A.h / rows;
        G.sz = clamp(Math.min(cw, ch) * .84, 40, 104); G.A = A;
        if (first) { const order = shuffle(items.map((_, i) => i)); items.forEach((it, i) => { it.slot = order[i]; it.jx = rnd(-.12, .12); it.jy = rnd(-.1, .1); it.rot = rnd(-14, 14); it.moved = false; }); }
        const last = rows * cols - cnt;                                    // empty cells in the last row: centre that row
        items.forEach(it => {
          if (!it.moved || !first) {
            const k = it.slot, row = Math.floor(k / cols);
            it.fx = clamp((k % cols + .5 + it.jx + (row === rows - 1 ? last / 2 : 0)) / cols, .05, .95); it.fy = clamp((row + .5 + it.jy) / rows, .06, .94); it.moved = false;
          }
          it.el.style.width = it.el.style.height = G.sz + 'px'; const sv = it.el.firstChild; sv.style.width = sv.style.height = (G.sz * it.sc) + 'px';
        });
        for (const it of live) if (!(drag && drag.it === it)) place(it, true);
      }
      const homeXY = it => [G.A.x + it.fx * G.A.w, G.A.y + it.fy * G.A.h];
      function place(it, snap) {
        const [x, y] = homeXY(it); it.x = x; it.y = y;
        if (snap) it.el.style.transition = 'none';
        it.el.style.transform = `translate(${x - G.sz / 2}px,${y - G.sz / 2}px) rotate(${it.rot}deg)`;
        if (snap) { void it.el.offsetWidth; it.el.style.transition = ''; }
      }
      function burst(x, y, n, cols, size = 10, dist = 50) {
        for (let i = 0; i < n; i++) {
          const p = document.createElement('i'), a = rnd(0, 6.283), d = rnd(dist * .35, dist), s = rnd(size * .5, size);
          p.className = 'tdy-p'; p.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${pick(cols)};${i % 2 ? 'clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)' : 'border-radius:50%'}`; fx.appendChild(p);
          if (!p.animate) { later(() => p.remove(), 500); continue; }
          p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 10}px) scale(.2) rotate(${rnd(-200, 200)}deg)`, opacity: 0 }], { duration: rnd(450, 780), easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
        }
      }
      const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
      const binAt = (x, y) => G.bins.findIndex(b => x > b.x - 8 && x < b.x + b.w + 8 && y > b.y - 16 && y < b.y + b.h + 30);
      function select(it) {
        if (sel) sel.el.classList.remove('sel');
        sel = it; binEls.forEach(b => b.classList.toggle('ready', !!it));
        if (it) it.el.classList.add('sel');
      }
      const SCALE = [392, 440, 494, 523, 587, 659, 784, 880, 988, 1047, 1175, 1319, 1568, 1760];
      function drop(it, b) {
        binEls.forEach(e => e.classList.remove('over', 'glow'));
        if (bins[b].ok(it)) {
          it.gone = true; if (sel === it) select(null);
          const o = G.bins[b], cx = o.x + o.w / 2, cy = o.y + o.h * .2;
          it.el.classList.remove('drag', 'sel', 'new'); it.el.classList.add('in');
          it.el.style.transform = `translate(${cx - G.sz / 2}px,${cy - G.sz / 2}px) scale(.35) rotate(${it.rot + 160}deg)`;
          S.drop(); S.tone(SCALE[sorted % SCALE.length], .18, 'triangle', .16, .08);
          later(() => { restart(binEls[b], 'bounce'); burst(cx, cy, 9, [COL[it.c][1], '#fff', '#ffd43b'], 10, 46); S.pop(); }, 260);
          prog[sorted].classList.add('on'); sorted++;
          restart(elHero, 't-jump');
          if (sorted >= items.length) finish();
        } else {
          mistakes++; it.wrong++; S.nope();
          restart(binEls[b], 'shake'); it.el.classList.remove('drag'); place(it); restart(it.el, 'no'); restart(elHero, 't-wob');
          if (it.wrong >= 2) { const good = bins.findIndex(x => x.ok(it)); if (good >= 0) { binEls[good].classList.add('glow'); later(() => binEls[good].classList.remove('glow'), 2600); } }
        }
      }
      function finish() {
        busy = true;
        later(() => { S.star(); S.giggle(); burst(W / 2, G.A.y + G.A.h / 2, 30, PALETTE, 14, Math.min(W, H) * .4); binEls.forEach((b, i) => later(() => restart(b, 'bounce'), i * 110)); }, 450);
        later(() => { if (!over) { over = true; ctx.done({ win: true, score: Math.max(0, items.length * 10 - mistakes * 3), stars: mistakes <= 1 ? 3 : 2 }); } }, 1500);
      }
      function down(e, it) {
        if (busy || drag || it.gone) return;
        S.unlock(); e.preventDefault(); e.stopPropagation();
        const r = wrap.getBoundingClientRect();
        drag = { it, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: it.x - (e.clientX - r.left), oy: it.y - (e.clientY - r.top), moved: false };
        try { it.el.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
        it.el.classList.remove('new', 'no'); S.tap();
      }
      function move(e) {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 9) return;
        const r = wrap.getBoundingClientRect(), it = drag.it;
        if (!drag.moved) { drag.moved = true; if (sel) select(null); it.el.classList.add('drag'); }
        it.x = clamp(e.clientX - r.left + drag.ox, 16, W - 16); it.y = clamp(e.clientY - r.top + drag.oy, 50, H - 10);
        it.el.style.transform = `translate(${it.x - G.sz / 2}px,${it.y - G.sz / 2}px)`;
        const b = binAt(it.x, it.y); binEls.forEach((el, i) => el.classList.toggle('over', i === b));
      }
      function up(e, cancel) {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag, it = d.it; drag = null;
        try { it.el.releasePointerCapture(e.pointerId); } catch (err) { /* fine */ }
        binEls.forEach(el => el.classList.remove('over'));
        if (busy || it.gone) return;
        if (cancel) { it.el.classList.remove('drag'); place(it); return; }
        if (!d.moved) { select(sel === it ? null : it); return; }           // a tap picks a toy up; then tap a bin
        const b = binAt(it.x, it.y);
        if (b >= 0) { drop(it, b); return; }
        it.el.classList.remove('drag');                                    // let go on the rug: it just stays there
        it.fx = clamp((it.x - G.A.x) / G.A.w, .05, .95); it.fy = clamp((it.y - G.A.y) / G.A.h, .06, .94); it.moved = true; place(it); S.thud();
      }
      binEls.forEach((el, i) => el.addEventListener('pointerdown', e => {
        if (busy || drag) return; S.unlock();
        if (sel) { const it = sel; drop(it, i); } else { S.tap(); restart(el, 'bounce'); }
      }));
      layout(true);
      return {
        stop() { dead = true; drag = null; for (const id of timers) clearTimeout(id); timers.clear(); },
        resize() { if (!dead) layout(false); }
      };
    }
  });
})();
