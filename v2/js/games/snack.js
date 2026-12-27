/* Snack Time: a counting game. A hungry toy friend asks for a number of snacks; put that many on the plate and press the tick. */
(() => {
  const KINDS = {
    biscuit: { one: 'biscuit', many: 'biscuits', crumb: ['#ffd08a', '#e0913a', '#5a2d0c'],
      art: `<circle cx="24" cy="26" r="19" fill="#8a4b12"/><circle cx="24" cy="23" r="19" fill="url(#snk-gb)" stroke="#8a4b12" stroke-width="2.500"/><g fill="#5a2d0c"><ellipse cx="17" cy="16" rx="3.400" ry="2.800"/><ellipse cx="29" cy="14" rx="3" ry="2.600"/><ellipse cx="33" cy="25" rx="3.200" ry="2.800"/><ellipse cx="22" cy="26" rx="3" ry="2.600"/><ellipse cx="13" cy="27" rx="2.600" ry="2.200"/><ellipse cx="27" cy="35" rx="3" ry="2.400"/></g><path d="M9 19a16 16 0 0 1 11-11" stroke="#fff" opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    berry: { one: 'berry', many: 'berries', crumb: ['#8fa8ff', '#4b3fd1', '#51cf66'],
      art: `<circle cx="24" cy="28" r="17" fill="url(#snk-gp)" stroke="#2b2378" stroke-width="2.500"/><path d="M24 14l2.200 4.200 4.600-.6-2.600 3.800 2.600 3.600-4.600-.4-2.200 4-2.200-4-4.600.4 2.600-3.600-2.600-3.800 4.600.6z" fill="#2b2378" opacity=".75"/><path d="M24 12c2-8 10-9 15-6-3 7-9 9-15 6z" fill="#51cf66" stroke="#237a35" stroke-width="2.200" stroke-linejoin="round"/><ellipse cx="15" cy="25" rx="3.600" ry="6" fill="#fff" opacity=".5" transform="rotate(28 15 25)"/>` },
    cheese: { one: 'cheese', many: 'cheeses', crumb: ['#ffe066', '#f5a623', '#fff3bf'],
      art: `<path d="M4 31L39 9q6 9 5 22z" fill="url(#snk-gc)" stroke="#b86e00" stroke-width="2.500" stroke-linejoin="round"/><path d="M4 31h40v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#f5a623" stroke="#b86e00" stroke-width="2.500" stroke-linejoin="round"/><g fill="#d98206"><circle cx="30" cy="23" r="3.600"/><circle cx="20" cy="26" r="2.200"/><circle cx="36" cy="37" r="2.600"/><circle cx="14" cy="37" r="2.200"/><circle cx="25" cy="38" r="1.600"/></g><path d="M12 28L34 14" stroke="#fff" opacity=".5" stroke-width="2.500" stroke-linecap="round"/>` },
    cake: { one: 'cake', many: 'cakes', crumb: ['#ffb3c7', '#fff8ea', '#ff6b6b'],
      art: `<path d="M11 27h26l-4 16H15z" fill="url(#snk-gk)" stroke="#a61e4d" stroke-width="2.500" stroke-linejoin="round"/><path d="M18 29l1.500 13M24 29v13M30 29l-1.500 13" stroke="#a61e4d" stroke-width="1.800" opacity=".45"/><path d="M9 28c-4-6 2-11 6-9 0-7 9-9 12-4 5-3 12 1 10 7 4 1 5 6 1 6z" fill="#fff8ea" stroke="#b98a5e" stroke-width="2.500" stroke-linejoin="round"/><path d="M16 22q3-3 7-1M27 19q3-2 6 0" stroke="#e8cfa8" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="24" cy="10" r="5.500" fill="#ff6b6b" stroke="#a51111" stroke-width="2.200"/><circle cx="22.500" cy="8.500" r="1.600" fill="#fff" opacity=".7"/>` }
  };
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="snk-gb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe2ae"/><stop offset="1" stop-color="#e0913a"/></radialGradient>
    <radialGradient id="snk-gp" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#a9bcff"/><stop offset="1" stop-color="#4b3fd1"/></radialGradient>
    <linearGradient id="snk-gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset="1" stop-color="#ffd43b"/></linearGradient>
    <linearGradient id="snk-gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9ebb"/><stop offset="1" stop-color="#e64980"/></linearGradient>
    ${Object.keys(KINDS).map(k => `<symbol id="snk-${k}" viewBox="0 0 48 48">${KINDS[k].art}</symbol>`).join('')}
  </defs></svg>`;
  const ic = (k, cls = '') => `<svg class="snk-ic ${cls}" viewBox="0 0 48 48"><use href="#snk-${k}"/></svg>`;
  const BUNT = (() => { let s = ''; const c = ['#ff6b6b', '#ffd43b', '#38d9a9', '#4dabf7', '#f783ac', '#9775fa']; for (let i = 0; i < 16; i++) { const x = i * 25 + 2, y = 6 + Math.sin((i + .5) / 16 * Math.PI) * 14; s += `<path d="M${x} ${y.toFixed(1)}l21 1.500-9 20z" fill="${c[i % 6]}" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"/>`; } return `<svg class="snk-bunt" viewBox="0 0 400 44" preserveAspectRatio="none"><path d="M0 4Q200 34 400 4" fill="none" stroke="#fff8ea" stroke-width="2" opacity=".7"/>${s}</svg>`; })();
  const CSS = `
  .snk{position:absolute;inset:0;overflow:hidden;touch-action:none;font-family:var(--display);
    background:radial-gradient(circle at 22% 24%,rgba(151,117,250,.55) 0,rgba(151,117,250,0) 46%),radial-gradient(circle at 85% 10%,rgba(255,233,168,.22) 0,rgba(255,233,168,0) 30%),linear-gradient(#17133a,#342c80)}
  .snk-wall{position:absolute;inset:0;opacity:.5;background-image:radial-gradient(circle,#fff 0 1.200px,transparent 1.600px),radial-gradient(circle,#ffe9a8 0 1.600px,transparent 2px);background-size:54px 62px,88px 96px;background-position:8px 12px,40px 50px}
  .snk-bunt{position:absolute;left:0;right:0;top:44px;width:100%;height:40px;opacity:.9}
  .snk-rug{position:absolute;left:-4%;right:-4%;bottom:-20px;border-radius:46% 46% 0 0/34px 34px 0 0;box-shadow:0 -6px 0 rgba(0,0,0,.2),inset 0 10px 0 rgba(255,255,255,.14);
    background-color:#5a4dc4;background-image:linear-gradient(90deg,rgba(255,255,255,.09) 50%,transparent 50%),linear-gradient(rgba(27,23,64,.16) 50%,transparent 50%);background-size:44px 44px}
  .snk-toy{position:absolute;transform-origin:50% 90%;pointer-events:none;z-index:3}
  .snk-toy>div{width:100%;transform-origin:50% 90%}
  .snk-toy.in>div{animation:snk-in .45s cubic-bezier(.3,1.5,.5,1)}
  .snk-toy.munch>div{animation:snk-munch .26s ease-in-out infinite}
  @keyframes snk-in{from{transform:translateY(40%) scale(.5);opacity:0}}
  @keyframes snk-munch{50%{transform:scale(1.07,.9)}}
  .snk-bub{position:absolute;z-index:2;border-radius:26px;background:linear-gradient(#fffdf6,#ffeed0);box-shadow:0 6px 0 rgba(15,12,46,.35),inset 0 -6px 0 rgba(201,139,74,.18);color:${INK};display:flex;align-items:center;justify-content:center}
  .snk-bub::after{content:'';position:absolute;width:22px;height:22px;background:#fff6e2;transform:rotate(45deg);border-radius:4px}
  .snk-bub.tl::after{left:-9px;bottom:26%}
  .snk-bub.tb::after{left:22%;bottom:-9px;background:#ffeed0}
  .snk-bub.pulse{animation:snk-pulse .5s 2}
  @keyframes snk-pulse{50%{transform:scale(1.07);box-shadow:0 6px 0 rgba(15,12,46,.35),0 0 0 6px #ffd43b}}
  .snk-bubin{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.25em;padding:.2em .3em;animation:snk-pop .35s cubic-bezier(.3,1.6,.5,1)}
  @keyframes snk-pop{from{transform:scale(.4);opacity:0}}
  .snk-row{display:flex;align-items:center;justify-content:center;gap:.3em;white-space:nowrap}
  .snk-num{font:800 3.400em/0.9 var(--display);color:#e8590c;text-shadow:0 .05em 0 #ffd8a8}
  .snk-ic{width:2.600em;height:2.600em;flex:none;display:block;filter:drop-shadow(0 2px 0 rgba(34,28,77,.25))}
  .snk-row.sm .snk-num{font-size:2.300em}.snk-row.sm .snk-ic{width:1.900em;height:1.900em}
  .snk-dots{display:flex;flex-direction:column;gap:.22em;align-items:flex-start}
  .snk-dotrow{display:flex;gap:.22em}
  .snk-dotrow i{width:.72em;height:.72em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#6f63e0,${INK})}
  .snk-grp{display:flex;flex-direction:column;align-items:center;gap:.1em;padding:.2em .3em;border-radius:.7em;background:rgba(255,212,59,.28);border:2px dashed rgba(184,110,0,.45)}
  .snk-grp>span{display:flex;flex-wrap:wrap;justify-content:center;max-width:4.900em}
  .snk-grp .snk-ic{width:1.500em;height:1.500em}
  .snk-grp b{font:800 1.300em/1 var(--display);color:#e8590c}
  .snk-plus{font:800 2.200em/1 var(--display);color:#2b8a3e}
  .snk-plate{position:absolute;z-index:1;border-radius:50%/50%;background:radial-gradient(ellipse at 50% 46%,#fff 0 52%,#e9e4ff 60%,#fff 70%,#d7d0f7 100%);box-shadow:0 8px 0 rgba(15,12,46,.3),0 14px 18px rgba(15,12,46,.35),inset 0 -4px 0 rgba(120,105,200,.25)}
  .snk-plate.wob{animation:snk-wob .5s}
  .snk-plate.yes{animation:snk-yes .45s}
  @keyframes snk-wob{20%{transform:translateX(-9px) rotate(-3deg)}40%{transform:translateX(8px) rotate(3deg)}60%{transform:translateX(-6px) rotate(-2deg)}80%{transform:translateX(4px)}}
  @keyframes snk-yes{40%{transform:scale(1.08)}}
  .snk-count{position:absolute;right:-6px;top:-10px;min-width:44px;height:44px;padding:0 8px;border-radius:22px;background:#ffd43b;box-shadow:0 4px 0 #c99700;color:${INK};font:800 28px/44px var(--display);text-align:center;transition:transform .15s;transform:scale(0)}
  .snk-count.on{transform:scale(1)}
  .snk-count.tick{animation:snk-tick .25s}
  @keyframes snk-tick{50%{transform:scale(1.35)}}
  .snk-tray{position:absolute;border-radius:22px;background:linear-gradient(#d9a066,#b9773a);box-shadow:0 7px 0 #7c4a1d,0 12px 16px rgba(15,12,46,.35),inset 0 0 0 5px rgba(255,236,200,.28),inset 0 12px 18px rgba(124,74,29,.35)}
  .snk-it{position:absolute;left:0;top:0;z-index:4;display:grid;place-items:center;touch-action:none;cursor:grab;transition:transform .3s cubic-bezier(.3,1.3,.5,1),opacity .25s;will-change:transform}
  .snk-it svg{width:84%;height:84%;display:block;pointer-events:none;filter:drop-shadow(0 4px 0 rgba(34,28,77,.28));transition:transform .12s}
  .snk-it.new svg{animation:snk-pop .35s backwards cubic-bezier(.3,1.6,.5,1)}
  .snk-it.drag{transition:none;z-index:9;cursor:grabbing}
  .snk-it.drag svg{transform:scale(1.18) rotate(-6deg);filter:drop-shadow(0 10px 4px rgba(34,28,77,.35))}
  .snk-it.eat{transition:transform .32s cubic-bezier(.5,-.3,.7,1),opacity .2s .16s;opacity:0;pointer-events:none;z-index:8}
  .snk-ok{position:absolute;z-index:5;border-radius:50%;background:radial-gradient(circle at 35% 28%,#8ff0cf,#38d9a9 60%,#22b890);box-shadow:0 7px 0 #1a9c78,0 12px 14px rgba(15,12,46,.35);display:grid;place-items:center;transition:transform .08s,box-shadow .08s}
  .snk-ok:active{transform:translateY(5px);box-shadow:0 2px 0 #1a9c78}
  .snk-ok svg{width:60%;height:60%}
  .snk-ok.nudge{animation:snk-nudge .9s ease-in-out infinite}
  @keyframes snk-nudge{50%{transform:scale(1.1)}}
  .snk-prog{position:absolute;top:10px;left:0;right:0;display:flex;justify-content:center;gap:5px;pointer-events:none;z-index:6}
  .snk-prog svg{width:26px;height:26px;fill:rgba(27,23,64,.7);stroke:rgba(255,255,255,.35);stroke-width:1.500;stroke-linejoin:round;transition:fill .3s}
  .snk-prog svg.on{fill:#ffd43b;stroke:#c99700;animation:snk-tick .4s}
  .snk-prog svg.now{stroke:#fff;stroke-width:2.200}
  .snk-fx{position:absolute;inset:0;pointer-events:none;z-index:10}
  .snk-p{position:absolute;border-radius:40%;pointer-events:none}
  `;
  registerGame({
    id: 'snack', name: 'Snack Time', color: '#ff9f43', maxLevel: 10, hint: 'Feed your hungry friend!',
    icon: `<svg viewBox="0 0 48 48"><ellipse cx="24" cy="35" rx="20" ry="8" fill="#fff8ea" stroke="${INK}" stroke-width="3"/><circle cx="24" cy="20" r="14" fill="#ffe0a8" stroke="${INK}" stroke-width="3"/><g fill="${INK}"><circle cx="18" cy="16" r="2.200"/><circle cx="28" cy="14" r="2.200"/><circle cx="27" cy="24" r="2.200"/><circle cx="18" cy="25" r="1.800"/></g></svg>`,
    start(ctx) {
      const L = clamp(ctx.level | 0 || 1, 1, 10);
      const nQ = 5 + Math.floor(L / 4);                                  // 5,5,5,6,6,6,6,7,7,7 questions
      const maxN = [3, 4, 5, 7, 10, 3, 5, 6, 5, 5][L - 1];               // biggest number (or biggest group) at this level
      const timers = new Set(); let dead = false, over = false;
      const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); };
      const wrap = document.createElement('div'); wrap.className = 'snk';
      wrap.innerHTML = `<style>${CSS}</style>${DEFS}<div class="snk-wall"></div>${BUNT}<div class="snk-rug"></div>
        <div class="snk-bub"><div class="snk-bubin"></div></div><div class="snk-toy"><div></div></div>
        <div class="snk-tray"></div><div class="snk-plate"><b class="snk-count"></b></div>
        <button class="snk-ok" aria-label="Ready"><svg viewBox="0 0 48 48"><path d="M10 25l10 10 18-22" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="snk-prog">${Array.from({ length: nQ }, () => `<svg viewBox="0 0 24 24"><path d="${STAR_PATH}"/></svg>`).join('')}</div><div class="snk-fx"></div>`;
      ctx.root.appendChild(wrap);
      const q = s => wrap.querySelector(s);
      const elToy = q('.snk-toy'), elBub = q('.snk-bub'), elPlate = q('.snk-plate'), elTray = q('.snk-tray'), elOk = q('.snk-ok'), elCount = q('.snk-count'), elRug = q('.snk-rug'), fx = q('.snk-fx');
      const stars = [...wrap.querySelectorAll('.snk-prog svg')];
      const cast = shuffle([ctx.hero, ...shuffle(ctx.friends || []).slice(0, 5)].filter(Boolean));

      /* ----- questions ----- */
      const seq = (() => { let out = []; while (out.length < nQ) { const s = shuffle(Array.from({ length: maxN }, (_, i) => i + 1)); if (out.length && s[0] === out[out.length - 1]) s.reverse(); out = out.concat(s); } if (L === 1) out[0] = Math.min(out[0], 2); return out; })();
      const types = L <= 5 ? null : L === 6 ? ['count', 'two', 'two', 'two', 'two', 'two'] : L === 7 ? Array(nQ).fill('two') : L === 8 ? Array(nQ).fill('more') : L === 9 ? ['more', 'add', 'add', 'add', 'add', 'add', 'add'] : ['add', 'two', 'add', 'more', 'add', 'two', 'add'];
      function makeQ(i) {
        const ks = shuffle(Object.keys(KINDS)), type = types ? types[i] : 'count', Q = { type, need: {}, stock: [] };
        if (type === 'count') { Q.parts = [{ k: ks[0], n: L === 6 ? irnd(3, 5) : seq[i] }]; }
        else if (type === 'two') { const a = seq[i], b = seq[(i + 2) % seq.length]; Q.parts = [{ k: ks[0], n: a }, { k: ks[1], n: b }]; }
        else {
          let a, b;
          if (type === 'more') { a = irnd(1, L === 8 ? 6 : 9); b = 1; }
          else { const top = L === 9 ? 7 : 10; a = irnd(1, 5); b = irnd(1, Math.min(5, top - a)); if (L === 10 && a + b < 6) a = Math.min(5, a + 2); }
          Q.groups = [a, b]; Q.parts = [{ k: ks[0], n: a + b }];
        }
        for (const p of Q.parts) { Q.need[p.k] = p.n; const spare = Q.parts.length > 1 ? 2 : (p.n >= 9 ? 2 : 3); for (let j = 0; j < p.n + spare; j++) Q.stock.push(p.k); }
        if (Q.parts.length === 1 && L >= 4) { const other = ks[1], n = Math.min(L >= 8 ? 3 : 2, 14 - Q.stock.length); for (let j = 0; j < n; j++) Q.stock.push(other); }
        Q.stock = shuffle(Q.stock);
        return Q;
      }
      const dots = n => `<span class="snk-dots">${[0, 5].filter(s => s < n).map(s => `<span class="snk-dotrow">${'<i></i>'.repeat(Math.min(5, n - s))}</span>`).join('')}</span>`;
      function bubbleHTML(Q) {
        if (Q.type === 'count') { const p = Q.parts[0]; return `<div class="snk-row"><b class="snk-num">${p.n}</b>${ic(p.k)}</div>${dots(p.n)}`; }
        if (Q.type === 'two') return Q.parts.map(p => `<div class="snk-row sm"><b class="snk-num">${p.n}</b>${ic(p.k)}${dots(p.n)}</div>`).join('');
        const k = Q.parts[0].k, grp = n => `<span class="snk-grp"><span>${ic(k).repeat(n)}</span>${L < 10 ? `<b>${n}</b>` : ''}</span>`;
        return `<div class="snk-row">${grp(Q.groups[0])}<b class="snk-plus">+</b>${grp(Q.groups[1])}</div>`;
      }
      function sayQ(Q) {
        if (typeof speak !== 'function') return;
        const nm = p => `${p.n} ${p.n === 1 ? KINDS[p.k].one : KINDS[p.k].many}`;
        speak(Q.groups ? `${Q.groups[0]} and ${Q.groups[1]} more` : Q.parts.map(nm).join(' and '));
      }

      /* ----- layout ----- */
      let W = 0, H = 0, G = null, items = [], plate = [], qi = 0, Q = null, mistakes = 0, wrongHere = 0, busy = true, drag = null, helpCount = false;
      function layout() {
        const r = wrap.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(200, r.height);
        const top = 54, pad = 8, land = W > H * 1.2, g = { land }, big = Math.min(W, H) >= 560;      // big: a tablet, where everything may grow
        const n = Q ? Q.stock.length : 8;
        let A, B, C;
        if (land) {
          const ah = H - top - pad;
          A = { x: pad, y: top, w: W * .31, h: ah }; B = { x: A.x + A.w + 6, y: top, w: W * .26, h: ah }; C = { x: B.x + B.w + 10, y: top + 2, w: W - (B.x + B.w + 10) - pad - 2, h: ah - 8 };
          const tw = Math.min(A.w * (big ? .7 : .45), ah * .5 / 1.11, big ? 270 : 210), th = tw * 1.11, bw = Math.min(A.w, big ? 460 : 380), bh = Math.min(ah - th * .84, bw * (big ? .92 : .78)), y0 = top + Math.max(0, (ah - bh - th * .84) / 2);
          g.bub = { x: A.x + (A.w - bw) / 2, y: y0 + 2, w: bw, h: bh - 4, tail: 'tb' }; g.toy = { x: g.bub.x + 4, y: y0 + bh - th * .16, w: tw };
          const ok = clamp(ah * .26, 60, big ? 128 : 96), pw = Math.min(B.w - 8, big ? 460 : 380), ph = Math.min(ah - ok - 34, pw * (big ? .95 : .78)), by = top + (ah - ph - ok - 22) / 2;
          g.plate = { x: B.x + (B.w - pw) / 2, y: by + 6, w: pw, h: ph }; g.ok = { x: B.x + (B.w - ok) / 2, y: by + ph + 22, s: ok };
          g.rugTop = top + 26;
        } else {
          const av = H - top - pad, ah = clamp(av * .27, 118, 250);
          A = { x: pad, y: top + 4, w: W - pad * 2, h: ah };
          const tw = Math.min(A.w * .36, ah / 1.11), th = tw * 1.11, bw = Math.min(A.w - tw - 6, 420);
          const ax = A.x + Math.max(0, (A.w - tw - 6 - bw) / 2);
          g.toy = { x: ax, y: A.y + ah - th, w: tw }; g.bub = { x: ax + tw + 6, y: A.y + 2, w: bw, h: ah - 12, tail: 'tl' };
          const bh = clamp(av * .21, 96, 190), ok = clamp(bh * .72, 60, 96), pw = Math.min(A.w - ok - 22, 520), bx = pad + (A.w - pw - ok - 16) / 2;
          B = { y: A.y + ah + 12, h: bh };
          g.plate = { x: bx + 2, y: B.y, w: pw, h: bh - 8 }; g.ok = { x: bx + pw + 16, y: B.y + (bh - 8 - ok) / 2, s: ok };
          C = { x: pad + 2, y: B.y + bh + 14, w: W - pad * 2 - 4, h: H - (B.y + bh + 14) - pad - 8 };
          g.rugTop = g.toy.y + th * .66;
        }
        /* snack tray: the biggest cell (>= 56 where it fits) that holds all the snacks */
        let cell = clamp(Math.floor(Math.sqrt(C.w * C.h / (n * 1.25))), 44, big ? 140 : 104), cols, rows;
        for (;;) { cols = Math.max(1, Math.floor((C.w - 12) / cell)); rows = Math.ceil(n / cols); if (rows * cell <= C.h - 12 || cell <= 40) break; cell -= 2; }
        cols = Math.min(cols, Math.ceil(n / rows));
        const tw2 = cols * cell + 14, th2 = rows * cell + 14;
        g.tray = { x: C.x + (C.w - tw2) / 2, y: C.y + (C.h - th2) / 2, w: tw2, h: th2 }; g.cell = cell; g.cols = cols;
        G = g;
        const put = (e, o) => { e.style.left = o.x + 'px'; e.style.top = o.y + 'px'; if (o.w != null) e.style.width = o.w + 'px'; if (o.h != null) e.style.height = o.h + 'px'; };
        put(elToy, g.toy); put(elBub, g.bub); put(elPlate, g.plate); put(elTray, g.tray);
        elBub.classList.toggle('tl', g.bub.tail === 'tl'); elBub.classList.toggle('tb', g.bub.tail === 'tb');
        fitBubble();
        elOk.style.cssText = `left:${g.ok.x}px;top:${g.ok.y}px;width:${g.ok.s}px;height:${g.ok.s}px`;
        elRug.style.top = g.rugTop + 'px';
        for (const it of items) { it.el.style.width = it.el.style.height = cell + 'px'; }
        placeAll(true);
      }
      function fitBubble() {
        const inner = q('.snk-bubin'); let fs = clamp(Math.min(G.bub.h / 6.400, G.bub.w / 9), 10, 36);
        elBub.style.fontSize = fs + 'px';
        while (fs > 8 && (inner.scrollWidth > G.bub.w - 14 || inner.offsetHeight > G.bub.h - 12)) { fs -= 1; elBub.style.fontSize = fs + 'px'; }
      }
      function slotPos(it) {
        if (it.on) {
          const i = plate.indexOf(it), n = plate.length, p = G.plate, rows = Math.max(2, Math.ceil(n / 5));
          const ps = Math.min((p.w * .84) / 5, (p.h * .8) / rows, G.cell), row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5), usedRows = Math.ceil(n / 5);
          return { x: p.x + p.w / 2 + ((i % 5) - (inRow - 1) / 2) * ps, y: p.y + p.h / 2 + (row - (usedRows - 1) / 2) * ps, s: ps / G.cell };
        }
        return { x: G.tray.x + 7 + (it.slot % G.cols + .5) * G.cell, y: G.tray.y + 7 + (Math.floor(it.slot / G.cols) + .5) * G.cell, s: 1 };
      }
      function place(it, snap) {
        const p = slotPos(it); it.x = p.x; it.y = p.y;
        if (snap) { it.el.style.transition = 'none'; }
        it.el.style.transform = `translate(${p.x - G.cell / 2}px,${p.y - G.cell / 2}px) scale(${p.s})`;
        if (snap) { void it.el.offsetWidth; it.el.style.transition = ''; }
      }
      function placeAll(snap) { for (const it of items) if (!it.gone && it !== (drag && drag.it)) place(it, snap); }

      /* ----- effects ----- */
      function burst(x, y, n, cols, size = 9, dist = 48) {
        for (let i = 0; i < n; i++) {
          const p = document.createElement('i'), a = rnd(0, 6.283), d = rnd(dist * .35, dist), s = rnd(size * .5, size);
          p.className = 'snk-p'; p.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${pick(cols)}`; fx.appendChild(p);
          if (!p.animate) { later(() => p.remove(), 500); continue; }
          p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 16}px) scale(.2) rotate(${rnd(-200, 200)}deg)`, opacity: 0 }], { duration: rnd(420, 720), easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
        }
      }
      const SCALE = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880, 988];
      function showCount(force) {
        const on = !!(L <= 3 || helpCount || force) && plate.length > 0;
        elCount.textContent = plate.length; elCount.classList.toggle('on', on);
        if (on) { elCount.classList.remove('tick'); void elCount.offsetWidth; elCount.classList.add('tick'); }
      }
      function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

      /* ----- moving snacks ----- */
      function setOn(it, on, quiet) {
        if (it.on === on) { place(it); return; }
        it.on = on;
        if (on) plate.push(it); else plate.splice(plate.indexOf(it), 1);
        placeAll();
        if (!quiet) { if (on) { S.tone(SCALE[Math.min(plate.length - 1, SCALE.length - 1)], .16, 'triangle', .16); later(() => burst(it.x, it.y, 4, ['#fff', '#ffe9a8'], 6, 26), 220); } else S.drop(); }
        showCount();
        elOk.classList.toggle('nudge', isRight());
      }
      const isRight = () => { const c = {}; for (const it of plate) c[it.k] = (c[it.k] || 0) + 1; return Object.keys({ ...c, ...Q.need }).every(k => (c[k] || 0) === (Q.need[k] || 0)); };
      function down(e, it) {
        if (busy || drag || it.gone) return;
        S.unlock(); e.preventDefault();
        const r = wrap.getBoundingClientRect();
        drag = { it, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: it.x - (e.clientX - r.left), oy: it.y - (e.clientY - r.top), moved: false };
        try { it.el.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
        S.tap();
      }
      function move(e) {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 9) return;
        const r = wrap.getBoundingClientRect(), it = drag.it;
        if (!drag.moved) { drag.moved = true; it.el.classList.add('drag'); }
        it.x = clamp(e.clientX - r.left + drag.ox, 20, W - 20); it.y = clamp(e.clientY - r.top + drag.oy, 40, H - 20);
        it.el.style.transform = `translate(${it.x - G.cell / 2}px,${it.y - G.cell / 2}px) scale(1)`;
      }
      function up(e, cancel) {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag, it = d.it; drag = null;
        it.el.classList.remove('drag');
        try { it.el.releasePointerCapture(e.pointerId); } catch (err) { /* fine */ }
        if (busy || it.gone) return;
        if (cancel) { place(it); return; }
        if (!d.moved) { setOn(it, !it.on); return; }
        const p = G.plate, t = G.toy, m = 26;
        const onPlate = (it.x > p.x - m && it.x < p.x + p.w + m && it.y > p.y - m && it.y < p.y + p.h + m) || (it.x > t.x && it.x < t.x + t.w && it.y > t.y && it.y < t.y + t.w * 1.11);
        setOn(it, onPlate);
      }

      /* ----- round flow ----- */
      function ask() {
        Q = makeQ(qi); wrongHere = 0; helpCount = false; plate = [];
        for (const it of items) it.el.remove();
        items = Q.stock.map((k, i) => {
          const el = document.createElement('div'); el.className = 'snk-it new'; el.innerHTML = ic(k); el.firstChild.style.animationDelay = (i * 28) + 'ms';
          const it = { k, slot: i, on: false, el, x: 0, y: 0, gone: false };
          el.addEventListener('pointerdown', e => down(e, it)); el.addEventListener('pointermove', move);
          el.addEventListener('pointerup', e => up(e, false)); el.addEventListener('pointercancel', e => up(e, true));
          el.addEventListener('lostpointercapture', e => { if (drag && drag.it === it && drag.id === e.pointerId) up(e, true); });
          wrap.insertBefore(el, fx); return it;
        });
        elToy.firstChild.innerHTML = toySVG(cast[qi % cast.length], { shadow: true }); restart(elToy, 'in');
        q('.snk-bubin').outerHTML = `<div class="snk-bubin">${bubbleHTML(Q)}</div>`;
        stars.forEach((s, i) => s.classList.toggle('now', i === qi));
        elOk.classList.remove('nudge'); showCount();
        layout(); S.pop(); sayQ(Q);
        later(() => { busy = false; }, 250);
        later(() => elToy.classList.remove('in'), 520);
      }
      function check() {
        if (busy || over || drag) return;
        S.unlock();
        if (isRight()) return munch();
        mistakes++; wrongHere++; S.nope();
        restart(elPlate, 'wob'); restart(elBub, 'pulse'); restart(elToy.firstChild, 't-wob');
        if (wrongHere >= 2) { helpCount = true; showCount(); }
        if (wrongHere >= 3) assist();
      }
      /* after three tries the toy helps: the plate is put right, one snack at a time, counting out loud */
      function assist() {
        busy = true;
        const have = {}; for (const it of plate) have[it.k] = (have[it.k] || 0) + 1;
        const moves = [];
        for (const it of [...plate].reverse()) if ((have[it.k] || 0) > (Q.need[it.k] || 0)) { have[it.k]--; moves.push([it, false]); }
        for (const k of Object.keys(Q.need)) for (const it of items) if (!it.on && it.k === k && (have[k] || 0) < Q.need[k]) { have[k] = (have[k] || 0) + 1; moves.push([it, true]); }
        moves.forEach((m, i) => later(() => setOn(m[0], m[1]), 350 + i * 330));
        later(() => { busy = false; restart(elBub, 'pulse'); }, 400 + moves.length * 330);
      }
      function munch() {
        busy = true; elOk.classList.remove('nudge'); restart(elPlate, 'yes'); S.star();
        const eat = [...plate], mx = G.toy.x + G.toy.w / 2, my = G.toy.y + G.toy.w * 1.11 * .62;
        showCount(true);
        elToy.classList.add('munch');
        eat.forEach((it, i) => later(() => {
          it.gone = true; it.el.classList.add('eat');
          it.el.style.transform = `translate(${mx - G.cell / 2}px,${my - G.cell / 2}px) scale(.25)`;
          later(() => { S.tone(300 + (i % 2) * 90, .07, 'square', .07, 0, 160); burst(mx, my, 5, KINDS[it.k].crumb, 7, 34); }, 260);
        }, 250 + i * 150));
        const t = 250 + eat.length * 150 + 380;
        later(() => {
          elToy.classList.remove('munch'); restart(elToy.firstChild, 't-jump'); S.giggle();
          stars[qi].classList.remove('now'); stars[qi].classList.add('on');
          burst(G.toy.x + G.toy.w / 2, G.toy.y + G.toy.w * .3, 14, ['#ffd43b', '#fff', '#f783ac', '#38d9a9'], 10, 70);
          elCount.classList.remove('on');
        }, t);
        later(() => {
          qi++;
          if (qi >= nQ) { if (!over) { over = true; ctx.done({ win: true, score: Math.max(0, nQ * 10 - mistakes * 2), stars: mistakes <= 1 ? 3 : 2 }); } return; }
          ask();
        }, t + 850);
      }
      elOk.addEventListener('click', check);
      ask();
      return {
        stop() { dead = true; drag = null; for (const id of timers) clearTimeout(id); timers.clear(); },
        resize() { if (!dead) layout(); },
        key(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); check(); } }
      };
    }
  });
})();
