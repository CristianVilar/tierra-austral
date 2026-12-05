// Sendero futurista — vía magnética flotante: losa grafito sobre pilones, bordes cian y franja central del color del jugador
const {THREE, mat, put, rbox, mirror} = K;
const group = new THREE.Group();
const L = 0.74;
const mGrafito = mat(0x2a3038, {r: .5, m: .3}), mPanel = mat(0x4a5668, {r: .45}), mMetal = mat(0x9aa5ae, {m: .7, r: .3});
const glow = c => { const m = mat(c, {r: .3}); if (m.emissive) { m.emissive.set(c); m.emissiveIntensity = 1.1; } return m; };
const mCian = glow(0x3fe0ff), mJug = glow(0xcc3333);                                       // franja: color del jugador
group.userData.setColorJugador = c => { mJug.color.set(c); if (mJug.emissive) mJug.emissive.set(c); };

const Y = .045;
// pilones con anillo de luz
mirror(s => {
  const x = s * (L / 2 - .08);
  put(group, new THREE.CylinderGeometry(.022, .03, .012, 8), mGrafito, [x, .006, 0]);
  put(group, new THREE.CylinderGeometry(.012, .016, Y - .01, 8), mMetal, [x, (Y - .01) / 2 + .01, 0]);
  put(group, new THREE.TorusGeometry(.018, .003, 4, 12), mCian, [x, Y - .016, 0], [Math.PI / 2, 0, 0]);
});
// losa flotante con chaflán y paneles
put(group, rbox(L, .018, .16, .008, 2), mGrafito, [0, Y, 0]);
put(group, rbox(L - .03, .004, .12, .002, 1), mPanel, [0, Y + .01, 0]);
// bordes cian a ambos lados y franja central del color del jugador con flechas
mirror(s => put(group, rbox(L - .01, .006, .006, .002, 1), mCian, [0, Y + .011, s * .075]));
put(group, rbox(L - .06, .005, .046, .002, 1), mJug, [0, Y + .013, 0]);
for (let i = 0; i < 5; i++) {
  const x = -L / 2 + .09 + i * (L - .18) / 4;
  mirror(s => put(group, rbox(.04, .005, .01, .001, 1), mJug, [x + .012, Y + .013, s * .04], [0, s * .6, 0]));
}
// balizas en las puntas
mirror(sx => mirror(sz => {
  put(group, new THREE.CylinderGeometry(.006, .008, .03, 6), mPanel, [sx * (L / 2 - .01), Y + .022, sz * .072]);
  put(group, new THREE.SphereGeometry(.006, 6, 4), mJug, [sx * (L / 2 - .01), Y + .04, sz * .072]);
}));
return group;
