#!/usr/bin/env node
/**
 * Generates a crisp 1200x630 Open Graph / Twitter Card PNG preview (assets/og-preview.png)
 * from the project's own original schematic connector SVGs and local fonts.
 */

import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { connectorSVG } from '../src/connector-svg.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = join(ROOT, 'docs');

function resolveChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/home/rmistik/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
  ].filter(Boolean);
  return candidates.find(p => existsSync(p));
}

async function fontDataUri(rel) {
  const buf = await readFile(join(DOCS_DIR, rel));
  return `data:font/woff2;base64,${buf.toString('base64')}`;
}

async function main() {
  const barlow700 = await fontDataUri('assets/fonts/barlow-condensed-latin-700-normal.woff2');
  const plex400 = await fontDataUri('assets/fonts/ibm-plex-sans-latin-400-normal.woff2');
  const plex600 = await fontDataUri('assets/fonts/ibm-plex-sans-latin-600-normal.woff2');

  const mazdaSvg = connectorSVG('mazda', 2);
  const powerSvg = connectorSVG('power', 1);

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @font-face { font-family: "Barlow Condensed"; src: url("${barlow700}") format("woff2"); font-weight: 700; }
  @font-face { font-family: "IBM Plex Sans"; src: url("${plex400}") format("woff2"); font-weight: 400; }
  @font-face { font-family: "IBM Plex Sans"; src: url("${plex600}") format("woff2"); font-weight: 600; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    background: linear-gradient(135deg, #11262e 0%, #173742 55%, #1d4450 100%);
    color: #f4f8f7;
    font-family: "IBM Plex Sans", sans-serif;
    border-top: 10px solid #e47a42;
    padding: 34px 48px 28px;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; }
  .badge {
    display: inline-flex; align-items: center; gap: 10px;
    background: #234752; border: 1px solid #486f7a; color: #c7e2e6;
    font-size: 16px; font-weight: 600; padding: 6px 15px; border-radius: 999px;
    margin-bottom: 14px;
  }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: #36b38b; }
  h1 {
    font-family: "Barlow Condensed", sans-serif; font-weight: 700;
    font-size: 56px; line-height: 1.04; color: #ffffff; letter-spacing: 0.01em;
    white-space: nowrap;
  }
  .sub { font-size: 21px; color: #bcd4d8; margin-top: 10px; }
  .diagrams {
    display: grid; grid-template-columns: 1fr 44px 1fr; align-items: center; gap: 10px;
    margin-top: 16px;
  }
  .card {
    background: #f3f7f7; border-radius: 14px; padding: 14px 16px 10px;
    border: 2px solid #3c6572;
  }
  .card-title {
    display: flex; justify-content: space-between; align-items: baseline;
    font-family: "Barlow Condensed", sans-serif; font-size: 26px; font-weight: 700;
    color: #15343f; margin-bottom: 8px;
  }
  .card-title span { font-family: "IBM Plex Sans", sans-serif; font-size: 14px; font-weight: 600; color: #4a626b; }
  .arrow { text-align: center; font-size: 40px; color: #eaa16f; font-weight: 700; }
  .connector-svg { display: block; width: 100%; height: 220px; background: #e9f1f1; border-radius: 9px; }
  .connector-shell { fill: #e2e9ef; stroke: #67839a; stroke-width: 2; }
  .connector-key { fill: #d3dfe9; stroke: #67839a; stroke-width: 2; }
  .pin-cell { fill: white; stroke: #879bab; stroke-width: 1.4; }
  .pin-group .pin-label { fill: #324e63; font-size: 17px; font-weight: 600; text-anchor: middle; dominant-baseline: central; }
  .pin-group.active .pin-cell { fill: #e47a42; stroke: #994518; stroke-width: 2.5; }
  .pin-group.active .pin-label { fill: white; font-weight: 700; }
  .pin-group.unused .pin-cell { fill: #e3e9ef; stroke: #a3b1bd; stroke-dasharray: 3 2; }
  .pin-group.unused .pin-label { fill: #5e7283; }
  .active-marker { fill: #153c45; font-size: 14px; text-anchor: middle; font-weight: 600; }
  .foot {
    display: flex; justify-content: space-between; align-items: center; gap: 16px;
    font-size: 15px; color: #a7c5ca; padding-top: 14px; border-top: 1px solid #2b505c;
  }
  .chips { display: flex; gap: 8px; flex-wrap: nowrap; }
  .chip { background: #1e424d; border: 1px solid #3b6370; color: #e2f0f0; padding: 5px 11px; border-radius: 8px; font-size: 14px; font-weight: 600; white-space: nowrap; }
  .url { white-space: nowrap; font-weight: 600; color: #cde2e6; }
</style>
</head>
<body>
  <div class="top">
    <div>
      <div class="badge"><span class="dot"></span>Verified Mazda 3 BL (non-Bose) Retrofit Reference</div>
      <h1>Mazda 3 BL NVA-SD8110 Pinout &amp; Wiring Diagram</h1>
      <p class="sub">Interactive 2D/3D connector maps &amp; static pinout tables for Sanyo / TomTom OEM navigation</p>
    </div>
  </div>
  <div class="diagrams">
    <div class="card">
      <div class="card-title">Mazda · 24-pin <span>Vehicle harness (1A–1X)</span></div>
      ${mazdaSvg}
    </div>
    <div class="arrow">→</div>
    <div class="card">
      <div class="card-title">POWER · 20-pin <span>NVA-SD8110 head unit</span></div>
      ${powerSvg}
    </div>
  </div>
  <div class="foot">
    <div class="chips">
      <span class="chip">POWER 20-pin</span>
      <span class="chip">SENSE 8-pin</span>
      <span class="chip">Reverse Camera</span>
      <span class="chip">GPS GT5 &amp; VSS</span>
      <span class="chip">Steering Controls</span>
    </div>
    <span class="url">lemonrick.github.io/mazda3-bl-nva-sd8110-retrofit</span>
  </div>
</body>
</html>`;

  const executablePath = resolveChrome();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(DOCS_DIR, 'assets/og-preview.png'), type: 'png' });
  await browser.close();
  console.log('Generated docs/assets/og-preview.png (1200x630)');
}

main();
