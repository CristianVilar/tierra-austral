// Castillo romano — castrum: muralla cuadrada con almenas, torres en las esquinas, puerta de doble arco con dos torres
// y, dentro, el pretorio con pórtico y techo de tejas. Techos de las torres y estandartes (vexilla) del color del jugador.
const {THREE, mat, put, rbox, lathe, extrude, mirror} = K;
const group = new THREE.Group();
const seg = 6 + 4 * K.D;
const mPiedra = mat(0xcdbf9f, {r: .9}), mPiedra2 = mat(0xb3a483, {r: .9}), mTeja = mat(0xb5563a, {r: .8}), mTeja2 = mat(0x9c4630, {r: .8});
const mJug = mat(0xb33a2c, {r: .6}), mPano = mat(0xb33a2c, {r: .6, side: THREE.DoubleSide}), mOro = mat(0xd9a93b, {r: .35, m: .6}), mOscuro = mat(0x22180f, {r: .9});
const mMarmol = mat(0xf1ece2, {r: .5}), mMadera = mat(0x5b4030, {r: .9}), mPatio = mat(0xbfae8a, {r: 1});
group.userData.setColorJugador = c => { mJug.color.set(c); mPano.color.set(c); };
const S = 1.0, HM = .3, E = .06;            // lado, alto y espesor de la muralla
put(group, rbox(S + .08, .04, S + .08, .01, 1), mPiedra2, [0, .02, 0]);
put(group, rbox(S - .02, .02, S - .02, .004, 1), mPatio, [0, .045, 0]);
const almenas = (x, z, largo, rotY) => {
  const n = Math.round(largo / .07);
  for (let i = 0; i < n; i++) {
    const t = -largo / 2 + (i + .5) * largo / n;
    const px = x + Math.cos(rotY) * t, pz = z - Math.sin(rotY) * t;
    put(group, rbox(.035, .04, E + .004, .003, 1), mPiedra, [px, .04 + HM + .02, pz], [0, rotY, 0]);
  }
};
// muros (el frontal +Z tiene la puerta)
mirror(s => {
  put(group, rbox(S, HM, E, .006, 1), mPiedra, [0, .04 + HM / 2, s * (S / 2 - E / 2)].map((v, i) => i === 2 && s > 0 ? v : v));
  put(group, rbox(E, HM, S, .006, 1), mPiedra, [s * (S / 2 - E / 2), .04 + HM / 2, 0]);
  almenas(s * (S / 2 - E / 2), 0, S - .2, Math.PI / 2);
});
almenas(0, -(S / 2 - E / 2), S - .2, 0);
mirror(s => almenas(s * .3, S / 2 - E / 2, .2, 0));
// hiladas marcadas en los muros
for (let k = 1; k < 4; k++) mirror(s => {
  put(group, new THREE.BoxGeometry(S + .002, .004, E + .004), mPiedra2, [0, .04 + k * HM / 4, s * (S / 2 - E / 2)]);
  put(group, new THREE.BoxGeometry(E + .004, .004, S + .002), mPiedra2, [s * (S / 2 - E / 2), .04 + k * HM / 4, 0]);
});
// torres de esquina con techo de tejas a cuatro aguas
const HT = .46;
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
  const x = sx * (S / 2 - .05), z = sz * (S / 2 - .05);
  put(group, rbox(.17, HT, .17, .008, 1), mPiedra, [x, .04 + HT / 2, z]);
  put(group, rbox(.19, .025, .19, .004, 1), mPiedra2, [x, .04 + HT, z]);
  const t = new THREE.ConeGeometry(.14, .12, 4); t.rotateY(Math.PI / 4);
  put(group, t, mJug, [x, .04 + HT + .07, z]);                 // techo de la torre: color del jugador
  put(group, rbox(.03, .05, .02, .003, 1), mOscuro, [x + sx * .0, .04 + HT - .1, z + sz * .086]);
}
// puerta de doble arco entre dos torres
const zP = S / 2 - .02, HG = .42;
mirror(s => {
  put(group, rbox(.14, HG, .16, .008, 1), mPiedra, [s * .16, .04 + HG / 2, zP]);
  put(group, rbox(.15, .025, .17, .004, 1), mPiedra2, [s * .16, .04 + HG, zP]);
  for (let i = 0; i < 2; i++) put(group, rbox(.035, .035, .03, .003, 1), mPiedra, [s * .16 + (i - .5) * .07, .04 + HG + .03, zP + .07]);
});
put(group, rbox(.2, .12, .12, .006, 1), mPiedra, [0, .04 + .27, zP]);
const arco = r => { const pts = [[-r, 0]]; for (let i = 0; i <= 8; i++) { const a = Math.PI - Math.PI * i / 8; pts.push([Math.cos(a) * r, .1 + Math.sin(a) * r]); } pts.push([r, 0]); return pts; };
mirror(s => put(group, extrude(arco(.035), .02, 0), mOscuro, [s * .045, .04, zP + .07]));
put(group, rbox(.21, .02, .13, .004, 1), mPiedra2, [0, .04 + .34, zP]);
// pretorio dentro del campamento
const xp = 0, zp = -.12;
put(group, rbox(.42, .04, .3, .006, 1), mMarmol, [xp, .065, zp]);
put(group, rbox(.36, .16, .22, .006, 1), mPiedra, [xp, .085 + .08, zp - .02]);
for (let i = 0; i < 4; i++) put(group, lathe([[0, 0], [.014, 0], [.011, .02], [.011, .13], [.016, .14], [0, .14]], seg), mMarmol, [xp - .135 + i * .09, .085, zp + .115]);
const tPre = extrude([[-.23, 0], [.23, 0], [0, .1]], .32, 0);
tPre.rotateY(Math.PI / 2);
put(group, extrude([[-.2, 0], [.2, 0], [0, .09]], .44, 0), mTeja, [xp, .085 + .16, zp], [0, Math.PI / 2, 0]);
put(group, rbox(.44, .015, .015, .003, 1), mTeja2, [xp, .085 + .16 + .088, zp]);
// estandartes: asta, travesaño, paño del color del jugador y disco dorado
const vexillum = (x, y, z, h) => {
  put(group, new THREE.CylinderGeometry(.005, .006, h, 6), mMadera, [x, y + h / 2, z]);
  put(group, new THREE.BoxGeometry(.1, .006, .006), mMadera, [x, y + h - .02, z]);
  put(group, new THREE.PlaneGeometry(.1, .12), mPano, [x, y + h - .085, z]);
  put(group, new THREE.BoxGeometry(.1, .016, .004), mOro, [x, y + h - .15, z]);
  put(group, new THREE.SphereGeometry(.014, 10, 8), mOro, [x, y + h + .012, z]);
};
mirror(s => vexillum(s * .16, .04 + HG + .02, zP, .26));
for (const [sx, sz] of [[-1, -1], [1, -1]]) vexillum(sx * (S / 2 - .05), .04 + HT + .1, sz * (S / 2 - .05), .2);
return group;
