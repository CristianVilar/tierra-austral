// Castillo griego — acrópolis: roca escarpada con muro de contención, escalinata y propileo, y en la cima un templo
// dórico períptero (6 × 9 columnas) con friso y frontones del color del jugador y tejado de mármol. Altar humeante delante.
const {THREE, mat, put, rbox, lathe, extrude, jitter, rng, mirror} = K;
const group = new THREE.Group();
const r = rng(17), seg = 6 + 4 * K.D;
const mRoca = mat(0xa39882, {r: 1}), mRoca2 = mat(0x8c826e, {r: 1}), mMuro = mat(0xc9bea6, {r: .9}), mMarmol = mat(0xf6f2e8, {r: .45}), mMarmol2 = mat(0xe4ddcd, {r: .5});
const mTeja = mat(0xdcd3c2, {r: .55}), mOscuro = mat(0x2a221a, {r: .9}), mOlivo = mat(0x7d8f55, {r: .95}), mBronce = mat(0xb07a3a, {r: .4, m: .6});
const mJug = mat(0xb33a2c, {r: .55});
group.userData.setColorJugador = c => { mJug.color.set(c); };
// roca: un bloque irregular de lados escarpados con meseta plana
const roca = jitter(new THREE.CylinderGeometry(.44, .5, .24, 9, 2), .035, 5);
const Pr = roca.attributes.position; for (let i = 0; i < Pr.count; i++) if (Pr.getY(i) > .11) Pr.setY(i, .12);
roca.computeVertexNormals();
put(group, roca, mRoca, [0, .12, 0], [0, .3, 0], [1.08, 1, 1]);
for (let k = 0; k < 7; k++) { const a = k * .9 + .4; put(group, jitter(new THREE.DodecahedronGeometry(.06 + r() * .03, 0), .015, k), k % 2 ? mRoca : mRoca2, [Math.cos(a) * .5, .04, Math.sin(a) * .5]); }
// muro de contención en el borde de la meseta y escalinata con propileo
const Y = .24;
put(group, rbox(.82, .03, .7, .006, 1), mMuro, [0, Y + .005, -.02]);
for (let i = 0; i < 9; i++) put(group, rbox(.2, .03, .045, .004, 1), mMarmol2, [0, Y - i * .027, .36 + i * .035]);
mirror(s => put(group, rbox(.03, .06, .36, .004, 1), mMuro, [s * .115, Y - .1, .5], [-.65, 0, 0]));
// propileo: dos columnas y dintel en lo alto de la escalera
mirror(s => put(group, lathe([[0, 0], [.016, 0], [.014, .14], [.02, .15], [0, .15]], seg), mMarmol, [s * .07, Y + .02, .32]));
put(group, rbox(.2, .025, .05, .004, 1), mMarmol, [0, Y + .182, .32]);
put(group, rbox(.2, .012, .05, .003, 1), mJug, [0, Y + .2, .32]);
// templo dórico sobre crepidoma de tres gradas
const TW = .5, TD = .7, cz = -.06;
for (let i = 0; i < 3; i++) put(group, rbox(TW + .08 - i * .03, .02, TD + .08 - i * .03, .003, 1), mMarmol2, [0, Y + .03 + i * .02, cz]);
const Yc = Y + .09, HC = .2;
const col = lathe([[0, 0], [.02, 0], [.018, HC - .02], [.026, HC - .01], [.028, HC], [0, HC]], seg);
const nx = 6, nz = 9;
for (let i = 0; i < nx; i++) mirror(s => put(group, col, mMarmol, [-TW / 2 + .03 + i * (TW - .06) / (nx - 1), Yc, cz + s * (TD / 2 - .03)]));
for (let j = 1; j < nz - 1; j++) mirror(s => put(group, col, mMarmol, [s * (TW / 2 - .03), Yc, cz - TD / 2 + .03 + j * (TD - .06) / (nz - 1)]));
// naos (cella) con puerta
put(group, rbox(TW - .16, HC - .02, TD - .2, .004, 1), mMarmol2, [0, Yc + (HC - .02) / 2, cz]);
put(group, rbox(.06, .12, .01, .002, 1), mOscuro, [0, Yc + .06, cz + (TD - .2) / 2 + .002]);
// arquitrabe blanco, friso del color del jugador con triglifos y cornisa
put(group, rbox(TW + .01, .025, TD + .01, .003, 1), mMarmol, [0, Yc + HC + .0125, cz]);
put(group, rbox(TW + .012, .035, TD + .012, .003, 1), mJug, [0, Yc + HC + .042, cz]);
mirror(s => { for (let i = 0; i < 12; i++) put(group, rbox(.01, .03, .004, .001, 1), mMarmol, [-TW / 2 + .02 + i * (TW - .04) / 11, Yc + HC + .042, cz + s * (TD / 2 + .008)]); });
mirror(s => { for (let i = 0; i < 16; i++) put(group, rbox(.004, .03, .01, .001, 1), mMarmol, [s * (TW / 2 + .008), Yc + HC + .042, cz - TD / 2 + .02 + i * (TD - .04) / 15]); });
put(group, rbox(TW + .04, .014, TD + .04, .003, 1), mMarmol, [0, Yc + HC + .066, cz]);
// tejado a dos aguas de mármol, frontones con tímpano del color del jugador y acroteras
const yT = Yc + HC + .073, HR = .1, an = Math.hypot(TW / 2 + .03, HR), ang = Math.atan2(HR, TW / 2 + .03);
mirror(s => put(group, rbox(an, .018, TD + .05, .004, 1), mTeja, [s * (TW / 2 + .03) / 2, yT + HR / 2, cz], [0, 0, -s * ang]));
put(group, rbox(.02, .02, TD + .06, .004, 1), mMarmol, [0, yT + HR, cz]);
mirror(s => {
  put(group, extrude([[-TW / 2 - .02, 0], [TW / 2 + .02, 0], [0, HR - .004]], .012, 0), mMarmol, [0, yT, cz + s * (TD / 2 + .02)]);
  put(group, extrude([[-TW / 2 + .02, .008], [TW / 2 - .02, .008], [0, HR - .02]], .006, 0), mJug, [0, yT, cz + s * (TD / 2 + .028)]);
  put(group, extrude([[-.02, 0], [.02, 0], [0, .035]], .008, 0), mMarmol, [0, yT + HR, cz + s * (TD / 2 + .022)]);
  mirror(k => put(group, extrude([[0, 0], [.02, 0], [0, .03]], .008, 0), mMarmol, [k * (TW / 2 + .02), yT, cz + s * (TD / 2 + .022)], [0, k > 0 ? Math.PI : 0, 0]));
});
// altar con trípode de bronce delante del templo y un olivo sagrado
put(group, rbox(.08, .04, .05, .004, 1), mMarmol2, [.18, Y + .04, .22]);
put(group, new THREE.CylinderGeometry(.02, .012, .02, 10), mBronce, [.18, Y + .07, .22]);
put(group, jitter(new THREE.IcosahedronGeometry(.06, 0), .01, 3), mOlivo, [-.3, Y + .08, .22], [0, 0, 0], [1, .8, 1]);
put(group, new THREE.CylinderGeometry(.01, .014, .06, 6), mRoca2, [-.3, Y + .03, .22]);
return group;
