'use strict';
// Run with node build/maps.cjs. All SVGs are self-contained, including relief.
const fs = require('node:fs');
const path = require('node:path');
const { towns, groups } = require('./periods.cjs');
const { reference, rail, readings } = require('./locations.cjs');
const {
  gazetteer,
  politicalBorders,
  roadNetwork,
  extendedRailways,
  telegraphCables,
  fortressesAndLighthouses,
  cartouches,
  GOVERNORATE_CAPITALS,
} = require('./debes_layers.cjs');
const {
  compassRose,
  maritimeRoutesAndShips,
  forestsAndPeaks,
  innerFrameFiligree,
} = require('./debes_decorations.cjs');

const root = path.resolve(__dirname, '../..');
const base = fs.readFileSync(__dirname + '/physical.svg.inc', 'utf8').replaceAll('href=', 'xlink:href=');
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function textWidth(text, size) {
  return Array.from(text).reduce(
    (sum, c) => sum + (/[iljtI .]/.test(c) ? 0.32 : /[MWm]/.test(c) ? 0.92 : /[A-ZА-Я]/.test(c) ? 0.74 : 0.53),
    0
  ) * size;
}

function labels(primaryPlaces) {
  // Reserve the two Debes cartouche boxes (ZEICHENERKLÄRUNG & Maßstab) + primary town symbols first.
  const occupied = [
    [10, 130, 284, 860],   // Top-left legend box
    [10, 1778, 474, 1920], // Bottom-left scale box
    ...primaryPlaces.map(([x, y]) => [x - 2.2, y - 2.2, x + 2.2, y + 2.2]),
  ];

  // Spatial deduplication set for secondary gazetteer towns
  const primaryCoords = primaryPlaces.map(([x, y]) => [x, y]);
  const primaryNames = new Set(primaryPlaces.map(p => String(p[3]).toLowerCase()));

  const result = [];

  function placeTown(x, y, tier, name, side, isPrimary) {
    const radius = [0, 3.6, 2.8, 2.0, 1.4, 0.95][tier] || 0.95;
    const size = [0, 14.0, 11.2, 9.2, 7.8, 6.4][tier] || 6.4;
    const text = tier === 1 ? name.toUpperCase() : name;
    const w = textWidth(text, size);
    const gap = radius + 1.8;
    const positions = [
      [gap, 0],
      [-gap - w, 0],
      [-w / 2, -gap - size * 0.52],
      [-w / 2, gap + size * 0.52],
      [gap, -size * 0.72],
      [gap, size * 0.72],
      [-gap - w, -size * 0.72],
      [-gap - w, size * 0.72],
    ];
    if (side === 'W') positions.unshift(positions.splice(1, 1)[0]);

    const options = positions.map(([dx, dy]) => {
      const a = x + dx, b = y + dy - size * 0.52, c = x + dx + w, d = y + dy + size * 0.52;
      let penalty = 0;
      for (const [p, q, r, s] of occupied) {
        if (c > p && a < r && d > q && b < s) {
          penalty += (Math.min(c, r) - Math.max(a, p)) * (Math.min(d, s) - Math.max(b, q));
        }
      }
      if (a < 14 || c > 1452 || b < 13 || d > 1916) penalty += 1e6;
      return { box: [a, b, c, d], penalty };
    });
    options.sort((a, b) => a.penalty - b.penalty);
    const best = options[0];

    // Skip crowded secondary/village labels so the engraving stays razor-sharp (never drop primary places!)
    if (!isPrimary && best.penalty > (tier <= 4 ? 14 : 2)) {
      return;
    }

    const { box } = best;
    occupied.push(box);
    const tx = side === 'W' && box[2] < x ? box[2] : box[0];
    const anchor = tx === box[2] ? 'end' : 'start';
    const ty = box[1] + size * 0.86;

    // Authentic Debes 6-tier population symbology (crisp carmine-red & charcoal ink!)
    let sym = '';
    if (tier === 1) {
      sym = `<circle cx="${x}" cy="${y}" r="${radius}" fill="#bd3822" stroke="#1e1510" stroke-width="1.15"/><circle cx="${x}" cy="${y}" r="5.1" fill="none" stroke="#1e1510" stroke-width=".62"/>`;
    } else if (tier === 2) {
      sym = `<circle cx="${x}" cy="${y}" r="${radius}" fill="#bd3822" stroke="#1e1510" stroke-width="1.05"/><circle cx="${x}" cy="${y}" r="3.9" fill="none" stroke="#1e1510" stroke-width=".48"/>`;
    } else if (tier === 3) {
      sym = `<circle cx="${x}" cy="${y}" r="${radius}" fill="#fbf2de" stroke="#1e1510" stroke-width=".95"/><circle cx="${x}" cy="${y}" r=".78" fill="#1e1510"/>`;
    } else if (tier === 4) {
      sym = `<circle cx="${x}" cy="${y}" r="${radius}" fill="#fbf2de" stroke="#2d2219" stroke-width=".75"/>`;
    } else {
      sym = `<circle cx="${x}" cy="${y}" r="${radius}" fill="#2b2118"/>`;
    }

    // Underline governorate capitals per Debes ZEICHENERKLÄRUNG!
    let underline = '';
    if (isPrimary && GOVERNORATE_CAPITALS.has(name)) {
      const ux1 = anchor === 'end' ? tx - w : tx;
      const ux2 = anchor === 'end' ? tx : tx + w;
      underline = `<line x1="${ux1.toFixed(1)}" y1="${(ty + 1.4).toFixed(1)}" x2="${ux2.toFixed(1)}" y2="${(ty + 1.4).toFixed(1)}" stroke="#2d2017" stroke-width="${tier === 1 ? 0.95 : 0.7}"/>`;
    }

    const fontStyle = tier >= 4 ? 'italic' : 'normal';
    const fontWeight = tier < 3 ? 'bold' : 'normal';
    const fillAttr = tier === 5 ? ' fill="#3f3124"' : '';
    result.push(
      `<g>${sym}${underline}<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${anchor}" font-size="${size}" font-style="${fontStyle}" font-weight="${fontWeight}"${fillAttr}>${esc(text)}</text></g>`
    );
  }

  // 1. Place all primary reference & period-selected Latvian towns first (100% preserved)
  for (const [x, y, tier, name, side] of [...primaryPlaces].sort((a, b) => a[2] - b[2])) {
    placeTown(x, y, tier, name, side, true);
  }

  // 2. Place curated Debes secondary towns (tiers 3-5) across the whole sheet
  for (const [x, y, tier, name] of gazetteer.curated) {
    if (primaryNames.has(name.toLowerCase())) continue;
    let tooClose = false;
    for (const [px, py] of primaryCoords) {
      if ((x - px) ** 2 + (y - py) ** 2 < 110) { tooClose = true; break; }
    }
    if (tooClose) continue;
    placeTown(x, y, tier, name, undefined, false);
  }

  // 3. Place spaced countryside settlements (tier 5) to match 1898 Debes sheet density
  for (const [x, y, tier, name] of gazetteer.villages) {
    if (primaryNames.has(name.toLowerCase())) continue;
    let tooClose = false;
    for (const [px, py] of primaryCoords) {
      if ((x - px) ** 2 + (y - py) ** 2 < 520) { tooClose = true; break; }
    }
    if (tooClose) continue;
    placeTown(x, y, tier, name, undefined, false);
  }

  return '<g class="towns">' + result.join('\n') + '</g>';
}

function routes(end) {
  let out = '';
  if (end < 1862) {
    const mail = 'M878 372L816 465 768 500 727 558 655 600 618 645' +
      (end < 1833 ? 'L560 633 509 640 467 637 431 629 390 654 381 710 378 786' : 'L598 681 580 759 536 801 483 867');
    out += `<path d="${mail}" stroke="#815433" stroke-width="1.7" stroke-dasharray="4 2"/>`;
  }
  if (end >= 1835) out += '<path stroke="#825f3e" stroke-width="1.25" d="M1160 104L1142 298 1019 455 1011 508 980 566 970 620 940 666 868 769 833 799 763 963"/>';
  for (const [year, title, d, narrow] of rail.filter(r => r[0] <= end)) {
    const ink = year > end - 5 ? '#c62414' : '#9c2c20';
    out += `<g><title>${year} · ${title}</title><path d="${d}" stroke="${ink}" stroke-width="${narrow ? 1.55 : 2.2}"/><path d="${d}" stroke="#fbf0d9" stroke-width=".72" ${narrow ? 'stroke-dasharray="2 2"' : ''}/></g>`;
  }
  if (end >= 1810) out += `<path transform="translate(862 761)" d="M0 -5L2 -2 5 -2 4 1 5 4 1 3 -2 5 -3 2 -6 0 -3 -2 -3 -5Z" stroke="#43281c" stroke-width=".9" fill="${end < 1833 ? 'none' : '#a34c29'}"/>`;
  for (const [year, x, y, name] of [[1814, 446, 492, 'Oviši'], [1879, 417, 548, 'Užava'], [1884, 468, 488, 'Miķeļtornis'], [1884, 526, 458, 'Kolka']]) {
    if (year > end) continue;
    out += `<g transform="translate(${x} ${y})" stroke="#493724" stroke-width=".7"><title>${name} · ${year}</title>
      <path d="M-2 0L-1 -5H1L2 0ZM-1.6 -5V-7L0 -8 1.6 -7V-5Z" fill="#f3d994"/>
      <path d="M-3 -6H-7M3 -6H7M-2 -8L-5 -11M2 -8L5 -11" stroke="#9e421e"/></g>`;
  }
  return '<g fill="none" stroke-linejoin="round">' + out + '</g>';
}

function geography(gulf, courland, livonia) {
  const words = gulf.split(' ');
  let mid = Math.ceil(words.length / 2);
  if (gulf === 'Gulf of Livonia') mid = 2;
  const water = (x, y, n, angle, size, spacing) =>
    `<text x="${x}" y="${y}" transform="rotate(${angle} ${x} ${y})" font-size="${size}" letter-spacing="${spacing}">${esc(n)}</text>`;
  return `<g text-anchor="middle" fill="#2f5266" font-style="italic">
  ${water(342, 480, 'OSTSEE', -74, 22, 20)}
  ${water(837, 145, 'FINNISCHER MEERBUSEN', -6, 11, 3.2)}
  ${water(930, 302, 'Peipus', -14, 10, 1)}
  ${water(606, 487, words.slice(0, mid).join(' '), 1, 11, 1.65)}
  ${water(608, 506, words.slice(mid).join(' '), 1, 11, 1.65)}
  </g><g text-anchor="middle" font-size="12" opacity=".76" letter-spacing="4.5" font-weight="bold">
  ${courland ? water(528, 613, courland.toUpperCase(), 7, 11.5, 4.5) : ''}
  ${livonia ? water(792, 428, livonia.toUpperCase(), -8, 11.5, 4.5) : ''}
  </g>`;
}

function makeMap(row, i) {
  const [main, also, subtitle, gulf, courland, livonia, keys, variants] = row;
  const start = 1800 + i * 5, end = start + 4, folder = start + '-' + end, period = start + '–' + end;
  const places = reference.filter(p => p[3] !== 'Nowo-Alexandrowsk' || end >= 1836).map(([x, y, t, name, side]) => {
    const variant = readings[main]?.[name];
    if (name === 'Dorpat' && end >= 1893) name = 'Jurjew';
    return [x, y, t, variant || name, side];
  });
  const selected = keys.split(' ');
  for (const [year, key] of [[1866, 'iv'], [1871, 'vn'], [1873, 'rz'], [1897, 'it'], [1902, 'st']]) {
    if (end >= year) selected.push(key);
  }
  if (end >= 1845) places.push([299, 1369, 4, 'Grodzisk']);
  if (end >= 1862) places.push([1139, 297, 4, 'Luga'], [1151, 164, 4, 'Gatchina']);
  if (end >= 1873) places.push([601, 781, 4, 'Radvilišķi']);
  if (end >= 1833 && end < 1862) places.push([483, 867, 4, 'Tauraģe']);
  if (new Set(selected).size !== selected.length || Object.keys(variants).some(k => !selected.includes(k))) {
    throw Error('Inconsistent label selection in ' + folder);
  }
  for (const id of selected) {
    const [x, y, t, name, side] = towns[id];
    places.push([x, y, t, variants[id] || name, side]);
  }
  const years = [main, ...also];
  const routesLegend = [end < 1862 ? 'Pasta ceļa virziens' : '', end >= 1835 ? 'šoseja' : '', end >= 1845 ? 'dzelzceļa posmi' : ''].filter(Boolean).join(' · ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="5800" height="7662" viewBox="10 7 1450 1915.5">
<title>West-Russland · ${period} · rekonstrukcija</title>
<desc>${esc(subtitle)}. Avotu kartes — ${years.join(', ')}. Vietvārdu izlase. Satiksmes shēma perioda beigās (${routesLegend}). Ģeogrāfiskais pamats — Natural Earth, Mapzen Terrain Tiles, EU-DEM, USGS. Lapas paraugs — David Rumsey Map Collection, David Rumsey Map Center, Stanford University Libraries, 8002.062.</desc>
<style>
text{font-family:'P052','Palatino Linotype','Book Antiqua','Noto Serif Display',serif}
.towns text{font-family:'P052','Noto Serif Display',serif;paint-order:stroke;stroke:#f7efe0;stroke-width:1.45;stroke-linejoin:round}
.legend-box text,.scale-box text{font-family:'P052','Palatino Linotype',serif}
.compass-rose text,.region-titles text{font-family:'Noto Serif Display','P052',serif}
</style>
<g fill="#1c1510">
${base}
${politicalBorders(end)}
${forestsAndPeaks()}
${geography(gulf, courland, livonia)}
${maritimeRoutesAndShips(end)}
${compassRose()}
${roadNetwork()}
${telegraphCables(end)}
${extendedRailways(end)}
${routes(end)}
${fortressesAndLighthouses(end)}
${labels(places)}
</g>
${cartouches(start, end)}
${innerFrameFiligree()}
</svg>`;
  const dest = path.join(root, 'kartes', folder, 'karte.svg');
  if (!fs.existsSync(path.join(root, 'kartes', folder, 'saraksts.md'))) throw Error(folder);
  for (const year of years) {
    const source = year === 1898 ? path.join(root, 'galvenā karte', '1898.jp2') : path.join(path.dirname(dest), year + (year === 1889 ? '.png' : '.jpg'));
    if (!fs.existsSync(source)) throw Error(source);
  }
  fs.writeFileSync(dest, svg);
  return {
    folder,
    period,
    years,
    subtitle,
    openings: rail.filter(([year]) => year >= start && year <= end).map(([year, title]) => year + ' · ' + title),
  };
}

const manifest = groups.map(makeMap);
fs.writeFileSync(path.join(root, 'galvenā karte', 'groups.js'), '// Generated by build/maps.cjs\nconst groups = ' + JSON.stringify(manifest, null, 2) + ';\n');
console.log('Rebuilt all ' + manifest.length + ' Debes-grade historical SVG maps!');
