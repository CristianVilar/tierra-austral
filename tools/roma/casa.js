// Pueblo romano — domus pequeña: muros estucados, franja pompeyana y puerta del color del jugador,
// techo de tejas con abertura central (compluvium) sobre el atrio, pórtico de dos columnas y un ciprés.
const {THREE, mat, put, rbox, lathe, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 6 + 4 * K.D;
const mEstuco = mat(0xeadcc0, {r: .9}), mZocalo = mat(0xb8a98c, {r: .95}), mTeja = mat(0xb5563a, {r: .8}), mTeja2 = mat(0x9c4630, {r: .8});
const mJug = mat(0xb33a2c, {r: .6}), mOscuro = mat(0x2a1d14, {r: .9}), mAgua = mat(0x4f9fc7, {r: .2, m: .1}), mMarmol = mat(0xf3efe6, {r: .5});
const mCipres = mat(0x2f5a2c, {r: .95}), mTronco = mat(0x5a4030, {r: .9});
group.userData.setColorJugador = c => { mJug.color.set(c); };
const W = .72, D = .58, H = .36;
// zócalo de piedra y muros
put(group, rbox(W + .06, .05, D + .06, .01, 1), mZocalo, [0, .025, 0]);
put(group, rbox(W, H, D, .012, 2), mEstuco, [0, .05 + H / 2, 0]);
// franja pompeyana alrededor de la casa (color del jugador) y friso blanco
put(group, rbox(W + .008, .07, D + .008, .006, 1), mJug, [0, .05 + .085, 0]);
put(group, rbox(W + .012, .02, D + .012, .004, 1), mMarmol, [0, .05 + H - .01, 0]);
// puerta del color del jugador con marco de mármol y ventanitas altas
put(group, rbox(.16, .22, .02, .006, 1), mMarmol, [0, .05 + .11, D / 2 + .005]);
put(group, rbox(.12, .19, .02, .004, 1), mJug, [0, .05 + .095, D / 2 + .012]);
mirror(s => put(group, rbox(.06, .05, .02, .003, 1), mOscuro, [s * .24, .05 + .26, D / 2 + .004]));
mirror(s => put(group, rbox(.02, .05, .06, .003, 1), mOscuro, [s * (W / 2 + .004), .05 + .26, 0]));
// pórtico: dos columnas y frontón pequeño
mirror(s => {
  put(group, lathe([[0, 0], [.024, 0], [.024, .01], [.018, .02], [.016, .23], [.022, .24], [.026, .25], [0, .25]], seg), mMarmol, [s * .11, .05, D / 2 + .07]);
});
put(group, rbox(.3, .025, .1, .005, 1), mMarmol, [0, .05 + .262, D / 2 + .045]);
put(group, (() => { const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.16, 0), new THREE.Vector2(.16, 0), new THREE.Vector2(0, .07)]), {depth: .1, bevelEnabled: false}); g.translate(0, 0, -.05); return g; })(), mTeja, [0, .05 + .274, D / 2 + .045]);
// techo de cuatro aguas hacia adentro: tronco de pirámide con la abertura del atrio
const y0 = .05 + H;
const techo = new THREE.CylinderGeometry(.27, .53, .16, 4, 1, true);
techo.rotateY(Math.PI / 4);
put(group, techo, mTeja, [0, y0 + .08, 0], [0, 0, 0], [1, 1, (D + .1) / (W + .1)]);
// borde del compluvium (color del jugador, se ve desde arriba), su hueco y el agua del impluvium
const kz = (D + .1) / (W + .1);
put(group, rbox(.4, .03, .4 * kz, .008, 1), mJug, [0, y0 + .162, 0]);
put(group, rbox(.3, .02, .3 * kz, .004, 1), mTeja2, [0, y0 + .168, 0]);
put(group, rbox(.22, .012, .22 * kz, .003, 1), mOscuro, [0, y0 + .172, 0]);
put(group, rbox(.15, .01, .15 * kz, .002, 1), mAgua, [0, y0 + .174, 0]);
// ciprés junto a la casa
put(group, lathe([[0, 0], [.012, 0], [.012, .05], [0, .05]], 6), mTronco, [-.42, 0, .18]);
put(group, jitter(lathe([[0, 0], [.055, .02], [.06, .12], [.045, .3], [.02, .44], [0, .5]], 8), .006, 3), mCipres, [-.42, .04, .18]);
return group;
