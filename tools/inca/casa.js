// Pueblo inca — casa de piedra pirca con puerta trapezoidal y techo de paja de ichu a dos aguas, muy empinado.
// Color del jugador: cumbrera de fibra teñida, tejido en la puerta y una manta tendida en un bastidor junto a la casa.
const {THREE, mat, put, rbox, extrude, jitter, rng, mirror} = K;
const group = new THREE.Group();
const r = rng(11);
const mPiedras = [mat(0x8f8676, {r: .95}), mat(0x7b7364, {r: .95}), mat(0xa39a88, {r: .95})];
const mPaja = mat(0xc9a24f, {r: 1}), mPaja2 = mat(0xb08a3c, {r: 1}), mOscuro = mat(0x24190f, {r: .9}), mMadera = mat(0x6b4a2b, {r: .9});
const mJug = mat(0xb33a2c, {r: .8, side: THREE.DoubleSide}), mJugR = mat(0xb33a2c, {r: .9}), mJug2 = mat(0xf0d36b, {r: .8, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mJugR.color.set(c); };
const W = .56, D = .46, H = .3;
put(group, rbox(W + .04, .025, D + .04, .006, 1), mPiedras[1], [0, .0125, 0]);
put(group, rbox(W - .02, H, D - .02, .01, 1), mPiedras[0], [0, .025 + H / 2, 0]);
// piedras de la pirca en las cuatro caras
const cara = (largo, fn) => { for (let f = 0; f < 5; f++) { let x = -largo / 2 + (f % 2) * .03; while (x < largo / 2 - .03) { const w = .05 + r() * .045; fn(Math.min(x + w / 2, largo / 2 - .02), .025 + .03 + f * .058, w - .008, .05); x += w; } } };
mirror(s => {
  cara(W - .02, (x, y, w, h) => { if (s > 0 && Math.abs(x) < .07 && y < .25) return; put(group, jitter(rbox(w, h, .02, .008, 1), .004, (x * 999 + y * 77) | 0), mPiedras[(x * 100 + y * 31 | 0) & 1 ? 2 : 1], [x, y, s * (D / 2 - .004)]); });
  cara(D - .02, (z, y, w, h) => put(group, jitter(rbox(.02, h, w, .008, 1), .004, (z * 999 + y * 53) | 0), mPiedras[(z * 100 + y * 17 | 0) & 1 ? 2 : 1], [s * (W / 2 - .004), y, z]));
});
// puerta trapezoidal y tejido del color del jugador
put(group, extrude([[-.065, 0], [.065, 0], [.045, .22], [-.045, .22]], .03, 0), mOscuro, [0, .025, D / 2 - .004]);
const tej = new THREE.PlaneGeometry(.1, .17, 1, 4); tej.translate(0, -.085, 0);
put(group, tej, mJug, [0, .025 + .215, D / 2 + .016]);
for (let i = 0; i < 3; i++) put(group, new THREE.BoxGeometry(.1, .012, .004), mJug2, [0, .025 + .17 - i * .05, D / 2 + .019]);
// hastiales de piedra y techo de ichu muy empinado, con alero y textura de mechones
const HR = .36;
mirror(s => put(group, extrude([[-(W - .02) / 2, 0], [(W - .02) / 2, 0], [0, HR - .04]], .03, 0), mPiedras[0], [0, .025 + H, s * (D / 2 - .025)], [0, 0, 0]));
const ancho = Math.hypot(W / 2 + .06, HR), ang = Math.atan2(HR, W / 2 + .06);
mirror(s => {
  const faldon = jitter(new THREE.BoxGeometry(ancho, .05, D + .1, 6, 1, 6), .01, s > 0 ? 3 : 4);
  put(group, faldon, mPaja, [s * (W / 2 + .06) / 2, .025 + H + HR / 2 - .01, 0], [0, 0, -s * ang]);
  for (let i = 0; i < 4; i++) put(group, new THREE.BoxGeometry(ancho * .98, .01, .012), mPaja2, [s * (W / 2 + .06) / 2, .025 + H + HR / 2 + .015, -D / 2 + .04 + i * (D / 3)], [0, 0, -s * ang]);
});
put(group, jitter(new THREE.CylinderGeometry(.034, .034, D + .12, 7), .005, 9), mJugR, [0, .025 + H + HR, 0], [Math.PI / 2, 0, 0]);   // cumbrera de fibra teñida: color del jugador
for (const z of [-.18, 0, .18]) put(group, new THREE.TorusGeometry(.036, .006, 4, 10), mPaja2, [0, .025 + H + HR, z]);
// bastidor de madera con una manta tejida del color del jugador, a un costado
const bx = W / 2 + .16, bz = .05;
mirror(s => put(group, new THREE.CylinderGeometry(.007, .008, .2, 6), mMadera, [bx, .1, bz + s * .12]));
put(group, new THREE.CylinderGeometry(.006, .006, .26, 6), mMadera, [bx, .2, bz], [Math.PI / 2, 0, 0]);
mirror(s => {                                                  // manta colgada sobre la vara, cayendo a ambos lados
  const p = new THREE.PlaneGeometry(.24, .15); p.translate(0, -.075, 0); p.rotateY(Math.PI / 2);
  put(group, p, mJug, [bx, .2, bz], [0, 0, s * .45]);
  for (const d of [.05, .1]) put(group, new THREE.BoxGeometry(.004, .01, .24), mJug2, [bx + s * Math.sin(.45) * d + s * .003, .2 - Math.cos(.45) * d, bz], [0, 0, s * .45]);
});
return group;
