'use strict';
// Portable integrated WebView fixture. Account/native notice responses are synthetic.
// Usage: node check_waves39.cjs --integrated --project /path/to/android-project --out /path/to/report
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const arg = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const project = path.resolve(arg('--project', path.join(__dirname, '../AppSchooling_AndroidStudio_2_11')));
const root = path.join(project, 'app/src/main/assets/www');
const out = path.resolve(arg('--out', path.join(__dirname, '../qa39-waves')));
const integrated = args.includes('--integrated');
fs.mkdirSync(out, { recursive: true });
const errors = [];
const report = {
  success: false,
  integrated,
  mock_native_bridge: true,
  physical_device_tested: false,
  renderer: 'school39-soft-edge-waves',
  samples_seconds: [0, 8, 16],
  viewports: [],
  login_viewports: [],
  checks: []
};
const mime = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.json': 'application/json'
};
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (pathname === '/favicon.ico') { res.writeHead(204).end(); return; }
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : decodeURIComponent(pathname)));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end(); return;
  }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
let browser;
const digest = buffer => crypto.createHash('sha256').update(buffer).digest('hex');

function mockNative(options = {}) {
  const state = {
    configured: true, authorized: options.authorized !== false, usable: options.authorized !== false, uid: 'wave-fixture-39',
    privacyRequired: false, passwordChangeRequired: false,
    privacyVersion: '2026-12-08.3', researchOptIn: false,
    levelsKnown: true, levels: ['basico_1', 'basico_4'],
    email: 'wave-fixture@example.invalid', busy: false, error: ''
  };
  window.AppSchoolingNative = {
    getAccessStatus: () => JSON.stringify(state),
    getPrivacyStatus: () => JSON.stringify({ ...state, accepted: true, version: state.privacyVersion }),
    getInitialPasswordStatus: () => JSON.stringify({}),
    offerNoticePermission: () => {},
    getNoticeStatus: () => JSON.stringify({ configured: true, permission: 'granted', enabled: true, registration: 'ready' }),
    getNotices: () => JSON.stringify([]), syncStudyReminders: () => {}, applyReminders: () => {},
    markNoticeRead: () => {}, markAllNoticesRead: () => {}, requestNoticePermission: () => {},
    openNoticeSettings: () => {}, recordUsage: () => {}
  };
}

const inspect = page => page.evaluate(() => {
  const header = document.querySelector('.family16-home .family16-header');
  const svg = header?.querySelector(':scope > svg.school39-soft-edge-waves');
  const logo = header?.querySelector('.family16-school-logo');
  const box = element => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
  };
  const nav = document.querySelector('.mobile-nav');
  return {
    status: window.SchoolWave39?.status(header),
    access: document.documentElement.dataset.schoolAccess,
    header: header && box(header),
    logo: logo && box(logo),
    logoAnimation: logo && getComputedStyle(logo).animationName,
    logoTransform: logo && getComputedStyle(logo).transform,
    svgBox: svg && box(svg),
    svgCount: header?.querySelectorAll(':scope > svg.school39-soft-edge-waves').length,
    oldCount: header?.querySelectorAll(':scope > .school31-wave').length,
    oldDisplay: [...(header?.querySelectorAll(':scope > .school31-wave') || [])].map(node => getComputedStyle(node).display),
    paused: svg?.animationsPaused(),
    background: header && getComputedStyle(header).backgroundColor,
    beforeAnimation: header && getComputedStyle(header, '::before').animationName,
    afterDisplay: header && getComputedStyle(header, '::after').display,
    layers: svg && [...svg.querySelectorAll('g[data-wave39-layer]')].map(group => ({
      name: group.getAttribute('data-wave39-layer'),
      duration: group.querySelector('animate')?.getAttribute('dur'),
      morphs: group.querySelectorAll('animate[attributeName="d"]').length,
      opacityAnimation: group.querySelectorAll('animate[attributeName="opacity"]').length
    })),
    circles: svg?.querySelectorAll('circle,ellipse').length,
    scrollWidth: document.documentElement.scrollWidth,
    pageTransform: getComputedStyle(document.querySelector('.page-content')).transform,
    nav: nav && { box: box(nav), position: getComputedStyle(nav).position, transform: getComputedStyle(nav).transform }
  };
});

async function seek(page, seconds, selector = '.family16-home .family16-header') {
  return page.evaluate(async ({ seconds, selector }) => {
    const target = document.querySelector(selector);
    const svg = target.querySelector(':scope > svg.school39-soft-edge-waves');
    svg.pauseAnimations();
    svg.setCurrentTime(seconds);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const layerGeometry = [...svg.querySelectorAll('g[data-wave39-layer]')].map(group => {
      const shape = [...group.querySelectorAll('path')].find(path => path.querySelector('animate[attributeName="d"]'));
      if (!shape) throw Error('Every wave layer requires an actual path morph.');
      const length = shape.getTotalLength();
      const points = [.17, .38, .67].map(fraction => {
        const point = shape.getPointAtLength(length * fraction);
        return { x: point.x, y: point.y };
      });
      return {
        name: group.getAttribute('data-wave39-layer'),
        opacity: Number.parseFloat(getComputedStyle(group).opacity),
        shapeOpacity: Number.parseFloat(getComputedStyle(shape).opacity),
        points
      };
    });
    const box = element => {
      const rect = element.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    };
    return {
      requestedTime: seconds,
      actualTime: svg.getCurrentTime(),
      paused: svg.animationsPaused(),
      layers: layerGeometry,
      header: box(svg.parentElement),
      logo: box(svg.parentElement.querySelector('.family16-school-logo, .access20-logo')),
      logoTransform: getComputedStyle(svg.parentElement.querySelector('.family16-school-logo, .access20-logo')).transform
    };
  }, { seconds, selector });
}

const inspectHeader = (page, selector) => page.locator(selector).evaluate(header => {
  const svg = header.querySelector(':scope > svg.school39-soft-edge-waves');
  const logo = header.querySelector('.family16-school-logo, .access20-logo');
  const box = element => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
  };
  return {
    route: document.documentElement.dataset.appPage,
    access: document.documentElement.dataset.schoolAccess,
    status: SchoolWave39.status(header),
    wave39Count: header.querySelectorAll(':scope > .school39-soft-edge-waves').length,
    allWave39Count: header.querySelectorAll('.school39-soft-edge-waves').length,
    nestedWaveHosts: header.querySelectorAll('.family16-header, .header22-access-hero').length,
    header: box(header), svg: svg && box(svg), logo: logo && box(logo),
    logoTransform: logo && getComputedStyle(logo).transform,
    logoAnimation: logo && getComputedStyle(logo).animationName,
    background: getComputedStyle(header).backgroundColor,
    beforeAnimation: getComputedStyle(header, '::before').animationName,
    beforeBackground: getComputedStyle(header, '::before').backgroundColor,
    afterDisplay: getComputedStyle(header, '::after').display,
    paused: svg?.animationsPaused()
  };
});

function assertHeaderTreatment(header) {
  assert.equal(header.status.renderer, 'school39-soft-edge-waves');
  assert.equal(header.status.running, true);
  assert.equal(header.wave39Count, 1, 'Each visible app/login header mounts one renderer.');
  assert.equal(header.allWave39Count, 1, 'Header targets may not overlap or nest duplicate renderers.');
  assert.equal(header.nestedWaveHosts, 0);
  assert.equal(header.background, 'rgb(185, 28, 36)');
  assert.equal(header.beforeAnimation, 'none', 'The preceding dark red animation must be disabled.');
  assert.equal(header.afterDisplay, 'none');
  assert.equal(header.paused, false);
  assert.equal(header.logoAnimation, 'none');
  assert(Math.abs(header.svg.width - header.header.width) < 1);
  assert(Math.abs(header.svg.height - header.header.height) < 1);
}

function assertActualMotion(samples) {
  for (let index = 0; index < samples[0].layers.length; index += 1) {
    const layers = samples.map(sample => sample.layers[index]);
    const movements = layers.slice(1).map(layer => Math.max(...layer.points.map((point, i) =>
      Math.hypot(point.x - layers[0].points[i].x, point.y - layers[0].points[i].y))));
    assert(movements.some(distance => distance > 1), layers[0].name + ' path geometry must visibly morph at actual SVG times.');
    const opacity = layers.map(layer => layer.opacity * layer.shapeOpacity);
    assert(Math.max(...opacity) - Math.min(...opacity) > .015,
      layers[0].name + ' must fade in/out, measured from computed animated opacity.');
    assert(opacity.every(value => Number.isFinite(value) && value >= 0 && value <= 1));
  }
}

(async () => {
  assert(integrated, 'Use --integrated; this fixture never injects replacement CSS or renderer JavaScript.');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /waves39\.css/, 'The integrated index must include the real wave CSS asset.');
  assert.match(html, /waves39\.js/, 'The integrated index must include the real wave renderer asset.');
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  browser = await chromium.launch({
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}),
    headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
  for (const [width, height] of [[320, 568], [390, 760]]) {
    const context = await browser.newContext({
      viewport: { width, height }, locale: 'es-CL', isMobile: true, hasTouch: true, reducedMotion: 'no-preference'
    });
    await context.addInitScript(mockNative);
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:' + server.address().port, { waitUntil: 'networkidle' });
    await page.locator('#app').waitFor({ state: 'visible' });
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.family16-home .family16-header > svg.school39-soft-edge-waves').waitFor();
    const first = await inspect(page);
    assert.equal(first.access, 'authorized');
    assert.equal(first.status.renderer, 'school39-soft-edge-waves');
    assert.equal(first.status.running, true);
    assert.equal(first.paused, false);
    assert.equal(first.svgCount, 1);
    assert.equal(first.oldCount, 1, 'Keep the old renderer node hidden so its observer does not repeatedly recreate it.');
    assert(first.oldDisplay.every(display => display === 'none'));
    assert.equal(first.background, 'rgb(185, 28, 36)');
    assert.equal(first.beforeAnimation, 'none');
    assert.equal(first.afterDisplay, 'none');
    assert.equal(first.circles, 0);
    assert.equal(first.layers.length, 3);
    assert.deepEqual(first.layers.map(layer => layer.name), ['top-silk', 'bottom-silk', 'bottom-trace']);
    assert.deepEqual(first.layers.map(layer => layer.duration), ['20s', '24s', '28s']);
    first.layers.forEach(layer => {
      assert(layer.morphs >= 1, layer.name + ' requires its own morph.');
      assert(layer.opacityAnimation >= 1, layer.name + ' requires its own staggered fade.');
    });
    assert(first.header.height >= 148 && first.header.height <= 181, 'Preserve the approved compact header height.');
    assert(first.logo.width > 100 && first.logo.width < width, 'The approved center logo remains visible.');
    assert.equal(first.logoAnimation, 'none');
    assert.equal(first.pageTransform, 'none');
    assert(first.scrollWidth <= width + 1, 'Wave edges may not create horizontal overflow.');
    assert(Math.abs(first.svgBox.width - first.header.width) < 1);
    assert(Math.abs(first.svgBox.height - first.header.height) < 1);
    assert.equal(first.nav.position, 'fixed');
    const samples = [], hashes = [];
    for (const seconds of [0, 8, 16]) {
      const sample = await seek(page, seconds);
      assert(Math.abs(sample.actualTime - seconds) < .05, 'Sample the actual SVG timeline.');
      assert.equal(sample.paused, true);
      assert.deepEqual(sample.header, first.header, 'Waves must not change header geometry.');
      assert.deepEqual(sample.logo, first.logo, 'The school logo must stay still.');
      assert.equal(sample.logoTransform, first.logoTransform);
      samples.push(sample);
      const screenshot = await page.screenshot({ path: path.join(out, 'inicio-ondas39-' + width + '-t' + seconds + '.png') });
      hashes.push(digest(screenshot));
    }
    assertActualMotion(samples);
    assert.equal(new Set(hashes).size, 3, 'The screenshot must visibly differ at all three sampled times.');
    const settled = await inspect(page);
    assert.equal(settled.svgCount, 1, 'Renderer must mount once, without an observer recreation loop.');
    assert.deepEqual(settled.header, first.header);
    assert.deepEqual(settled.logo, first.logo);

    await page.evaluate(() => document.querySelector('.school39-soft-edge-waves').unpauseAnimations());
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForTimeout(60);
    const reduced = await inspect(page);
    assert.equal(reduced.status.running, false);
    assert.equal(reduced.status.reducedMotion, true);
    assert.equal(reduced.paused, true);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForTimeout(60);
    assert.equal((await inspect(page)).status.running, true);

    // Simulate the visibility callback because headless background tabs do not
    // consistently expose the Android WebView visibility lifecycle.
    const hidden = await page.evaluate(async () => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
      await new Promise(resolve => requestAnimationFrame(resolve));
      const header = document.querySelector('.family16-home .family16-header');
      return { status: SchoolWave39.status(header), paused: header.querySelector('.school39-soft-edge-waves').animationsPaused() };
    });
    assert.equal(hidden.status.hidden, true);
    assert.equal(hidden.status.running, false);
    assert.equal(hidden.paused, true);
    await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(60);
    assert.equal((await inspect(page)).status.running, true);

    const locked = await page.evaluate(async () => {
      document.documentElement.dataset.schoolAccess = 'locked';
      await new Promise(resolve => requestAnimationFrame(resolve));
      const header = document.querySelector('.family16-home .family16-header');
      return { status: SchoolWave39.status(header), paused: header.querySelector('.school39-soft-edge-waves').animationsPaused() };
    });
    assert.equal(locked.status.running, false);
    assert.equal(locked.paused, true);
    await page.evaluate(() => { document.documentElement.dataset.schoolAccess = 'authorized'; });
    await page.waitForTimeout(60);
    assert.equal((await inspect(page)).status.running, true);

    const secondary = [];
    for (const route of ['examenes', 'academia', 'recursos', 'estrategias']) {
      if (route !== 'estrategias' && route !== 'examenes') {
        await page.locator('.mobile-nav [data-page="inicio"]').click();
        await page.waitForTimeout(380);
      }
      await page.locator(route === 'estrategias' ? '.family16-resource-link[data-page="estrategias"]' : '.menu15-tile[data-page="' + route + '"]').click();
      await page.waitForTimeout(380);
      const header = await inspectHeader(page, '.family16-header');
      assert.equal(header.route, route);
      assertHeaderTreatment(header);
      const routeSamples = [];
      for (const seconds of [0, 8, 16]) {
        const sample = await seek(page, seconds, '.family16-header');
        assert.deepEqual(sample.header, header.header, route + ' header geometry remains unchanged.');
        assert.deepEqual(sample.logo, header.logo, route + ' logo geometry remains unchanged.');
        assert.equal(sample.logoTransform, header.logoTransform);
        routeSamples.push(sample);
      }
      assertActualMotion(routeSamples);
      secondary.push({ route, header, samples: routeSamples });
      await page.locator('.family16-header > .school39-soft-edge-waves').evaluate(svg => svg.unpauseAnimations());
    }
    await page.locator('.mobile-nav [data-page="inicio"]').click();
    await page.waitForTimeout(380);
    assert.equal((await inspect(page)).svgCount, 1, 'Returning home remounts a single renderer.');
    report.viewports.push({ width, height, first, samples, reduced, syntheticHidden: hidden, syntheticLocked: locked, secondary });
    await context.close();

    // The actual unauthorized native response opens the real login surface;
    // no replacement form or renderer is injected into this context.
    const loginContext = await browser.newContext({
      viewport: { width, height }, locale: 'es-CL', isMobile: true, hasTouch: true, reducedMotion: 'no-preference'
    });
    await loginContext.addInitScript(mockNative, { authorized: false });
    const loginPage = await loginContext.newPage();
    loginPage.on('pageerror', error => errors.push(error.message));
    await loginPage.goto('http://127.0.0.1:' + server.address().port, { waitUntil: 'networkidle' });
    await loginPage.locator('#school-access').waitFor({ state: 'visible' });
    await loginPage.evaluate(() => document.fonts.ready);
    await loginPage.locator('#school-access .header22-access-hero > .school39-soft-edge-waves').waitFor();
    const login = await inspectHeader(loginPage, '#school-access .header22-access-hero');
    assert.equal(login.access, 'locked');
    assertHeaderTreatment(login);
    const loginSamples = [];
    for (const seconds of [0, 8, 16]) {
      const sample = await seek(loginPage, seconds, '#school-access .header22-access-hero');
      assert.deepEqual(sample.header, login.header, 'Login wave must fill the same complete hero.');
      assert.deepEqual(sample.logo, login.logo, 'Login logo remains still.');
      assert.equal(sample.logoTransform, login.logoTransform);
      loginSamples.push(sample);
      await loginPage.screenshot({ path: path.join(out, 'acceso-ondas39-' + width + '-t' + seconds + '.png') });
    }
    assertActualMotion(loginSamples);
    await loginPage.locator('#school-access .school39-soft-edge-waves').evaluate(svg => svg.unpauseAnimations());
    const stillLocked = await inspectHeader(loginPage, '#school-access .header22-access-hero');
    assert.equal(stillLocked.access, 'locked');
    assert.equal(stillLocked.status.running, true, 'The visible login hero keeps moving while app access is locked.');
    await loginPage.emulateMedia({ reducedMotion: 'reduce' });
    await loginPage.waitForTimeout(60);
    const loginReduced = await inspectHeader(loginPage, '#school-access .header22-access-hero');
    assert.equal(loginReduced.status.running, false);
    assert.equal(loginReduced.paused, true);
    await loginPage.emulateMedia({ reducedMotion: 'no-preference' });
    await loginPage.waitForTimeout(60);
    assert.equal((await inspectHeader(loginPage, '#school-access .header22-access-hero')).status.running, true);
    report.login_viewports.push({ width, height, first: login, samples: loginSamples, lockedRunning: stillLocked.status.running, reduced: loginReduced.status });
    await loginContext.close();
  }
  assert.deepEqual(errors, [], 'The integrated app must have no uncaught page errors.');
  report.checks.push(
    'Integrated HTML uses the actual renderer/CSS assets; only the native account/notice bridge is mocked.',
    'Three independent edge layers morph and fade over 20, 24 and 28 seconds; actual SVG geometry, computed opacity and screenshots differ at 0/8/16 seconds.',
    'The base red, compact header size, static logo, page layout and fixed navigation remain intact at 320 px and 390 px.',
    'The preceding single wave stays hidden without recreation; no circular shapes or overlapping header renderers are introduced.',
    'Examenes, academia, recursos and estrategias use one wave renderer on the same approved red base, with the old dark red treatment disabled and their logo/header geometry preserved.',
    'The real unauthorized login surface fills its entire hero with the same renderer at 320/390 px and continues while access is locked.',
    'Reduced motion and visibility callbacks pause SVG animations; locked app headers pause while the visible login hero runs; returning to normal resumes them.'
  );
  report.success = true;
})().catch(error => {
  report.error = error.stack;
  process.exitCode = 1;
}).finally(async () => {
  report.errors = errors;
  fs.writeFileSync(path.join(out, 'waves39-report.json'), JSON.stringify(report, null, 2));
  await browser?.close();
  server.close();
  console.log(JSON.stringify(report));
});
