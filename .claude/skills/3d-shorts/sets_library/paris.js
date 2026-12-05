// Paris avenue running away from the camera to a (stylised, rusting) iron tower; a café corner on the left. Plan metres, Z up, +Y away from the opening camera.
import { makeKit } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const K = makeKit(THREE, scene, ctx), { box, cyl, ball, glowBall, strut, sign } = K;
  const stone = ['#d9cdb4', '#cfc3a8', '#e0d5bc', '#c8bba0'], roof = '#3d4656';
  box('ground_far', 'ground', 300, 300, .2, [0, 60, -.3], '#8c8478', { cast: false, mat: 'cobble' });
  box('road', 'ground', 9, 120, .1, [0, 40, -.05], '#6e6a66', { cast: false, mat: 'cobble' });
  for (const s of [-1, 1]) box('pavement', 'stone', 3.2, 120, .18, [s * 6.2, 40, -.05], '#b9b0a0', { cast: false, mat: 'cobble' });
  // street frontages: cream stone blocks with window rows, mansard roofs, chimneys
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const y = -12 + i * 7.2, h = 9 + (i % 3) * 1.1, x = s * 10.6, col = stone[(i + (s > 0 ? 1 : 0)) % 4];
    box('facade', 'plaster', 7.4, 7, h, [x, y, 0], col, { cast: false });
    box('mansard', 'roof', 7.8, 7.4, 2.4, [x, y, h], roof, { cast: false }); box('chimney', 'brick', .8, .8, 1.6, [x + s * -1.2, y + 1, h + 2.4], '#8a5a45', { cast: false });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) box('window', 'glass', .06, 1.1, 1.5, [x - s * 3.74, y - 1.4 + c * 2.8, 1.8 + r * 1.9], '#2e3a52', { cast: false });
    for (let c = 0; c < 2; c++) box('balcony', 'metal', .5, 1.5, .08, [x - s * 3.95, y - 1.4 + c * 2.8, 3.55], '#25252c', { cast: false });
  }
  // avenue trees + lamps
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const y = -8 + i * 6.5; cyl('tree_trunk', 'wood', .17, 2.4, [s * 5.2, y, 0], '#5a4636'); ball('tree_crown', 'foliage', 1.5, [s * 5.2, y, 3.3], i % 2 ? '#6d8f4f' : '#7f9b56', { sy: 1.15 }); cyl('lamp_post', 'metal', .07, 3.3, [s * 4.6, y + 3.2, 0], '#23232b'); glowBall('lamp_globe', .22, [s * 4.6, y + 3.2, 3.5], '#ffe6a8'); }
  // the tower (stylised): four legs, two platforms, shaft, spire; rust colour, lattice braces
  const rust = '#9a5a3c', dark = '#6b3d2b', TX = 0, TY = 30, H = 1.0;
  const leg = (sx, sy, a, b, za, zb, t) => strut('tower_leg', 'metal', [TX + sx * a, TY + sy * a, za], [TX + sx * b, TY + sy * b, zb], t, rust);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { leg(sx, sy, 7, 3, 0, 11, .75); leg(sx, sy, 3, 1.4, 11, 23, .55); leg(sx, sy, 1.4, .45, 23, 33, .38); }
  box('tower_platform1', 'metal', 8, 8, .55, [TX, TY, 11], dark); box('tower_rail1', 'metal', 8.4, 8.4, .5, [TX, TY, 11.55], '#7a4630', { cast: false });
  box('tower_platform2', 'metal', 3.6, 3.6, .5, [TX, TY, 23], dark);
  cyl('tower_spire', 'metal', .06, 9, [TX, TY, 33], rust, { r2: .3, seg: 8 }).rotation.x = 0;
  for (const [za, zb, ra, rb] of [[0, 11, 7, 3], [11, 23, 3, 1.4], [23, 33, 1.4, .45]]) for (let k = 0; k < 4; k++) { const z1 = za + (zb - za) * k / 4, z2 = za + (zb - za) * (k + 1) / 4, r1 = ra + (rb - ra) * k / 4, r2 = ra + (rb - ra) * (k + 1) / 4;
    for (const [sx, sy, tx, ty] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) { strut('tower_brace', 'metal', [TX + sx * r1, TY + sy * r1, z1], [TX + tx * r2, TY + ty * r2, z2], .16, dark, { cast: false }); strut('tower_brace', 'metal', [TX + tx * r1, TY + ty * r1, z1], [TX + sx * r2, TY + sy * r2, z2], .16, dark, { cast: false }); } }
  for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.TorusGeometry(3.6, .38, 8, 24, Math.PI), K.toon(rust)); m.position.copy(K.B2T([TX, TY + sx * 7, 3.4])); K.add(m, 'tower_arch', 'metal', { cast: false }); m.rotation.y = 0; }
  // café corner (left of the avenue): awning, tables, chairs, the news board
  box('cafe_awning_back', 'cloth', 4.8, .3, 1.1, [-5, 3.4, 2.5], '#b3302f'); box('cafe_awning_top', 'cloth', 4.8, 2.2, .1, [-5, 2.5, 3.5], '#b3302f'); box('cafe_awning_stripe', 'cloth', 4.8, 2.2, .06, [-5, 2.5, 3.56], '#f3e8cf', { cast: false });
  for (const x of [-6.6, -3.4]) cyl('cafe_post', 'metal', .06, 3.5, [x, 1.5, 0], '#25252c');
  cyl('cafe_table', 'wood', .55, .05, [-4.9, 1.3, .74], '#8a5a3c'); cyl('cafe_table_leg', 'metal', .05, .74, [-4.9, 1.3, 0], '#25252c'); cyl('cafe_table_foot', 'metal', .3, .04, [-4.9, 1.3, 0], '#25252c');
  box('cafe_chair', 'wood', .5, .5, .06, [-4.9, 0.3, .45], '#6a4a35'); box('cafe_chair_back', 'wood', .5, .06, .55, [-4.9, 0.6, .5], '#6a4a35');   // the chair Lustig sits on
  box('cafe_chair', 'wood', .5, .5, .06, [-4.9, 2.4, .45], '#6a4a35');
  sign('news_board', 'TOWER TO\nBE SCRAPPED?', 2.2, 1.5, [-6.75, -3.4, 1.7], { bg: '#efe6cf', rot: Math.PI / 2 });
  sign('cafe_sign', 'CAFE', 2.4, .7, [-5, 2.2, 3.0], { bg: '#2c2a2f', fg: '#f3e8cf' });
  box('bench_seat', 'wood', 1.8, .5, .08, [2.6, 2.0, .5], '#7a5a3e'); box('bench_back', 'wood', 1.8, .08, .55, [2.6, 2.3, .55], '#7a5a3e'); for (const k of [-.7, .7]) box('bench_leg', 'metal', .08, .4, .5, [2.6 + k, 2.0, 0], '#25252c');
  for (const x of [-1.6, 1.6]) cyl('sold_post', 'metal', .07, 3.2, [x, 6.5, 0], '#25252c');
  const soldSign = sign('sold_sign', 'SOLD', 3.6, 1.3, [0, 6.45, 2.5], { bg: '#b3302f', fg: '#fff4d6' }); soldSign.visible = false;
  return { anchors: { tower: [TX, TY, 15], tower_base: [TX, TY - 7, 0], tower_top: [TX, TY, 38], news: [-6.75, -3.4, 1.7], cafe: [-4.9, 1.3, .9], bench: [2.6, 2, .55] },
    update: (f, t) => { soldSign.visible = f >= Math.round(45.9 * 30) && f < 1387; } };
}
