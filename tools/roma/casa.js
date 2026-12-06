// Pueblo romano — domus con taberna: casa estucada con pilastras, franja pompeyana con paneles, puerta del color del jugador
// entre dos columnas, techo de tejas con nervios y antefijas que se abre al atrio (compluvium del color del jugador), y a un
// costado una taberna con mostrador, toldo del color del jugador y ánforas. Un ciprés y un murete con seto completan la escena.
const {THREE, mat, put, rbox, lathe, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 6 + 4 * K.D;
const mEstuco = mat(0xeadcc0, {r: .9}), mEstuco2 = mat(0xd9c9a8, {r: .9}), mZocalo = mat(0xb8a98c, {r: .95});
const mTeja = mat(0xb5563a, {r: .8}), mTeja2 = mat(0x9c4630, {r: .8}), mOscuro = mat(0x2a1d14, {r: .9}), mAgua = mat(0x4f9fc7, {r: .2, m: .1});
const mMarmol = mat(0xf3efe6, {r: .5}), mOcre = mat(0xd9a64a, {r: .7}), mMadera = mat(0x6b4a2b, {r: .9}), mBarro = mat(0xb8743f, {r: .8});
const mCipres = mat(0x2f5a2c, {r: .95}), mSeto = mat(0x4f7d3a, {r: 1}), mTronco = mat(0x5a4030, {r: .9});
const mJug = mat(0xb33a2c, {r: .6}), mToldo = mat(0xb33a2c, {r: .7, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mToldo.color.set(c); };
const W = .56, D = .5, H = .34, x0 = -.1;           // cuerpo principal (desplazado para dejar sitio a la taberna)
put(group, rbox(.9, .04, D + .12, .01, 1), mZocalo, [.02, .02, 0]);
put(group, rbox(W, H, D, .01, 2), mEstuco, [x0, .04 + H / 2, 0]);
// pilastras en las esquinas y franja pompeyana con paneles blancos
for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) put(group, rbox(.04, H, .04, .006, 1), mEstuco2, [x0 + sx * (W / 2 - .01), .04 + H / 2, sz * (D / 2 - .01)]);
put(group, rbox(W + .006, .08, D + .006, .004, 1), mJug, [x0, .04 + .09, 0]);
for (const z of [D / 2 + .004]) for (const x of [-.2, -.12, .04, .12]) put(group, rbox(.05, .045, .004, .001, 1), mMarmol, [x0 + x, .04 + .09, z]);
put(group, rbox(W + .016, .018, D + .016, .004, 1), mMarmol, [x0, .04 + H - .01, 0]);
put(group, rbox(W + .01, .012, D + .01, .003, 1), mOcre, [x0, .04 + .14, 0]);
// puerta del color del jugador, marco de mármol, dos columnas y frontón con tímpano
put(group, rbox(.15, .22, .02, .005, 1), mMarmol, [x0, .04 + .11, D / 2 + .004]);
put(group, rbox(.11, .19, .02, .004, 1), mJug, [x0, .04 + .095, D / 2 + .01]);
put(group, rbox(.002, .18, .022, .001, 1), mOscuro, [x0, .04 + .095, D / 2 + .012]);
mirror(s => put(group, lathe([[0, 0], [.022, 0], [.022, .012], [.016, .02], [.014, .22], [.02, .232], [.024, .24], [0, .24]], seg), mMarmol, [x0 + s * .1, .04, D / 2 + .06]));
put(group, rbox(.26, .022, .09, .004, 1), mMarmol, [x0, .04 + .25, D / 2 + .04]);
put(group, extrude([[-.14, 0], [.14, 0], [0, .065]], .09, 0), mTeja, [x0, .04 + .261, D / 2 + .04]);
put(group, extrude([[-.11, 0], [.11, 0], [0, .045]], .01, 0), mJug, [x0, .04 + .266, D / 2 + .088]);
// ventanas altas con reja
mirror(s => { put(group, rbox(.05, .045, .02, .003, 1), mOscuro, [x0 + s * .19, .04 + .25, D / 2 + .003]); for (const d of [-.012, .012]) put(group, new THREE.BoxGeometry(.003, .045, .004), mMadera, [x0 + s * .19 + d, .04 + .25, D / 2 + .014]); });
// techo de cuatro aguas que se abre al atrio
const y0 = .04 + H, kz = (D + .1) / (W + .1);
const techo = new THREE.CylinderGeometry(.24, .47, .15, 4, 1, true); techo.rotateY(Math.PI / 4);
put(group, techo, mTeja, [x0, y0 + .075, 0], [0, 0, 0], [1, 1, kz]);
// nervios de tejas (ímbrices) en los cuatro faldones y antefijas en el alero
const ox = .47 / Math.SQRT2, ix = .24 / Math.SQRT2, oz = ox * kz, iz = ix * kz, hT = .15;
const angZ = Math.atan2(hT, oz - iz), lenZ = Math.hypot(hT, oz - iz), angX = Math.atan2(hT, ox - ix), lenX = Math.hypot(hT, ox - ix);
mirror(s => {
  for (let i = -3; i <= 3; i++) {
    const x = i * .045;
    put(group, new THREE.CylinderGeometry(.006, .006, lenZ, 5), mTeja2, [x0 + x, y0 + hT / 2 + .006, s * (oz + iz) / 2], [-s * (Math.PI / 2 - angZ), 0, 0]);
    put(group, new THREE.BoxGeometry(.016, .02, .006), mTeja2, [x0 + x, y0 + .006, s * (oz + .004)]);
  }
  for (let i = -2; i <= 2; i++) {
    const z = i * .045;
    put(group, new THREE.CylinderGeometry(.006, .006, lenX, 5), mTeja2, [x0 + s * (ox + ix) / 2, y0 + hT / 2 + .006, z], [0, 0, s * (Math.PI / 2 - angX)]);
  }
});
// compluvium (borde del color del jugador), hueco e impluvium con agua
put(group, rbox(.36, .028, .36 * kz, .008, 1), mJug, [x0, y0 + .152, 0]);
put(group, rbox(.27, .02, .27 * kz, .004, 1), mTeja2, [x0, y0 + .158, 0]);
put(group, rbox(.2, .012, .2 * kz, .003, 1), mOscuro, [x0, y0 + .162, 0]);
put(group, rbox(.14, .01, .14 * kz, .002, 1), mAgua, [x0, y0 + .165, 0]);
// taberna adosada a la derecha: muro más bajo, mostrador de obra, techo a un agua y toldo del color del jugador
const tx = x0 + W / 2 + .13, TW = .26, TH = .24, TD = .4;
put(group, rbox(TW, TH, TD, .008, 1), mEstuco2, [tx, .04 + TH / 2, -.03]);
put(group, rbox(TW - .04, .17, .02, .003, 1), mOscuro, [tx, .04 + .1, -.03 + TD / 2 + .002]);
put(group, rbox(TW - .02, .07, .06, .006, 1), mMarmol, [tx, .04 + .035, -.03 + TD / 2 + .03]);
for (const dx of [-.06, 0, .06]) put(group, new THREE.CylinderGeometry(.014, .014, .01, 10), mBarro, [tx + dx, .04 + .071, -.03 + TD / 2 + .03]);
put(group, extrude([[-TD / 2 - .02, 0], [TD / 2 + .02, 0], [TD / 2 + .02, .02], [-TD / 2 - .02, .09]], TW + .04, 0), mTeja, [tx, .04 + TH, -.03], [0, Math.PI / 2, 0]);
const toldo = new THREE.PlaneGeometry(TW + .02, .12, 4, 2); toldo.rotateX(-Math.PI / 2 + .45);
put(group, toldo, mToldo, [tx, .04 + .2, -.03 + TD / 2 + .06]);
for (const dx of [-1, 1]) put(group, new THREE.CylinderGeometry(.004, .004, .19, 5), mMadera, [tx + dx * (TW / 2), .04 + .095, -.03 + TD / 2 + .11]);
// ánforas junto a la taberna
const anfora = lathe([[0, 0], [.004, 0], [.014, .02], [.02, .05], [.016, .075], [.007, .085], [.008, .1], [0, .1]], 10);
for (const [dx, dz] of [[.12, .23], [.15, .2], [.15, .26]]) put(group, anfora, mBarro, [tx + dx, .04, dz]);
// ciprés, murete con seto
put(group, lathe([[0, 0], [.012, 0], [.012, .05], [0, .05]], 6), mTronco, [x0 - W / 2 - .07, .04, .17]);
put(group, jitter(lathe([[0, 0], [.05, .02], [.056, .12], [.042, .3], [.018, .44], [0, .5]], 8), .006, 3), mCipres, [x0 - W / 2 - .07, .07, .17]);
put(group, rbox(.04, .05, D + .08, .006, 1), mEstuco2, [x0 - W / 2 - .07, .04 + .025, -.06]);
put(group, jitter(rbox(.05, .05, D, .02, 2), .006, 8), mSeto, [x0 - W / 2 - .07, .04 + .07, -.08]);
return group;
