// Castillo persa — Apadana de Persépolis: gran plataforma de piedra con relieves y doble escalinata que sube desde los
// extremos hacia el centro, bosque de columnas esbeltas con capiteles de doble toro y techo plano de cedro con remate
// escalonado. Color del jugador: toldos tendidos sobre los pórticos y los estandartes de la escalinata.
const {THREE, mat, put, rbox, lathe, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 8 + 4 * K.D;
const mPiedra = mat(0xcdbd9e, {r: .9}), mPiedra2 = mat(0xb9a886, {r: .9}), mRelieve = mat(0xa8976f, {r: .95}), mCol = mat(0xe6dcc6, {r: .7});
const mCedro = mat(0x6b4a2e, {r: .9}), mBlanco = mat(0xf2ece0, {r: .8}), mOro = mat(0xe0b040, {r: .3, m: .7}), mOscuro = mat(0x24190f, {r: .9});
const mCipres = mat(0x2f5a34, {r: 1}), mTurq = mat(0x2f9fa8, {r: .35, m: .1});
const mJug = mat(0xb33a2c, {r: .6}), mTela = mat(0xb33a2c, {r: .75, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
// plataforma con franjas de relieve
const PW = .96, PD = .8, PH = .14, pz = -.06;
put(group, jitter(rbox(PW, PH, PD, .008, 2), .002, 2), mPiedra, [0, PH / 2, pz]);
for (let i = 0; i < 2; i++) put(group, new THREE.BoxGeometry(PW + .004, .006, PD + .004), mRelieve, [0, .04 + i * .05, pz]);
for (let i = 0; i < 18; i++) put(group, rbox(.012, .03, .006, .002, 1), mRelieve, [-PW / 2 + .05 + i * (PW - .1) / 17, .09, pz + PD / 2 + .002]);   // procesión de portadores en relieve
// doble escalinata: dos tramos paralelos a la fachada que suben desde los extremos y se encuentran en un rellano central
const zE = pz + PD / 2 + .05, nE = 9, hE = PH / nE;
mirror(s => {
  for (let i = 0; i < nE; i++) put(group, rbox(.034, (i + 1) * hE, .09, .002, 1), i % 2 ? mPiedra : mPiedra2, [s * (.44 - i * .03), (i + 1) * hE / 2, zE]);
  put(group, rbox(.3, .02, .012, .003, 1), mPiedra2, [s * .33, PH * .55, zE + .05], [0, 0, s * -.42]);   // pretil de la escalera
});
put(group, rbox(.22, PH, .09, .004, 1), mPiedra, [0, PH / 2, zE]);
// estandartes del color del jugador en el rellano
mirror(s => {
  put(group, new THREE.CylinderGeometry(.004, .005, .3, 5), mCedro, [s * .1, PH + .15, zE + .02]);
  put(group, new THREE.SphereGeometry(.01, 8, 6), mOro, [s * .1, PH + .305, zE + .02]);
  const b = new THREE.PlaneGeometry(.06, .1, 2, 3); { const P = b.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .006 * Math.sin(P.getX(i) * 60 + P.getY(i) * 20)); b.computeVertexNormals(); }
  put(group, b, mTela, [s * (.1 + .033), PH + .24, zE + .02]);
});
// salón: 6 × 6 columnas esbeltas con capitel de doble toro
const n = 6, SW = .7, SD = .58, sz = pz - .02, HC = .3, Y = PH;
const fuste = lathe([[0, 0], [.024, 0], [.024, .012], [.014, .02], [.012, HC - .05], [.016, HC - .04], [.016, HC - .03], [0, HC - .03]], seg);
const capitel = (x, z) => {
  put(group, fuste, mCol, [x, Y, z]);
  put(group, rbox(.016, .03, .02, .004, 1), mCol, [x, Y + HC - .02, z]);
  mirror(k => {
    put(group, rbox(.028, .018, .02, .006, 2), mPiedra2, [x + k * .02, Y + HC - .005, z]);                 // cuerpo del toro
    put(group, rbox(.012, .014, .014, .004, 1), mPiedra2, [x + k * .038, Y + HC - .008, z]);               // cabeza
    put(group, new THREE.ConeGeometry(.003, .012, 4), mOro, [x + k * .04, Y + HC + .004, z], [0, 0, -k * .5]);
  });
};
for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) capitel(-SW / 2 + i * SW / (n - 1), sz - SD / 2 + j * SD / (n - 1));
// techo plano de cedro sobre las 4 × 4 columnas interiores, con vigas y remate escalonado blanco
const yT = Y + HC + .01, iw = SW * 3 / 5 + .1, id = SD * 3 / 5 + .1;
put(group, rbox(iw, .03, id, .004, 1), mCedro, [0, yT + .015, sz]);
for (let i = 0; i < 7; i++) put(group, rbox(.012, .012, id + .02, .002, 1), mCedro, [-iw / 2 + .02 + i * (iw - .04) / 6, yT - .004, sz]);
const almena = extrude([[-.014, 0], [.014, 0], [.014, .012], [.008, .012], [.008, .022], [.003, .022], [.003, .03], [-.003, .03], [-.003, .022], [-.008, .022], [-.008, .012], [-.014, .012]], .01, 0);
mirror(s => {
  for (let i = 0; i < 10; i++) put(group, almena, mBlanco, [-iw / 2 + .02 + i * (iw - .04) / 9, yT + .03, sz + s * (id / 2 - .005)]);
  for (let i = 0; i < 8; i++) put(group, almena, mBlanco, [s * (iw / 2 - .005), yT + .03, sz - id / 2 + .02 + i * (id - .04) / 7], [0, Math.PI / 2, 0]);
});
mirror(s => { put(group, rbox(iw + .012, .012, .01, .002, 1), mTurq, [0, yT + .02, sz + s * (id / 2 + .001)]); put(group, rbox(.01, .012, id + .012, .002, 1), mTurq, [s * (iw / 2 + .001), yT + .02, sz]); });   // friso de azulejos turquesa
// toldos del color del jugador sobre los pórticos de los tres lados (frente y costados)
const toldo = (w, d, x, z) => { const g = new THREE.PlaneGeometry(w, d, 8, 4); g.rotateX(-Math.PI / 2); const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const u = P.getX(i) / (w / 2), v = P.getZ(i) / (d / 2); P.setY(i, -.008 * (1 - u * u) * (1 - v * v) - .006 * Math.abs(Math.sin(u * 6))); }
  g.computeVertexNormals(); put(group, g, mTela, [x, yT + .012, z]); };
toldo(SW + .06, SD / 5 + .02, 0, sz + SD / 2 - SD / 10);
mirror(s => toldo(SW / 5 + .02, SD * 3 / 5 + .02, s * (SW / 2 - SW / 10), sz));
// muro de fondo del salón con puerta y nichos
put(group, rbox(SW + .06, HC, .03, .004, 1), mPiedra2, [0, Y + HC / 2, sz - SD / 2 - .03]);
for (let i = 0; i < 5; i++) put(group, rbox(.04, .1, .006, .002, 1), mOscuro, [-.24 + i * .12, Y + .07, sz - SD / 2 - .013]);
for (let i = 0; i < 9; i++) put(group, rbox(.03, HC - .02, .008, .002, 1), mRelieve, [-SW / 2 + .02 + i * (SW - .04) / 8, Y + HC / 2, sz - SD / 2 - .047]);   // pilastras en la cara exterior
put(group, rbox(SW + .06, .03, .036, .004, 1), mCedro, [0, Y + HC + .01, sz - SD / 2 - .03]);
// cipreses en las esquinas delanteras
mirror(s => put(group, jitter(lathe([[0, 0], [.035, .02], [.04, .07], [.026, .15], [0, .22]], 8), .006, s > 0 ? 3 : 4), mCipres, [s * .44, 0, .4]));
return group;
