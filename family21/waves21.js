/* SVG wave timelines remain independent from the app's menus and timers. */
(() => {
  'use strict';
  const backdrop = document.getElementById('school-waves');
  const svgs = backdrop ? [...backdrop.querySelectorAll('svg.school-wave-fluid')] : [];
  const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const supported = svgs.length === 2 && svgs.every(svg =>
    typeof svg.pauseAnimations === 'function' && typeof svg.unpauseAnimations === 'function'
    && typeof svg.animationsPaused === 'function' && typeof svg.getCurrentTime === 'function');
  const canMove = () => supported && !document.hidden && !preference?.matches;

  function sync() {
    for (const svg of svgs) {
      if (!supported) continue;
      if (canMove()) svg.unpauseAnimations();
      else svg.pauseAnimations();
    }
  }

  function elapsed() {
    let seconds = 0;
    for (const svg of svgs) {
      try { seconds = Math.max(seconds, Number(svg.getCurrentTime()) || 0); }
      catch (_) { /* Static gradients are still visible without SVG timeline access. */ }
    }
    return Math.round(seconds * 1000);
  }

  window.AppSchoolingBackground = Object.freeze({
    status: () => ({
      available: supported,
      running: canMove() && svgs.every(svg => !svg.animationsPaused()),
      renderer: 'svg-smil',
      reducedMotion: !!preference?.matches,
      hidden: !!document.hidden,
      elapsedMs: elapsed(),
      width: window.innerWidth,
      height: window.innerHeight,
      svgCount: svgs.length,
      waveCount: backdrop?.querySelectorAll('animate[attributeName="d"]').length || 0,
      durations: svgs.flatMap(svg => [...svg.querySelectorAll('animate')].map(a => a.getAttribute('dur')))
    })
  });
  document.addEventListener('visibilitychange', sync);
  if (preference?.addEventListener) preference.addEventListener('change', sync);
  else preference?.addListener?.(sync);
  sync();
})();
