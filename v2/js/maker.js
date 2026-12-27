/* ================= TOY MAKER ================= */
const NAME_A = ['Wib', 'Bop', 'Zig', 'Mop', 'Fizz', 'Tum', 'Pip', 'Dood', 'Snug', 'Bloop', 'Jelly', 'Wonk', 'Tiddle', 'Boff', 'Nim', 'Squee'];
const NAME_B = ['ble', 'sy', 'o', 'kin', 'wick', 'ster', 'bug', 'pop', 'aloo', 'nut', 'bit', 'ling', 'zo', 'kins'];
const sillyName = () => { for (let i = 0; i < 20; i++) { const n = pick(NAME_A) + pick(NAME_B); if (!/^(Tumble|Mopsy|Pipkin|Pipkins|Bopsy|Wibble|Doodlebug|Jellybug|Zigbug|Zigo|Fizzo|Snugbit|Snugling)$/.test(n)) return n; } return 'Bopkin'; };
screens.maker = (() => {
  let tab = 'shape';
  const open = (cat, id) => unlockAt(cat, id) <= state.stars;
  function stage() { $('#mkStage').innerHTML = toySVG(state.hero); $('#mkName').textContent = state.hero.name; }
  function tabs() { $('#mkTabs').innerHTML = TABS.map(([id, label]) => `<button class="mk-tab${id === tab ? ' on' : ''}" data-tab="${id}">${label}</button>`).join(''); }
  function opts() {
    const list = tab === 'color' ? COLORS.map(c => [c.id, c.at]) : PARTS[tab];
    $('#mkOpts').innerHTML = list.map(([id, at]) => {
      const locked = at > state.stars, on = state.hero[tab] === id;
      let inner;
      if (tab === 'color') {
        const c = COLORS.find(c => c.id === id);
        const bg = c.c === 'rainbow' ? 'linear-gradient(135deg,#ff6b6b,#ffd43b,#38d9a9,#4dabf7,#9775fa)' : c.c === 'gold' ? 'linear-gradient(135deg,#fff3bf,#ffd43b,#f59f00)' : c.c;
        inner = `<span class="sw" style="background:${bg}"></span>`;
      } else inner = mini({ ...state.hero, [tab]: id });
      return `<button class="opt${on ? ' on' : ''}${locked ? ' lock' : ''}" data-opt="${id}" aria-label="${(TABS.find(t => t[0] === tab) || [0, tab])[1]}: ${id}${locked ? ', needs ' + at + ' stars' : ''}">${inner}${locked ? `<span class="lk">${ICON.lock}<span>${STAR}${at}</span></span>` : ''}</button>`;
    }).join('');
  }
  function init() {
    $('#mkDice').innerHTML = ICON.dice; $('#mkNewName').innerHTML = ICON.name;
    $('#mkTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; S.tap(); tabs(); opts(); $('#mkOpts').scrollTop = 0; });
    $('#mkOpts').addEventListener('click', e => {
      const b = e.target.closest('[data-opt]'); if (!b) return;
      if (b.classList.contains('lock')) { S.nope(); b.classList.remove('t-wob'); void b.offsetWidth; b.classList.add('t-wob'); { const need = unlockAt(tab, b.dataset.opt) - state.stars; toast(`${STAR} ${need} more star${need === 1 ? '' : 's'} to open!`); } return; }
      state.hero[tab] = b.dataset.opt; state.heroMade = true; save(); S.pop(); stage(); opts(); trick($('#mkStage').firstElementChild);
    });
    $('#mkDice').addEventListener('click', () => {
      for (const [cat] of TABS) {
        const list = (cat === 'color' ? COLORS.map(c => c.id) : PARTS[cat].map(p => p[0])).filter(id => open(cat, id));
        state.hero[cat] = pick(list);
      }
      if (state.hero.eyes === 'one' && state.hero.shape === 'ball') state.hero.eyes = 'big';
      state.hero.name = sillyName(); state.heroMade = true; save(); S.boing(); stage(); opts(); trick($('#mkStage').firstElementChild);
    });
    $('#mkNewName').addEventListener('click', () => { state.hero.name = sillyName(); state.heroMade = true; save(); S.pop(); stage(); });
    $('#mkDone').addEventListener('click', () => { state.heroMade = true; save(); S.win(); confetti(20); const f = window.afterMaker; window.afterMaker = null; if (f) f(); else go('home'); });
  }
  return { init, leave() { setTimeout(() => { if (current !== 'maker' && current !== 'scene' && current !== 'adventure') window.afterMaker = null; }, 0); }, enter() { if (!state.heroMade && state.hero.name === DEFAULT_HERO.name) state.hero.name = sillyName(); stage(); tabs(); opts(); updateStars(); } };
})();


/* ================= TOY SHELF ================= */
screens.shelf = (() => {
  function render() {
    $('#shCount').textContent = `${state.friends.length} of ${FRIENDS.length}`;
    $('#shGrid').innerHTML = FRIENDS.map((f, i) => {
      const has = state.friends.includes(i);
      return `<button class="fr${has ? '' : ' no'}" data-f="${i}">${mini(f)}<span>${has ? f.name : '?'}</span></button>`;
    }).join('');
    const ids = GAME_ORDER.filter(id => !GAMES[id].free);
    $('#lvCount').textContent = `${ids.reduce((n, id) => n + levelOf(id), 0)} of ${ids.reduce((n, id) => n + (GAMES[id].maxLevel || 10), 0)}`;
    $('#shLevels').innerHTML = ids.map(id => `<div class="lvrow">${GAMES[id].icon || ''}<span>${GAMES[id].name}</span><b>Lv ${levelOf(id)}</b></div>`).join('');
  }
  function grownUps() {
    const card = $('#ovCard'); card.className = 'card gcard';
    card.innerHTML = `<h2>For grown-ups</h2>
      <p>Moonlight Toybox has no adverts, no links and no purchases. Progress is saved in this browser only, so it will not follow your child to another device.</p>
      <p>Stars open new toy parts. In the Adventure, your child's toy helps its friends to win back five Moon Pieces. A new toy friend arrives with about every other game won. Each game has ten levels. The speaker button in the story scenes reads them aloud using this device's voice.</p>
      <div class="row"><button class="btn warm" id="gReset">Start again from zero</button><button class="btn go" id="gClose">Close</button></div>
      `;
    $('#overlay').hidden = false;
    $('#gClose').addEventListener('click', closeOverlay);
    let armed = false;
    $('#gReset').addEventListener('click', e => {
      if (!armed) { armed = true; e.currentTarget.textContent = 'Tap again to wipe everything'; return; }
      try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* ignore */ }
      Object.assign(state, { stars: 0, plays: 0, hero: { ...DEFAULT_HERO }, heroMade: false, readAsked: false, friends: [0, 1, 2, 3, 4], treasures: [], best: {}, lv: {}, adv: { area: 0, done: {}, moons: 0, intro: false, ended: false, at: 0, round: 0 } });
      save(); location.reload();
    });
  }
  function init() {
    $('#shGrid').addEventListener('click', e => {
      const b = e.target.closest('.fr'); if (!b) return;
      if (b.classList.contains('no')) { S.nope(); toast('Keep playing to meet this toy!'); return; }
      pick([S.boing, S.giggle])(); trick(b.firstElementChild);
    });
    const g = $('#grownBtn'); let t = 0;
    const stop = () => { clearTimeout(t); g.classList.remove('hold'); };
    g.addEventListener('pointerdown', () => { g.classList.add('hold'); t = setTimeout(() => { stop(); grownUps(); }, 1500); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => g.addEventListener(ev, stop));
    g.addEventListener('contextmenu', e => e.preventDefault());
    g.addEventListener('click', e => { if (e.detail === 0) grownUps(); });
  }
  return { init, enter() { render(); updateStars(); } };
})();
