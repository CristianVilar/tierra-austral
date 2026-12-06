// Sendero ruso — camino de tablones sobre troncos atravesados en el barro, con mojones de versta a rayas blancas y del
// color del jugador en las puntas y abedules. Largo 0,74 sobre el eje X, base en y=0.
const {THREE, mat, put, rbox, jitter, rng, mirror} = K;
const group = new THREE.Group();
const r = rng(31), L = .74, A = .15;
const mBarro = mat(0x5e4a36, {r: 1}), mTronco = mat(0x7a5a38, {r: .9}), mTabla = mat(0x9a7a52, {r: .9}), mTabla2 = mat(0x86683f, {r: .9});
const mBlanco = mat(0xf2efe6, {r: .8}), mAbedul = mat(0xece8dc, {r: .9}), mHoja = mat(0x7aa646, {r: .95}), mNegro = mat(0x2a2620, {r: .9});
const mJug = mat(0xb33a2c, {r: .6});
group.userData.setColorJugador = c => { mJug.color.set(c); };
put(group, jitter(rbox(L + .04, .01, A + .1, .006, 2), .003, 2), mBarro, [0, .005, 0]);
// troncos durmientes y tablones encima
for (let i = 0; i < 6; i++) put(group, new THREE.CylinderGeometry(.01, .01, A + .04, 6), mTronco, [-L / 2 + .05 + i * (L - .1) / 5, .02, 0], [Math.PI / 2, 0, 0]);
for (let i = 0; i < 16; i++) put(group, rbox(L / 16 - .006, .012, A, .002, 1), i % 2 ? mTabla : mTabla2, [-L / 2 + (i + .5) * L / 16, .036, (r() - .5) * .01], [0, (r() - .5) * .04, 0]);
// mojones de versta: poste a rayas blanco y color del jugador con una tablilla
const versta = (x, z) => {
  put(group, rbox(.03, .015, .03, .003, 1), mTronco, [x, .0075, z]);
  for (let i = 0; i < 6; i++) put(group, rbox(.02, .025, .02, .002, 1), i % 2 ? mJug : mBlanco, [x, .015 + .0125 + i * .025, z]);
  put(group, rbox(.04, .025, .006, .002, 1), mBlanco, [x, .14, z + .014]);
  put(group, rbox(.03, .006, .004, .001, 1), mNegro, [x, .14, z + .018]);
};
versta(-L / 2 + .04, A / 2 + .045); versta(L / 2 - .04, -(A / 2 + .045));
// abedules a los costados
const abedul = (x, z) => {
  put(group, new THREE.CylinderGeometry(.008, .011, .2, 6), mAbedul, [x, .1, z]);
  for (let i = 0; i < 3; i++) put(group, rbox(.018, .004, .018, .001, 1), mNegro, [x, .05 + i * .05, z]);
  put(group, jitter(new THREE.IcosahedronGeometry(.045, 0), .01, (x * 77) | 0), mHoja, [x, .22, z], [0, 0, 0], [1, 1.2, 1]);
};
abedul(.12, A / 2 + .07); abedul(-.2, -(A / 2 + .07));
return group;
