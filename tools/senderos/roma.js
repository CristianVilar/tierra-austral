// Sendero romano — calzada de losas poligonales sobre un terraplén, con bordillos del color del jugador y un miliario.
// Largo 0,74 sobre el eje X (un lado de hexágono = 1), base en y=0.
const {THREE, mat, put, rbox, lathe, jitter, rng, mirror} = K;
const group = new THREE.Group();
const r = rng(41), L = .74, A = .17;
const mTierra = mat(0x8d7454, {r: 1}), mJunta = mat(0x5f5448, {r: 1});
const mLosas = [mat(0x9a978f, {r: .85}), mat(0x86837b, {r: .85}), mat(0xaaa69b, {r: .85})];
const mJug = mat(0xb33a2c, {r: .6}), mPiedra = mat(0xd8cfb9, {r: .8});
group.userData.setColorJugador = c => { mJug.color.set(c); };
// terraplén (agger) y lecho de juntas
put(group, rbox(L + .04, .02, A + .07, .008, 1), mTierra, [0, .01, 0]);
put(group, rbox(L, .012, A, .004, 1), mJunta, [0, .026, 0]);
// losas poligonales: prismas irregulares de 5 a 7 lados apenas abombados al centro
const cols = 11, filas = 3;
for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) {
  const x = -L / 2 + (i + .5) * L / cols + (r() - .5) * .012, z = -A / 2 + (j + .5) * A / filas + (r() - .5) * .01;
  const lados = 5 + Math.floor(r() * 3), rad = .03 + r() * .006;
  const g = jitter(new THREE.CylinderGeometry(rad, rad * 1.04, .012 + (j === 1 ? .004 : 0), lados), .003, i * 7 + j);
  put(group, g, mLosas[(i + j * 2) % 3], [x, .036, z], [0, r() * 3, 0], [1.05, 1, 1]);
}
// bordillos del color del jugador, en tramos con juntas
mirror(s => {
  const n = 6;
  for (let i = 0; i < n; i++) put(group, rbox(L / n - .006, .028, .022, .005, 1), mJug, [-L / 2 + (i + .5) * L / n, .036, s * (A / 2 + .013)]);
});
// miliario en una punta: columna con base y cimera del color del jugador
const x = L / 2 - .05, z = A / 2 + .06;
put(group, rbox(.06, .02, .06, .004, 1), mPiedra, [x, .01, z]);
put(group, lathe([[0, 0], [.022, 0], [.021, .1], [.019, .13], [0, .13]], 12), mPiedra, [x, .02, z]);
put(group, rbox(.05, .016, .05, .004, 1), mJug, [x, .158, z]);
return group;
