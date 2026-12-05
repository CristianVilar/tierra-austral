// Sendero clásico (alternativa) — camino empedrado de aldea: adoquines redondeados, bordillos de madera del color del jugador,
// mojón de piedra en una punta y farol de madera en la otra. Largo 0,74 (eje X), base en y=0
const {THREE, mat, put, rbox, lathe, jitter, rng, mirror} = K;
const group = new THREE.Group();
const L = 0.74, r = rng(31);
const mTierra = mat(0x7a5c3a, {r: 1}), mTierra2 = mat(0x8e6c44, {r: 1});
const mPiedras = [mat(0xa59c8c, {r: .9}), mat(0x857d70, {r: .9}), mat(0xc2b69e, {r: .9}), mat(0x9c8a72, {r: .9})];
const mJunta = mat(0x5f5444, {r: 1});
const mBord = mat(0xcc3333, {r: .7});                          // bordillos: color del jugador
const mBordOsc = mat(0x8a2020, {r: .75});
const mEstaca = mat(0x4a3220, {r: .9}), mMadera = mat(0x6b4a2b, {r: .9});
const mPasto = mat(0x5f9440, {r: 1}), mPasto2 = mat(0x7aab4c, {r: 1});
const mFlor = mat(0xf4e27a, {r: .8}), mFlor2 = mat(0xffffff, {r: .8});
const mHierro = mat(0x2b2b30, {m: .6, r: .4});
const mLuz = mat(0xffc46b, {r: .3});
if (mLuz.emissive) { mLuz.emissive.set(0xffa53d); mLuz.emissiveIntensity = .8; }
group.userData.setColorJugador = c => {
  mBord.color.set(c);
  mBordOsc.color.set(c).multiplyScalar(.62);
};

// cama de tierra apisonada, un poco más ancha que el camino
put(group, rbox(L + .06, .012, .25, .006, 1), mTierra, [0, .006, 0]);
// junta oscura bajo los adoquines
put(group, rbox(L, .01, .15, .003, 1), mJunta, [0, .014, 0]);
// adoquines redondeados, en hiladas desplazadas (aparejo)
const filas = 4, ancho = .15, al = ancho / filas, lp = .052;
for (let f = 0; f < filas; f++) {
  const z = -ancho / 2 + al * (f + .5), off = f % 2 ? lp / 2 : 0;
  const n = Math.floor((L - off) / lp);
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + off + lp * (i + .5);
    if (x + lp / 2 > L / 2 + .001) continue;
    const w = lp - .008 - r() * .006, d = al - .008 - r() * .004, h = .01 + r() * .004;
    put(group, rbox(w, h, d, .0042, 2), mPiedras[(f * 7 + i * 3) % 4], [x + (r() - .5) * .004, .016 + h / 2, z + (r() - .5) * .003], [(r() - .5) * .08, (r() - .5) * .18, (r() - .5) * .08]);
  }
}
// bordillos de madera pintada (color del jugador) con estacas
mirror(s => {
  const z = s * .093;
  const tramos = 3, lt = (L + .01) / tramos;
  for (let t = 0; t < tramos; t++) {                                                   // tres vigas con juntas
    const xc = -L / 2 - .005 + lt * (t + .5);
    put(group, rbox(lt - .006, .026, .032, .007, 2), mBord, [xc, .025, z], [(t - 1) * .03, 0, 0]);
    for (const e of [-1, 1]) put(group, rbox(.006, .028, .036, .002, 1), mBordOsc, [xc + e * (lt / 2 - .012), .025, z]);   // zunchos
  }
  put(group, rbox(L + .012, .008, .038, .003, 1), mBordOsc, [0, .012, z]);           // asiento oscuro
  for (let i = 0; i < 4; i++) {                                                        // estacas por fuera, bajas
    const x = -L / 2 + lt * (i) - .005;
    put(group, lathe([[0, 0], [.007, 0], [.007, .03], [.004, .036], [0, .037]], 6), mEstaca, [Math.max(-L / 2 + .01, Math.min(L / 2 - .01, x)), .008, z + s * .022]);
  }
  // pasto y flores a lo largo del borde exterior
  for (let i = 0; i < 6; i++) {
    const x = -L / 2 + .06 + i * (L - .12) / 5 + (r() - .5) * .03;
    put(group, jitter(new THREE.IcosahedronGeometry(.016 + r() * .006, 0), .004, 70 + i + (s > 0 ? 9 : 0)), i % 2 ? mPasto : mPasto2, [x, .018, z + s * .036], [0, 0, 0], [1.3, .6, 1]);
    if (i % 2 === 0) put(group, new THREE.IcosahedronGeometry(.006, 0), i % 4 ? mFlor : mFlor2, [x + .008, .03, z + s * .04]);
  }
});
// mojón de piedra en una punta, con remate del color del jugador
{
  const x = -L / 2 + .02, z = .125;
  put(group, rbox(.05, .012, .05, .004, 1), mPiedras[1], [x, .006, z]);
  put(group, lathe([[0, 0], [.018, 0], [.017, .05], [.012, .062], [0, .066]], 8), mPiedras[2], [x, .012, z]);
  put(group, rbox(.03, .01, .006, .002, 1), mBord, [x, .045, z + .016]);
  put(group, new THREE.SphereGeometry(.009, 8, 6), mBord, [x, .082, z]);
}
// farol de madera en la otra punta
{
  const x = L / 2 - .02, z = -.125;
  put(group, rbox(.034, .012, .034, .004, 1), mPiedras[0], [x, .006, z]);
  put(group, rbox(.012, .13, .012, .002, 1), mMadera, [x, .075, z]);
  put(group, rbox(.05, .009, .009, .002, 1), mMadera, [x + .02, .136, z]);           // brazo
  put(group, new THREE.CylinderGeometry(.002, .002, .014, 4), mHierro, [x + .04, .125, z]);
  put(group, rbox(.022, .026, .022, .003, 1), mLuz, [x + .04, .104, z]);
  put(group, new THREE.ConeGeometry(.018, .016, 4), mBord, [x + .04, .124, z], [0, Math.PI / 4, 0]);   // sombrerete del farol
  put(group, rbox(.026, .004, .026, .001, 1), mHierro, [x + .04, .09, z]);
}
// mancha de tierra suelta junto a las puntas
mirror(s => put(group, jitter(new THREE.CylinderGeometry(.04, .045, .006, 7), .004, s > 0 ? 3 : 4), mTierra2, [s * (L / 2 + .012), .004, s * -.02]));
return group;
