/* Slow edge silk. Inline SVG only; no images, canvas clock, or layout changes. */
(() => {
  'use strict';
  if (window.SchoolWave39) return;
  const NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const previousBackground = window.AppSchoolingBackground;
  const mounted = new Map();
  let serial = 0, queued = false;
  const targetSelector = '.family16-header, #school-access .header22-access-hero, [data-school-wave39]';
  const isAppHeader = target => target.matches('.family16-header');
  const isAppSurface = target => target.matches('.family16-header, #school-access .header22-access-hero');
  const isAuthorized = target => !isAppHeader(target) || root.dataset.schoolAccess === 'authorized';

  function node(name, attributes, children) {
    const element = document.createElementNS(NS, name);
    Object.entries(attributes || {}).forEach(([key, value]) => element.setAttribute(key, String(value)));
    (children || []).forEach(child => element.append(child));
    return element;
  }
  function morph(paths, duration, phase) {
    return node('animate', {
      attributeName: 'd', values: `${paths[0]};${paths[1]};${paths[2]};${paths[0]}`,
      dur: duration, begin: `${phase}s`, repeatCount: 'indefinite',
      keyTimes: '0;.34;.68;1', calcMode: 'spline',
      keySplines: '.42 0 .58 1;.42 0 .58 1;.42 0 .58 1'
    });
  }
  function animatedPath(paths, duration, phase, attributes) {
    return node('path', {d: paths[0], ...attributes}, [morph(paths, duration, phase)]);
  }
  function envelope(duration, phase, peak) {
    return node('animate', {
      attributeName: 'opacity', values: `0;${peak * .72};${peak};${peak * .56};0;0`,
      keyTimes: '0;.14;.34;.59;.82;1', dur: duration, begin: `${phase}s`,
      repeatCount: 'indefinite', calcMode: 'spline',
      keySplines: '.42 0 .58 1;.42 0 .58 1;.42 0 .58 1;.42 0 .58 1;.42 0 .58 1'
    });
  }
  function gradient(id, coordinates, stops) {
    return node('linearGradient', {id, gradientUnits: 'userSpaceOnUse', ...coordinates},
      stops.map(([offset, opacity]) => node('stop', {offset, 'stop-color': '#fff', 'stop-opacity': opacity})));
  }
  function makeWave() {
    const id = `school39-${++serial}`;
    const svg = node('svg', {
      class: 'school39-soft-edge-waves', viewBox: '0 0 1000 400',
      preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false',
      'data-wave39-durations': '20s,24s,28s', 'data-wave39-style': 'corner-silk'
    });
    const defs = node('defs', {}, [
      // Cross-ribbon sheen: two soft edges with a transparent center.
      // Local white peaks at .18; the motion envelope only fades that sheen.
      gradient(`${id}-top`, {gradientUnits: 'objectBoundingBox', x1: '0', y1: '0', x2: '.12', y2: '1'}, [['0%', 0], ['19%', .025], ['34%', .18], ['48%', .025], ['60%', 0], ['78%', .10], ['100%', 0]]),
      gradient(`${id}-bottom`, {gradientUnits: 'objectBoundingBox', x1: '0', y1: '0', x2: '.08', y2: '1'}, [['0%', 0], ['20%', .10], ['38%', .025], ['54%', 0], ['73%', .16], ['100%', 0]]),
      gradient(`${id}-top-fade`, {x1: -80, y1: 0, x2: 430, y2: 0}, [['0%', .75], ['48%', 1], ['78%', .62], ['100%', 0]]),
      gradient(`${id}-bottom-fade`, {x1: 710, y1: 0, x2: 1120, y2: 0}, [['0%', 0], ['28%', .6], ['65%', 1], ['100%', .65]]),
      gradient(`${id}-trace`, {x1: -50, y1: 0, x2: 1080, y2: 0}, [['0%', 0], ['17%', .025], ['56%', .075], ['85%', .045], ['100%', 0]]),
      node('mask', {id: `${id}-top-mask`, maskUnits: 'userSpaceOnUse', x: -150, y: -100, width: 750, height: 300}, [node('rect', {x: -150, y: -100, width: 750, height: 300, fill: `url(#${id}-top-fade)`})]),
      node('mask', {id: `${id}-bottom-mask`, maskUnits: 'userSpaceOnUse', x: 650, y: 210, width: 550, height: 300}, [node('rect', {x: 650, y: 210, width: 550, height: 300, fill: `url(#${id}-bottom-fade)`})]),
      node('filter', {id: `${id}-silk`, x: '-10%', y: '-20%', width: '120%', height: '140%', 'color-interpolation-filters': 'sRGB'}, [node('feGaussianBlur', {stdDeviation: '.85'})]),
      node('filter', {id: `${id}-glow`, x: '-10%', y: '-100%', width: '120%', height: '300%', 'color-interpolation-filters': 'sRGB'}, [node('feGaussianBlur', {stdDeviation: '2.5'})])
    ]);
    // Matching cubic commands make each contour change shape continuously.
    // The upper pair enters almost horizontally and rises out of the frame.
    // The lower pair stays at the right edge. The central logo area is clear.
    const top = [
      'M -120 105 C 40 131 151 87 237 42 C 312 4 369 -20 458 -46 L 446 -63 C 347 -39 286 -17 218 18 C 133 63 48 91 -120 73 Z',
      'M -120 116 C 38 137 158 94 246 46 C 318 7 376 -17 466 -43 L 454 -60 C 355 -36 294 -13 227 22 C 140 68 48 99 -120 84 Z',
      'M -120 96 C 43 124 143 79 229 35 C 304 -2 362 -27 451 -51 L 439 -68 C 340 -45 278 -24 210 11 C 125 55 48 84 -120 64 Z'
    ];
    const topThread = [
      'M -120 80 C 30 108 140 71 224 30 C 298 -7 369 -27 460 -50 L 451 -61 C 355 -38 288 -19 215 15 C 131 52 38 90 -120 65 Z',
      'M -120 90 C 31 117 145 79 233 35 C 308 -2 377 -24 468 -46 L 459 -57 C 363 -35 297 -15 224 20 C 138 59 39 99 -120 75 Z',
      'M -120 71 C 31 101 134 64 217 23 C 290 -14 362 -33 453 -56 L 444 -67 C 348 -44 281 -26 208 8 C 124 45 38 83 -120 56 Z'
    ];
    const bottom = [
      'M 713 435 C 784 375 853 303 927 277 C 1016 246 1070 283 1120 296 L 1120 321 C 1052 298 1020 272 938 300 C 862 326 817 389 751 444 Z',
      'M 723 444 C 791 384 860 310 934 284 C 1022 253 1075 290 1120 303 L 1120 328 C 1056 305 1026 279 945 307 C 870 333 826 398 761 453 Z',
      'M 704 427 C 775 367 846 296 920 270 C 1009 239 1064 276 1120 289 L 1120 314 C 1046 291 1013 265 931 293 C 855 319 808 381 742 436 Z'
    ];
    const bottomThread = [
      'M 748 443 C 815 387 856 335 933 305 C 1014 273 1069 299 1120 326 L 1120 335 C 1068 308 1015 288 939 318 C 864 348 827 400 770 448 Z',
      'M 758 452 C 824 396 864 342 940 312 C 1020 280 1074 306 1120 333 L 1120 342 C 1073 315 1021 295 946 325 C 872 355 836 409 780 457 Z',
      'M 739 435 C 806 379 849 328 926 298 C 1007 266 1063 292 1120 319 L 1120 328 C 1062 301 1008 281 932 311 C 857 341 818 392 761 440 Z'
    ];
    const trace = [
      'M -100 376 C 120 344 292 408 503 377 C 724 345 852 364 1100 405',
      'M -100 384 C 127 352 300 412 511 381 C 732 349 860 371 1100 412',
      'M -100 368 C 113 338 284 401 495 370 C 716 339 844 357 1100 398'
    ];
    const topGroup = node('g', {'data-wave39-layer': 'top-silk', opacity: '.65', mask: `url(#${id}-top-mask)`}, [
      envelope('20s', -4, .95),
      animatedPath(top, '20s', -4, {fill: `url(#${id}-top)`, filter: `url(#${id}-silk)`}),
      animatedPath(topThread, '20s', -4, {fill: `url(#${id}-top)`, opacity: '.58', filter: `url(#${id}-silk)`})
    ]);
    const bottomGroup = node('g', {'data-wave39-layer': 'bottom-silk', opacity: '.55', mask: `url(#${id}-bottom-mask)`}, [
      envelope('24s', -11, .9),
      animatedPath(bottom, '24s', -11, {fill: `url(#${id}-bottom)`, filter: `url(#${id}-silk)`}),
      animatedPath(bottomThread, '24s', -11, {fill: `url(#${id}-bottom)`, opacity: '.62', filter: `url(#${id}-silk)`})
    ]);
    const traceGroup = node('g', {'data-wave39-layer': 'bottom-trace', opacity: '.25'}, [
      envelope('28s', -18, .85),
      animatedPath(trace, '28s', -18, {fill: 'none', stroke: `url(#${id}-trace)`, 'stroke-width': '6', 'stroke-opacity': '.5', filter: `url(#${id}-glow)`}),
      animatedPath(trace, '28s', -18, {fill: 'none', stroke: `url(#${id}-trace)`, 'stroke-width': '1.1', 'stroke-opacity': '.95'})
    ]);
    svg.append(defs, topGroup, bottomGroup, traceGroup);
    return svg;
  }
  function syncOne(target, svg) {
    const paused = document.hidden || media.matches || !isAuthorized(target) || !target.getClientRects().length;
    try { paused ? svg.pauseAnimations() : svg.unpauseAnimations(); } catch (_error) { /* Static SVG remains available in older WebViews. */ }
    svg.dataset.wave39Paused = String(paused);
    // Leave the previous renderer in the DOM so its own observer stays idle.
    if (isAppSurface(target)) target.querySelectorAll(':scope > .school31-wave, :scope > .header22-wave').forEach(old => {
      try { old.pauseAnimations(); } catch (_error) {}
    });
  }
  function mount(target) {
    if (!target || target.nodeType !== 1) return null;
    let svg = mounted.get(target);
    if (!svg || svg.parentElement !== target) {
      svg = [...target.children].find(child => child.matches('svg.school39-soft-edge-waves'));
      if (!svg) { svg = makeWave(); target.prepend(svg); }
      mounted.set(target, svg);
      target.classList.add('school39-wave-host');
    }
    syncOne(target, svg);
    return svg;
  }
  function refresh() {
    queued = false;
    mounted.forEach((svg, target) => {
      if (!target.isConnected) {
        try { svg.pauseAnimations(); } catch (_error) {}
        mounted.delete(target);
      }
    });
    document.querySelectorAll(targetSelector).forEach(mount);
  }
  function schedule() {
    if (!queued) { queued = true; queueMicrotask(refresh); }
  }
  function status(target) {
    if (!target) target = [...mounted.keys()].find(element => isAppSurface(element) && element.getClientRects().length)
      || [...mounted.keys()].find(element => element.getClientRects().length);
    const svg = mounted.get(target);
    if (!svg) return {renderer: 'school39-soft-edge-waves', available: false, running: false};
    let paused = true, elapsed = 0, supported = false;
    try {
      supported = typeof svg.pauseAnimations === 'function' && typeof svg.getCurrentTime === 'function';
      paused = !supported || svg.animationsPaused();
      elapsed = supported ? svg.getCurrentTime() * 1000 : 0;
    } catch (_error) {}
    return {
      renderer: 'school39-soft-edge-waves', available: true, supported,
      running: supported && !paused && !document.hidden && !media.matches && isAuthorized(target),
      paused, reducedMotion: media.matches, hidden: document.hidden,
      elapsedMs: Math.round(elapsed), layerCount: 3, waveCount: 3,
      svgCount: mounted.size, durations: ['20s', '24s', '28s'],
      width: target.clientWidth, height: target.clientHeight
    };
  }
  window.SchoolWave39 = Object.freeze({mount, refresh, status});
  if (previousBackground) window.AppSchoolingBackground = Object.freeze({...previousBackground, status: () => {
    const target = [...mounted.keys()].find(element => isAppSurface(element) && element.getClientRects().length);
    return target ? status(target) : previousBackground.status?.() || status();
  }});
  document.addEventListener('visibilitychange', schedule);
  ['appschooling:access-ready', 'appschooling:access-locked', 'appschooling:access-status']
    .forEach(event => document.addEventListener(event, schedule));
  if (media.addEventListener) media.addEventListener('change', schedule);
  else media.addListener(schedule);
  const observer = new MutationObserver(schedule);
  observer.observe(document.body || root, {childList: true, subtree: true, attributes: true, attributeFilter: ['data-school-wave39', 'hidden', 'aria-hidden']});
  observer.observe(root, {attributes: true, attributeFilter: ['data-school-access']});
  refresh();
})();
