// A scrap-metal yard on a bright day: heaps of rusty plates, barrels, a crane, a sign. Plan metres, Z up, +Y away from the opening camera.
import { makeKit } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const K = makeKit(THREE, scene, ctx), { box, cyl, strut, sign } = K;
  box('ground', 'ground', 120, 120, .2, [0, 20, -.2], '#a58d6a', { cast: false, mat: 'gravel' });
  box('fence_back', 'wood', 40, .2, 3, [0, 9, 0], '#8a7a62', { cast: false }); for (let x = -19; x <= 19; x += 1.2) box('fence_slat', 'wood', .14, .1, 3.2, [x, 8.9, 0], '#7a6a52', { cast: false });
  sign('yard_sign', 'IRON  &  SCRAP', 4.2, 1.1, [-3.5, 8.8, 3.6], { bg: '#efe6cf' });
  const rust = ['#9a5a3c', '#7d4a33', '#a8683f', '#6b4a3a', '#8b8f94', '#5f6770'];
  for (let i = 0; i < 40; i++) { const x = -14 + (i * 7.3) % 28, y = 4 + (i * 3.1) % 4.5, h = .4 + (i * 0.37) % 1.4, c = rust[i % 6]; box('scrap_plate', 'metal', .8 + (i % 4) * .5, .6 + (i % 3) * .4, h, [x, y, 0], c, { rot: (i % 7) * .4, mat: 'metal' }); }
  for (const [x, y] of [[-7, 3.2], [-5.4, 3.6], [6.2, 3.4], [7.6, 3.0], [8.4, 3.8]]) { cyl('barrel', 'metal', .35, .9, [x, y, 0], '#6d7b8a', { mat: 'metal' }); cyl('barrel_band', 'metal', .36, .06, [x, y, .5], '#3f4650', { cast: false }); }
  for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.TorusGeometry(.5, .2, 8, 14), K.toon('#22222a')); m.position.copy(K.B2T([9.5, 5, .22 + k * .38])); m.rotation.x = Math.PI / 2; K.add(m, 'tyre', 'cloth', { cast: false }); }
  box('crane_base', 'metal', 1.6, 1.6, 1.2, [-9, 6.5, 0], '#d6a636'); cyl('crane_tower', 'metal', .3, 3.6, [-9, 6.5, 1.2], '#d6a636'); strut('crane_arm', 'metal', [-9, 6.5, 4.6], [-3.5, 6.0, 6.2], .3, '#d6a636'); strut('crane_cable', 'metal', [-3.5, 6.0, 6.2], [-3.5, 6.0, 3.6], .05, '#25252c'); box('crane_magnet', 'metal', 1.0, 1.0, .35, [-3.5, 6.0, 3.3], '#3f4650');
  return { anchors: { sign: [-3.5, 8.8, 3.6], pile: [-1, 5.5, .8], crane: [-3.5, 6.0, 4] }, update: () => {} };
}
