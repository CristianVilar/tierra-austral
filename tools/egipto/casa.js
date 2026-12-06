// Pueblo egipcio — casa de adobe encalada de techo plano con pretil, escalera exterior a la azotea, una abertura de
// ventilación (malqaf), un toldo de lino del color del jugador sobre la azotea y una palmera datilera.
const {THREE, mat, put, rbox, lathe, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const mCal = mat(0xefe6d2, {r: .95}), mAdobe = mat(0xc9ad80, {r: 1}), mOscuro = mat(0x2a1d14, {r: .9}), mMadera = mat(0x7a5634, {r: .9});
const mJug = mat(0xb33a2c, {r: .7, side: THREE.DoubleSide}), mTronco = mat(0x8a6a44, {r: 1}), mHoja = mat(0x4f8a3a, {r: .9, side: THREE.DoubleSide}), mDatil = mat(0xb5652a, {r: .8});
group.userData.setColorJugador = c => { mJug.color.set(c); };
const W = .62, D = .52, H = .4;
put(group, rbox(W + .06, .03, D + .06, .008, 1), mAdobe, [0, .015, 0]);
put(group, jitter(rbox(W, H, D, .02, 2), .004, 5), mCal, [0, .03 + H / 2, 0]);
// pretil de la azotea
mirror(s => {
  put(group, rbox(W, .05, .03, .008, 1), mCal, [0, .03 + H + .025, s * (D / 2 - .015)]);
  put(group, rbox(.03, .05, D, .008, 1), mCal, [s * (W / 2 - .015), .03 + H + .025, 0]);
});
// puerta con dintel de madera y ventanas altas pequeñas
put(group, rbox(.1, .18, .02, .004, 1), mOscuro, [-.12, .03 + .09, D / 2 + .004]);
put(group, rbox(.14, .02, .03, .004, 1), mMadera, [-.12, .03 + .19, D / 2 + .008]);
for (const x of [.08, .2]) put(group, rbox(.05, .035, .02, .003, 1), mOscuro, [x, .03 + .31, D / 2 + .004]);
// escalera exterior pegada al muro lateral
const n = 7;
for (let i = 0; i < n; i++) put(group, rbox(.09, .03 + i * (H / n), .06, .004, 1), mCal, [W / 2 + .045, .03 + (.03 + i * (H / n)) / 2, D / 2 - .05 - i * .06]);
// malqaf: captador de viento inclinado sobre la azotea
put(group, rbox(.1, .12, .08, .01, 1), mCal, [-.18, .03 + H + .06, -.14]);
put(group, extrude([[-.05, 0], [.05, 0], [.05, .06], [-.05, .02]], .08, 0), mCal, [-.18, .03 + H + .12, -.14], [0, Math.PI / 2, 0]);
put(group, rbox(.07, .04, .01, .002, 1), mOscuro, [-.18, .03 + H + .1, -.098]);
// toldo de lino del color del jugador sobre cuatro postes
const tx = .1, tz = .02, tw = .3, td = .26, th = .17;
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(group, new THREE.CylinderGeometry(.006, .006, th, 6), mMadera, [tx + sx * tw / 2, .03 + H + th / 2, tz + sz * td / 2]);
const tela = new THREE.PlaneGeometry(tw + .04, td + .04, 6, 6);
tela.rotateX(-Math.PI / 2);
const P = tela.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / (tw / 2), z = P.getZ(i) / (td / 2); P.setY(i, -.012 * (1 - x * x) * (1 - z * z)); }
tela.computeVertexNormals();
put(group, tela, mJug, [tx, .03 + H + th, tz]);
// palmera datilera: tronco curvo anillado y penacho de hojas
const palma = new THREE.Group(); palma.position.set(-W / 2 - .12, 0, .1); group.add(palma);
for (let i = 0; i < 9; i++) put(palma, new THREE.CylinderGeometry(.022 - i * .001, .026 - i * .001, .07, 7), mTronco, [Math.sin(i / 9 * 1.2) * .05, .035 + i * .066, 0], [0, 0, -.08 - i * .01]);
const top = [Math.sin(1.2) * .05 + .01, .62, 0];
for (let k = 0; k < 9; k++) {
  const a = k / 9 * Math.PI * 2, hoja = new THREE.Group(); hoja.position.set(...top); hoja.rotation.y = a; palma.add(hoja);
  const g = new THREE.PlaneGeometry(.2, .05, 6, 1); g.translate(.1, 0, 0);
  const Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i); Q.setY(i, Q.getY(i) * (1 - x / .22) - x * x * 1.6); }
  g.computeVertexNormals();
  put(hoja, g, mHoja, [0, 0, 0], [-Math.PI / 2 + .25, 0, 0]);
}
for (let k = 0; k < 5; k++) put(palma, new THREE.SphereGeometry(.014, 6, 5), mDatil, [top[0] + Math.cos(k * 1.3) * .03, top[1] - .04, Math.sin(k * 1.3) * .03]);
return group;
