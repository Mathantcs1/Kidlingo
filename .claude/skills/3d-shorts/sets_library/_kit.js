// Shared helpers for the Lustig sets (same conventions as templates/threejs_film/sets/platform.js).
export function makeKit(THREE, scene, ctx) {
  const { B2T, toon } = ctx, n = {};
  const add = (m, name, role, o = {}) => { n[name] = (n[name] || 0) + 1; m.name = n[name] > 1 ? `${name}_${String(n[name]).padStart(2, '0')}` : name; m.userData.role = role; if (o.mat) m.userData.mat = o.mat; m.castShadow = o.cast ?? true; m.receiveShadow = true; (o.parent || scene).add(m); return m; };
  const box = (name, role, w, d, h, at, col, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(col)); m.position.copy(B2T([at[0], at[1], at[2] + h / 2])); if (o.rot) m.rotation.y = o.rot; return add(m, name, role, o); };
  const cyl = (name, role, r, h, at, col, o = {}) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 16), toon(col)); m.position.copy(B2T([at[0], at[1], at[2] + h / 2])); return add(m, name, role, o); };
  const ball = (name, role, r, at, col, o = {}) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg ?? 12, 10), toon(col)); m.position.copy(B2T(at)); if (o.sy) m.scale.y = o.sy; return add(m, name, role, o); };
  const glowBall = (name, r, at, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color: col })); m.position.copy(B2T(at)); return add(m, name, 'lamp', { cast: false }); };
  const strut = (name, role, p, q, t, col, o = {}) => { const P = B2T(p), Q = B2T(q), d = Q.clone().sub(P), len = d.length(); const m = new THREE.Mesh(new THREE.BoxGeometry(t, len, t), toon(col)); m.position.copy(P.clone().add(Q).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return add(m, name, role, o); };
  const sign = (name, text, w, h, at, o = {}) => {   // a painted board, text drawn on a canvas; faces the opening camera (plan -Y)
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(64, Math.round(512 * h / w)); const g = c.getContext('2d');
    g.fillStyle = o.bg || '#f4ead0'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = o.fg || '#1d1a17'; g.lineWidth = 10; g.strokeRect(5, 5, c.width - 10, c.height - 10);
    g.fillStyle = o.fg || '#1d1a17'; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = text.split('\n'); const fs = o.font || Math.floor(c.height / (lines.length + 0.6)); let fz = fs; g.font = `900 ${fz}px "DejaVu Sans", Arial, sans-serif`; const mw = Math.max(...lines.map(l => g.measureText(l).width)); if (mw > c.width * 0.86) { fz = Math.floor(fz * c.width * 0.86 / mw); g.font = `900 ${fz}px "DejaVu Sans", Arial, sans-serif`; }
    lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height * (i + 1) / (lines.length + 1)));
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.copy(B2T(at)); if (o.rot) m.rotation.y = o.rot; return add(m, name, 'metal', { cast: false });
  };
  return { add, box, cyl, ball, glowBall, strut, sign, B2T, toon, THREE };
}
