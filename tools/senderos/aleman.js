// Sendero alemán — pasarela de entramado (Fachwerk) con pretiles encalados y portales techados del color del jugador
const {THREE, mat, put, rbox, extrude, mirror} = K;
const group = new THREE.Group();
const L = 0.74, W = .17;
const mMadera = mat(0x8a5a32, {r: .85}), mViga = mat(0x4a2e1a, {r: .85}), mBlanco = mat(0xf0ead8, {r: .9});
const mPiedra = mat(0x9b968c, {r: .95}), mTejado = mat(0xcc3333, {r: .65});     // tejados: color del jugador
const mTejaOsc = mat(0x991f1f, {r: .7});
group.userData.setColorJugador = c => {
  mTejado.color.set(c);
  mTejaOsc.color.set(c).multiplyScalar(.72);
};
// estribos de piedra y tablero de tablas
mirror(s => put(group, rbox(.07, .03, W + .03, .005, 1), mPiedra, [s * (L / 2 - .035), .015, 0]));
put(group, rbox(L, .014, W, .003, 1), mMadera, [0, .034, 0]);
for (let i = 0; i < 13; i++) put(group, new THREE.BoxGeometry(.004, .002, W * .96), mViga, [-L / 2 + .03 + i * (L - .06) / 12, .042, 0]);
// pretiles de entramado: antepecho encalado con cruces de San Andrés
const Y0 = .041, HP = .04, LP = L - .16, n = 4;
mirror(s => {
  const z = s * (W / 2 - .006);
  put(group, new THREE.BoxGeometry(LP, HP, .006), mBlanco, [0, Y0 + HP / 2, z]);
  put(group, rbox(LP + .01, .012, .02, .003, 1), mTejado, [0, Y0 + HP + .002, z]);           // pasamanos pintado (color del jugador)
  put(group, rbox(LP + .01, .008, .012, .002, 1), mViga, [0, Y0 + .004, z]);
  for (let i = 0; i <= n; i++) put(group, rbox(.01, HP, .012, .002, 1), mViga, [-LP / 2 + i * LP / n, Y0 + HP / 2, z]);
  for (let i = 0; i < n; i++) {
    const xc = -LP / 2 + (i + .5) * LP / n, w = LP / n, d = Math.hypot(w, HP);
    for (const a of [1, -1]) put(group, new THREE.BoxGeometry(d * .9, .005, .008), mViga, [xc, Y0 + HP / 2, z + s * .002], [0, 0, a * Math.atan2(HP, w)]);
  }
});
// portales techados en ambos extremos (tejado a dos aguas del color del jugador)
mirror(sx => {
  const x = sx * (L / 2 - .045), HPo = .085;
  mirror(sz => put(group, rbox(.014, HPo, .014, .002, 1), mViga, [x, Y0 + HPo / 2, sz * (W / 2 - .006)]));
  put(group, rbox(.016, .012, W + .01, .002, 1), mViga, [x, Y0 + HPo, 0]);
  mirror(sz => put(group, new THREE.BoxGeometry(.006, .04, .006), mViga, [x, Y0 + HPo - .02, sz * (W / 2 - .03)], [sz * .7, 0, 0]));   // jabalcones
  const yR = Y0 + HPo + .006, alto = .045, ancho = W / 2 + .025, ang = Math.atan2(alto, ancho), largo = Math.hypot(alto, ancho) + .006;
  mirror(sz => {
    put(group, rbox(.075, .01, largo, .003, 1), mTejado, [x, yR + alto / 2, sz * ancho / 2], [sz * ang, 0, 0]);
    for (let i = 0; i < 3; i++) put(group, new THREE.BoxGeometry(.077, .003, .005), mTejaOsc, [x, yR + alto * (i + 1) / 4 + .006, sz * ancho * (1 - (i + 1) / 4)], [sz * ang, 0, 0]);
  });
  mirror(e => put(group, extrude([[-W / 2 - .005, 0], [W / 2 + .005, 0], [0, alto - .002]], .006, 0), mBlanco, [x + e * .03, yR, 0], [0, Math.PI / 2, 0]));
  put(group, rbox(.08, .008, .012, .003, 1), mViga, [x, yR + alto + .003, 0]);
});
return group;
