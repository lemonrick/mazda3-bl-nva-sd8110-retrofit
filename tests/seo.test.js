import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, join } from 'node:path';
import { chromium } from 'playwright-core';
import { PAGES, SITE } from '../src/wiring-data.js';

const root = resolve(import.meta.dirname, '..');
const docsRoot = resolve(root, 'docs');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function resolveChromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/home/rmistik/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
  ].filter(Boolean);
  return candidates.find(candidate => existsSync(candidate));
}

let server, browser, url;

test.before(async () => {
  server = createServer(async (req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const file = resolve(docsRoot, '.' + pathname, pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(docsRoot + '/')) {
      res.writeHead(403).end();
      return;
    }
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  url = 'http://127.0.0.1:' + server.address().port;
  const executablePath = resolveChromePath();
  browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox'],
  });
});

test.after(async () => {
  await browser?.close();
  await new Promise(ok => server?.close(ok));
});

test('sitemap.xml, robots.txt, llms.txt, .nojekyll, and 1200x630 OG PNG are valid', async () => {
  assert.ok(existsSync(join(docsRoot, '.nojekyll')), 'docs/.nojekyll should exist for GitHub Pages');

  const sitemap = await readFile(join(docsRoot, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const expectedLocs = PAGES.map(p => `${SITE.baseUrl}${p.path}`);
  assert.deepEqual(locs, expectedLocs);

  const robots = await readFile(join(docsRoot, 'robots.txt'), 'utf8');
  assert.match(robots, /User-agent:\s*\*/);
  assert.match(robots, /Allow:\s*\//);
  assert.ok(robots.includes(`Sitemap: ${SITE.baseUrl}/sitemap.xml`));

  const llms = await readFile(join(docsRoot, 'llms.txt'), 'utf8');
  for (const expected of expectedLocs) {
    assert.ok(llms.includes(expected), `llms.txt should reference ${expected}`);
  }

  const ogBuf = await readFile(join(docsRoot, SITE.ogImagePath));
  assert.equal(ogBuf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'OG image must be a valid PNG');
  const width = ogBuf.readUInt32BE(16);
  const height = ogBuf.readUInt32BE(20);
  assert.equal(width, 1200);
  assert.equal(height, 630);
});

test('all pages have unique SEO metadata, valid JSON-LD, intact internal links, and sized images without JS', async () => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const titles = new Set();
  const descriptions = new Set();

  for (const pageDef of PAGES) {
    const page = await ctx.newPage();
    const res = await page.goto(url + pageDef.path, { waitUntil: 'load' });
    assert.equal(res.status(), 200, `${pageDef.path} should return HTTP 200`);

    const audit = await page.evaluate(() => {
      const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(el => Number(el.tagName[1]));
      const skippedHeading = headings.some((lvl, i) => i > 0 && lvl > headings[i - 1] + 1);
      const jsonLdScripts = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent);
      const imgs = [...document.querySelectorAll('img')].map(img => ({
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt'),
        width: img.getAttribute('width'),
        height: img.getAttribute('height'),
      }));
      const badTargetBlank = [...document.querySelectorAll('a[target="_blank"]')]
        .filter(a => !(a.getAttribute('rel') || '').includes('noopener'))
        .map(a => a.getAttribute('href'));
      const internalHrefs = [...document.querySelectorAll('a[href]')]
        .map(a => a.getAttribute('href'))
        .filter(h => h && !h.startsWith('http://') && !h.startsWith('https://') && !h.startsWith('#') && !h.startsWith('mailto:'));
      return {
        lang: document.documentElement.lang,
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content || '',
        canonical: document.querySelector('link[rel="canonical"]')?.href || '',
        ogTitle: document.querySelector('meta[property="og:title"]')?.content || '',
        ogDesc: document.querySelector('meta[property="og:description"]')?.content || '',
        ogUrl: document.querySelector('meta[property="og:url"]')?.content || '',
        ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
        twitterCard: document.querySelector('meta[name="twitter:card"]')?.content || '',
        h1Count: document.querySelectorAll('h1').length,
        skippedHeading,
        jsonLdScripts,
        imgs,
        badTargetBlank,
        internalHrefs,
        bodyText: (document.body.innerText || '').trim(),
      };
    });

    const expectedCanonical = `${SITE.baseUrl}${pageDef.path}`;
    assert.equal(audit.lang, 'en');
    assert.equal(audit.title, pageDef.title);
    assert.ok(!titles.has(audit.title), `duplicate title on ${pageDef.path}`);
    titles.add(audit.title);

    assert.ok(audit.description.length >= 120 && audit.description.length <= 165, `description length on ${pageDef.path}: ${audit.description.length}`);
    assert.ok(!descriptions.has(audit.description), `duplicate description on ${pageDef.path}`);
    descriptions.add(audit.description);

    assert.equal(audit.canonical, expectedCanonical);
    assert.equal(audit.ogTitle, pageDef.title);
    assert.equal(audit.ogDesc, pageDef.description);
    assert.equal(audit.ogUrl, expectedCanonical);
    assert.equal(audit.ogImage, `${SITE.baseUrl}/${SITE.ogImagePath}`);
    assert.equal(audit.twitterCard, 'summary_large_image');

    assert.equal(audit.h1Count, 1, `${pageDef.path} must have exactly one H1`);
    assert.equal(audit.skippedHeading, false, `${pageDef.path} must not skip heading levels`);
    assert.deepEqual(audit.badTargetBlank, [], `${pageDef.path} has target=_blank links missing rel=noopener`);

    // Validate JSON-LD
    assert.equal(audit.jsonLdScripts.length, 1);
    const ld = JSON.parse(audit.jsonLdScripts[0]);
    assert.equal(ld['@context'], 'https://schema.org');
    assert.ok(Array.isArray(ld['@graph']) && ld['@graph'].length >= 3);
    const types = new Set(ld['@graph'].map(n => n['@type']));
    assert.ok(types.has('WebPage'));
    assert.ok(types.has('TechArticle'));
    assert.ok(types.has('ImageObject'));
    if (pageDef.slug === '') {
      assert.ok(types.has('WebSite'));
      assert.ok(types.has('SoftwareSourceCode'));
    } else {
      assert.ok(types.has('BreadcrumbList'));
    }

    // Validate images (alt, width, height, local file exists)
    for (const img of audit.imgs) {
      assert.ok(img.alt && img.alt.trim().length > 10, `missing/short alt on ${pageDef.path}: ${img.src}`);
      assert.ok(Number(img.width) > 0 && Number(img.height) > 0, `missing dimensions on ${pageDef.path}: ${img.src}`);
      const resolvedUrl = new URL(img.src, url + pageDef.path);
      const checkRes = await page.request.get(resolvedUrl.href);
      assert.equal(checkRes.status(), 200, `broken image ${img.src} on ${pageDef.path}`);
    }

    // Validate internal links return HTTP 200
    for (const href of new Set(audit.internalHrefs)) {
      const target = new URL(href, url + pageDef.path);
      target.hash = '';
      target.search = '';
      const checkRes = await page.request.get(target.href);
      assert.equal(checkRes.status(), 200, `broken internal link "${href}" on ${pageDef.path} -> ${target.href}`);
    }

    await page.close();
  }

  await ctx.close();
});

test('critical technical content is fully readable without JavaScript across all pages', async () => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });

  // Home page without JS
  const home = await ctx.newPage();
  await home.goto(url + '/', { waitUntil: 'load' });
  assert.equal(await home.locator('#table-body tr').count(), 18);
  assert.equal(await home.locator('#finish-panel').isVisible(), true, 'GPS/AUX panel must be visible without JS');
  assert.equal(await home.locator('#camera-splice').isVisible(), true, 'camera splice guide must be visible without JS');
  const homeText = await home.locator('body').innerText();
  assert.match(homeText, /Mazda · pin 2 \(1B\)/);
  assert.match(homeText, /POWER · pin 16/);
  assert.match(homeText, /SENSE · pin 7/);
  assert.match(homeText, /Hirose GT5/);
  assert.ok(homeText.split(/\s+/).length >= 900, 'home page should have rich static technical text without JS');
  await home.close();

  // Pinout page without JS
  const pinout = await ctx.newPage();
  await pinout.goto(url + '/pinout/', { waitUntil: 'load' });
  assert.equal(await pinout.locator('#mazda-24 tbody tr').count(), 24);
  assert.equal(await pinout.locator('#power-20 tbody tr').count(), 20);
  assert.equal(await pinout.locator('#sense-8 tbody tr').count(), 8);
  assert.equal(await pinout.locator('#av-in-8 tbody tr').count(), 8);
  await pinout.close();

  // Reverse camera page without JS
  const cam = await ctx.newPage();
  await cam.goto(url + '/reverse-camera/', { waitUntil: 'load' });
  const camText = await cam.locator('body').innerText();
  assert.match(camText, /SENSE · pin 1/);
  assert.match(camText, /SENSE · pin 5/);
  assert.match(camText, /SENSE · pin 7/);
  assert.match(camText, /MUTE/);
  await cam.close();

  // GPS page without JS
  const gps = await ctx.newPage();
  await gps.goto(url + '/gps-antenna/', { waitUntil: 'load' });
  const gpsText = await gps.locator('body').innerText();
  assert.match(gpsText, /Hirose GT5/);
  assert.match(gpsText, /Mazda pin 9/);
  assert.match(gpsText, /SENSE pin 8/);
  assert.match(gpsText, /36, 36, 32, 35/);
  await gps.close();

  // Retrofit guide page without JS
  const guide = await ctx.newPage();
  await guide.goto(url + '/retrofit-guide/', { waitUntil: 'load' });
  const guideText = await guide.locator('body').innerText();
  assert.match(guideText, /BDA666ARXB/);
  assert.match(guideText, /CAN/);
  assert.match(guideText, /NVA-SD8110EU/);
  await guide.close();

  await ctx.close();
});

test('interactive deep links (?wire= and ?category=) and mobile layouts work cleanly on all 5 pages', async () => {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desktop.goto(url + '/?wire=steer1', { waitUntil: 'networkidle' });
  assert.match(await desktop.locator('#connection-title').textContent(), /Steering 1/);
  await desktop.goto(url + '/?category=camera', { waitUntil: 'networkidle' });
  assert.match(await desktop.locator('#connection-title').textContent(), /Camera video/);
  await desktop.close();

  for (const pageDef of PAGES) {
    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    const errors = [];
    const external = [];
    mobile.on('pageerror', err => errors.push(err.message));
    mobile.on('request', req => {
      if (!req.url().startsWith(url)) external.push(req.url());
    });
    await mobile.goto(url + pageDef.path, { waitUntil: 'networkidle' });
    const widths = await mobile.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    assert.ok(widths.scroll <= widths.client + 2, `mobile overflow on ${pageDef.path}: ${JSON.stringify(widths)}`);
    assert.deepEqual(errors, [], `pageerror on ${pageDef.path}`);
    assert.deepEqual(external, [], `unexpected external request on ${pageDef.path}`);
    await mobile.close();
  }
});

test('all 5 pages over HTTP have zero console warnings/errors, zero failed requests, and working local fonts', async () => {
  for (const pageDef of PAGES) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const consoleMsgs = [];
    const pageErrors = [];
    const failedReqs = [];
    const badHttp = [];

    page.on('console', msg => consoleMsgs.push(`[${msg.type()}] ${msg.text()}`));
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('requestfailed', req => failedReqs.push(`${req.url()} (${req.failure()?.errorText})`));
    page.on('response', res => {
      if (res.status() >= 400) badHttp.push(`${res.status()} ${res.url()}`);
    });

    await page.goto(url + pageDef.path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    const fontCheck = await page.evaluate(() => {
      const loaded = [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family}:${f.weight}`);
      return {
        barlow700: document.fonts.check('700 24px "Barlow Condensed"'),
        plex400: document.fonts.check('400 16px "IBM Plex Sans"'),
        plex600: document.fonts.check('600 16px "IBM Plex Sans"'),
        h1Font: getComputedStyle(document.querySelector('h1')).fontFamily,
        bodyFont: getComputedStyle(document.body).fontFamily,
        loaded,
      };
    });

    assert.equal(fontCheck.barlow700, true, `Barlow Condensed 700 not loaded on ${pageDef.path}`);
    assert.equal(fontCheck.plex400, true, `IBM Plex Sans 400 not loaded on ${pageDef.path}`);
    assert.equal(fontCheck.plex600, true, `IBM Plex Sans 600 not loaded on ${pageDef.path}`);
    assert.match(fontCheck.h1Font, /Barlow Condensed/);
    assert.match(fontCheck.bodyFont, /IBM Plex Sans/);

    assert.deepEqual(consoleMsgs, [], `unexpected console output on ${pageDef.path}: ${JSON.stringify(consoleMsgs)}`);
    assert.deepEqual(pageErrors, [], `pageerror on ${pageDef.path}`);
    assert.deepEqual(failedReqs, [], `failed requests on ${pageDef.path}`);
    assert.deepEqual(badHttp, [], `HTTP >= 400 on ${pageDef.path}`);
    await page.close();
  }
});

test('opening index.html directly via file:// loads local fonts and interactive 2D JS with zero console errors', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const consoleMsgs = [];
  const pageErrors = [];
  const failedReqs = [];

  page.on('console', msg => consoleMsgs.push(`[${msg.type()}] ${msg.text()}`));
  page.on('pageerror', err => pageErrors.push(err.message));
  page.on('requestfailed', req => failedReqs.push(`${req.url()} (${req.failure()?.errorText})`));

  await page.goto(`file://${join(docsRoot, 'index.html')}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  assert.equal(await page.evaluate(() => document.fonts.check('700 24px "Barlow Condensed"')), true);
  assert.equal(await page.evaluate(() => document.fonts.check('400 16px "IBM Plex Sans"')), true);
  assert.equal(await page.evaluate(() => document.fonts.check('600 16px "IBM Plex Sans"')), true);

  // Verify interactive JS works over file://
  await page.locator('[data-category="speakers"]').click();
  assert.match(await page.locator('#connection-title').textContent(), /Front left \+/);
  await page.locator('#source-area [data-pin="mazda:18"]').click();
  assert.match(await page.locator('#connection-title').textContent(), /Switched accessory power/);
  await page.locator('#source-area [data-rotate="mazda"]').click();
  assert.match(await page.locator('#source-area .orientation-label').textContent(), /key down/);

  // Clicking 3D over file:// falls back gracefully to 2D without throwing console errors
  await page.locator('#source-area [data-mode="3d"]').click();
  assert.match(await page.locator('#source-area .three-error').textContent(), /HTTP server|GitHub Pages/);
  assert.equal(await page.locator('#source-area .connector-svg').count(), 1);

  assert.deepEqual(consoleMsgs, [], `unexpected console output on file://: ${JSON.stringify(consoleMsgs)}`);
  assert.deepEqual(pageErrors, [], `pageerror on file://`);
  assert.deepEqual(failedReqs, [], `failed requests on file://`);
  await page.close();
});
