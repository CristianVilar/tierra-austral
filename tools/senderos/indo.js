// Sendero del Valle del Indo — calle de ladrillo cocido en espiga, con un canal de desagüe a un costado tapado con losas
// del color del jugador cada cierto tramo y una franja del color del jugador a lo largo del otro borde. Largo 0,74 sobre
// X, base en y=0.
const {THREE, mat, put, rbox, lathe, mirror} = K;
const group = new THREE.Group();
const L = .74, A = .13;
const mTierra = mat(0xa98a6a, {r: 1}), mLad = mat(0xb35a3a, {r: .95}), mLad2 = mat(0x9c4b30, {r: .95}), mLad3 = mat(0xc46a48, {r: .95});
const mAgua = mat(0x3f7f9a, {r: .2, m: .1}), mBarro = mat(0xc07a4a, {r: .85});
const mJug = mat(0xb33a2c, {r: .7});
group.userData.setColorJugador = c => { mJug.color.set(c); };
put(group, rbox(L + .02, .012, A + .09, .004, 1), mTierra, [0, .006, 0]);
put(group, rbox(L, .008, A, .002, 1), mLad2, [0, .016, 0]);
// ladrillos en espiga: filas alternando ±45°
const nx = 24, nz = 4, bw = .028, bd = .012;
for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
  const x = -L / 2 + (i + .5) * L / nx, z = -A / 2 + (j + .5) * A / nz;
  put(group, rbox(bw, .008, bd, .002, 1), (i + j) % 3 ? mLad : mLad3, [x, .023, z], [0, (i + j) % 2 ? Math.PI / 4 : -Math.PI / 4, 0]);
}
// canal de desagüe a un costado, con agua y tapas del color del jugador
const zc = A / 2 + .03;
mirror(s => put(group, rbox(L, .022, .01, .002, 1), mLad2, [0, .016, zc + s * .016]));
put(group, rbox(L, .004, .022, .001, 1), mAgua, [0, .012, zc]);
for (let i = 0; i < 4; i++) put(group, rbox(.07, .008, .044, .002, 1), mJug, [-L / 2 + .09 + i * (L - .18) / 3, .03, zc]);
// franja del color del jugador a lo largo del otro borde
put(group, rbox(L, .01, .012, .002, 1), mJug, [0, .022, -(A / 2 + .006)]);
// pozo de absorción en una punta y tinajas en la otra
put(group, lathe([[0, 0], [.028, 0], [.028, .03], [.02, .03], [.02, .004], [0, .004]], 12), mLad3, [L / 2 - .04, .01, zc + .04]);
const tin = lathe([[0, 0], [.012, 0], [.02, .026], [.015, .046], [.008, .05], [0, .05]], 10);
put(group, tin, mBarro, [-L / 2 + .05, .012, -(A / 2 + .035)]); put(group, tin, mBarro, [-L / 2 + .08, .012, -(A / 2 + .045)]);
return group;
