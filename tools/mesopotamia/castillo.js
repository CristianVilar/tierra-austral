// Castillo mesopotámico — zigurat de tres terrazas de adobe con contrafuertes, tres escalinatas que se unen en una
// portada (una central perpendicular y dos laterales adosadas a la fachada) y, en la cima, el santuario de ladrillo
// vidriado del color del jugador con franja dorada. Palmeras alrededor de la plaza.
const {THREE, mat, put, rbox, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const mAdobe = mat(0xb08a5e, {r: 1}), mAdobe2 = mat(0x9a7650, {r: 1}), mAdobe3 = mat(0xc49c6c, {r: 1}), mPlaza = mat(0xc8b08a, {r: 1});
const mOro = mat(0xe0b040, {r: .3, m: .7}), mOscuro = mat(0x24190f, {r: .9}), mPalma = mat(0x7a6040, {r: 1}), mHoja = mat(0x5f8a3c, {r: .95}), mBetun = mat(0x3a2c22, {r: .9});
const mJug = mat(0xb33a2c, {r: .3, m: .2});   // ladrillo vidriado del santuario
group.userData.setColorJugador = c => { mJug.color.set(c); };
put(group, rbox(1.0, .03, 1.0, .008, 1), mPlaza, [0, .015, 0]);
const Y = .03, cz = -.08;
// terraza en talud con contrafuertes y franja oscura de betún entre niveles
const terraza = (w, d, h, y, m) => {
  const t = .035;
  const g = extrude([[-w / 2, 0], [w / 2, 0], [w / 2 - t, h], [-w / 2 + t, h]], d - 2 * t, 0);
  put(group, g, m, [0, y, cz]);
  put(group, extrude([[-d / 2, 0], [d / 2, 0], [d / 2 - t, h], [-d / 2 + t, h]], w - 2 * t, 0), m, [0, y, cz], [0, Math.PI / 2, 0]);
  const nb = Math.round(w / .07);
  const nd = Math.round(d / .07);
  mirror(s => {
    for (let i = 0; i < nb; i++) put(group, rbox(.02, h * .9, .012, .002, 1), mAdobe2, [-w / 2 + .05 + i * (w - .1) / (nb - 1), y + h * .45, cz + s * (d / 2 - t / 2 - .004)], [s * .3, 0, 0]);
    for (let i = 0; i < nd; i++) put(group, rbox(.012, h * .9, .02, .002, 1), mAdobe2, [s * (w / 2 - t / 2 - .004), y + h * .45, cz - d / 2 + .05 + i * (d - .1) / (nd - 1)], [0, 0, -s * .3]);
    put(group, rbox(w - 2 * t + .006, .01, .008, .002, 1), mBetun, [0, y + h - .012, cz + s * (d / 2 - t - .002)]);      // franja de betún en el borde
    put(group, rbox(.008, .01, d - 2 * t + .006, .002, 1), mBetun, [s * (w / 2 - t - .002), y + h - .012, cz]);
  });
  return y + h;
};
let y = terraza(.82, .68, .18, Y, mAdobe);
const y1 = y;
y = terraza(.56, .46, .13, y, mAdobe3);
const y2 = y;
y = terraza(.36, .3, .1, y, mAdobe);
const y3 = y;
// escalinata central perpendicular hasta la primera terraza, y dos laterales adosadas a la fachada
const zF = cz + .34, pasos = 14;
for (let i = 0; i < pasos; i++) { const t = (i + .5) / pasos; put(group, rbox(.1, .018, .03, .003, 1), mAdobe3, [0, Y + t * (y1 - Y) - .006, zF + .22 - t * .23]); }
mirror(s => put(group, rbox(.02, .03, .26, .004, 1), mAdobe2, [s * .06, (Y + y1) / 2 + .01, zF + .11], [Math.atan2(y1 - Y, .23), 0, 0]));
mirror(s => {
  for (let i = 0; i < pasos; i++) { const t = (i + .5) / pasos; put(group, rbox(.03, .018, .07, .003, 1), mAdobe3, [s * (.38 - t * .3), Y + t * (y1 - Y) - .006, zF + .035]); }
});
// portada donde se juntan las escalinatas, y escaleras cortas a las terrazas superiores
put(group, rbox(.1, .08, .06, .006, 1), mAdobe2, [0, y1 + .04, zF - .03]);
put(group, rbox(.04, .05, .02, .004, 1), mOscuro, [0, y1 + .025, zF]);
for (const [ya, yb, z0, z1] of [[y1, y2, cz + .27, cz + .23], [y2, y3, cz + .19, cz + .15]]) {
  const p = 6; for (let i = 0; i < p; i++) { const t = (i + .5) / p; put(group, rbox(.08, .016, .02, .003, 1), mAdobe3, [0, ya + t * (yb - ya) - .005, z0 + .03 - t * (z0 - z1 + .03)]); }
}
// santuario de la cima: ladrillo vidriado del color del jugador, franja dorada, puerta y remates
const SW = .24, SD = .2, SH = .13;
put(group, rbox(SW, SH, SD, .004, 1), mJug, [0, y3 + SH / 2, cz]);
for (let f = 1; f < 5; f++) put(group, new THREE.BoxGeometry(SW + .002, .002, SD + .002), mOscuro, [0, y3 + f * SH / 5, cz]);
put(group, rbox(SW + .006, .014, SD + .006, .002, 1), mOro, [0, y3 + SH - .02, cz]);
put(group, rbox(.04, .07, .01, .003, 1), mOscuro, [0, y3 + .035, cz + SD / 2 + .002]);
put(group, rbox(SW + .02, .014, SD + .02, .003, 1), mJug, [0, y3 + SH + .007, cz]);   // techo vidriado: también del color del jugador
put(group, rbox(SW + .026, .006, SD + .026, .002, 1), mOro, [0, y3 + SH + .001, cz]);
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(group, new THREE.ConeGeometry(.012, .035, 4), mOro, [sx * (SW / 2 - .01), y3 + SH + .03, cz + sz * (SD / 2 - .01)], [0, Math.PI / 4, 0]);
// palmeras datileras alrededor de la plaza
const palmera = (x, z, h) => {
  for (let i = 0; i < 5; i++) put(group, new THREE.CylinderGeometry(.01, .012, h / 5, 6), mPalma, [x, Y + h / 10 + i * h / 5, z]);
  for (let k = 0; k < 7; k++) { const f = new THREE.Group(); f.position.set(x, Y + h, z); f.rotation.y = k / 7 * Math.PI * 2; group.add(f); put(f, rbox(.1, .004, .024, .002, 1), mHoja, [.045, -.015, 0], [0, 0, -.45]); }
};
palmera(-.44, .4, .2); palmera(.44, .38, .24); palmera(-.43, -.42, .22); palmera(.42, -.43, .18);
return group;
