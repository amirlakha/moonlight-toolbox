/* ================= START ================= */
function boot() {
  loadState();
  $$('.ib[data-go="home"]').forEach(b => { b.innerHTML = ICON.home; });
  $('#gBack').innerHTML = ICON.back || ICON.home;
  for (const k of Object.keys(screens)) { try { screens[k].init?.(); } catch (e) { console.error(e); } }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    S.unlock(); S.tap(); go(b.dataset.go);
  });
  $('#gBack').addEventListener('click', () => { S.tap(); leaveGame(); });
  const paintSnd = () => $$('[data-snd]').forEach(b => { b.innerHTML = state.sound ? ICON.soundOn : ICON.soundOff; b.setAttribute('aria-pressed', state.sound); });
  paintSnd(); window.paintSnd = paintSnd;
  $$('[data-snd]').forEach(b => b.addEventListener('click', () => { state.sound = !state.sound; save(); paintSnd(); if (state.sound) S.pop(); else stopSpeak(); }));
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { try { screens[current]?.resize?.(); } catch (e) { console.error(e); } }, 120); });
  window.addEventListener('keydown', e => { if (!$('#overlay').hidden) return; if (e.key === 'Escape' && current !== 'home') { if (current === 'game') leaveGame(); else if (current === 'scene') $('#csSkip').click(); else go('home'); return; } screens[current]?.key?.(e); });
  window.addEventListener('keyup', e => screens[current]?.keyup?.(e));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeak(); else S.unlock(); });
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => S.unlock(), { capture: true, passive: true }));
  document.addEventListener('contextmenu', e => { if (e.target.closest('#app')) e.preventDefault(); });
  document.addEventListener('gesturestart', e => e.preventDefault());
  updateStars();
  const m = /[?&]game=([a-z0-9_-]+)(?:&level=(\d+))?/i.exec(location.search);   // test hook: ?game=id&level=n
  if (m && GAMES[m[1]]) playGame(m[1], { level: +m[2] || undefined }); else go('home');
}
boot();
