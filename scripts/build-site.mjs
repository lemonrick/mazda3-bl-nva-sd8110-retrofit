#!/usr/bin/env node
/**
 * Static site generator for mazda3-bl-nva-sd8110-retrofit.
 * Reads single-source technical data from src/wiring-data.js and src/connector-svg.js
 * and writes all static HTML pages, sitemap.xml, robots.txt, llms.txt, and .nojekyll.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AV_IN_8_FULL_PINOUT,
  CATEGORIES,
  COMPATIBILITY_MATRIX,
  CONNECTIONS,
  FAQ_ITEMS,
  MAZDA_24_FULL_PINOUT,
  PAGES,
  PARTS_USED,
  POWER_20_FULL_PINOUT,
  SENSE_8_FULL_PINOUT,
  SITE,
  SOURCES,
} from '../src/wiring-data.js';
import {
  SVG_ARROW,
  avInSVG,
  connectorSVG,
  esc,
  lightSVG,
  rcaSVG,
  renderEndpointHTML,
  sourceLabel,
} from '../src/connector-svg.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = join(ROOT, 'docs');
const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect x='3' y='8' width='34' height='24' rx='5' fill='%23142d36'/%3E%3Cpath d='M10 16h6m8 0h6M10 24h6m8 0h6' stroke='%23eaa16f' stroke-width='3'/%3E%3C/svg%3E";
const BRAND_SVG =
  '<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="4" y="8" width="28" height="20" rx="4"/><path d="M12 3v5m12-5v5M12 28v5m12-5v5M10 15h4m8 0h4M10 21h4m8 0h4"/></svg>';

function pageUrl(page) {
  return `${SITE.baseUrl}${page.path}`;
}

function relPrefix(page) {
  return page.slug ? '../' : '';
}

function relHref(fromPage, targetSlug) {
  const prefix = relPrefix(fromPage);
  if (!targetSlug) return prefix || './';
  return `${prefix}${targetSlug}/`;
}

function staticSchematic(svgMarkup) {
  // Use a non-.connector-svg class on static reference schematics on subpages
  return svgMarkup.replace('class="connector-svg"', 'class="static-schematic-svg"');
}

function buildJsonLd(page) {
  const url = pageUrl(page);
  const homeUrl = `${SITE.baseUrl}/`;
  const ogImg = `${SITE.baseUrl}/${SITE.ogImagePath}`;
  const isHome = page.slug === '';

  const imageObj = {
    '@type': 'ImageObject',
    '@id': `${SITE.baseUrl}/#primaryimage`,
    url: ogImg,
    contentUrl: ogImg,
    width: SITE.ogImageWidth,
    height: SITE.ogImageHeight,
    caption: SITE.ogImageAlt,
  };

  const graph = [];

  if (isHome) {
    graph.push({
      '@type': 'WebSite',
      '@id': `${SITE.baseUrl}/#website`,
      url: homeUrl,
      name: SITE.siteName,
      description: page.description,
      inLanguage: SITE.language,
    });
  }

  const webPageNode = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: SITE.language,
    dateModified: SITE.dateModified,
    isPartOf: { '@id': `${SITE.baseUrl}/#website` },
    primaryImageOfPage: { '@id': `${SITE.baseUrl}/#primaryimage` },
  };

  if (!isHome) {
    webPageNode.breadcrumb = { '@id': `${url}#breadcrumb` };
  }

  graph.push(webPageNode);

  graph.push({
    '@type': 'TechArticle',
    '@id': `${url}#article`,
    headline: page.h1,
    description: page.description,
    url,
    inLanguage: SITE.language,
    dateModified: SITE.dateModified,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    image: { '@id': `${SITE.baseUrl}/#primaryimage` },
    proficiencyLevel: 'Intermediate',
    about: [
      { '@type': 'Thing', name: 'Mazda 3 BL (2009–2013) factory audio harness' },
      { '@type': 'Thing', name: 'Sanyo / TomTom NVA-SD8110 OEM navigation unit' },
    ],
  });

  if (!isHome) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Wiring Diagram',
          item: homeUrl,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: page.breadcrumb,
          item: url,
        },
      ],
    });
  }

  graph.push(imageObj);

  if (isHome) {
    graph.push({
      '@type': 'SoftwareSourceCode',
      '@id': `${SITE.baseUrl}/#sourcecode`,
      name: 'mazda3-bl-nva-sd8110-retrofit',
      description: 'Static interactive 2D and 3D wiring diagram and pinout reference for retrofitting a Sanyo/TomTom NVA-SD8110 navigation unit into a Mazda 3 BL.',
      codeRepository: SITE.repoUrl,
      license: 'https://opensource.org/licenses/MIT',
      programmingLanguage: ['HTML', 'CSS', 'JavaScript'],
      runtimePlatform: 'Static web application (GitHub Pages)',
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function renderHead(page, { includeJsClassScript = false } = {}) {
  const prefix = relPrefix(page);
  const canonical = pageUrl(page);
  const ogImg = `${SITE.baseUrl}/${SITE.ogImagePath}`;
  const ogType = page.slug === '' ? 'website' : 'article';
  const jsonLd = buildJsonLd(page);

  return `<!doctype html>
<html lang="${SITE.language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="${SITE.themeColor}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="description" content="${esc(page.description)}">
  <link rel="canonical" href="${esc(canonical)}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="${esc(SITE.siteName)}">
  <meta property="og:locale" content="en_US">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(ogImg)}">
  <meta property="og:image:width" content="${SITE.ogImageWidth}">
  <meta property="og:image:height" content="${SITE.ogImageHeight}">
  <meta property="og:image:alt" content="${esc(SITE.ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(page.title)}">
  <meta name="twitter:description" content="${esc(page.description)}">
  <meta name="twitter:image" content="${esc(ogImg)}">
  <meta name="twitter:image:alt" content="${esc(SITE.ogImageAlt)}">
  <link rel="icon" href="${FAVICON}">
  <title>${esc(page.title)}</title>
  ${includeJsClassScript ? '<script>document.documentElement.classList.add("js");</script>\n  ' : ''}<link rel="stylesheet" href="${prefix}assets/base.css">
  <link rel="stylesheet" href="${prefix}assets/site.css">
  <script type="application/ld+json">${jsonLd}</script>
</head>`;
}

function renderSiteNav(currentPage) {
  const links = PAGES.map(p => {
    const active = p.slug === currentPage.slug;
    return `<a href="${relHref(currentPage, p.slug)}"${active ? ' aria-current="page"' : ''}>${esc(p.navLabel)}</a>`;
  }).join('');
  return `<nav class="site-nav" aria-label="Site sections"><div class="site-nav-inner">${links}</div></nav>`;
}

function renderHeader(page, { showSourceButton = false } = {}) {
  const brandInner = `${BRAND_SVG}<div><h1>${esc(page.h1)}</h1><p>${esc(page.subtitle)}</p></div>`;
  const action = showSourceButton
    ? '<button type="button" class="header-button" id="open-source">View source diagram</button>'
    : `<a class="header-button header-link" href="${relHref(page, '')}">Open interactive diagram</a>`;
  return `  <a class="skip" href="#${page.slug === '' ? 'work' : 'content'}">Skip to main content</a>
  <header class="header">
    <div class="brand">${brandInner}</div>
    ${action}
  </header>
  ${renderSiteNav(page)}`;
}

function renderBreadcrumb(page) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="../">Wiring Diagram</a></li><li aria-current="page">${esc(page.breadcrumb)}</li></ol></nav>`;
}

function renderFooter(page) {
  const prefix = relPrefix(page);
  return `    <footer>
      <p>Independent Mazda 3 BL (non-Bose) NVA-SD8110 retrofit documentation. Source diagram: <a href="https://www.mazdaspeed.pl/forum/viewtopic.php?t=178801" target="_blank" rel="noopener noreferrer">MazdaSpeed forum discussion</a>. See <a href="${prefix}retrofit-guide/#sources-and-attribution">full sources and attribution</a> or the <a href="${SITE.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub repository</a>.</p>
      <p class="footer-links"><a href="${prefix || './'}">Wiring Diagram</a> · <a href="${prefix}pinout/">Pinouts</a> · <a href="${prefix}reverse-camera/">Reverse Camera</a> · <a href="${prefix}gps-antenna/">GPS &amp; VSS</a> · <a href="${prefix}retrofit-guide/">Retrofit Guide</a></p>
    </footer>`;
}

function renderSourcesSection() {
  const items = SOURCES.map(
    s =>
      `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a> — ${esc(s.note)}</li>`
  ).join('\n        ');
  return `<section class="doc-card" id="sources-and-attribution" aria-labelledby="sources-heading">
      <h2 id="sources-heading">Sources and attribution</h2>
      <p>Wiring assignments combine the saved Sanyo adapter diagram, Mazda 3 BL service manual data, the official TomTom/Mazda NVA-SD8110 owner's manual, and hands-on testing in a 2010 Mazda 3 BL without Bose. Verify every pin physically on your own vehicle before connecting power.</p>
      <ul class="source-list">
        ${items}
      </ul>
      <p class="doc-note">Third-party reference photographs (MazdaSpeed diagram, Reddit front/rear examples, and eBay BBM466ARXB rear example) are cited for visual comparison only; redistribution rights for those copied images have not been confirmed.</p>
    </section>`;
}

function buildHomePage() {
  const page = PAGES[0];
  const defaultConn = CONNECTIONS.find(c => c.id === 'battery');
  const powerList = CONNECTIONS.filter(c => c.cat === 'power');
  const defaultView = { back: false, rotation: 0, zoom: 1 };

  const powerButtonsHtml = powerList
    .map(
      (x, i) =>
        `<button type="button" class="wire-button" data-select="${x.id}" aria-pressed="${x.id === defaultConn.id}"><span class="wire-index">${i + 1}</span><span class="wire-copy"><strong>${esc(x.name)}</strong><small>${esc(x.short)}</small></span></button>`
    )
    .join('');

  const sourceAreaHtml = renderEndpointHTML(defaultConn.from, defaultConn.a, defaultView, false, false, '');
  const targetAreaHtml = renderEndpointHTML(defaultConn.to, defaultConn.b, defaultView, false, false, '');

  const staticTableRows = CONNECTIONS.map(
    c =>
      `<tr><td><button type="button" class="table-connection" data-select="${c.id}">${esc(c.name)}</button></td><td>${esc(c.fromLabel)}</td><td>${esc(c.toLabel)}</td><td>${esc(c.status)}</td></tr>`
  ).join('\n          ');

  const guideCardsHtml = PAGES.slice(1)
    .map(
      p => `<article class="guide-card">
          <h3><a href="${p.slug}/">${esc(p.navLabel)}</a></h3>
          <p>${esc(p.description)}</p>
          <a class="guide-card-link" href="${p.slug}/">Read ${esc(p.navLabel.toLowerCase())} →</a>
        </article>`
    )
    .join('\n        ');

  const faqHtml = FAQ_ITEMS.map(
    item => `<div class="faq-item">
          <h3>${esc(item.q)}</h3>
          <p>${esc(item.a)} <a href="${item.link}">${esc(item.linkText)}</a>.</p>
        </div>`
  ).join('\n        ');

  return `${renderHead(page, { includeJsClassScript: true })}
<body>
${renderHeader(page, { showSourceButton: true })}
  <main>
    <div class="intro"><p><strong>One connection. Two ends.</strong> Select a Mazda 3 BL to NVA-SD8110 wire below, rotate the 2D or 3D schematic connectors to match how you hold them, or read the complete static pinout tables and retrofit guides without JavaScript.</p></div>
    <div class="project-status"><strong>Verified on Mazda 3 BL (non-Bose, replacing BDA666ARXB):</strong> FM radio &amp; audio, CVBS reversing camera, left steering wheel volume/station/mode buttons, GPS navigation (Hirose GT5), and vehicle speed input (VSS) work using a removable donor harness.</div>
    <section class="radio-swap" aria-labelledby="radio-swap-title">
      <h2 id="radio-swap-title">Original Mazda 3 BL radio → Sanyo/TomTom NVA-SD8110 navigation</h2>
      <div class="radio-photo-pair front-photos">
        <figure><a href="images/mazda3-bl-original-radio-reddit.jpg" target="_blank" rel="noopener noreferrer" aria-label="Open full photo of the original-style Mazda 3 BL radio"><img src="images/mazda3-bl-original-radio-thumb.webp" width="1200" height="630" fetchpriority="high" decoding="async" alt="Original-style Mazda 3 BL factory radio installed in another owner's car"></a><figcaption><strong>Before:</strong> original-style Mazda 3 BL radio. This project's original factory unit was BDA666ARXB.</figcaption></figure>
        <span class="swap-arrow" aria-hidden="true">→</span>
        <figure><a href="images/mazda3-bl-nva-sd8110-reddit.webp" target="_blank" rel="noopener noreferrer" aria-label="Open full photo of the Sanyo TomTom NVA-SD8110 navigation radio"><img src="images/mazda3-bl-nva-sd8110-reddit.webp" width="1080" height="810" fetchpriority="high" decoding="async" alt="Sanyo TomTom NVA-SD8110 OEM navigation head unit installed in a Mazda 3 BL dashboard"></a><figcaption><strong>After:</strong> Sanyo/TomTom OEM navigation radio, the style used in this NVA-SD8110 retrofit.</figcaption></figure>
      </div>
      <p class="photo-credit">Example front photos from <a href="https://www.reddit.com/r/mazda3/comments/1qc3gqb/replacing_mazda_3_bl_oem_radio_with_sanyo_tomtom/" target="_blank" rel="noopener noreferrer">u/keszocaj's Reddit post</a>.</p>
    </section>
    <details class="reference-photo" id="radio-rear">
      <summary>Rear connector photos (OEM Mazda 24-pin vs. NVA-SD8110 RADIO, SENSE, GPS, AV IN, POWER &amp; USB)</summary>
      <div class="radio-photo-pair">
        <figure class="rear-photo"><img src="images/mazda3-bl-oem-rear-ebay.webp" width="1280" height="853" loading="lazy" decoding="async" alt="Rear of a Mazda 3 BL OEM BBM466ARXB radio, showing the 24-pin and 16-pin connector sockets"><figcaption><strong>Original-style rear:</strong> this eBay example is labelled BBM466ARXB, a different part number from this project's BDA666ARXB. Use it only to recognise the general layout.</figcaption></figure>
        <figure class="rear-photo"><img src="images/sanyo-tomtom-rear-ports-reddit.jpg" width="1600" height="1200" loading="lazy" decoding="async" alt="Rear of a Sanyo TomTom NVA-SD8110 navigation head unit showing labelled RADIO, SENSE, GPS, AV IN, POWER, and USB sockets"><figcaption><strong>Navigation rear:</strong> RADIO, SENSE, GPS, AV IN, POWER and USB are labelled on the chassis. Use the pinout tables and source diagram for pin numbers.</figcaption></figure>
      </div>
      <p class="photo-credit">Navigation rear: <a href="https://www.reddit.com/r/mazda3/comments/1qc3gqb/replacing_mazda_3_bl_oem_radio_with_sanyo_tomtom/" target="_blank" rel="noopener noreferrer">Reddit post</a>. Original-style rear: <a href="https://www.ebay.com/itm/183302325692" target="_blank" rel="noopener noreferrer">eBay listing</a>. These are examples from other units; image rights have not been confirmed.</p>
    </details>
    <nav class="categories" aria-label="Wiring sections">
      <button type="button" data-category="power" aria-pressed="true">Power <span>4</span></button>
      <button type="button" data-category="speakers" aria-pressed="false">Speakers <span>8</span></button>
      <button type="button" data-category="steering" aria-pressed="false">Steering wheel <span>2</span></button>
      <button type="button" data-category="camera" aria-pressed="false">Rear camera <span>3</span></button>
      <button type="button" data-category="speed" aria-pressed="false">Navigation speed <span>1</span></button>
      <button type="button" data-category="finish" aria-pressed="false">GPS and follow-up</button>
    </nav>
    <div class="verification"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5m0 3v1"/></svg><p><strong>These are schematic views.</strong> Check the connector face, key, and pin numbering against your own parts before connecting power. Wire colours on donor harnesses are not a reliable pinout.</p><button type="button" id="open-orientation">How to read the views</button></div>
    <div class="workspace" id="wiring-workspace">
      <aside class="wire-list"><h2 id="list-heading">${esc(CATEGORIES.power.title)}</h2><p id="list-note">${esc(CATEGORIES.power.note)}</p><div id="connections">${powerButtonsHtml}</div></aside>
      <section class="work" id="work" aria-labelledby="connection-title">
        <div class="connection-heading"><div><p class="step-label" id="step-label">Connection 1 of ${powerList.length}</p><h2 id="connection-title">${esc(defaultConn.name)}</h2></div><div class="step-arrows"><button type="button" id="previous" aria-label="Previous connection" disabled>←</button><button type="button" id="next" aria-label="Next connection">→</button></div></div>
        <div class="route" id="route" aria-live="polite"><span class="route-end">${esc(sourceLabel(defaultConn))}</span>${SVG_ARROW}<span class="route-end">${esc(defaultConn.toLabel)}</span></div>
        <div class="connectors"><div class="connector-area" id="source-area">${sourceAreaHtml}</div><div class="connector-area" id="target-area">${targetAreaHtml}</div></div>
        <p class="diagram-caption">The selected contact is highlighted. Pin numbers stay attached to their contacts when you change view or rotate a connector. Drawn sizes are schematic.</p>
        <section class="splice" id="camera-splice" data-js-hidden aria-labelledby="splice-title">
          <h3 id="splice-title">Camera video and reverse trigger</h3>
          <p class="splice-lead">The existing camera cable reaches the radio with a male RCA and an auxiliary wire beside it.</p>
          <ol class="splice-list">
            <li><span class="dot dot-yellow" aria-hidden="true"></span><div><strong>Video: male RCA → yellow female RCA.</strong><p>Centre → SENSE 1; shell → SENSE 5. This installation uses the female pigtail's red wire for video and black for shield.</p></div></li>
            <li><span class="dot dot-red" aria-hidden="true"></span><div><strong>Reverse: auxiliary wire → SENSE 7.</strong><p>The reverse lamp powers the camera at the rear and sends its switched positive signal forward on this wire.</p></div></li>
            <li><span class="dot dot-black" aria-hidden="true"></span><div><strong>Camera mode: CVBS.</strong><p>The white mode loop stays intact on this camera. Never apply 12 V to the RCA video contacts.</p></div></li>
          </ol>
          <details class="camera-menu"><summary>Enable the camera in the hidden menu</summary><ol><li>With the car stationary, show the map. Press physical <strong>Source</strong> and select <strong>AUX</strong>.</li><li>Tap the on-screen <strong>AUX</strong> label.</li><li>Hold physical <strong>MUTE</strong>; quickly press <strong>music-note → + → −</strong>.</li><li>Enable the camera. It then switches automatically when R is selected.</li></ol><p>Confirmed on this unit. <a href="https://www.mazda-forum.info/threads/tomtom-navi-nva-sd8110.43993/page-18" target="_blank" rel="noopener noreferrer">Other owner reports</a>. <a href="reverse-camera/">Full reverse camera guide</a>.</p></details>
        </section>
        <div class="instruction"><h3 id="instruction-title">Connection details</h3><p id="instruction-text">${esc(defaultConn.text)}</p><p id="instruction-note" class="instruction-note">${esc(defaultConn.note)}</p></div>
      </section>
    </div>
    <section class="finish" id="finish-panel" data-js-hidden aria-labelledby="finish-heading">
      <h2 id="finish-heading">GPS antenna and optional AUX</h2><p class="lead">Additional connections and checks for other installations. See the dedicated <a href="gps-antenna/">GPS &amp; VSS guide</a> and <a href="pinout/#av-in-8">AV IN pinout</a> for full details.</p>
      <div class="finish-columns"><article><h3>GPS antenna (Hirose GT5)</h3><div class="plug-route">Direct-fit GT5 antenna <b>→</b> head unit GPS port<br>or Android antenna <b>→</b> correctly mating adapter <b>→</b> GPS port</div><p>The port on this unit has been identified as Hirose GT5, and its centre contact has a visible pin. This car now receives satellites with an Android-radio antenna through an SMA-to-GT5 adapter. Occasional position jumps remain under investigation. Reception alone does not establish the antenna's electrical specifications. For another installation, identify the actual connector and check mating at both ends. Do not cut the coax or apply 12 V to it.</p><p>The AM/FM antenna uses the separate <strong>RADIO</strong> port. Any power lead on an antenna adapter must follow that adapter's documentation.</p></article><article><h3>Before powering a newly built adapter</h3><ol><li>Identify each cut wire by its connector pin, then check all connections against the table.</li><li>Check that B+ and ACC are not shorted to ground, speaker, steering, video, or CAN contacts. Have an auto electrician check any wire you cannot identify.</li><li>Insulate every unused wire individually. Never join speaker negatives to chassis ground.</li><li>Keep the original fuse protection; test key switching, low-volume audio, balance/fader, steering controls, and illumination.</li><li>With the vehicle secured, check reverse switching and camera video.</li></ol></article></div>
      <article class="service" id="aux-later"><h3>Centre-console AUX: optional and untested</h3><p>This branch was not needed to get radio audio and the camera working. The NVA-SD8110 also has a 3.5 mm AUX input on its front panel.</p><div class="plug-route">Console AUX socket <b>→</b> left, right, ground <b>→</b> AV IN pins 5, 1, 6</div><p>The old radio uses a different 16-pin AUX connector, similar to <a href="https://sprzedajemy.pl/nowy-kabel-aux-16pin-mazda-adapter-16-pin-zamosc-4-6bea9f-nr68595355" target="_blank" rel="noopener noreferrer">this adapter example</a>. It does not plug into the NVA-SD8110's 8-pin AV IN socket. The pin plan below comes from the source diagram and has not been tested in this retrofit.</p>
        <figure class="av-plan">${avInSVG()}<figcaption>Viewed from the wire side, left and right mirror; the pin numbers do not change. Blue marks the proposed AUX contacts.</figcaption></figure>
        <ol><li>Jack tip: left audio → AV IN pin 5.</li><li>Jack ring: right audio → AV IN pin 1.</li><li>Jack sleeve: audio ground → AV IN pin 6.</li></ol><p>Pins 2 and 7 are video input and remain unused for audio-only AUX. Pins 3, 4, and 8 are empty in the source diagram. Identify the actual console socket contacts before attempting this optional branch.</p>
      </article>
    </section>
    <section class="reference-table" aria-labelledby="all-connections-heading">
      <h2 id="all-connections-heading" class="sr-only">Complete NVA-SD8110 pinout table</h2>
      <details id="all-connections" open>
        <summary>All 18 connections in one table (Mazda 24-pin → POWER 20-pin &amp; SENSE 8-pin)</summary>
        <div class="table-scroll">
          <table>
            <caption>Mazda 3 BL to Sanyo/TomTom NVA-SD8110 pin map derived from the Sanyo source diagram and Mazda 3 BL service information</caption>
            <thead><tr><th scope="col">Signal</th><th scope="col">From</th><th scope="col">To</th><th scope="col">Status in this build</th></tr></thead>
            <tbody id="table-body">
          ${staticTableRows}
            </tbody>
          </table>
        </div>
        <p>Correction to a label in the source diagram: Mazda pin 24 (code 1X) is rear-right speaker negative. Do not assume Mazda pin 13 carries reverse; the Mazda 3 BL service description lists it as unused. The upper-right dashboard display no longer shows radio stations because the NVA-SD8110 uses its own screen and leaves Mazda CAN pins 15 and 17 unconnected. The Android donor plug originally lacked Mazda pin 9 (speed signal for SENSE pin 8); adding a terminal at pin 9 provides working live driving speed in navigation. For all unused pins and the 8-pin AV IN table, see the <a href="pinout/">full connector pinouts page</a>.</p>
      </details>
    </section>
    <section class="guide-hub" aria-labelledby="guides-heading">
      <div class="guide-hub-head">
        <h2 id="guides-heading">Detailed NVA-SD8110 technical guides</h2>
        <p>Static, printable reference pages derived from the same verified wiring dataset and real-world Mazda 3 BL (non-Bose) installation notes.</p>
      </div>
      <div class="guide-grid">
        ${guideCardsHtml}
      </div>
    </section>
    <section class="doc-card" id="quick-faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Frequently asked technical questions</h2>
      <div class="faq-list">
        ${faqHtml}
      </div>
    </section>
    <noscript><p class="noscript-note">JavaScript is disabled. All 18 wiring connections, the GPS/AUX reference section, and the linked pinout, reverse camera, GPS, and retrofit guides remain fully readable without JavaScript. Enable JavaScript for interactive pin selection, connector rotation, and optional 3D models.</p></noscript>
${renderFooter(page)}
  </main>
  <dialog id="source-dialog" aria-labelledby="source-title"><div class="dialog-head"><h2 id="source-title">Source connector diagram</h2><button type="button" data-close="source-dialog">Close</button></div><p>Source: <a href="https://www.mazdaspeed.pl/forum/viewtopic.php?t=178801" target="_blank" rel="noopener noreferrer">MazdaSpeed forum discussion</a>. I saved this image from that thread. The forum has been intermittently unavailable, so I could not reopen the original post. The diagram supplies Sanyo pin numbering. Its label for Mazda pin 24 appears to be a printing error; compare the Mazda 3 BL service information.</p><div class="image-scroll"><img src="images/sanyo-mazda-connector-diagram.jpg" width="1920" height="2560" loading="lazy" decoding="async" alt="Source Sanyo diagram showing POWER 20-pin, SENSE 8-pin, Mazda 24-pin, and 5-pin camera connectors"></div><a href="images/sanyo-mazda-connector-diagram.jpg" target="_blank" rel="noopener noreferrer">Open the full image</a></dialog>
  <dialog id="orientation-dialog" aria-labelledby="orientation-title"><div class="dialog-head"><h2 id="orientation-title">Reading connector views</h2><button type="button" data-close="orientation-dialog">Close</button></div><ol class="orientation-steps"><li><strong>Start with the correct connector.</strong> POWER and SENSE are plugs on the head unit harness; Mazda 24 is the donor mating plug toward the car.</li><li><strong>Contacts view:</strong> look into the mating face. The initial drawing follows the source diagram's viewpoint.</li><li><strong>Wire-side view:</strong> look at the side where wires leave the plug. Left and right mirror relative to the mating face.</li><li><strong>Rotate 180°:</strong> use this when you hold the key/latch downward. It differs from changing to the wire side.</li><li><strong>Identify cut wires:</strong> colour alone does not establish a pin. Confirm the pin and wire by documentation, labels, or continuity testing before building another harness.</li></ol><p class="instruction-note">Physical connector variants and replacement harnesses can differ. If the key and pin positions do not match the drawing, stop and identify the actual connector before applying power.</p></dialog>
  <script defer src="assets/app.js"></script>
</body>
</html>
`;
}

function buildPinoutPage() {
  const page = PAGES[1];
  const mazdaRows = MAZDA_24_FULL_PINOUT.map(
    r =>
      `<tr><td><strong>${r.pin}</strong></td><td><code>${esc(r.code)}</code></td><td>${esc(r.signal)}</td><td>${r.wireId ? `<a href="../?wire=${r.wireId}">${esc(r.destination)}</a>` : esc(r.destination)}</td><td>${esc(r.status)}</td></tr>`
  ).join('\n          ');

  const powerRows = POWER_20_FULL_PINOUT.map(
    r =>
      `<tr><td><strong>${r.pin}</strong></td><td>${esc(r.signal)}</td><td>${r.wireId ? `<a href="../?wire=${r.wireId}">${esc(r.source)}</a>` : esc(r.source)}</td><td>${esc(r.status)}</td></tr>`
  ).join('\n          ');

  const senseRows = SENSE_8_FULL_PINOUT.map(
    r =>
      `<tr><td><strong>${r.pin}</strong></td><td>${esc(r.signal)}</td><td>${r.wireId ? `<a href="../?wire=${r.wireId}">${esc(r.source)}</a>` : esc(r.source)}</td><td>${esc(r.status)}</td></tr>`
  ).join('\n          ');

  const avInRows = AV_IN_8_FULL_PINOUT.map(
    r =>
      `<tr><td><strong>${r.pin}</strong></td><td>${esc(r.signal)}</td><td>${esc(r.source)}</td><td>${esc(r.status)}</td></tr>`
  ).join('\n          ');

  return `${renderHead(page)}
<body>
${renderHeader(page)}
  <main id="content" class="doc-main">
    ${renderBreadcrumb(page)}
    <div class="doc-lead">
      <p>Complete static pinout reference for connecting a <strong>Mazda 3 BL (2009–2013, non-Bose)</strong> 24-pin vehicle audio harness to a <strong>Sanyo / TomTom NVA-SD8110</strong> OEM navigation head unit (including European NVA-SD8110EU references). Every connected pin links directly to the <a href="../">interactive 2D/3D wiring diagram</a>.</p>
      <div class="doc-toc" aria-label="On this page">
        <strong>Jump to connector:</strong>
        <a href="#mazda-24">Mazda 24-pin</a> ·
        <a href="#power-20">POWER 20-pin</a> ·
        <a href="#sense-8">SENSE 8-pin</a> ·
        <a href="#av-in-8">AV IN 8-pin (AUX)</a> ·
        <a href="#orientation">How to read pin numbering</a>
      </div>
    </div>

    <div class="verification"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5m0 3v1"/></svg><p><strong>Always verify against your physical plug before applying power.</strong> Wire colours on cut harnesses or aftermarket adapters vary by supplier and do not prove pin identity. Regional head-unit variants (such as NVA-SD8110EU) and Bose-equipped trims must be verified pin by pin.</p></div>

    <section class="doc-card" id="mazda-24" aria-labelledby="mazda-24-heading">
      <h2 id="mazda-24-heading">Mazda 3 BL 24-pin vehicle connector pinout (codes 1A–1X)</h2>
      <p>Vehicle-side 24-pin audio plug on a 2010 Mazda 3 BL without Bose (replacing factory radio <strong>BDA666ARXB</strong>). Letter codes <code>1A</code> through <code>1X</code> come from Mazda 3 BL service documentation.</p>
      <figure class="doc-schematic">${staticSchematic(connectorSVG('mazda', 2))}<figcaption>Schematic contact-face view of the Mazda 24-pin donor plug (key up, pin 2 constant +12 V highlighted). <a href="../?wire=battery">Rotate or mirror in the 2D/3D viewer</a>.</figcaption></figure>
      <div class="table-scroll">
        <table>
          <caption>All 24 contacts of the Mazda 3 BL vehicle-side radio connector</caption>
          <thead><tr><th scope="col">Pin</th><th scope="col">Mazda code</th><th scope="col">Signal / Function</th><th scope="col">NVA-SD8110 destination</th><th scope="col">Status &amp; notes</th></tr></thead>
          <tbody>
          ${mazdaRows}
          </tbody>
        </table>
      </div>
      <div class="callout-warn">
        <h3>Key Mazda 24-pin corrections &amp; warnings</h3>
        <ul>
          <li><strong>Mazda pin 24 (1X) source diagram correction:</strong> the saved MazdaSpeed diagram appears to mislabel pin 24. Mazda 3 BL service information confirms pin 24 (<code>1X</code>) is <strong>rear-right speaker negative</strong>, wired to <code>POWER pin 16</code>.</li>
          <li><strong>Mazda pin 13 (1M) is unused:</strong> do not assume pin 13 carries the reverse-gear signal on a Mazda 3 BL; take reverse trigger from the reverse-light circuit to <code>SENSE pin 7</code> (<a href="../reverse-camera/">see reverse camera guide</a>).</li>
          <li><strong>CAN pins 15 (1O) and 17 (1Q) are not steering controls:</strong> steering wheel controls use resistive pins 14 (<code>1N</code>) and 16 (<code>1P</code>) directly to POWER 19 and 18. Because the NVA-SD8110 leaves CAN 15 and 17 unconnected and uses its own screen, the upper-right dashboard display no longer shows radio stations.</li>
          <li><strong>Keep speaker negatives isolated:</strong> never tie speaker negative wires or Mazda pin 7 (illumination negative) to main power ground (pin 23 / <code>1W</code>).</li>
        </ul>
      </div>
    </section>

    <section class="doc-card" id="power-20" aria-labelledby="power-20-heading">
      <h2 id="power-20-heading">NVA-SD8110 POWER 20-pin connector pinout</h2>
      <p>The main 20-pin <strong>POWER</strong> socket on the rear of the Sanyo/TomTom NVA-SD8110 carries constant B+, switched ACC, main power ground, illumination, all four speaker pairs, and the two steering-wheel control inputs. Pins 1 and 11 are the two large end contacts.</p>
      <figure class="doc-schematic">${staticSchematic(connectorSVG('power', 1))}<figcaption>Schematic contact-face view of the NVA-SD8110 POWER 20-pin harness plug (key up, pin 1 B+ highlighted). <a href="../?wire=battery">Inspect in the 2D/3D viewer</a>.</figcaption></figure>
      <div class="table-scroll">
        <table>
          <caption>All 20 contacts of the Sanyo/TomTom NVA-SD8110 POWER connector</caption>
          <thead><tr><th scope="col">POWER pin</th><th scope="col">Signal / Function</th><th scope="col">Mazda 24-pin source</th><th scope="col">Status in this build</th></tr></thead>
          <tbody>
          ${powerRows}
          </tbody>
        </table>
      </div>
      <p class="doc-note">Do not join constant B+ (POWER pin 1) and switched ACC (POWER pin 8) inside a vehicle. Online bench-test discussions (such as Elektroda) join red and yellow only for bench power-up outside the car.</p>
    </section>

    <section class="doc-card" id="sense-8" aria-labelledby="sense-8-heading">
      <h2 id="sense-8-heading">NVA-SD8110 SENSE 8-pin connector pinout</h2>
      <p>The 8-pin <strong>SENSE</strong> socket carries the CVBS reversing camera input, reverse-gear trigger, parking-brake sense, OEM camera power/ground lines (unused with a rear-powered aftermarket camera), and the vehicle speed signal (VSS).</p>
      <figure class="doc-schematic">${staticSchematic(connectorSVG('sense', 1))}<figcaption>Schematic contact-face view of the NVA-SD8110 SENSE 8-pin harness plug (key up, pin 1 CVBS video highlighted). <a href="../?category=camera">Inspect camera &amp; VSS pins in 2D/3D</a>.</figcaption></figure>
      <div class="table-scroll">
        <table>
          <caption>All 8 contacts of the Sanyo/TomTom NVA-SD8110 SENSE connector</caption>
          <thead><tr><th scope="col">SENSE pin</th><th scope="col">Signal / Function</th><th scope="col">Connection in this retrofit</th><th scope="col">Status &amp; notes</th></tr></thead>
          <tbody>
          ${senseRows}
          </tbody>
        </table>
      </div>
      <p>See the step-by-step <a href="../reverse-camera/">NVA-SD8110 reverse camera guide</a> for RCA pigtail wiring and hidden-menu activation, and the <a href="../gps-antenna/">GPS &amp; VSS guide</a> for Mazda pin 9 to SENSE pin 8 speed-signal notes.</p>
    </section>

    <section class="doc-card" id="av-in-8" aria-labelledby="av-in-8-heading">
      <h2 id="av-in-8-heading">NVA-SD8110 AV IN 8-pin connector pinout (Optional AUX input)</h2>
      <p>The NVA-SD8110 includes an 8-pin <strong>AV IN</strong> socket on the rear chassis in addition to the <strong>3.5 mm AUX jack on its front panel</strong>. The older Mazda 3 BL 16-pin centre-console AUX connector does not fit this 8-pin socket. The pin assignment below is <strong>derived from the source diagram and untested in this retrofit</strong>.</p>
      <figure class="av-plan">${avInSVG()}<figcaption>Key-up contact-face view of the 8-pin AV IN connector from the source diagram. Blue highlights proposed stereo AUX audio contacts (pins 5, 1, and 6).</figcaption></figure>
      <div class="table-scroll">
        <table>
          <caption>All 8 contacts of the NVA-SD8110 AV IN connector (diagram-derived, untested)</caption>
          <thead><tr><th scope="col">AV IN pin</th><th scope="col">Signal / Function</th><th scope="col">Proposed 3.5 mm / console AUX mapping</th><th scope="col">Verification status</th></tr></thead>
          <tbody>
          ${avInRows}
          </tbody>
        </table>
      </div>
    </section>

    <section class="doc-card" id="orientation" aria-labelledby="orientation-heading">
      <h2 id="orientation-heading">How to read connector orientation &amp; wire-side views</h2>
      <ol class="doc-steps">
        <li><strong>Confirm which end you are holding:</strong> POWER (20-pin) and SENSE (8-pin) are harness plugs that insert into the rear of the NVA-SD8110; Mazda 24-pin is the donor plug that mates with the vehicle harness.</li>
        <li><strong>Contacts (mating-face) view:</strong> looking straight into the pin cavities with the latch/key at the top. All schematic tables above follow the source diagram's mating-face pin numbering.</li>
        <li><strong>Wire-side view mirrors left and right:</strong> when looking at the rear of the plug where wires exit, left and right flip horizontally, while pin numbers remain permanently attached to their physical cavities.</li>
        <li><strong>Rotating 180° is not mirroring:</strong> turning the plug upside down (key pointing down) flips both left/right and top/bottom. Use the <a href="../">interactive 2D/3D diagram</a> to match the exact angle in your hands.</li>
        <li><strong>Verify with continuity, not colour:</strong> donor harness labels (<code>KEY1</code>, <code>ILL</code>, yellow/red wires) or other-brand connectors (such as Nissan 20-pin) do not prove NVA-SD8110 compatibility.</li>
      </ol>
      <figure class="doc-photo"><a href="../images/sanyo-mazda-connector-diagram.jpg" target="_blank" rel="noopener noreferrer"><img src="../images/sanyo-mazda-connector-diagram.jpg" width="1920" height="2560" loading="lazy" decoding="async" alt="Original saved MazdaSpeed Sanyo adapter diagram showing POWER 20-pin, SENSE 8-pin, AV IN 8-pin, and Mazda 24-pin connector layouts"></a><figcaption>Saved source diagram from MazdaSpeed forum (remember Mazda pin 24 is corrected to rear-right speaker negative via Mazda 3 BL service info). Click to open full resolution.</figcaption></figure>
    </section>

    <nav class="next-links" aria-label="Related guides">
      <a href="../">← Interactive 2D/3D Wiring Diagram</a>
      <a href="../reverse-camera/">Next: Reverse Camera Wiring &amp; Hidden Menu →</a>
    </nav>
${renderFooter(page)}
  </main>
</body>
</html>
`;
}

function buildReverseCameraPage() {
  const page = PAGES[2];
  const camConns = CONNECTIONS.filter(c => c.cat === 'camera');
  const camRows = camConns
    .map(
      c =>
        `<tr><td><strong><a href="../?wire=${c.id}">${esc(c.name)}</a></strong></td><td>${esc(c.fromLabel)}</td><td>${esc(c.toLabel)}</td><td>${esc(c.status)}</td></tr>`
    )
    .join('\n          ');

  return `${renderHead(page)}
<body>
${renderHeader(page)}
  <main id="content" class="doc-main">
    ${renderBreadcrumb(page)}
    <div class="doc-lead">
      <p>Verified wiring and activation instructions for installing an aftermarket <strong>CVBS reversing camera</strong> on a <strong>Sanyo / TomTom NVA-SD8110</strong> navigation head unit in a <strong>Mazda 3 BL</strong>. Both automatic reverse-gear switching and live CVBS video were confirmed working in this build.</p>
    </div>

    <section class="doc-card" id="camera-pinout" aria-labelledby="cam-pinout-heading">
      <h2 id="cam-pinout-heading">NVA-SD8110 SENSE connector camera pinout (pins 1, 5, and 7)</h2>
      <p>On this retrofit, the aftermarket camera is powered at the rear of the car from the reverse-light circuit, so only three pins on the head unit's <strong>8-pin SENSE</strong> connector are used for the camera:</p>
      <div class="table-scroll">
        <table>
          <caption>Verified reverse camera connections on the NVA-SD8110 SENSE 8-pin plug</caption>
          <thead><tr><th scope="col">Signal</th><th scope="col">Camera cable / Pigtail</th><th scope="col">NVA-SD8110 pin</th><th scope="col">Observed status</th></tr></thead>
          <tbody>
          ${camRows}
          </tbody>
        </table>
      </div>
      <div class="doc-schematic-grid">
        <figure class="doc-schematic">${staticSchematic(rcaSVG(1))}<figcaption>Yellow female RCA pigtail used at the head unit in this installation (red wire = CVBS video to SENSE 1, black wire = shield to SENSE 5). Always test continuity on your own pigtail.</figcaption></figure>
        <figure class="doc-schematic">${staticSchematic(lightSVG(true))}<figcaption>Male RCA carries video only; the separate auxiliary wire beside the RCA carries switched +12 V from the reverse-light circuit to SENSE pin 7.</figcaption></figure>
      </div>
      <figure class="doc-schematic">${staticSchematic(connectorSVG('sense', 1))}<figcaption>SENSE 8-pin connector face (key up). Camera uses pins 1 (video), 5 (video ground/shield), and 7 (reverse trigger). Pins 2, 3, and 6 (original OEM camera power/ground) remain unused here. <a href="../?category=camera">Inspect interactively in 2D/3D</a>.</figcaption></figure>
    </section>

    <section class="doc-card" id="camera-wiring-details" aria-labelledby="cam-wiring-heading">
      <h2 id="cam-wiring-heading">Wiring details, CVBS mode &amp; safety rules</h2>
      <ul class="doc-list">
        <li><strong>Rear camera power stays at the rear:</strong> the camera receives its 12 V supply from the rear reverse-light circuit, not from SENSE pin 2. Leave <code>SENSE pin 2</code>, <code>pin 3</code>, and <code>pin 6</code> unconnected and insulated.</li>
        <li><strong>Do not use Mazda pin 13 for reverse trigger:</strong> Mazda 3 BL service documentation lists Mazda 24-pin contact <code>13 (1M)</code> as unused. Use the separate auxiliary trigger wire integrated alongside the camera's RCA video cable to feed switched positive from the reverse-light circuit to <code>SENSE pin 7</code>.</li>
        <li><strong>Never apply 12 V to RCA video contacts:</strong> neither the centre pin (<code>SENSE 1</code>) nor the outer shield (<code>SENSE 5</code>) is a 12 V power lead.</li>
        <li><strong>CVBS vs. AHD camera mode:</strong> this build uses a switchable AHD/CVBS camera operated in <strong>CVBS</strong> mode. On this specific camera, leaving the white mode loop intact keeps CVBS output active, though wire-loop meanings are not standardised across camera brands—verify your camera's datasheet.</li>
        <li><strong>Identify your own RCA pigtail:</strong> in this installation, the yellow female RCA pigtail uses red for centre video and black for outer shield. Always verify tip/ring-to-wire continuity with a multimeter before soldering.</li>
      </ul>
    </section>

    <section class="doc-card" id="hidden-menu" aria-labelledby="hidden-menu-heading">
      <h2 id="hidden-menu-heading">How to enable the reverse camera in the NVA-SD8110 hidden menu</h2>
      <p>Even with correct wiring on SENSE pins 1, 5, and 7, the NVA-SD8110 will not switch to the camera until the camera option is enabled in the unit's hidden service menu. The sequence below was <strong>confirmed working on this head unit</strong> and matches reports in the <a href="https://www.mazda-forum.info/threads/tomtom-navi-nva-sd8110.43993/page-18" target="_blank" rel="noopener noreferrer">Mazda Forum NVA-SD8110 thread</a>:</p>
      <ol class="doc-steps">
        <li>Park safely with the vehicle secured and ignition/accessory on, and open the <strong>navigation map</strong> screen.</li>
        <li>Press the physical <strong>Source</strong> button on the head unit and switch to <strong>AUX</strong>.</li>
        <li>Tap the on-screen <strong>AUX</strong> label.</li>
        <li>Hold down the physical <strong>MUTE</strong> button and quickly press <strong>music-note → + → −</strong> in succession.</li>
        <li>Inside the hidden menu, enable the <strong>reversing camera</strong> option and save/exit.</li>
        <li>With the vehicle safely immobilised, select <strong>Reverse (R)</strong> and confirm the screen switches automatically to the live CVBS camera feed.</li>
      </ol>
    </section>

    <section class="doc-card" id="camera-troubleshooting" aria-labelledby="cam-trouble-heading">
      <h2 id="cam-trouble-heading">Reverse camera troubleshooting checklist</h2>
      <div class="faq-list">
        <div class="faq-item">
          <h3>Screen does not switch when selecting Reverse</h3>
          <p>First verify the camera is enabled in the <a href="#hidden-menu">hidden service menu</a>. Then test <code>SENSE pin 7</code> with a multimeter: it must read switched +12 V only when Reverse is engaged and 0 V outside Reverse. Confirm you did not wire to unused Mazda pin 13.</p>
        </div>
        <div class="faq-item">
          <h3>Screen switches to black or distorted video in Reverse</h3>
          <p>Check that your camera outputs <strong>CVBS</strong> (analog standard definition) rather than AHD, verify rear power and ground at the reverse lamp, and test continuity from the male RCA centre contact to <code>SENSE pin 1</code> and the outer shell to <code>SENSE pin 5</code>.</p>
        </div>
      </div>
    </section>

    <nav class="next-links" aria-label="Related guides">
      <a href="../pinout/#sense-8">← Full SENSE 8-Pin Pinout</a>
      <a href="../gps-antenna/">Next: GPS Antenna (Hirose GT5) &amp; Speed Signal →</a>
    </nav>
${renderFooter(page)}
  </main>
</body>
</html>
`;
}

function buildGpsAntennaPage() {
  const page = PAGES[3];

  return `${renderHead(page)}
<body>
${renderHeader(page)}
  <main id="content" class="doc-main">
    ${renderBreadcrumb(page)}
    <div class="doc-lead">
      <p>Field observations from connecting an aftermarket GPS antenna via <strong>Hirose GT5</strong> and wiring the Mazda 3 BL <strong>vehicle speed signal (VSS)</strong> from <strong>Mazda pin 9 (1I)</strong> to <strong>SENSE pin 8</strong> on a Sanyo/TomTom NVA-SD8110.</p>
    </div>

    <section class="doc-card" id="gps-connector" aria-labelledby="gps-conn-heading">
      <h2 id="gps-conn-heading">NVA-SD8110 GPS port (Hirose GT5) &amp; adapter setup</h2>
      <div class="plug-route">Direct-fit Hirose GT5 GPS antenna <b>→</b> NVA-SD8110 GPS port<br>or Aftermarket Android SMA GPS antenna <b>→</b> SMA-to-Hirose GT5 adapter <b>→</b> NVA-SD8110 GPS port</div>
      <ul class="doc-list">
        <li><strong>Port identification:</strong> the GPS port on the rear of this NVA-SD8110 was identified as <strong>Hirose GT5</strong> with a visible centre pin (labelled <code>GPS</code> on the rear chassis).</li>
        <li><strong>Working retrofit setup:</strong> this car reuses an aftermarket GPS antenna left over from a previous Android head unit, mounted under the plastic dashboard cover above the radio and connected via an <strong>SMA-to-Hirose GT5 adapter</strong>.</li>
        <li><strong>Original kit reference:</strong> according to the <a href="https://download.tomtom.com/open/manuals/mazda/nva-sd8110/Full_Manual_EN.pdf" target="_blank" rel="noopener noreferrer">official TomTom/Mazda NVA-SD8110 owner's manual</a>, the factory navigation kit originally included its own GPS aerial and TomTom SD card.</li>
        <li><strong>Separate AM/FM RADIO port:</strong> AM/FM radio reception uses the dedicated <code>RADIO</code> socket next to SENSE/GPS—do not confuse the GPS coaxial port with the radio aerial port. Never cut the GPS coaxial cable or apply 12 V to it.</li>
        <li><strong>Unverified electrical specs:</strong> satellite reception confirms a working RF connection on this unit, but it does <em>not</em> establish the aftermarket antenna's supply voltage, impedance, gain, or long-term electrical compatibility. Verify connector mating and antenna specs on other installations.</li>
      </ul>
      <figure class="doc-photo"><a href="../images/sanyo-tomtom-rear-ports-reddit.jpg" target="_blank" rel="noopener noreferrer"><img src="../images/sanyo-tomtom-rear-ports-reddit.jpg" width="1600" height="1200" loading="lazy" decoding="async" alt="Rear panel of Sanyo TomTom NVA-SD8110 showing labelled RADIO, SENSE, GPS, AV IN, POWER, and USB ports"></a><figcaption>Rear port layout of a Sanyo/TomTom navigation unit showing the labelled <strong>GPS</strong> (Hirose GT5), <strong>RADIO</strong>, and <strong>SENSE</strong> sockets (example photo from Reddit).</figcaption></figure>
    </section>

    <section class="doc-card" id="satellite-observations" aria-labelledby="sat-obs-heading">
      <h2 id="sat-obs-heading">Observed GPS satellite reception &amp; clock behaviour</h2>
      <div class="table-scroll">
        <table>
          <caption>Measured NVA-SD8110 GPS status screen readings in this 2010 Mazda 3 BL</caption>
          <thead><tr><th scope="col">Test location</th><th scope="col">Active satellites</th><th scope="col">Displayed signal values</th><th scope="col">Notes</th></tr></thead>
          <tbody>
            <tr><td>Beside an apartment building</td><td>4 active</td><td><code>36, 36, 32, 35</code></td><td>Antenna mounted under plastic dash cover above radio</td></tr>
            <tr><td>Open sky area</td><td>7 active (+1 unused)</td><td><code>31, 37, 32, 36, 31, 23, 23</code> (unused: <code>28</code>)</td><td>Units are raw values shown by the head unit; absolute dB-Hz specs unverified</td></tr>
          </tbody>
        </table>
      </div>
      <p><strong>GPS clock offset:</strong> even before installing the TomTom SD card, the unit started displaying GPS-derived time once the antenna was connected, but the clock was <strong>one hour off</strong>. The <a href="https://download.tomtom.com/open/manuals/mazda/nva-sd8110/Full_Manual_EN.pdf" target="_blank" rel="noopener noreferrer">official owner's manual</a> notes that GPS time synchronisation can require a manual hour adjustment for your local time zone. Automatic daylight-saving (DST) switching on this unit has not yet been verified.</p>
    </section>

    <section class="doc-card" id="vss-wiring" aria-labelledby="vss-heading">
      <h2 id="vss-heading">Vehicle Speed Signal (VSS): Mazda pin 9 (1I) → SENSE pin 8</h2>
      <p>The NVA-SD8110 accepts a vehicle speed pulse on <strong>SENSE pin 8</strong>. On this 2010 Mazda 3 BL, the aftermarket Android donor harness originally had <strong>no wire populated at Mazda pin 9 (<code>1I</code>)</strong>.</p>
      <div class="plug-route">Mazda 24-pin contact 9 (code 1I) <b>→</b> NVA-SD8110 SENSE pin 8</div>
      <figure class="doc-schematic">${staticSchematic(connectorSVG('sense', 8))}<figcaption>SENSE 8-pin schematic (key up) with pin 8 (vehicle speed input) highlighted. <a href="../?wire=vss">Inspect Mazda 9 → SENSE 8 in the interactive 2D/3D diagram</a>.</figcaption></figure>
      <ul class="doc-list">
        <li><strong>Verified result:</strong> after adding a terminal to empty donor cavity Mazda pin 9 and wiring it to SENSE pin 8, the TomTom navigation screen reliably displays live driving speed and overall map tracking became more stable—confirming that this 2010 Mazda 3 BL supplies a usable speed signal on pin 9.</li>
        <li><strong>Donor harness tip:</strong> aftermarket Android adapters typically leave Mazda cavity 9 unpopulated, so plan to add a properly crimped terminal when assembling your adapter.</li>
      </ul>
    </section>

    <section class="doc-card" id="gps-jumps" aria-labelledby="gps-jumps-heading">
      <h2 id="gps-jumps-heading">Known issue: occasional GPS position jumps &amp; EPT notes</h2>
      <p>Even with 7 satellites locked and the vehicle speed signal working, <strong>map position still occasionally jumps</strong>. Current facts and next diagnostic checks:</p>
      <ul class="doc-list">
        <li><strong>EPT (Enhanced Positioning Technology):</strong> the official TomTom manual describes EPT as estimating vehicle position when GPS signal is temporarily lost, but documents no user calibration procedure for a retrofit. It has <em>not</em> been established whether EPT causes the position jumps.</li>
        <li><strong>Possible antenna placement checks:</strong> testing the antenna on top of the dashboard directly under the windscreen (instead of under the plastic cover) and comparing satellite signal readings in the same locations.</li>
        <li><strong>OEM Mazda GPS aerial:</strong> testing an original Mazda/TomTom GT5 antenna remains a comparison option, though its improvement over the aftermarket antenna is currently unmeasured.</li>
      </ul>
    </section>

    <nav class="next-links" aria-label="Related guides">
      <a href="../reverse-camera/">← Reverse Camera Wiring &amp; Hidden Menu</a>
      <a href="../retrofit-guide/">Next: Complete Retrofit Guide, Compatibility &amp; Troubleshooting →</a>
    </nav>
${renderFooter(page)}
  </main>
</body>
</html>
`;
}

function buildRetrofitGuidePage() {
  const page = PAGES[4];
  const partsRows = PARTS_USED.map(
    p => `<tr><td><strong>${esc(p.item)}</strong></td><td>${esc(p.detail)}</td></tr>`
  ).join('\n          ');

  const compatRows = COMPATIBILITY_MATRIX.map(
    c => `<tr><td><strong>${esc(c.feature)}</strong></td><td>${esc(c.status)}</td><td>${esc(c.notes)}</td></tr>`
  ).join('\n          ');

  const faqHtml = FAQ_ITEMS.map(
    item => `<div class="faq-item">
          <h3>${esc(item.q)}</h3>
          <p>${esc(item.a)}</p>
        </div>`
  ).join('\n        ');

  return `${renderHead(page)}
<body>
${renderHeader(page)}
  <main id="content" class="doc-main">
    ${renderBreadcrumb(page)}
    <div class="doc-lead">
      <p>Practical installation walkthrough, vehicle compatibility notes, parts list, and troubleshooting from replacing a factory <strong>BDA666ARXB</strong> radio with a <strong>Sanyo / TomTom NVA-SD8110</strong> OEM navigation unit in a <strong>2010 Mazda 3 BL (non-Bose)</strong> without cutting the original vehicle wiring harness.</p>
      <div class="doc-toc" aria-label="On this page">
        <strong>Sections:</strong>
        <a href="#what-was-installed">What was installed</a> ·
        <a href="#compatibility">Compatibility matrix</a> ·
        <a href="#parts-list">Parts used</a> ·
        <a href="#steering-wheel-controls">Steering controls &amp; CAN</a> ·
        <a href="#aux-input">Optional AUX</a> ·
        <a href="#safety-checklist">Safety &amp; pre-power checks</a> ·
        <a href="#troubleshooting">Troubleshooting &amp; limits</a> ·
        <a href="#sources-and-attribution">Sources</a>
      </div>
    </div>

    <section class="doc-card" id="what-was-installed" aria-labelledby="installed-heading">
      <h2 id="installed-heading">Real-world retrofit overview (BDA666ARXB → NVA-SD8110)</h2>
      <p>This 2010 Mazda 3 BL originally came with a non-Bose <strong>BDA666ARXB</strong> factory radio. It had later been fitted with an aftermarket Android head unit whose removable adapter harness served as the vehicle-side donor plug for this OEM navigation retrofit.</p>
      <p>The used <strong>NVA-SD8110</strong> was purchased with its original <strong>POWER (20-pin)</strong> and <strong>SENSE (8-pin)</strong> harness connectors and approximately 15 cm of cut wiring attached. Selected wires from the Android adapter were joined to the NVA-SD8110 pigtails so that <strong>every join stays inside removable adapters and the factory Mazda 3 BL vehicle harness was never cut or modified</strong>.</p>
      <p class="doc-note"><strong>Connector availability caveat:</strong> because this build reused the original cut pigtails supplied with the used head unit, it does not establish that replacement POWER/SENSE housings, full plug-and-play harnesses, or look-alike online adapters (including adapters sold for other brands) are commercially available or pin-compatible.</p>
    </section>

    <section class="doc-card" id="compatibility" aria-labelledby="compat-heading">
      <h2 id="compat-heading">Vehicle &amp; head unit compatibility matrix</h2>
      <p>These findings reflect <strong>one 2010 European Mazda 3 BL without Bose</strong> and one NVA-SD8110 head unit. They clearly distinguish verified functions from untested trims (such as Bose-amplified models or other model years/regional NVA-SD8110EU variants).</p>
      <div class="table-scroll">
        <table>
          <caption>Verified vs. unverified functionality in this Mazda 3 BL NVA-SD8110 retrofit</caption>
          <thead><tr><th scope="col">Feature / Vehicle Scope</th><th scope="col">Status</th><th scope="col">Observed details &amp; caveats</th></tr></thead>
          <tbody>
          ${compatRows}
          </tbody>
        </table>
      </div>
    </section>

    <section class="doc-card" id="parts-list" aria-labelledby="parts-heading">
      <h2 id="parts-heading">Parts used in this installation</h2>
      <div class="table-scroll">
        <table>
          <caption>Components used to build the removable Mazda 3 BL to NVA-SD8110 adapter</caption>
          <thead><tr><th scope="col">Component</th><th scope="col">Details in this build</th></tr></thead>
          <tbody>
          ${partsRows}
          </tbody>
        </table>
      </div>
    </section>

    <section class="doc-card" id="steering-wheel-controls" aria-labelledby="swc-heading">
      <h2 id="swc-heading">Steering wheel controls, CAN bus &amp; upper dashboard display</h2>
      <ul class="doc-list">
        <li><strong>Direct two-wire steering control wiring:</strong> connect <a href="../?wire=steer1">Mazda pin 14 (<code>1N</code>) → POWER pin 19</a> and <a href="../?wire=steer2">Mazda pin 16 (<code>1P</code>) → POWER pin 18</a>. The aftermarket Android CAN decoder box is <em>not</em> used.</li>
        <li><strong>What works:</strong> left-side steering wheel <strong>volume, station/track, and mode</strong> buttons work reliably.</li>
        <li><strong>What does not work / unverified:</strong> the steering wheel <strong>MUTE</strong> button did not respond (whether this NVA-SD8110 supports MUTE on a Mazda 3 BL is unknown). Right-side steering wheel controls were not established as supported and were not diagnosed here.</li>
        <li><strong>Why the upper-right dash display loses radio station info:</strong> the original BDA666ARXB radio sent station information to the upper dashboard display over Mazda CAN lines <code>pin 15 (1O)</code> and <code>pin 17 (1Q)</code>. Because the NVA-SD8110 leaves those CAN pins unconnected and renders audio info on its own screen, the upper-right dashboard display no longer shows radio stations.</li>
      </ul>
    </section>

    <section class="doc-card" id="aux-input" aria-labelledby="aux-heading">
      <h2 id="aux-heading">AUX input options (front 3.5 mm jack vs. rear 8-pin AV IN)</h2>
      <p>The NVA-SD8110 provides a built-in <strong>3.5 mm AUX input on its front panel</strong>. If you want to retain the Mazda 3 BL centre-console AUX socket, note that the factory 16-pin Mazda AUX plug does not fit the NVA-SD8110's rear 8-pin <strong>AV IN</strong> socket. The source diagram assigns AV IN <code>pin 5</code> (left audio), <code>pin 1</code> (right audio), and <code>pin 6</code> (audio ground), while pins 2/7 are unused video and pins 3/4/8 are empty. This rear AUX branch is <strong>diagram-derived and untested in this retrofit</strong>. <a href="../pinout/#av-in-8">View the full AV IN 8-pin diagram and pinout table</a>.</p>
    </section>

    <section class="doc-card" id="safety-checklist" aria-labelledby="safety-heading">
      <h2 id="safety-heading">Safety &amp; pre-power verification checklist</h2>
      <ol class="doc-steps">
        <li><strong>Disconnect the battery negative terminal</strong> before building or modifying wiring joins, and keep all factory fuse protection intact.</li>
        <li><strong>Verify every cut wire by its physical connector cavity</strong> against the <a href="../pinout/">connector pinout tables</a> and <a href="../">interactive 2D/3D diagram</a>—never trust wire colour, seller labels, or similar-looking connectors from other vehicles.</li>
        <li><strong>Check continuity and shorts before powering up:</strong> confirm constant B+ (<code>Mazda 2 → POWER 1</code>) and switched ACC (<code>Mazda 18 → POWER 8</code>) are not shorted to ground, speaker pairs, steering control inputs, camera video, or CAN lines.</li>
        <li><strong>Isolate speaker negatives and unused leads:</strong> insulate every unused pigtail wire individually, never ground speaker negatives to chassis/power ground (<code>Mazda 23 → POWER 11</code>), and do not confuse illumination negative (<code>Mazda 7</code>) with main ground.</li>
        <li><strong>Staged first power-on test:</strong> verify ignition ACC switching, low-volume audio, balance/fader on all four channels (confirming corrected <code>Mazda 24 → POWER 16</code> rear-right negative), illumination, steering controls, and—with the car safely immobilised—reverse camera switching.</li>
      </ol>
    </section>

    <section class="doc-card" id="troubleshooting" aria-labelledby="trouble-heading">
      <h2 id="trouble-heading">Troubleshooting &amp; known limits</h2>
      <div class="faq-list">
        ${faqHtml}
      </div>
    </section>

    ${renderSourcesSection()}

    <nav class="next-links" aria-label="Related guides">
      <a href="../gps-antenna/">← GPS Antenna &amp; Speed Signal</a>
      <a href="../">Back to Interactive 2D/3D Wiring Diagram →</a>
    </nav>
${renderFooter(page)}
  </main>
</body>
</html>
`;
}

function buildSitemap() {
  const urls = PAGES.map(
    p => `  <url>
    <loc>${pageUrl(p)}</loc>
    <lastmod>${SITE.dateModified}</lastmod>
  </url>`
  ).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function buildRobotsTxt() {
  return `# Project-level robots.txt for ${SITE.baseUrl}/
# Note for GitHub Pages project sites:
# Search engines evaluate domain-level rules from the root host (${new URL(SITE.baseUrl).origin}/robots.txt),
# not from a project subdirectory. Submit the absolute sitemap URL directly in
# Google Search Console and Bing Webmaster Tools.

User-agent: *
Allow: /

Sitemap: ${SITE.baseUrl}/sitemap.xml
`;
}

function buildLlmsTxt() {
  const pageLines = PAGES.map(
    p => `- [${p.navLabel}](${pageUrl(p)}): ${p.description}`
  ).join('\n');

  const pinLines = CONNECTIONS.map(
    c => `- ${c.name}: ${c.fromLabel} -> ${c.toLabel} (${c.status})`
  ).join('\n');

  return `# Mazda 3 BL Sanyo/TomTom NVA-SD8110 Pinout, Wiring Diagram & Retrofit Guide

> Independent, field-tested technical wiring reference for retrofitting a factory Sanyo/TomTom NVA-SD8110 OEM navigation unit into a Mazda 3 BL (non-Bose, 2010 model year, replacing factory radio BDA666ARXB) using removable donor adapters without cutting the vehicle harness.

## Canonical Documentation Pages

${pageLines}

## Verified Scope vs. Known Limits

- Tested vehicle: one 2010 European Mazda 3 BL without Bose (original radio BDA666ARXB). Other model years, Bose-amplified trims, and regional variants (such as NVA-SD8110EU) require independent pin verification.
- Verified working: FM radio and 4-channel audio, CVBS reversing camera with automatic Reverse switching (enabled via hidden menu), left steering wheel volume/station/mode controls, Hirose GT5 GPS satellite reception via SMA-to-GT5 adapter, TomTom SD card navigation, and vehicle speed signal (Mazda pin 9 -> SENSE pin 8).
- Known issues and untested items: steering wheel MUTE button does not respond; upper-right dash display stops showing radio stations (Mazda CAN pins 15 and 17 unconnected); occasional GPS position jumps remain under investigation; rear 8-pin AV IN centre-console AUX plan (pins 5, 1, 6) is diagram-derived and untested (front panel has a 3.5 mm AUX jack).

## Complete 18-Connection Wiring Summary

${pinLines}

## Key Corrections & Activation Sequence

- Mazda pin 24 (service code 1X) is rear-right speaker negative -> POWER pin 16 (corrects a misprint in the saved MazdaSpeed source diagram).
- Mazda pin 13 (1M) is unused on this Mazda 3 BL; feed reverse trigger from the rear reverse-light circuit to SENSE pin 7.
- Reverse camera hidden service menu activation (confirmed working): open map -> press physical Source -> select AUX -> tap on-screen AUX label -> hold physical MUTE and quickly press music-note, +, -.
- GPS port on rear of NVA-SD8110: Hirose GT5 with visible centre pin.

## Repository

- Source code and full attribution: ${SITE.repoUrl}
`;
}

async function writeText(relPath, content) {
  const full = join(DOCS_DIR, relPath);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, content, 'utf8');
}

async function main() {
  await writeText('index.html', buildHomePage());
  await writeText('pinout/index.html', buildPinoutPage());
  await writeText('reverse-camera/index.html', buildReverseCameraPage());
  await writeText('gps-antenna/index.html', buildGpsAntennaPage());
  await writeText('retrofit-guide/index.html', buildRetrofitGuidePage());
  await writeText('sitemap.xml', buildSitemap());
  await writeText('robots.txt', buildRobotsTxt());
  await writeText('llms.txt', buildLlmsTxt());
  await writeText('.nojekyll', '');
  console.log('Generated 5 HTML pages, sitemap.xml, robots.txt, llms.txt, and .nojekyll into docs/.');
}

main();
