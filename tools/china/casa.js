// Pueblo chino (dinastía Qing) — casa de patio pequeña: muros de ladrillo gris, dos columnas rojas en la entrada,
// puerta lacada, ventanas de celosía y techo de tejas con aleros curvos levantados en las puntas (tejas del color del jugador).
const {THREE, mat, put, rbox, lathe, mirror} = K;
const group = new THREE.Group();
const seg = 6 + 4 * K.D;
const mGris = mat(0x8d8f8c, {r: .9}), mGris2 = mat(0x6f716f, {r: .9}), mRojo = mat(0x9e2a22, {r: .55}), mOscuro = mat(0x2a1d14, {r: .9});
const mTeja = mat(0xb33a2c, {r: .55}), mCumbrera = mat(0x3c3f44, {r: .6}), mPapel = mat(0xf2e6c8, {r: .7}), mPiedra = mat(0xb9b2a4, {r: .9});
group.userData.setColorJugador = c => { mTeja.color.set(c); };
// techo de aleros curvos: perfil cóncavo extruido a lo largo y puntas levantadas
function techoCurvo(largo, vuelo, alto, grosor, curl) {
  const pts = [], n = 10;
  for (let i = 0; i <= n; i++) { const t = i / n, z = -vuelo + 2 * vuelo * t, u = Math.abs(z) / vuelo; pts.push([z, alto * Math.pow(1 - u, 1.6)]); }
  for (let i = n; i >= 0; i--) { const [z, y] = pts[i]; pts.push([z, y - grosor]); }
  const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(sh, {depth: largo, bevelEnabled: false, steps: 8});
  g.translate(0, 0, -largo / 2); g.rotateY(Math.PI / 2);          // largo sobre X, vuelo sobre Z
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)) / (largo / 2), z = Math.abs(P.getZ(i)) / vuelo; P.setY(i, P.getY(i) + curl * Math.pow(x, 4) * Math.pow(z, 2)); }
  g.computeVertexNormals(); return g;
}
const W = .62, D = .42, H = .3;
put(group, rbox(W + .1, .04, D + .12, .008, 1), mPiedra, [0, .02, .01]);
put(group, rbox(W, H, D, .008, 1), mGris, [0, .04 + H / 2, 0]);
for (let k = 1; k < 6; k++) put(group, new THREE.BoxGeometry(W + .002, .003, D + .002), mGris2, [0, .04 + k * H / 6, 0]);
// fachada: dos columnas rojas, puerta lacada y ventanas de celosía
mirror(s => put(group, lathe([[0, 0], [.018, 0], [.016, .01], [.016, H - .01], [.02, H], [0, H]], seg), mRojo, [s * .16, .04, D / 2 + .06]));
put(group, rbox(.4, .03, .08, .004, 1), mRojo, [0, .04 + H - .01, D / 2 + .04]);
put(group, rbox(.13, .21, .02, .004, 1), mRojo, [0, .04 + .105, D / 2 + .005]);
put(group, rbox(.004, .2, .022, .001, 1), mOscuro, [0, .04 + .105, D / 2 + .007]);
mirror(s => {
  put(group, rbox(.09, .09, .02, .003, 1), mRojo, [s * .2, .04 + .17, D / 2 + .004]);
  put(group, rbox(.07, .07, .02, .002, 1), mPapel, [s * .2, .04 + .17, D / 2 + .007]);
  for (let i = -1; i <= 1; i++) { put(group, new THREE.BoxGeometry(.004, .07, .004), mRojo, [s * .2 + i * .022, .04 + .17, D / 2 + .018]); put(group, new THREE.BoxGeometry(.07, .004, .004), mRojo, [s * .2, .04 + .17 + i * .022, D / 2 + .018]); }
});
// techo: tejas del color del jugador, cumbrera gris y remates en las puntas
const yT = .04 + H;
put(group, techoCurvo(W + .16, D / 2 + .13, .2, .035, .07), mTeja, [0, yT, 0]);
put(group, rbox(W + .1, .04, .045, .01, 1), mCumbrera, [0, yT + .2, 0]);
mirror(s => put(group, rbox(.03, .06, .05, .008, 1), mCumbrera, [s * (W / 2 + .04), yT + .22, 0], [0, 0, s * .3]));
return group;
