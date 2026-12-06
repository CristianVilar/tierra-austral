// Castillo egipcio — gran pirámide: hiladas de sillares a la vista en la parte baja y revestimiento liso de piedra caliza
// arriba, con piramidión del color del jugador. Delante, el templo funerario con columnas, mástiles con banderas del color
// del jugador y dos obeliscos; a un costado, una pirámide de reina. Un muro bajo encierra el conjunto.
const {THREE, mat, put, rbox, lathe, extrude, mirror} = K;
const group = new THREE.Group();
const seg = 6 + 4 * K.D;
const mArenisca = mat(0xd4b47a, {r: .95}), mArenisca2 = mat(0xc29f63, {r: .95}), mCaliza = mat(0xf0e6cf, {r: .7}), mOscuro = mat(0x2a1d14, {r: .9});
const mMuro = mat(0xd9c08c, {r: .9}), mPatio = mat(0xe3cfa0, {r: 1}), mMadera = mat(0x6b4a2b, {r: .9}), mAzul = mat(0x2f5f8a, {r: .6}), mOro = mat(0xd9a93b, {r: .3, m: .7});
const mJug = mat(0xb33a2c, {r: .45, m: .25}), mPano = mat(0xb33a2c, {r: .7, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mPano.color.set(c); };
// recinto: losa de arena, patio y muro perimetral bajo con remate
put(group, rbox(1.0, .03, 1.0, .01, 1), mArenisca2, [0, .015, 0]);
put(group, rbox(.94, .008, .94, .003, 1), mPatio, [0, .034, 0]);
const Y = .038;
mirror(s => {
  put(group, rbox(.96, .06, .025, .004, 1), mMuro, [0, Y + .03, s * .48]);
  put(group, rbox(.025, .06, .96, .004, 1), mMuro, [s * .48, Y + .03, 0]);
});
put(group, rbox(.14, .07, .03, .004, 1), mPatio, [0, Y + .035, .48]);                                       // abertura de la entrada
// pirámide: base de .7, alto total .62. Hiladas escalonadas hasta 55 % y revestimiento liso arriba
const PB = .7, PH = .62, zc = -.08, hil = 14, corte = .55;
for (let i = 0; i < hil; i++) {
  const t0 = i / hil * corte, t1 = (i + 1) / hil * corte, w = PB * (1 - t0) - .004, h = PH * (t1 - t0);
  put(group, rbox(w, h + .002, w, .004, 1), i % 2 ? mArenisca : mArenisca2, [0, Y + PH * t0 + h / 2, zc]);
}
const resto = PB * (1 - corte), alto = PH * (1 - corte);
const cara = new THREE.CylinderGeometry(0, resto / Math.SQRT2 * 1.0, alto, 4, 1); cara.rotateY(Math.PI / 4);
put(group, cara, mCaliza, [0, Y + PH * corte + alto / 2, zc]);
// piramidión del color del jugador (con brillo metálico) y banda dorada
const pir = new THREE.ConeGeometry(.09 / Math.SQRT2 * 1.0, .075, 4); pir.rotateY(Math.PI / 4);
put(group, pir, mJug, [0, Y + PH - .075 / 2 + .002, zc]);
put(group, rbox(.098, .008, .098, .002, 1), mOro, [0, Y + PH - .075, zc]);
// entrada en la cara norte (frente) con dintel
put(group, rbox(.05, .05, .02, .003, 1), mOscuro, [0, Y + .2, zc + PB / 2 * (1 - .2 / PH) + .005], [-.6, 0, 0]);
// templo funerario delante: plataforma, columnas papiriformes, techo plano con friso azul y remate del color del jugador
const zt = .3;
put(group, rbox(.4, .03, .16, .006, 1), mCaliza, [0, Y + .015, zt]);
const col = lathe([[0, 0], [.02, 0], [.018, .02], [.016, .12], [.015, .14], [.028, .16], [.022, .17], [0, .17]], seg);
for (let i = 0; i < 6; i++) put(group, col, mArenisca, [-.15 + i * .06, Y + .03, zt + .05]);
put(group, rbox(.32, .17, .07, .006, 1), mArenisca, [0, Y + .03 + .085, zt - .04]);
put(group, rbox(.07, .12, .01, .002, 1), mOscuro, [0, Y + .03 + .06, zt - .002]);
put(group, rbox(.4, .025, .16, .004, 1), mArenisca2, [0, Y + .212, zt]);
put(group, rbox(.4, .012, .004, .001, 1), mAzul, [0, Y + .19, zt + .08]);
put(group, rbox(.42, .02, .17, .004, 1), mJug, [0, Y + .232, zt]);
// mástiles con banderas del color del jugador a ambos lados del templo
mirror(s => {
  const x = s * .23;
  put(group, new THREE.CylinderGeometry(.005, .007, .36, 6), mMadera, [x, Y + .18, zt + .06]);
  put(group, new THREE.SphereGeometry(.008, 8, 6), mOro, [x, Y + .365, zt + .06]);
  const g = new THREE.PlaneGeometry(.09, .045, 4, 1); g.translate(.045, 0, 0);
  const Q = g.attributes.position; for (let i = 0; i < Q.count; i++) Q.setZ(i, Math.sin(Q.getX(i) * 45) * .006);
  g.computeVertexNormals();
  put(group, g, mPano, [x, Y + .33, zt + .06], [0, s > 0 ? -.3 : Math.PI + .3, 0]);
});
// dos obeliscos frente a la entrada, con piramidión dorado
mirror(s => {
  const x = s * .13, z = .43;
  put(group, rbox(.05, .025, .05, .004, 1), mArenisca2, [x, Y + .012, z]);
  const f = new THREE.CylinderGeometry(.013 * Math.SQRT2, .02 * Math.SQRT2, .28, 4, 1); f.rotateY(Math.PI / 4);
  put(group, f, mCaliza, [x, Y + .025 + .14, z]);
  const p = new THREE.ConeGeometry(.013 * Math.SQRT2, .03, 4); p.rotateY(Math.PI / 4);
  put(group, p, mOro, [x, Y + .025 + .295, z]);
  for (let i = 0; i < 3; i++) put(group, new THREE.BoxGeometry(.008, .008, .003), mArenisca2, [x, Y + .1 + i * .05, z + .019]);
});
// pirámide de reina en la esquina, con remate del color del jugador
const qx = .33, qz = .27, QB = .2, QH = .18;
for (let i = 0; i < 5; i++) { const w = QB * (1 - i / 5 * .6), h = QH * .6 / 5; put(group, rbox(w, h + .002, w, .003, 1), i % 2 ? mArenisca : mArenisca2, [qx, Y + i * h + h / 2, qz]); }
const qtop = new THREE.CylinderGeometry(0, QB * .4 / Math.SQRT2, QH * .4, 4, 1); qtop.rotateY(Math.PI / 4);
put(group, qtop, mJug, [qx, Y + QH * .6 + QH * .2, qz]);
// calzada que une el templo con la entrada del recinto
put(group, rbox(.08, .01, .12, .002, 1), mCaliza, [0, Y + .005, .42]);
return group;
