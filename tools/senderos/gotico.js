// Sendero gótico — calzada de pizarra sobre arcos ojivales, con pretil oscuro, faroles y gallardetes del color del jugador
const {THREE, mat, put, rbox, extrude, jitter, rng, mirror} = K;
const group = new THREE.Group();
const L = 0.74, W = .18, r = rng(13);
const mPiedra = mat(0x5e5a63, {r: .95}), mPiedra2 = mat(0x47444c, {r: .95}), mLosa = mat(0x3c3f47, {r: .9});
const mHierro = mat(0x1d1d22, {m: .7, r: .35}), mTrim = mat(0xcc3333, {r: .6});              // color del jugador
const mVidrio = mat(0xffb85c, {r: .3});
if (mVidrio.emissive) { mVidrio.emissive.set(0xff9a30); mVidrio.emissiveIntensity = .7; }
group.userData.setColorJugador = c => { mTrim.color.set(c); };

const H = .05;
// cuerpo de la calzada con tres arcos ojivales en cada costado
const sil = [[-L / 2, 0]];
const arcos = 3, wa = .11, xs = [-.22, 0, .22];
for (const xc of xs) {
  sil.push([xc - wa / 2, 0]);
  for (let i = 1; i < 6; i++) { const t = i / 6, a = Math.PI * t; sil.push([xc - wa / 2 + wa * t, Math.min(H - .012, Math.sin(a) ** .6 * (H - .014))]); }
  sil.push([xc + wa / 2, 0]);
}
sil.push([L / 2, 0], [L / 2, H], [-L / 2, H]);
put(group, extrude(sil, W, 0), mPiedra, [0, 0, 0]);
// losas de pizarra irregulares
for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) {
  const x = -L / 2 + .045 + i * (L - .09) / 7 + (k ? .02 : 0);
  put(group, jitter(rbox(.08, .008, .058, .003, 1), .002, i * 3 + k), (i + k) % 2 ? mLosa : mPiedra2, [x, H + .004, (k - .5) * .064]);
}
// pretiles con remate del color del jugador
mirror(s => {
  const z = s * (W / 2 - .012);
  put(group, rbox(L, .032, .022, .003, 1), mPiedra2, [0, H + .016, z]);
  put(group, rbox(L + .004, .008, .028, .002, 1), mTrim, [0, H + .035, z]);
  for (let i = 0; i < 6; i++) put(group, new THREE.ConeGeometry(.005, .03, 4), mHierro, [-L / 2 + .07 + i * (L - .14) / 5, H + .052, z]);   // puntas de hierro
});
// faroles en dos esquinas opuestas con gallardete
for (const [sx, sz] of [[-1, 1], [1, -1]]) {
  const x = sx * (L / 2 - .02), z = sz * (W / 2 - .012);
  put(group, rbox(.03, .02, .03, .003, 1), mPiedra2, [x, H + .01, z]);
  put(group, new THREE.CylinderGeometry(.004, .005, .07, 6), mHierro, [x, H + .055, z]);
  put(group, rbox(.024, .026, .024, .003, 1), mVidrio, [x, H + .1, z]);
  put(group, new THREE.ConeGeometry(.019, .022, 4), mHierro, [x, H + .124, z], [0, Math.PI / 4, 0]);
  put(group, extrude([[0, 0], [.045, -.011], [0, -.022]], .002, 0), mTrim, [x, H + .082, z], [0, sz > 0 ? 0 : Math.PI, 0]);   // gallardete
}
return group;
