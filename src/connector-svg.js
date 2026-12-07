/**
 * Pure schematic SVG and contact-layout generator for Mazda 24-pin,
 * Sanyo POWER 20-pin, SENSE 8-pin, RCA pigtail, Reverse trigger, and AV IN 8-pin.
 * Shared between build-time static HTML generation and browser progressive enhancement.
 */

import { CONNECTIONS, CONNECTOR_NAMES, CONNECTOR_SUBTITLES, UNUSED_PIN_DESCRIPTIONS } from './wiring-data.js';

export function esc(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

export const SVG_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-6-6 6 6-6 6"/></svg>';

export function layout(type) {
  const arr = [];
  const add = (n, x, y, w, h) => arr.push({ n, x, y, w, h });
  if (type === 'sense') {
    for (let n = 1; n <= 8; n++) {
      add(n, 180 + 80 * ((n - 1) % 4), n <= 4 ? 95 : 163, 62, 51);
    }
  }
  if (type === 'power') {
    add(1, 54, 111, 42, 80);
    add(11, 546, 111, 42, 80);
    for (let i = 0; i < 9; i++) {
      add(i + 2, 112 + i * 47, 90, 37, 36);
      add(i + 12, 112 + i * 47, 136, 37, 36);
    }
  }
  if (type === 'mazda') {
    [1, 3, 4, 6, 19, 21, 22, 24].forEach((n, i) =>
      add(n, [55, 99, 143, 187, 413, 457, 501, 545][i], 91, 36, 37)
    );
    add(2, 99, 157, 44, 57);
    add(20, 457, 157, 38, 57);
    add(23, 501, 157, 38, 57);
    [8, 10, 12, 14, 16].forEach((n, i) => add(n, 242 + i * 30, 143, 26, 25));
    [5, 7, 9, 11, 13, 15, 17, 18].forEach((n, i) => add(n, 181 + i * 30, 177, 26, 25));
  }
  return arr;
}

export function position(x, y, v) {
  let xx = v.back ? 600 - x : x;
  let yy = y;
  if (v.rotation === 180) {
    xx = 600 - xx;
    yy = 260 - yy;
  }
  return { x: xx, y: yy };
}

export function pinConnection(type, n) {
  return CONNECTIONS.find(c => (c.from === type && c.a === n) || (c.to === type && c.b === n));
}

export function connectorSVG(type, active, v = { back: false, rotation: 0, zoom: 1 }) {
  const transform = `translate(300 130) rotate(${v.rotation}) scale(${v.back ? -1 : 1} 1) translate(-300 -130)`;
  const shell =
    type === 'sense'
      ? '<rect class="connector-shell" x="90" y="55" width="420" height="160" rx="8"/><path class="connector-key" d="M250 55V31h100v24Z"/>'
      : type === 'power'
        ? '<path class="connector-shell" d="M22 66V50l26-20h205v28h94V30h205l26 20v16h-10v112h10v22H22v-22h10V66Z"/><path class="connector-key" d="M253 58V30h94v28m-90-23 86 19m0-19-86 19"/>'
        : '<path class="connector-shell" d="M24 54h552v151H24Z"/><path class="connector-key" d="M230 54V31h140v23m-140 0v58h140V54"/>';

  const pins = layout(type)
    .map(p => {
      const point = position(p.x, p.y, v);
      const c = pinConnection(type, p.n);
      const desc = c ? c.name : UNUSED_PIN_DESCRIPTIONS[type]?.[p.n] || 'Unused in the source diagram';
      const label = `${type.toUpperCase()} pin ${p.n}: ${desc}`;
      return `<g class="pin-group ${p.n === active ? 'active' : ''} ${c ? 'interactive' : 'unused'}" ${
        c
          ? `role="button" tabindex="0" data-pin="${type}:${p.n}" aria-label="${esc(label)}"`
          : `role="img" aria-label="${esc(label)}"`
      }><title>${esc(label)}</title><rect class="pin-cell" data-contact="${type}-${p.n}" x="${point.x - p.w / 2}" y="${point.y - p.h / 2}" width="${p.w}" height="${p.h}" rx="3"/><text class="pin-label" x="${point.x}" y="${point.y}">${p.n}</text></g>`;
    })
    .join('');

  return `<svg class="connector-svg" viewBox="0 0 600 260" role="group" aria-label="${esc(CONNECTOR_NAMES[type])}, ${v.back ? 'wire side' : 'diagram view'}, rotation ${v.rotation} degrees"><g transform="${transform}">${shell}</g>${pins}<text class="active-marker" x="300" y="${v.rotation === 0 ? 243 : 18}">Selected pin ${active}</text></svg>`;
}

export function rcaSVG(active = 1) {
  return `<svg class="connector-svg" viewBox="0 0 600 220" role="img" aria-label="Yellow female RCA pigtail with red video wire and black shield wire"><rect x="38" y="61" width="118" height="95" rx="16" fill="#e8c741" stroke="#8e7423" stroke-width="2"/><text x="97" y="115" text-anchor="middle" fill="#263f52" font-size="17">Female RCA</text><path d="M156 89h90" stroke="#b83735" stroke-width="8"/><path d="M156 132h90" stroke="#26333e" stroke-width="8"/><rect x="248" y="66" width="310" height="42" rx="7" fill="${active === 1 ? '#e7f1fa' : '#f4f7fa'}"/><rect x="248" y="111" width="310" height="42" rx="7" fill="${active === 2 ? '#e7f1fa' : '#f4f7fa'}"/><text x="261" y="93" fill="#263f52" font-size="17">Red video → SENSE 1</text><text x="261" y="138" fill="#263f52" font-size="17">Black shield → SENSE 5</text><text x="300" y="194" text-anchor="middle" fill="#52677b" font-size="14">Wiring used in this installation</text></svg>`;
}

export function lightSVG(on = false) {
  return `<svg class="connector-svg" viewBox="0 0 600 280" role="img" aria-label="The male RCA carries video. A separate wire carries the reverse trigger to SENSE 7."><text x="25" y="32" font-size="18" fill="#263f52">Cable end at head unit</text><text x="25" y="54" font-size="14" fill="#52677b">${on ? 'Trigger is positive only in reverse' : 'Trigger is not positive outside reverse'}</text><circle cx="78" cy="128" r="36" fill="#eed65c" stroke="#947924" stroke-width="2"/><circle cx="78" cy="128" r="8" fill="#536d80"/><text x="130" y="114" font-size="16" fill="#263f52">Male RCA carries video and plugs into the female RCA</text><path d="M70 176h250" fill="none" stroke="${on ? '#b83735' : '#738b9e'}" stroke-width="5"/><text x="130" y="200" font-size="16" fill="#263f52">Separate reverse trigger beside the male RCA → SENSE 7</text><text x="25" y="250" fill="#52677b" font-size="14">This trigger does not connect to the RCA centre. Camera power stays at the rear.</text></svg>`;
}

export function avInSVG() {
  return `<svg viewBox="0 0 640 300" role="img" aria-label="AV IN schematic connector face with key up. Top row pins 1 to 4; bottom row pins 5 to 8. AUX uses pins 5, 1, and 6.">
          <rect x="110" y="58" width="420" height="168" rx="8" fill="#e2e9ef" stroke="#67839a" stroke-width="2"/><path d="M270 58V32h100v26" fill="#d3dfe9" stroke="#67839a" stroke-width="2"/>
          <g font-family="IBM Plex Sans, Segoe UI, Tahoma, sans-serif" font-size="20" font-weight="650" text-anchor="middle" dominant-baseline="middle">
            <rect x="132" y="78" width="68" height="52" rx="3" fill="#155f9b" stroke="#0b3c63" stroke-width="2"/><text x="166" y="104" fill="#fff">1</text>
            <rect x="228" y="78" width="68" height="52" rx="3" fill="#fff" stroke="#879bab"/><text x="262" y="104" fill="#324e63">2</text>
            <rect x="324" y="78" width="68" height="52" rx="3" fill="#e8eef3" stroke="#a3b1bd" stroke-dasharray="3 2"/><text x="358" y="104" fill="#5e7283">3</text>
            <rect x="420" y="78" width="68" height="52" rx="3" fill="#e8eef3" stroke="#a3b1bd" stroke-dasharray="3 2"/><text x="454" y="104" fill="#5e7283">4</text>
            <rect x="132" y="148" width="68" height="52" rx="3" fill="#155f9b" stroke="#0b3c63" stroke-width="2"/><text x="166" y="174" fill="#fff">5</text>
            <rect x="228" y="148" width="68" height="52" rx="3" fill="#155f9b" stroke="#0b3c63" stroke-width="2"/><text x="262" y="174" fill="#fff">6</text>
            <rect x="324" y="148" width="68" height="52" rx="3" fill="#fff" stroke="#879bab"/><text x="358" y="174" fill="#324e63">7</text>
            <rect x="420" y="148" width="68" height="52" rx="3" fill="#e8eef3" stroke="#a3b1bd" stroke-dasharray="3 2"/><text x="454" y="174" fill="#5e7283">8</text>
          </g>
          <text x="320" y="248" fill="#52677b" font-size="14" text-anchor="middle" font-family="IBM Plex Sans, Segoe UI, Tahoma, sans-serif">Key up · connector-face view from the source diagram</text>
          <text x="320" y="276" fill="#172d43" font-size="15" text-anchor="middle" font-family="IBM Plex Sans, Segoe UI, Tahoma, sans-serif">5 left · 1 right · 6 ground · 2/7 video unused · 3/4/8 empty</text>
        </svg>`;
}

export function sourceLabel(c) {
  return c.from === 'rca'
    ? `${c.fromLabel} · ${c.a === 1 ? 'red video wire' : 'black shield wire'} (this build)`
    : c.fromLabel;
}

export function renderEndpointHTML(type, active, v, three, reverseDemo, threeError) {
  const rotatable = type !== 'light' && type !== 'rca';
  const modeTools = rotatable
    ? `<div class="mode-tools" role="group" aria-label="Diagram mode of ${esc(CONNECTOR_NAMES[type])}"><button type="button" data-mode="2d" data-type="${type}" aria-pressed="${!three}">2D pin map</button><button type="button" data-mode="3d" data-type="${type}" aria-pressed="${three}">3D model</button></div>`
    : '';
  const controls =
    type === 'light'
      ? `<div class="demo-tools"><span>Trigger demonstration</span><button type="button" data-gear="off" aria-pressed="${!reverseDemo}">Not in R</button><button type="button" data-gear="on" aria-pressed="${reverseDemo}">R</button></div>`
      : type === 'rca'
        ? ''
        : `<div class="view-tools" role="group" aria-label="View of ${esc(CONNECTOR_NAMES[type])}"><button type="button" data-view="front" data-type="${type}" aria-pressed="${!v.back}">Contacts</button><button type="button" data-view="back" data-type="${type}" aria-pressed="${v.back}">Wire side</button><button type="button" class="rotate" data-rotate="${type}" aria-label="Rotate 180°: ${esc(CONNECTOR_NAMES[type])}">Rotate 180°</button><button type="button" data-reset-view="${type}" aria-label="Reset view of ${esc(CONNECTOR_NAMES[type])}">Reset</button></div>`;
  const svg = type === 'rca' ? rcaSVG(active) : type === 'light' ? lightSVG(reverseDemo) : connectorSVG(type, active, v);
  const drawing = three
    ? `<div class="three-stage" role="img" aria-label="Interactive 3D schematic of ${esc(CONNECTOR_NAMES[type])}; selected pin ${active}"></div><p class="three-hint"><span>Drag to rotate · scroll or pinch to zoom</span><strong>Shape and size are schematic</strong></p>`
    : `<div class="diagram-scroll" tabindex="0" aria-label="Diagram of ${esc(CONNECTOR_NAMES[type])}; scroll horizontally when zoomed">${svg.replace('class="connector-svg"', `class="connector-svg" style="width:${v.zoom * 100}%"`)}</div><div class="zoom-row"><span>${v.zoom === 2 ? 'Zoomed · scroll sideways' : 'Schematic view'}</span><button type="button" data-zoom="${type}" aria-pressed="${v.zoom === 2}">${v.zoom === 2 ? 'Zoom out' : 'Zoom 2×'}</button></div>`;
  const caption =
    type === 'light'
      ? 'The male RCA carries video. The separate reverse trigger beside it goes to SENSE 7.'
      : type === 'rca'
        ? 'This pigtail works with red for video and black for shield. Check the contacts on any different pigtail.'
        : `${v.back ? 'Wire-side view · mirrored from contact face' : 'Contact-face view · from source diagram'} · key ${v.rotation === 0 ? 'up' : 'down'}`;

  return `<div class="connector-title"><h3>${CONNECTOR_NAMES[type]}</h3><span>${type === 'sense' || type === 'power' ? 'At head unit' : type === 'mazda' ? 'At car' : ''}</span></div><p class="connector-subtitle">${CONNECTOR_SUBTITLES[type]}</p>${modeTools}${controls}${drawing}${threeError && rotatable ? `<p class="three-error" role="status">${threeError}</p>` : ''}<p class="${rotatable ? 'orientation-label' : 'source-caption'}">${caption}</p>`;
}
