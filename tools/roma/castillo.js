// Castillo romano — castrum: foso con puente frente a la puerta, muralla de sillares con almenas y camino de ronda, torres
// de esquina con ventanas y techo del color del jugador, puerta monumental de doble arco con dovelas y un águila dorada,
// y dentro el pretorio con columnata y frontón, dos barracones con tejado y un pozo. Estandartes del color del jugador.
const {THREE, mat, put, rbox, lathe, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 6 + 4 * K.D;
const mPiedra = mat(0xcdbf9f, {r: .9}), mPiedra2 = mat(0xb3a483, {r: .9}), mJunta = mat(0x9c8e70, {r: .95});
const mTeja = mat(0xb5563a, {r: .8}), mTeja2 = mat(0x9c4630, {r: .8}), mOscuro = mat(0x22180f, {r: .9}), mFoso = mat(0x5d4a30, {r: 1});
const mMarmol = mat(0xf1ece2, {r: .5}), mMadera = mat(0x5b4030, {r: .9}), mPatio = mat(0xc2b18c, {r: 1}), mEstuco = mat(0xe6d8bb, {r: .9});
const mOro = mat(0xd9a93b, {r: .3, m: .7}), mAgua = mat(0x4f9fc7, {r: .2, m: .1});
const mJug = mat(0xb33a2c, {r: .6}), mPano = mat(0xb33a2c, {r: .6, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mPano.color.set(c); };
const S = .86, HM = .26, E = .05, B = .04;        // lado y alto de la muralla, espesor, alto del terraplén
// foso alrededor y terraplén
put(group, rbox(1.08, .02, 1.08, .01, 1), mFoso, [0, .01, 0]);
put(group, rbox(S + .1, B, S + .1, .01, 1), mPiedra2, [0, .02 + B / 2, 0]);
const Y = .02 + B;
put(group, rbox(S - .02, .01, S - .02, .004, 1), mPatio, [0, Y + .005, 0]);
// muralla: cuatro paños con hiladas y juntas verticales alternadas (sillares)
const pano = (cx, cz, largo, rotY) => {
  const g = new THREE.Group(); g.position.set(cx, Y, cz); g.rotation.y = rotY; group.add(g);
  put(g, rbox(largo, HM, E, .004, 1), mPiedra, [0, HM / 2, 0]);
  const filas = 6;
  for (let f = 1; f < filas; f++) put(g, new THREE.BoxGeometry(largo + .002, .003, E + .004), mJunta, [0, f * HM / filas, 0]);
  for (let f = 0; f < filas; f++) for (let x = -largo / 2 + (f % 2 ? .05 : .025); x < largo / 2 - .01; x += .07) put(g, new THREE.BoxGeometry(.003, HM / filas - .004, E + .004), mJunta, [x, (f + .5) * HM / filas, 0]);
  // almenas exteriores y camino de ronda interior
  const n = Math.round(largo / .06);
  for (let i = 0; i < n; i++) put(g, rbox(.03, .035, .018, .003, 1), mPiedra, [-largo / 2 + (i + .5) * largo / n, HM + .017, E / 2 - .006]);
  put(g, rbox(largo, .012, .04, .003, 1), mMadera, [0, HM - .03, -E / 2 - .02]);
  return g;
};
pano(0, -(S / 2 - E / 2), S - .14, 0);
mirror(s => pano(s * (S / 2 - E / 2), 0, S - .14, Math.PI / 2));
mirror(s => pano(s * (S / 2 - .17) / 2 + s * .1, S / 2 - E / 2, (S - .14) / 2 - .13, 0));
// torres de esquina: ventanas, cornisa y techo a cuatro aguas del color del jugador
const HT = .44, TW = .15;
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
  const x = sx * (S / 2 - .03), z = sz * (S / 2 - .03);
  put(group, rbox(TW, HT, TW, .008, 1), mPiedra, [x, Y + HT / 2, z]);
  for (let f = 1; f < 9; f++) put(group, new THREE.BoxGeometry(TW + .003, .003, TW + .003), mJunta, [x, Y + f * HT / 9, z]);
  put(group, rbox(TW + .03, .022, TW + .03, .004, 1), mPiedra2, [x, Y + HT, z]);
  for (const [ax, az] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    put(group, rbox(ax ? .006 : .026, .045, az ? .006 : .026, .002, 1), mOscuro, [x + ax * (TW / 2 + .002), Y + HT - .09, z + az * (TW / 2 + .002)]);
    put(group, rbox(ax ? .006 : .026, .022, az ? .006 : .026, .002, 1), mOscuro, [x + ax * (TW / 2 + .002), Y + HT - .22, z + az * (TW / 2 + .002)]);
  }
  const t = new THREE.ConeGeometry(.13, .13, 4); t.rotateY(Math.PI / 4);
  put(group, t, mJug, [x, Y + HT + .076, z]);
  put(group, new THREE.SphereGeometry(.012, 8, 6), mOro, [x, Y + HT + .15, z]);
}
// puerta monumental: dos torres, doble arco con dovelas, ático y águila dorada
const zP = S / 2 - .02, HG = .4;
mirror(s => {
  put(group, rbox(.13, HG, .17, .008, 1), mPiedra, [s * .15, Y + HG / 2, zP]);
  for (let f = 1; f < 8; f++) put(group, new THREE.BoxGeometry(.133, .003, .173), mJunta, [s * .15, Y + f * HG / 8, zP]);
  put(group, rbox(.15, .022, .19, .004, 1), mPiedra2, [s * .15, Y + HG, zP]);
  for (let i = 0; i < 3; i++) put(group, rbox(.03, .035, .03, .003, 1), mPiedra, [s * .15 + (i - 1) * .05, Y + HG + .028, zP + .08]);
  put(group, rbox(.03, .045, .006, .002, 1), mOscuro, [s * .15, Y + HG - .09, zP + .088]);
});
put(group, rbox(.18, .3, .14, .006, 1), mPiedra, [0, Y + .15, zP]);
const arco = r => { const pts = [[-r, 0]]; for (let i = 0; i <= 10; i++) { const a = Math.PI - Math.PI * i / 10; pts.push([Math.cos(a) * r, .1 + Math.sin(a) * r]); } pts.push([r, 0]); return pts; };
mirror(s => {
  put(group, extrude(arco(.034), .02, 0), mOscuro, [s * .043, Y, zP + .063]);
  for (let i = 0; i < 7; i++) { const a = Math.PI * (i + .5) / 7; put(group, rbox(.012, .016, .01, .002, 1), mMarmol, [s * .043 + Math.cos(a) * .043, Y + .1 + Math.sin(a) * .043, zP + .072], [0, 0, a - Math.PI / 2]); }
});
put(group, rbox(.2, .05, .15, .004, 1), mPiedra2, [0, Y + .325, zP]);
put(group, rbox(.14, .03, .004, .001, 1), mMarmol, [0, Y + .325, zP + .077]);
// águila (aquila) dorada sobre la puerta
put(group, new THREE.CylinderGeometry(.004, .004, .1, 6), mOro, [0, Y + .35 + .05, zP + .02]);
put(group, new THREE.SphereGeometry(.014, 8, 6), mOro, [0, Y + .46, zP + .02], [0, 0, 0], [1, .8, 1.2]);
mirror(s => put(group, extrude([[0, 0], [.05, .03], [.045, -.005], [0, -.012]], .006, 0), mOro, [s * .01, Y + .465, zP + .02], [0, s > 0 ? 0 : Math.PI, 0]));
put(group, new THREE.SphereGeometry(.007, 8, 6), mOro, [0, Y + .48, zP + .03]);
// puente de madera sobre el foso
put(group, rbox(.1, .012, .12, .003, 1), mMadera, [0, .026, zP + .13]);
// pretorio (principia): plataforma, columnata, muros y techo con frontón
const zp = -.1;
put(group, rbox(.38, .03, .26, .006, 1), mMarmol, [0, Y + .015, zp]);
put(group, rbox(.32, .15, .18, .006, 1), mEstuco, [0, Y + .03 + .075, zp - .03]);
for (let i = 0; i < 6; i++) put(group, lathe([[0, 0], [.012, 0], [.01, .015], [.009, .12], [.013, .13], [0, .13]], seg), mMarmol, [-.15 + i * .06, Y + .03, zp + .1]);
put(group, rbox(.36, .02, .26, .004, 1), mMarmol, [0, Y + .17, zp]);
put(group, extrude([[-.19, 0], [.19, 0], [0, .08]], .3, 0), mTeja, [0, Y + .18, zp], [0, Math.PI / 2, 0]);
put(group, extrude([[-.15, 0], [.15, 0], [0, .06]], .01, 0), mJug, [0, Y + .185, zp + .14]);
put(group, rbox(.012, .012, .3, .002, 1), mTeja2, [0, Y + .258, zp]);
// barracones a los costados: muro estucado, puertas y tejado a dos aguas
mirror(s => {
  const bx = s * .27;
  put(group, rbox(.11, .1, .44, .004, 1), mEstuco, [bx, Y + .05, -.03]);
  for (let i = 0; i < 4; i++) put(group, rbox(.004, .05, .03, .001, 1), mOscuro, [bx - s * .056, Y + .025, -.2 + i * .11]);
  put(group, extrude([[-.07, 0], [.07, 0], [0, .05]], .46, 0), mTeja, [bx, Y + .1, -.03]);
  put(group, rbox(.01, .01, .46, .002, 1), mTeja2, [bx, Y + .148, -.03]);
});
// pozo en el patio, frente al pretorio
put(group, lathe([[0, 0], [.03, 0], [.03, .035], [.024, .035], [.024, .01], [0, .01]], 12), mPiedra2, [0, Y, .16]);
put(group, new THREE.CylinderGeometry(.022, .022, .004, 12), mAgua, [0, Y + .028, .16]);
// estandartes (vexilla): asta, travesaño, paño del color del jugador con franja dorada
const vexillum = (x, y, z, h, ry = 0) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; group.add(g);
  put(g, new THREE.CylinderGeometry(.004, .005, h, 6), mMadera, [0, h / 2, 0]);
  put(g, new THREE.BoxGeometry(.09, .005, .005), mMadera, [0, h - .02, 0]);
  put(g, new THREE.PlaneGeometry(.085, .1), mPano, [0, h - .075, .004]);
  put(g, new THREE.BoxGeometry(.085, .012, .004), mOro, [0, h - .13, .004]);
  put(g, new THREE.SphereGeometry(.01, 8, 6), mOro, [0, h + .01, 0]);
};
mirror(s => vexillum(s * .15, Y + HG + .022, zP + .05, .22));
vexillum(0, Y + .27, zp + .12, .18);
return group;
