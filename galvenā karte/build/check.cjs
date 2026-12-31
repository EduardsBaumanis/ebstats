'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { towns,groups } = require('./periods.cjs');
const { rail } = require('./locations.cjs');
const root = path.resolve(__dirname, '../..');
const files = fs.readdirSync(path.join(root,'kartes')).filter(s=>/^1\d{3}-1\d{3}$/.test(s)).sort();
assert.equal(groups.length,files.length);
const seen = new Set();
const frame = fs.readFileSync(__dirname+'/physical.svg.inc','utf8').replaceAll('href=', 'xlink:href=');
for (const [index,folder] of files.entries()) {
  const end=1804+5*index;
  assert.equal(folder,(end-4)+'-'+end);
  const svg=fs.readFileSync(path.join(root,'kartes',folder,'karte.svg'),'utf8');
  // The standalone SVG covers the map inside the scan's printed frame.
  assert(svg.includes('width="5800" height="7662" viewBox="10 7 1450 1915.5"'));
  assert(svg.includes(frame));
  assert(!/NaN|undefined|Infinity|<script|href="https?:/.test(svg.replace(/data:image\/png;base64,[^"]+/g,'')));
  const places=svg.match(/<g class="towns">([\s\S]*?)<\/g>\n<\/g>/)[1];
  assert(!seen.has(places),folder+' has a duplicate place layer');
  seen.add(places);
  const [main,,,,,,keys,variants]=groups[index];
  assert(main>=end-4&&main<=end);
  for(const key of keys.split(' ')) {
    const [x,y,tier,name]=towns[key];
    const label=variants[key]||name;
    assert(places.includes('cx="'+x+'" cy="'+y+'"'));
    assert(places.includes('>'+(tier===1?label.toUpperCase():label)+'</text>'),label);
  }
  for(const [year,title] of rail) assert.equal(svg.includes('<title>'+year+' · '+title+'</title>'),year<=end);
}
console.log(files.length+' unique period maps verified');
