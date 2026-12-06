// Sendero azteca — calzada sobre el lago: camino de piedra con bordes del color del jugador y agua a ambos lados, un
// pequeño puente de madera desmontable al centro y una canoa del color del jugador amarrada. Largo 0,74 sobre el eje X.
const {THREE, mat, put, rbox, lathe, jitter, rng, mirror} = K;
const group = new THREE.Group();
const r = rng(13), L = .74, A = .13;
const mAgua = mat(0x4f9fc7, {r: .2, m: .1}), mPiedra = mat(0x9a8f7c, {r: .95}), mPiedra2 = mat(0x857b6a, {r: .95}), mLosa = mat(0xc9bea6, {r: .9});
const mMadera = mat(0x7a5634, {r: .9}), mTule = mat(0x6f8f3a, {r: .95});
const mJug = mat(0xb33a2c, {r: .6});
group.userData.setColorJugador = c => { mJug.color.set(c); };
put(group, rbox(L, .008, A + .16, .003, 1), mAgua, [0, .004, 0]);
// dos tramos de calzada de piedra con un hueco al centro cruzado por un puente de vigas
const hueco = .1, tramo = (L - hueco) / 2;
mirror(s => {
  const x = s * (hueco / 2 + tramo / 2);
  put(group, jitter(rbox(tramo, .035, A, .006, 1), .002, s > 0 ? 3 : 4), mPiedra, [x, .0175, 0]);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) put(group, rbox(tramo / 5 - .006, .008, A / 2 - .01, .002, 1), (i + j) & 1 ? mLosa : mPiedra2, [x - tramo / 2 + (i + .5) * tramo / 5, .038, (j - .5) * (A / 2 - .004)]);
  mirror(k => put(group, rbox(tramo, .014, .014, .003, 1), mJug, [x, .042, k * (A / 2 - .002)]));
});
for (let i = 0; i < 6; i++) put(group, rbox(.012, .01, A - .01, .002, 1), mMadera, [-hueco / 2 - .01 + i * (hueco + .02) / 5, .038, 0]);
mirror(k => put(group, rbox(hueco + .03, .012, .012, .002, 1), mMadera, [0, .03, k * (A / 2 - .01)]));
// tules en el agua y canoa amarrada a un poste
for (let k = 0; k < 6; k++) { const x = -.32 + k * .13, z = (k % 2 ? 1 : -1) * (A / 2 + .05); for (let i = 0; i < 3; i++) put(group, new THREE.CylinderGeometry(.002, .003, .05 + r() * .03, 4), mTule, [x + (i - 1) * .008, .03, z + (r() - .5) * .01], [(r() - .5) * .3, 0, (r() - .5) * .3]); }
put(group, new THREE.CylinderGeometry(.005, .006, .07, 5), mMadera, [.18, .035, A / 2 + .02]);
const canoa = lathe([[0, -.09], [.012, -.065], [.018, 0], [.012, .065], [0, .09]], 8);
put(group, canoa, mJug, [.18, .01, A / 2 + .055], [Math.PI / 2, 0, Math.PI / 2], [1, 1, .45]);
return group;
