// Sendero chino (dinastía Qing) — calzada de losas con barandas bajas de mármol blanco y dos faroles de papel del
// color del jugador colgando de postes. Largo 0,74 sobre el eje X, base en y=0.
const {THREE, mat, put, rbox, lathe, mirror} = K;
const group = new THREE.Group();
const L = .74, A = .14;
const mBase = mat(0x8d8f8c, {r: .9}), mLosa = mat(0xb9b5ab, {r: .85}), mLosa2 = mat(0xa7a399, {r: .85}), mMarmol = mat(0xf2efe8, {r: .5});
const mMadera = mat(0x6e1f19, {r: .6}), mFarol = mat(0xb33a2c, {r: .6}), mOro = mat(0xd9a93b, {r: .4, m: .5}), mBorla = mat(0xf0c14a, {r: .7});
if (mFarol.emissive) { mFarol.emissive.set(0xb33a2c); mFarol.emissiveIntensity = .35; }
group.userData.setColorJugador = c => { mFarol.color.set(c); if (mFarol.emissive) mFarol.emissive.set(c); };
put(group, rbox(L + .02, .02, A + .07, .006, 1), mBase, [0, .01, 0]);
for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) put(group, rbox(L / 10 - .006, .008, A / 2 - .006, .002, 1), (i + j) & 1 ? mLosa : mLosa2, [-L / 2 + (i + .5) * L / 10, .024, (j - .5) * A / 2]);
// barandas de mármol: postes con remate redondo y pasamanos bajo
mirror(s => {
  const z = s * (A / 2 + .018), n = 7;
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + .04 + i * (L - .08) / (n - 1);
    put(group, rbox(.016, .05, .016, .003, 1), mMarmol, [x, .02 + .025, z]);
    put(group, new THREE.SphereGeometry(.011, 10, 8), mMarmol, [x, .02 + .056, z]);
  }
  put(group, rbox(L - .08, .012, .01, .003, 1), mMarmol, [0, .02 + .036, z]);
  put(group, rbox(L - .08, .008, .014, .002, 1), mMarmol, [0, .02 + .006, z]);
});
// dos postes con farol de papel colgando, en puntas opuestas
const farol = (x, s) => {
  const z = s * (A / 2 + .05);
  put(group, rbox(.03, .015, .03, .003, 1), mMarmol, [x, .0075, z]);
  put(group, new THREE.CylinderGeometry(.006, .007, .2, 6), mMadera, [x, .1, z]);
  put(group, new THREE.BoxGeometry(.006, .006, .06), mMadera, [x, .196, z - s * .03]);
  const zf = z - s * .055;
  put(group, new THREE.CylinderGeometry(.0015, .0015, .02, 4), mOro, [x, .186, zf]);
  put(group, lathe([[0, 0], [.014, .002], [.022, .02], [.022, .036], [.014, .054], [0, .056]], 12), mFarol, [x, .12, zf]);
  put(group, new THREE.CylinderGeometry(.01, .01, .006, 10), mOro, [x, .177, zf]);
  put(group, new THREE.CylinderGeometry(.01, .01, .006, 10), mOro, [x, .12, zf]);
  put(group, new THREE.CylinderGeometry(.003, .001, .03, 5), mBorla, [x, .1, zf]);
};
farol(-L / 2 + .06, 1); farol(L / 2 - .06, -1);
return group;
