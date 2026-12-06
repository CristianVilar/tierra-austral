// Pueblo griego — casa blanca de muros lisos con techo de tejas terracota a poca pendiente, pórtico de dos columnas
// dóricas, friso y puerta del color del jugador, pérgola con toldo del color del jugador sobre la terraza, ánforas y un olivo.
const {THREE, mat, put, rbox, lathe, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 6 + 4 * K.D;
const mCal = mat(0xf3f0e8, {r: .85}), mZocalo = mat(0xc9c1b0, {r: .95}), mTeja = mat(0xc0643f, {r: .8}), mTeja2 = mat(0xa5502f, {r: .8});
const mMarmol = mat(0xfaf7f0, {r: .5}), mOscuro = mat(0x2a1d14, {r: .9}), mMadera = mat(0x7a5634, {r: .9}), mBarro = mat(0xc07040, {r: .8});
const mOlivo = mat(0x7d8f55, {r: .95}), mOlivo2 = mat(0x95a66a, {r: .95}), mTronco = mat(0x6e5a44, {r: 1});
const mJug = mat(0xb33a2c, {r: .6}), mToldo = mat(0xb33a2c, {r: .7, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mToldo.color.set(c); };
const W = .5, D = .44, H = .32, x0 = -.08;
put(group, rbox(.86, .04, D + .16, .01, 1), mZocalo, [.04, .02, .02]);
put(group, jitter(rbox(W, H, D, .014, 2), .003, 4), mCal, [x0, .04 + H / 2, 0]);
// friso del color del jugador con triglifos blancos y cornisa
put(group, rbox(W + .02, .045, D + .02, .004, 1), mJug, [x0, .04 + H - .02, 0]);
for (let i = 0; i < 8; i++) put(group, rbox(.012, .036, .004, .001, 1), mMarmol, [x0 - W / 2 + .03 + i * (W - .06) / 7, .04 + H - .02, D / 2 + .012]);
put(group, rbox(W + .05, .016, D + .05, .004, 1), mMarmol, [x0, .04 + H + .008, 0]);
// techo a dos aguas de poca pendiente con tejas y antefijas
const HR = .09, vuelo = .04, an = Math.hypot(D / 2 + vuelo, HR), ang = Math.atan2(HR, D / 2 + vuelo);
mirror(s => {
  put(group, rbox(W + .08, .025, an, .005, 1), mTeja, [x0, .04 + H + .02 + HR / 2, s * (D / 2 + vuelo) / 2], [s * ang, 0, 0]);
  for (let i = 0; i < 9; i++) put(group, new THREE.CylinderGeometry(.006, .006, an, 5), mTeja2, [x0 - W / 2 - .02 + i * (W + .04) / 8, .04 + H + .036 + HR / 2, s * (D / 2 + vuelo) / 2], [-s * (Math.PI / 2 - ang), 0, 0]);
  for (let i = 0; i < 9; i++) put(group, extrude([[-.008, 0], [.008, 0], [0, .02]], .004, 0), mMarmol, [x0 - W / 2 - .02 + i * (W + .04) / 8, .04 + H + .03, s * (D / 2 + vuelo + .002)]);
});
put(group, rbox(W + .1, .02, .03, .006, 1), mTeja2, [x0, .04 + H + .03 + HR, 0]);
mirror(s => put(group, extrude([[-(D / 2 + vuelo), 0], [D / 2 + vuelo, 0], [0, HR]], .01, 0), mCal, [x0 + s * (W / 2 + .035), .04 + H + .02, 0], [0, Math.PI / 2, 0]));
// pórtico: dos columnas dóricas, puerta del color del jugador y ventanas con postigos
mirror(s => put(group, lathe([[0, 0], [.02, 0], [.018, .2], [.026, .21], [.026, .225], [0, .225]], seg), mMarmol, [x0 + s * .09, .04, D / 2 + .07]));
put(group, rbox(.26, .02, .1, .004, 1), mMarmol, [x0, .04 + .235, D / 2 + .045]);
put(group, rbox(.11, .19, .02, .004, 1), mJug, [x0, .04 + .095, D / 2 + .006]);
put(group, rbox(.002, .18, .022, .001, 1), mOscuro, [x0, .04 + .095, D / 2 + .008]);
mirror(s => {
  put(group, rbox(.05, .06, .02, .003, 1), mOscuro, [x0 + s * .17, .04 + .2, D / 2 + .003]);
  mirror(k => put(group, rbox(.024, .062, .008, .002, 1), mJug, [x0 + s * .17 + k * .04, .04 + .2, D / 2 + .008]));
});
// terraza con pérgola: cuatro postes, vigas y toldo del color del jugador
const px = x0 + W / 2 + .14, pz = .06, PW = .22, PD = .34, PH = .26;
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(group, lathe([[0, 0], [.012, 0], [.01, PH], [0, PH]], seg), mMarmol, [px + sx * PW / 2, .04, pz + sz * PD / 2]);
mirror(s => put(group, rbox(.012, .014, PD + .04, .002, 1), mMadera, [px + s * PW / 2, .04 + PH + .007, pz]));
for (let i = 0; i < 5; i++) put(group, rbox(PW + .04, .01, .01, .002, 1), mMadera, [px, .04 + PH + .018, pz - PD / 2 + i * PD / 4]);
const tela = new THREE.PlaneGeometry(PW + .02, PD * .7, 6, 6); tela.rotateX(-Math.PI / 2);
const P = tela.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / (PW / 2); P.setY(i, -.01 * (1 - x * x)); }
tela.computeVertexNormals();
put(group, tela, mToldo, [px, .04 + PH + .025, pz + .04]);
// ánforas y olivo
const anf = lathe([[0, 0], [.005, 0], [.016, .02], [.022, .05], [.018, .08], [.008, .09], [.009, .11], [0, .11]], 10);
for (const [dx, dz] of [[-.05, .16], [-.02, .19], [.05, -.12]]) put(group, anf, mBarro, [px + dx, .04, pz + dz]);
const ox = x0 - W / 2 - .1, oz = .14;
put(group, jitter(lathe([[0, 0], [.022, 0], [.018, .08], [.024, .14], [.012, .18], [0, .18]], 7), .006, 2), mTronco, [ox, .04, oz], [0, 0, .12]);
for (let k = 0; k < 6; k++) { const a = k * 1.05; put(group, jitter(new THREE.IcosahedronGeometry(.05 + (k % 2) * .012, 0), .01, k), k % 2 ? mOlivo : mOlivo2, [ox + .02 + Math.cos(a) * .05, .04 + .22 + (k % 3) * .025, oz + Math.sin(a) * .05], [0, 0, 0], [1, .7, 1]); }
return group;
