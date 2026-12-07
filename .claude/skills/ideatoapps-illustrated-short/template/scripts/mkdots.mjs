import { geoContains, geoCentroid, geoArea } from 'd3-geo';
import { feature } from 'topojson-client';
import fs from 'fs';
const topo = JSON.parse(fs.readFileSync('/home/user/films/grandma/node_modules/world-atlas/land-50m.json', 'utf8'));
const land = feature(topo, topo.objects.land);
const g = land.features ? land.features[0].geometry : land.geometry;
const parts = g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates];
let au = null; parts.forEach(p => { const f = { type: 'Feature', geometry: { type: 'Polygon', coordinates: p } }; const c = geoCentroid(f); if (Math.abs(c[0] - 134) < 6 && Math.abs(c[1] + 25) < 8 && (!au || geoArea(f) > geoArea(au))) au = f; });
let seed = 31; const r = () => { const x = Math.sin(seed++ * 12.9898) * 43758.5453; return x - Math.floor(x); };
const dots = []; let guard = 0;
while (dots.length < 620 && guard++ < 30000) { const lo = 138 + r() * 16, la = -38 + r() * 21; if (geoContains(au, [lo, la])) dots.push([+lo.toFixed(3), +la.toFixed(3), +r().toFixed(3), Math.floor(r() * 3)]); }
fs.writeFileSync('/home/user/films/grandma/src/films/main/data/audots.json', JSON.stringify(dots)); console.log(dots.length);
