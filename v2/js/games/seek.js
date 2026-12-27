/* Hide and Seek: toys hide behind things on the bedroom shelves and peek out now and then. Tap where they are hiding. */
(() => {
  const SHEEN = '<ellipse cx="30" cy="33" rx="13" ry="4.500" fill="#fff" opacity=".28" transform="rotate(-10 30 33)"/>';
  const OBJ = [
    `<rect x="10" y="22" width="80" height="58" rx="8" fill="#ff9f43" stroke="${INK}" stroke-width="3"/><rect x="10" y="58" width="80" height="22" rx="8" fill="#e8590c" opacity=".35"/><rect x="6" y="16" width="88" height="16" rx="7" fill="#ffc078" stroke="${INK}" stroke-width="3"/><path d="M50 40l4 8 9 1-6.500 6 1.800 9-8.300-4.500-8.300 4.500 1.800-9-6.500-6 9-1z" fill="#ffe9a8"/>`,
    `<path d="M8 80V44q0-22 42-22t42 22v36z" fill="#f783ac" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M10 66h80v14H10z" fill="#c2255c" opacity=".3"/><path d="M22 34q28-10 56 0" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 7" stroke-linecap="round"/><circle cx="50" cy="58" r="6" fill="#fff"/>`,
    `<rect x="10" y="60" width="80" height="20" rx="4" fill="#4dabf7" stroke="${INK}" stroke-width="3"/><rect x="14" y="40" width="74" height="20" rx="4" fill="#ffd43b" stroke="${INK}" stroke-width="3"/><rect x="8" y="20" width="78" height="20" rx="4" fill="#38d9a9" stroke="${INK}" stroke-width="3"/><path d="M20 30h30M24 50h36M22 70h26" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
    `<path d="M14 26h72l-8 54H22z" fill="#ff6b6b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="18" width="84" height="12" rx="6" fill="#ff8787" stroke="${INK}" stroke-width="3"/><path d="M26 40l4 30M50 40v30M74 40l-4 30" stroke="#c63f3f" stroke-width="3" stroke-linecap="round"/>`,
    `<ellipse cx="50" cy="26" rx="40" ry="9" fill="#fff8ea" stroke="${INK}" stroke-width="3"/><path d="M10 26v40q0 12 40 12t40-12V26q0 9-40 9t-40-9z" fill="#9775fa" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M12 38l18 30 20-30 20 30 18-30" fill="none" stroke="#ffd43b" stroke-width="3" stroke-linejoin="round"/>`,
    `<rect x="12" y="20" width="76" height="60" rx="16" fill="#38d9a9" stroke="${INK}" stroke-width="3"/><rect x="12" y="20" width="76" height="16" rx="8" fill="#96f2d7" stroke="${INK}" stroke-width="3"/><circle cx="34" cy="56" r="6" fill="#fff" opacity=".7"/><circle cx="58" cy="64" r="6" fill="#fff" opacity=".7"/><circle cx="68" cy="48" r="5" fill="#fff" opacity=".7"/>`,
    `<path d="M12 80V36q0-16 38-16t38 16v44z" fill="#4dabf7" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M12 48h76M12 64h76" stroke="#fff" stroke-width="5" opacity=".6"/><path d="M30 22q20 12 40 0" fill="none" stroke="${INK}" stroke-width="3"/>`,
    `<path d="M10 80V30l16 12 12-18 12 18 12-18 12 18 16-12v50z" fill="#ffd43b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="62" r="5" fill="#ff6b6b"/><circle cx="50" cy="62" r="5" fill="#4dabf7"/><circle cx="70" cy="62" r="5" fill="#38d9a9"/>`,
    `<rect x="16" y="46" width="68" height="34" rx="6" fill="#c98b4a" stroke="${INK}" stroke-width="3"/><path d="M6 46q44-52 88 0z" fill="#a9e34b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M30 40q4-12 14-14M60 26q10 4 12 14" stroke="#5c940d" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    `<path d="M10 80V40q0-18 20-18h40q20 0 20 18v40z" fill="#fff3bf" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M10 54q40 12 80 0" fill="none" stroke="#ffa8a8" stroke-width="5"/><path d="M10 68q40 12 80 0" fill="none" stroke="#a5d8ff" stroke-width="5"/><circle cx="50" cy="38" r="5" fill="#ffd43b" stroke="${INK}" stroke-width="2"/>`,
    `<path d="M14 80V34h72v46z" fill="#22b8cf" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M14 34l-8-12h88l-8 12z" fill="#66d9e8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M50 44c-8 0-10 12-10 22h20c0-10-2-22-10-22z" fill="#fff8ea" stroke="${INK}" stroke-width="2.500"/><circle cx="50" cy="56" r="3.500" fill="#ff6b6b"/><path d="M40 66l-5 6h30l-5-6z" fill="#ff9f43" stroke="${INK}" stroke-width="2"/>`,
    `<path d="M12 44h76l-7 36H19z" fill="#e599f7" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M16 56h68M18 68h64M34 44l3 36M50 44v36M66 44l-3 36" stroke="#ae3ec9" stroke-width="2.500" opacity=".55"/><circle cx="30" cy="34" r="13" fill="#ff6b6b" stroke="${INK}" stroke-width="3"/><circle cx="56" cy="30" r="15" fill="#ffd43b" stroke="${INK}" stroke-width="3"/><circle cx="76" cy="36" r="11" fill="#4dabf7" stroke="${INK}" stroke-width="3"/><path d="M8 44h84" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
  ];
  const CSS = `
.seek-wrap{position:absolute;inset:0;overflow:hidden;background:linear-gradient(#17123f,#2d2769 55%,#4a3a8f)}
.seek-bg{position:absolute;inset:0;width:100%;height:100%;display:block}
.seek-beam{position:absolute;inset:0;background:radial-gradient(ellipse 60% 70% at 50% 0%,rgba(255,233,168,.2),transparent 70%);pointer-events:none}
.seek-rows{position:absolute;left:8px;right:8px;top:56px;bottom:6px;display:flex;flex-direction:column;justify-content:center;align-items:center}
.seek-row{position:relative;display:flex;justify-content:center;align-items:flex-end;gap:6px;width:100%;padding:0 6px 13px;margin-top:9px}
.seek-row::before{content:"";position:absolute;left:0;right:0;bottom:0;height:14px;border-radius:7px;background:linear-gradient(#d9a066,#a86b32 60%,#7d4a1e);box-shadow:0 5px 0 rgba(12,8,40,.45),0 16px 18px rgba(12,8,40,.3),inset 0 2px 0 rgba(255,255,255,.3)}
.seek-row::after{content:"";position:absolute;left:4%;right:4%;bottom:13px;height:9px;border-radius:50%;background:rgba(12,8,40,.28);filter:blur(3px)}
.seek-spot{position:relative;z-index:1;flex:none;width:var(--sz,90px);height:var(--sz,90px);border-radius:18px;touch-action:manipulation}
.seek-hider{position:absolute;left:22%;width:56%;bottom:26%;z-index:1;pointer-events:none;visibility:hidden;opacity:0;transform:translateY(55%) scale(.85);transform-origin:50% 100%;transition:transform .26s ease-in,opacity .08s linear .18s,visibility 0s linear .27s}
.seek-hider.peek,.seek-hider.found{visibility:visible;opacity:1;transform:none;transition:transform .3s cubic-bezier(.3,1.5,.5,1),opacity .06s,visibility 0s}
.seek-hider.found{transform:translateY(-8%) scale(1.06)}
.seek-hider.found .toy{animation:seek-hop 1.1s ease-in-out infinite alternate}
.seek-obj{position:absolute;left:0;right:0;bottom:0;height:66%;z-index:2;transform-origin:50% 100%;filter:drop-shadow(0 4px 0 rgba(12,8,40,.4))}
.seek-obj svg{display:block;width:100%;height:100%}
.seek-spot:active .seek-obj{transform:scale(1.05,.93)}
.seek-spot.nope .seek-obj{animation:seek-wob .5s}
.seek-spot.yes .seek-obj{animation:seek-squash .45s}
.seek-spot.empty .seek-obj{opacity:.55;filter:saturate(.5)}
.seek-fx{position:absolute;left:50%;top:38%;width:0;height:0;z-index:4;pointer-events:none}
.seek-fx i{position:absolute;left:-7px;top:-7px;width:14px;height:14px;background:var(--c,#ffd43b);clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,38% 36%);animation:seek-spark .7s ease-out forwards}
.seek-fx b{position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;background:rgba(230,225,255,.8);animation:seek-puff .5s ease-out forwards}
@keyframes seek-hop{to{transform:translateY(-7%) rotate(3deg)}}
@keyframes seek-wob{20%{transform:rotate(-7deg)}45%{transform:rotate(6deg)}70%{transform:rotate(-4deg)}}
@keyframes seek-squash{30%{transform:scale(1.14,.8)}65%{transform:scale(.95,1.06)}}
@keyframes seek-spark{from{transform:translate(0,0) scale(.4) rotate(0)}to{transform:translate(var(--dx),var(--dy)) scale(1.1) rotate(200deg);opacity:0}}
@keyframes seek-puff{from{transform:translate(0,0) scale(.5)}to{transform:translate(var(--dx),var(--dy)) scale(1.5);opacity:0}}
`;
  function bgSVG() {
    let stars = '';
    for (let i = 0; i < 26; i++) { const x = (i * 137.5) % 400, y = (i * 71.3) % 300, r = 2 + (i % 3); stars += `<path d="M${x} ${y - r * 2}l${r * .6} ${r * 1.4} ${r * 1.4} ${r * .6}-${r * 1.4} ${r * .6}-${r * .6} ${r * 1.4}-${r * .6}-${r * 1.4}-${r * 1.4}-${r * .6} ${r * 1.4}-${r * .6}z" fill="#8f86d6" opacity="${.18 + (i % 4) * .06}"/>`; }
    const flags = PALETTE.map((c, i) => { const x = 20 + i * 48; return `<path d="M${x} ${14 + Math.sin(i * .9) * 5}l30 ${Math.cos(i * .9) * 3}-13 30z" fill="${c}" stroke="${INK}" stroke-width="2" stroke-linejoin="round" opacity=".85"/>`; }).join('');
    return `<svg class="seek-bg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="seekMoon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient><linearGradient id="seekSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0a2b"/><stop offset="1" stop-color="#3b3285"/></linearGradient></defs>
      ${stars}
      <g transform="translate(200 120)"><rect x="-74" y="-84" width="148" height="168" rx="74" fill="${INK}"/><rect x="-66" y="-76" width="132" height="152" rx="66" fill="url(#seekSky)"/><circle cx="18" cy="-22" r="46" fill="url(#seekMoon)"/><circle cx="18" cy="-22" r="19" fill="#ffe9a8"/><circle cx="-34" cy="-40" r="1.800" fill="#fff"/><circle cx="-18" cy="6" r="1.400" fill="#fff"/><circle cx="42" cy="26" r="1.600" fill="#fff"/><circle cx="-40" cy="34" r="1.200" fill="#fff"/><path d="M0-76v152M-66 0h132" stroke="${INK}" stroke-width="7"/></g>
      <path d="M0 10q200 26 400 0" fill="none" stroke="${INK}" stroke-width="2.500"/>${flags}</svg>`;
  }
  registerGame({
    id: 'seek', name: 'Hide and Seek', color: '#ff9f43', maxLevel: 10,
    icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><circle cx="16" cy="18" r="9" fill="#fff8ea"/><circle cx="32" cy="18" r="9" fill="#fff8ea"/><circle cx="18" cy="19" r="3.500" fill="${INK}"/><circle cx="34" cy="19" r="3.500" fill="${INK}"/><rect x="4" y="27" width="40" height="17" rx="5" fill="#ffd8a8"/></svg>`,
    hint: 'Who is hiding?',
    start(ctx) {
      if (!document.getElementById('mt2-seek-css')) { const st = document.createElement('style'); st.id = 'mt2-seek-css'; st.textContent = CSS; document.head.appendChild(st); }
      const L = ctx.level;
      const nHide = clamp(3 + Math.floor((L - 2) / 2), 3, 6);   // toys hiding: 3,3,3,4,4,5,5,6,6,6
      const places = 6 + Math.round((L - 1) * 2 / 3);     // hiding places: 6,7,7,8,9,9,10,11,11,12
      const peekMs = 1000 - L * 55;                       // how long a toy peeks: 945..450 ms
      const gapMs = 1500 - L * 40;                        // time between peeks: 1460..1100 ms
      const TIME = L >= 5 ? 64 - L * 3 : 0;               // gentle time limit from level 5: 49..34 s
      const okWrong = 1 + Math.floor(L / 5);              // wrong taps still allowed for 3 stars
      const timers = new Set();
      const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
      let found = 0, wrong = 0, lock = false, left = TIME, tick = 0, cols = 0, lastPeek = null;

      const wrap = document.createElement('div'); wrap.className = 'seek-wrap';
      wrap.innerHTML = bgSVG() + '<div class="seek-beam"></div><div class="seek-rows"></div>';
      ctx.root.appendChild(wrap);
      const rowsEl = wrap.querySelector('.seek-rows');
      const cast = shuffle([ctx.hero, ...ctx.friends]).slice(0, nHide);
      const cells = shuffle(Array.from({ length: places }, (_, i) => i)), objs = shuffle(OBJ);
      const hid = {}; cast.forEach((c, i) => { hid[cells[i]] = c; });
      const spots = Array.from({ length: places }, (_, i) => {
        const b = document.createElement('button'); b.className = 'seek-spot'; b.dataset.i = i; b.setAttribute('aria-label', 'Hiding place ' + (i + 1));
        b.innerHTML = (hid[i] ? `<span class="seek-hider">${toySVG(hid[i])}</span>` : '') + `<span class="seek-obj"><svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMax meet">${objs[i % objs.length]}${SHEEN}</svg></span>`;
        return b;
      });
      const hud = () => ctx.hud.set('Found', `${found}/${nHide}`);
      hud(); if (TIME) ctx.hud.time(1);

      function fit() {
        const aw = rowsEl.clientWidth, ah = rowsEl.clientHeight; if (aw < 10 || ah < 10) return;
        let best = null;
        for (let c = 2; c <= places; c++) { const r = Math.ceil(places / c), sz = Math.min((aw - 12) / c - 6, ah / r - 24); if (!best || sz > best.sz + .5) best = { c, r, sz }; }
        wrap.style.setProperty('--sz', Math.floor(clamp(best.sz, 36, 190)) + 'px');
        if (best.c === cols) return;
        cols = best.c; rowsEl.textContent = '';
        const per = Math.ceil(places / best.r);
        for (let r = 0, k = 0; r < best.r; r++) { const row = document.createElement('div'); row.className = 'seek-row'; for (let j = 0; j < per && k < places; j++, k++) row.appendChild(spots[k]); rowsEl.appendChild(row); }
      }
      fit();

      function sparks(b, good) {
        const fx = document.createElement('span'); fx.className = 'seek-fx';
        const n = good ? 9 : 4; let h = '';
        for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(0, .5), d = rnd(34, 70) * (good ? 1 : .6); h += `<${good ? 'i' : 'b'} style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - (good ? 14 : 0)).toFixed(0)}px;--c:${pick(['#ffd43b', '#fff3bf', '#ff8fa3', '#63e6be'])};animation-delay:${(i % 3) * .04}s"></${good ? 'i' : 'b'}>`; }
        fx.innerHTML = h; b.appendChild(fx); later(() => fx.remove(), 900);
      }
      function peek() {
        if (lock) return;
        const hs = spots.map(s => s.querySelector('.seek-hider')).filter(h => h && !h.classList.contains('found') && !h.classList.contains('peek'));
        if (!hs.length) return;
        let h = pick(hs); if (h === lastPeek && hs.length > 1) h = pick(hs.filter(x => x !== lastPeek));
        lastPeek = h; h.classList.add('peek'); S.tone(740, .07, 'sine', .05, 0, 990);
        later(() => h.classList.remove('peek'), peekMs);
      }
      function finish(win) {
        if (lock) return; lock = true; clearInterval(tick); tick = 0;
        later(() => {
          if (win) ctx.done({ win: true, score: found, stars: wrong <= okWrong ? 3 : 2, title: 'Found them all!' });
          else ctx.done({ win: false, score: found, sub: `You found ${found} of ${nHide}. Have another go!` });
        }, win ? 950 : 500);
      }
      function tap(b) {
        if (lock || b.classList.contains('done') || b.classList.contains('empty')) return;
        S.unlock(); ctx.hud.hint('');
        const h = b.querySelector('.seek-hider');
        if (h) {
          b.classList.add('done', 'yes'); h.classList.remove('peek'); h.classList.add('found'); S.pop(); S.giggle(); sparks(b, true);
          found++; hud();
          if (found >= nHide) finish(true);
        } else {
          wrong++; S.nope(); sparks(b, false); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
          later(() => { b.classList.remove('nope'); b.classList.add('empty'); }, 480);
        }
      }
      const onClick = e => { const b = e.target.closest('.seek-spot'); if (b) tap(b); };
      wrap.addEventListener('click', onClick);
      const onDown = () => S.unlock();
      wrap.addEventListener('pointerdown', onDown);

      later(peek, 700);
      const peekT = setInterval(peek, gapMs);
      if (TIME) { let last = performance.now(); tick = setInterval(() => { const n = performance.now(); left -= Math.min(.5, (n - last) / 1000); last = n; ctx.hud.time(left / TIME); if (left <= 0) finish(false); }, 100); }
      return {
        stop() { clearInterval(peekT); clearInterval(tick); timers.forEach(clearTimeout); timers.clear(); wrap.removeEventListener('click', onClick); wrap.removeEventListener('pointerdown', onDown); },
        resize: fit
      };
    }
  });
})();
