// Sendero gaucho — huella de carretas en la pampa: tierra con las dos rodadas marcadas, matas de paja brava en los
// bordes y un alambrado de postes de quebracho a un costado; mojones pintados del color del jugador en las puntas.
// Largo 0,74 sobre X, base en y=0.
const {THREE, mat, put, rbox, jitter, mirror} = K;
const group = new THREE.Group();
const L = .74, A = .17;
const mPasto = mat(0x8aa04e, {r: 1}), mTierra = mat(0x9c7a52, {r: 1}), mRodada = mat(0x6e5236, {r: 1}), mPaja = mat(0xc9b46a, {r: .95});
const mPoste = mat(0x5a4028, {r: .95}), mAlambre = mat(0x8a8a8a, {r: .4, m: .6}), mBlanco = mat(0xf2ede0, {r: .9});
const mJug = mat(0xb33a2c, {r: .6});
group.userData.setColorJugador = c => { mJug.color.set(c); };
put(group, rbox(L + .02, .012, A + .06, .005, 1), mPasto, [0, .006, 0]);
put(group, jitter(rbox(L, .01, A * .7, .02, 2), .003, 2), mTierra, [0, .014, 0]);
mirror(s => put(group, rbox(L, .006, .018, .003, 1), mRodada, [0, .02, s * .035]));   // las dos rodadas
put(group, rbox(L, .004, .02, .002, 1), mPasto, [0, .021, 0]);   // pasto entre las rodadas
// matas de paja brava
const mata = (x, z) => { for (let k = 0; k < 6; k++) put(group, new THREE.ConeGeometry(.006, .06, 4), mPaja, [x + (k % 3 - 1) * .008, .04, z + (k > 2 ? .006 : -.006)], [(k - 2.5) * .12, 0, (k % 2 ? 1 : -1) * .18]); };
mata(-.25, -(A / 2 + .01)); mata(.05, -(A / 2 + .015)); mata(.28, -(A / 2 + .01));
// alambrado del otro costado
const zA = A / 2 + .02;
for (let i = 0; i < 5; i++) put(group, new THREE.CylinderGeometry(.005, .006, .09, 5), mPoste, [-L / 2 + .07 + i * (L - .14) / 4, .055, zA]);
for (const yy of [.05, .08]) put(group, new THREE.CylinderGeometry(.0015, .0015, L - .14, 3), mAlambre, [0, yy, zA], [0, 0, Math.PI / 2]);
// mojones pintados en las puntas
const mojon = (x, z) => { put(group, rbox(.026, .06, .026, .004, 1), mBlanco, [x, .04, z]); put(group, rbox(.028, .022, .028, .004, 1), mJug, [x, .074, z]); };
mojon(-L / 2 + .04, -(A / 2 + .01)); mojon(L / 2 - .04, -(A / 2 + .01));
return group;
