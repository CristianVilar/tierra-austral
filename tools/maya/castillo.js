// Castillo maya — pirámide escalonada de nueve cuerpos con molduras, escalinata central con alfardas y, en la cima,
// un templo de estuco del color del jugador con tres vanos y una crestería calada del color del jugador.
const {THREE, mat, put, rbox, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const mPiedra = mat(0xd6ccb4, {r: .95}), mPiedra2 = mat(0xc4b99d, {r: .95}), mMoldura = mat(0xe4dbc6, {r: .9}), mOscuro = mat(0x1e1610, {r: .9});
const mSelva = mat(0x3f7a3a, {r: 1}), mSelva2 = mat(0x5a9446, {r: 1}), mBlanco = mat(0xf2ece0, {r: .8});
const mJug = mat(0xb33a2c, {r: .65});
group.userData.setColorJugador = c => { mJug.color.set(c); };
// plaza de piedra
put(group, rbox(1.0, .03, 1.0, .01, 1), mPiedra2, [0, .015, 0]);
const Y = .03, n = 9, B0 = .82, B1 = .36, HC = .055;
for (let i = 0; i < n; i++) {
  const t = i / (n - 1), w = B0 + (B1 - B0) * t, y = Y + i * HC;
  put(group, rbox(w, HC - .008, w, .006, 1), i % 2 ? mPiedra : mPiedra2, [0, y + (HC - .008) / 2, -.03]);
  put(group, rbox(w + .012, .01, w + .012, .003, 1), mMoldura, [0, y + HC - .005, -.03]);          // moldura de cada cuerpo
}
// escalinata con alfardas (rampas laterales) que sube por el frente
const yTop = Y + n * HC, zF = -.03 + B0 / 2, zT = -.03 + B1 / 2, pasos = 18;
for (let i = 0; i < pasos; i++) { const t = (i + .5) / pasos; put(group, rbox(.16, .02, .04, .003, 1), mMoldura, [0, Y + t * (yTop - Y) - .006, zF + .02 - t * (zF - zT + .02)]); }
const lenE = Math.hypot(yTop - Y, zF - zT), angE = Math.atan2(yTop - Y, zF - zT);
mirror(s => put(group, rbox(.03, .035, lenE, .005, 1), mPiedra2, [s * .095, (Y + yTop) / 2 + .01, (zF + zT) / 2 + .01], [angE, 0, 0]));
// templo superior: muros de estuco del color del jugador, friso blanco y tres vanos
const tz = -.06, TW = .3, TD = .2, TH = .14;
put(group, rbox(TW + .04, .02, TD + .04, .004, 1), mMoldura, [0, yTop + .01, tz]);
put(group, rbox(TW, TH, TD, .006, 1), mJug, [0, yTop + .02 + TH / 2, tz]);
for (const x of [-.09, 0, .09]) put(group, rbox(.05, .08, .01, .002, 1), mOscuro, [x, yTop + .02 + .04, tz + TD / 2 + .002]);
put(group, rbox(TW + .02, .035, TD + .02, .004, 1), mBlanco, [0, yTop + .02 + TH - .01, tz]);
put(group, rbox(TW + .04, .016, TD + .04, .004, 1), mMoldura, [0, yTop + .02 + TH + .016, tz]);
// crestería calada: muro alto con huecos rectangulares y remates
const yC = yTop + .02 + TH + .024, CH = .16, CW = .26;
const silueta = [[-CW / 2, 0], [CW / 2, 0], [CW / 2 - .03, CH], [-CW / 2 + .03, CH]];
const forma = new THREE.Shape(silueta.map(p => new THREE.Vector2(p[0], p[1])));
for (const [hx, hy] of [[-.07, .04], [0, .04], [.07, .04], [-.035, .1], [.035, .1]]) {
  const h = new THREE.Path(); h.moveTo(hx - .018, hy - .022); h.lineTo(hx + .018, hy - .022); h.lineTo(hx + .018, hy + .022); h.lineTo(hx - .018, hy + .022); h.closePath(); forma.holes.push(h);
}
const cg = new THREE.ExtrudeGeometry(forma, {depth: .03, bevelEnabled: false}); cg.translate(0, 0, -.015);
put(group, cg, mJug, [0, yC, tz - .03]);
put(group, rbox(CW - .04, .015, .04, .004, 1), mBlanco, [0, yC + CH + .007, tz - .03]);
mirror(s => put(group, rbox(.03, .04, .03, .005, 1), mBlanco, [s * (CW / 2 - .04), yC + CH + .03, tz - .03]));
// estela y selva alrededor de la plaza
put(group, rbox(.05, .14, .03, .006, 1), mPiedra, [.36, Y + .07, .38]);
put(group, rbox(.04, .1, .005, .002, 1), mJug, [.36, Y + .07, .396]);
for (const [x, z, s] of [[-.42, .4, 1], [-.44, -.3, 1.2], [.43, -.38, 1.1]]) {
  put(group, new THREE.CylinderGeometry(.01, .014, .08, 6), mPiedra2, [x, Y + .04, z]);
  put(group, jitter(new THREE.IcosahedronGeometry(.06 * s, 1), .012, (x * 99) | 0), mSelva, [x, Y + .11, z]);
  put(group, jitter(new THREE.IcosahedronGeometry(.04 * s, 0), .01, (z * 99) | 0), mSelva2, [x + .03, Y + .14, z + .02]);
}
return group;
