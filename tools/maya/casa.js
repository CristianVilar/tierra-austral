// Pueblo maya — casa ovalada (na) de bajareque encalado sobre una plataforma baja de piedra, con techo alto de palma de
// guano. Color del jugador: franja pintada en la base de los muros, manta de la puerta y la cumbrera del techo.
// Al lado, una milpa (maíz) y un metate.
const {THREE, mat, put, rbox, lathe, jitter, rng, mirror} = K;
const group = new THREE.Group();
const r = rng(9), seg = 10 + 6 * K.D;
const mPiedra = mat(0xcfc6b1, {r: .95}), mCal = mat(0xf0eadb, {r: .9}), mPalma = mat(0xb89a52, {r: 1}), mPalma2 = mat(0x9c8040, {r: 1});
const mOscuro = mat(0x24190f, {r: .9}), mMaiz = mat(0x6f9a3c, {r: .95}), mMazorca = mat(0xe8c25a, {r: .8}), mTierra = mat(0x7a5a3c, {r: 1});
const mJug = mat(0xb33a2c, {r: .7}), mTela = mat(0xb33a2c, {r: .8, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
const ox = -.08;
// plataforma de piedra con escalón
put(group, rbox(.62, .05, .46, .012, 1), mPiedra, [ox, .025, 0]);
put(group, rbox(.16, .025, .06, .006, 1), mPiedra, [ox, .0125, .25]);
// muro ovalado (cilindro escalado) con franja del color del jugador abajo
const muro = new THREE.CylinderGeometry(.24, .24, .2, seg, 1);
put(group, muro, mCal, [ox, .05 + .1, 0], [0, 0, 0], [1.25, 1, .78]);
put(group, new THREE.CylinderGeometry(.242, .242, .04, seg, 1), mJug, [ox, .05 + .03, 0], [0, 0, 0], [1.25, 1, .78]);
// puerta con manta del color del jugador
put(group, rbox(.08, .14, .02, .004, 1), mOscuro, [ox, .05 + .07, .18]);
const manta = new THREE.PlaneGeometry(.09, .11, 1, 3); manta.translate(0, -.055, 0);
put(group, manta, mTela, [ox, .05 + .145, .195]);
// techo alto de palma: casco ovalado muy empinado con capas de mechones
const techo = lathe([[0, 0], [.3, 0], [.26, .06], [.17, .2], [.08, .3], [0, .33]], seg);
put(group, jitter(techo, .006, 4), mPalma, [ox, .05 + .19, 0], [0, 0, 0], [1.25, 1, .78]);
for (let k = 0; k < 3; k++) { const rr = .29 - k * .07, y = .02 + k * .085; put(group, new THREE.TorusGeometry(rr, .012, 4, seg), mPalma2, [ox, .05 + .19 + y, 0], [Math.PI / 2, 0, 0], [1.25, .78, 1]); }
// cumbrera del color del jugador con amarres
put(group, rbox(.2, .03, .04, .012, 2), mJug, [ox, .05 + .19 + .32, 0]);
mirror(s => put(group, new THREE.ConeGeometry(.02, .05, 6), mPalma2, [ox + s * .1, .05 + .19 + .34, 0], [0, 0, s * -.6]));
// milpa al costado: matas de maíz en surcos y un metate
const mx = .28, mz = .02;
put(group, rbox(.2, .015, .34, .006, 1), mTierra, [mx, .0075, mz]);
for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
  const x = mx - .05 + i * .1, z = mz - .12 + j * .08;
  put(group, new THREE.CylinderGeometry(.004, .006, .16, 5), mMaiz, [x, .09, z]);
  for (let h = 0; h < 3; h++) put(group, new THREE.BoxGeometry(.06, .003, .014), mMaiz, [x, .06 + h * .035, z], [0, h * 1.7 + j, .5]);
  put(group, new THREE.CapsuleGeometry(.007, .02, 2, 6), mMazorca, [x + .01, .11, z], [0, 0, .4]);
}
put(group, rbox(.07, .025, .045, .008, 1), mPiedra, [ox + .2, .0625, .16]);
return group;
