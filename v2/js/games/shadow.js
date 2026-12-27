/* Whose Shadow?: a torch casts a toy's shadow on the wall; pick the toy it belongs to. Higher levels add "which one is different?". */
(() => {
  const LISTS = {
    hat: ['none', 'bobble', 'bow', 'party', 'antenna', 'flower', 'prop', 'crown', 'tophat'],
    feet: ['legs', 'wheels', 'springs', 'none', 'rocket'],
    extra: ['none', 'key', 'balloon', 'cape', 'wings'],
    shape: ['ball', 'block', 'bean', 'drop', 'star', 'cloud'],
    color: ['coral', 'tang', 'sun', 'lime', 'mint', 'teal', 'sky', 'grape', 'gum'],            // in rainbow order
    pattern: ['plain', 'spots', 'stripes', 'tummy', 'patch'],
    eyes: ['dots', 'big', 'sleepy', 'button', 'one', 'glasses'],
    mouth: ['smile', 'open', 'oh', 'tooth', 'cat']
  };
  const sig = t => [t.shape, t.hat, t.feet, t.extra].join('|');          // everything that changes the outline
  const TORCH = `<svg viewBox="0 0 84 44"><rect x="3" y="13" width="50" height="18" rx="8" fill="#ff6b6b" stroke="${INK}" stroke-width="3"/><path d="M14 13v18M22 13v18M30 13v18" stroke="${INK}" stroke-width="2" opacity=".35"/><rect x="34" y="8" width="10" height="7" rx="3" fill="#ffd43b" stroke="${INK}" stroke-width="2.500"/><path d="M50 11L72 3v38L50 33z" fill="#ced4da" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="73" cy="22" rx="6" ry="19" fill="#fff3bf" stroke="${INK}" stroke-width="3"/><path d="M8 18h20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/></svg>`;
  /* the sign for "which one is different?": a row of the same thing with one odd one under a big magnifying glass */
  const EMBLEM = `<svg viewBox="0 0 120 100"><g stroke="${INK}" stroke-width="3"><circle cx="13" cy="56" r="10.500" fill="#4dabf7"/><circle cx="38" cy="56" r="10.500" fill="#4dabf7"/><circle cx="108" cy="44" r="10.500" fill="#4dabf7"/><path d="M70 37l5.300 11.200 12.200 1.400-9 8.400 2.400 12-10.900-6-10.900 6 2.400-12-9-8.400 12.200-1.400z" fill="#ffd43b" stroke-linejoin="round"/></g><g class="shw-glass"><circle cx="70" cy="55" r="25" fill="rgba(255,255,255,.4)" stroke="${INK}" stroke-width="6"/><path d="M56 44a17 17 0 0 1 13-7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M88 73l16 18" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M90 75l13 15" stroke="#ff922b" stroke-width="5" stroke-linecap="round"/></g></svg>`;
  const CSS = `
  .shw{position:absolute;inset:0;overflow:hidden;touch-action:none;font-family:var(--display);
    background:radial-gradient(ellipse at 50% 40%,rgba(0,0,0,0) 30%,rgba(8,6,28,.55) 100%),repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 34px,rgba(0,0,0,0) 34px 68px),linear-gradient(#2e2676,#1c1750)}
  .shw::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .45s;background:radial-gradient(ellipse at 50% 40%,rgba(0,0,0,0) 30%,rgba(4,30,36,.5) 100%),repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 26px,rgba(0,0,0,0) 26px 52px),linear-gradient(#17817c,#0d4a5c)}
  .shw.odd::before{opacity:1}
  .shw-torch,.shw-beam{transition:opacity .3s}
  .shw.odd .shw-torch,.shw.odd .shw-beam{opacity:0}
  .shw.odd .shw-spot{background:radial-gradient(circle,#fff 0,#d8fff3 50%,rgba(170,245,222,.55) 62%,rgba(170,245,222,0) 71%)}
  .shw-glass{transform-box:fill-box;transform-origin:35% 35%;animation:shw-look 1.600s ease-in-out infinite}
  @keyframes shw-look{0%,100%{transform:translate(-3px,1px) rotate(-5deg)}50%{transform:translate(3px,-1px) rotate(5deg)}}
  .shw-paper{position:absolute;inset:0;opacity:.5;pointer-events:none;background-image:radial-gradient(circle,#b9aef5 0 1.500px,transparent 2px),radial-gradient(circle,#ffe9a8 0 2px,transparent 2.600px);background-size:68px 74px,68px 74px;background-position:17px 20px,51px 57px}
  .shw-beam{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .shw-spot{position:absolute;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff6d2 0,#ffe9a8 50%,rgba(255,225,150,.55) 62%,rgba(255,225,150,0) 71%);animation:shw-flick 3.200s ease-in-out infinite}
  @keyframes shw-flick{0%,100%{filter:brightness(1)}46%{filter:brightness(1.05)}50%{filter:brightness(.95)}54%{filter:brightness(1.04)}}
  .shw-spot>div{position:absolute;left:50%;top:50%}
  .shw-shadow{transform:translate(-50%,-50%);transform-origin:50% 100%}
  .shw-shadow .toy{filter:brightness(0) blur(1.200px);opacity:.82;transform:skewX(-5deg) scale(1.04);transform-origin:50% 100%;transition:filter .5s,opacity .5s,transform .5s}
  .shw-shadow .toy *{animation:none!important}
  .shw-shadow.lit .toy{filter:none;opacity:1;transform:none}
  .shw-shadow.in{animation:shw-in .5s cubic-bezier(.3,1.3,.5,1)}
  .shw-shadow.hop{animation:shw-hop .7s .35s}
  @keyframes shw-in{from{transform:translate(-50%,-50%) scale(.2);opacity:0}}
  @keyframes shw-hop{0%,100%{transform:translate(-50%,-50%)}15%{transform:translate(-50%,-50%) scale(1.12,.86)}50%{transform:translate(-50%,-78%) scale(.94,1.08)}85%{transform:translate(-50%,-50%) scale(1.08,.92)}}
  .shw-emb{transform:translate(-50%,-50%)}
  .shw-emb svg{width:100%;height:100%;display:block;animation:shw-in2 .45s cubic-bezier(.3,1.5,.5,1)}
  @keyframes shw-in2{from{transform:scale(.2) rotate(-30deg);opacity:0}}
  .shw-torch{position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;filter:drop-shadow(0 5px 0 rgba(8,6,28,.4))}
  .shw-torch svg{display:block;width:100%}
  .shw-mote{position:absolute;width:5px;height:5px;border-radius:50%;background:#fff;opacity:0;pointer-events:none;animation:shw-mote 5s linear infinite}
  @keyframes shw-mote{0%{transform:translate(0,0);opacity:0}20%{opacity:.7}80%{opacity:.5}100%{transform:translate(24px,-46px);opacity:0}}
  .shw-shelf{position:absolute;border-radius:26px;background:linear-gradient(#5347bd,#3a3090);box-shadow:inset 0 5px 0 rgba(255,255,255,.14),inset 0 -8px 0 rgba(15,12,46,.3),0 8px 0 rgba(8,6,28,.35)}
  .shw-opt{position:absolute;border-radius:22px;background:radial-gradient(ellipse at 50% 40%,rgba(255,255,255,.2),rgba(255,255,255,.05) 70%);box-shadow:inset 0 0 0 3px rgba(255,255,255,.16),0 5px 0 rgba(15,12,46,.3);display:grid;place-items:center;cursor:pointer;touch-action:none;transition:transform .1s,opacity .3s,background .2s;animation:shw-opt .4s backwards cubic-bezier(.3,1.5,.5,1)}
  @keyframes shw-opt{from{transform:translateY(40%) scale(.5);opacity:0}}
  .shw-opt:active{transform:scale(.94)}
  .shw-opt>div{pointer-events:none;transform-origin:50% 90%}
  .shw-opt.no{opacity:.4;pointer-events:none;box-shadow:inset 0 0 0 3px rgba(255,255,255,.1)}
  .shw-opt.no>div{animation:twob .6s}
  .shw-opt.yes{background:radial-gradient(ellipse at 50% 40%,rgba(255,255,255,.5),rgba(56,217,169,.5) 75%);box-shadow:inset 0 0 0 5px #38d9a9,0 0 24px 4px rgba(56,217,169,.7),0 5px 0 rgba(15,12,46,.3)}
  .shw-opt.yes>div{animation:tjump .7s}
  .shw-opt.fade{opacity:.35}
  .shw-opt.still .toy .eyes{animation:none}
  .shw-prog{position:absolute;top:10px;left:0;right:0;display:flex;justify-content:center;gap:5px;pointer-events:none;z-index:6}
  .shw-prog svg{width:26px;height:26px;fill:rgba(27,23,64,.7);stroke:rgba(255,255,255,.35);stroke-width:1.500;stroke-linejoin:round}
  .shw-prog svg.on{fill:#ffd43b;stroke:#c99700;animation:shw-star .4s}
  .shw-prog svg.now{stroke:#fff;stroke-width:2.200}
  @keyframes shw-star{50%{transform:scale(1.5)}}
  .shw-fx{position:absolute;inset:0;pointer-events:none;z-index:10}
  .shw-p{position:absolute;pointer-events:none}
  `;
  registerGame({
    id: 'shadow', name: 'Whose Shadow?', color: '#9775fa', maxLevel: 10, hint: 'Whose shadow is it?',
    icon: `<svg viewBox="0 0 48 48"><circle cx="27" cy="21" r="17" fill="#fff8ea" stroke="${INK}" stroke-width="3"/><path d="M27 12a8 8 0 0 1 8 8v9a8 8 0 0 1-16 0v-9a8 8 0 0 1 8-8z" fill="${INK}"/><path d="M22 12l5-7 5 7z" fill="${INK}"/><path d="M4 44l9-11 6 5z" fill="#ffe9a8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`,
    start(ctx) {
      const L = clamp(ctx.level | 0 || 1, 1, 10);
      const nQ = 5 + Math.floor(L / 3);                                   // 5,5,6,6,6,7,7,7,8,8 questions
      const tier = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4][L - 1];                 // how alike the wrong toys are
      const nOpt = [2, 3, 3, 3, 3, 4, 4, 4, 4, 4][L - 1];
      const nOdd = L < 6 ? 0 : L === 6 ? 2 : L <= 8 ? 3 : 4, oddN = L >= 9 ? 6 : L >= 7 ? 5 : 4;
      const types = Array.from({ length: nQ }, (_, i) => (i % 2 === 1 && (i + 1) / 2 <= nOdd) ? 'odd' : 'shadow');
      const timers = new Set(); let dead = false, over = false;
      const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); };
      const clean = t => { const o = { ...t }; if (o.extra === 'sparkle') o.extra = 'none'; return o; };
      const pool = shuffle([ctx.hero, ...(ctx.friends || []), ...FRIENDS].filter(Boolean).map(clean)).filter((t, i, a) => a.findIndex(o => o.name === t.name) === i);

      function shadowQ(i) {
        const base = pool[i % pool.length], opts = [base], sigs = new Set([sig(base)]);
        for (let guard = 0; opts.length < nOpt && guard < 400; guard++) {
          let d;
          if (tier === 0) { d = clean(pick(FRIENDS)); if (d.shape === base.shape || d.hat === base.hat) continue; }                      // a different body and a different hat
          else if (tier === 1) { d = { ...clean(pick(FRIENDS)), hat: base.hat, feet: base.feet, extra: base.extra }; if (d.shape === base.shape) continue; }   // only the body differs
          else if (tier === 2) { d = { ...clean(pick(FRIENDS)), shape: base.shape, extra: base.extra, hat: pick(LISTS.hat), feet: pick(LISTS.feet) }; if (d.hat === base.hat || d.feet === base.feet) continue; }
          else if (tier === 3) d = { ...base, hat: pick(LISTS.hat) };                                                                    // the same toy in a different hat
          else { const k = ['feet', 'hat', 'extra'][(opts.length + i) % 3]; d = { ...base, [k]: pick(LISTS[k]) }; }                      // one small thing: feet, hat or extra
          if (sigs.has(sig(d))) continue;
          sigs.add(sig(d)); opts.push(d);
        }
        const order = shuffle(opts);
        return { type: 'shadow', base, opts: order, answer: order.indexOf(base) };
      }
      function oddQ(i) {
        const base = pool[i % pool.length];
        const keys = L === 6 ? ['color', 'shape'] : L <= 8 ? ['hat', 'eyes', 'pattern', 'feet'] : ['mouth', 'eyes', 'pattern', 'feet', 'extra'];
        const k = keys[(i + irnd(0, 9)) % keys.length];
        let vals = LISTS[k].filter(v => v !== base[k]);
        if (k === 'color') { const at = LISTS.color.indexOf(base.color); if (at >= 0) vals = LISTS.color.filter((v, j) => { const d = Math.abs(j - at); return Math.min(d, 9 - d) >= 2; }); }
        const odd = { ...base, [k]: pick(vals) }, answer = irnd(0, oddN - 1);
        return { type: 'odd', base, opts: Array.from({ length: oddN }, (_, j) => j === answer ? odd : base), answer };
      }

      const wrap = document.createElement('div'); wrap.className = 'shw';
      wrap.innerHTML = `<style>${CSS}</style><div class="shw-paper"></div>
        <svg class="shw-beam"><defs><linearGradient id="shw-bg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9a8" stop-opacity=".1"/></linearGradient></defs><polygon fill="url(#shw-bg)"/></svg>
        <div class="shw-spot"><div class="shw-shadow"></div><div class="shw-emb"></div>${Array.from({ length: 7 }, (_, i) => `<i class="shw-mote" style="left:${12 + i * 12}%;top:${30 + (i * 37) % 50}%;animation-delay:-${(i * .73).toFixed(2)}s"></i>`).join('')}</div>
        <div class="shw-torch">${TORCH}</div><div class="shw-shelf"></div><div class="shw-opts"></div>
        <div class="shw-prog">${Array.from({ length: nQ }, () => `<svg viewBox="0 0 24 24"><path d="${STAR_PATH}"/></svg>`).join('')}</div><div class="shw-fx"></div>`;
      ctx.root.appendChild(wrap);
      const q = s => wrap.querySelector(s);
      const elSpot = q('.shw-spot'), elShadow = q('.shw-shadow'), elEmb = q('.shw-emb'), elTorch = q('.shw-torch'), elShelf = q('.shw-shelf'), elOpts = q('.shw-opts'), beam = q('.shw-beam polygon'), fx = q('.shw-fx');
      const stars = [...wrap.querySelectorAll('.shw-prog svg')];
      let W = 0, H = 0, qi = 0, Q = null, optEls = [], mistakes = 0, busy = true, spot = { x: 0, y: 0, r: 60 }, hintOn = false, hintTok = 0, lastType = '';

      function layout() {
        const rc = wrap.getBoundingClientRect(); W = Math.max(200, rc.width); H = Math.max(200, rc.height);
        const top = 56, land = W > H * 1.2, odd = Q && Q.type === 'odd';
        let A, O;
        if (land) { const sw = W * (odd ? .3 : .42); A = { x: 0, y: top, w: sw, h: H - top }; O = { x: sw + 4, y: top + 4, w: W - sw - 14, h: H - top - 16 }; }
        else { const sh = (H - top) * (odd ? .3 : .46); A = { x: 0, y: top, w: W, h: sh }; O = { x: 10, y: top + sh + 4, w: W - 20, h: H - top - sh - 18 }; }
        const r = Math.min(A.w * (odd ? .34 : .36), A.h * .44, 200), cx = A.x + A.w * (odd ? .5 : .57), cy = A.y + A.h * .5; spot = { x: cx, y: cy, r };
        const D = r * 2.800; elSpot.style.cssText = `left:${cx - D / 2}px;top:${cy - D / 2}px;width:${D}px;height:${D}px`;
        elShadow.style.width = (r * 1.220) + 'px'; elEmb.style.width = (r * 2.400) + 'px'; elEmb.style.height = (r * 2) + 'px';
        const tl = clamp(r * .7, 46, 110), tx = A.x + Math.max(tl * .5, A.w * .09), ty = A.y + A.h - tl * .2, ang = Math.atan2(cy - ty, cx - tx), dx = Math.cos(ang), dy = Math.sin(ang);
        elTorch.style.cssText = `width:${tl}px;transform:translate(${tx}px,${ty}px) rotate(${ang}rad) translate(${-tl * .5}px,${-tl * .26}px)`;
        const hx = tx + dx * tl * .4, hy = ty + dy * tl * .4, nx = -dy, ny = dx, hw = tl * .2;
        beam.setAttribute('points', `${hx + nx * hw},${hy + ny * hw} ${cx + nx * r},${cy + ny * r} ${cx - nx * r},${cy - ny * r} ${hx - nx * hw},${hy - ny * hw}`);
        elShelf.style.cssText = `left:${O.x}px;top:${O.y}px;width:${O.w}px;height:${O.h}px`;
        const n = optEls.length; if (!n) return;
        let best = { tw: 0 };
        for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols), cw = (O.w - 12) / cols, ch = (O.h - 12) / rows, tw = Math.min(cw * .9, ch * .86 / 1.11); if (tw > best.tw) best = { tw, cols, rows, cw, ch }; }
        const tileW = Math.min(best.cw - 8, best.tw * 1.400), tileH = Math.min(best.ch - 8, best.tw * 1.11 * 1.220);
        optEls.forEach((el, i) => {
          const row = Math.floor(i / best.cols), inRow = Math.min(best.cols, n - row * best.cols), col = i % best.cols;
          const x = O.x + O.w / 2 + (col - (inRow - 1) / 2) * best.cw, y = O.y + 6 + (row + .5) * best.ch;
          el.style.left = (x - tileW / 2) + 'px'; el.style.top = (y - tileH / 2) + 'px'; el.style.width = tileW + 'px'; el.style.height = tileH + 'px';
          el.firstChild.style.width = Math.min(best.tw, 230) + 'px';
        });
      }
      function burst(x, y, n, cols, size = 11, dist = 60) {
        for (let i = 0; i < n; i++) {
          const p = document.createElement('i'), a = rnd(0, 6.283), d = rnd(dist * .35, dist), s = rnd(size * .5, size);
          p.className = 'shw-p'; p.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${pick(cols)};${i % 2 ? 'clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)' : 'border-radius:50%'}`; fx.appendChild(p);
          if (!p.animate) { later(() => p.remove(), 500); continue; }
          p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2) rotate(${rnd(-200, 200)}deg)`, opacity: 0 }], { duration: rnd(450, 800), easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
        }
      }
      function ask() {
        Q = types[qi] === 'odd' ? oddQ(qi) : shadowQ(qi);
        elOpts.innerHTML = Q.opts.map((t, i) => `<div class="shw-opt${Q.type === 'odd' ? ' still' : ''}" data-i="${i}" style="animation-delay:${i * 70}ms"><div>${toySVG(t, { shadow: true })}</div></div>`).join('');
        optEls = [...elOpts.children];
        optEls.forEach((el, i) => el.addEventListener('pointerdown', e => { e.preventDefault(); choose(i); }));
        if (Q.type === 'shadow') { elEmb.innerHTML = ''; elShadow.className = 'shw-shadow in'; elShadow.innerHTML = toySVG(Q.base); }
        else { elShadow.innerHTML = ''; elShadow.className = 'shw-shadow'; elEmb.innerHTML = EMBLEM; }
        stars.forEach((s, i) => s.classList.toggle('now', i === qi));
        layout(); S.whoosh();
        wrap.classList.toggle('odd', Q.type === 'odd');                  // a different backdrop and a big magnifying glass: the game has changed
        if (Q.type !== lastType && (lastType || Q.type === 'odd')) {     // every time the kind of question changes, say so
          const tok = ++hintTok; ctx.hud.hint(Q.type === 'odd' ? 'Find the odd one!' : 'Whose shadow?'); hintOn = true; S.bell();
          later(() => { if (hintOn && tok === hintTok) { hintOn = false; ctx.hud.hint(''); } }, 2800);
        }
        lastType = Q.type;
        if (typeof speak === 'function') speak(Q.type === 'odd' ? 'Which one is different?' : 'Whose shadow is it?');
        later(() => { busy = false; }, 280);
      }
      function choose(i) {
        if (busy || over || !optEls[i] || optEls[i].classList.contains('no')) return;
        S.unlock(); if (hintOn) { hintOn = false; ctx.hud.hint(''); }
        const el = optEls[i], r = el.getBoundingClientRect(), w = wrap.getBoundingClientRect(), x = r.left - w.left + r.width / 2, y = r.top - w.top + r.height / 2;
        if (i !== Q.answer) { mistakes++; S.nope(); el.classList.add('no'); return; }
        busy = true; el.classList.add('yes'); S.star(); S.giggle();
        optEls.forEach((o, j) => { if (j !== i) o.classList.add('fade'); });
        burst(x, y, 12, ['#ffd43b', '#38d9a9', '#fff', '#f783ac']);
        if (Q.type === 'shadow') { elShadow.classList.remove('in'); elShadow.classList.add('lit', 'hop'); later(() => burst(spot.x, spot.y, 16, PALETTE, 12, spot.r), 420); }
        else burst(spot.x, spot.y, 10, PALETTE, 12, spot.r);
        stars[qi].classList.remove('now'); stars[qi].classList.add('on');
        later(() => {
          qi++;
          if (qi >= nQ) { if (!over) { over = true; ctx.done({ win: true, score: Math.max(0, nQ * 10 - mistakes * 3), stars: mistakes <= 1 ? 3 : 2 }); } return; }
          ask();
        }, Q.type === 'shadow' ? 1500 : 1100);
      }
      ask();
      return {
        stop() { dead = true; for (const id of timers) clearTimeout(id); timers.clear(); },
        resize() { if (!dead) layout(); },
        key(e) { const n = +e.key; if (n >= 1 && n <= optEls.length) choose(n - 1); }
      };
    }
  });
})();
