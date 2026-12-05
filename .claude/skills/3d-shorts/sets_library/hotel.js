// Grand hotel meeting room: red wallpaper, gold curtains, chandelier, round table with chairs, a window onto the tower. Plan metres, Z up, +Y away from the opening camera.
import { makeKit } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const K = makeKit(THREE, scene, ctx), { box, cyl, glowBall, sign } = K;
  box('floor', 'wood', 14, 16, .2, [0, 2, -.2], '#b08a5a', { cast: false, mat: 'wood_grain' });
  box('carpet', 'cloth', 5, 9, .03, [0, 2, 0], '#8f2f3f', { cast: false }); box('carpet_edge', 'cloth', 5.5, 9.5, .02, [0, 2, 0], '#d6b04c', { cast: false });
  box('wall_back', 'plaster', 14, .3, 5, [0, 7, 0], '#7b2d3a', { cast: false }); box('wall_left', 'plaster', .3, 16, 5, [-6.8, 2, 0], '#7b2d3a', { cast: false }); box('wall_right', 'plaster', .3, 16, 5, [6.8, 2, 0], '#7b2d3a', { cast: false }); box('wall_front', 'plaster', 14, .3, 5, [0, -5.5, 0], '#7b2d3a', { cast: false });
  for (const [x, y, w, d] of [[0, 6.8, 13.6, .1], [0, -5.3, 13.6, .1], [-6.6, 2, .1, 11.6], [6.6, 2, .1, 11.6]]) box('wainscot', 'wood', w, d, 1.1, [x, y, 0], '#5a3a28', { cast: false }); box('ceiling', 'plaster', 14, 16, .2, [0, 2, 5], '#e8dcc4', { cast: false });
  for (const x of [-3.6, -1.8, 0, 1.8, 3.6]) box('wall_panel', 'plaster', .9, .06, 3.2, [x * 1.6, 6.78, 1.3], '#8a3544', { cast: false });
  // the window onto the tower (night-blue sky, tower silhouette), gold curtains
  box('window_frame', 'wood', 3.6, .14, 3.1, [0, 6.8, 1.0], '#d6b04c'); box('window_sky', 'glass', 3.2, .05, 2.7, [0, 6.72, 1.2], '#2a3b6b', { cast: false });
  box('window_tower_leg1', 'metal', .26, .04, 2.3, [-.5, 6.69, 1.2], '#14182a', { cast: false, rot: .0 }); box('window_tower_leg2', 'metal', .26, .04, 2.3, [.5, 6.69, 1.2], '#14182a', { cast: false }); box('window_tower_mid', 'metal', .8, .04, .2, [0, 6.69, 2.1], '#14182a', { cast: false }); box('window_tower_top', 'metal', .1, .04, .8, [0, 6.69, 3.3], '#14182a', { cast: false });
  for (const s of [-1, 1]) { box('curtain', 'cloth', .9, .35, 3.4, [s * 2.3, 6.5, .6], '#c9a23a'); box('curtain_fold', 'cloth', .35, .4, 3.4, [s * 1.9, 6.5, .6], '#a98428', { cast: false }); }
  box('curtain_rod', 'metal', 5.6, .1, .1, [0, 6.5, 4.0], '#d6b04c');
  // chandelier over the table
  cyl('chandelier_chain', 'metal', .02, 1.2, [0, 3, 3.8], '#d6b04c'); cyl('chandelier_hub', 'metal', .35, .25, [0, 3, 3.55], '#d6b04c', { r2: .2 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; cyl('chandelier_arm', 'metal', .03, .6, [Math.cos(a) * .55, 3 + Math.sin(a) * .55, 3.35], '#d6b04c'); glowBall('chandelier_bulb', .1, [Math.cos(a) * .55, 3 + Math.sin(a) * .55, 3.98], '#fff1b8'); }
  glowBall('chandelier_core', .18, [0, 3, 3.5], '#fff1b8');
  // meeting table, chairs, papers, picture frames
  cyl('table_top', 'wood', 1.1, .08, [3.4, 3.6, .72], '#5a3a28'); cyl('table_cloth', 'cloth', 1.15, .03, [3.4, 3.6, .8], '#efe6cf'); cyl('table_leg', 'wood', .18, .72, [3.4, 3.6, 0], '#3f281c'); cyl('table_foot', 'wood', .6, .06, [3.4, 3.6, 0], '#3f281c');
  for (const [x, y] of [[2.0, 3.0], [2.0, 4.4], [4.8, 3.0], [4.8, 4.4], [3.4, 5.4]]) { box('chair_seat', 'cloth', .55, .55, .08, [x, y, .45], '#2f3f6a'); box('chair_back', 'wood', .55, .08, .6, [x, y + (y > 3 ? .26 : -.26), .5], '#3f281c'); box('chair_leg', 'wood', .5, .5, .45, [x, y, 0], '#3f281c', { cast: false }); }
  sign('meeting_board', 'METAL SALE\nTODAY ONLY', 2.0, 1.2, [-5.4, 4, 2.0], { bg: '#efe6cf', rot: Math.PI / 2 });
  for (const [x, y] of [[-6.6, 0], [6.6, 3]]) { box('picture', 'wood', .08, 1.3, 1.7, [x, y, 1.8], '#d6b04c', { cast: false }); box('picture_art', 'plaster', .06, 1.1, 1.5, [x + (x < 0 ? .03 : -.03), y, 1.9], '#8fa7c9', { cast: false }); }
  box('briefcase', 'cloth', .5, .12, .35, [3.4, 3.2, .83], '#2b2018', { cast: false }); box('papers', 'plaster', .35, .3, .02, [3.0, 3.8, .83], '#f7ecd2', { cast: false });
  return { anchors: { chandelier: [0, 3, 3.6], window: [0, 6.7, 1.9], table: [3.4, 3.6, .85], board: [-5.4, 4, 2.0], briefcase: [3.4, 3.2, .9] }, update: () => {} };
}
