// Castillo gaucho — fortín de frontera: empalizada cuadrada de troncos con foso, un mangrullo (torre de vigía de
// cuatro palos con plataforma y techito de paja), la comandancia de adobe con galería y el asta con la bandera.
// Color del jugador: la bandera del asta, el banderín del mangrullo, la puerta de la comandancia y los ponchos.
const {THREE, mat, put, rbox, lathe, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 8 + 4 * K.D;
const mAdobe = mat(0xe9dfc8, {r: 1}), mAdobe2 = mat(0xd8ccb0, {r: 1}), mZocalo = mat(0xa88a62, {r: 1}), mBase = mat(0x8f8a5a, {r: 1});
const mPatio = mat(0xa8946a, {r: 1}), mFoso = mat(0x5f6a3c, {r: 1}), mPaja = mat(0xc4a660, {r: 1}), mPaja2 = mat(0xa88c4c, {r: 1});
const mTronco = mat(0x6e5034, {r: .95}), mTronco2 = mat(0x5a4028, {r: .95}), mOscuro = mat(0x1e140c, {r: .9}), mHierro = mat(0x3a3a3c, {r: .5, m: .6});
const mJug = mat(0xb33a2c, {r: .6}), mTela = mat(0xb33a2c, {r: .8, side: THREE.DoubleSide}), mBlanco = mat(0xf2ede0, {r: .9});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
const Y = .03, S = .72;
put(group, rbox(S + .2, Y, S + .2, .01, 1), mBase, [0, Y / 2, 0]);
put(group, rbox(S + .1, .006, S + .1, .002, 1), mFoso, [0, Y + .001, 0]);   // foso seco alrededor
put(group, rbox(S - .02, .01, S - .02, .003, 1), mPatio, [0, Y + .005, 0]);
// empalizada: cuatro lados de troncos de punta, con portón al frente
const n = 15 + 3 * K.D, h0 = .17;
for (let side = 0; side < 4; side++) for (let i = 0; i < n; i++) {
  const t = -S / 2 + (i + .5) * S / n; if (side === 0 && Math.abs(t) < .07) continue;
  const h = h0 + ((i * 31 + side * 7) % 5) * .006, x = [t, S / 2, t, -S / 2][side], z = [S / 2, t, -S / 2, t][side];
  put(group, new THREE.CylinderGeometry(.015, .017, h, 6), i % 2 ? mTronco : mTronco2, [x, Y + h / 2, z]);
  put(group, new THREE.ConeGeometry(.015, .03, 6), mTronco2, [x, Y + h + .015, z]);
}
for (const yy of [.06, .13]) for (let side = 0; side < 4; side++) put(group, rbox(S, .01, .01, .002, 1), mTronco2, [0, Y + yy, 0], [0, side * Math.PI / 2, 0]).position.set(...[[0, Y + yy, S / 2 - .016], [S / 2 - .016, Y + yy, 0], [0, Y + yy, -S / 2 + .016], [-S / 2 + .016, Y + yy, 0]][side]);
// portón de dos hojas abiertas
mirror(s => { put(group, new THREE.CylinderGeometry(.02, .022, .26, 7), mTronco, [s * .075, Y + .13, S / 2]);
  put(group, rbox(.06, .15, .012, .003, 1), mTronco2, [s * .1, Y + .08, S / 2 + .03], [0, s * -1.1, 0]); });
put(group, rbox(.2, .016, .02, .003, 1), mTronco2, [0, Y + .25, S / 2]);
// mangrullo en la esquina del fondo: cuatro palos altos, plataforma, baranda, escalera y techito de paja
const mx = -S / 2 + .1, mz = -S / 2 + .1, mh = .52;
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(group, new THREE.CylinderGeometry(.008, .011, mh, 6), mTronco, [mx + sx * .055, Y + mh / 2, mz + sz * .055], [sz * .05, 0, -sx * .05]);
for (const yy of [.16, .32]) for (let k = 0; k < 2; k++) put(group, new THREE.CylinderGeometry(.004, .004, .13, 4), mTronco2, [mx, Y + yy, mz], [k ? Math.PI / 2 : 0, 0, k ? 0 : Math.PI / 2]).rotation.set(...(k ? [.6, 0, 0] : [0, 0, Math.PI / 2 + .6]));
put(group, rbox(.13, .012, .13, .003, 1), mTronco2, [mx, Y + mh - .05, mz]);
for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const b = put(group, rbox(.12, .006, .006, .001, 1), mTronco, [mx + Math.sin(a) * .06, Y + mh - .01, mz + Math.cos(a) * .06], [0, a + Math.PI / 2, 0]); }
put(group, new THREE.ConeGeometry(.1, .07, 4), mPaja, [mx, Y + mh + .06, mz], [0, Math.PI / 4, 0]);
for (let i = 0; i < 7; i++) put(group, new THREE.CylinderGeometry(.003, .003, .07, 4), mTronco2, [mx + .07, Y + .05 + i * .065, mz + .04], [0, 0, Math.PI / 2]);   // escalera
mirror(s => put(group, new THREE.CylinderGeometry(.004, .004, mh - .04, 4), mTronco2, [mx + .07, Y + (mh - .04) / 2, mz + .04 + s * .035]));
const ban = new THREE.PlaneGeometry(.08, .04, 3, 1); { const P = ban.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .006 * Math.sin((P.getX(i) + .04) * 50)); ban.computeVertexNormals(); }
put(group, new THREE.CylinderGeometry(.003, .003, .1, 4), mTronco2, [mx, Y + mh + .13, mz]);
put(group, ban, mTela, [mx + .042, Y + mh + .16, mz]);
// comandancia de adobe al fondo, con galería sobre postes y techo de paja
const cx = .1, cz = -.16, W = .36, D = .2, H = .13;
put(group, jitter(rbox(W, H, D, .01, 2), .003, 5), mAdobe, [cx, Y + H / 2, cz]);
put(group, rbox(W + .006, .025, D + .006, .004, 1), mZocalo, [cx, Y + .0125, cz]);
const gab = extrude([[-D / 2, 0], [D / 2, 0], [0, .09]], .02);
mirror(s => put(group, gab, mAdobe2, [cx + s * (W / 2 - .01), Y + H, cz], [0, Math.PI / 2, 0]));
const ang = Math.atan2(.09, D / 2), lr = Math.hypot(D / 2, .09) + .05;
mirror(s => put(group, jitter(rbox(W + .08, .03, lr, .01, 2), .004, s > 0 ? 6 : 7), mPaja, [cx, Y + H + .045, cz + s * lr / 2 * Math.cos(ang) - s * .018], [s * ang, 0, 0]));
put(group, new THREE.CylinderGeometry(.015, .015, W + .08, 7), mPaja2, [cx, Y + H + .095, cz], [0, 0, Math.PI / 2]);
put(group, rbox(W + .02, .01, .1, .003, 1), mPaja2, [cx, Y + H + .002, cz + D / 2 + .05]);   // techo de la galería
for (let i = 0; i < 4; i++) put(group, new THREE.CylinderGeometry(.006, .007, H, 6), mTronco, [cx - W / 2 + .03 + i * (W - .06) / 3, Y + H / 2, cz + D / 2 + .1]);
put(group, rbox(.06, .1, .012, .003, 1), mJug, [cx + .06, Y + .05, cz + D / 2 + .002]);
put(group, rbox(.04, .04, .008, .002, 1), mOscuro, [cx - .08, Y + .08, cz + D / 2 + .001]);
// asta con la bandera del color del jugador, al centro del patio
const fx = .2, fz = .2;
put(group, new THREE.CylinderGeometry(.03, .035, .02, 8), mAdobe2, [fx, Y + .01, fz]);
put(group, new THREE.CylinderGeometry(.005, .006, .5, 6), mBlanco, [fx, Y + .25, fz]);
const fl = new THREE.PlaneGeometry(.16, .1, 6, 2); { const P = fl.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .01 * Math.sin((P.getX(i) + .08) * 30)); fl.computeVertexNormals(); }
put(group, fl, mTela, [fx + .083, Y + .44, fz]);
// cañón viejo apuntando al portón y ponchos tendidos en la empalizada
const cn = put(group, new THREE.CylinderGeometry(.012, .016, .13, 8), mHierro, [-.16, Y + .05, .18], [Math.PI / 2 - .2, 0, 0]);
mirror(s => put(group, new THREE.TorusGeometry(.025, .006, 5, 10), mTronco2, [-.16 + s * .02, Y + .028, .17], [0, Math.PI / 2, 0]));
const pon = new THREE.PlaneGeometry(.08, .07, 2, 2);
put(group, pon, mTela, [S / 2 - .03, Y + .11, -.1], [0, Math.PI / 2, 0]); put(group, pon, mTela, [-S / 2 + .03, Y + .11, .12], [0, -Math.PI / 2, 0]);
return group;
