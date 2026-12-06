// Pueblo azteca — casa de adobe encalada de techo plano con pretil y franja del color del jugador, puerta con manta del
// color del jugador, junto a una chinampa (huerto rodeado de agua) con maíz y flores de cempasúchil, un ahuehuete y una canoa.
const {THREE, mat, put, rbox, lathe, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const mCal = mat(0xefe5d0, {r: .95}), mAdobe = mat(0xc9a77a, {r: 1}), mPiedra = mat(0x8f8576, {r: .95}), mOscuro = mat(0x24190f, {r: .9});
const mAgua = mat(0x4f9fc7, {r: .2, m: .1}), mTierra = mat(0x5e4630, {r: 1}), mMaiz = mat(0x6f9a3c, {r: .95}), mFlor = mat(0xf0a020, {r: .8});
const mArbol = mat(0x3f6e34, {r: .95}), mTronco = mat(0x5a4030, {r: .9}), mMadera = mat(0x7a5634, {r: .9});
const mJug = mat(0xb33a2c, {r: .6}), mTela = mat(0xb33a2c, {r: .8, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
const W = .44, D = .4, H = .26, x0 = -.16;
// plataforma de piedra volcánica y casa de adobe encalada
put(group, rbox(W + .08, .035, D + .08, .008, 1), mPiedra, [x0, .0175, 0]);
put(group, jitter(rbox(W, H, D, .01, 2), .003, 6), mCal, [x0, .035 + H / 2, 0]);
// franja del color del jugador bajo el pretil y pretil con almenas escalonadas
put(group, rbox(W + .006, .035, D + .006, .003, 1), mJug, [x0, .035 + H - .03, 0]);
mirror(s => {
  put(group, rbox(W, .03, .025, .004, 1), mCal, [x0, .035 + H + .015, s * (D / 2 - .012)]);
  put(group, rbox(.025, .03, D, .004, 1), mCal, [x0 + s * (W / 2 - .012), .035 + H + .015, 0]);
  for (let i = 0; i < 5; i++) put(group, extrude([[-.018, 0], [.018, 0], [.018, .01], [.008, .01], [.008, .02], [-.008, .02], [-.008, .01], [-.018, .01]], .012, 0), mCal, [x0 - W / 2 + .05 + i * (W - .1) / 4, .035 + H + .03, s * (D / 2 - .012)]);
});
put(group, rbox(W - .05, .006, D - .05, .002, 1), mAdobe, [x0, .035 + H + .002, 0]);
// puerta con manta y ventanita
put(group, rbox(.09, .15, .02, .004, 1), mOscuro, [x0 - .06, .035 + .075, D / 2 + .004]);
const manta = new THREE.PlaneGeometry(.1, .12, 1, 3); manta.translate(0, -.06, 0);
put(group, manta, mTela, [x0 - .06, .035 + .155, D / 2 + .016]);
for (let i = 0; i < 2; i++) put(group, new THREE.BoxGeometry(.1, .01, .004), mCal, [x0 - .06, .035 + .12 - i * .045, D / 2 + .019]);
put(group, rbox(.05, .04, .02, .003, 1), mOscuro, [x0 + .1, .035 + .16, D / 2 + .004]);
// mural geométrico (grecas escalonadas) en la fachada, sobre la franja
for (let i = 0; i < 6; i++) put(group, extrude([[0, 0], [.03, 0], [.03, .012], [.015, .012], [.015, .024], [0, .024]], .004, 0), mJug, [x0 - W / 2 + .04 + i * .065, .035 + .2, D / 2 + .004]);
// toldo de manta del color del jugador sobre la azotea, con cuatro varas
const tx = x0 + .06, tz = -.04;
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(group, new THREE.CylinderGeometry(.005, .005, .13, 5), mMadera, [tx + sx * .1, .035 + H + .065, tz + sz * .09]);
const toldo = new THREE.PlaneGeometry(.24, .22, 6, 6); toldo.rotateX(-Math.PI / 2);
const Pt = toldo.attributes.position; for (let i = 0; i < Pt.count; i++) { const x = Pt.getX(i) / .12, z = Pt.getZ(i) / .11; Pt.setY(i, -.012 * (1 - x * x) * (1 - z * z)); }
toldo.computeVertexNormals();
put(group, toldo, mTela, [tx, .035 + H + .13, tz]);
// escalera de mano apoyada en el muro lateral y ollas de barro con comal
const escalera = new THREE.Group(); escalera.position.set(x0 - W / 2 - .05, .035 + .14, .06); escalera.rotation.set(0, Math.PI / 2, -.22); group.add(escalera);
mirror(s => put(escalera, new THREE.CylinderGeometry(.004, .004, .3, 5), mMadera, [s * .025, 0, 0]));
for (let i = 0; i < 6; i++) put(escalera, new THREE.CylinderGeometry(.003, .003, .05, 4), mMadera, [0, -.12 + i * .05, 0], [0, 0, Math.PI / 2]);
const olla = lathe([[0, 0], [.02, 0], [.03, .025], [.022, .05], [.024, .056], [0, .056]], 10), mBarro = mat(0xb8743f, {r: .8});
for (const [dx, dz] of [[.0, .26], [.05, .28]]) put(group, olla, mBarro, [x0 + .1 + dx, .035, dz]);
put(group, new THREE.CylinderGeometry(.04, .04, .006, 12), mPiedra, [x0 + .16, .06, .25]);
// temazcal (baño de vapor) en forma de domo a un costado
put(group, new THREE.SphereGeometry(.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mAdobe, [x0 - .05, .035, -.3], [0, 0, 0], [1.2, .9, 1]);
put(group, rbox(.05, .05, .02, .006, 1), mOscuro, [x0 - .05, .06, -.205]);
// chinampa: canal de agua y huerto rectangular con estacas
const cx = .22, cz = 0;
put(group, rbox(.3, .01, .52, .004, 1), mAgua, [cx, .005, cz]);
put(group, rbox(.2, .03, .4, .006, 1), mTierra, [cx, .02, cz]);
for (let i = 0; i < 6; i++) mirror(s => put(group, new THREE.CylinderGeometry(.004, .004, .05, 4), mMadera, [cx + s * .1, .025, cz - .18 + i * .072]));
for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
  const x = cx - .045 + i * .09, z = cz - .14 + j * .09;
  if ((i + j) % 2) { put(group, new THREE.CylinderGeometry(.004, .005, .14, 5), mMaiz, [x, .1, z]); for (let h = 0; h < 3; h++) put(group, new THREE.BoxGeometry(.05, .003, .012), mMaiz, [x, .07 + h * .03, z], [0, h * 1.9 + j, .5]); }
  else for (let f = 0; f < 3; f++) put(group, new THREE.IcosahedronGeometry(.014, 0), mFlor, [x + (f - 1) * .02, .045, z + (f % 2) * .015]);
}
// ahuehuete en la orilla y canoa amarrada del color del jugador
put(group, new THREE.CylinderGeometry(.016, .024, .2, 7), mTronco, [cx + .13, .1, cz - .22]);
for (let k = 0; k < 4; k++) put(group, jitter(new THREE.IcosahedronGeometry(.06, 0), .012, k), mArbol, [cx + .13 + Math.cos(k * 1.6) * .04, .22 + (k % 2) * .03, cz - .22 + Math.sin(k * 1.6) * .04], [0, 0, 0], [1, .8, 1]);
const canoa = lathe([[0, -.11], [.016, -.08], [.022, 0], [.016, .08], [0, .11]], 8);
put(group, canoa, mJug, [cx + .13, .012, cz + .17], [Math.PI / 2, 0, 0], [1, 1, .45]);
return group;
