'use strict';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const byId = id => document.getElementById(id);
const width = 7412, height = 10660, tileSize = 1024;
// Inner map window of the 1898 Debes scan (SVG viewBox 10 7 1450 1915.5 at 800 + 4x, 1480 + 4y)
// clipped to the exact 4 inner border corners of the physical scan so all 4 edges sit flush.
const frameX = 840, frameY = 1508, frameW = 5800, frameH = 7662;
const innerQuad = [[842, 1518], [6638, 1510], [6621, 9160], [858, 9168]];
const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const views = {
  // Center and extent in pixels of the archival scan.
  sheet: [width / 2, height / 2, width, height],
  latvia: [3560, 3880, 3060, 1710],
  riga: [3435, 3880, 0, 0]
};
let cx, cy, scale, fit, ratio, frame;
let preset = 'latvia';
const period = byId('period');
for (const group of groups) period.add(new Option(group.period, group.folder));
period.add(new Option('1898 · Oriģināls', '1898'));
const originalGroup = groups.findIndex(group => group.years.includes(1898));
let current, previousGroup = originalGroup;
let sheet;

function choose(index) {
  const group = groups[index];
  current = group;
  if (group) previousGroup = index;
  period.value = group?.folder || '1898';
  byId('previous').disabled = index === 0;
  byId('next').disabled = index === groups.length - 1;
  byId('compare').textContent = group ? 'Oriģināls' : groups[previousGroup].period;
  byId('compare').title = group ? 'Salīdzināt ar 1898. gada skenējumu' : 'Atvērt rekonstrukciju';
  byId('credit').hidden = !!group;
  byId('summary').textContent = group ? 'Rekonstrukcija · ' + group.subtitle : '';
  byId('download').href = group ? '../kartes/' + group.folder + '/karte.svg' : '1898.jp2';
  const local = location.protocol === 'file:';
  const link = byId('download');
  if (local) {
    link.removeAttribute('download');
    link.target = '_blank';
    link.rel = 'noopener';
  } else link.download = group ? 'West-Russland-' + group.folder + '.svg' : '1898.jp2';
  link.textContent = group ? (local ? 'Atvērt SVG ↗' : 'Lejupielādēt SVG') : 'Oriģināls · JP2 · 12 MB';
  document.title = 'West-Russland · ' + (group?.period || '1898');
  canvas.setAttribute('aria-label', document.title + '. Velciet karti vai izmantojiet bulttaustiņus. Tuviniet ar peles ritenīti, diviem pirkstiem vai plusa un mīnusa taustiņiem.');
  if (group) {
    sheet = new Image();
    sheet.onload = sheet.onerror = schedule;
    sheet.src = byId('download').href;
  } else sheet = null;
  if (location.protocol !== 'file:') history.replaceState(null, '', '?period=' + period.value);
  schedule();
}
period.onchange = () => choose(period.selectedIndex);
byId('previous').onclick = () => choose(current ? previousGroup - 1 : originalGroup);
byId('next').onclick = () => choose(current ? previousGroup + 1 : originalGroup + 1);
byId('compare').onclick = () => choose(current ? -1 : previousGroup);
byId('info').onclick = () => {
  byId('sourceTitle').textContent = document.title;
  byId('changes').hidden = !current?.openings.length;
  byId('changes').querySelector('ul').replaceChildren(...(current?.openings || []).map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
  byId('sources').replaceChildren(...(current?.years || [1898]).map(year => {
    const a = document.createElement('a');
    a.textContent = year + (year === current?.years[0] ? ' · pamatavots' : '');
    a.href = year === 1898 ? 'index.html?period=1898' :
      '../kartes/' + current.folder + '/' + year + (year === 1889 ? '.png' : '.jpg');
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }));
  document.querySelector('dialog').showModal();
};

function schedule() {
  if (!frame) frame = requestAnimationFrame(draw);
}

const cache = new Map();
function getTile(level, x, y) {
  const key = 'tiles/' + level + '/' + x + '_' + y + '.webp';
  let tile = cache.get(key);
  if (!tile) {
    tile = new Image();
    tile.onload = tile.onerror = schedule;
    tile.src = key;
  }
  cache.delete(key);
  cache.set(key, tile);
  return tile;
}

function draw() {
  frame = null;
  if (!scale || !ratio) return;
  const zoom = scale * ratio;
  const halfW = canvas.width / (2 * zoom), halfH = canvas.height / (2 * zoom);
  cx = halfW >= width / 2 ? width / 2 : clamp(cx, halfW, width - halfW);
  cy = halfH >= height / 2 ? height / 2 : clamp(cy, halfH, height - halfH);
  // Round shared tile edges once in screen space to prevent hairline gaps.
  const X = x => Math.round((x - cx) * zoom + canvas.width / 2);
  const Y = y => Math.round((y - cy) * zoom + canvas.height / 2);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawTiles(zoom, halfW, halfH, X, Y);
  if (sheet) {
    if (sheet.naturalWidth) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(X(innerQuad[0][0]), Y(innerQuad[0][1]));
      for (let i = 1; i < innerQuad.length; i++) ctx.lineTo(X(innerQuad[i][0]), Y(innerQuad[i][1]));
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(sheet, X(frameX), Y(frameY), X(frameX + frameW) - X(frameX), Y(frameY + frameH) - Y(frameY));
      ctx.restore();
    }
    byId('status').textContent = !sheet.complete ? 'Ielādē…' : sheet.naturalWidth ? '' : 'Karti neizdevās ielādēt.';
  }
  byId('scale').textContent = Math.round(scale * 100) + '%';
  byId('in').disabled = scale >= 4;
  byId('out').disabled = scale <= fit;
  for (const id of Object.keys(views)) byId(id).setAttribute('aria-pressed', id === preset);
}

function drawTiles(zoom, halfW, halfH, X, Y) {
  const level = clamp(4 + Math.ceil(Math.log2(zoom)), 0, 4);
  const step = tileSize * 2 ** (4 - level);
  const firstX = Math.max(0, Math.floor((cx - halfW) / step));
  const firstY = Math.max(0, Math.floor((cy - halfH) / step));
  const visible = [];
  let failed = false;
  for (let y = firstY; y * step < Math.min(height, cy + halfH); y++) {
    for (let x = firstX; x * step < Math.min(width, cx + halfW); x++) {
      const tile = getTile(level, x, y);
      visible.push({tile, x: x * step, y: y * step});
      if (tile.complete && !tile.naturalWidth) failed = true;
    }
  }
  // Keep the overview under any pieces that are still loading.
  if (visible.some(({tile}) => !tile.naturalWidth)) {
    const overview = getTile(0, 0, 0);
    if (overview.naturalWidth) {
      ctx.drawImage(overview, X(0), Y(0), X(width) - X(0), Y(height) - Y(0));
    }
  }
  for (const {tile, x, y} of visible) {
    if (!tile.naturalWidth) continue;
    const right = X(Math.min(width, x + step)), bottom = Y(Math.min(height, y + step));
    ctx.drawImage(tile, X(x), Y(y), right - X(x), bottom - Y(y));
  }
  while (cache.size > Math.max(18, visible.length + 1)) cache.delete(cache.keys().next().value);
  byId('status').textContent = failed ? 'Neizdevās ielādēt kartes daļu.' : '';
}

function show(id) {
  preset = id;
  const [x, y, w, h] = views[id];
  cx = x;
  cy = y;
  scale = id === 'riga' ? 1.5 : Math.min(canvas.clientWidth / w, canvas.clientHeight / h);
  schedule();
}

new ResizeObserver(() => {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  fit = Math.min(canvas.clientWidth / width, canvas.clientHeight / height);
  if (preset) show(preset);
  else {
    scale = Math.max(scale, fit);
    schedule();
  }
}).observe(canvas);
const requested = new URLSearchParams(location.search).get('period');
choose(groups.findIndex(group => group.folder === requested));

// Keep the point under the cursor or the midpoint of a pinch stationary.
function move(factor, x = 0, y = 0, dx = 0, dy = 0) {
  preset = null;
  const next = clamp(scale * factor, fit, 4);
  cx += (x - dx) / scale - x / next;
  cy += (y - dy) / scale - y / next;
  scale = next;
  schedule();
}
for (const id of Object.keys(views)) byId(id).onclick = () => show(id);
byId('in').onclick = () => move(1.5);
byId('out').onclick = () => move(1 / 1.5);
byId('scale').onclick = () => move(1 / scale);

function point(event) {
  const rect = canvas.getBoundingClientRect();
  return [event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - rect.height / 2];
}
canvas.onwheel = event => {
  event.preventDefault();
  const delta = event.deltaY * (event.deltaMode ? 30 : 1);
  move(Math.exp(clamp(-delta * 0.003, -0.5, 0.5)), ...point(event));
};
canvas.ondblclick = event => move(event.shiftKey ? 0.5 : 2, ...point(event));
const pointers = new Map();
function gesture() {
  const [a, b = a] = pointers.values();
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1]))];
}
canvas.onpointerdown = event => {
  if (event.button !== 0) return;
  canvas.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, point(event));
};
canvas.onpointermove = event => {
  if (!pointers.has(event.pointerId)) return;
  const [oldX, oldY, oldDistance] = gesture();
  pointers.set(event.pointerId, point(event));
  const [x, y, distance] = gesture();
  move(distance / oldDistance, x, y, x - oldX, y - oldY);
};
canvas.onlostpointercapture = event => pointers.delete(event.pointerId);
canvas.onkeydown = event => {
  switch (event.key) {
    case '+': case '=': move(1.5); break;
    case '-': move(1 / 1.5); break;
    case '0': show('sheet'); break;
    case 'ArrowLeft': move(1, 0, 0, 100, 0); break;
    case 'ArrowRight': move(1, 0, 0, -100, 0); break;
    case 'ArrowUp': move(1, 0, 0, 0, 100); break;
    case 'ArrowDown': move(1, 0, 0, 0, -100); break;
    default: return;
  }
  event.preventDefault();
};
