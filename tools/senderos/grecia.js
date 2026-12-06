// Sendero griego — camino de losas de mármol con bordes de greca (meandro) del color del jugador, hermas en las puntas
// y olivos en macetas. Largo 0,74 sobre el eje X, base en y=0.
const {THREE, mat, put, rbox, lathe, jitter, mirror} = K;
const group = new THREE.Group();
const L = .74, A = .15;
const mTierra = mat(0xb9a986, {r: 1}), mLosa = mat(0xece6d8, {r: .6}), mLosa2 = mat(0xdcd4c2, {r: .6}), mMarmol = mat(0xf6f2e8, {r: .45});
const mBarro = mat(0xc07040, {r: .8}), mOlivo = mat(0x7d8f55, {r: .95}), mTronco = mat(0x6e5a44, {r: 1});
const mJug = mat(0xb33a2c, {r: .6});
group.userData.setColorJugador = c => { mJug.color.set(c); };
put(group, rbox(L + .03, .016, A + .08, .006, 1), mTierra, [0, .008, 0]);
for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) put(group, rbox(L / 9 - .006, .01, A / 2 - .006, .002, 1), (i + j) & 1 ? mLosa : mLosa2, [-L / 2 + (i + .5) * L / 9, .021, (j - .5) * A / 2]);
// bordes con greca: franja continua y "dientes" alternados arriba/abajo
mirror(s => {
  const z = s * (A / 2 + .016);
  put(group, rbox(L, .012, .022, .003, 1), mMarmol, [0, .018, z]);
  put(group, rbox(L, .004, .004, .001, 1), mJug, [0, .025, z - s * .007]);
  const n = 18;
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + .5) * L / n;
    put(group, rbox(.004, .004, .014, .001, 1), mJug, [x - .008, .025, z]);
    put(group, rbox(.016, .004, .004, .001, 1), mJug, [x, .025, z + s * .007]);
    put(group, rbox(.004, .004, .008, .001, 1), mJug, [x + .008, .025, z + s * .003]);
  }
});
// hermas: pilar con busto en las dos puntas, en lados opuestos
const herma = (x, z) => {
  put(group, rbox(.04, .015, .04, .003, 1), mMarmol, [x, .0075, z]);
  put(group, rbox(.026, .11, .022, .003, 1), mMarmol, [x, .07, z]);
  put(group, new THREE.SphereGeometry(.018, 10, 8), mMarmol, [x, .14, z]);
  put(group, rbox(.03, .012, .024, .003, 1), mMarmol, [x, .12, z]);
  put(group, rbox(.028, .006, .024, .002, 1), mJug, [x, .1, z]);                       // cinta atada a la herma
};
herma(-L / 2 + .04, A / 2 + .055); herma(L / 2 - .04, -(A / 2 + .055));
// olivos en macetas
const olivo = (x, z) => {
  put(group, lathe([[0, 0], [.018, 0], [.024, .03], [.02, .034], [0, .034]], 10), mBarro, [x, 0, z]);
  put(group, new THREE.CylinderGeometry(.005, .007, .05, 5), mTronco, [x, .055, z]);
  put(group, jitter(new THREE.IcosahedronGeometry(.035, 0), .008, (x * 99) | 0), mOlivo, [x, .1, z], [0, 0, 0], [1, .8, 1]);
};
olivo(.08, A / 2 + .06); olivo(-.12, -(A / 2 + .06));
return group;
