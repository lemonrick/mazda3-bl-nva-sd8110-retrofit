/**
 * Progressive enhancement interactive workspace for index.html.
 * Built with esbuild into assets/app.js (ESM, deferred).
 * Uses src/wiring-data.js and src/connector-svg.js as the single source of truth.
 * Lazily imports ./three-viewer.js ONLY when the user explicitly clicks "3D model".
 */

import { CATEGORIES, CONNECTIONS } from './wiring-data.js';
import {
  SVG_ARROW,
  esc,
  layout,
  pinConnection,
  renderEndpointHTML,
  sourceLabel,
} from './connector-svg.js';

(() => {
  const $ = id => document.getElementById(id);
  if (!$('wiring-workspace')) return;

  let current = 'battery';
  let category = 'power';
  let reverseDemo = false;

  // Support deep links like ?wire=steer1 or ?category=camera (and #finish-panel / #aux-later)
  const params = new URLSearchParams(window.location.search);
  const paramWire = params.get('wire');
  const paramCat = params.get('category');
  const hash = window.location.hash;

  if (paramWire && CONNECTIONS.some(c => c.id === paramWire)) {
    const found = CONNECTIONS.find(c => c.id === paramWire);
    current = found.id;
    category = found.cat;
  } else if (paramCat && (paramCat === 'finish' || Object.hasOwn(CATEGORIES, paramCat))) {
    category = paramCat;
    if (category !== 'finish') {
      current = CONNECTIONS.find(c => c.cat === category).id;
    }
  } else if (hash === '#finish-panel' || hash === '#aux-later') {
    category = 'finish';
  }

  const view = {
    sense: { back: false, rotation: 0, zoom: 1 },
    power: { back: false, rotation: 0, zoom: 1 },
    mazda: { back: false, rotation: 0, zoom: 1 },
    rca: { back: true, rotation: 0, zoom: 1 },
    light: { zoom: 1 },
  };
  const modelMode = { sense: '2d', power: '2d', mazda: '2d' };
  let viewerModulePromise = null;
  let viewerDisposers = [];
  let renderVersion = 0;
  let threeError = '';

  function clearViewers() {
    renderVersion++;
    viewerDisposers.forEach(dispose => dispose());
    viewerDisposers = [];
  }

  function mountViewer(element, type, active, v) {
    const version = renderVersion;
    const stage = $(element).querySelector('.three-stage');
    if (!stage) return;
    if (window.location.protocol === 'file:') {
      threeError = '3D view requires an HTTP server or GitHub Pages. The interactive 2D pin map remains available.';
      modelMode[type] = '2d';
      render();
      return;
    }
    viewerModulePromise ??= import('./three-viewer.js');
    viewerModulePromise
      .then(({ createConnectorViewer }) => {
        if (version !== renderVersion || !stage.isConnected) return;
        const selectable = CONNECTIONS.flatMap(c =>
          c.from === type ? [c.a] : c.to === type ? [c.b] : []
        );
        const dispose = createConnectorViewer(stage, {
          type,
          pins: layout(type),
          active,
          selectable,
          back: v.back,
          rotation: v.rotation,
          onSelect: n => {
            const c = pinConnection(type, n);
            if (c) choose(c.id);
          },
        });
        viewerDisposers.push(dispose);
      })
      .catch(() => {
        if (version !== renderVersion) return;
        threeError = '3D view is unavailable on this device. The 2D pin map remains available.';
        modelMode[type] = '2d';
        render();
      });
  }

  function selected() {
    return CONNECTIONS.find(c => c.id === current);
  }

  function choose(id) {
    const c = CONNECTIONS.find(item => item.id === id);
    if (!c) return;
    current = id;
    category = c.cat;
    render();
  }

  function group() {
    return CONNECTIONS.filter(c => c.cat === category);
  }

  function syncCategoryState() {
    document
      .querySelectorAll('[data-category]')
      .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === category)));
  }

  function render() {
    clearViewers();
    syncCategoryState();
    const finish = category === 'finish';
    $('wiring-workspace').hidden = finish;
    $('finish-panel').hidden = !finish;
    if (finish) return;

    const c = selected();
    const list = group();
    const index = list.findIndex(x => x.id === current);

    $('list-heading').textContent = CATEGORIES[category].title;
    $('list-note').textContent = CATEGORIES[category].note;
    $('camera-splice').hidden = category !== 'camera';

    $('connections').innerHTML = list
      .map(
        (x, i) =>
          `<button type="button" class="wire-button" data-select="${x.id}" aria-pressed="${x.id === current}"><span class="wire-index">${i + 1}</span><span class="wire-copy"><strong>${esc(x.name)}</strong><small>${esc(x.short)}</small></span></button>`
      )
      .join('');

    $('step-label').textContent = `Connection ${index + 1} of ${list.length}`;
    $('connection-title').textContent = c.name;
    $('previous').disabled = index === 0;
    $('next').disabled = index === list.length - 1;
    $('route').innerHTML = `<span class="route-end">${esc(sourceLabel(c))}</span>${SVG_ARROW}<span class="route-end">${esc(c.toLabel)}</span>`;

    renderEndpoint('source-area', c.from, c.a);
    renderEndpoint('target-area', c.to, c.b);

    $('instruction-text').textContent = c.text;
    $('instruction-note').textContent = c.note;
  }

  function renderEndpoint(element, type, active) {
    const rotatable = type !== 'light' && type !== 'rca';
    const v = view[type];
    const three = rotatable && modelMode[type] === '3d';
    $(element).innerHTML = renderEndpointHTML(type, active, v, three, reverseDemo, threeError);
    if (three) mountViewer(element, type, active, v);
  }

  document.addEventListener('click', event => {
    const b = event.target.closest('button,[data-pin]');
    if (!b) return;
    if (b.dataset.category) {
      category = b.dataset.category;
      if (category !== 'finish') current = CONNECTIONS.find(c => c.cat === category).id;
      render();
    }
    if (b.dataset.select) {
      choose(b.dataset.select);
      document
        .querySelector(`#connections [data-select="${b.dataset.select}"]`)
        ?.focus({ preventScroll: true });
    }
    if (b.dataset.pin) {
      const [type, n] = b.dataset.pin.split(':');
      const c = pinConnection(type, Number(n));
      if (c) choose(c.id);
      document.querySelector(`[data-pin="${b.dataset.pin}"]`)?.focus({ preventScroll: true });
    }
    if (b.dataset.mode) {
      modelMode[b.dataset.type] = b.dataset.mode;
      render();
      document
        .querySelector(`[data-mode="${b.dataset.mode}"][data-type="${b.dataset.type}"]`)
        ?.focus({ preventScroll: true });
    }
    if (b.dataset.view) {
      view[b.dataset.type].back = b.dataset.view === 'back';
      render();
      document
        .querySelector(`[data-view="${b.dataset.view}"][data-type="${b.dataset.type}"]`)
        ?.focus({ preventScroll: true });
    }
    if (b.dataset.rotate) {
      view[b.dataset.rotate].rotation = (view[b.dataset.rotate].rotation + 180) % 360;
      render();
      document.querySelector(`[data-rotate="${b.dataset.rotate}"]`)?.focus({ preventScroll: true });
    }
    if (b.dataset.resetView) {
      view[b.dataset.resetView] = { back: false, rotation: 0, zoom: 1 };
      render();
      document
        .querySelector(`[data-reset-view="${b.dataset.resetView}"]`)
        ?.focus({ preventScroll: true });
    }
    if (b.dataset.zoom) {
      view[b.dataset.zoom].zoom = view[b.dataset.zoom].zoom === 1 ? 2 : 1;
      render();
      document.querySelector(`[data-zoom="${b.dataset.zoom}"]`)?.focus({ preventScroll: true });
    }
    if (b.dataset.gear) {
      reverseDemo = b.dataset.gear === 'on';
      render();
      document.querySelector(`[data-gear="${b.dataset.gear}"]`)?.focus({ preventScroll: true });
    }
    if (b.dataset.close) $(b.dataset.close)?.close();
  });

  document.addEventListener('keydown', event => {
    if (event.target.matches('[data-pin]') && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      event.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  });

  $('previous')?.addEventListener('click', () => {
    const list = group();
    const i = list.findIndex(c => c.id === current);
    if (i > 0) choose(list[i - 1].id);
  });

  $('next')?.addEventListener('click', () => {
    const list = group();
    const i = list.findIndex(c => c.id === current);
    if (i < list.length - 1) choose(list[i + 1].id);
  });

  $('open-source')?.addEventListener('click', () => $('source-dialog')?.showModal());
  $('open-orientation')?.addEventListener('click', () => $('orientation-dialog')?.showModal());

  // Apply initial state (hides finish-panel on JS boot unless deep-linked; skips redundant SVG rebuild on default state)
  $('finish-panel')?.removeAttribute('data-js-hidden');
  $('camera-splice')?.removeAttribute('data-js-hidden');
  if (category === 'power' && current === 'battery') {
    syncCategoryState();
    $('wiring-workspace').hidden = false;
    $('finish-panel').hidden = true;
    $('camera-splice').hidden = true;
  } else {
    render();
    if (paramWire || paramCat) {
      const target = category === 'finish' ? $('finish-panel') : $('wiring-workspace');
      target?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }
})();
