// Castillo egipcio — templo con pilono: dos torres trapezoidales con cornisa de gola del color del jugador,
// puerta central, mástiles con banderas del color del jugador, patio con columnas papiriformes, sala hipóstila y un obelisco con la punta del color del jugador.
const {THREE, mat, put, rbox, lathe, extrude, mirror} = K;
const group = new THREE.Group();
const seg = 6 + 4 * K.D;
const mPiedra = mat(0xd9bf8a, {r: .9}), mPiedra2 = mat(0xc4a670, {r: .9}), mOscuro = mat(0x2a1d14, {r: .9}), mMadera = mat(0x6b4a2b, {r: .9});
const mAzul = mat(0x2f5f8a, {r: .6}), mOro = mat(0xd9a93b, {r: .35, m: .6});
const mJug = mat(0xb33a2c, {r: .6}), mPano = mat(0xb33a2c, {r: .7, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mPano.color.set(c); };
put(group, rbox(1.0, .04, 1.0, .01, 1), mPiedra2, [0, .02, 0]);
// pilono: dos torres trapezoidales (más anchas abajo) con cornisa de gola
const zP = .3, HP = .66, B = .38, T = .25, Pf = .16;
mirror(s => {
  const x = s * .21;
  put(group, extrude([[-B / 2, 0], [B / 2, 0], [T / 2, HP], [-T / 2, HP]], Pf, 0), mPiedra, [x, .04, zP]);
  put(group, rbox(T + .05, .035, Pf + .05, .006, 1), mJug, [x, .04 + HP + .018, zP]);          // cornisa de gola: color del jugador
  put(group, rbox(T + .02, .012, Pf + .02, .003, 1), mAzul, [x, .04 + HP - .006, zP]);
  // relieves: dos franjas grabadas
  for (const y of [.18, .38]) put(group, new THREE.BoxGeometry(B * .7, .01, .004), mPiedra2, [x, .04 + y, zP + Pf / 2 + .002]);
  // mástiles con banderas del color del jugador
  for (const dx of [-.06, .06]) {
    put(group, new THREE.CylinderGeometry(.006, .008, HP + .14, 6), mMadera, [x + dx, .04 + (HP + .14) / 2, zP + Pf / 2 + .014]);
    const g = new THREE.PlaneGeometry(.11, .05, 4, 1); g.translate(.055, 0, 0);
    const Q = g.attributes.position; for (let i = 0; i < Q.count; i++) Q.setZ(i, Math.sin(Q.getX(i) * 40) * .006);
    g.computeVertexNormals();
    put(group, g, mPano, [x + dx, .04 + HP + .1, zP + Pf / 2 + .014], [0, s * .25, 0]);
  }
});
// puerta entre las torres
put(group, rbox(.12, .4, Pf - .02, .006, 1), mPiedra, [0, .04 + .2, zP]);
put(group, rbox(.16, .04, Pf, .006, 1), mPiedra2, [0, .04 + .42, zP]);
put(group, rbox(.07, .28, .02, .003, 1), mOscuro, [0, .04 + .14, zP + Pf / 2 - .005]);
put(group, extrude([[-.05, 0], [.05, 0], [0, .03]], .01, 0), mOro, [0, .04 + .37, zP + Pf / 2 + .002]);   // disco solar alado (simplificado)
// patio con columnas papiriformes y muro perimetral bajo
mirror(s => put(group, rbox(.04, .16, .5, .006, 1), mPiedra, [s * .38, .04 + .08, -.03]));
const col = lathe([[0, 0], [.03, 0], [.028, .03], [.024, .2], [.022, .24], [.04, .27], [.032, .29], [0, .29]], seg);
for (const x of [-.24, -.08, .08, .24]) for (const z of [.12, -.04]) put(group, col, mPiedra, [x, .04, z]);
// sala hipóstila al fondo: bloque con techo plano y friso azul
put(group, rbox(.66, .22, .24, .008, 1), mPiedra, [0, .04 + .11, -.24]);
put(group, rbox(.7, .03, .28, .006, 1), mJug, [0, .04 + .235, -.24]);                 // remate de la sala: color del jugador
put(group, rbox(.66, .015, .005, .002, 1), mAzul, [0, .04 + .19, -.118]);
// obelisco delante, a un costado, con piramidión del color del jugador
const xo = .42, zo = .44;
put(group, rbox(.09, .04, .09, .006, 1), mPiedra2, [xo, .06, zo]);
const fuste = new THREE.CylinderGeometry(.022 * Math.SQRT2, .034 * Math.SQRT2, .52, 4, 1); fuste.rotateY(Math.PI / 4);
put(group, fuste, mPiedra, [xo, .08 + .26, zo]);
const punta = new THREE.ConeGeometry(.022 * Math.SQRT2, .05, 4); punta.rotateY(Math.PI / 4);
put(group, punta, mJug, [xo, .08 + .52 + .025, zo]);
for (let i = 0; i < 4; i++) put(group, new THREE.BoxGeometry(.012, .012, .004), mPiedra2, [xo, .2 + i * .08, zo + .031 - i * .002]);
return group;
