// Castillo azteca — Templo Mayor: pirámide de cuatro cuerpos en talud con doble escalinata, cabezas de serpiente al pie,
// y dos santuarios en la cima: el de Huitzilopochtli del color del jugador y el de Tláloc en azul y blanco.
const {THREE, mat, put, rbox, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const mPiedra = mat(0xbfb39a, {r: .95}), mPiedra2 = mat(0xa99d84, {r: .95}), mCal = mat(0xf0e8d6, {r: .85}), mOscuro = mat(0x1e1610, {r: .9});
const mAzul = mat(0x3a7cc0, {r: .6}), mBlanco = mat(0xf4f0e6, {r: .8}), mVerde = mat(0x4a8a5a, {r: .6}), mAgua = mat(0x4f9fc7, {r: .2, m: .1});
const mJug = mat(0xb33a2c, {r: .6});
group.userData.setColorJugador = c => { mJug.color.set(c); };
// recinto sobre el lago: plaza de piedra con un borde de agua
put(group, rbox(1.06, .012, 1.06, .006, 1), mAgua, [0, .006, 0]);
put(group, rbox(.98, .03, .98, .008, 1), mPiedra2, [0, .02, 0]);
const Y = .035;
// cuatro cuerpos en talud con moldura blanca
const cuerpos = [[.8, .7, .09], [.68, .6, .085], [.56, .5, .08], [.46, .42, .075]];
let y = Y;
for (const [w, d, h] of cuerpos) {
  put(group, extrude([[-w / 2, 0], [w / 2, 0], [w / 2 - .02, h], [-w / 2 + .02, h]], d, 0), mPiedra, [0, y, -.04]);
  put(group, rbox(w - .03, .012, d + .004, .003, 1), mCal, [0, y + h - .004, -.04]);
  y += h;
}
const yTop = y;
// doble escalinata con alfardas al centro y a los costados
const zF = -.04 + .35, zT = -.04 + .21, pasos = 16, lenE = Math.hypot(yTop - Y, zF - zT), angE = Math.atan2(yTop - Y, zF - zT);
mirror(s => {
  for (let i = 0; i < pasos; i++) { const t = (i + .5) / pasos; put(group, rbox(.13, .02, .03, .003, 1), mCal, [s * .1, Y + t * (yTop - Y) - .006, zF + .015 - t * (zF - zT + .015)]); }
  put(group, rbox(.026, .03, lenE + .03, .005, 1), s > 0 ? mAzul : mJug, [s * .175, (Y + yTop) / 2 + .01, (zF + zT) / 2 + .01], [angE, 0, 0]);
});
put(group, rbox(.03, .03, lenE + .03, .005, 1), mPiedra2, [0, (Y + yTop) / 2 + .01, (zF + zT) / 2 + .01], [angE, 0, 0]);
// cabezas de serpiente al pie de las alfardas
for (const x of [-.175, 0, .175]) {
  put(group, rbox(.05, .035, .06, .012, 2), mPiedra2, [x, Y + .018, zF + .05]);
  put(group, rbox(.04, .01, .02, .003, 1), mOscuro, [x, Y + .012, zF + .081]);
  put(group, rbox(.012, .012, .012, .003, 1), mVerde, [x, Y + .035, zF + .05]);
}
// santuarios en la cima: base, muros, techo y remates
const santuario = (x, muro, techo, deco) => {
  put(group, rbox(.17, .02, .17, .004, 1), mCal, [x, yTop + .01, -.06]);
  put(group, rbox(.14, .12, .13, .004, 1), muro, [x, yTop + .02 + .06, -.06]);
  put(group, rbox(.05, .08, .01, .002, 1), mOscuro, [x, yTop + .02 + .04, .007]);
  put(group, rbox(.16, .07, .15, .004, 1), techo, [x, yTop + .14 + .035, -.06]);
  for (let i = 0; i < 4; i++) put(group, rbox(.024, .03, .024, .004, 1), deco, [x - .06 + i * .04, yTop + .21 + .015, -.06]);
  return x;
};
santuario(-.11, mCal, mJug, mJug);                   // Huitzilopochtli: color del jugador
santuario(.11, mCal, mAzul, mBlanco);                // Tláloc: azul y blanco
for (let i = 0; i < 4; i++) put(group, new THREE.TorusGeometry(.012, .004, 4, 8), mBlanco, [.11, yTop + .16, -.06 + .076], [0, 0, 0]);
// tzompantli no; en su lugar braseros a los lados de la plaza
mirror(s => {
  put(group, rbox(.05, .05, .05, .006, 1), mPiedra2, [s * .4, Y + .025, .36]);
  put(group, new THREE.CylinderGeometry(.03, .02, .03, 10), mPiedra, [s * .4, Y + .065, .36]);
  put(group, new THREE.ConeGeometry(.02, .04, 6), mJug, [s * .4, Y + .095, .36]);
});
return group;
