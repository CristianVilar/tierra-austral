// Pueblo ruso — izba de troncos apilados con esquinas entrecruzadas, techo de chapa pintada del color del jugador a dos aguas con cumbrera tallada y
// toalla (prichelina) del color del jugador, ventanas con marcos calados (nalíchniki) del color del jugador, porche, chimenea y leña.
const {THREE, mat, put, rbox, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 6 + 2 * K.D;
const mTronco = mat(0x8a6238, {r: .9}), mTronco2 = mat(0x76522e, {r: .9}), mTabla2 = mat(0x4e443c, {r: .95});
const mVidrio = mat(0x2a3a48, {r: .2, m: .4}), mPiedra = mat(0x8a857c, {r: .95}), mBlanco = mat(0xf2efe6, {r: .8}), mLena = mat(0xa07a4a, {r: .9});
const mJug = mat(0xb33a2c, {r: .6}), mTabla = mat(0xb33a2c, {r: .55, m: .2}), mJunta = mat(0x7a2820, {r: .6});   // techo de chapa pintada: color del jugador
group.userData.setColorJugador = c => { mJug.color.set(c); mTabla.color.set(c); mJunta.color.set(c).multiplyScalar(.6); };
const W = .5, D = .42, H = .3, x0 = -.04;
put(group, rbox(W + .06, .03, D + .06, .006, 1), mPiedra, [x0, .015, 0]);
// troncos horizontales en las cuatro caras, con las puntas sobresaliendo en las esquinas
const nT = 8, dT = H / nT;
for (let i = 0; i < nT; i++) {
  const y = .03 + dT * (i + .5), m = i % 2 ? mTronco : mTronco2;
  mirror(s => {
    put(group, new THREE.CylinderGeometry(dT / 2, dT / 2, W + .06, seg), m, [x0, y, s * (D / 2 - dT / 2)], [0, 0, Math.PI / 2]);
    put(group, new THREE.CylinderGeometry(dT / 2, dT / 2, D + .06, seg), m, [x0 + s * (W / 2 - dT / 2), y + dT * .5 * (i % 2 ? 0 : 0), 0], [Math.PI / 2, 0, 0]);
  });
}
put(group, rbox(W - .04, H, D - .04, .004, 1), mTronco2, [x0, .03 + H / 2, 0]);
// ventanas con nalíchniki: marco calado del color del jugador con remate en arco y contraventanas
const ventana = (x, z, ry) => {
  const g = new THREE.Group(); g.position.set(x, .03 + .17, z); g.rotation.y = ry; group.add(g);
  put(g, rbox(.07, .08, .01, .002, 1), mVidrio, [0, 0, .004]);
  put(g, rbox(.09, .1, .008, .002, 1), mBlanco, [0, 0, .001]);
  put(g, rbox(.11, .016, .016, .003, 1), mJug, [0, -.058, .008]);
  put(g, extrude([[-.06, 0], [.06, 0], [.04, .025], [0, .04], [-.04, .025]], .014, 0), mJug, [0, .05, .008]);
  mirror(s => put(g, rbox(.012, .1, .014, .002, 1), mJug, [s * .052, 0, .008]));
  put(g, rbox(.004, .075, .006, .001, 1), mBlanco, [0, 0, .01]);
};
mirror(s => ventana(x0 + s * .13, D / 2 + .01, 0));
ventana(x0 + W / 2 + .01, 0, Math.PI / 2);
// techo de tablas a dos aguas, frontón con ventanita y cumbrera tallada con caballito (konek)
const yT = .03 + H, HR = .2, an = Math.hypot(D / 2 + .05, HR), ang = Math.atan2(HR, D / 2 + .05);
mirror(s => {
  put(group, rbox(W + .1, .02, an, .004, 1), mTabla, [x0, yT + HR / 2, s * (D / 2 + .05) / 2], [s * ang, 0, 0]);
  for (let i = 0; i < 10; i++) put(group, new THREE.BoxGeometry(.006, .008, an), mJunta, [x0 - W / 2 - .04 + i * (W + .08) / 9, yT + HR / 2 + .012, s * (D / 2 + .05) / 2], [s * ang, 0, 0]);
});
mirror(s => put(group, extrude([[-(D / 2), 0], [D / 2, 0], [0, HR - .01]], .02, 0), mTronco, [x0 + s * (W / 2 - .01), yT, 0], [0, Math.PI / 2, 0]));
put(group, rbox(.012, .05, .04, .003, 1), mVidrio, [x0 + W / 2 + .002, yT + .07, 0]);
put(group, rbox(W + .14, .025, .03, .005, 1), mTabla2, [x0, yT + HR + .006, 0]);
// caballito tallado en la punta de la cumbrera y toallas talladas (prichelina) del color del jugador en el frontón
put(group, extrude([[0, 0], [.06, 0], [.07, .03], [.05, .06], [.03, .05], [.02, .02]], .016, 0), mTronco, [x0 + W / 2 + .06, yT + HR, 0], [0, 0, 0]);
mirror(s => put(group, extrude([[-.012, 0], [.012, 0], [.012, -.12], [0, -.14], [-.012, -.12]], .012, 0), mJug, [x0 + W / 2 + .02, yT + HR - .005, s * .025], [0, Math.PI / 2, 0]));
mirror(s => put(group, rbox(.016, .02, an + .02, .003, 1), mBlanco, [x0 + W / 2 + .05, yT + HR / 2, s * (D / 2 + .05) / 2], [s * ang, 0, 0]));   // tablas de borde talladas
// chimenea de ladrillo encalado
put(group, rbox(.06, .14, .06, .006, 1), mBlanco, [x0 - .12, yT + .13, -.06]);
put(group, rbox(.07, .015, .07, .004, 1), mPiedra, [x0 - .12, yT + .205, -.06]);
// porche con dos postes y escalones
mirror(s => put(group, new THREE.CylinderGeometry(.008, .01, .16, 6), mTronco, [x0 - W / 2 + .05 + (s > 0 ? .1 : 0), .03 + .08, D / 2 + .08]));
put(group, rbox(.16, .015, .1, .003, 1), mTabla, [x0 - W / 2 + .1, .03 + .165, D / 2 + .05], [-.25, 0, 0]);
put(group, rbox(.14, .02, .06, .003, 1), mTronco2, [x0 - W / 2 + .1, .04, D / 2 + .06]);
// pila de leña
for (let i = 0; i < 3; i++) for (let j = 0; j < 4 - i; j++) put(group, new THREE.CylinderGeometry(.014, .014, .1, 7), mLena, [x0 - W / 2 - .08, .03 + .014 + i * .025, -.12 + j * .03 + i * .015], [Math.PI / 2, 0, 0]);
return group;
