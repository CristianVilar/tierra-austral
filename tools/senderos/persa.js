// Sendero persa — camino de jardín (chahar bagh): un canal de agua al centro, con borde de azulejos del color del
// jugador, entre dos franjas de losas; una fuentecilla al medio y cipreses en las puntas. Largo 0,74 sobre X, base en y=0.
const {THREE, mat, put, rbox, lathe, jitter, mirror} = K;
const group = new THREE.Group();
const L = .74, A = .17, C = .04;
const mTierra = mat(0xc9b48c, {r: 1}), mLosa = mat(0xe6d9bd, {r: .8}), mLosa2 = mat(0xd6c7a6, {r: .8}), mAgua = mat(0x4fa7c8, {r: .15, m: .1});
const mCipres = mat(0x2f5a34, {r: 1}), mTronco = mat(0x5a4030, {r: 1}), mPasto = mat(0x7fa64e, {r: 1});
const mJug = mat(0xb33a2c, {r: .35, m: .15});   // azulejos vidriados
group.userData.setColorJugador = c => { mJug.color.set(c); };
put(group, rbox(L + .02, .014, A + .06, .005, 1), mTierra, [0, .007, 0]);
// franjas de losas a ambos lados del canal
mirror(s => { for (let i = 0; i < 8; i++) put(group, rbox(L / 8 - .006, .012, (A - C) / 2 - .02, .002, 1), i % 2 ? mLosa : mLosa2, [-L / 2 + (i + .5) * L / 8, .02, s * (C / 2 + .012 + (A - C) / 4 - .01)]); });
// canal: fondo de agua y bordes de azulejos del color del jugador
put(group, rbox(L, .01, C, .002, 1), mAgua, [0, .016, 0]);
mirror(s => put(group, rbox(L, .016, .012, .002, 1), mJug, [0, .02, s * (C / 2 + .006)]));
// fuentecilla al centro del canal
put(group, lathe([[0, 0], [.03, 0], [.03, .012], [.024, .012], [.024, .004], [0, .004]], 14), mJug, [0, .014, 0]);
put(group, new THREE.CylinderGeometry(.006, .008, .03, 8), mLosa, [0, .03, 0]);
put(group, new THREE.SphereGeometry(.01, 8, 6), mAgua, [0, .05, 0]);
// franjas de pasto en los bordes y cipreses en las dos puntas, en lados opuestos
mirror(s => put(group, rbox(L, .008, .025, .003, 1), mPasto, [0, .016, s * (A / 2 + .005)]));
const cipres = (x, z) => { put(group, new THREE.CylinderGeometry(.006, .008, .03, 6), mTronco, [x, .025, z]);
  put(group, jitter(lathe([[0, 0], [.028, .02], [.032, .06], [.02, .13], [0, .19]], 8), .005, (x * 97) | 0), mCipres, [x, .035, z]); };
cipres(-L / 2 + .05, A / 2 + .035); cipres(L / 2 - .05, -(A / 2 + .035));
return group;
