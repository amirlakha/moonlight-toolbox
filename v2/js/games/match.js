/* Find the Pairs: turn over two moon cards at a time and find the two that hide the same toy. */
(() => {
  const PAIRS = [3, 4, 4, 5, 6, 6, 7, 8, 9, 10];        // pairs per level 1..10
  const CSS = `
.match-wrap{position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse 90% 60% at 50% 0%,#4a3a9f 0%,transparent 70%),linear-gradient(#17123f,#2d2769 60%,#4b3791)}
.match-wrap::before{content:"";position:absolute;inset:0;background-image:radial-gradient(circle,rgba(255,255,255,.5) 0 1.200px,transparent 1.800px),radial-gradient(circle,rgba(255,233,168,.5) 0 1.600px,transparent 2.200px);background-size:90px 110px,140px 170px;background-position:10px 20px,60px 90px;opacity:.6}
.match-wrap::after{content:"";position:absolute;left:-10%;right:-10%;bottom:-40px;height:150px;border-radius:50% 50% 0 0;background:linear-gradient(#6a4fc0,#3b2a80);box-shadow:0 -6px 0 rgba(255,255,255,.07)}
.match-moon{position:absolute;right:6%;top:58px;width:54px;height:54px;border-radius:50%;background:#ffe9a8;box-shadow:0 0 0 14px rgba(255,233,168,.1),0 0 50px 20px rgba(255,233,168,.25);opacity:.9}
.match-grid{position:absolute;left:10px;right:10px;top:58px;bottom:10px;display:flex;align-items:center;justify-content:center;z-index:1}
.match-deck{display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:var(--gap,8px);width:var(--dw,300px)}
.match-card{position:relative;flex:none;width:var(--cw,70px);height:var(--ch,86px);perspective:700px;touch-action:manipulation;animation:match-deal .4s cubic-bezier(.3,1.4,.5,1) backwards}
.match-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .38s cubic-bezier(.4,1.3,.5,1)}
.match-card.up .match-in{transform:rotateY(180deg)}
.match-card:active .match-in{transform:scale(.94)}
.match-card.up:active .match-in{transform:rotateY(180deg)}
.match-f{position:absolute;inset:0;border-radius:calc(var(--cw,70px)*.17);backface-visibility:hidden;-webkit-backface-visibility:hidden;border:3px solid ${INK};box-shadow:0 5px 0 rgba(12,8,40,.5);overflow:hidden}
.match-back{background:radial-gradient(circle at 50% 46%,#ffe9a8 0 19%,transparent 20%),radial-gradient(circle at 50% 46%,rgba(255,233,168,.28) 0 34%,transparent 35%),radial-gradient(circle,rgba(255,255,255,.35) 0 1.500px,transparent 2.200px) 0 0/16px 16px,linear-gradient(150deg,#b197fc,#7048e8 55%,#5f3dc4)}
.match-back::before{content:"";position:absolute;left:58%;top:30%;width:26%;aspect-ratio:1;border-radius:50%;background:#8a66f2}
.match-back::after{content:"";position:absolute;inset:5px;border-radius:calc(var(--cw,70px)*.12);border:2px dashed rgba(255,255,255,.45)}
.match-front{transform:rotateY(180deg);background:radial-gradient(circle at 50% 38%,#ffffff,#fff3d6 70%,#ffdfa3)}
.match-toy{position:absolute;inset:7% 6% 5%}
.match-toy .toy{width:100%;height:100%}
.match-card.ok .match-front{background:radial-gradient(circle at 50% 38%,#ffffff,#d3f9d8 70%,#8ce99a);box-shadow:0 5px 0 rgba(12,8,40,.5),0 0 0 4px #ffd43b,0 0 22px 6px rgba(255,212,59,.55)}
.match-card.ok{animation:match-pulse .55s}
.match-card.ok .match-toy{animation:match-jig .6s}
.match-card.no .match-in{animation:match-shake .4s}
.match-card.nudge{animation:match-nudge .7s}
.match-fx{position:absolute;left:50%;top:50%;width:0;height:0;z-index:3;pointer-events:none}
.match-fx i{position:absolute;left:-7px;top:-7px;width:14px;height:14px;background:var(--c,#ffd43b);clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,38% 36%);animation:match-spark .7s ease-out forwards}
@keyframes match-deal{from{transform:translateY(40px) scale(.4) rotate(-12deg);opacity:0}}
@keyframes match-pulse{40%{transform:scale(1.12)}}
@keyframes match-jig{30%{transform:translateY(-9%) rotate(-6deg)}60%{transform:translateY(0) rotate(5deg)}}
@keyframes match-shake{0%,100%{transform:rotateY(180deg)}25%{transform:rotateY(180deg) rotate(-5deg)}75%{transform:rotateY(180deg) rotate(5deg)}}
@keyframes match-nudge{30%{transform:rotate(-6deg) scale(1.05)}60%{transform:rotate(5deg) scale(1.05)}}
@keyframes match-spark{from{transform:translate(0,0) scale(.4) rotate(0)}to{transform:translate(var(--dx),var(--dy)) scale(1.1) rotate(220deg);opacity:0}}
`;
  registerGame({
    id: 'match', name: 'Find the Pairs', color: '#9775fa', maxLevel: 10,
    icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="5" y="10" width="20" height="28" rx="4" fill="#d0bfff" transform="rotate(-8 15 24)"/><rect x="23" y="10" width="20" height="28" rx="4" fill="#fff8ea" transform="rotate(8 33 24)"/><circle cx="33" cy="24" r="5" fill="#ffc9c9"/></svg>`,
    hint: 'Find two the same!',
    start(ctx) {
      if (!document.getElementById('mt2-match-css')) { const st = document.createElement('style'); st.id = 'mt2-match-css'; st.textContent = CSS; document.head.appendChild(st); }
      const L = ctx.level, pairs = PAIRS[clamp(L, 1, 10) - 1], n = pairs * 2;
      const preview = L >= 6 ? 1100 + pairs * 230 : 0;     // high levels: every card shows for a moment first (2.5..3.4 s)
      const backMs = 950 - L * 30;                         // how long a wrong pair stays up: 920..650 ms
      const threeStar = Math.ceil(pairs * 1.6) + 1;        // goes allowed for 3 stars
      const timers = new Set();
      const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
      let open = [], lock = !!preview, left = pairs, tries = 0, over = false, idle = 0;

      const wrap = document.createElement('div'); wrap.className = 'match-wrap';
      wrap.innerHTML = '<div class="match-moon"></div><div class="match-grid"><div class="match-deck"></div></div>';
      ctx.root.appendChild(wrap);
      const grid = wrap.querySelector('.match-grid'), deckEl = wrap.querySelector('.match-deck');
      const mine = shuffle([ctx.hero, ...ctx.friends]);
      const rest = shuffle(FRIENDS.filter(f => !mine.includes(f)));
      const cast = [...mine, ...rest].slice(0, pairs);
      const deck = shuffle([...cast.map((c, i) => [c, i]), ...cast.map((c, i) => [c, i])]);
      deckEl.innerHTML = deck.map(([c, i], k) => `<button class="match-card" data-p="${i}" aria-label="Card ${k + 1}" style="animation-delay:${k * 35}ms"><span class="match-in"><span class="match-f match-back"></span><span class="match-f match-front"><span class="match-toy">${toySVG(c)}</span></span></span></button>`).join('');
      const cards = $$('.match-card', deckEl);
      ctx.hud.set('Pairs', `0/${pairs}`);

      function fit() {
        const aw = grid.clientWidth, ah = grid.clientHeight; if (aw < 10 || ah < 10) return;
        const big = Math.min(aw, ah) >= 560, gap = aw < 420 ? 7 : big ? 16 : 10, R = .84;            // card width : height
        let best = null;
        for (let c = 2; c <= n; c++) { const r = Math.ceil(n / c), cw = Math.min((aw - gap * (c - 1)) / c, (ah - gap * (r - 1)) / r * R); if (!best || cw > best.cw + .5) best = { c, cw }; }
        const cw = Math.floor(clamp(best.cw, 30, big ? 250 : 170));    // tablets: cards grow to fill most of the screen
        wrap.style.setProperty('--cw', cw + 'px'); wrap.style.setProperty('--ch', Math.floor(cw / R) + 'px'); wrap.style.setProperty('--gap', gap + 'px');
        wrap.style.setProperty('--dw', best.c * cw + (best.c - 1) * gap + 2 + 'px');
      }
      fit();

      function sparks(c) {
        const fx = document.createElement('span'); fx.className = 'match-fx'; let h = '';
        for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + rnd(0, .5), d = rnd(40, 80); h += `<i style="--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px;--c:${pick(['#ffd43b', '#fff3bf', '#ff8fa3', '#63e6be'])}"></i>`; }
        fx.innerHTML = h; c.appendChild(fx); later(() => fx.remove(), 800);
      }
      function flip(c) {
        if (lock || over || c.classList.contains('up')) return;
        S.unlock(); S.tap(); S.tone(520 + open.length * 130, .1, 'sine', .08); ctx.hud.hint(''); idle = 0;
        c.classList.add('up'); open.push(c);
        if (open.length < 2) return;
        tries++;
        const [x, y] = open; open = [];
        if (x.dataset.p === y.dataset.p) {
          left--;
          later(() => { x.classList.add('ok'); y.classList.add('ok'); S.star(); sparks(x); sparks(y); ctx.hud.set('Pairs', `${pairs - left}/${pairs}`); }, 300);
          if (left === 0) {
            over = true;
            later(() => ctx.done({ win: true, score: Math.max(1, pairs * 3 - tries), stars: tries <= threeStar ? 3 : 2, title: 'All matched!', sub: `You did it in ${tries} goes.` }), 1150);
          }
        } else {
          lock = true;
          later(() => { x.classList.add('no'); y.classList.add('no'); S.nope(); }, 380);
          later(() => { x.classList.remove('up', 'no'); y.classList.remove('up', 'no'); lock = false; }, backMs);
        }
      }
      const onClick = e => { const c = e.target.closest('.match-card'); if (c) flip(c); };
      wrap.addEventListener('click', onClick);
      const onDown = () => S.unlock();
      wrap.addEventListener('pointerdown', onDown);
      later(() => cards.forEach(c => { c.style.animationDelay = '0s'; }), 500 + n * 35);
      if (preview) {
        later(() => { cards.forEach(c => c.classList.add('up')); S.whoosh(); }, 350 + n * 35);
        later(() => { cards.forEach(c => c.classList.remove('up')); S.whoosh(); }, 350 + n * 35 + preview);
        later(() => { lock = false; }, 350 + n * 35 + preview + 300);
      }
      // a card wiggles if nothing has been tapped for a while
      const nudgeT = setInterval(() => {
        if (lock || over || ++idle < 8) return; idle = 3;
        const c = pick(cards.filter(k => !k.classList.contains('up'))); if (!c) return;
        c.classList.remove('nudge'); c.style.animationDelay = '0s'; void c.offsetWidth; c.classList.add('nudge'); later(() => c.classList.remove('nudge'), 750);
      }, 1000);
      return {
        stop() { clearInterval(nudgeT); timers.forEach(clearTimeout); timers.clear(); wrap.removeEventListener('click', onClick); wrap.removeEventListener('pointerdown', onDown); },
        resize: fit
      };
    }
  });
})();
