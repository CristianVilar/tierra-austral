// Sendero mapuche — rastro de tierra apisonada entre pasto, con piedras sueltas y matas de coligüe en los bordes, y dos
// varas con lazos tejidos del color del jugador que marcan el camino. Largo 0,74 sobre X, base en y=0.
const {THREE, mat, put, rbox, jitter, mirror} = K;
const group = new THREE.Group();
const L = .74, A = .17;
const mPasto = mat(0x6f9a46, {r: 1}), mTierra = mat(0x8a6c48, {r: 1}), mTierra2 = mat(0x9c7c54, {r: 1}), mPiedra = mat(0x8f8a80, {r: .95});
const mColigue = mat(0x9aa452, {r: .95}), mPalo = mat(0x6b4c30, {r: .95}), mBlanco = mat(0xe8e0cc, {r: .9});
const mJug = mat(0xb33a2c, {r: .8});
group.userData.setColorJugador = c => { mJug.color.set(c); };
put(group, rbox(L + .02, .012, A + .06, .005, 1), mPasto, [0, .006, 0]);
// huella de tierra serpenteante, armada con tramos cortos
for (let i = 0; i < 9; i++) { const x = -L / 2 + (i + .5) * L / 9, z = .018 * Math.sin(i * 1.1);
  put(group, jitter(rbox(L / 9 + .02, .01, A * .62, .02, 1), .003, i), i % 2 ? mTierra : mTierra2, [x, .015, z], [0, .12 * Math.cos(i * 1.1), 0]); }
// piedras sueltas
for (let i = 0; i < 9; i++) put(group, jitter(new THREE.IcosahedronGeometry(.011 + (i % 3) * .004, 0), .003, i + 20), mPiedra, [-L / 2 + .05 + i * .08, .022, ((i * 53) % 9 - 4) * .012]);
// matas de coligüe en los bordes
const mata = (x, z, s) => { for (let k = 0; k < 5; k++) put(group, new THREE.CylinderGeometry(.002, .003, .09 * s, 4), mColigue, [x + (k - 2) * .006, .012 + .045 * s, z], [(k - 2) * .12, 0, (k % 2 ? 1 : -1) * .1]); };
mata(-.22, A / 2 + .02, 1); mata(.1, -(A / 2 + .02), .9); mata(.3, A / 2 + .02, .8);
// dos varas con lazos tejidos del color del jugador en las puntas, en lados opuestos
const vara = (x, z) => { put(group, new THREE.CylinderGeometry(.005, .006, .12, 6), mPalo, [x, .07, z]);
  for (let k = 0; k < 3; k++) put(group, rbox(.016, .022, .016, .003, 1), k === 1 ? mBlanco : mJug, [x, .085 + k * .022, z]); };
vara(-L / 2 + .06, -(A / 2 + .015)); vara(L / 2 - .06, A / 2 + .015);
return group;
