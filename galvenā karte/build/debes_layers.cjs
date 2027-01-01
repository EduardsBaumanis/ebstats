'use strict';
// Authentic 1898 Ernst Debes (Plate 33: West-Russland) cartographic layers,
// historically evolving across all 21 five-year periods (1800-1804 .. 1900-1904).
const fs = require('node:fs');
const path = require('node:path');
const { project } = require('./projection.cjs');
const { cornerScroll, ornateDivider, periodCrest } = require('./debes_decorations.cjs');

const gazetteer = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'debes_gazetteer.json'), 'utf8')
);

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const pt = (lon, lat) => project(lon, lat).map(v => Math.round(v * 10) / 10);
const pathLL = pts => 'M' + pts.map(([lon, lat]) => pt(lon, lat).join(' ')).join('L');

// Subtle deterministic organic curve path for long roads & railways so routes flow
// naturally across terrain like 19th-century hand-engraved copperplate lines.
function organicPathLL(pts, amp = 2.2) {
  const screen = pts.map(([lon, lat]) => pt(lon, lat));
  if (screen.length < 2) return '';
  const dense = [screen[0]];
  for (let i = 0; i < screen.length - 1; i++) {
    const [x0, y0] = screen[i];
    const [x1, y1] = screen[i + 1];
    const dx = x1 - x0, dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    if (dist > 34) {
      const steps = Math.min(5, Math.max(2, Math.floor(dist / 26)));
      const nx = -dy / dist, ny = dx / dist;
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const hash = Math.sin((x0 * 0.17 + y0 * 0.23 + s * 2.13) * 1.7);
        const env = Math.sin(t * Math.PI);
        const off = hash * env * Math.min(amp * 1.4, dist * 0.045);
        dense.push([
          Math.round((x0 + dx * t + nx * off) * 10) / 10,
          Math.round((y0 + dy * t + ny * off) * 10) / 10,
        ]);
      }
    }
    dense.push(screen[i + 1]);
  }
  return 'M' + dense.map(p => p.join(' ')).join('L');
}

// ---------------------------------------------------------------------------
// 1. Period-Accurate Political & Governorate Borders (with Debes Pastel Washes)
// ---------------------------------------------------------------------------

// Helper to draw a Debes hand-tinted border ribbon (luminous chromolithograph wash + crisp dot-dash ink)
function borderRibbon(d, washColor, washWidth = 7.4, washOpacity = 0.50, isInternational = false) {
  const dash = isInternational ? '3.4 1.2 .7 1.2' : '2.2 1.0 .45 1.0';
  const inkW = isInternational ? 1.0 : 0.65;
  const inkCol = isInternational ? '#1f1712' : '#403328';
  return (
    `<path d="${d}" stroke="${washColor}" stroke-width="${washWidth}" opacity="${washOpacity}"/>` +
    `<path d="${d}" stroke="${inkCol}" stroke-width="${inkW}" stroke-dasharray="${dash}"/>`
  );
}

// Double-sided international border (vivid two-color Debes pastel washes!)
function intlBorder(pts, colorA, colorB, width = 9.4) {
  const d = pathLL(pts);
  return (
    `<path d="${d}" stroke="${colorA}" stroke-width="${width}" opacity=".50"/>` +
    `<path d="${d}" stroke="${colorB}" stroke-width="${(width * 0.54).toFixed(1)}" opacity=".52" stroke-dasharray="11 4"/>` +
    `<path d="${d}" stroke="#1c1510" stroke-width="1.12" stroke-dasharray="3.5 1.3 .8 1.3"/>`
  );
}

// Key historical border polylines in (lon, lat)
const B = {
  // Post-1815 Prussia/Germany <-> Russian Empire (Memel -> Wirballen -> Lyck -> Mlawa -> Thorn -> Kalisch -> Kattowitz)
  prussiaRussia1815: [
    [21.07, 55.92], [21.35, 55.72], [21.55, 55.48], [21.82, 55.28], [22.42, 55.12],
    [22.75, 54.96], [22.84, 54.63], [22.74, 54.36], [22.58, 54.02], [22.48, 53.68],
    [21.95, 53.46], [21.32, 53.34], [20.68, 53.26], [20.12, 53.15], [19.64, 53.05],
    [19.15, 52.95], [18.85, 52.86], [18.52, 52.66], [18.24, 52.42], [17.92, 52.16],
    [17.78, 51.82], [18.08, 51.45], [18.35, 51.08], [18.78, 50.68], [19.16, 50.28], [19.22, 50.08]
  ],
  // 1800-1806 Pre-Tilsit Prussia <-> Russia (Memel -> Njemen -> Grodno -> Bug -> Brest)
  prussiaRussia1800: [
    [21.07, 55.92], [21.45, 55.62], [21.88, 55.25], [22.72, 55.06], [23.68, 54.90],
    [23.95, 54.55], [23.92, 54.08], [23.82, 53.68], [23.90, 53.22], [23.85, 52.72],
    [23.58, 52.32], [23.18, 52.26]
  ],
  // 1800-1806 Prussia <-> Austria (West Galicia) along Pilica & Bug
  prussiaAustria1800: [
    [19.16, 50.28], [19.52, 50.56], [19.86, 50.98], [20.15, 51.48], [20.85, 51.78],
    [21.25, 51.86], [21.45, 52.20], [22.02, 52.48], [22.65, 52.42], [23.18, 52.26]
  ],
  // 1807-1814 Duchy of Warsaw <-> Prussia (Posen & Thorn inside Duchy!)
  warsawPrussia1807: [
    [21.07, 55.92], [21.35, 55.72], [21.82, 55.28], [22.75, 54.96], [22.84, 54.63],
    [22.58, 54.02], [22.48, 53.68], [21.32, 53.34], [20.12, 53.15], [19.15, 53.28],
    [18.42, 53.32], [17.75, 53.15], [17.10, 52.95], [16.50, 52.40], [16.80, 51.65],
    [17.65, 51.15], [18.45, 50.72], [19.16, 50.28]
  ],
  // Post-1815 Austria (Galicia) <-> Russian Empire (Krakau -> Weichsel -> Sandomir -> Tomaszow -> Brody -> Zbrucz -> Dnjestr)
  austriaRussia1815: [
    [19.22, 50.08], [19.88, 50.14], [20.52, 50.20], [21.18, 50.36], [21.76, 50.68],
    [22.18, 50.56], [22.78, 50.42], [23.48, 50.38], [24.08, 50.50], [24.62, 50.35],
    [25.15, 50.12], [25.68, 49.88], [26.18, 49.55], [26.24, 49.12], [26.35, 48.62], [26.42, 48.35]
  ],
  // 1800-1806 Austria (West Galicia) <-> Russia along Bug -> Zbrucz
  austriaRussia1800: [
    [23.18, 52.26], [23.65, 52.08], [23.66, 51.60], [23.82, 51.12], [24.08, 50.50],
    [24.62, 50.35], [25.15, 50.12], [25.68, 49.88], [26.18, 49.55], [26.24, 49.12], [26.35, 48.62]
  ],
  // Austria internal: Galicia <-> Hungary along Carpathian crest
  galiciaHungary: [
    [18.85, 49.52], [19.55, 49.42], [20.15, 49.22], [20.78, 49.36], [21.48, 49.44],
    [22.15, 49.22], [22.85, 49.02], [23.58, 48.80], [24.35, 48.52], [24.92, 48.18]
  ],
  // Prussia <-> Austria (Silesia <-> Galicia)
  prussiaAustriaSilesia: [
    [19.22, 50.08], [19.05, 49.90], [18.78, 49.84], [18.42, 49.92], [17.95, 50.05]
  ],
  // Prussia internal: Ostpreussen <-> Westpreussen
  ostWestPreussen: [
    [19.45, 54.36], [19.42, 53.92], [19.52, 53.55], [19.72, 53.20]
  ],
  // Prussia internal: Westpreussen <-> Posen
  westPreussenPosen: [
    [16.85, 53.15], [17.65, 53.16], [18.45, 53.12], [18.88, 52.94]
  ],
  // Finland <-> Russia (1809+ Grand Duchy of Finland border on Karelian Isthmus!)
  finlandRussia1809: [
    [29.95, 60.15], [30.15, 60.38], [30.48, 60.52], [30.92, 60.55]
  ],
  // 1800-1808 Sweden (Finland) <-> Russia along Kymi River (Treaty of Åbo 1743!)
  swedenRussia1800: [
    [26.75, 60.48], [26.82, 60.85], [27.35, 61.20], [28.15, 61.55]
  ],
  // Congress Poland <-> Western Russian Governorates (1815+: Suwalki/Lomsha/Sjedlez/Lublin east border)
  polandRussiaEast: [
    [22.84, 54.63], [23.38, 54.78], [23.82, 54.62], [23.95, 54.22], [23.62, 53.88],
    [23.35, 53.62], [22.92, 53.36], [22.72, 53.02], [22.58, 52.66], [22.95, 52.36],
    [23.58, 52.14], [23.65, 51.68], [23.82, 51.16], [24.08, 50.50]
  ],
  // Bjelostok Oblast (1807+: Russia <-> Duchy of Warsaw)
  bjelostokWest: [
    [22.48, 53.68], [22.72, 53.38], [22.72, 53.02], [22.58, 52.66], [22.95, 52.36], [23.58, 52.14]
  ],
  // Russian Governorate Borders (1898 Debes full network!)
  // Kurland <-> Livland (Daugava / Gulf of Riga)
  kurlandLivland: [
    [23.60, 56.98], [23.88, 56.95], [24.14, 56.92], [24.58, 56.81], [25.05, 56.66],
    [25.62, 56.61], [25.92, 56.55], [26.18, 56.34], [26.52, 55.88]
  ],
  // Livland <-> Estland
  livlandEstland: [
    [23.75, 58.68], [24.25, 58.78], [24.85, 58.75], [25.45, 58.80], [26.15, 58.86],
    [26.75, 58.92], [27.25, 58.96]
  ],
  // Livland <-> Pskow & Witebsk (eastern Vidzeme / Latgale border)
  livlandEast: [
    [27.55, 57.92], [27.45, 57.58], [27.42, 57.28], [27.08, 57.05], [26.82, 56.82],
    [26.52, 56.68], [26.12, 56.56], [25.92, 56.55]
  ],
  // Kurland <-> Kowno (southern border of Latvia)
  kurlandKowno: [
    [21.07, 56.08], [21.45, 56.32], [21.95, 56.40], [22.42, 56.38], [22.88, 56.34],
    [23.48, 56.36], [24.12, 56.34], [24.68, 56.36], [25.18, 56.24], [25.68, 56.10],
    [26.15, 55.95], [26.52, 55.88]
  ],
  // Kowno <-> Wilna (created 1843!)
  kownoWilna: [
    [23.88, 54.90], [24.38, 55.02], [24.88, 55.12], [25.38, 55.28], [25.88, 55.48],
    [26.42, 55.62], [26.75, 55.78]
  ],
  // Witebsk <-> Wilna / Minsk / Mogilew / Smolensk / Pskow
  witebskSouth: [
    [26.52, 55.88], [27.15, 55.72], [27.85, 55.55], [28.32, 55.20], [28.62, 54.78],
    [29.18, 54.72], [29.88, 54.98], [30.52, 55.08], [31.18, 55.38], [31.55, 55.82]
  ],
  witebskNorthPskow: [
    [27.45, 57.28], [27.95, 56.92], [28.35, 56.55], [28.88, 56.42], [29.65, 56.48],
    [30.32, 56.25], [30.92, 55.98], [31.55, 55.82]
  ],
  // Pskow <-> St. Petersburg & Nowgorod
  pskowNorth: [
    [27.85, 58.25], [28.65, 58.28], [29.45, 58.22], [30.22, 58.08], [30.85, 57.75],
    [31.35, 57.22], [31.85, 56.78], [32.35, 56.45]
  ],
  // St. Petersburg <-> Nowgorod
  petersburgNowgorod: [
    [30.22, 58.08], [30.58, 58.55], [31.05, 59.02], [31.58, 59.42], [32.25, 59.78]
  ],
  // Wilna <-> Grodno
  wilnaGrodno: [
    [23.95, 54.22], [24.55, 53.92], [25.05, 53.68], [25.55, 53.65], [26.05, 53.78], [26.48, 53.92]
  ],
  // Wilna <-> Minsk
  wilnaMinsk: [
    [26.48, 53.92], [26.95, 54.18], [27.48, 54.52], [28.15, 54.78], [28.62, 54.78]
  ],
  // Grodno <-> Minsk
  grodnoMinsk: [
    [26.48, 53.92], [26.05, 53.45], [25.68, 53.05], [25.35, 52.58], [25.25, 52.05], [25.02, 51.72]
  ],
  // Grodno & Minsk <-> Wolhynien
  minskWolhynien: [
    [23.65, 51.68], [24.35, 51.72], [25.02, 51.72], [25.75, 51.68], [26.55, 51.62],
    [27.38, 51.55], [28.25, 51.50], [29.15, 51.45], [29.95, 51.35], [30.55, 51.32]
  ],
  // Minsk <-> Mogilew (along Berezina / Drut / Dnieper)
  minskMogilew: [
    [29.18, 54.72], [29.38, 54.18], [29.45, 53.58], [29.75, 53.05], [30.22, 52.62],
    [30.58, 52.12], [30.65, 51.68], [30.55, 51.32]
  ],
  // Mogilew <-> Smolensk
  mogilewSmolensk: [
    [30.52, 55.08], [30.92, 54.72], [31.28, 54.38], [31.78, 54.18], [32.22, 53.85], [32.55, 53.48]
  ],
  // Mogilew <-> Tschernigow
  mogilewTschernigow: [
    [30.65, 51.68], [31.05, 52.05], [31.52, 52.45], [31.88, 52.88], [32.35, 53.25], [32.55, 53.48]
  ],
  // Tschernigow <-> Kiew (along Dnieper)
  tschernigowKiew: [
    [30.55, 51.32], [30.62, 50.85], [30.68, 50.45], [31.05, 50.15], [31.52, 49.95], [32.15, 50.18]
  ],
  // Wolhynien <-> Kiew
  wolhynienKiew: [
    [29.95, 51.35], [29.55, 50.88], [29.32, 50.42], [29.18, 49.95], [28.75, 49.68]
  ],
  // Wolhynien <-> Podolien
  wolhynienPodolien: [
    [26.18, 49.55], [26.82, 49.62], [27.45, 49.68], [28.12, 49.68], [28.75, 49.68]
  ],
  // Podolien <-> Kiew
  podolienKiew: [
    [28.75, 49.68], [29.15, 49.38], [29.58, 49.02], [29.95, 48.62], [30.18, 48.28]
  ],
  // Kiew <-> Poltawa (along Dnieper)
  kiewPoltawa: [
    [31.52, 49.95], [31.78, 49.52], [32.28, 49.18], [32.85, 48.85]
  ],
  // Poland 10 Vistula Governorates internal lines (1867+)
  polInternal: [
    [[22.48, 53.68], [22.95, 53.78], [23.52, 53.76]], // Suwalki / Lomsha
    [[20.38, 53.11], [20.78, 52.76], [21.12, 52.52]], // Plozk / Lomsha
    [[19.15, 52.95], [19.48, 52.58], [20.22, 52.46], [21.05, 52.46]], // Plozk / Warschau
    [[18.25, 52.22], [18.85, 52.08], [19.18, 51.72], [19.05, 51.25], [18.65, 50.95]], // Kalisch / Petrokow
    [[19.18, 51.72], [19.85, 51.85], [20.52, 51.88], [21.25, 51.86]], // Warschau / Petrokow-Radom
    [[21.25, 51.86], [21.65, 52.12], [22.12, 52.48]], // Warschau / Sjedlez
    [[21.84, 51.56], [22.48, 51.62], [23.15, 51.60], [23.62, 51.55]], // Sjedlez / Lublin
    [[20.15, 51.48], [20.42, 51.12], [20.92, 50.96], [21.48, 50.85], [21.76, 50.68]], // Radom / Kjelzy
    [[19.65, 50.95], [20.22, 50.98], [20.52, 50.62]], // Petrokow / Kjelzy
    [[21.25, 51.86], [21.84, 51.56], [21.92, 51.12], [21.76, 50.68]], // Radom / Lublin (Weichsel)
  ],
};

function politicalBorders(end) {
  let out = '';

  // 0. Delicate translucent chromolithographic region tint washes (7-10% opacity!),
  //    clipped strictly to #land so zero watercolor tint ever bleeds into the sea!
  const tintPoly = (pts, fill, op = 0.085) =>
    `<path d="${pathLL(pts)}Z" fill="${fill}" fill-opacity="${op}" stroke="none"/>`;

  let tints = '';
  // Ostsee-Provinzen warm dusty-coral tint
  tints += tintPoly([[20.8,56.0],[21.2,57.8],[22.0,59.2],[24.8,59.7],[28.2,59.6],[27.6,58.0],[27.5,57.2],[26.5,55.85],[24.0,56.34]], '#d66c56', 0.085);
  // Prussia / Germany warm rose-blush tint
  tints += tintPoly([[16.0,55.2],[18.7,55.0],[20.8,55.6],[21.1,55.92],[22.84,54.63],[22.48,53.68],[20.12,53.15],[18.52,52.66],[17.78,51.82],[19.22,50.08],[17.5,49.8],[16.0,50.2]], '#dc6e78', 0.11);
  // Galicia / Austria-Hungary warm apricot-ochre tint
  tints += tintPoly([[18.5,50.1],[19.22,50.08],[21.76,50.68],[24.08,50.50],[26.18,49.55],[26.45,48.1],[18.5,48.1]], '#e38c52', 0.12);
  // Finland golden-amber tint
  tints += tintPoly([[20.5,59.7],[25.0,59.9],[29.95,60.15],[30.9,61.8],[20.5,61.8]], '#dfa83e', 0.10);
  // Sweden warm saffron tint
  tints += tintPoly([[15.0,57.0],[19.6,57.0],[19.6,61.5],[15.0,61.5]], '#d4a34c', 0.09);
  // Poland subtle emerald-sage tint (or Duchy of Warsaw / Pre-Tilsit partition)
  if (end <= 1806) {
    tints += tintPoly([[18.5,53.2],[23.85,54.55],[23.85,52.32],[21.25,51.86],[19.16,50.28]], '#dc6e78', 0.09);
    tints += tintPoly([[19.16,50.28],[21.25,51.86],[23.65,52.08],[24.08,50.50],[21.76,50.68]], '#e38c52', 0.10);
  } else {
    tints += tintPoly([[17.78,51.82],[18.52,52.66],[20.12,53.15],[22.84,54.63],[23.95,54.22],[22.58,52.66],[23.65,52.08],[24.08,50.50],[21.76,50.68],[19.22,50.08]], '#5e9668', 0.085);
  }
  out += `<defs><clipPath id="landClip"><use xlink:href="#land"/></clipPath></defs><g clip-path="url(#landClip)">${tints}</g>`;

  // 1. Rich varied chromolithographic Baltic & Russian governorate borders
  //    (vermilion-coral Baltics, alternating rose-carmine, ochre-gold, mauve-plum & teal-sage governorates!)
  out += borderRibbon(pathLL(B.kurlandLivland), '#d45e4a', 6.4, 0.50);
  out += borderRibbon(pathLL(B.livlandEstland), '#d45e4a', 6.2, 0.48);
  out += borderRibbon(pathLL(B.livlandEast), '#cf6a58', 6.2, 0.46);
  out += borderRibbon(pathLL(B.kurlandKowno), '#cf6a58', 6.4, 0.48);

  if (end >= 1843) {
    out += borderRibbon(pathLL(B.kownoWilna), '#d69745', 5.8, 0.46);
  }
  out += borderRibbon(pathLL(B.witebskSouth), '#c96f7a', 5.6, 0.44);
  out += borderRibbon(pathLL(B.witebskNorthPskow), '#6a9688', 5.6, 0.44);
  out += borderRibbon(pathLL(B.pskowNorth), '#d49a48', 5.6, 0.44);
  out += borderRibbon(pathLL(B.petersburgNowgorod), '#9c789c', 5.4, 0.42);
  out += borderRibbon(pathLL(B.wilnaGrodno), '#cc6d72', 5.6, 0.44);
  out += borderRibbon(pathLL(B.wilnaMinsk), '#6f9c7e', 5.6, 0.44);
  out += borderRibbon(pathLL(B.grodnoMinsk), '#d89b4c', 5.6, 0.44);
  out += borderRibbon(pathLL(B.minskWolhynien), '#cc6f78', 5.8, 0.46);
  out += borderRibbon(pathLL(B.minskMogilew), '#9a7898', 5.6, 0.42);
  out += borderRibbon(pathLL(B.mogilewSmolensk), '#d69a4a', 5.6, 0.44);
  out += borderRibbon(pathLL(B.mogilewTschernigow), '#cf6c6e', 5.6, 0.44);
  out += borderRibbon(pathLL(B.tschernigowKiew), '#6b9a84', 5.6, 0.44);
  out += borderRibbon(pathLL(B.wolhynienKiew), '#d89c4a', 5.6, 0.44);
  out += borderRibbon(pathLL(B.wolhynienPodolien), '#9b7798', 5.6, 0.44);
  out += borderRibbon(pathLL(B.podolienKiew), '#cf6c72', 5.6, 0.44);
  out += borderRibbon(pathLL(B.kiewPoltawa), '#6a9886', 5.6, 0.44);

  // 2. Period-evolving International & Polish/Nordic Borders (vivid Debes double-sided washes!)
  if (end <= 1806) {
    out += intlBorder(B.prussiaRussia1800, '#de6f78', '#5b966a', 9.4);
    out += intlBorder(B.prussiaAustria1800, '#de6f78', '#e48e54', 9.0);
    out += intlBorder(B.austriaRussia1800, '#e48e54', '#5b966a', 9.4);
    out += intlBorder(B.prussiaAustriaSilesia, '#de6f78', '#e48e54', 8.0);
    out += intlBorder(B.swedenRussia1800, '#dda844', '#5b966a', 9.0);
    out += borderRibbon(pathLL(B.galiciaHungary), '#e08952', 5.4, 0.44);
    out += borderRibbon(pathLL(B.ostWestPreussen), '#dc727a', 5.0, 0.42);
  } else if (end <= 1814) {
    out += intlBorder(B.warsawPrussia1807, '#de6f78', '#689c68', 9.2);
    out += intlBorder(B.bjelostokWest, '#689c68', '#5b966a', 8.8);
    if (end >= 1809) {
      out += intlBorder(B.austriaRussia1815, '#e48e54', '#5b966a', 9.2);
      out += intlBorder(B.finlandRussia1809, '#e2a83c', '#5b966a', 8.8);
    } else {
      out += intlBorder(B.prussiaAustria1800, '#689c68', '#e48e54', 8.8);
      out += intlBorder(B.austriaRussia1800, '#e48e54', '#5b966a', 9.2);
      out += intlBorder(B.swedenRussia1800, '#dda844', '#5b966a', 9.0);
    }
    out += intlBorder(B.prussiaAustriaSilesia, '#de6f78', '#e48e54', 8.0);
    out += borderRibbon(pathLL(B.galiciaHungary), '#e08952', 5.4, 0.44);
    out += borderRibbon(pathLL(B.ostWestPreussen), '#dc727a', 5.0, 0.42);
  } else {
    out += intlBorder(B.prussiaRussia1815, '#de6f78', '#5b966a', 9.6);
    out += intlBorder(B.austriaRussia1815, '#e48e54', '#5b966a', 9.6);
    out += intlBorder(B.prussiaAustriaSilesia, '#de6f78', '#e48e54', 8.2);
    out += intlBorder(B.finlandRussia1809, '#e2a83c', '#5b966a', 8.6);
    out += borderRibbon(pathLL(B.polandRussiaEast), '#5a9464', 6.8, 0.48, false);
    out += borderRibbon(pathLL(B.galiciaHungary), '#e08952', 5.6, 0.44);
    out += borderRibbon(pathLL(B.ostWestPreussen), '#dc727a', 5.2, 0.42);
    out += borderRibbon(pathLL(B.westPreussenPosen), '#dc727a', 5.2, 0.42);

    if (end <= 1846) {
      const [kx, ky] = pt(19.95, 50.08);
      out += `<ellipse cx="${kx}" cy="${ky}" rx="12" ry="7" fill="#ecc45e" fill-opacity=".34" stroke="#6d4e20" stroke-width=".9" stroke-dasharray="1.8 1"/>`;
    }
    if (end >= 1867) {
      const polColors = ['#669a6e', '#cc7a74', '#d49d52', '#6e9688', '#c87e84', '#669a6e', '#d49d52', '#cc7a74', '#6e9688', '#669a6e'];
      B.polInternal.forEach((seg, idx) => {
        out += borderRibbon(pathLL(seg), polColors[idx % polColors.length], 4.2, 0.36);
      });
    }
  }

  // 3. Bold Spaced Roman Serif Governorate & Country Names (signature Debes typography!)
  const reg = (lon, lat, name, size = 10.5, spacing = 5.5, angle = 0, opacity = 0.66) => {
    const [x, y] = pt(lon, lat);
    const rot = angle ? ` transform="rotate(${angle} ${x} ${y})"` : '';
    return `<text x="${x}" y="${y}"${rot} font-size="${size}" letter-spacing="${spacing}" opacity="${opacity}">${esc(name)}</text>`;
  };

  let names = '';
  // Baltic Provinces (Kurland & Livland are already placed with period spellings by maps.cjs; add Estland!)
  names += reg(25.25, 59.18, 'ESTLAND', 10.5, 5.5, -2, 0.68);
  // Russian Governorates
  if (end >= 1843) {
    names += reg(23.55, 55.55, 'KOWNO', 11.5, 7.5, 4, 0.66);
    names += reg(25.95, 54.68, 'WILNA', 11.5, 7.0, 2, 0.66);
  } else {
    names += reg(24.75, 55.15, 'WILNA', 12.5, 9.0, 3, 0.66);
  }
  names += reg(24.45, 53.02, 'GRODNO', 11.5, 7.0, 4, 0.66);
  names += reg(27.55, 53.22, 'MINSK', 12.5, 9.5, 2, 0.66);
  names += reg(30.85, 53.88, 'MOGILEW', 11.0, 6.0, 5, 0.64);
  names += reg(28.95, 55.62, 'WITEBSK', 11.5, 7.0, 4, 0.65);
  names += reg(29.35, 57.12, 'PSKOW', 11.5, 7.0, -4, 0.64);
  names += reg(30.25, 59.35, 'ST. PETERSBURG', 10.0, 4.5, -4, 0.62);
  names += reg(32.15, 58.62, 'NOWGOROD', 10.5, 5.5, -5, 0.62);
  names += reg(32.45, 54.92, 'SMOLENSK', 10.5, 5.5, 4, 0.62);
  names += reg(31.85, 51.85, 'TSCHERNIGOW', 10.5, 5.5, 4, 0.64);
  names += reg(30.35, 49.52, 'KIEW', 12.0, 8.5, 3, 0.66);
  names += reg(26.85, 50.65, 'WOLHYNIEN', 11.5, 7.5, 4, 0.66);
  names += reg(28.15, 48.72, 'PODOLIEN', 11.5, 7.0, 6, 0.66);
  names += reg(32.45, 49.68, 'POLTAWA', 10.0, 5.0, 4, 0.60);

  // Prussia / Germany
  names += reg(21.15, 54.12, 'OST-PREUSSEN', 11.0, 5.5, 3, 0.66);
  names += reg(18.18, 53.78, 'WEST-PREUSSEN', 9.5, 3.8, 3, 0.62);
  names += reg(17.55, 52.35, 'POSEN', 10.5, 5.5, 2, 0.62);
  names += reg(18.08, 50.45, 'SCHLESIEN', 9.5, 4.0, 18, 0.60);

  // Austria / Galicia
  names += reg(23.10, 49.75, 'GALIZIEN', 12.0, 8.5, 10, 0.68);
  if (end <= 1806) {
    names += reg(21.65, 51.15, 'WEST-GALIZIEN', 10.5, 5.0, 6, 0.66);
    names += reg(19.95, 52.35, 'SÜD-PREUSSEN', 10.5, 4.8, 4, 0.66);
    names += reg(22.45, 53.45, 'NEU-OSTPREUSSEN', 8.5, 3.2, 6, 0.62);
  } else if (end <= 1814) {
    names += reg(20.65, 51.85, 'HERZOGTUM WARSCHAU', 11.5, 5.5, 5, 0.68);
  } else {
    names += reg(20.65, 52.02, 'P O L E N', 13.0, 9.0, 4, 0.60);
    if (end >= 1867) {
      names += reg(18.42, 51.85, 'KALISCH', 8.0, 3.0, 4, 0.62);
      names += reg(19.45, 51.32, 'PETROKOW', 8.0, 3.0, 4, 0.62);
      names += reg(20.42, 50.68, 'KJELZY', 8.0, 3.0, 4, 0.62);
      names += reg(20.92, 51.32, 'RADOM', 8.0, 3.0, 4, 0.62);
      names += reg(22.92, 51.02, 'LUBLIN', 8.5, 3.8, 4, 0.64);
      names += reg(22.45, 52.08, 'SJEDLEZ', 8.0, 3.0, 4, 0.62);
      names += reg(22.12, 53.08, 'LOMSHA', 8.0, 3.0, 4, 0.62);
      names += reg(20.08, 52.78, 'PLOZK', 8.0, 3.0, 4, 0.62);
      names += reg(23.15, 54.22, 'SUWALKI', 7.8, 2.8, 6, 0.62);
    } else if (end <= 1846) {
      names += reg(19.95, 50.18, 'Fr. St. Krakau', 6.2, 0.4, 0, 0.72);
    }
  }

  // Nordic
  names += reg(24.65, 60.95, end >= 1809 ? 'GROSSFÜRSTENTUM FINNLAND' : 'FINNLAND (SCHWEDEN)', 9.5, 3.6, -4, 0.64);
  names += reg(16.95, 59.05, 'SCHWEDEN', 9.5, 4.0, -5, 0.62);

  return (
    '<g fill="none" stroke-linejoin="round" stroke-linecap="round">' + out + '</g>' +
    '<g class="region-titles" text-anchor="middle" fill="#3a2c21" font-weight="bold">' + names + '</g>'
  );
}

// ---------------------------------------------------------------------------
// 2. Complete Sheet-Wide Historic Post Roads & Imperial Highways (1800-1904)
// ---------------------------------------------------------------------------

const ROADS = [
  // Baltic & Livonia/Courland/Estonia post roads
  [[24.11, 56.95], [24.48, 57.14], [24.85, 57.16], [25.28, 57.31], [25.42, 57.54], [26.02, 57.78], [26.73, 58.38], [27.42, 59.36], [28.20, 59.38], [29.40, 59.65], [30.33, 59.93]],
  [[24.11, 56.95], [24.38, 57.45], [24.36, 57.75], [24.50, 58.39], [24.75, 59.44]],
  [[24.75, 59.44], [25.96, 59.26], [26.36, 59.35], [27.42, 59.36], [28.20, 59.38]],
  [[24.50, 58.39], [25.58, 58.36], [26.73, 58.38]],
  [[26.02, 57.78], [27.00, 57.84], [27.60, 57.81], [28.33, 57.82]],
  [[24.11, 56.95], [23.71, 56.65], [23.27, 56.62], [22.49, 56.66], [21.97, 56.68], [21.01, 56.51]],
  [[23.71, 56.65], [24.19, 56.41], [24.40, 56.06], [24.35, 55.73], [23.90, 54.90]],
  [[23.16, 56.97], [22.60, 57.24], [21.97, 56.97], [21.57, 57.39]],
  [[21.97, 56.97], [21.60, 56.72], [21.01, 56.51], [21.07, 55.92], [21.14, 55.70]],
  [[24.11, 56.95], [24.60, 56.81], [25.43, 56.64], [25.86, 56.50], [26.54, 55.88]],
  [[25.28, 57.31], [25.90, 57.42], [26.75, 57.18], [27.05, 57.42], [27.85, 57.71]],
  [[26.54, 55.88], [27.33, 56.51], [27.72, 56.55], [28.48, 56.28], [28.70, 56.80], [28.33, 57.82]],
  // East & West Prussia highways
  [[21.14, 55.70], [21.50, 55.34], [21.88, 55.08], [21.81, 54.64], [21.07, 54.65], [20.45, 54.71]],
  [[20.45, 54.71], [19.83, 54.38], [19.40, 54.16], [19.03, 54.03], [18.79, 54.09], [18.65, 54.35]],
  [[20.45, 54.71], [20.64, 54.38], [20.58, 54.13], [20.48, 53.78], [20.43, 53.36], [20.38, 53.11], [20.61, 52.88], [21.01, 52.23]],
  [[21.81, 54.64], [22.20, 54.59], [22.82, 54.63], [23.35, 54.56], [23.90, 54.90]],
  [[21.81, 54.64], [22.30, 54.31], [22.36, 53.83], [22.98, 53.84], [23.82, 53.68]],
  [[18.65, 54.35], [18.52, 53.97], [18.44, 53.41], [18.00, 53.12], [18.60, 53.01], [19.07, 52.66], [19.70, 52.54], [21.01, 52.23]],
  [[18.65, 54.35], [17.75, 54.54], [17.03, 54.46]],
  [[18.00, 53.12], [18.26, 52.79], [18.25, 52.22], [18.09, 51.76], [18.73, 51.60], [19.69, 51.41]],
  // Poland highways (radial from Warsaw!)
  [[21.01, 52.23], [21.09, 52.70], [21.57, 53.08], [22.08, 53.18], [23.16, 53.13], [23.82, 53.68], [25.28, 54.69]],
  [[21.01, 52.23], [22.28, 52.17], [23.12, 52.03], [23.69, 52.10]],
  [[21.01, 52.23], [21.74, 51.89], [21.84, 51.56], [22.57, 51.25], [23.25, 50.72], [24.03, 49.84]],
  [[21.01, 52.23], [20.87, 51.86], [21.15, 51.40], [20.63, 50.87], [20.03, 50.36], [19.95, 50.06]],
  [[21.01, 52.23], [20.15, 51.96], [19.46, 51.76], [19.69, 51.41], [19.12, 50.81], [19.13, 50.33]],
  [[21.01, 52.23], [19.95, 52.11], [19.36, 52.23], [18.64, 52.20], [18.25, 52.22]],
  [[21.15, 51.40], [21.42, 50.80], [21.75, 50.68], [22.00, 50.04]],
  [[22.57, 51.25], [23.47, 51.14], [24.32, 50.85], [24.71, 51.21]],
  // Galicia highways
  [[19.95, 50.06], [20.43, 49.97], [20.99, 50.01], [22.00, 50.04], [22.68, 50.02], [22.77, 49.78], [24.03, 49.84]],
  [[19.95, 50.06], [20.70, 49.62], [21.47, 49.75], [22.21, 49.56], [23.20, 49.52], [23.85, 49.26], [24.71, 48.92], [25.04, 48.53], [25.94, 48.29]],
  [[24.03, 49.84], [24.90, 49.81], [25.60, 49.55], [25.80, 49.02], [25.94, 48.29]],
  [[24.03, 49.84], [25.15, 50.12], [25.75, 50.42], [26.25, 50.62], [27.62, 50.59], [28.66, 50.25], [30.52, 50.45]],
  // Lithuania & Belarus highways
  [[23.90, 54.90], [23.12, 55.38], [22.25, 55.98], [23.31, 55.93], [24.35, 55.73], [24.77, 55.25], [25.28, 54.69]],
  [[25.28, 54.69], [25.94, 54.42], [26.85, 54.31], [27.56, 53.90]],
  [[25.28, 54.69], [25.30, 53.89], [25.82, 53.60], [25.32, 53.09], [24.46, 52.56], [23.69, 52.10]],
  [[23.82, 53.68], [24.46, 53.16], [25.32, 53.09], [26.02, 53.13], [27.56, 53.90]],
  [[23.69, 52.10], [24.35, 52.21], [26.10, 52.12], [27.74, 52.07], [29.25, 52.05], [30.39, 52.36], [30.98, 52.43]],
  [[27.56, 53.90], [28.50, 54.23], [30.42, 54.51], [32.04, 54.78]],
  [[27.56, 53.90], [28.41, 53.71], [29.22, 53.14], [30.05, 53.09], [30.98, 52.43]],
  [[27.56, 53.90], [27.55, 53.02], [27.52, 52.18], [29.25, 52.05]],
  [[26.54, 55.88], [27.45, 55.79], [28.78, 55.49], [30.20, 55.19], [32.04, 54.78]],
  [[30.20, 55.19], [30.42, 54.51], [30.33, 53.90], [30.25, 53.52], [30.05, 53.09], [30.98, 52.43], [31.29, 51.49], [30.52, 50.45]],
  [[30.33, 53.90], [31.72, 54.02], [32.86, 53.95]],
  [[28.78, 55.49], [28.70, 54.88], [28.50, 54.23]],
  // Ukraine highways
  [[23.69, 52.10], [24.71, 51.21], [25.32, 50.74], [26.25, 50.62], [27.07, 50.18], [28.60, 49.90], [28.47, 49.23], [27.80, 48.45]],
  [[28.66, 50.25], [28.60, 49.90], [28.83, 49.72], [29.92, 50.06], [30.52, 50.45]],
  [[30.52, 50.45], [30.11, 49.80], [30.22, 48.75]],
  [[30.52, 50.45], [31.45, 50.07], [32.05, 49.45]],
  [[30.52, 50.45], [31.12, 50.91], [31.89, 51.05], [32.89, 51.34]],
  [[28.66, 50.25], [28.65, 50.95], [28.81, 51.32], [29.25, 52.05]],
  [[26.98, 49.42], [26.58, 48.68], [27.80, 48.45], [28.85, 48.67], [30.22, 48.75]],
  [[26.98, 49.42], [27.63, 49.39], [28.47, 49.23], [29.38, 48.81], [30.22, 48.75]],
  [[26.98, 49.42], [27.22, 49.75], [28.60, 49.90]],
  [[30.98, 52.43], [31.94, 52.53], [32.78, 52.58], [32.85, 53.06]],
  // Western Russia, Finland & Sweden roads
  [[28.33, 57.82], [29.55, 57.77], [30.31, 58.12], [31.27, 58.52], [31.68, 59.12], [30.33, 59.93]],
  [[31.27, 58.52], [31.36, 57.99], [31.18, 57.15], [30.52, 56.34], [29.93, 56.02], [30.20, 55.19]],
  [[28.33, 57.82], [28.85, 58.72], [29.85, 58.73], [30.12, 59.56], [30.33, 59.93]],
  [[30.33, 59.93], [28.75, 60.71], [27.20, 60.57], [25.66, 60.39], [24.94, 60.17], [22.27, 60.45]],
  [[24.94, 60.17], [24.46, 61.00], [23.76, 61.50]],
  [[18.07, 59.33], [17.64, 59.86]],
  [[18.07, 59.33], [17.63, 59.20], [17.01, 58.75], [16.19, 58.59]],
];

function roadNetwork() {
  const paths = ROADS.map(r => `<path d="${organicPathLL(r, 2.8)}"/>`).join('');
  return (
    `<g fill="none" stroke-linejoin="round" stroke-linecap="round">` +
    `<g stroke="#6c523b" stroke-width=".90" opacity=".48">${paths}</g>` +
    `<g stroke="#f4e8d2" stroke-width=".30" opacity=".58">${paths}</g>` +
    `</g>`
  );
}

// ---------------------------------------------------------------------------
// 3. Complete Historically Dated Sheet-Wide Railways (1845-1904)
// ---------------------------------------------------------------------------
// Supplements the 25 Latvian/core corridors already in locations.cjs!
const EXTRA_RAIL = [
  // Prussia / Germany
  [1852, 'Bromberg – Dirschau – Danzig', [[18.00, 53.12], [18.44, 53.41], [18.79, 54.09], [18.65, 54.35]]],
  [1853, 'Dirschau – Marienburg – Elbing – Königsberg', [[18.79, 54.09], [19.03, 54.03], [19.40, 54.16], [19.83, 54.38], [20.45, 54.71]]],
  [1860, 'Königsberg – Insterburg – Eydtkuhnen', [[20.45, 54.71], [21.23, 54.61], [21.81, 54.64], [22.20, 54.59], [22.82, 54.63]]],
  [1861, 'Wirballen – Kowno – Wilna', [[22.82, 54.63], [23.90, 54.90], [24.45, 54.86], [25.28, 54.69]]],
  [1861, 'Bromberg – Thorn – Alexandrowo', [[18.00, 53.12], [18.60, 53.01], [18.70, 52.87]]],
  [1865, 'Insterburg – Tilsit', [[21.81, 54.64], [21.88, 55.08]]],
  [1865, 'Königsberg – Pillau', [[20.45, 54.71], [20.01, 54.73], [19.89, 54.64]]],
  [1868, 'Königsberg – Rastenburg – Lyck – Prostken', [[20.45, 54.71], [20.64, 54.38], [20.81, 54.25], [21.38, 54.08], [22.36, 53.83], [22.45, 53.65]]],
  [1870, 'Danzig – Lauenburg – Stolp', [[18.65, 54.35], [17.75, 54.54], [17.03, 54.46]]],
  [1873, 'Thorn – Osterode – Allenstein – Insterburg', [[18.60, 53.01], [19.63, 53.59], [19.96, 53.70], [20.48, 53.78], [21.38, 54.08], [21.81, 54.64]]],
  [1875, 'Tilsit – Memel', [[21.88, 55.08], [21.50, 55.34], [21.14, 55.70]]],
  [1876, 'Marienburg – Dt. Eylau – Mlawa', [[19.03, 54.03], [19.63, 53.59], [20.18, 53.24], [20.38, 53.11]]],
  [1879, 'Konitz – Dirschau', [[17.56, 53.70], [18.52, 53.97], [18.79, 54.09]]],
  [1884, 'Allenstein – Ortelsburg – Johannisburg – Lyck', [[20.48, 53.78], [20.99, 53.56], [21.81, 53.63], [22.36, 53.83]]],
  // Poland
  [1848, 'Warschau – Skjernewizy – Petrokow – Kattowitz', [[20.62, 52.10], [20.15, 51.96], [19.69, 51.41], [19.44, 51.07], [19.12, 50.81], [19.13, 50.33], [19.02, 50.26]]],
  [1862, 'Skjernewizy – Lowitsch – Kutno – Wlozlawsk – Alexandrowo', [[20.15, 51.96], [19.95, 52.11], [19.36, 52.23], [19.07, 52.66], [18.70, 52.87]]],
  [1866, 'Koluszki – Lodz', [[19.81, 51.74], [19.46, 51.76]]],
  [1873, 'Bjelostok – Grajewo (Brest–Grajewo)', [[23.69, 52.10], [23.19, 52.77], [23.16, 53.13], [22.45, 53.65]]],
  [1877, 'Mlawa – Nowogeorgijewsk – Warschau – Iwangorod – Lublin – Kowel', [[20.38, 53.11], [20.61, 52.88], [20.68, 52.44], [21.01, 52.23], [21.84, 51.56], [22.57, 51.25], [23.47, 51.14], [24.71, 51.21]]],
  [1877, 'Lukow – Iwangorod', [[22.38, 51.93], [21.84, 51.56]]],
  [1885, 'Iwangorod – Radom – Kjelzy – Bendsin', [[21.84, 51.56], [21.15, 51.40], [20.63, 50.87], [19.56, 50.28], [19.13, 50.33]]],
  [1887, 'Siedlce – Malkinia – Ostrolenka', [[22.28, 52.17], [22.02, 52.69], [21.57, 53.08]]],
  [1893, 'Ostrolenka – Lapy (Lomsha-Zweig)', [[21.57, 53.08], [22.08, 53.18], [22.88, 52.99]]],
  [1902, 'Warschau – Lowitsch – Lodz – Kalisch', [[21.01, 52.23], [19.95, 52.11], [19.46, 51.76], [18.94, 51.60], [18.09, 51.76]]],
  // Galicia / Austria-Hungary
  [1847, 'Kattowitz – Oswiecim – Krakau', [[19.02, 50.26], [19.23, 50.04], [19.95, 50.06]]],
  [1856, 'Krakau – Bochnia – Tarnow – Dembica', [[19.95, 50.06], [20.43, 49.97], [20.99, 50.01], [21.41, 50.05]]],
  [1861, 'Dembica – Rzeszow – Jaroslau – Przemysl – Lemberg', [[21.41, 50.05], [22.00, 50.04], [22.68, 50.02], [22.77, 49.78], [23.65, 49.78], [24.03, 49.84]]],
  [1866, 'Lemberg – Stanislau – Kolomea – Czernowitz', [[24.03, 49.84], [24.64, 49.27], [24.71, 48.92], [25.04, 48.53], [25.94, 48.29]]],
  [1869, 'Lemberg – Zloczow – Brody', [[24.03, 49.84], [24.90, 49.81], [25.15, 50.12]]],
  [1871, 'Zloczow – Tarnopol – Wolotschisk', [[24.90, 49.81], [25.60, 49.55], [26.18, 49.54]]],
  [1872, 'Przemysl – Sanok – Lupkow', [[22.77, 49.78], [22.21, 49.56], [22.08, 49.25]]],
  [1873, 'Lemberg – Stryj – Drohobycz – Sambor', [[24.03, 49.84], [23.85, 49.26], [23.50, 49.35], [23.20, 49.52]]],
  [1876, 'Tarnow – Neu-Sandec – Eperies', [[20.99, 50.01], [20.70, 49.62], [21.24, 49.00]]],
  [1884, 'Neu-Sandec – Jaslo – Sanok – Sambor', [[20.70, 49.62], [21.47, 49.75], [22.21, 49.56], [23.20, 49.52]]],
  [1887, 'Stryj – Munkacs', [[23.85, 49.26], [23.15, 48.75], [22.72, 48.44]]],
  [1887, 'Jaroslau – Rawa-Ruska – Sokal', [[22.68, 50.02], [23.62, 50.23], [24.28, 50.48]]],
  [1890, 'Lemberg – Zolkiew – Rawa-Ruska', [[24.03, 49.84], [23.97, 50.06], [23.62, 50.23]]],
  // Belarus, Lithuania & Polesia
  [1871, 'Smolensk – Orscha – Borissow – Minsk – Baranowitschi – Brest', [[32.04, 54.78], [30.42, 54.51], [28.50, 54.23], [27.56, 53.90], [26.74, 53.48], [26.02, 53.13], [24.98, 52.53], [23.69, 52.10]]],
  [1871, 'Vaiņode – Schawli – Radvilischki – Koschedary', [[21.85, 56.42], [22.34, 56.31], [23.31, 55.93], [23.72, 55.81], [23.97, 55.29], [24.45, 54.86]]],
  [1873, 'Wilna – Molodetschno – Minsk – Bobruisk – Shlobin – Gomel', [[25.28, 54.69], [26.40, 54.48], [26.85, 54.31], [27.56, 53.90], [28.45, 53.30], [29.22, 53.14], [30.04, 52.89], [30.98, 52.43]]],
  [1874, 'Gomel – Bachmatsch (Libau–Romny)', [[30.98, 52.43], [31.65, 51.82], [32.82, 51.18]]],
  [1882, 'Brest – Pinsk – Luninez', [[23.69, 52.10], [24.79, 52.20], [26.10, 52.12], [26.80, 52.25]]],
  [1884, 'Wilna – Lida – Baranowitschi – Luninez', [[25.28, 54.69], [25.30, 53.89], [26.02, 53.13], [26.80, 52.25]]],
  [1885, 'Luninez – Sarny – Rowno', [[26.80, 52.25], [26.60, 51.34], [26.25, 50.62]]],
  [1886, 'Luninez – Kalinkowitschi – Rjetschiza – Gomel', [[26.80, 52.25], [28.49, 52.13], [29.32, 52.13], [30.39, 52.36], [30.98, 52.43]]],
  [1886, 'Bjelostok – Wolkowysk – Baranowitschi', [[23.16, 53.13], [24.46, 53.16], [25.32, 53.09], [26.02, 53.13]]],
  [1887, 'Gomel – Nowosybkow – Briansk', [[30.98, 52.43], [31.94, 52.53], [32.95, 52.85]]],
  [1899, 'Grodno – Augustow – Suwalki – Olita – Orany', [[23.82, 53.68], [22.98, 53.84], [22.93, 54.11], [24.05, 54.40], [24.57, 54.21]]],
  [1902, 'Witebsk – Orscha – Mohilew – Shlobin', [[30.20, 55.19], [30.42, 54.51], [30.33, 53.90], [30.25, 53.52], [30.04, 52.89]]],
  // Ukraine
  [1868, 'Kiew – Njesin – Konotop (Kursk–Kiew)', [[30.52, 50.45], [31.89, 51.05], [33.15, 51.24]]],
  [1870, 'Kiew – Fastow – Kasatin – Winniza – Shmerinka', [[30.52, 50.45], [29.92, 50.06], [28.83, 49.72], [28.47, 49.23], [28.11, 49.04], [28.35, 48.45]]],
  [1871, 'Shmerinka – Proskurow – Wolotschisk', [[28.11, 49.04], [26.98, 49.42], [26.18, 49.54]]],
  [1873, 'Brest – Kowel – Rowno – Schepetowka – Berditschew – Kasatin', [[23.69, 52.10], [24.71, 51.21], [25.32, 50.74], [26.25, 50.62], [27.07, 50.18], [28.60, 49.90], [28.83, 49.72]]],
  [1873, 'Rowno – Dubno – Radsiwilow – Brody', [[26.25, 50.62], [25.75, 50.42], [25.15, 50.12]]],
  [1876, 'Fastow – Bjelaja-Zerkow – Snamenka', [[29.92, 50.06], [30.11, 49.80], [31.35, 49.28], [32.35, 48.95]]],
  [1890, 'Kasatin – Uman', [[28.83, 49.72], [29.27, 49.49], [30.22, 48.75]]],
  [1892, 'Shmerinka – Bar – Mohilew-Podolsk', [[28.11, 49.04], [27.68, 49.08], [27.80, 48.45]]],
  [1893, 'Tschernigow – Kruty (Schmalspur)', [[31.29, 51.49], [31.89, 51.05]], true],
  [1896, 'Berditschew – Shitomir', [[28.60, 49.90], [28.66, 50.25]], true],
  [1902, 'Kiew – Korosten – Sarny – Kowel', [[30.52, 50.45], [28.65, 50.95], [26.60, 51.34], [24.71, 51.21]]],
  // Baltics, Russia, Finland & Sweden
  [1851, 'St. Petersburg – Tschudowo – Moskau', [[30.33, 59.93], [30.88, 59.54], [31.68, 59.12], [32.45, 58.65]]],
  [1866, 'Stockholm – Uppsala & Norrköping', [[17.64, 59.86], [18.07, 59.33], [17.63, 59.20], [16.19, 58.59]]],
  [1868, 'Witebsk – Smolensk – Roslawl', [[30.20, 55.19], [32.04, 54.78], [32.86, 53.95]]],
  [1870, 'St. Petersburg – Wiborg – Riihimäki – Helsingfors', [[30.33, 59.93], [28.75, 60.71], [26.90, 60.86], [25.66, 60.98], [24.77, 60.74], [24.94, 60.17]]],
  [1871, 'Tschudowo – Nowgorod – Staraja-Russa', [[31.68, 59.12], [31.27, 58.52], [31.36, 57.99]]],
  [1873, 'Hangö – Hyvinkää', [[22.97, 59.82], [23.44, 59.97], [24.85, 60.63]]],
  [1876, 'Taps – Dorpat', [[25.96, 59.26], [26.73, 58.38]]],
  [1876, 'Åbo – Toijala – Tammerfors', [[22.27, 60.45], [23.86, 61.17], [23.76, 61.50]]],
  [1889, 'Walk – Dorpat & Walk – Werro – Pskow', [[26.02, 57.78], [26.73, 58.38]]],
  [1889, 'Walk – Werro – Pskow', [[26.02, 57.78], [27.00, 57.84], [27.60, 57.81], [28.33, 57.82]]],
  [1897, 'Pskow – Porchow – Dno – Staraja-Russa – Bologoje', [[28.33, 57.82], [29.55, 57.77], [29.97, 57.83], [31.36, 57.99], [32.75, 57.92]]],
  [1901, 'Zilupe – Sebesh – Weliki-Luki – Moskau', [[28.12, 56.39], [28.48, 56.28], [29.93, 56.02], [30.52, 56.34], [32.15, 56.32]]],
  [1904, 'St. Petersburg – Dno – Newel – Witebsk', [[30.33, 59.93], [29.97, 57.83], [29.93, 56.02], [30.20, 55.19]]],
];

function extendedRailways(end) {
  let out = '';
  for (const [year, title, pts, narrow] of EXTRA_RAIL) {
    if (year > end) continue;
    const d = organicPathLL(pts, 1.9);
    const ink = year > end - 5 ? '#c62414' : '#9c2c20';
    const w = narrow ? 1.35 : 1.95;
    out += `<g><title>${year} · ${esc(title)}</title><path d="${d}" stroke="${ink}" stroke-width="${w}"/><path d="${d}" stroke="#fbf0d9" stroke-width=".58"${narrow ? ' stroke-dasharray="2 1.8"' : ''}/></g>`;
  }
  return '<g fill="none" stroke-linejoin="round">' + out + '</g>';
}

// ---------------------------------------------------------------------------
// 4. Baltic Undersea Telegraph Cables (1869+)
// ---------------------------------------------------------------------------
function telegraphCables(end) {
  if (end < 1869) return '';
  const cables = [
    [1869, [[21.01, 56.51], [19.45, 55.90], [17.85, 55.35]], 'n. Bornholm'],
    [1869, [[18.70, 59.76], [19.93, 60.10], [21.41, 60.80]], 'Telegr.-K.'],
    [1876, [[18.80, 57.71], [20.25, 57.58], [21.57, 57.39]], ''],
    [1880, [[22.48, 58.25], [23.35, 58.55], [23.62, 58.57]], ''],
  ];
  let out = '';
  for (const [yr, pts, lbl] of cables) {
    if (yr > end) continue;
    out += `<path d="${pathLL(pts)}" stroke="#3f5d66" stroke-width=".58" stroke-dasharray="2.4 1.6" fill="none" opacity=".78"/>`;
    if (lbl) {
      const [lx, ly] = pt(pts[1][0], pts[1][1]);
      out += `<text x="${lx}" y="${ly - 3}" font-size="5.2" font-style="italic" fill="#3a535a" text-anchor="middle">${esc(lbl)}</text>`;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// 5. Dated Fortresses (Festungen) & Coastal Lighthouses (Leuchttürme)
// ---------------------------------------------------------------------------
function fortressesAndLighthouses(end) {
  let out = '';
  const star = (x, y, filled) =>
    `<path transform="translate(${x} ${y})" d="M0 -3.8L1.3 -1.3 3.8 -1.3 2.4 .8 3.2 3.2 0 2 -3.2 3.2 -2.4 .8 -3.8 -1.3 -1.3 -1.3Z" stroke="#3c2218" stroke-width=".65" fill="${filled ? '#a34124' : 'none'}"/>`;

  const forts = [
    [1800, 29.76, 59.99, 'Kronstadt'],
    [1800, 24.99, 60.14, 'Sveaborg'],
    [1800, 24.03, 57.05, 'Dünamünde'],
    [1800, 20.45, 54.71, 'Königsberg'],
    [1800, 18.65, 54.35, 'Danzig'],
    [1807, 20.68, 52.44, 'Nowogeorgijewsk (Modlin)'],
    [1810, 29.22, 53.14, 'Bobruisk'],
    [1818, 18.60, 53.01, 'Thorn'],
    [1833, 23.69, 52.10, 'Brest-Litowsk'],
    [1834, 21.01, 52.26, 'Warschau Zitadelle'],
    [1842, 21.84, 51.56, 'Iwangorod'],
    [1850, 19.95, 50.06, 'Krakau'],
    [1854, 22.77, 49.78, 'Przemysl'],
    [1882, 23.90, 54.90, 'Kowno'],
    [1882, 22.63, 53.47, 'Osowiec'],
    [1893, 21.01, 56.54, 'Libau Kriegshafen'],
  ];
  for (const [yr, lon, lat, title] of forts) {
    if (yr > end) continue;
    const [x, y] = pt(lon, lat);
    out += `<g><title>Festung ${esc(title)} (${yr})</title>${star(x - 5.5, y - 4.5, true)}</g>`;
  }

  // Baltic lighthouses outside the 4 Courland ones already drawn by maps.cjs
  const lights = [
    [1800, 22.05, 57.91, 'Swalferort'],
    [1800, 22.20, 58.92, 'Dagerort'],
    [1800, 24.04, 59.39, 'Packeroort'],
    [1800, 25.03, 59.70, 'Kokskär'],
    [1800, 21.09, 55.73, 'Memel'],
    [1846, 19.98, 54.96, 'Brüsterort'],
    [1827, 18.81, 54.60, 'Hela'],
    [1822, 18.34, 54.83, 'Rixhöft'],
    [1859, 19.20, 58.39, 'Gotska Sandö'],
    [1847, 19.35, 57.96, 'Fårö'],
    [1868, 21.00, 56.51, 'Libau'],
  ];
  for (const [yr, lon, lat, name] of lights) {
    if (yr > end) continue;
    const [x, y] = pt(lon, lat);
    out += `<g transform="translate(${x} ${y})"><title>Leuchtturm ${esc(name)}</title><circle r="1.4" fill="#d94f26" stroke="#3c2618" stroke-width=".45"/><path d="M-2.8 -1.8L-5.2 -3.4M2.8 -1.8L5.2 -3.4M0 -2.6V-5" stroke="#9e3d1a" stroke-width=".55"/></g>`;
  }
  return out;
}

// ---------------------------------------------------------------------------
// 6. Authentic ZEICHENERKLÄRUNG Legend & Maßstab 1:2,750,000 Scale Cartouches
// ---------------------------------------------------------------------------
function cartouches(start, end) {
  const period = `${start}–${end}`;
  const isGermanEmpire = end >= 1871;
  const isAustriaHungary = end >= 1867;
  const polLabel = end <= 1806
    ? 'Süd- u. Neu-Ostpreussen / West-Galizien'
    : end <= 1814
      ? 'Herzogtum Warschau (Napoleon. Zeit)'
      : end <= 1866
        ? 'Königreich Polen (Kongress-Polen)'
        : 'Polen (ehem. Weichsel-Gouvernement).';
  const finLabel = end >= 1809 ? 'Grossfürstentum Finnland.' : 'Finnland (Kgr. Schweden).';
  const gerLabel = isGermanEmpire ? 'Deutsches Reich.' : 'Königreich Preussen.';
  const ausLabel = isAustriaHungary ? 'Österreich.-Ungarische Monarchie.' : 'Kaisertum Österreich.';

  const swatch = (y, fill, dashed = false) =>
    `<rect x="24" y="${y}" width="22" height="7.2" fill="${fill}" fill-opacity=".58" stroke="#3c3024" stroke-width=".55"${dashed ? ' stroke-dasharray="2.2 .9"' : ''}/>`;

  // Top-left ZEICHENERKLÄRUNG cartouche — ornate neo-classical Leipzig Handatlas frame!
  const legend = `
<g class="legend-box">
  <rect x="17" y="139" width="264" height="718" fill="#3c2e1f" fill-opacity=".18"/>
  <rect x="14" y="136" width="264" height="718" fill="#f3ebd8" fill-opacity=".96" stroke="#4d3f2e" stroke-width=".95"/>
  <rect x="17" y="139" width="258" height="712" fill="none" stroke="#85745b" stroke-width=".48"/>
  ${cornerScroll(17, 139, 1, 1, 0.92)}
  ${cornerScroll(275, 139, -1, 1, 0.92)}
  ${cornerScroll(17, 851, 1, -1, 0.92)}
  ${cornerScroll(275, 851, -1, -1, 0.92)}
  <text x="146" y="160" text-anchor="middle" font-size="11.8" font-weight="bold" letter-spacing="1.3" fill="#231b14">ZEICHENERKLÄRUNG:</text>
  <text x="146" y="173.5" text-anchor="middle" font-size="8.0" font-style="italic" fill="#5e4631">West-Russland · Zeitstand ${period}</text>
  ${ornateDivider(28, 264, 181)}

  ${swatch(189, '#7aa47c')}
  <text x="52" y="196" font-size="10.5" font-weight="bold" fill="#231b14">Russisches Reich.</text>
  <text x="26" y="210" font-size="7.8" font-style="italic" fill="#32271e">Die Gouvernements (<tspan font-style="normal" font-weight="bold">K O W N O</tspan>) werden</text>
  <text x="26" y="220.5" font-size="7.8" font-style="italic" fill="#32271e">mit wenigen Ausnahmen nach ihren Haupt-</text>
  <text x="26" y="231" font-size="7.8" font-style="italic" fill="#32271e">orten benannt; die Namen der letzteren</text>
  <text x="26" y="241.5" font-size="7.8" font-style="italic" fill="#32271e">sind unterstrichen.</text>

  ${swatch(250, '#87a67e', true)}
  <text x="52" y="256.5" font-size="8.1" fill="#2a2118">${esc(polLabel)}</text>
  ${swatch(263, '#cc7258', true)}
  <text x="52" y="269.5" font-size="8.1" fill="#2a2118">Ostsee-Provinzen (Kurland, Livland, Estland).</text>
  ${swatch(276, '#dfb96d')}
  <text x="52" y="282.5" font-size="8.1" fill="#2a2118">${esc(finLabel)}</text>
  ${swatch(289, '#d7be7c')}
  <text x="52" y="295.5" font-size="8.1" fill="#2a2118">Königreich Schweden.</text>
  ${swatch(302, '#dc8f8b')}
  <text x="52" y="308.5" font-size="8.1" font-weight="bold" fill="#2a2118">${esc(gerLabel)}</text>
  ${swatch(315, '#e09e7a')}
  <text x="52" y="321.5" font-size="8.1" font-weight="bold" fill="#2a2118">${esc(ausLabel)}</text>

  ${ornateDivider(24, 266, 331)}

  <g fill="#231b14">
    <circle cx="30" cy="345" r="3.4" fill="#ac4f32" stroke="#2d2017" stroke-width="1.0"/><circle cx="30" cy="345" r="4.8" fill="none" stroke="#2d2017" stroke-width=".55"/>
    <text x="41" y="348" font-size="8.8" font-weight="bold">ORTE <tspan font-weight="normal" font-style="italic" font-size="7.8">von mehr als 100.000 Einwohnern</tspan></text>

    <circle cx="30" cy="360" r="2.7" fill="#ac4f32" stroke="#2d2017" stroke-width=".95"/><circle cx="30" cy="360" r="3.8" fill="none" stroke="#2d2017" stroke-width=".45"/>
    <text x="41" y="363" font-size="8.6" font-weight="bold">Orte <tspan font-weight="normal" font-style="italic" font-size="7.8">  „   50.000 – 100.000   „</tspan></text>

    <circle cx="30" cy="375" r="2.0" fill="#f9ebce" stroke="#2d2017" stroke-width=".9"/><circle cx="30" cy="375" r=".75" fill="#2d2017"/>
    <text x="41" y="378" font-size="8.4" font-weight="bold">Orte <tspan font-weight="normal" font-style="italic" font-size="7.8">  „   25.000 – 50.000    „</tspan></text>

    <circle cx="30" cy="390" r="1.7" fill="#f9ebce" stroke="#2d2017" stroke-width=".8"/>
    <text x="41" y="393" font-size="8.2">Orte <tspan font-style="italic" font-size="7.8">  „   10.000 – 25.000    „</tspan></text>

    <circle cx="30" cy="405" r="1.35" fill="#f9ebce" stroke="#2d2017" stroke-width=".7"/>
    <text x="41" y="408" font-size="8.0">Orte <tspan font-style="italic" font-size="7.8">  „    5.000 – 10.000    „</tspan></text>

    <circle cx="30" cy="420" r="1.0" fill="#3a2c20"/>
    <text x="41" y="423" font-size="7.8">Orte <tspan font-style="italic" font-size="7.6">  von weniger als 5.000  „</tspan></text>

    <circle cx="30" cy="434" r=".8" fill="#5e4a38"/>
    <text x="41" y="437" font-size="7.5" font-style="italic">Grosse Dörfer, Flecken, Rittergüter etc.</text>
  </g>

  ${ornateDivider(24, 266, 447)}

  <g fill="#2b2118" font-size="7.8" font-style="italic">
    <path transform="translate(30 460)" d="M0 -3.2L1.1 -1.1 3.2 -1.1 2 .7 2.8 2.8 0 1.6 -2.8 2.8 -2 .7 -3.2 -1.1 -1.1 -1.1Z" fill="#a34124" stroke="#3c2218" stroke-width=".55"/>
    <text x="40" y="463">Festungen · Forts,</text>
    <circle cx="132" cy="460" r="1.3" fill="#d94f26" stroke="#3c2618" stroke-width=".42"/>
    <text x="139" y="463">Leuchttürme</text>

    <line x1="24" y1="477" x2="48" y2="477" stroke="#6c523b" stroke-width="1.1"/>
    <line x1="24" y1="477" x2="48" y2="477" stroke="#f4e8d2" stroke-width=".32"/>
    <text x="54" y="480">Poststraßen &amp; Chausseen</text>

    ${end >= 1845 ? `
    <line x1="24" y1="493" x2="48" y2="493" stroke="#8c3323" stroke-width="1.9"/>
    <line x1="24" y1="493" x2="48" y2="493" stroke="#f7e3c3" stroke-width=".6"/>
    <text x="54" y="496">Eisenbahnen (Stand ${end})</text>
    <line x1="24" y1="508" x2="48" y2="508" stroke="#b32c16" stroke-width="1.9"/>
    <line x1="24" y1="508" x2="48" y2="508" stroke="#f7e3c3" stroke-width=".6"/>
    <text x="54" y="511">Neu eröffnet ${start}–${end}</text>
    ` : `
    <line x1="24" y1="493" x2="48" y2="493" stroke="#815433" stroke-width="1.5" stroke-dasharray="4 2"/>
    <text x="54" y="496">Haupt-Postkurs (vor Eisenbahnzeit)</text>
    `}

    ${end >= 1869 ? `
    <line x1="24" y1="525" x2="48" y2="525" stroke="#3f5d66" stroke-width=".75" stroke-dasharray="2.4 1.6"/>
    <text x="54" y="528">unterseeische Telegraphen-Kabel</text>
    ` : ''}

    <line x1="24" y1="541" x2="48" y2="541" stroke="#35595e" stroke-width=".75" stroke-dasharray="2.4 1.1"/>
    <text x="54" y="544">Schiffahrtskanäle · Sümpfe</text>
  </g>

  ${ornateDivider(24, 266, 557)}

  <g fill="#2b2118" font-size="7.5">
    <text x="24" y="573" font-weight="bold">Schreibart, Aussprache &amp; Abkürzungen:</text>
    <text x="24" y="586" font-style="italic">Historische Rekonstruktion nach Karten</text>
    <text x="24" y="596.5" font-style="italic">des Zeitraums ${period} auf der Grundlage</text>
    <text x="24" y="607" font-style="italic">von E. Debes' Neuer Handatlas, Nr. 33.</text>
    <text x="24" y="622" font-style="italic">In Polen und den Ostseeprovinzen sind</text>
    <text x="24" y="632.5" font-style="italic">zeitgenössische Namenformen der Quellen</text>
    <text x="24" y="643" font-style="italic">eingetragen; s ist am Anfang des Wortes</text>
    <text x="24" y="653.5" font-style="italic">fast immer scharf auszusprechen; sh = weiches</text>
    <text x="24" y="664" font-style="italic">sch; sch = scharfes sch.</text>
    <text x="24" y="680" font-style="italic">Abgekürzte Adjectiva: B. = Bolschoi (Gross);</text>
    <text x="24" y="690.5" font-style="italic">W. = Welikii (Gross); M. = Malyi (Klein);</text>
    <text x="24" y="701" font-style="italic">N. = Nowyi (Neu); St. = Staryi (Alt);</text>
    <text x="24" y="711.5" font-style="italic">Sw. = Swjatyi (Heilig); Gr. = Gross;</text>
    <text x="24" y="722" font-style="italic">Kl. = Klein; p. = polnisch; r. = russisch.</text>
  </g>

  ${ornateDivider(24, 266, 738)}
  <text x="146" y="756" text-anchor="middle" font-size="8.2" font-weight="bold" fill="#231b14">Höhen- &amp; Tiefenangaben in Metern.</text>
  <text x="146" y="776" text-anchor="middle" font-size="7.3" font-style="italic" fill="#5b4834">Geographische Grundlage: 1:2.750.000</text>
  <text x="146" y="788" text-anchor="middle" font-size="7.3" font-style="italic" fill="#5b4834">Kartenprojektion nach Debes (1898)</text>
  ${periodCrest(146, 822, period)}
</g>`;

  // Helper for alternating black/white engraved scale bar
  const scaleBar = (x, y, totalW, segs, labels, unit) => {
    const sw = totalW / segs;
    let s = `<rect x="${x}" y="${y}" width="${totalW}" height="3.8" fill="#f7f0df" stroke="#231b14" stroke-width=".6"/>`;
    for (let i = 0; i < segs; i++) {
      if (i % 2 === 0) s += `<rect x="${(x + i * sw).toFixed(1)}" y="${y}" width="${sw.toFixed(1)}" height="1.9" fill="#231b14"/>`;
      else s += `<rect x="${(x + i * sw).toFixed(1)}" y="${y + 1.9}" width="${sw.toFixed(1)}" height="1.9" fill="#231b14"/>`;
    }
    for (const [frac, txt] of labels) {
      const tx = (x + frac * totalW).toFixed(1);
      s += `<line x1="${tx}" y1="${y - 1.8}" x2="${tx}" y2="${y}" stroke="#231b14" stroke-width=".5"/>`;
      s += `<text x="${tx}" y="${y - 3.2}" text-anchor="middle" font-size="6.4" fill="#231b14">${txt}</text>`;
    }
    s += `<text x="${(x + totalW + 6).toFixed(1)}" y="${y + 3.4}" font-size="7.4" fill="#231b14">${unit}</text>`;
    return s;
  };

  // Bottom-left Maßstab 1:2,750,000 cartouche — ornate neo-classical engraved vignette!
  const scaleBox = `
<g class="scale-box">
  <rect x="17" y="1787" width="454" height="130" fill="#3c2e1f" fill-opacity=".18"/>
  <rect x="14" y="1784" width="454" height="130" fill="#f3ebd8" fill-opacity=".96" stroke="#4d3f2e" stroke-width=".95"/>
  <rect x="17" y="1787" width="448" height="124" fill="none" stroke="#85745b" stroke-width=".48"/>
  ${cornerScroll(17, 1787, 1, 1, 0.85)}
  ${cornerScroll(465, 1787, -1, 1, 0.85)}
  ${cornerScroll(17, 1911, 1, -1, 0.85)}
  ${cornerScroll(465, 1911, -1, -1, 0.85)}
  <text x="241" y="1807" text-anchor="middle" font-size="12.2" font-weight="bold" letter-spacing=".7" fill="#231b14">Maßstab 1:2.750.000,</text>
  <text x="241" y="1820" text-anchor="middle" font-size="8.0" fill="#32271e">oder 10 Kilometer in der Natur = 3,64 Mm auf der Karte.</text>
  ${scaleBar(32, 1838, 250, 10, [[0,'0'],[0.1,'20'],[0.2,'40'],[0.3,'60'],[0.4,'80'],[0.5,'100'],[0.6,'120'],[0.7,'140'],[0.8,'160'],[0.9,'180'],[1,'200']], 'Kilometer')}
  ${scaleBar(32, 1864, 205, 11, [[0,'0'],[0.182,'4'],[0.364,'8'],[0.545,'12'],[0.727,'16'],[0.909,'20'],[1,'22']], 'Deutsche geogr. M. (15 = 1°)')}
  ${scaleBar(32, 1890, 200, 10, [[0,'0'],[0.2,'30'],[0.4,'60'],[0.6,'90'],[0.8,'120'],[1,'150']], 'Russ. Werst (104,34 = 1°)')}
</g>`;

  return legend + scaleBox;
}

// Governorate capitals that should be underlined (per Debes ZEICHENERKLÄRUNG!)
const GOVERNORATE_CAPITALS = new Set([
  'Riga', 'Rihga', 'Ryga', 'Рига',
  'Mitau', 'Mittau', 'Jelgawa', 'Jelgava', 'Митава',
  'Reval', 'Revel',
  'St. Petersburg', 'Pskow', 'Pskov', 'Nowgorod', 'Novgorod',
  'Witebsk', 'Vitebsk', 'Vitepsk', 'Smolensk', 'Mohilew',
  'Minsk', 'Grodno', 'Wilna', 'Vilna', 'Kowno',
  'Warschau', 'Varsovie', 'Warsaw', 'Kalisch', 'Petrokow',
  'Kielce', 'Radom', 'Lublin', 'Siedlce', 'Lomsha', 'Plozk', 'Plock', 'Suwalki',
  'Tschernigow', 'Tchernigov', 'Kiew', 'Kiev', 'Shitomir', 'Jitomir', 'Kamenez-Podolsk',
  'Lemberg', 'Königsberg', 'Danzig', 'Helsingfors', 'Stockholm'
]);

module.exports = {
  gazetteer,
  politicalBorders,
  roadNetwork,
  extendedRailways,
  telegraphCables,
  fortressesAndLighthouses,
  cartouches,
  GOVERNORATE_CAPITALS,
};
