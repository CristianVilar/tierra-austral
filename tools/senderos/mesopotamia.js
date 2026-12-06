// Sendero mesopotámico — vía procesional de Babilonia: losas claras entre dos muros bajos de ladrillo vidriado del color
// del jugador, con leones dorados en relieve en la cara que mira al camino. Largo 0,74 sobre X, base en y=0.
const {THREE, mat, put, rbox, extrude, mirror} = K;
const group = new THREE.Group();
const L = .74, A = .14, HM = .06, E = .022;
const mTierra = mat(0xb8a07c, {r: 1}), mLosa = mat(0xe8dcc0, {r: .85}), mLosa2 = mat(0xd8caa8, {r: .85}), mBetun = mat(0x3a2c22, {r: .9});
const mOro = mat(0xe0b040, {r: .3, m: .7}), mCrema = mat(0xf0e6cc, {r: .7}), mAdobe = mat(0x9a7650, {r: 1});
const mJug = mat(0xb33a2c, {r: .3, m: .2});   // ladrillo vidriado
group.userData.setColorJugador = c => { mJug.color.set(c); };
put(group, rbox(L + .02, .012, A + 2 * E + .03, .004, 1), mTierra, [0, .006, 0]);
for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) put(group, rbox(L / 10 - .006, .01, A / 2 - .006, .002, 1), (i + j) & 1 ? mLosa : mLosa2, [-L / 2 + (i + .5) * L / 10, .016, (j - .5) * A / 2]);
put(group, rbox(L, .004, .006, .001, 1), mBetun, [0, .02, 0]);
// leones caminando (silueta)
const leon = extrude([[0, 0], [.012, 0], [.012, .008], [.03, .008], [.03, 0], [.04, 0], [.04, .014], [.048, .018], [.05, .026], [.04, .028], [.034, .02], [.01, .02], [.004, .024], [0, .02]], .003, 0);
mirror(s => {
  const z = s * (A / 2 + E / 2);
  put(group, rbox(L, HM, E, .003, 1), mJug, [0, HM / 2 + .01, z]);
  put(group, rbox(L + .004, .008, E + .006, .002, 1), mCrema, [0, HM + .012, z]);                // remate claro
  put(group, rbox(L + .002, .006, E + .002, .002, 1), mCrema, [0, .02, z]);                       // zócalo con rosetas
  for (let i = 0; i < 12; i++) put(group, new THREE.CylinderGeometry(.003, .003, .002, 6), mCrema, [-L / 2 + .03 + i * (L - .06) / 11, .025, z - s * (E / 2 + .001)], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const x = -L / 2 + .07 + i * (L - .14) / 3;
    put(group, leon, mOro, [s > 0 ? x - .025 : x + .025, .026, z - s * (E / 2 + .002)], [0, s > 0 ? 0 : Math.PI, 0]);
  }
  mirror(k => put(group, rbox(.03, HM + .02, E + .01, .003, 1), mAdobe, [k * (L / 2 - .015), (HM + .02) / 2 + .01, z]));   // pilares en las puntas
});
return group;
