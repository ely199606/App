/* One shared SVG header on every route, including the protected sign-in screen. */
(() => {
  'use strict';
  const svgTemplate = "<svg class=\"header22-wave\" aria-hidden=\"true\" viewBox=\"0 0 941 576\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><defs>\n<linearGradient id=\"header22-base\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\".5\"><stop stop-color=\"#a00003\"/><stop offset=\".46\" stop-color=\"#be0004\"/><stop offset=\"1\" stop-color=\"#a60003\"/></linearGradient>\n<linearGradient id=\"header22-ribbon\" x1=\"0\" y1=\".18\" x2=\".96\" y2=\"1\"><stop stop-color=\"#e60008\"/><stop offset=\".35\" stop-color=\"#c80005\"/><stop offset=\".62\" stop-color=\"#ce0006\"/><stop offset=\"1\" stop-color=\"#ef000b\"/></linearGradient>\n<filter id=\"header22-blend\" x=\"-60%\" y=\"-80%\" width=\"220%\" height=\"260%\" color-interpolation-filters=\"sRGB\"><feGaussianBlur stdDeviation=\"32\"/></filter>\n<radialGradient id=\"header22-shade\" cx=\".03\" cy=\".96\" r=\".8\"><stop stop-color=\"#8a0000\" stop-opacity=\".22\"/><stop offset=\"1\" stop-color=\"#8a0000\" stop-opacity=\"0\"/></radialGradient>\n</defs><rect width=\"941\" height=\"576\" fill=\"url(#header22-base)\"/>\n<path filter=\"url(#header22-blend)\" fill=\"url(#header22-ribbon)\" d=\"M -160 -25 C 198 320 455 400 690 314 C 815 269 891 207 1101 80 L 1101 270 C 805 466 634 522 444 573 L -160 660 Z\"><animate attributeName=\"d\" dur=\"19s\" repeatCount=\"indefinite\" calcMode=\"spline\" keyTimes=\"0;.5;1\" keySplines=\".42 0 .58 1;.42 0 .58 1\" values=\"M -160 -25 C 198 320 455 400 690 314 C 815 269 891 207 1101 80 L 1101 270 C 805 466 634 522 444 573 L -160 660 Z;M -160 8 C 198 350 455 360 690 278 C 815 231 891 175 1101 45 L 1101 320 C 805 505 634 565 444 600 L -160 680 Z;M -160 -25 C 198 320 455 400 690 314 C 815 269 891 207 1101 80 L 1101 270 C 805 466 634 522 444 573 L -160 660 Z\"/></path>\n<rect width=\"941\" height=\"576\" fill=\"url(#header22-shade)\"/>\n</svg>";
  const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const visible = svg => svg.getClientRects().length > 0;
  const all = () => [...document.querySelectorAll('svg.header22-wave')];
  const supported = svg => typeof svg.pauseAnimations === 'function'
    && typeof svg.unpauseAnimations === 'function' && typeof svg.getCurrentTime === 'function'
    && typeof svg.animationsPaused === 'function';
  const allowed = () => !document.hidden && !preference?.matches;
  let queued = false;

  function sync() {
    queued = false;
    for (const svg of all()) {
      if (!supported(svg)) continue;
      if (allowed() && visible(svg)) svg.unpauseAnimations();
      else svg.pauseAnimations();
    }
  }
  function schedule() {
    if (queued) return;
    queued = true;
    queueMicrotask(sync);
  }
  window.AppSchoolingHeader22 = Object.freeze({
    markup: name => svgTemplate.replace(/header22-(base|ribbon|blend|shade)/g, (_, id) => 'header22-' + (name === 'access' ? 'access' : 'menu') + '-' + id)
  });
  window.AppSchoolingBackground = Object.freeze({
    status: () => {
      const svgs = all().filter(visible), available = svgs.length > 0 && svgs.every(supported);
      return {
        renderer:'header-svg-smil', available,
        running:available && allowed() && svgs.every(svg => !svg.animationsPaused()),
        reducedMotion:!!preference?.matches, hidden:!!document.hidden,
        elapsedMs:Math.round(Math.max(0, ...svgs.map(svg => supported(svg) ? svg.getCurrentTime() * 1000 : 0))),
        svgCount:svgs.length, waveCount:svgs.reduce((n,svg) => n + svg.querySelectorAll('animate[attributeName="d"]').length, 0),
        durations:svgs.flatMap(svg => [...svg.querySelectorAll('animate')].map(a => a.getAttribute('dur'))),
        width:innerWidth, height:innerHeight
      };
    }
  });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('appschooling:access-status', schedule);
  document.addEventListener('appschooling:access-ready', schedule);
  document.addEventListener('appschooling:access-locked', schedule);
  if (preference?.addEventListener) preference.addEventListener('change', sync);
  else preference?.addListener?.(sync);
  new MutationObserver(schedule).observe(document.body, {childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  sync();
})();
