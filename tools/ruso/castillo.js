// Castillo ruso — kremlin: muralla de ladrillo rojo con almenas en cola de golondrina, dos torres con techo en punta
// del color del jugador y remate dorado, torre de puerta, y dentro una iglesia blanca de cinco cúpulas de cebolla: la central
// dorada y las cuatro del color del jugador.
const {THREE, mat, put, rbox, lathe, extrude, mirror} = K;
const group = new THREE.Group();
const seg = 10 + 6 * K.D;
const mLadrillo = mat(0xa8442f, {r: .85}), mLadrillo2 = mat(0x8e3726, {r: .85}), mBlanco = mat(0xf4f1ea, {r: .75});
const mOro = mat(0xe0b040, {r: .25, m: .8}), mOscuro = mat(0x22180f, {r: .9}), mPiedra = mat(0xb8b0a0, {r: .95}), mPatio = mat(0xcfc6b2, {r: 1});
const mJug = mat(0xb33a2c, {r: .35, m: .35}), mTecho = mat(0xb33a2c, {r: .55, m: .15});   // cúpulas y techos de las torres: color del jugador
group.userData.setColorJugador = c => { mJug.color.set(c); mTecho.color.set(c).multiplyScalar(.82); };
put(group, rbox(1.0, .03, 1.0, .008, 1), mPiedra, [0, .015, 0]);
put(group, rbox(.86, .006, .86, .002, 1), mPatio, [0, .033, 0]);
const Y = .03, S = .9, HM = .27, E = .045;
// almenas en cola de golondrina (merlón con muesca en V)
const merlon = extrude([[-.016, 0], [.016, 0], [.016, .045], [.008, .045], [0, .028], [-.008, .045], [-.016, .045]], .02, 0);
const muro = (cx, cz, largo, rotY) => {
  const g = new THREE.Group(); g.position.set(cx, Y, cz); g.rotation.y = rotY; group.add(g);
  put(g, rbox(largo, HM, E, .004, 1), mLadrillo, [0, HM / 2, 0]);
  for (let f = 1; f < 6; f++) put(g, new THREE.BoxGeometry(largo + .002, .003, E + .004), mLadrillo2, [0, f * HM / 6, 0]);
  const n = Math.round(largo / .05);
  for (let i = 0; i < n; i++) put(g, merlon, mLadrillo, [-largo / 2 + (i + .5) * largo / n, HM, 0]);
};
muro(0, -(S / 2 - E / 2), S - .16, 0);
mirror(s => muro(s * (S / 2 - E / 2), 0, S - .16, Math.PI / 2));
mirror(s => muro(s * .21, S / 2 - E / 2, .3, 0));   // tramos del frente: de la torre de puerta a la torre de la esquina, sin huecos
// torres: cuerpo de ladrillo, cornisa blanca, techo en punta del color del jugador con remate dorado
const torre = (x, z, w, h, hTecho) => {
  put(group, rbox(w, h, w, .006, 1), mLadrillo, [x, Y + h / 2, z]);
  for (let f = 1; f < 8; f++) put(group, new THREE.BoxGeometry(w + .003, .003, w + .003), mLadrillo2, [x, Y + f * h / 8, z]);
  put(group, rbox(w + .02, .02, w + .02, .004, 1), mBlanco, [x, Y + h, z]);
  for (const [ax, az] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) put(group, rbox(ax ? .006 : .02, .04, az ? .006 : .02, .002, 1), mOscuro, [x + ax * (w / 2 + .002), Y + h - .07, z + az * (w / 2 + .002)]);
  const t = new THREE.ConeGeometry(w * .72, hTecho, 4); t.rotateY(Math.PI / 4);
  put(group, t, mTecho, [x, Y + h + .01 + hTecho / 2, z]);
  put(group, new THREE.CylinderGeometry(.002, .002, .05, 4), mOro, [x, Y + h + hTecho + .03, z]);
  put(group, new THREE.SphereGeometry(.009, 8, 6), mOro, [x, Y + h + hTecho + .058, z]);
};
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) torre(sx * (S / 2 - .04), sz * (S / 2 - .04), .12, .38, .2);
// torre de puerta (más alta) con arco y escudo
torre(0, S / 2 - .04, .14, .47, .26);
put(group, extrude([[-.03, 0], [.03, 0], [.03, .07], [0, .1], [-.03, .07]], .02, 0), mOscuro, [0, Y, S / 2 + .03]);
put(group, new THREE.CylinderGeometry(.018, .018, .006, 12), mOro, [0, Y + .27, S / 2 + .033], [Math.PI / 2, 0, 0]);
// iglesia blanca: cuerpo, ábside, tambores y cinco cúpulas de cebolla
const cz = -.08, CW = .3, CH = .28;
put(group, rbox(CW, CH, CW, .006, 1), mBlanco, [0, Y + CH / 2, cz]);
put(group, lathe([[0, 0], [.08, 0], [.08, CH * .8], [0, CH * .8]], seg), mBlanco, [0, Y, cz - CW / 2], [0, 0, 0], [1, 1, .6]);
mirror(s => { put(group, extrude([[-.04, 0], [.04, 0], [.04, .05], [0, .09], [-.04, .05]], .012, 0), mBlanco, [s * .075, Y + CH, cz + CW / 2 - .006]); put(group, rbox(.03, .07, .01, .004, 1), mOscuro, [s * .075, Y + .15, cz + CW / 2 + .002]); });
put(group, rbox(.05, .1, .01, .004, 1), mOscuro, [0, Y + .05, cz + CW / 2 + .002]);
put(group, rbox(CW + .02, .02, CW + .02, .004, 1), mTecho, [0, Y + CH + .01, cz]);
const cebolla = (h, rr) => lathe([[0, 0], [rr * .8, 0], [rr * 1.05, h * .28], [rr, h * .5], [rr * .55, h * .78], [rr * .12, h * .94], [0, h]], seg);
const cupula = (x, z, hb, rr, m) => {
  put(group, lathe([[0, 0], [rr * .8, 0], [rr * .8, hb], [0, hb]], seg), mBlanco, [x, Y + CH + .02, z]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; put(group, rbox(.006, hb * .6, .004, .001, 1), mOscuro, [x + Math.cos(a) * rr * .81, Y + CH + .02 + hb / 2, z + Math.sin(a) * rr * .81], [0, -a, 0]); }
  put(group, cebolla(rr * 2.6, rr), m, [x, Y + CH + .02 + hb, z]);
  const top = Y + CH + .02 + hb + rr * 2.6;
  put(group, new THREE.CylinderGeometry(.002, .002, .05, 4), mOro, [x, top + .025, z]);
  put(group, new THREE.BoxGeometry(.026, .003, .003), mOro, [x, top + .035, z]);
};
cupula(0, cz, .14, .055, mOro);
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cupula(sx * .09, cz + sz * .09, .07, .035, mJug);
return group;
