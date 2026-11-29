import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname, join } from 'node:path';
import { chromium } from 'playwright-core';
import { createHash } from 'node:crypto';

const root = resolve(import.meta.dirname, '..');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' };
let server, browser, url;

test.before(async () => {
  server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + path, path.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + '/')) { res.writeHead(403).end(); return; }
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  url = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
});
test.after(async () => {
  await browser?.close();
  await new Promise(ok => server?.close(ok));
});

test('desktop 2D default, optional 3D models, views, and legacy page work offline', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [], external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (!request.url().startsWith(url)) external.push(request.url()); });
  await page.goto(url + '/', { waitUntil: 'networkidle' });
  await page.locator('#source-area .connector-svg').waitFor();
  await mkdir(join(root, 'test-results'), { recursive: true });
  await page.screenshot({ path: join(root, 'test-results/desktop.png'), fullPage: true });
  assert.equal(await page.locator('.connector-svg').count(), 2);
  assert.equal(await page.locator('.three-stage canvas').count(), 0);
  assert.equal(await page.locator('#source-area [data-mode="2d"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#target-area [data-mode="2d"]').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(await page.locator('#source-area .mode-tools button').evaluateAll(buttons => buttons.map(button => button.dataset.mode)), ['2d', '3d']);
  await page.locator('#source-area [data-mode="3d"]').click();
  await page.locator('#target-area [data-mode="3d"]').click();
  await page.locator('.three-stage canvas').first().waitFor();
  assert.equal(await page.locator('.three-stage canvas').count(), 2);
  assert.match(await page.locator('#connection-title').textContent(), /Constant/);
  assert.equal(await page.locator('#source-area .three-stage').getAttribute('aria-label'), 'Interactive 3D schematic of Mazda · 24 pins; selected pin 2');
  assert.equal(await page.locator('#target-area .three-stage').getAttribute('aria-label'), 'Interactive 3D schematic of POWER · 20 pins; selected pin 1');
  await page.locator('#source-area [data-view="back"]').click();
  assert.equal(await page.locator('#source-area [data-view="back"]').getAttribute('aria-pressed'), 'true');
  await page.locator('#source-area [data-mode="2d"]').click();
  await page.locator('#source-area [data-rotate="mazda"]').click();
  assert.match(await page.locator('#source-area .orientation-label').textContent(), /key down/);
  await page.locator('#source-area [data-reset-view="mazda"]').click();
  assert.match(await page.locator('#source-area .orientation-label').textContent(), /key up/);
  assert.equal(await page.locator('#source-area .connector-svg').count(), 1);
  assert.equal(await page.locator('#source-area [data-pin="mazda:18"]').count(), 1);
  await page.locator('#source-area [data-pin="mazda:18"]').click();
  assert.match(await page.locator('#connection-title').textContent(), /Switched accessory/);
  await page.locator('#source-area [data-mode="3d"]').click();
  await page.locator('#source-area .three-stage canvas').waitFor();
  await page.locator('[data-category="camera"]').click();
  assert.match(await page.locator('#connection-title').textContent(), /Camera video/);
  assert.equal(await page.locator('#source-area .connector-svg').count(), 1);
  assert.equal(await page.locator('#target-area .connector-svg').count(), 1);
  await page.locator('[data-category="speed"]').click();
  assert.equal(await page.locator('#target-area [data-pin="sense:8"]').count(), 1);
  const legacy = await browser.newPage();
  await legacy.goto(url + '/index-legacy.html');
  assert.equal(await legacy.locator('.three-stage').count(), 0);
  assert.equal(await legacy.locator('.connector-svg').count(), 2);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await legacy.close();
  await page.close();
});

test('mobile layout remains usable without horizontal page overflow', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url + '/', { waitUntil: 'networkidle' });
  await page.locator('#source-area .connector-svg').waitFor();
  await page.screenshot({ path: join(root, 'test-results/mobile.png'), fullPage: true });
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  assert.ok(widths.scroll <= widths.client + 2, JSON.stringify(widths));
  assert.equal(await page.locator('#target-area [data-mode="2d"]').getAttribute('aria-pressed'), 'true');
  await page.locator('#target-area [data-mode="3d"]').click();
  await page.locator('#target-area .three-stage canvas').waitFor();
  await page.locator('#target-area [data-mode="2d"]').click();
  assert.equal(await page.locator('#target-area .connector-svg').count(), 1);
  assert.deepEqual(errors, []);
  await page.close();
});

test('3D pins respond to pointer selection and orbit gestures', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url + '/', { waitUntil: 'networkidle' });
  await page.locator('#target-area [data-mode="3d"]').click();
  const canvas = page.locator('#target-area .three-stage canvas');
  await canvas.waitFor();
  const box = await canvas.boundingBox();
  let selected = false;
  for (const y of [0.36, 0.48, 0.58]) {
    for (const x of [0.28, 0.34, 0.4, 0.46, 0.52, 0.58, 0.64]) {
      await canvas.click({ position: { x: box.width * x, y: box.height * y } });
      if (!/Constant/.test(await page.locator('#connection-title').textContent())) { selected = true; break; }
    }
    if (selected) break;
  }
  assert.ok(selected, 'clicking a connected 3D contact should select its wiring step');
  const orbitCanvas = page.locator('#target-area .three-stage canvas');
  const before = await orbitCanvas.screenshot();
  const orbitBox = await orbitCanvas.boundingBox();
  await page.mouse.move(orbitBox.x + orbitBox.width * 0.5, orbitBox.y + orbitBox.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(orbitBox.x + orbitBox.width * 0.7, orbitBox.y + orbitBox.height * 0.45, { steps: 6 });
  await page.mouse.up();
  const after = await orbitCanvas.screenshot();
  await page.screenshot({ path: join(root, 'test-results/orbit.png'), fullPage: false });
  assert.notDeepEqual(before, after);
  await page.locator('#target-area [data-view="back"]').click();
  await page.locator('#target-area .three-stage canvas').waitFor();
  await page.screenshot({ path: join(root, 'test-results/rear.png'), fullPage: false });
  await page.close();
});

test('all 18 wiring steps retain routes and endpoint diagrams', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url + '/', { waitUntil: 'networkidle' });
  const checked = [];
  for (const category of ['camera', 'power', 'speakers', 'steering', 'speed']) {
    await page.locator('[data-category="' + category + '"]').click();
    const count = await page.locator('#connections .wire-button').count();
    for (let i = 0; i < count; i++) {
      await page.locator('#connections .wire-button').nth(i).click();
      const title = (await page.locator('#connection-title').textContent()).trim();
      assert.ok(title);
      assert.match(await page.locator('#route').textContent(), /pin|RCA|wire/i);
      assert.ok(await page.locator('#source-area svg.connector-svg, #source-area .three-stage').count());
      assert.ok(await page.locator('#target-area svg.connector-svg, #target-area .three-stage').count());
      checked.push(title);
    }
  }
  assert.equal(checked.length, 18);
  assert.equal(new Set(checked).size, 18);
  await page.close();
});

test('2D pin maps remain available if the 3D module cannot load', async () => {
  const page = await browser.newPage();
  await page.route('**/assets/three-viewer.js', route => route.abort());
  await page.goto(url + '/', { waitUntil: 'networkidle' });
  await page.locator('#source-area [data-mode="3d"]').click();
  await page.locator('#source-area .three-error').waitFor();
  assert.equal(await page.locator('#source-area .connector-svg').count(), 1);
  assert.equal(await page.locator('#target-area .connector-svg').count(), 1);
  await page.locator('#source-area [data-pin="mazda:18"]').click();
  assert.match(await page.locator('#connection-title').textContent(), /Switched accessory/);
  await page.close();
});

test('reference photos, source dialog, finish panel, and local fonts load', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const missing = [];
  page.on('response', response => { if (response.status() >= 400) missing.push(response.url() + ': ' + response.status()); });
  await page.goto(url + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await page.evaluate(() => document.fonts.check('700 24px "Barlow Condensed"')));
  assert.ok(await page.evaluate(() => document.fonts.check('400 16px "IBM Plex Sans"')));
  await page.locator('#radio-rear summary').click();
  assert.equal(await page.locator('#radio-rear img').count(), 2);
  await page.locator('#open-source').click();
  assert.ok(await page.locator('#source-dialog').evaluate(dialog => dialog.open));
  await page.keyboard.press('Escape');
  assert.ok(!(await page.locator('#source-dialog').evaluate(dialog => dialog.open)));
  await page.locator('[data-category="finish"]').click();
  assert.equal(await page.locator('#finish-panel').isVisible(), true);
  await page.locator('#all-connections summary').click();
  assert.equal(await page.locator('#table-body tr').count(), 18);
  assert.deepEqual(missing, []);
  await page.close();
});

test('bundled library and legacy backup are present', async () => {
  const [bundle, original, current] = await Promise.all([
    readFile(join(root, 'assets/three-viewer.js')),
    readFile(join(root, 'index-legacy.html')),
    readFile(join(root, 'index.html'))
  ]);
  assert.ok(bundle.length > 300_000);
  assert.equal(createHash('sha256').update(original).digest('hex'), '7262eac548118127fbed127c3b0228c6ee38c76ed8775db5a0a9386299aedeee');
  assert.match(original.toString(), /function connectorSVG/);
  assert.ok(!original.includes('three-viewer.js'));
  assert.ok(current.includes('index-legacy.html'));
});
