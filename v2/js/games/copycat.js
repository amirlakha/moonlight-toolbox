/* Copy the Tune: a toy taps a little made-up tune on the xylophone; listen, then tap the same bars in the same order. */
(() => {
  const FREQ = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const COLS = ['#ff6b6b', '#ff9f43', '#ffd43b', '#a9e34b', '#38d9a9', '#4dabf7', '#9775fa', '#f783ac'];
  const BARS = [4, 5, 5, 6, 6, 7, 7, 8, 8, 8], LEN = [3, 3, 4, 4, 5, 5, 6, 6, 7, 7];     // per level 1..10
  const EAR = `<svg viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10a5.500 5.500 0 0 1 11 0c0 3.500-3 4-3 7a3 3 0 0 1-5.500 1.500" fill="#ffd8a8"/><path d="M10 10.500a2.500 2.500 0 0 1 5 0c0 1.500-1.500 2-2 3"/></svg>`;
  const HAND = `<svg viewBox="0 0 24 24" fill="#fff8ea" stroke="${INK}" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12V4.500a1.800 1.800 0 0 1 3.600 0V11l4.700 1.200a2.500 2.500 0 0 1 1.900 2.700l-.6 4.600a2 2 0 0 1-2 1.700H11a3 3 0 0 1-2.500-1.300L5 14.500a1.700 1.700 0 0 1 2.700-2z"/></svg>`;
  const NOTE = c => `<svg viewBox="0 0 24 24"><path d="M9 18V5l10-2v12" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6.500" cy="18" rx="3.500" ry="2.800" fill="${c}"/><ellipse cx="16.500" cy="15" rx="3.500" ry="2.800" fill="${c}"/></svg>`;
  const CSS = `
.copycat-wrap{position:absolute;inset:0;overflow:hidden;display:flex;flex-direction:column;padding:56px clamp(34px,10%,72px) 10px;gap:6px;background:radial-gradient(ellipse 70% 55% at 50% 30%,rgba(255,233,168,.22),transparent 70%),linear-gradient(#17123f,#2d2769 55%,#51389a)}
.copycat-wrap.wide{flex-direction:row;gap:8px;padding-left:clamp(30px,8% + 4px,64px);padding-right:clamp(30px,8% + 4px,64px)}
.copycat-info{flex:none;display:flex;flex-direction:column;align-items:center;gap:5px}
.copycat-wrap::before{content:"";position:absolute;left:0;top:0;bottom:0;width:clamp(26px,8%,60px);background:repeating-linear-gradient(90deg,#c2255c 0 12px,#e64980 12px 22px,#a61e4d 22px 26px);border-radius:0 0 60% 0/0 0 14% 0;box-shadow:6px 0 14px rgba(10,8,40,.4)}
.copycat-wrap::after{content:"";position:absolute;right:0;top:0;bottom:0;width:clamp(26px,8%,60px);background:repeating-linear-gradient(90deg,#a61e4d 0 4px,#e64980 4px 14px,#c2255c 14px 26px);border-radius:0 0 0 60%/0 0 0 14%;box-shadow:-6px 0 14px rgba(10,8,40,.4)}
.copycat-lights{position:absolute;left:0;right:0;top:0;height:60px;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,.5) 0 1.300px,transparent 2px) 14px 30px/70px 46px}
.copycat-stage{position:relative;z-index:1;flex:1 1 34%;min-height:0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px}
.copycat-wrap.wide .copycat-stage{flex:0 0 30%;justify-content:center}
.copycat-wrap.wide .copycat-toy{max-width:48%}
.copycat-wrap.wide .copycat-toys{gap:3%}
.copycat-toys{position:relative;flex:1 1 0;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center;gap:6%}
.copycat-toys::after{content:"";position:absolute;left:14%;right:14%;bottom:-4px;height:16px;border-radius:50%;background:rgba(10,8,40,.4);filter:blur(4px)}
.copycat-toy{position:relative;z-index:1;height:100%;aspect-ratio:216/240;max-width:44%;transform-origin:50% 100%}
.copycat-toy .toy{width:100%;height:100%}
.copycat-toy.me{height:82%}
.copycat-toy::before{content:"";position:absolute;z-index:-1;left:-22%;right:-22%;top:-12%;bottom:-6%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,170,.5),rgba(255,236,170,.16) 55%,rgba(255,236,170,0));opacity:0;transition:opacity .25s;pointer-events:none}
.copycat-toy.lit::before{opacity:1}
.copycat-toy.bop{animation:copycat-bop .3s}
.copycat-wrap.big .copycat-stage{flex:0 0 32%}
.copycat-wrap.big .copycat-toys{flex-direction:column;align-items:center;justify-content:center;gap:2%}
.copycat-wrap.big .copycat-toys::after{display:none}
.copycat-wrap.big .copycat-toy{height:50%;max-width:96%}
.copycat-wrap.big .copycat-toy.me{height:42%}
.copycat-wrap.big .copycat-say{font-size:26px;padding:6px 22px 6px 10px}
.copycat-wrap.big .copycat-say svg{width:46px;height:46px}
.copycat-wrap.big .copycat-dots{height:24px;gap:9px}
.copycat-wrap.big .copycat-dots i{width:18px;height:18px}
.copycat-toy.sad{animation:copycat-sad .6s}
.copycat-toy.joy{animation:copycat-joy .7s}
.copycat-say{flex:none;display:flex;align-items:center;gap:8px;padding:3px 14px 3px 6px;border-radius:999px;background:#fff8ea;color:${INK};font:800 19px/1 var(--display);box-shadow:0 4px 0 rgba(12,8,40,.45);white-space:nowrap;transition:background .2s}
.copycat-say svg{width:34px;height:34px;flex:none}
.copycat-say.go{background:#b2f2bb}
.copycat-say.bump{animation:copycat-bump .35s}
.copycat-dots{flex:none;display:flex;gap:6px;height:16px;align-items:center}
.copycat-dots i{width:13px;height:13px;border-radius:50%;background:rgba(255,255,255,.2);border:2px solid rgba(255,255,255,.35);transition:transform .15s,background .15s}
.copycat-dots i.on{background:#ffd43b;border-color:#fff3bf;transform:scale(1.25);box-shadow:0 0 10px rgba(255,212,59,.8)}
.copycat-xylo{position:relative;z-index:1;flex:1 1 66%;min-height:0;min-width:0;display:flex;align-items:center;justify-content:center;gap:clamp(5px,1.4%,12px);padding:10px 3% 14px}
.copycat-xylo::before,.copycat-xylo::after{content:"";position:absolute;left:2%;right:2%;height:14px;border-radius:8px;background:linear-gradient(#e0a868,#a86b32 60%,#7d4a1e);box-shadow:0 4px 0 rgba(12,8,40,.45),inset 0 2px 0 rgba(255,255,255,.3)}
.copycat-xylo::before{top:27%;transform:rotate(3.500deg)}
.copycat-xylo::after{bottom:27%;transform:rotate(-3.500deg)}
.copycat-bar{position:relative;z-index:1;flex:1 1 0;min-width:0;max-width:110px;height:var(--h,100%);border-radius:14px;border:3px solid ${INK};background:linear-gradient(90deg,rgba(255,255,255,.4),rgba(255,255,255,0) 30%,rgba(0,0,0,.14)),var(--c);box-shadow:0 7px 0 rgba(12,8,40,.5),inset 0 -8px 0 rgba(0,0,0,.14),inset 0 5px 0 rgba(255,255,255,.3);touch-action:none;transition:transform .07s,filter .07s,box-shadow .07s}
.copycat-bar::before,.copycat-bar::after{content:"";position:absolute;left:50%;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:rgba(34,28,77,.45);box-shadow:inset 0 2px 0 rgba(0,0,0,.25),0 1px 0 rgba(255,255,255,.4)}
.copycat-bar::before{top:8%}.copycat-bar::after{bottom:8%}
.copycat-wrap.tall .copycat-stage{flex:1 1 22%;flex-direction:row;align-items:center;justify-content:center;gap:10px}
.copycat-wrap.tall .copycat-toys{flex:1 1 0;min-width:0;height:100%;width:auto;gap:4%}
.copycat-wrap.tall .copycat-toy{max-width:46%}
.copycat-wrap.tall .copycat-txt{display:none}
.copycat-wrap.tall .copycat-say{padding:4px 8px}
.copycat-wrap.tall .copycat-say svg{width:40px;height:40px}
.copycat-wrap.tall .copycat-xylo{flex:1 1 78%;flex-direction:column;gap:6px;padding:6px 3% 10px}
.copycat-wrap.tall .copycat-bar{max-width:none;max-height:96px;min-height:0;width:var(--h);height:auto}
.copycat-wrap.tall .copycat-xylo::before{top:1%;bottom:1%;left:27%;right:auto;width:14px;height:auto;transform:rotate(2.500deg)}
.copycat-wrap.tall .copycat-xylo::after{top:1%;bottom:1%;right:27%;left:auto;width:14px;height:auto;transform:rotate(-2.500deg)}
.copycat-wrap.tall .copycat-bar::before{top:50%;left:6%;margin:-6px 0 0}
.copycat-wrap.tall .copycat-bar::after{top:50%;bottom:auto;left:auto;right:6%;margin:-6px 0 0}
.copycat-bar.hit{transform:translateY(5px) scale(.97);filter:brightness(1.45) saturate(1.2);box-shadow:0 2px 0 rgba(12,8,40,.5),0 0 26px 6px var(--c),inset 0 5px 0 rgba(255,255,255,.4)}
.copycat-xylo.wob{animation:copycat-wob .45s}
.copycat-xylo.wait .copycat-bar{filter:saturate(.75) brightness(.9)}
.copycat-xylo.wait .copycat-bar.hit{filter:brightness(1.45) saturate(1.2)}
.copycat-note{position:absolute;z-index:3;width:26px;height:26px;margin:-13px 0 0 -13px;pointer-events:none;animation:copycat-float .9s ease-out forwards}
.copycat-note svg{width:100%;height:100%;display:block}
@keyframes copycat-bop{40%{transform:scale(1.08,.9) translateY(2%)}}
@keyframes copycat-sad{25%{transform:rotate(-8deg)}60%{transform:rotate(7deg)}}
@keyframes copycat-joy{35%{transform:translateY(-22%) scale(.95,1.07)}70%{transform:translateY(0) scale(1.08,.92)}}
@keyframes copycat-bump{50%{transform:scale(1.12)}}
@keyframes copycat-wob{25%{transform:translateX(-7px) rotate(-1deg)}60%{transform:translateX(6px) rotate(1deg)}}
@keyframes copycat-float{from{transform:translate(0,0) scale(.6) rotate(-10deg)}to{transform:translate(var(--dx),-70px) scale(1.15) rotate(14deg);opacity:0}}
`;
  registerGame({
    id: 'copycat', name: 'Copy the Tune', color: '#38d9a9', maxLevel: 10,
    icon: `<svg viewBox="0 0 48 48" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="5" y="8" width="8" height="32" rx="3" fill="#ffc9c9"/><rect x="15" y="11" width="8" height="26" rx="3" fill="#fff3bf"/><rect x="25" y="14" width="8" height="20" rx="3" fill="#c3fae8"/><rect x="35" y="17" width="8" height="14" rx="3" fill="#d0ebff"/></svg>`,
    hint: 'Listen, then copy!',
    start(ctx) {
      if (!document.getElementById('mt2-copycat-css')) { const st = document.createElement('style'); st.id = 'mt2-copycat-css'; st.textContent = CSS; document.head.appendChild(st); }
      const L = clamp(ctx.level, 1, 10), finalLen = LEN[L - 1];
      // bars must stay big enough to tap: on a very small screen use fewer bars than the level asks for
      const rw = ctx.root.clientWidth || 390, rh = ctx.root.clientHeight || 600, wide0 = rw > rh * 1.35;
      const fitW = Math.floor(((wide0 ? rw * .7 - 60 : rw - 2 * clamp(rw * .1, 34, 72) - 16) + 6) / 60), fitH = wide0 ? 0 : Math.floor(((rh - 66) * .78 - 14) / 58);
      const nBars = Math.max(4, Math.min(BARS[L - 1], Math.max(fitW, fitH)));
      const startLen = Math.max(2, finalLen - 3);          // the tune grows one note at a time up to finalLen
      const stepMs = 640 - L * 22;                         // time between notes when the toy plays: 618..420 ms
      const timers = new Set();
      const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
      const nextNote = prev => { let n; do n = irnd(0, nBars - 1); while (n === prev); return n; };   // random every time, never a written tune
      let seq = []; for (let i = 0; i < startLen; i++) seq.push(nextNote(seq[i - 1]));
      let pos = 0, mode = 'watch', wrongs = 0, over = false, idleT = 0, idleReplays = 0, pid = null, pidT = 0;

      const leader = pick(ctx.friends.filter(f => f !== ctx.hero)) || ctx.friends[0] || ctx.hero;
      const wrap = document.createElement('div'); wrap.className = 'copycat-wrap';
      wrap.innerHTML = `<div class="copycat-lights"></div>
        <div class="copycat-stage"><div class="copycat-toys"><div class="copycat-toy lead">${toySVG(leader)}</div><div class="copycat-toy me">${toySVG(ctx.hero)}</div></div>
          <div class="copycat-info"><div class="copycat-say"><span class="copycat-ico">${EAR}</span><span class="copycat-txt">Listen</span></div><div class="copycat-dots"></div></div></div>
        <div class="copycat-xylo wait">${Array.from({ length: nBars }, (_, i) => `<button class="copycat-bar" data-n="${i}" aria-label="Note ${i + 1}" style="--c:${COLS[i]};--h:${Math.round(100 - i * (46 / Math.max(1, nBars - 1)))}%"></button>`).join('')}</div>`;
      ctx.root.appendChild(wrap);
      const xylo = $('.copycat-xylo', wrap), bars = $$('.copycat-bar', wrap), say = $('.copycat-say', wrap), dots = $('.copycat-dots', wrap);
      const lead = $('.copycat-toy.lead', wrap), me = $('.copycat-toy.me', wrap);
      const anim = (el, cls, ms) => { el.classList.remove('bop', 'sad', 'joy', 'bump', 'wob'); void el.offsetWidth; el.classList.add(cls); later(() => el.classList.remove(cls), ms); };
      const setSay = (go, txt) => { say.classList.toggle('go', go); $('.copycat-ico', say).innerHTML = go ? HAND : EAR; $('.copycat-txt', say).textContent = txt; anim(say, 'bump', 350); xylo.classList.toggle('wait', !go); lead.classList.toggle('lit', !go); me.classList.toggle('lit', go); };
      const setDots = k => { if (dots.children.length !== seq.length) dots.innerHTML = seq.map(() => '<i></i>').join(''); [...dots.children].forEach((d, i) => d.classList.toggle('on', i < k)); };
      const hud = () => { ctx.hud.set('Tune', `${seq.length}/${finalLen}`); ctx.hud.hearts(3 - wrongs, 3); };
      const fit = () => {
        const wide = wrap.clientWidth > wrap.clientHeight * 1.35; wrap.classList.toggle('wide', wide); wrap.classList.remove('tall');
        wrap.classList.toggle('big', wide && wrap.clientHeight >= 560);      // tablets: stack the two toys so the stage is as big as the xylophone
        // if upright bars would be too thin to tap, lay the xylophone on its side
        if (!wide && bars[0].getBoundingClientRect().width < 52) wrap.classList.add('tall');
      };
      fit(); hud(); setDots(0);

      function hit(i, byToy) {
        const b = bars[i]; if (!b) return;
        S.note(FREQ[i]); b.classList.add('hit'); later(() => b.classList.remove('hit'), 190);
        const r = b.getBoundingClientRect(), w = wrap.getBoundingClientRect(), nt = document.createElement('span');
        nt.className = 'copycat-note'; nt.innerHTML = NOTE(COLS[i]); nt.style.left = (r.left - w.left + r.width / 2) + 'px'; nt.style.top = (r.top - w.top + 6) + 'px'; nt.style.setProperty('--dx', rnd(-26, 26).toFixed(0) + 'px');
        wrap.appendChild(nt); later(() => nt.remove(), 950);
        anim(byToy ? lead : me, 'bop', 300);
      }
      function playSeq() {
        if (over) return;
        mode = 'watch'; pos = 0; clearTimeout(idleT); timers.delete(idleT); setSay(false, 'Listen'); setDots(0); hud();
        seq.forEach((n, k) => later(() => { hit(n, true); setDots(k + 1); }, 550 + k * stepMs));
        later(() => { mode = 'copy'; setSay(true, 'Your turn!'); setDots(0); armIdle(); }, 550 + seq.length * stepMs + 150);
      }
      function armIdle() {
        clearTimeout(idleT); timers.delete(idleT);
        idleT = later(() => {
          if (mode !== 'copy' || over) return;
          if (++idleReplays >= 4) { end(false); return; }           // nobody playing: finish gently instead of waiting for ever
          playSeq();
        }, 9000);
      }
      function end(win) {
        if (over) return; over = true; mode = 'watch'; clearTimeout(idleT);
        later(() => {
          if (win) ctx.done({ win: true, score: finalLen * 10 - wrongs * 5, stars: wrongs === 0 ? 3 : 2, title: wrongs === 0 ? 'Super ears!' : 'Lovely tune!', sub: `You copied a tune of ${finalLen} notes.` });
          else ctx.done({ win: false, score: Math.max(0, seq.length - 1) * 10, sub: 'Listen once more and have another go!' });
        }, win ? 900 : 700);
      }
      function press(i) {
        S.unlock(); ctx.hud.hint('');
        if (over || i < 0 || i >= nBars) return;
        if (mode !== 'copy') { anim(say, 'bump', 350); return; }
        idleReplays = 0; hit(i, false);
        if (i === seq[pos]) {
          pos++; setDots(pos); armIdle();
          if (pos < seq.length) return;
          mode = 'watch'; clearTimeout(idleT);
          anim(me, 'joy', 700); anim(lead, 'joy', 700);
          if (seq.length >= finalLen) { later(() => S.star(), 250); end(true); return; }
          later(() => { S.star(); seq.push(nextNote(seq[seq.length - 1])); hud(); setDots(0); }, 450);
          later(playSeq, 1100);
        } else {
          mode = 'watch'; clearTimeout(idleT); wrongs++; hud();
          later(() => S.nope(), 160); anim(xylo, 'wob', 450); anim(me, 'sad', 600);
          if (wrongs >= 3) end(false); else later(playSeq, 1100);
        }
      }
      const onDown = e => {
        const b = e.target.closest('.copycat-bar'); S.unlock(); if (!b) return;
        e.preventDefault();
        if (pid !== null && e.pointerType !== 'mouse' && performance.now() - pidT < 1200) return;     // one finger at a time
        pid = e.pointerId; pidT = performance.now(); press(+b.dataset.n);
      };
      const onUp = e => { if (e.pointerId === pid) pid = null; };
      const onKey = e => { const b = e.target.closest('.copycat-bar'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!e.repeat) press(+b.dataset.n); } };
      wrap.addEventListener('pointerdown', onDown); wrap.addEventListener('pointerup', onUp); wrap.addEventListener('pointercancel', onUp); wrap.addEventListener('keydown', onKey);
      later(playSeq, 900);
      return {
        stop() { timers.forEach(clearTimeout); timers.clear(); wrap.removeEventListener('pointerdown', onDown); wrap.removeEventListener('pointerup', onUp); wrap.removeEventListener('pointercancel', onUp); wrap.removeEventListener('keydown', onKey); },
        resize: fit,
        key(e) { if (e.repeat || e.target.closest?.('.copycat-bar')) return; const i = '12345678'.indexOf(e.key); if (i >= 0) press(i); }
      };
    }
  });
})();
