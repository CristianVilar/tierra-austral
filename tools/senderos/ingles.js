// Sendero inglés — camino de campiña con muros de piedra seca y remate del color del jugador. Largo 0,74 (eje X), base en y=0
const {THREE, mat, put, rbox, extrude, jitter, rng, mirror} = K;
const group = new THREE.Group();
const r = rng(21);
const L = 0.74;
const mGrava = mat(0xb8a98a, {r: 1}), mGravaOsc = mat(0x8f8168, {r: 1});
const mPiedra = mat(0x9a958c, {r: .95}), mPiedra2 = mat(0x7e7a72, {r: .95});
const mRemate = mat(0xcc3333, {r: .7});                       // color del jugador
const mSeto = mat(0x4f7d3a, {r: 1}), mSeto2 = mat(0x6a9a46, {r: 1});
group.userData.setColorJugador = c => { mRemate.color.set(c); };

// lecho de grava con dos huellas
put(group, rbox(L + .08, .014, .2, .006, 1), mGrava, [0, .007, 0]);
mirror(s => put(group, rbox(L + .06, .006, .03, .003, 1), mGravaOsc, [0, .015, s * .05]));
for (let i = 0; i < 10; i++) {
  const g = jitter(new THREE.IcosahedronGeometry(.01 + r() * .006, 0), .003, i + 3);
  put(group, g, i % 2 ? mPiedra : mPiedra2, [-L / 2 + .04 + r() * (L - .08), .016, (r() - .5) * .08], [r() * 3, r() * 3, 0], [1, .5, 1]);
}
// muros de piedra seca a ambos lados, con remate de color
mirror(s => {
  const z = s * .118;
  put(group, rbox(L, .05, .045, .008, 1), mPiedra2, [0, .025, z]);
  for (let i = 0; i < 9; i++) {                                // piedras sueltas en la cara del muro
    const x = -L / 2 + .04 + i * (L - .08) / 8;
    put(group, jitter(new THREE.BoxGeometry(.06 + r() * .02, .022, .012), .004, 40 + i + (s > 0 ? 20 : 0)), i % 2 ? mPiedra : mPiedra2, [x, .018 + (i % 2) * .016, z + s * .022]);
  }
  put(group, rbox(L + .01, .018, .052, .006, 1), mRemate, [0, .058, z]);            // remate (color del jugador)
  // setos en las puntas
  mirror(e => put(group, jitter(new THREE.IcosahedronGeometry(.032, 1), .006, 9 + e + s), e > 0 ? mSeto : mSeto2, [e * (L / 2 + .015), .03, z], [0, 0, 0], [1, .9, 1]));
});
// letrero de camino en una punta
const mMadera = mat(0x6b4a2b, {r: .9}), mCartel = mat(0xe8dcc0, {r: .85});
put(group, rbox(.01, .1, .01, .002, 1), mMadera, [-L / 2 + .03, .05, -.075]);
put(group, rbox(.07, .02, .006, .002, 1), mCartel, [-L / 2 + .055, .088, -.075], [0, 0, .08]);
put(group, extrude([[0, 0], [.014, .01], [0, .02]], .006, 0), mCartel, [-L / 2 + .09, .081, -.075]);
return group;
