/* ================= Adventure world: painters and area data ================= */
/* Design space is 600 units tall; the ground line sits at GROUND. Props are [type, x, heightAboveGround, a, b, colour, extra]. */
const GROUND = 470;
const Paint = {
  box(g, x, y, w, h, c, o = {}) {
    const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, mix(c, '#ffffff', .22)); gr.addColorStop(.35, c); gr.addColorStop(1, mix(c, INK, .4));
    rrect(g, x, y, w, h, o.r == null ? Math.min(w, h) * .12 : o.r); g.fillStyle = gr; g.fill();
    g.lineWidth = Math.max(1.5, Math.min(w, h) * .03); g.strokeStyle = mix(c, INK, .55); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.16)'; rrect(g, x + w * .08, y + h * .05, w * .84, Math.max(2, h * .08), 3); g.fill();
    if (o.bands) { g.fillStyle = 'rgba(255,248,234,.75)'; g.fillRect(x + w * .12, y + h * .2, w * .76, h * .06); g.fillRect(x + w * .12, y + h * .72, w * .76, h * .06); }
    if (o.letter) { g.fillStyle = 'rgba(255,248,234,.9)'; g.font = `800 ${Math.round(Math.min(w, h) * .6)}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.letter, x + w / 2, y + h * .56); g.textBaseline = 'alphabetic'; }
  },
  ball(g, x, y, r, c, a = 1) {
    const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); gr.addColorStop(0, mix(c, '#ffffff', .6)); gr.addColorStop(.45, c); gr.addColorStop(1, mix(c, INK, .5));
    g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1;
  },
  pole(g, x, y, w, h, c, r = 6) {
    const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, mix(c, INK, .25)); gr.addColorStop(.3, mix(c, '#ffffff', .25)); gr.addColorStop(1, mix(c, INK, .5));
    rrect(g, x, y, w, h, r); g.fillStyle = gr; g.fill();
  },
  hill(g, x, y, w, h, c) {
    const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, mix(c, '#ffffff', .16)); gr.addColorStop(1, mix(c, INK, .35));
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * .2, y - h * 1.3, x + w * .8, y - h * 1.3, x + w, y); g.closePath(); g.fill();
  },
  blade(g, x, y, h, lean, c) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x - h * .09, y); g.quadraticCurveTo(x + lean * .4, y - h * .6, x + lean, y - h); g.quadraticCurveTo(x + lean * .5 + h * .1, y - h * .5, x + h * .09, y); g.closePath(); g.fill();
  },
  glow(g, x, y, r, c, a = .5) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
  },
  win(g, x, y, s) {          // a tall window with the moon, x/y = bottom-left
    const w = 230 * s, h = 300 * s, top = y - h;
    Paint.box(g, x - 12 * s, top - 12 * s, w + 24 * s, h + 24 * s, '#6b5cd6', { r: 18 * s });
    const gr = g.createLinearGradient(0, top, 0, y); gr.addColorStop(0, '#070520'); gr.addColorStop(1, '#1d1a52');
    rrect(g, x, top, w, h, 10 * s); g.fillStyle = gr; g.fill();
    Paint.glow(g, x + w * .62, top + h * .34, 110 * s, '#ffe9a8', .45);
    Paint.ball(g, x + w * .62, top + h * .34, 38 * s, '#ffe9a8');
    g.strokeStyle = '#6b5cd6'; g.lineWidth = 10 * s; g.beginPath(); g.moveTo(x + w / 2, top); g.lineTo(x + w / 2, y); g.moveTo(x, top + h / 2); g.lineTo(x + w, top + h / 2); g.stroke();
    g.fillStyle = '#ff6b6b'; g.beginPath(); g.moveTo(x - 20 * s, top - 14 * s); g.quadraticCurveTo(x + 20 * s, top + h * .5, x - 44 * s, y + 10 * s); g.lineTo(x + 26 * s, y + 10 * s); g.quadraticCurveTo(x + 60 * s, top + h * .4, x + 40 * s, top - 14 * s); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(x + w + 20 * s, top - 14 * s); g.quadraticCurveTo(x + w - 20 * s, top + h * .5, x + w + 44 * s, y + 10 * s); g.lineTo(x + w - 26 * s, y + 10 * s); g.quadraticCurveTo(x + w - 60 * s, top + h * .4, x + w - 40 * s, top - 14 * s); g.closePath(); g.fill();
  },
  beam(g, x, y, s) {         // moonlight shaft falling to the floor
    const gr = g.createLinearGradient(x, y - 300 * s, x - 200 * s, y); gr.addColorStop(0, 'rgba(255,233,168,.22)'); gr.addColorStop(1, 'rgba(255,233,168,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - 320 * s); g.lineTo(x + 230 * s, y - 320 * s); g.lineTo(x + 120 * s, y + 130 * s); g.lineTo(x - 330 * s, y + 130 * s); g.closePath(); g.fill();
  },
  rocket(g, x, y, s, t = 0) {   // standing toy rocket, x = centre, y = base
    g.fillStyle = '#ff6b6b'; g.beginPath(); g.moveTo(x - 54 * s, y); g.lineTo(x - 96 * s, y); g.lineTo(x - 50 * s, y - 110 * s); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + 54 * s, y); g.lineTo(x + 96 * s, y); g.lineTo(x + 50 * s, y - 110 * s); g.closePath(); g.fill();
    Paint.pole(g, x - 56 * s, y - 250 * s, 112 * s, 250 * s, '#fff3d6', 46 * s);
    g.fillStyle = '#ff6b6b'; g.beginPath(); g.moveTo(x - 56 * s, y - 214 * s); g.quadraticCurveTo(x - 40 * s, y - 320 * s, x, y - 350 * s); g.quadraticCurveTo(x + 40 * s, y - 320 * s, x + 56 * s, y - 214 * s); g.closePath(); g.fill();
    Paint.ball(g, x, y - 150 * s, 30 * s, '#4dabf7'); g.strokeStyle = '#ffd43b'; g.lineWidth = 8 * s; g.beginPath(); g.arc(x, y - 150 * s, 31 * s, 0, 7); g.stroke();
    g.fillStyle = '#ffd43b'; g.fillRect(x - 56 * s, y - 70 * s, 112 * s, 14 * s);
    Paint.glow(g, x, y - 150 * s, 150 * s, '#ffe9a8', .18 + .08 * Math.sin(t * 3));
  },
  shroom(g, x, y, w, h, c, s) {   // spotted mushroom, x = left, y = base
    Paint.pole(g, x + w * .36, y - h * .62, w * .28, h * .62, '#fff3d6', w * .1);
    const gr = g.createLinearGradient(0, y - h * 1.02, 0, y - h * .45); gr.addColorStop(0, mix(c, '#ffffff', .25)); gr.addColorStop(1, mix(c, INK, .3));
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - h * .5); g.bezierCurveTo(x + w * .05, y - h * 1.2, x + w * .95, y - h * 1.2, x + w, y - h * .5); g.quadraticCurveTo(x + w / 2, y - h * .38, x, y - h * .5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,248,234,.9)'; [[.28, .78, .07], [.55, .9, .09], [.76, .72, .06], [.44, .66, .05]].forEach(([a, b, r]) => { g.beginPath(); g.ellipse(x + w * a, y - h * b, w * r, w * r * .8, 0, 0, 7); g.fill(); });
  },
  flower(g, x, y, h, c, s, t = 0) {   // tall flower, x = stem centre, y = base
    const sw = Math.sin(t * 1.2 + x) * 6 * s, tx = x + sw, ty = y - h;
    g.strokeStyle = '#2f9e44'; g.lineWidth = 12 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 10 * s, y - h * .5, tx, ty); g.stroke();
    Paint.blade(g, x - 4 * s, y - h * .3, 70 * s, -60 * s, '#37b24d'); Paint.blade(g, x + 4 * s, y - h * .45, 60 * s, 55 * s, '#37b24d');
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t * .2; Paint.ball(g, tx + Math.cos(a) * 34 * s, ty + Math.sin(a) * 34 * s, 24 * s, c); }
    Paint.ball(g, tx, ty, 22 * s, '#ffd43b');
  },
  tap(g, x, y, s) {
    Paint.pole(g, x, y - 260 * s, 46 * s, 260 * s, '#ced4da', 12 * s); Paint.pole(g, x - 130 * s, y - 270 * s, 176 * s, 46 * s, '#ced4da', 22 * s); Paint.pole(g, x - 130 * s, y - 250 * s, 40 * s, 70 * s, '#adb5bd', 10 * s);
    Paint.ball(g, x + 23 * s, y - 286 * s, 30 * s, '#ff6b6b');
  }
};
function drawProp(g, p, X, Y, s) {      // X = screen x of prop origin, Y = screen y of the ground line
  const [type, , yb, a, b, c, e] = p;
  const y = Y - yb * s;
  if (type === 'box') Paint.box(g, X, y - b * s, a * s, b * s, c, e || {});
  else if (type === 'ball') Paint.ball(g, X, y - a * s, a * s, c, b || 1);
  else if (type === 'pole') Paint.pole(g, X, y - b * s, a * s, b * s, c, (e == null ? 6 : e) * s);
  else if (type === 'hill') Paint.hill(g, X, y, a * s, b * s, c);
  else if (type === 'blade') Paint.blade(g, X, y, a * s, b * s, c);
  else if (type === 'glow') Paint.glow(g, X, y, a * s, c, b);
  else if (type === 'win') Paint.win(g, X, y, s);
  else if (type === 'beam') Paint.beam(g, X, y, s);
  else if (type === 'tap') Paint.tap(g, X, y, s);
  else if (type === 'rocket') Paint.rocket(g, X, y, s, performance.now() / 1000);
  else if (type === 'shroom') Paint.shroom(g, X, y, a * s, b * s, c, s);
  else if (type === 'flower') Paint.flower(g, X, y, a * s, c, s, performance.now() / 1000);
}
const propW = p => (p[0] === 'ball' || p[0] === 'glow') ? p[3] * 2 : p[0] === 'win' || p[0] === 'beam' || p[0] === 'tap' ? 420 : p[0] === 'rocket' || p[0] === 'flower' ? 200 : p[0] === 'blade' ? 80 : p[3];

/* repeat helper for scenery rows */
const row = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).flat();
const BOOKC = ['#ff6b6b', '#ffd43b', '#38d9a9', '#4dabf7', '#9775fa', '#f783ac', '#ff9f43', '#22b8cf'];

/* Friend indexes into FRIENDS for the quest-givers. */
const AREAS = [
  {
    name: 'The Bedroom Rug', music: 'room', w: 3300, sky: ['#221d5c', '#3a3187', '#4a3f9f'], ground: 'wood', amb: 'dust', dark: 0, item: 'cog',
    far: [['win', 520, 150], ['beam', 520, 150], ['win', 2250, 150], ['beam', 2250, 150], ...row(9, i => [['glow', 200 + i * 380, 330 - (i % 3) * 60, 5, .9, '#8f88c9']]), ['box', -200, 0, 4200, 26, '#6b5cd6', { r: 0 }]],
    mid: [['pole', 180, 0, 90, 520, '#c98b4a', 10], ['box', 330, 0, 150, 150, '#ff6b6b', { letter: 'A' }], ['box', 390, 150, 130, 130, '#4dabf7', { letter: 'B' }], ['ball', 760, 0, 95, 0, '#ffd43b'], ['box', 1150, 0, 420, 70, '#38d9a9', { bands: 1 }], ['box', 1190, 70, 360, 60, '#f783ac', { bands: 1 }], ['pole', 1700, 0, 90, 520, '#c98b4a', 10], ['box', 1960, 0, 170, 170, '#9775fa', { letter: 'C' }], ['ball', 2500, 0, 70, 0, '#ff6b6b'], ['box', 2760, 0, 300, 220, '#ff9f43', { r: 14 }], ['box', 2740, 210, 340, 34, '#ffc078', { r: 12 }]],
    fg: [['pole', 300, -70, 44, 240, '#ff6b6b', 20], ['pole', 1500, -80, 44, 260, '#38d9a9', 20], ['ball', 2300, -60, 90, 0, '#4dabf7'], ['pole', 3300, -70, 44, 240, '#ffd43b', 20]],
    plats: [{ x: 330, w: 150, h: 150 }, { x: 1150, w: 420, h: 130 }, { x: 1960, w: 170, h: 170 }],
    quests: [
      { id: 'tower', game: 'tower', npc: 0, x: 620, ask: 'Oh no, my block tower fell down! Will you help me build it again?', thanks: 'What a tall tower! Thank you!' },
      { id: 'fetch', npc: 1, x: 1380, h: 130, spots: [[420, 190], [2040, 210], [2620, 40]], ask: 'Clonk clonk! I have lost three shiny cogs. Can you find them?', thanks: 'All my cogs! Now I can whirr again.' },
      { id: 'seek', game: 'seek', npc: 4, x: 1850, ask: 'Let us play hide and seek! Can you find everyone?', thanks: 'You found us all! You are so clever.' },
      { id: 'runner', game: 'runner', npc: 3, x: 2400, ask: 'I bet you cannot race across the rug! Ready, steady...', thanks: 'Zoom! That was fast!' }
    ]
  },
  {
    name: 'Under-the-Bed Cave', music: 'cave', w: 3300, sky: ['#07061c', '#100d30', '#1a1646'], ground: 'dark', amb: 'motes', dark: 1, item: 'gstar',
    far: [['box', -200, 420, 4200, 200, '#3b2a1e', { r: 0 }], ...row(11, i => [['box', 100 + i * 330, 380, 60, 60, '#2a1d14', { r: 4 }]]), ...row(14, i => [['glow', 160 + i * 240, 200 + (i * 53) % 150, 7, 1, '#a9e34b']])],
    mid: [['box', 240, 0, 360, 190, '#8d6e4a', { r: 10 }], ['hill', 760, 0, 300, 90, '#4dabf7'], ['box', 1300, 0, 220, 120, '#5c4a8a', { bands: 1 }], ['hill', 1750, 0, 380, 120, '#8f88c9'], ['box', 2300, 0, 300, 160, '#8d6e4a', { r: 10 }], ['pole', 2800, 0, 60, 300, '#c98b4a', 8], ['hill', 2950, 0, 260, 80, '#f783ac']],
    fg: [['hill', 100, -40, 420, 110, '#0c0a26'], ['hill', 1900, -40, 520, 130, '#0c0a26'], ['hill', 3000, -40, 420, 110, '#0c0a26']],
    plats: [{ x: 240, w: 360, h: 190 }, { x: 1300, w: 220, h: 120 }, { x: 2300, w: 300, h: 160 }],
    quests: [
      { id: 'whack', game: 'whack', npc: 2, x: 700, ask: 'Achoo! The dust bunnies keep tickling my nose. Will you shoo them away?', thanks: 'No more tickles! Thank you.' },
      { id: 'fetch', npc: 16, x: 1120, spots: [[400, 240], [1400, 170], [2440, 210]], ask: 'It is so dark in here. Can you find three glow stars to light the way?', thanks: 'So bright and twinkly! I am not scared now.' },
      { id: 'maze', game: 'maze', npc: 9, x: 1980, ask: 'My marble rolled into the maze of shoes. Can you guide it out?', thanks: 'Splendid marble work, my friend!' },
      { id: 'shadow', game: 'shadow', npc: 8, x: 2720, ask: 'Ooh, spooky shadows on the wall! Whose are they?', thanks: 'Not spooky at all. They were only us!' }
    ]
  },
  {
    name: 'Bookshelf Mountain', music: 'shelf', w: 3500, sky: ['#3a2a52', '#5a3f7a', '#7a5a9a'], ground: 'shelf', amb: 'dust', dark: 0, item: 'ribbon',
    far: [['box', -200, 300, 4400, 30, '#8d6e4a', { r: 0 }], ...row(26, i => [['box', 20 + i * 140, 330, 60 + (i * 37) % 50, 150 + (i * 53) % 90, BOOKC[(i * 3) % 8], { bands: 1, r: 4 }]]), ...row(26, i => [['box', 60 + i * 140, 26, 70 + (i * 29) % 40, 170 + (i * 41) % 90, mix(BOOKC[(i * 5 + 2) % 8], '#3a2a52', .45), { bands: 1, r: 4 }]])],
    mid: [['box', 300, 0, 300, 80, '#ff6b6b', { bands: 1 }], ['box', 520, 80, 300, 80, '#ffd43b', { bands: 1 }], ['box', 740, 160, 300, 80, '#38d9a9', { bands: 1 }], ['pole', 1250, 0, 150, 200, '#4dabf7', 16], ['pole', 1290, 200, 20, 150, '#ffd43b', 8], ['pole', 1340, 200, 20, 120, '#ff6b6b', 8], ['box', 1650, 0, 340, 90, '#9775fa', { bands: 1 }], ['box', 1840, 90, 320, 90, '#f783ac', { bands: 1 }], ['ball', 2500, 0, 120, 0, '#22b8cf'], ['box', 2850, 0, 110, 330, '#ff9f43', { bands: 1 }], ['box', 2960, 0, 90, 290, '#38d9a9', { bands: 1 }], ['box', 3050, 0, 120, 350, '#4dabf7', { bands: 1 }]],
    fg: [['box', -60, -90, 200, 260, '#2a1d3c', { r: 6 }], ['box', 1700, -100, 240, 250, '#2a1d3c', { r: 6 }], ['box', 3400, -90, 200, 260, '#2a1d3c', { r: 6 }]],
    plats: [{ x: 300, w: 300, h: 80 }, { x: 520, w: 300, h: 160 }, { x: 740, w: 300, h: 240 }, { x: 1650, w: 340, h: 90 }, { x: 1840, w: 320, h: 180 }],
    quests: [
      { id: 'tracks', game: 'tracks', npc: 10, x: 1120, ask: 'Toot toot! The railway is all in a muddle. Can you join up the tracks?', thanks: 'All aboard! The train is running again.' },
      { id: 'fetch', npc: 6, x: 1500, spots: [[900, 290], [1980, 230], [2620, 60]], ask: 'I say! Three ribbon bookmarks have slipped out of my books. Could you fetch them?', thanks: 'Marvellous. Now I know where I was reading.' },
      { id: 'jigsaw', game: 'jigsaw', npc: 22, x: 2300, ask: 'My picture has fallen to pieces! Will you put it back together?', thanks: 'It is perfect again. Thank you!' },
      { id: 'snack', game: 'snack', npc: 15, x: 2700, ask: 'My tummy is rumbling. Can you count out my snacks?', thanks: 'Yum yum yum! Just the right amount.' },
      { id: 'dots', game: 'dots', npc: 20, x: 3200, ask: 'I am drawing a secret picture. Join the dots to see it!', thanks: 'Ta-da! What a lovely picture.' }
    ]
  },
  {
    name: 'Bathtub Sea', music: 'bath', w: 3300, sky: ['#74c0fc', '#a5d8ff', '#d0ebff'], ground: 'enamel', amb: 'bubbles', dark: 0, item: 'ring', tiles: 1,
    far: [['tap', 2700, 60], ['box', 300, 220, 260, 150, '#fff8ea', { r: 14 }], ['box', 330, 250, 200, 90, '#ffd43b', { r: 10 }]],
    mid: [['hill', 200, 0, 420, 120, '#fff8ea'], ['ball', 900, 0, 80, 0, '#ffd43b'], ['box', 1300, 0, 300, 90, '#f783ac', { r: 30 }], ['pole', 1900, 0, 110, 240, '#38d9a9', 30], ['pole', 1925, 240, 60, 50, '#fff8ea', 10], ['hill', 2350, 0, 360, 100, '#fff8ea'], ['ball', 3000, 0, 70, 0, '#ff6b6b']],
    fg: [['ball', 200, -40, 70, .5, '#ffffff'], ['ball', 1400, -60, 100, .45, '#ffffff'], ['ball', 2600, -50, 80, .5, '#ffffff']],
    plats: [{ x: 1300, w: 300, h: 90 }, { x: 330, w: 160, h: 110 }, { x: 2450, w: 160, h: 92 }],
    quests: [
      { id: 'bubbles', game: 'bubbles', npc: 11, x: 760, ask: 'Bubbles, bubbles everywhere! Will you help me pop them?', thanks: 'Pop pop pop! That was the best.' },
      { id: 'fetch', npc: 5, x: 1120, spots: [[410, 150], [1450, 140], [2520, 140]], ask: 'Captain Bloop reporting! Three rubber rings have floated away. Can you rescue them?', thanks: 'Mission complete! You are a true sailor.' },
      { id: 'fishing', game: 'fishing', npc: 21, x: 1750, ask: 'The bath toys have sunk to the bottom. Shall we fish them out?', thanks: 'What a catch! Everybody is safe and dry.' },
      { id: 'sorter', game: 'sorter', npc: 24, x: 2200, ask: 'What a mess! Could you help me tidy everything into the right baskets?', thanks: 'So neat and tidy. Thank you, dear.' },
      { id: 'match', game: 'match', npc: 13, x: 2900, ask: 'I have mixed up all my picture cards. Can you find the pairs?', thanks: 'Every pair is matched. How clever!' }
    ]
  },
  {
    name: 'The Moonlit Garden', music: 'garden', w: 3500, sky: ['#060a26', '#141a52', '#27306e'], ground: 'grass', amb: 'fireflies', dark: 0, item: 'fly', stars: 1,
    far: [['glow', 2400, 430, 300, .35, '#ffe9a8'], ['ball', 2320, 350, 80, 0, '#ffe9a8'], ['hill', -100, 0, 900, 200, '#1c3a5e'], ['hill', 700, 0, 1100, 260, '#17304f'], ['hill', 1700, 0, 900, 190, '#1c3a5e'], ['hill', 2500, 0, 1200, 240, '#17304f']],
    mid: [['flower', 300, 0, 230, 0, '#f783ac'], ['shroom', 700, 0, 260, 150, '#e03131'], ['flower', 1300, 0, 290, 0, '#ffd43b'], ['flower', 1480, 0, 200, 0, '#ff9f43'], ['shroom', 1800, 0, 320, 180, '#9775fa'], ['flower', 2500, 0, 250, 0, '#4dabf7'], ['shroom', 2140, 0, 150, 90, '#ff9f43'], ['box', 2880, 0, 440, 120, '#8d6e4a', { r: 20 }], ['box', 2880, 104, 440, 22, '#b9824b', { r: 10 }], ['rocket', 3230, 124]],
    fg: [...row(22, i => [['blade', i * 170 + 40, -40, 110 + (i * 37) % 60, ((i % 3) - 1) * 30, '#123524']])],
    plats: [{ x: 750, w: 160, h: 150 }, { x: 1870, w: 180, h: 180 }, { x: 2880, w: 440, h: 126 }],
    quests: [
      { id: 'catch', game: 'catch', npc: 18, x: 560, ask: 'Bzz! Stars are falling from the sky. Can you catch them?', thanks: 'What a starry armful! Thank you.' },
      { id: 'fetch', npc: 7, x: 1100, spots: [[830, 210], [1960, 240], [2640, 60]], ask: 'The fireflies are lost in the long grass. Can you find three of them?', thanks: 'Glow, little friends, glow!' },
      { id: 'drums', game: 'drums', npc: 29, x: 1550, ask: 'The King commands a parade! Will you beat the drum?', thanks: 'Hooray! The finest parade in the garden.' },
      { id: 'copycat', game: 'copycat', npc: 12, x: 2200, ask: 'Listen to my tune, then play it back to me!', thanks: 'You have got wonderful ears!' },
      { id: 'rocket', game: 'rocket', npc: 28, x: 3030, h: 126, last: 1, ask: 'This rocket can carry the Moon Pieces home. Will you fly it up to the moon?', thanks: 'The moon is whole again!' }
    ]
  }
];
const ITEM_NAME = { cog: ['cog', 'cogs'], gstar: ['glow star', 'glow stars'], ribbon: ['bookmark', 'bookmarks'], ring: ['rubber ring', 'rubber rings'], fly: ['firefly', 'fireflies'] };
function drawItem(g, kind, x, y, r, t) {
  Paint.glow(g, x, y, r * 2.6, kind === 'gstar' || kind === 'fly' ? '#d8f5a2' : '#ffe9a8', .55 + .2 * Math.sin(t * 4));
  g.lineJoin = 'round';
  if (kind === 'cog') {
    g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = '#ffd43b'; g.strokeStyle = '#b86e00'; g.lineWidth = r * .14;
    g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? r : r * .74; g[i ? 'lineTo' : 'moveTo'](q * Math.cos(a), q * Math.sin(a)); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#b86e00'; g.beginPath(); g.arc(0, 0, r * .28, 0, 7); g.fill(); g.restore();
  } else if (kind === 'gstar') { starPath(g, x, y, r, Math.sin(t) * .3); g.fillStyle = '#c0eb75'; g.fill(); g.lineWidth = r * .14; g.strokeStyle = '#5c940d'; g.stroke(); }
  else if (kind === 'ribbon') { g.fillStyle = '#ff6b6b'; g.strokeStyle = '#a51111'; g.lineWidth = r * .14; g.beginPath(); g.moveTo(x - r * .5, y - r); g.lineTo(x + r * .5, y - r); g.lineTo(x + r * .5, y + r); g.lineTo(x, y + r * .55); g.lineTo(x - r * .5, y + r); g.closePath(); g.fill(); g.stroke(); }
  else if (kind === 'ring') { g.lineWidth = r * .55; g.strokeStyle = '#ff9f43'; g.beginPath(); g.arc(x, y, r * .7, 0, 7); g.stroke(); g.lineWidth = r * .2; g.strokeStyle = '#fff8ea'; g.setLineDash([r * .5, r * .6]); g.beginPath(); g.arc(x, y, r * .7, 0, 7); g.stroke(); g.setLineDash([]); }
  else { Paint.ball(g, x, y, r * .55, '#ffe066'); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x - r * .5, y - r * .4, r * .5, r * .25, -.5 + Math.sin(t * 20) * .3, 0, 7); g.ellipse(x + r * .5, y - r * .4, r * .5, r * .25, .5 - Math.sin(t * 20) * .3, 0, 7); g.fill(); }
}
function drawMoonPiece(g, x, y, r, t = 0) {
  Paint.glow(g, x, y, r * 3, '#ffe9a8', .6 + .2 * Math.sin(t * 3));
  g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.5) * .2);
  const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, '#fffbe6'); gr.addColorStop(1, '#f3c94f');
  g.fillStyle = gr; g.strokeStyle = '#b8860b'; g.lineWidth = r * .12; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(0, -r); g.lineTo(r * .8, -r * .2); g.lineTo(r * .4, r); g.lineTo(-r * .6, r * .7); g.lineTo(-r * .9, -r * .3); g.closePath(); g.fill(); g.stroke();
  g.restore();
}
