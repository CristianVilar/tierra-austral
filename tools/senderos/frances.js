// Sendero francés — alameda de jardín: grava clara, bordillos de piedra, setos recortados y parterres del color del jugador
const {THREE, mat, put, rbox, lathe, jitter, rng, mirror} = K;
const group = new THREE.Group();
const L = 0.74, r = rng(5);
const mGrava = mat(0xe8dfca, {r: 1}), mBord = mat(0xf4f1ea, {r: .8});
const mBoj = mat(0x3f6e34, {r: .95}), mBoj2 = mat(0x527f3f, {r: .95});
const mFlor = mat(0xcc3333, {r: .8});                         // color del jugador
const mTierra = mat(0x6b5236, {r: 1}), mMaceta = mat(0xdcd6c8, {r: .75}), mHierro = mat(0x2b2f33, {m: .6, r: .4});
group.userData.setColorJugador = c => { mFlor.color.set(c); };

// paseo de grava clara con bordillos blancos
put(group, rbox(L + .04, .012, .11, .004, 1), mGrava, [0, .006, 0]);
mirror(s => put(group, rbox(L + .04, .02, .014, .004, 1), mBord, [0, .01, s * .062]));
// setos de boj recortados, con parterres de flores del color del jugador entre tramos
mirror(s => {
  const z = s * .108;
  put(group, rbox(L + .04, .01, .07, .004, 1), mTierra, [0, .005, z]);
  const tramos = 3, lt = (L - .02) / tramos;
  for (let i = 0; i < tramos; i++) {
    const x = -L / 2 + .01 + lt * (i + .5);
    put(group, rbox(lt * .52, .04, .05, .012, 2), i % 2 ? mBoj2 : mBoj, [x, .03, z]);
    if (i < tramos - 1) {                                       // parterre de flores entre setos
      const xf = x + lt / 2;
      put(group, rbox(lt * .42, .016, .05, .008, 1), mFlor, [xf, .014, z]);
      for (let k = 0; k < 4; k++) put(group, new THREE.IcosahedronGeometry(.008, 0), mFlor, [xf + (k - 1.5) * .018, .026, z + (k % 2 ? .012 : -.012)]);
    }
  }
});
// conos de boj en maceta en las cuatro puntas
mirror(sx => mirror(sz => {
  const x = sx * (L / 2 - .005), z = sz * .108;
  put(group, lathe([[0, 0], [.018, 0], [.024, .028], [0, .028]], 8), mMaceta, [x, 0, z]);
  put(group, lathe([[0, 0], [.022, 0], [.016, .03], [0, .07]], 8), mBoj, [x, .026, z]);
}));
// banco de hierro al centro de un lado
put(group, rbox(.08, .006, .02, .002, 1), mHierro, [0, .03, -.075]);
mirror(s => put(group, rbox(.006, .03, .02, .001, 1), mHierro, [s * .035, .015, -.075]));
return group;
