'use strict';
// Museum-grade 19th-century Leipzig copperplate cartographic decorations for
// West-Russland (1800-1904):
//   - Ornate 16-point engraved Compass Rose (Windrose) + faint Baltic rhumb lines
//   - Period-evolving engraved Baltic maritime ships (1800-1844 sailing brig,
//     1845-1874 paddle steamer, 1875-1904 Baltic steamship) + historic sea lanes
//   - Delicate antique engraved forest clusters (Bjelowesher Heide, Kurland,
//     Masuria, Vidzeme, Augustow, Berezina, Polesia)
//   - Authentic engraved elevation peak triangles with meter heights
//   - Subtle neo-classical corner filigree ornaments on cartouches & inner frame

const { project } = require('./projection.cjs');
const pt = (lon, lat) => project(lon, lat).map(v => Math.round(v * 10) / 10);
const pathLL = pts => 'M' + pts.map(([lon, lat]) => pt(lon, lat).join(' ')).join('L');

// ---------------------------------------------------------------------------
// 1. Ornate 16-Point Engraved Copperplate Compass Rose (Windrose) + Rhumb Lines
// ---------------------------------------------------------------------------
function compassRose(cx = 342, cy = 252, r = 34) {
  let out = `<g class="compass-rose" transform="translate(${cx} ${cy})">`;

  // Ultra-faint radiating navigational rhumb lines across the open Baltic Sea
  out += '<g stroke="#4b6e80" stroke-width=".32" opacity=".24" stroke-dasharray="3 2">';
  for (let i = 0; i < 16; i++) {
    const ang = (i * Math.PI) / 8;
    const len = i % 4 === 0 ? 155 : (i % 2 === 0 ? 105 : 68);
    out += `<line x1="0" y1="0" x2="${(Math.cos(ang) * len).toFixed(1)}" y2="${(Math.sin(ang) * len).toFixed(1)}"/>`;
  }
  out += '</g>';

  // Outer engraved double degree ring & 32 fine tick marks
  out += `<circle r="${(r * 0.86).toFixed(1)}" fill="#edf2f3" fill-opacity=".46" stroke="#364c59" stroke-width=".78"/>`;
  out += `<circle r="${(r * 0.78).toFixed(1)}" fill="none" stroke="#4d6878" stroke-width=".42"/>`;
  out += `<circle r="${(r * 0.36).toFixed(1)}" fill="#f7eed9" fill-opacity=".82" stroke="#364c59" stroke-width=".55"/>`;

  out += '<g stroke="#3b4d47" stroke-width=".45">';
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    const r0 = r * (i % 4 === 0 ? 0.72 : 0.78);
    const r1 = r * 0.86;
    out += `<line x1="${(Math.cos(a) * r0).toFixed(1)}" y1="${(Math.sin(a) * r0).toFixed(1)}" x2="${(Math.cos(a) * r1).toFixed(1)}" y2="${(Math.sin(a) * r1).toFixed(1)}"/>`;
  }
  out += '</g>';

  // Helper to build a faceted two-tone 3D engraved star ray (dark sepia half + warm gold-cream half)
  const ray = (angleDeg, length, halfW, darkCol, lightCol) => {
    return `<g transform="rotate(${angleDeg})">` +
      `<polygon points="0,${-length} 0,0 ${halfW.toFixed(1)},${(-halfW * 1.1).toFixed(1)}" fill="${darkCol}" stroke="#2b2118" stroke-width=".35"/>` +
      `<polygon points="0,${-length} 0,0 ${(-halfW).toFixed(1)},${(-halfW * 1.1).toFixed(1)}" fill="${lightCol}" stroke="#2b2118" stroke-width=".35"/>` +
      `</g>`;
  };

  // 8 minor tertiary rays (22.5° steps)
  for (let i = 0; i < 8; i++) {
    out += ray(22.5 + i * 45, r * 0.56, r * 0.08, '#6e5c45', '#efe3cb');
  }
  // 4 intercardinal rays (NE, SE, SW, NW)
  for (let i = 0; i < 4; i++) {
    out += ray(45 + i * 90, r * 0.80, r * 0.14, '#5a432d', '#e8d2a6');
  }
  // 4 cardinal rays (N, E, S, W) — North ray accented in antique crimson-bronze!
  out += ray(90, r * 1.02, r * 0.18, '#382a1e', '#f5e8ce');
  out += ray(180, r * 1.02, r * 0.18, '#382a1e', '#f5e8ce');
  out += ray(270, r * 1.02, r * 0.18, '#382a1e', '#f5e8ce');
  out += ray(0, r * 1.18, r * 0.19, '#8c3320', '#e7c98e');

  // Fleur-de-lis finial at the tip of North pointer
  out += `<path d="M0,${(-r * 1.38).toFixed(1)} C2.5,${(-r * 1.24).toFixed(1)} 4.5,${(-r * 1.15).toFixed(1)} 3.2,${(-r * 1.08).toFixed(1)} C1.8,${(-r * 1.12).toFixed(1)} 1.2,${(-r * 1.02).toFixed(1)} 0,${(-r * 1.06).toFixed(1)} C-1.2,${(-r * 1.02).toFixed(1)} -1.8,${(-r * 1.12).toFixed(1)} -3.2,${(-r * 1.08).toFixed(1)} C-4.5,${(-r * 1.15).toFixed(1)} -2.5,${(-r * 1.24).toFixed(1)} 0,${(-r * 1.38).toFixed(1)}Z" fill="#8c3320" stroke="#2b2118" stroke-width=".4"/>`;

  // Center jewel rosette
  out += '<circle r="3.6" fill="#d7b676" stroke="#2b2118" stroke-width=".55"/><circle r="1.4" fill="#382a1e"/>';

  // German cardinal letters: N, O (Ost), S, W
  out += `<g font-size="8.2" font-weight="bold" fill="#2d2219" text-anchor="middle">`;
  out += `<text x="0" y="${(-r * 1.44).toFixed(1)}">N</text>`;
  out += `<text x="${(r * 1.24).toFixed(1)}" y="3.0">O</text>`;
  out += `<text x="0" y="${(r * 1.32).toFixed(1)}">S</text>`;
  out += `<text x="${(-r * 1.26).toFixed(1)}" y="3.0">W</text>`;
  out += '</g></g>';
  return out;
}

// ---------------------------------------------------------------------------
// 2. Baltic Maritime Sea Lanes (Dampferlinien / Seewege) & Period-Evolving Ships
// ---------------------------------------------------------------------------
function maritimeRoutesAndShips(end) {
  let out = '<g class="maritime">';

  // Delicate curved dotted maritime lanes across Ostsee, Rigaer Bucht & Gulf of Finland
  const lanes = [
    // Riga -> Kolka -> Stockholm
    {
      pts: [[24.02, 57.05], [23.65, 57.45], [22.92, 57.82], [21.65, 57.95], [20.15, 58.38], [19.10, 58.95], [18.30, 59.25]],
      label: end >= 1845 ? 'Dampfer Riga–Stockholm' : 'Seeweg Riga–Stockholm',
      lidx: 3, angle: -24,
    },
    // Libau -> Bornholm / Lübeck / Kopenhagen
    {
      pts: [[20.95, 56.52], [20.10, 56.18], [19.15, 55.72], [18.25, 55.28]],
      label: end >= 1845 ? 'Libau–Lübeck / Kopenhagen' : 'Libau–Lübeck',
      lidx: 1, angle: 34,
    },
    // Reval -> Helsingfors
    {
      pts: [[24.75, 59.46], [24.85, 59.82], [24.94, 60.14]],
      label: 'Reval–Helsingf.',
      lidx: 1, angle: -78,
    },
    // St. Petersburg -> Reval -> Stockholm / West
    {
      pts: [[29.65, 59.98], [27.85, 59.96], [26.05, 59.84], [24.35, 59.65], [22.25, 59.40]],
      label: end >= 1845 ? 'St. Petersburg–Lübeck' : 'Kronstadt–Ostsee',
      lidx: 1, angle: 6,
    },
    // Danzig -> Pillau -> Memel
    {
      pts: [[18.70, 54.42], [19.45, 54.68], [20.42, 55.12], [21.02, 55.66]],
      label: '',
      lidx: 1, angle: 0,
    },
  ];

  for (const lane of lanes) {
    out += `<path d="${pathLL(lane.pts)}" stroke="#3d6175" stroke-width=".52" stroke-dasharray="1.4 2.2" fill="none" opacity=".68"/>`;
    if (lane.label) {
      const [lx, ly] = pt(lane.pts[lane.lidx][0], lane.pts[lane.lidx][1]);
      out += `<text x="${lx}" y="${ly - 3.5}" transform="rotate(${lane.angle} ${lx} ${ly - 3.5})" font-size="5.3" font-style="italic" fill="#325366" opacity=".84" text-anchor="middle">${lane.label}</text>`;
    }
  }

  // Engraved miniature ship silhouettes — evolve historically across 1800 -> 1904!
  const sailingBrig = (x, y, s = 1.0) => `
    <g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#3c4f49" stroke-width=".65" opacity=".76">
      <path d="M-11 2 Q-6 5.5 11 4.5 L14 1.2 L-13 1.2 Z" fill="#504234" fill-opacity=".68"/>
      <path d="M12 1.5 L18 -1.5" stroke-width=".55"/>
      <line x1="-5" y1="1.2" x2="-5" y2="-11"/>
      <line x1="1.5" y1="1.2" x2="1.5" y2="-13.5"/>
      <line x1="7.5" y1="1.2" x2="7.5" y2="-9.5"/>
      <path d="M-5 -10 Q-1.5 -8.5 -2 -3.5 L-5 -3.5 Z" fill="#f6ebd6" fill-opacity=".86"/>
      <path d="M1.5 -12.5 Q6 -10 5.5 -2.5 L1.5 -2.5 Z" fill="#f6ebd6" fill-opacity=".86"/>
      <path d="M7.5 -8.8 Q11 -7 10.5 -2.5 L7.5 -2.5 Z" fill="#f6ebd6" fill-opacity=".86"/>
      <path d="M-14 5.5 Q-7 7 0 5.5 Q7 7 15 5.5" stroke="#4c6f68" stroke-width=".48"/>
    </g>`;

  const paddleSteamer = (x, y, s = 1.0) => `
    <g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#3a4c47" stroke-width=".65" opacity=".76">
      <path d="M-13 1.5 L14 1.5 L12 4.8 L-11 4.8 Z" fill="#493c31" fill-opacity=".75"/>
      <circle cx="0" cy="3.1" r="2.8" fill="#dfd0b2" stroke="#3a4c47" stroke-width=".55"/>
      <rect x="-1.6" y="-7.5" width="2.5" height="9" fill="#524034"/>
      <line x1="-7" y1="1.5" x2="-7" y2="-9.5"/>
      <line x1="7" y1="1.5" x2="7" y2="-8.5"/>
      <path d="M-7 -8.5 Q-3.5 -6.5 -4 -2 L-7 -2 Z" fill="#f6ebd6" fill-opacity=".82"/>
      <path d="M-0.4 -8 C-4 -10.5 -8 -10 -12 -11.5 C-15 -12.5 -18 -11 -21 -12" stroke="#5d6e68" stroke-width=".85" stroke-dasharray="1.8 1.2" opacity=".55"/>
      <path d="M-15 5.8 Q-7 7.2 0 5.8 Q7 7.2 15 5.8" stroke="#4c6f68" stroke-width=".48"/>
    </g>`;

  const steamShip = (x, y, s = 1.0) => `
    <g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#354641" stroke-width=".65" opacity=".78">
      <path d="M-15 1.2 L16 1.2 L13.5 4.8 L-13 4.8 Z" fill="#3f332a" fill-opacity=".80"/>
      <rect x="-8" y="-1.2" width="16" height="2.4" fill="#f2e6cf"/>
      <rect x="-3.2" y="-7.2" width="2.4" height="6" fill="#7a3524"/>
      <rect x="1.8" y="-7.2" width="2.4" height="6" fill="#7a3524"/>
      <line x1="-10.5" y1="1.2" x2="-10.5" y2="-8.5"/>
      <line x1="10.5" y1="1.2" x2="10.5" y2="-8.0"/>
      <path d="M-2 -7.6 C-6 -10.2 -11 -9.5 -16 -11 C-20 -12 -24 -10.5 -27 -11.5" stroke="#566660" stroke-width=".9" stroke-dasharray="2.0 1.2" opacity=".52"/>
      <path d="M-17 5.8 Q-8 7.1 0 5.8 Q8 7.1 17 5.8" stroke="#4c6f68" stroke-width=".48"/>
    </g>`;

  const schooner = (x, y, s = 0.78) => `
    <g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#3c4f49" stroke-width=".62" opacity=".72">
      <path d="M-8 1.5 Q0 4.2 9 3.2 L11 1.0 L-9.5 1.0 Z" fill="#524234" fill-opacity=".66"/>
      <line x1="-2" y1="1.0" x2="-2" y2="-9.5"/>
      <line x1="4" y1="1.0" x2="4" y2="-8.0"/>
      <path d="M-2 -9 Q2 -6.5 1.5 -1.5 L-2 -1.5 Z" fill="#f6ebd6" fill-opacity=".86"/>
      <path d="M4 -7.5 Q7.5 -5.5 7 -1.5 L4 -1.5 Z" fill="#f6ebd6" fill-opacity=".86"/>
      <path d="M-10 4.5 Q0 5.8 11 4.5" stroke="#4c6f68" stroke-width=".45"/>
    </g>`;

  // Main Ostsee vessel (west of Libau/Windau in open sea)
  const [sx1, sy1] = pt(20.15, 56.68);
  if (end <= 1844) out += sailingBrig(sx1, sy1, 1.05);
  else if (end <= 1874) out += paddleSteamer(sx1, sy1, 1.02);
  else out += steamShip(sx1, sy1, 1.02);

  // Gulf of Riga vessel (approaching Rīga)
  const [sx2, sy2] = pt(23.52, 57.32);
  out += schooner(sx2, sy2, 0.74);

  // Gulf of Finland vessel (between Reval & St. Petersburg)
  const [sx3, sy3] = pt(26.65, 59.86);
  if (end <= 1844) out += schooner(sx3, sy3, 0.80);
  else out += paddleSteamer(sx3, sy3, 0.72);

  out += '</g>';
  return out;
}

// ---------------------------------------------------------------------------
// 3. Engraved Antique Forest Clusters (Wälder) & Elevation Peaks (Höhenpunkte)
// ---------------------------------------------------------------------------
function forestsAndPeaks() {
  let out = '<g class="ornaments-land">';

  // Miniature hand-engraved spruce/oak tree cluster SVG helper (warm antique olive-umber!)
  const treeTuft = (x, y, s = 1.0) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -4.8 L2 -1.2 L-2 -1.2 Z M0 -2.6 L2.4 1.2 L-2.4 1.2 Z M0 1.2 V2.5" fill="#707348" fill-opacity=".42" stroke="#4f4f31" stroke-width=".34"/>`;

  // Famous historic 19th-century woodlands of West-Russland
  const woods = [
    // Bjelowesher Heide (Białowieża Primeval Forest — iconic!)
    { lon: 23.85, lat: 52.72, name: 'Bjelowesher Heide', pts: [[-10,-3],[-4,-5],[3,-4],[9,-2],[-7,2],[0,1],[6,3],[-2,5]] },
    // Johannisburger Heide (Masurian Forests, East Prussia)
    { lon: 21.52, lat: 53.62, name: 'Johannisburger Heide', pts: [[-9,-2],[-2,-4],[5,-2],[-5,2],[2,3],[9,1]] },
    // Augustow & Grodno Heath
    { lon: 23.38, lat: 53.88, name: '', pts: [[-6,-2],[0,-4],[6,-1],[-3,2],[4,3]] },
    // Naliboki / Berezina Great Forests (Belarus)
    { lon: 26.42, lat: 53.95, name: '', pts: [[-8,-3],[-1,-5],[6,-2],[-5,2],[2,3],[9,1]] },
    { lon: 28.45, lat: 54.68, name: '', pts: [[-9,-2],[-2,-4],[5,-3],[10,0],[-6,3],[1,2],[7,4]] },
    // Kurland Northern Pine Woods (Dundaga / Slītere / Usma)
    { lon: 22.22, lat: 57.54, name: '', pts: [[-6,-2],[0,-3],[6,-1],[-3,2],[4,2]] },
    { lon: 22.35, lat: 57.16, name: '', pts: [[-5,-1],[1,-3],[6,0],[-1,2]] },
    // Vidzeme / Gauja / Lubān Woods
    { lon: 25.68, lat: 57.54, name: '', pts: [[-6,-2],[1,-3],[7,-1],[-2,2],[4,3]] },
    { lon: 26.42, lat: 56.82, name: '', pts: [[-6,-1],[0,-3],[6,0],[-2,2]] },
    // Tuchler Heide (West Prussia)
    { lon: 18.02, lat: 53.65, name: 'Tuchler Heide', pts: [[-8,-2],[-1,-4],[6,-2],[-4,2],[3,3]] },
    // Volhynian / Polesian Timberlands
    { lon: 25.88, lat: 51.35, name: '', pts: [[-8,-2],[-1,-4],[6,-2],[-5,2],[2,3],[8,1]] },
    { lon: 28.18, lat: 51.48, name: '', pts: [[-9,-2],[-2,-4],[5,-2],[-4,2],[3,3]] },
    // Pskow / Nowgorod Northern Taiga
    { lon: 29.85, lat: 58.38, name: '', pts: [[-8,-2],[-1,-4],[6,-2],[-4,2],[3,3]] },
    { lon: 31.85, lat: 59.32, name: '', pts: [[-9,-2],[-2,-4],[5,-2],[-4,2],[3,3]] },
    { lon: 27.62, lat: 59.15, name: '', pts: [[-6,-2],[0,-3],[6,-1],[-2,2]] },
  ];

  for (const w of woods) {
    const [bx, by] = pt(w.lon, w.lat);
    for (const [dx, dy] of w.pts) {
      out += treeTuft((bx + dx).toFixed(1), (by + dy).toFixed(1), 0.82);
    }
    if (w.name) {
      out += `<text x="${bx}" y="${(by + 11).toFixed(1)}" font-size="5.3" font-style="italic" fill="#465738" opacity=".82" text-anchor="middle">${w.name}</text>`;
    }
  }

  // Authentic 19th-century elevation peak triangles (▲) with heights in meters
  const peaks = [
    [25.96, 56.87, 'Gaising 313'],
    [27.06, 57.71, 'Munamägi 318'],
    [27.07, 53.85, '345'],
    [20.90, 50.89, 'Lysa Gora 611'],
    [19.53, 49.57, 'Babia Gora 1725'],
    [20.13, 49.16, 'Gerlsdorfer Sp. 2663'],
    [24.50, 48.16, 'Howerla 2058'],
    [22.35, 54.18, 'Seesker B. 309'],
  ];
  out += '<g fill="#3c2b1e" font-size="5.2" font-style="italic">';
  for (const [lon, lat, label] of peaks) {
    const [x, y] = pt(lon, lat);
    if (x < 30 || x > 1440 || y < 20 || y > 1905) continue;
    // Skip if inside bottom-left Maßstab box
    if (x < 474 && y > 1778) continue;
    out += `<polygon points="${x},${y - 2.6} ${x + 2.3},${y + 1.5} ${x - 2.3},${y + 1.5}" fill="#4d3623"/>`;
    out += `<text x="${(x + 3.6).toFixed(1)}" y="${(y + 1.5).toFixed(1)}">${label}</text>`;
  }
  out += '</g></g>';
  return out;
}

// ---------------------------------------------------------------------------
// 4. Ornate Neo-Classical Corner Filigree & Cartouche Flourishes
// ---------------------------------------------------------------------------
function cornerScroll(x, y, sx, sy, scale = 1.0, stroke = '#534330') {
  return `<g transform="translate(${x} ${y}) scale(${sx * scale} ${sy * scale})" fill="none" stroke="${stroke}" stroke-width=".75">` +
    `<path d="M0,14 C0,5 5,0 14,0"/>` +
    `<path d="M2.5,11 C2.5,5.5 5.5,2.5 11,2.5"/>` +
    `<path d="M1.5,1.5 L6.5,6.5"/>` +
    `<circle cx="4.2" cy="4.2" r="1.35" fill="#b49560" stroke="${stroke}" stroke-width=".45"/>` +
    `<path d="M14,0 C17,0 19,2 17,3.6 C15.5,4.8 13.5,3.5 14.5,2.2" stroke-width=".55"/>` +
    `<path d="M0,14 C0,17 2,19 3.6,17 C4.8,15.5 3.5,13.5 2.2,14.5" stroke-width=".55"/>` +
    `</g>`;
}

function ornateDivider(x1, x2, y) {
  const xm = ((x1 + x2) / 2).toFixed(1);
  return `<g stroke="#78664e" fill="#b49560">` +
    `<line x1="${x1}" y1="${y}" x2="${(Number(xm) - 10).toFixed(1)}" y2="${y}" stroke-width=".45"/>` +
    `<line x1="${(Number(xm) + 10).toFixed(1)}" y1="${y}" x2="${x2}" y2="${y}" stroke-width=".45"/>` +
    `<polygon points="${xm},${y - 2.3} ${(Number(xm) + 4.5).toFixed(1)},${y} ${xm},${y + 2.3} ${(Number(xm) - 4.5).toFixed(1)},${y}" stroke-width=".45"/>` +
    `<circle cx="${(Number(xm) - 7.5).toFixed(1)}" cy="${y}" r=".9" stroke="none"/>` +
    `<circle cx="${(Number(xm) + 7.5).toFixed(1)}" cy="${y}" r=".9" stroke="none"/>` +
    `</g>`;
}

// Delicate inner-window filigree frame corners (tucked cleanly inside the real 1898 physical border!)
function innerFrameFiligree() {
  const x0 = 13.5, y0 = 10.5, x1 = 1456.5, y1 = 1919.0;
  return `<g class="inner-filigree" opacity=".78">` +
    `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" stroke="#4c3d2c" stroke-width=".75"/>` +
    `<rect x="${x0 + 2.4}" y="${y0 + 2.4}" width="${x1 - x0 - 4.8}" height="${y1 - y0 - 4.8}" fill="none" stroke="#7c694e" stroke-width=".35"/>` +
    cornerScroll(x0 + 2.4, y0 + 2.4, 1, 1, 1.15, '#4c3d2c') +
    cornerScroll(x1 - 2.4, y0 + 2.4, -1, 1, 1.15, '#4c3d2c') +
    cornerScroll(x0 + 2.4, y1 - 2.4, 1, -1, 1.15, '#4c3d2c') +
    cornerScroll(x1 - 2.4, y1 - 2.4, -1, -1, 1.15, '#4c3d2c') +
    `</g>`;
}

// Engraved laurel/ribbon period crest for the bottom of ZEICHENERKLÄRUNG
function periodCrest(cx, cy, period) {
  return `<g transform="translate(${cx} ${cy})" text-anchor="middle">` +
    `<path d="M-64,-7 L-56,0 L-64,7 L-50,7 L-44,10 L44,10 L50,7 L64,7 L56,0 L64,-7 L44,-7 L38,-10 L-38,-10 L-44,-7 Z" fill="#e7d9bc" stroke="#6d5a42" stroke-width=".6"/>` +
    `<path d="M-40,-7.5 H40 M-40,7.5 H40" stroke="#9e8765" stroke-width=".35"/>` +
    `<circle cx="-46" cy="0" r="1.4" fill="#9c7c48"/>` +
    `<circle cx="46" cy="0" r="1.4" fill="#9c7c48"/>` +
    `<text x="0" y="2.6" font-size="7.2" font-weight="bold" letter-spacing="1.4" fill="#3a2c1e">WEST-RUSSLAND · ${period}</text>` +
    `</g>`;
}

module.exports = {
  compassRose,
  maritimeRoutesAndShips,
  forestsAndPeaks,
  cornerScroll,
  ornateDivider,
  innerFrameFiligree,
  periodCrest,
};
