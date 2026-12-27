/* Dot to Dot: join the numbered dots in order to draw a hidden picture, which then colours in and wobbles to life. */
(() => {
  const K = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const face = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-14" cy="6" r="3.400" fill="#ff8fa3" opacity=".7"/><circle cx="14" cy="6" r="3.400" fill="#ff8fa3" opacity=".7"/><g class="dtd-eyes"><circle cx="-8" cy="-3" r="5.600" fill="#fff" stroke="${INK}" stroke-width="1.600"/><circle cx="8" cy="-3" r="5.600" fill="#fff" stroke="${INK}" stroke-width="1.600"/><circle cx="-7" cy="-2.400" r="2.800" fill="${INK}"/><circle cx="9" cy="-2.400" r="2.800" fill="${INK}"/><circle cx="-6" cy="-3.600" r="1" fill="#fff"/><circle cx="10" cy="-3.600" r="1" fill="#fff"/></g><path d="M-5.500 6q5.500 6 11 0" fill="none" stroke="${INK}" stroke-width="2.200" stroke-linecap="round"/></g>`;
  const ring = (cx, cy, R, r, n) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; return [+(cx + q * Math.cos(a)).toFixed(1), +(cy + q * Math.sin(a)).toFixed(1)]; });
  /* Every picture is our own simple outline on a 100 x 100 sheet: pts in drawing order, two fill colours, and the details that appear when it is finished. */
  const PICS = {
    kite: { ex: [[50, 105]], pts: [[50, 4], [82, 36], [50, 80], [18, 36]], c: ['#ff8787', '#f783ac'],
      art: `<path d="M50 4V80M18 36H82" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M50 80q9 6 0 12t2 12" fill="none" ${K}/><path d="M50 92l-8-4v8zM50 92l8-4v8z" fill="#ffd43b" ${K}/>${face(50, 36, .9)}` },
    house: { pts: [[18, 94], [18, 46], [50, 14], [82, 46], [82, 94]], c: ['#ffe066', '#ffa94d'],
      art: `<rect x="62" y="16" width="10" height="20" rx="2" fill="#e8590c" ${K}/><path d="M18 46L50 14L82 46z" fill="#ff6b6b" ${K}/><path d="M30 39h40M38 30h24" stroke="#fff" stroke-width="2" opacity=".45" stroke-linecap="round"/><path d="M43 94V80a7 7 0 0 1 14 0v14z" fill="#9775fa" ${K}/><circle cx="54" cy="87" r="1.500" fill="#ffd43b"/>${face(50, 62, .9)}` },
    gem: { pts: [[30, 18], [70, 18], [92, 42], [50, 94], [8, 42]], c: ['#74c0fc', '#9775fa'],
      art: `<path d="M8 42H92M30 18L40 42 50 94 60 42 70 18M40 42L50 18L60 42" fill="none" stroke="#fff" stroke-width="2" opacity=".6" stroke-linejoin="round"/><path d="M14 40l16-18" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>${face(50, 58, .8)}` },
    boat: { ex: [[2, 97], [98, 97]], pts: [[6, 62], [46, 62], [46, 12], [76, 62], [96, 62], [76, 90], [24, 90]], c: ['#74c0fc', '#4dabf7'],
      art: `<path d="M46 12L76 62H46z" fill="#fff8ea" ${K}/><path d="M52 30l14 22M52 44l6 10" stroke="#ffd43b" stroke-width="3" stroke-linecap="round"/><path d="M6 62H96L76 90H24z" fill="#ff6b6b" ${K}/><path d="M16 70h70" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/><path d="M46 12l-14 6 14 6z" fill="#ffd43b" ${K}/><path d="M2 96q8-7 16 0t16 0 16 0 16 0 16 0 16 0" fill="none" stroke="#4dabf7" stroke-width="3" stroke-linecap="round"/>${face(50, 78, .7)}` },
    crown: { pts: [[12, 84], [8, 30], [30, 52], [50, 18], [70, 52], [92, 30], [88, 84]], c: ['#ffe066', '#fab005'],
      art: `<path d="M12 84l-1-14h78l-1 14z" fill="#ff922b" ${K}/><circle cx="8" cy="30" r="5" fill="#ff6b6b" ${K}/><circle cx="50" cy="18" r="5.500" fill="#4dabf7" ${K}/><circle cx="92" cy="30" r="5" fill="#38d9a9" ${K}/><circle cx="30" cy="77" r="3" fill="#f783ac"/><circle cx="50" cy="77" r="3" fill="#4dabf7"/><circle cx="70" cy="77" r="3" fill="#38d9a9"/>${face(50, 54, .8)}` },
    fish: { ex: [[2, 8]], pts: [[8, 50], [36, 24], [64, 40], [90, 20], [84, 50], [90, 80], [64, 60], [36, 76]], c: ['#ffa94d', '#ff6b6b'],
      art: `<path d="M44 30v40M54 36v28" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/><path d="M72 40l12-8M72 50h10M72 60l12 8" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/><circle cx="26" cy="44" r="7" fill="#fff" ${K}/><circle cx="24.500" cy="44.500" r="3.400" fill="${INK}"/><circle cx="23.500" cy="43" r="1.100" fill="#fff"/><path d="M14 56q6 5 12 1" fill="none" stroke="${INK}" stroke-width="2.200" stroke-linecap="round"/><circle cx="33" cy="56" r="3" fill="#ff8fa3" opacity=".7"/><g fill="none" stroke="#74c0fc" stroke-width="2"><circle cx="6" cy="30" r="3.500"/><circle cx="12" cy="18" r="2.500"/><circle cx="4" cy="10" r="1.800"/></g>` },
    rocket: { ex: [[50, 95]], pts: [[50, 4], [68, 30], [68, 66], [86, 92], [62, 82], [38, 82], [14, 92], [32, 66], [32, 30]], c: ['#f8f9fa', '#ced4da'],
      art: `<path d="M44 82q6 24 12 0z" fill="#ff922b" ${K}/><path d="M47 82q3 12 6 0z" fill="#ffe066"/><path d="M50 4L68 30H32z" fill="#ff6b6b" ${K}/><path d="M68 66L86 92 62 82z" fill="#ff6b6b" ${K}/><path d="M32 66L14 92 38 82z" fill="#ff6b6b" ${K}/><circle cx="50" cy="45" r="10" fill="#74c0fc" ${K}/><path d="M44 42a7 7 0 0 1 7-4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M32 60h36" stroke="#9775fa" stroke-width="4"/>${face(50, 70, .55)}` },
    star: { pts: ring(50, 52, 47, 21, 5), c: ['#ffe066', '#fcc419'],
      art: `<path d="M34 34l8-14" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>${face(50, 54, 1)}` },
    pine: { ex: [[50, -7]], pts: [[50, 4], [80, 36], [62, 36], [90, 66], [60, 66], [60, 94], [40, 94], [40, 66], [10, 66], [38, 36], [20, 36]], c: ['#69db7c', '#2f9e44'],
      art: `<path d="M40 66h20v28H40z" fill="#a9703c" ${K}/><circle cx="40" cy="30" r="3.500" fill="#ff6b6b"/><circle cx="62" cy="56" r="3.500" fill="#ffd43b"/><circle cx="32" cy="56" r="3.500" fill="#4dabf7"/><circle cx="58" cy="28" r="3" fill="#f783ac"/><path d="M50 -6l2.500 5 5.500.6-4 4 1 5.400-5-2.700-5 2.700 1-5.400-4-4 5.500-.6z" fill="#ffd43b" ${K}/>${face(50, 50, .7)}` },
    teapot: { ex: [[101, 2]], pts: [[38, 30], [50, 16], [62, 30], [76, 40], [96, 32], [82, 62], [74, 88], [26, 88], [20, 64], [4, 58], [6, 36], [24, 40]], c: ['#faa2c1', '#e64980'],
      art: `<ellipse cx="14" cy="50" rx="4.500" ry="6.500" fill="#fff8ea" ${K}/><path d="M24 40Q50 30 76 40" fill="none" ${K}/><circle cx="50" cy="16" r="5" fill="#ffd43b" ${K}/><circle cx="34" cy="76" r="3" fill="#fff" opacity=".6"/><circle cx="66" cy="78" r="3.500" fill="#fff" opacity=".6"/><circle cx="60" cy="46" r="2.500" fill="#fff" opacity=".6"/><path d="M92 24q-4-6 0-11t0-11M100 26q-3-5 0-9" fill="none" stroke="#adb5bd" stroke-width="2.500" stroke-linecap="round"/>${face(48, 60, .9)}` },
    butterfly: { ex: [[50, 3]], pts: [[50, 30], [70, 10], [92, 20], [88, 46], [72, 52], [90, 66], [78, 90], [50, 70], [22, 90], [10, 66], [28, 52], [12, 46], [8, 20], [30, 10]], c: ['#b197fc', '#f783ac'],
      art: `<circle cx="74" cy="30" r="9" fill="#ffd43b" ${K}/><circle cx="26" cy="30" r="9" fill="#ffd43b" ${K}/><circle cx="74" cy="72" r="6.500" fill="#74c0fc" ${K}/><circle cx="26" cy="72" r="6.500" fill="#74c0fc" ${K}/><path d="M48 24q-6-16-16-18M52 24q6-16 16-18" fill="none" ${K}/><circle cx="32" cy="6" r="2.500" fill="${INK}"/><circle cx="68" cy="6" r="2.500" fill="${INK}"/><rect x="43" y="22" width="14" height="52" rx="7" fill="#7048e8" ${K}/><path d="M44 50h12M44 60h12" stroke="${INK}" stroke-width="1.600" opacity=".5"/>${face(50, 36, .42)}` },
    plane: { pts: [[50, 2], [60, 28], [96, 42], [96, 62], [62, 56], [61, 76], [78, 94], [50, 98], [22, 94], [39, 76], [38, 56], [4, 62], [4, 42], [40, 28]], c: ['#74c0fc', '#339af0'],
      art: `<ellipse cx="50" cy="23" rx="4.500" ry="6" fill="#fff8ea" ${K}/><path d="M68 40v14M80 45v12M32 40v14M20 45v12" stroke="#fff" stroke-width="3.500" opacity=".6" stroke-linecap="round"/><path d="M50 78v16" stroke="#ff6b6b" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="2" r="3.500" fill="#ff6b6b" ${K}/>${face(50, 44, .6)}` },
    castle: { ex: [[50, 0], [101, 9]], pts: [[2, 94], [2, 22], [21, 22], [21, 40], [40, 40], [40, 22], [60, 22], [60, 40], [79, 40], [79, 22], [98, 22], [98, 94], [62, 94], [62, 68], [38, 68], [38, 94]], c: ['#d0bfff', '#9775fa'],
      art: `<path d="M38 94V74a12 12 0 0 1 24 0v20z" fill="#a9703c" ${K}/><path d="M50 64v30" stroke="${INK}" stroke-width="1.600" opacity=".6"/><path d="M2 58h96M2 80h36M62 80h36" stroke="#fff" stroke-width="2" opacity=".35"/><rect x="7.500" y="40" width="8" height="12" rx="4" fill="#ffe066" ${K}/><rect x="84.500" y="40" width="8" height="12" rx="4" fill="#ffe066" ${K}/><path d="M11.500 22V4l12 5-12 5M88.500 22V4l12 5-12 5M50 22V0l12 5-12 5" fill="#ff6b6b" ${K}/>${face(50, 50, .7)}` },
    robot: { ex: [[50, -6]], pts: [[36, 4], [64, 4], [64, 24], [97, 24], [97, 44], [77, 44], [77, 96], [59, 96], [59, 76], [41, 76], [41, 96], [23, 96], [23, 44], [3, 44], [3, 24], [36, 24]], c: ['#63e6be', '#12b886'],
      art: `<path d="M50 4v-6" ${K}/><circle cx="50" cy="-3" r="3" fill="#ff6b6b" ${K}/><rect x="39" y="7" width="22" height="14" rx="4" fill="#fff8ea" ${K}/><circle cx="45" cy="13" r="2.400" fill="${INK}"/><circle cx="55" cy="13" r="2.400" fill="${INK}"/><path d="M46 17.500q4 3 8 0" fill="none" stroke="${INK}" stroke-width="1.600" stroke-linecap="round"/><rect x="36" y="40" width="28" height="22" rx="4" fill="#fff8ea" ${K}/><circle cx="43" cy="48" r="3" fill="#ff6b6b"/><circle cx="50" cy="48" r="3" fill="#ffd43b"/><circle cx="57" cy="48" r="3" fill="#4dabf7"/><path d="M41 56h18" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><circle cx="3" cy="34" r="5" fill="#ffd43b" ${K}/><circle cx="97" cy="34" r="5" fill="#ffd43b" ${K}/><path d="M23 88h18M59 88h18" stroke="#fff" stroke-width="3" opacity=".5"/>` },
    sun: { pts: ring(50, 50, 47, 32, 10), c: ['#ffe066', '#ff922b'],
      art: `<circle cx="50" cy="50" r="27" fill="#fff3bf" ${K}/>${face(50, 51, 1.050)}` }
  };
  /* Spread every outline over the whole sheet: the dots fill 0..100 (uniform scale, so faces stay round); `ex` marks art that pokes out past the dots. */
  function fitPts(p) {
    const all = p.pts.concat(p.ex || []), mm = (a, k) => [Math.min(...a.map(q => q[k])), Math.max(...a.map(q => q[k]))];
    const [x0, x1] = mm(p.pts, 0), [y0, y1] = mm(p.pts, 1), [ax0, ax1] = mm(all, 0), [ay0, ay1] = mm(all, 1);
    const s = Math.min(100 / (x1 - x0), 100 / (y1 - y0), 112 / (ax1 - ax0), 112 / (ay1 - ay0), 1.250);
    let tx = 50 - (ax0 + ax1) / 2 * s, ty = 50 - (ay0 + ay1) / 2 * s;
    tx = clamp(tx, -x0 * s, 100 - x1 * s); ty = clamp(ty, -y0 * s, 100 - y1 * s);
    const pts = p.pts.map(q => [+(q[0] * s + tx).toFixed(1), +(q[1] * s + ty).toFixed(1)]);
    let gap = 1e9; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) gap = Math.min(gap, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
    return { pts, gap, tf: `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})` };
  }
  const FIT = {}; for (const k in PICS) FIT[k] = fitPts(PICS[k]);
  const MG = 9, VB = 100 + MG * 2;                                       // sheet margin and size in picture units
  const SETS = [['kite', 'house', 'gem'], ['house', 'gem', 'boat', 'crown'], ['boat', 'crown', 'fish'], ['crown', 'fish', 'rocket'], ['fish', 'rocket', 'star'], ['rocket', 'star', 'pine'],
    ['pine', 'teapot', 'butterfly'], ['teapot', 'butterfly', 'plane'], ['plane', 'castle', 'robot'], ['castle', 'robot', 'sun']];
  const picSVG = (p, gid, cls = '', tf = '') => `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.c[0]}"/><stop offset="1" stop-color="${p.c[1]}"/></linearGradient><polygon class="${cls}" transform="${tf}" points="${p.pts.map(q => q.join(',')).join(' ')}" fill="url(#${gid})" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/>`;
  const CRAYON = (c, d) => `<g transform="${d}"><rect x="0" y="0" width="64" height="13" rx="3" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M64 1.500l13 5-13 5z" fill="${c}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><rect x="12" y="0" width="26" height="13" fill="#fff" opacity=".35"/><path d="M2 3.500h58" stroke="#fff" stroke-width="2" opacity=".4"/></g>`;
  const CSS = `
  .dtd{position:absolute;inset:0;overflow:hidden;touch-action:none;font-family:var(--display);
    background:radial-gradient(ellipse at 50% 34%,rgba(255,233,168,.34) 0,rgba(255,233,168,0) 62%),repeating-linear-gradient(90deg,rgba(0,0,0,0) 0 118px,rgba(0,0,0,.16) 118px 121px),linear-gradient(#3b3187,#211b52)}
  .dtd-deco{position:absolute;pointer-events:none;opacity:.95;filter:drop-shadow(0 5px 0 rgba(15,12,46,.35))}
  .dtd-paper{position:absolute;border-radius:16px;background:#fff8ea;box-shadow:0 8px 0 rgba(15,12,46,.3),0 18px 26px rgba(15,12,46,.4);
    background-image:radial-gradient(circle,rgba(34,28,77,.1) 0 1.300px,transparent 1.700px);background-size:22px 22px}
  .dtd-paper::before{content:'';position:absolute;inset:0;border-radius:16px;background:#ffe9c2;transform:rotate(-2.500deg);z-index:-1;box-shadow:0 6px 0 rgba(15,12,46,.25)}
  .dtd-paper::after{content:'';position:absolute;left:50%;top:-9px;width:74px;height:22px;margin-left:-37px;border-radius:5px;background:rgba(255,212,59,.85);transform:rotate(-3deg);box-shadow:0 2px 0 rgba(15,12,46,.2)}
  .dtd-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;touch-action:none}
  .dtd-svg.out{transition:transform .3s ease-in,opacity .3s;transform:translateX(-60%) rotate(-12deg);opacity:0}
  .dtd-svg.in{animation:dtd-in .4s cubic-bezier(.3,1.4,.5,1)}
  @keyframes dtd-in{from{transform:translateX(60%) rotate(10deg);opacity:0}}
  .dtd-fill,.dtd-art{opacity:0;transition:opacity .55s}
  .dtd-pic{transform-box:fill-box;transform-origin:50% 60%}
  .dtd-svg.done .dtd-fill,.dtd-svg.done .dtd-art{opacity:1}
  .dtd-svg.done .dtd-pic{animation:dtd-alive 1s .15s cubic-bezier(.3,1.3,.5,1),dtd-bob 1.200s 1.150s ease-in-out infinite alternate}
  @keyframes dtd-alive{0%{transform:scale(1)}18%{transform:scale(1.12,.88)}36%{transform:scale(.92,1.1) rotate(-7deg)}54%{transform:scale(1.06,.96) rotate(6deg)}72%{transform:rotate(-4deg)}100%{transform:none}}
  @keyframes dtd-bob{to{transform:translateY(-2.500%) rotate(2deg)}}
  .dtd-eyes{transform-box:fill-box;transform-origin:center;animation:blink 3.400s infinite}
  .dtd-seg{stroke:${INK};stroke-width:2.600;stroke-linecap:round;transition:stroke-dashoffset .22s ease-out}
  .dtd-rub{stroke:#ff6b6b;stroke-width:2;stroke-linecap:round;stroke-dasharray:1 4;opacity:0}
  .dtd-rub.on{opacity:.9}
  .dtd-svg.done .dtd-dots,.dtd-svg.done .dtd-rub{opacity:0;transition:opacity .4s}
  .dtd-dot{transform-box:fill-box;transform-origin:center}
  .dtd-dot .core{fill:${INK};stroke:#fff8ea;stroke-width:1;transition:fill .2s}
  .dtd-dot text{fill:#fff;font:800 6px var(--display);text-anchor:middle;pointer-events:none}
  .dtd-dot .halo{fill:#ff6b6b;opacity:0;transform-box:fill-box;transform-origin:center}
  .dtd-dot.hit .core{fill:#20c997}
  .dtd-dot.hit{animation:dtd-hit .3s}
  .dtd-dot.next .core{fill:#f03e3e}
  .dtd-dot.next .halo{animation:dtd-halo 1s ease-out infinite}
  .dtd-dot.no{animation:dtd-no .45s}
  @keyframes dtd-hit{50%{transform:scale(1.5)}}
  @keyframes dtd-halo{0%{transform:scale(.6);opacity:.6}100%{transform:scale(1.25);opacity:0}}
  @keyframes dtd-no{20%{transform:translateX(-18%) rotate(-14deg)}45%{transform:translateX(16%) rotate(12deg)}70%{transform:translateX(-10%)}}
  .dtd-pen{position:absolute;left:0;top:0;width:46px;height:46px;pointer-events:none;z-index:4;transition:transform .16s ease-out;filter:drop-shadow(0 4px 0 rgba(15,12,46,.25));opacity:0}
  .dtd-pen.on{opacity:1}
  .dtd-pen.fast{transition:none}
  .dtd-toy{position:absolute;pointer-events:none;transform-origin:50% 90%}
  .dtd-frames{position:absolute;display:flex;gap:10px;align-items:center;justify-content:center;pointer-events:none}
  .dtd-frame{position:relative;flex:none;border-radius:14px;background:linear-gradient(#fff8ea,#ffe9c2);box-shadow:0 5px 0 rgba(15,12,46,.3),inset 0 0 0 4px #c98b4a,inset 0 0 0 6px rgba(255,255,255,.6);display:grid;place-items:center;transform:rotate(-3deg)}
  .dtd-frame:nth-child(2n){transform:rotate(3deg)}
  .dtd-frame svg{width:74%;height:74%;overflow:visible}
  .dtd-frame .q{font:800 30px var(--display);color:#d9b88c}
  .dtd-frame.got svg{animation:dtd-got .5s cubic-bezier(.3,1.6,.5,1)}
  @keyframes dtd-got{from{transform:scale(0) rotate(-40deg)}}
  .dtd-prog{position:absolute;top:10px;left:0;right:0;display:flex;justify-content:center;gap:6px;pointer-events:none;z-index:6}
  .dtd-prog svg{width:28px;height:28px;fill:rgba(27,23,64,.7);stroke:rgba(255,255,255,.35);stroke-width:1.500;stroke-linejoin:round}
  .dtd-prog svg.on{fill:#ffd43b;stroke:#c99700;animation:dtd-hit .4s}
  .dtd-prog svg.now{stroke:#fff;stroke-width:2.200}
  .dtd-fx{position:absolute;inset:0;pointer-events:none;z-index:10}
  .dtd-p{position:absolute;pointer-events:none}
  `;
  registerGame({
    id: 'dots', name: 'Dot to Dot', color: '#4dabf7', maxLevel: 10, hint: 'Join the dots in order!',
    icon: `<svg viewBox="0 0 48 48"><path d="M24 6l5 12 13 1-10 9 3 13-11-7-11 7 3-13L6 19l13-1z" fill="#fff8ea" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-dasharray="1 7" stroke-linecap="round"/><g fill="${INK}"><circle cx="24" cy="6" r="4"/><circle cx="42" cy="19" r="4"/><circle cx="35" cy="41" r="4"/><circle cx="13" cy="41" r="4"/><circle cx="6" cy="19" r="4"/></g></svg>`,
    start(ctx) {
      const L = clamp(ctx.level | 0 || 1, 1, 10);
      const step = L >= 8 ? 2 : 1;                                        // count in 2s from level 8
      const hintWait = L <= 3 ? 0 : 1000 + (L - 3) * 1000;                // how long before the next dot starts to pulse
      const nPics = L >= 8 ? 2 : 3;
      const names = (() => { const s = SETS[L - 1]; const keep = shuffle(s).slice(0, nPics); return s.filter(n => keep.includes(n)); })();
      const timers = new Set(); let dead = false, over = false;
      const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
      const wrap = document.createElement('div'); wrap.className = 'dtd';
      wrap.innerHTML = `<style>${CSS}</style>
        <svg class="dtd-deco" style="left:-12px;bottom:10px;width:150px;height:110px" viewBox="0 0 150 110">${CRAYON('#ff6b6b', 'translate(14 80) rotate(-24)')}${CRAYON('#38d9a9', 'translate(30 96) rotate(-6)')}</svg>
        <svg class="dtd-deco" style="right:-10px;top:70px;width:120px;height:100px" viewBox="0 0 120 100">${CRAYON('#ffd43b', 'translate(34 14) rotate(32)')}${CRAYON('#9775fa', 'translate(16 40) rotate(12)')}</svg>
        <div class="dtd-toy">${toySVG(ctx.hero || FRIENDS[0], { shadow: true })}</div>
        <div class="dtd-frames">${names.map(() => `<div class="dtd-frame"><span class="q">?</span></div>`).join('')}</div>
        <div class="dtd-paper"><svg class="dtd-svg" viewBox="${-MG} ${-MG} ${VB} ${VB}"></svg></div>
        <svg class="dtd-pen" viewBox="0 0 46 46"><path d="M3 43l3-12L30 7l9 9L15 40z" fill="#ffd43b" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M30 7l4-4a3 3 0 0 1 4 0l5 5a3 3 0 0 1 0 4l-4 4z" fill="#f783ac" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M3 43l3-12 9 9z" fill="#ffe9c2" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M3 43l1.500-6 4.500 4.500z" fill="${INK}"/></svg>
        <div class="dtd-prog">${names.map(() => `<svg viewBox="0 0 24 24"><path d="${STAR_PATH}"/></svg>`).join('')}</div><div class="dtd-fx"></div>`;
      ctx.root.appendChild(wrap);
      const q = s => wrap.querySelector(s);
      const paper = q('.dtd-paper'), svg = q('.dtd-svg'), pen = q('.dtd-pen'), elToy = q('.dtd-toy'), elFrames = q('.dtd-frames'), fx = q('.dtd-fx');
      const stars = [...wrap.querySelectorAll('.dtd-prog svg')], frames = [...wrap.querySelectorAll('.dtd-frame')];
      let W = 0, H = 0, box = 300, px = 0, py = 0, R = 5, pi = 0, pic = null, fit = null, dots = [], cur = -1, mistakes = 0, busy = true, ptr = null, hintTok = 0, idleTok = 0;

      function layout() {
        const r = wrap.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(200, r.height);
        const top = 56, land = W > H * 1.2;
        if (land) {
          const top2 = H >= 560 ? top + 14 : top;                       // tablets have room to keep the sheet clear of the hint bubble
          box = Math.min(H - top2 - 8, W * .64, 760); px = (W - box) / 2; py = top2 + (H - top2 - 6 - box) / 2;
          const col = px - 16, tw = Math.max(40, Math.min(col - 20, 190, (H - top - 20) / 1.11 * .8));
          elToy.style.cssText = `left:${(px - tw) / 2}px;top:${H - 14 - tw * 1.11}px;width:${tw}px`;
          const fs = clamp(Math.max(Math.min((col - 10) / frames.length - 10, (H - top) * .5, box * .36), Math.min(col - 24, (H - top - 8) / frames.length - 14)), 40, 150);   // side by side, or stacked if that is bigger
          elFrames.style.cssText = `left:${px + box + 8}px;top:${top}px;width:${col}px;height:${H - top - 8}px;flex-wrap:wrap;align-content:center`;
          frames.forEach(f => { f.style.width = f.style.height = fs + 'px'; });
        } else {
          box = Math.min(W - 16, H - top - clamp(H * .16, 78, 110), 760); px = (W - box) / 2;
          const band0 = H - top - box - 22, push = clamp(band0 - 130, 0, 24), band = band0 - push; py = top + 8 + push + Math.max(0, (band - 240) / 2);   // push: keep the sheet clear of the hint bubble when there is room
          const bh = Math.min(band, 240), by = py + box + 14, tw = Math.max(40, Math.min(bh / 1.11, W * .3, 190));
          const fs = clamp(Math.min((W - tw - 40) / frames.length - 10, bh - 14), 40, 150), tot = tw + 14 + frames.length * (fs + 10), x0 = Math.max(8, (W - tot) / 2);
          elToy.style.cssText = `left:${x0}px;top:${by + (bh - tw * 1.11) / 2}px;width:${tw}px`;
          elFrames.style.cssText = `left:${x0 + tw + 14}px;top:${by}px;height:${bh}px`;
          frames.forEach(f => { f.style.width = f.style.height = fs + 'px'; });
        }
        paper.style.cssText = `left:${px}px;top:${py}px;width:${box}px;height:${box}px`;
        // dots are at least 44 px across on a phone and bigger on a tablet; never so big that two of this picture's dots could touch
        const sc = box / VB; R = Math.min(clamp(box * .06, 22, 30), ((fit ? fit.gap : 99) * sc - 3) / 2) / sc;
        for (const d of dots) { d.core.setAttribute('r', R); d.halo.setAttribute('r', R * 1.700); d.txt.style.fontSize = (String(d.label).length > 1 ? R * 1.150 : R * 1.400) + 'px'; }
        movePen(true);
      }
      const toUnits = e => { const r = paper.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * VB - MG, (e.clientY - r.top) / r.height * VB - MG]; };
      const toPx = (x, y) => [px + (x + MG) / VB * box, py + (y + MG) / VB * box];
      function movePen(fast, at) {
        const p = at || (cur >= 0 ? dots[cur] : dots[0]); if (!p) return;
        const [x, y] = toPx(p.x, p.y);
        pen.classList.toggle('fast', !!fast); pen.style.transform = `translate(${x - 3}px,${y - 43}px)`;
      }
      function burst(x, y, n, cols, size = 10, dist = 50) {
        for (let i = 0; i < n; i++) {
          const p = document.createElement('i'), a = rnd(0, 6.283), d = rnd(dist * .35, dist), s = rnd(size * .5, size), starry = i % 2;
          p.className = 'dtd-p'; p.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${pick(cols)};${starry ? 'clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)' : 'border-radius:50%'}`; fx.appendChild(p);
          if (!p.animate) { later(() => p.remove(), 500); continue; }
          p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2) rotate(${rnd(-200, 200)}deg)`, opacity: 0 }], { duration: rnd(450, 800), easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
        }
      }
      const restart = (el, cls) => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); };

      function build() {
        pic = PICS[names[pi]]; fit = FIT[names[pi]]; cur = -1; ptr = null;
        svg.setAttribute('class', 'dtd-svg in');
        svg.innerHTML = `<g class="dtd-pic">${picSVG(pic, 'dtd-g', 'dtd-fill', fit.tf)}<g class="dtd-lines"></g><g class="dtd-art" transform="${fit.tf}">${pic.art}</g></g><line class="dtd-rub"/>
          <g class="dtd-dots">${fit.pts.map((p, i) => `<g transform="translate(${p[0]} ${p[1]})"><g class="dtd-dot"><circle class="halo" r="10"/><circle class="core" r="5"/><text dy=".36em">${(i + 1) * step}</text></g></g>`).join('')}</g>`;
        const els = [...svg.querySelectorAll('.dtd-dot')];
        dots = fit.pts.map((p, i) => ({ x: p[0], y: p[1], label: (i + 1) * step, el: els[i], core: els[i].querySelector('.core'), halo: els[i].querySelector('.halo'), txt: els[i].querySelector('text') }));
        stars.forEach((s, i) => s.classList.toggle('now', i === pi));
        layout(); pen.classList.remove('on');
        if (pi === 0 && dots[0] && toPx(dots[0].x, dots[0].y)[1] - R * box / VB < 96) later(() => ctx.hud.hint(''), 2200);   // the hint bubble sits over the first dot: do not leave it there long
        S.whoosh(); armHint(true);
        later(() => { busy = false; }, 300);
      }
      /* the next dot pulses at once on low levels, and only after a wait on higher ones (so nobody is ever stuck) */
      function armHint(first) {
        const tok = ++hintTok, nx = dots[cur + 1];
        for (const d of dots) d.el.classList.remove('next');
        if (!nx) return;
        if (hintWait === 0 || (first && L <= 6)) nx.el.classList.add('next');
        else later(() => { if (tok === hintTok && !busy) nx.el.classList.add('next'); }, first ? Math.min(hintWait, 2500) : hintWait);
      }
      const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047];
      function connect(i) {
        const d = dots[i], prev = dots[i - 1];
        cur = i; d.el.classList.remove('next'); restart(d.el, 'hit');
        if (prev) seg(prev, d);
        const [x, y] = toPx(d.x, d.y);
        burst(x, y, 5, ['#ffd43b', '#38d9a9', '#fff'], 8, 30);
        S.tone(SCALE[i % SCALE.length], .16, 'triangle', .17);
        if (typeof speak === 'function') speak(String(d.label));
        pen.classList.add('on'); if (!ptr) movePen(false);
        if (i === dots.length - 1) finish(); else armHint(false);
      }
      function seg(a, b) {
        const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'), len = Math.hypot(b.x - a.x, b.y - a.y);
        ln.setAttribute('class', 'dtd-seg'); ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y); ln.setAttribute('x2', b.x); ln.setAttribute('y2', b.y);
        ln.style.strokeDasharray = len; ln.style.strokeDashoffset = len; svg.querySelector('.dtd-lines').appendChild(ln);
        void ln.getBoundingClientRect(); ln.style.strokeDashoffset = 0;
      }
      function finish() {
        busy = true; ptr = null; hintTok++;
        const rub = svg.querySelector('.dtd-rub'); rub.classList.remove('on');
        later(() => { seg(dots[dots.length - 1], dots[0]); movePen(false, dots[0]); }, 180);
        later(() => {
          svg.classList.remove('in'); svg.classList.add('done'); pen.classList.remove('on');
          S.star(); [523, 659, 784, 1047].forEach((f, k) => S.tone(f, .2, 'triangle', .14, .1 + k * .09));
          burst(px + box / 2, py + box / 2, 26, PALETTE, 14, box * .55);
          restart(elToy, 't-jump'); stars[pi].classList.remove('now'); stars[pi].classList.add('on');
        }, 480);
        later(() => {
          const f = frames[pi]; f.innerHTML = `<svg viewBox="${-MG} ${-MG} ${VB} ${VB}">${picSVG(pic, 'dtd-f' + pi, '', fit.tf)}<g transform="${fit.tf}">${pic.art}</g></svg>`; f.classList.add('got'); S.pop();
          const r = f.getBoundingClientRect(), w = wrap.getBoundingClientRect(); burst(r.left - w.left + r.width / 2, r.top - w.top + r.height / 2, 8, ['#ffd43b', '#fff'], 8, 40);
        }, 1700);
        later(() => {
          pi++;
          if (pi >= names.length) { if (!over) { over = true; ctx.done({ win: true, score: Math.max(0, 100 - mistakes * 5), stars: mistakes <= 2 ? 3 : 2 }); } return; }
          svg.classList.add('out'); later(build, 320);
        }, 2500);
      }
      function nearest(u) { let best = -1, bd = 1e9; dots.forEach((d, i) => { const k = Math.hypot(d.x - u[0], d.y - u[1]); if (k < bd) { bd = k; best = i; } }); return [best, bd]; }
      function tryAt(u, tap) {
        const nx = dots[cur + 1]; if (!nx) return;
        const sc = box / VB, hitR = Math.max(R * 1.300, 28 / sc), dn = Math.hypot(nx.x - u[0], nx.y - u[1]), [bi, bd] = nearest(u);
        if (tap ? (dn <= hitR && dn <= bd + R * 1.200) : dn <= Math.max(R * 1.100, 20 / sc)) { connect(cur + 1); return; }
        if (tap && bi > cur + 1 && bd <= R * 1.150) {            // a clear tap on a dot that is not next: gentle wobble, try again
          mistakes++; S.nope(); restart(dots[bi].el, 'no'); restart(elToy, 't-wob');
          if (L > 3) { const tok = hintTok; later(() => { if (tok === hintTok && !busy) nx.el.classList.add('next'); }, 900); }
        }
      }
      function rubber(u) {
        const rub = svg.querySelector('.dtd-rub'); if (!rub || cur < 0) return;
        const a = dots[cur]; rub.setAttribute('x1', a.x); rub.setAttribute('y1', a.y); rub.setAttribute('x2', u[0]); rub.setAttribute('y2', u[1]); rub.classList.add('on');
        pen.classList.add('fast'); const [x, y] = toPx(u[0], u[1]); pen.style.transform = `translate(${x - 3}px,${y - 43}px)`;
      }
      const onDown = e => {
        if (busy || ptr != null) return;
        S.unlock(); e.preventDefault(); ptr = e.pointerId;
        try { paper.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
        const u = toUnits(e); tryAt(u, true); if (!busy && ptr != null) rubber(u);
      };
      const onMove = e => { if (busy || e.pointerId !== ptr) return; const u = toUnits(e); tryAt(u, false); if (!busy && ptr != null) rubber(u); };
      const onUp = e => {
        if (e.pointerId !== ptr) return; ptr = null;
        try { paper.releasePointerCapture(e.pointerId); } catch (err) { /* fine */ }
        const rub = svg.querySelector('.dtd-rub'); if (rub) rub.classList.remove('on');
        if (!busy) movePen(false);
      };
      paper.addEventListener('pointerdown', onDown); paper.addEventListener('pointermove', onMove);
      paper.addEventListener('pointerup', onUp); paper.addEventListener('pointercancel', onUp); paper.addEventListener('lostpointercapture', onUp);
      build();
      return {
        stop() { dead = true; ptr = null; for (const id of timers) clearTimeout(id); timers.clear(); },
        resize() { if (!dead) layout(); }
      };
    }
  });
})();
