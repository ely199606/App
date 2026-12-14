/* Feathered corner silk. Inline SVG only; no images, canvas clock, or layout changes. */
(() => {
  'use strict';
  if (window.SchoolWave40) return;
  const NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const previousBackground = window.AppSchoolingBackground;
  const mounted = new Map();
  let serial = 0, queued = false;
  const targetSelector = '.family16-header, #school-access .header22-access-hero, [data-school-wave40]';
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
  function envelope(duration, phase, floor, peak) {
    return node('animate', {
      attributeName: 'opacity', values: `${floor};${peak};${floor + (peak - floor) * .42};${floor}`,
      keyTimes: '0;.36;.72;1', dur: duration, begin: `${phase}s`,
      repeatCount: 'indefinite', calcMode: 'spline',
      keySplines: '.42 0 .58 1;.42 0 .58 1;.42 0 .58 1'
    });
  }
  function gradient(id, coordinates, stops) {
    return node('linearGradient', {id, gradientUnits: 'userSpaceOnUse', ...coordinates},
      stops.map(([offset, opacity]) => node('stop', {offset, 'stop-color': '#fff', 'stop-opacity': opacity})));
  }
  function makeWave() {
    const id = `school40-${++serial}`;
    const svg = node('svg', {
      class: 'school40-soft-edge-waves', viewBox: '0 0 1000 400',
      preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false',
      'data-wave40-durations': '20s,24s,28s', 'data-wave40-style': 'feathered-corner-silk'
    });
    const sweep = gradient(`${id}-sweep`, {x1: -140, y1: 0, x2: 370, y2: 0},
      [['0%', 0], ['22%', .015], ['41%', .16], ['52%', .42], ['66%', .13], ['100%', 0]]);
    sweep.append(node('animateTransform', {
      attributeName: 'gradientTransform', type: 'translate',
      values: '-550 0;1120 0;-550 0', keyTimes: '0;.5;1',
      dur: '28s', begin: '-5s', repeatCount: 'indefinite',
      calcMode: 'spline', keySplines: '.42 0 .58 1;.42 0 .58 1'
    }));
    const defs = node('defs', {}, [
      // A broad, feathered field sits above each luminous curved lower edge.
      // These local white values stay sheer against the solid school red.
      gradient(`${id}-top-fabric`, {x1: -40, y1: 12, x2: 115, y2: 153},
        [['0%', 0], ['17%', .025], ['42%', .10], ['69%', .19], ['87%', .22], ['100%', .035]]),
      gradient(`${id}-bottom-fabric`, {x1: 780, y1: 215, x2: 963, y2: 344},
        [['0%', 0], ['17%', .025], ['39%', .10], ['69%', .18], ['88%', .20], ['100%', .025]]),
      gradient(`${id}-top-fade`, {x1: -100, y1: 0, x2: 540, y2: 0},
        [['0%', .75], ['20%', 1], ['52%', .96], ['76%', .50], ['100%', 0]]),
      gradient(`${id}-bottom-fade`, {x1: 650, y1: 0, x2: 1130, y2: 0},
        [['0%', 0], ['19%', .28], ['45%', .78], ['73%', 1], ['100%', .68]]),
      gradient(`${id}-trace-base`, {x1: -80, y1: 0, x2: 1120, y2: 0},
        [['0%', 0], ['18%', .055], ['53%', .10], ['84%', .075], ['100%', 0]]),
      sweep,
      node('mask', {id: `${id}-top-mask`, maskUnits: 'userSpaceOnUse', x: -160, y: -110, width: 800, height: 340},
        [node('rect', {x: -160, y: -110, width: 800, height: 340, fill: `url(#${id}-top-fade)`})]),
      node('mask', {id: `${id}-bottom-mask`, maskUnits: 'userSpaceOnUse', x: 610, y: 170, width: 590, height: 330},
        [node('rect', {x: 610, y: 170, width: 590, height: 330, fill: `url(#${id}-bottom-fade)`})]),
      node('filter', {id: `${id}-fabric`, x: '-10%', y: '-30%', width: '120%', height: '160%', 'color-interpolation-filters': 'sRGB'},
        [node('feGaussianBlur', {stdDeviation: '2.2'})]),
      node('filter', {id: `${id}-feather`, x: '-15%', y: '-70%', width: '130%', height: '240%', 'color-interpolation-filters': 'sRGB'},
        [node('feGaussianBlur', {stdDeviation: '7.5'})]),
      node('filter', {id: `${id}-silk`, x: '-10%', y: '-35%', width: '120%', height: '170%', 'color-interpolation-filters': 'sRGB'},
        [node('feGaussianBlur', {stdDeviation: '1.8'})]),
      node('filter', {id: `${id}-trace-glow`, x: '-10%', y: '-80%', width: '120%', height: '260%', 'color-interpolation-filters': 'sRGB'},
        [node('feGaussianBlur', {stdDeviation: '3.2'})])
    ]);
    // Cubic command topology is identical in every state. The upper fan curls
    // out of the frame before the centered logo; the smaller fan hugs the right.
    const top = [
      'M -90 108 C 70 145 208 69 310 28 C 385 -3 470 -10 540 -20 L 540 -23 C 434 -12 331 7 230 47 C 132 90 26 86 -90 25 Z',
      'M -90 121 C 78 150 215 78 319 35 C 395 2 478 -7 548 -18 L 548 -21 C 442 -8 342 14 239 54 C 142 99 33 96 -90 37 Z',
      'M -90 98 C 64 135 199 60 300 21 C 376 -9 461 -16 532 -26 L 532 -29 C 426 -18 322 0 221 40 C 122 81 20 75 -90 17 Z'
    ];
    const topCrest = [
      'M -90 108 C 70 145 208 69 310 28 C 385 -3 470 -10 540 -20',
      'M -90 121 C 78 150 215 78 319 35 C 395 2 478 -7 548 -18',
      'M -90 98 C 64 135 199 60 300 21 C 376 -9 461 -16 532 -26'
    ];
    const topFold = [
      'M -90 73 C 52 122 170 91 269 46 C 356 6 440 -13 525 -24',
      'M -90 85 C 60 132 180 99 278 53 C 366 12 448 -9 533 -20',
      'M -90 63 C 45 112 161 82 260 39 C 347 0 432 -19 517 -30'
    ];
    const topInnerFold = [
      'M -90 46 C 30 106 134 104 230 61 C 319 22 413 -8 518 -24',
      'M -90 58 C 39 118 144 113 239 69 C 329 29 421 -4 526 -20',
      'M -90 36 C 23 96 125 95 221 54 C 310 15 405 -14 510 -30'
    ];
    const bottom = [
      'M 700 310 C 820 235 920 240 1080 280 L 1150 319 C 989 254 853 263 744 344 Z',
      'M 690 321 C 809 242 925 247 1088 288 L 1158 328 C 996 261 850 272 735 355 Z',
      'M 711 301 C 831 228 914 231 1072 271 L 1142 310 C 980 245 858 254 755 335 Z'
    ];
    const bottomCrest = [
      'M 700 310 C 820 235 920 240 1080 280',
      'M 690 321 C 809 242 925 247 1088 288',
      'M 711 301 C 831 228 914 231 1072 271'
    ];
    const bottomFold = [
      'M 730 331 C 839 255 944 259 1116 307',
      'M 720 342 C 829 263 950 266 1124 316',
      'M 741 322 C 850 248 938 250 1108 298'
    ];
    const trace = [
      'M -80 330 C 180 370 380 400 620 365 C 820 330 1000 270 1120 286',
      'M -80 346 C 190 385 389 407 631 377 C 833 344 1010 286 1120 300',
      'M -80 316 C 168 356 370 388 608 351 C 807 316 989 257 1120 272'
    ];
    const topGroup = node('g', {'data-wave40-layer': 'top-silk', opacity: '.86', mask: `url(#${id}-top-mask)`}, [
      envelope('20s', -4, .70, .98),
      animatedPath(top, '20s', -4, {fill: `url(#${id}-top-fabric)`, filter: `url(#${id}-fabric)`}),
      animatedPath(topCrest, '20s', -4, {fill: 'none', stroke: '#fff', 'stroke-width': '25', 'stroke-opacity': '.16', filter: `url(#${id}-feather)`}),
      animatedPath(topCrest, '20s', -4, {fill: 'none', stroke: '#fff', 'stroke-width': '7', 'stroke-opacity': '.15', filter: `url(#${id}-silk)`}),
      animatedPath(topFold, '20s', -4, {fill: 'none', stroke: '#fff', 'stroke-width': '10', 'stroke-opacity': '.10', filter: `url(#${id}-feather)`}),
      animatedPath(topFold, '20s', -4, {fill: 'none', stroke: '#fff', 'stroke-width': '1.5', 'stroke-opacity': '.12', filter: `url(#${id}-silk)`}),
      animatedPath(topInnerFold, '20s', -4, {fill: 'none', stroke: '#fff', 'stroke-width': '5', 'stroke-opacity': '.075', filter: `url(#${id}-silk)`}),
      animatedPath(topCrest, '20s', -4, {fill: 'none', stroke: '#fff', 'stroke-width': '1.15', 'stroke-opacity': '.46', 'stroke-linecap': 'round'})
    ]);
    const bottomGroup = node('g', {'data-wave40-layer': 'bottom-silk', opacity: '.80', mask: `url(#${id}-bottom-mask)`}, [
      envelope('24s', -11, .64, .90),
      animatedPath(bottom, '24s', -11, {fill: `url(#${id}-bottom-fabric)`, filter: `url(#${id}-fabric)`}),
      animatedPath(bottomCrest, '24s', -11, {fill: 'none', stroke: '#fff', 'stroke-width': '24', 'stroke-opacity': '.13', filter: `url(#${id}-feather)`}),
      animatedPath(bottomCrest, '24s', -11, {fill: 'none', stroke: '#fff', 'stroke-width': '6', 'stroke-opacity': '.12', filter: `url(#${id}-silk)`}),
      animatedPath(bottomFold, '24s', -11, {fill: 'none', stroke: '#fff', 'stroke-width': '11', 'stroke-opacity': '.10', filter: `url(#${id}-feather)`}),
      animatedPath(bottomFold, '24s', -11, {fill: 'none', stroke: '#fff', 'stroke-width': '1.35', 'stroke-opacity': '.12', filter: `url(#${id}-silk)`}),
      animatedPath(bottomCrest, '24s', -11, {fill: 'none', stroke: '#fff', 'stroke-width': '1.1', 'stroke-opacity': '.36', 'stroke-linecap': 'round'})
    ]);
    const traceGroup = node('g', {'data-wave40-layer': 'bottom-trace', opacity: '.82'}, [
      envelope('28s', -8, .62, .92),
      animatedPath(trace, '28s', -8, {fill: 'none', stroke: `url(#${id}-trace-base)`, 'stroke-width': '6', 'stroke-opacity': '.55', filter: `url(#${id}-trace-glow)`}),
      animatedPath(trace, '28s', -8, {fill: 'none', stroke: `url(#${id}-trace-base)`, 'stroke-width': '1.1', 'stroke-opacity': '.70'}),
      animatedPath(trace, '28s', -8, {fill: 'none', stroke: `url(#${id}-sweep)`, 'stroke-width': '9', 'stroke-opacity': '.65', filter: `url(#${id}-trace-glow)`}),
      animatedPath(trace, '28s', -8, {fill: 'none', stroke: `url(#${id}-sweep)`, 'stroke-width': '1.35', 'stroke-opacity': '.90', 'stroke-linecap': 'round'})
    ]);
    svg.append(defs, topGroup, bottomGroup, traceGroup);
    return svg;
  }
  function syncOne(target, svg) {
    const paused = document.hidden || media.matches || !isAuthorized(target) || !target.getClientRects().length;
    try { paused ? svg.pauseAnimations() : svg.unpauseAnimations(); } catch (_error) { /* Static SVG remains available in older WebViews. */ }
    svg.dataset.wave40Paused = String(paused);
    // Leave the previous renderer in the DOM so its own observer stays idle.
    if (isAppSurface(target)) target.querySelectorAll(':scope > .school31-wave, :scope > .header22-wave, :scope > .school39-soft-edge-waves').forEach(old => {
      try { old.pauseAnimations(); } catch (_error) {}
    });
  }
  function mount(target) {
    if (!target || target.nodeType !== 1) return null;
    let svg = mounted.get(target);
    if (!svg || svg.parentElement !== target) {
      svg = [...target.children].find(child => child.matches('svg.school40-soft-edge-waves'));
      if (!svg) { svg = makeWave(); target.prepend(svg); }
      mounted.set(target, svg);
      target.classList.add('school40-wave-host');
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
    if (!svg) return {renderer: 'school40-soft-edge-waves', available: false, running: false};
    let paused = true, elapsed = 0, supported = false;
    try {
      supported = typeof svg.pauseAnimations === 'function' && typeof svg.getCurrentTime === 'function';
      paused = !supported || svg.animationsPaused();
      elapsed = supported ? svg.getCurrentTime() * 1000 : 0;
    } catch (_error) {}
    return {
      renderer: 'school40-soft-edge-waves', available: true, supported,
      running: supported && !paused && !document.hidden && !media.matches && isAuthorized(target),
      paused, reducedMotion: media.matches, hidden: document.hidden,
      elapsedMs: Math.round(elapsed), layerCount: 3, waveCount: 3,
      svgCount: mounted.size, durations: ['20s', '24s', '28s'],
      width: target.clientWidth, height: target.clientHeight
    };
  }
  window.SchoolWave40 = Object.freeze({mount, refresh, status});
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
  observer.observe(document.body || root, {childList: true, subtree: true, attributes: true, attributeFilter: ['data-school-wave40', 'hidden', 'aria-hidden']});
  observer.observe(root, {attributes: true, attributeFilter: ['data-school-access']});
  refresh();
})();
