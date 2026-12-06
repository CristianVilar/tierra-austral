// Castillo del Valle del Indo — ciudadela de Mohenjo-daro sobre un montículo de ladrillo: el Gran Baño (piscina
// escalonada con agua, rodeada de un pórtico de pilares) y, al lado, el granero sobre plataformas con canales de aire.
// Color del jugador: toldos del granero y banderines en las esquinas del montículo.
const {THREE, mat, put, rbox, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const mLad = mat(0xb35a3a, {r: .95}), mLad2 = mat(0x9c4b30, {r: .95}), mLad3 = mat(0xc46a48, {r: .95}), mJunta = mat(0x7e3c26, {r: 1});
const mBetun = mat(0x2e2620, {r: .7}), mAgua = mat(0x3f8fb0, {r: .1, m: .1}), mMadera = mat(0x6e5236, {r: .95}), mOscuro = mat(0x24170f, {r: .9});
const mJug = mat(0xb33a2c, {r: .7}), mTela = mat(0xb33a2c, {r: .8, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
// montículo de ladrillo en hiladas escalonadas (cada hilada un poco más adentro)
const MW = .96, MD = .9, MH = .26, nH = 6;
for (let f = 0; f < nH; f++) { const k = f / nH, w = MW - .1 * k, d = MD - .1 * k; put(group, rbox(w, MH / nH, d, .004, 1), f % 2 ? mLad : mLad2, [0, (f + .5) * MH / nH, 0]);
  put(group, new THREE.BoxGeometry(w + .002, .002, d + .002), mJunta, [0, (f + .25) * MH / nH, 0]); }
const Y = MH, top = [MW - .1 * (nH - 1) / nH, MD - .1 * (nH - 1) / nH];
put(group, rbox(top[0], .008, top[1], .002, 1), mLad3, [0, Y + .004, 0]);
// bastiones en las esquinas delanteras, más altos que el montículo
mirror(s => { const x = s * (top[0] / 2 - .05), z = top[1] / 2 - .05;
  put(group, rbox(.12, MH + .1, .12, .006, 1), mLad, [x, (MH + .1) / 2, z]);
  for (let f = 1; f < 8; f++) put(group, new THREE.BoxGeometry(.122, .002, .122), mJunta, [x, f * (MH + .1) / 8, z]);
  put(group, rbox(.13, .016, .13, .004, 1), mLad3, [x, MH + .1 + .008, z]); });
// rampa de subida al frente
const pasos = 14;
for (let i = 0; i < pasos; i++) { const k = (i + .5) / pasos; put(group, rbox(.12, .02, .03, .003, 1), mLad2, [-.22, k * MH - .005, MD / 2 + .13 - k * .2]); }
// Gran Baño: recinto, piscina hundida con betún, escaleras en los extremos y pórtico de pilares alrededor
const bx = -.16, bz = -.02, BW = .4, BD = .3;
mirror(s => { put(group, rbox(BW + .08, .1, .025, .004, 1), mLad2, [bx, Y + .05, bz + s * (BD / 2 + .04)]); put(group, rbox(.025, .1, BD + .08, .004, 1), mLad2, [bx + s * (BW / 2 + .04), Y + .05, bz]); });
put(group, rbox(.05, .07, .03, .004, 1), mOscuro, [bx, Y + .035, bz + BD / 2 + .045]);   // entrada
const PW = .22, PD = .12;
put(group, rbox(PW + .02, .012, PD + .02, .002, 1), mBetun, [bx, Y + .01, bz]);
put(group, rbox(PW, .006, PD, .002, 1), mAgua, [bx, Y + .014, bz]);
mirror(s => { for (let i = 0; i < 3; i++) put(group, rbox(.012, .006 + i * .004, PD * .5, .002, 1), mLad3, [bx + s * (PW / 2 - .006 - i * .012), Y + .012 + i * .002, bz]); });
for (let i = 0; i < 6; i++) mirror(s => put(group, rbox(.018, .07, .018, .003, 1), mLad3, [bx - BW / 2 + .03 + i * (BW - .06) / 5, Y + .035, bz + s * (BD / 2 - .02)]));
for (let j = 1; j < 4; j++) mirror(s => put(group, rbox(.018, .07, .018, .003, 1), mLad3, [bx + s * (BW / 2 - .02), Y + .035, bz - BD / 2 + .02 + j * (BD - .04) / 4]));
mirror(s => { put(group, rbox(BW - .02, .01, .05, .002, 1), mMadera, [bx, Y + .075, bz + s * (BD / 2 - .02)]); put(group, rbox(.05, .01, BD - .02, .002, 1), mMadera, [bx + s * (BW / 2 - .02), Y + .075, bz]); });
// granero: plataforma con bloques de ladrillo separados por canales de aire y depósitos de madera con toldos
const gx = .27, gz = -.08;
put(group, rbox(.3, .03, .5, .004, 1), mLad2, [gx, Y + .015, gz]);
for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
  const x = gx - .07 + i * .14, z = gz - .18 + j * .12;
  put(group, rbox(.11, .05, .09, .004, 1), mLad, [x, Y + .03 + .025, z]);
  put(group, rbox(.1, .07, .08, .004, 1), mMadera, [x, Y + .08 + .035, z]);
  const g = new THREE.PlaneGeometry(.13, .11, 4, 4); g.rotateX(-Math.PI / 2);
  { const P = g.attributes.position; for (let k = 0; k < P.count; k++) { const u = P.getX(k) / .065; P.setY(k, .02 * (1 - u * u)); } g.computeVertexNormals(); }
  put(group, g, mTela, [x, Y + .15, z]);
}
put(group, rbox(.06, .025, .03, .003, 1), mLad3, [gx, Y + .0125, gz + .27]);
// pozo y desagüe que sale del baño
put(group, new THREE.CylinderGeometry(.03, .03, .04, 12), mLad3, [.2, Y + .02, .3]);
put(group, new THREE.CylinderGeometry(.02, .02, .004, 12), mAgua, [.2, Y + .041, .3]);
put(group, rbox(.03, .01, .14, .002, 1), mLad2, [bx + BW / 2 + .02, Y + .005, bz + BD / 2 + .1]);
// banderines del color del jugador en las cuatro esquinas del montículo
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
  const fr = sz > 0, x = fr ? sx * (top[0] / 2 - .05) : sx * (top[0] / 2 - .03), z = fr ? top[1] / 2 - .05 : -(top[1] / 2 - .03), y0 = fr ? Y + .116 : Y;
  put(group, new THREE.CylinderGeometry(.003, .004, .2, 5), mMadera, [x, y0 + .1, z]);
  put(group, extrude([[0, 0], [.07, .018], [0, .036]], .002, 0), mJug, [x, y0 + .16, z]);
}
return group;
