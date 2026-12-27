/* ================= ARCADE ================= */
screens.arcade = {
  init() { $('#arcGrid').addEventListener('click', e => { const b = e.target.closest('[data-game]'); if (b) { S.unlock(); S.tap(); playGame(b.dataset.game); } }); },
  enter() {
    updateStars(); Music.play('arcade');
    const want = ['tower', 'runner', 'catch', 'bubbles', 'whack', 'rocket', 'fishing', 'drums', 'copycat', 'match', 'seek', 'shadow', 'maze', 'tracks', 'jigsaw', 'snack', 'dots', 'sorter', 'paint'];
    GAME_ORDER.sort((a, b) => (want.indexOf(a) + 1 || 99) - (want.indexOf(b) + 1 || 99));
    $('#arcGrid').innerHTML = GAME_ORDER.map(id => { const g = GAMES[id], lv = levelOf(id), max = g.maxLevel || 10;
      return `<button class="arc" data-game="${id}" style="--c:${g.color || '#4dabf7'}">${g.icon || ''}<span>${g.name}</span>${g.free ? '' : `<span class="lv${lv >= max ? ' max' : ''}">Lv ${lv}</span>`}</button>`; }).join('');
  }
};
