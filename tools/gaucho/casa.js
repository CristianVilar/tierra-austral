// Pueblo gaucho — rancho de adobe encalado con techo de paja a dos aguas, alero sobre palos y la cumbrera atada,
// a la sombra de un ombú. Color del jugador: la puerta y los postigos pintados, y el poncho tendido en el palenque.
// Al lado, el palenque para atar el caballo, un pozo de balde y un banco de troncos.
const {THREE, mat, put, rbox, lathe, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 8 + 4 * K.D;
const mAdobe = mat(0xe9dfc8, {r: 1}), mAdobe2 = mat(0xd8ccb0, {r: 1}), mZocalo = mat(0xa88a62, {r: 1}), mBase = mat(0x8f8a5a, {r: 1});
const mPaja = mat(0xc4a660, {r: 1}), mPaja2 = mat(0xa88c4c, {r: 1}), mPalo = mat(0x6b4c30, {r: .95}), mOscuro = mat(0x1e140c, {r: .9});
const mOmbu = mat(0x6e5a44, {r: 1}), mHoja = mat(0x3e6e34, {r: .95}), mHoja2 = mat(0x57873f, {r: .95}), mPiedra = mat(0x9a948a, {r: .95});
const mJug = mat(0xb33a2c, {r: .6}), mTela = mat(0xb33a2c, {r: .8, side: THREE.DoubleSide}), mGuarda = mat(0x2a2420, {r: .9});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
const Y = .03, W = .44, D = .26, H = .15, x0 = -.1, z0 = -.04;
put(group, rbox(.84, Y, .64, .01, 1), mBase, [0, Y / 2, 0]);
// muros de adobe con zócalo y hastiales
put(group, jitter(rbox(W, H, D, .01, 2), .003, 1), mAdobe, [x0, Y + H / 2, z0]);
put(group, rbox(W + .006, .03, D + .006, .004, 1), mZocalo, [x0, Y + .015, z0]);
const gab = extrude([[-D / 2, 0], [D / 2, 0], [0, .11]], .02);
mirror(s => put(group, gab, mAdobe2, [x0 + s * (W / 2 - .01), Y + H, z0], [0, Math.PI / 2, 0]));
// techo de paja a dos aguas, grueso y con alero, más la cumbrera atada
const ang = Math.atan2(.11, D / 2), lr = Math.hypot(D / 2, .11) + .06;
mirror(s => { put(group, jitter(rbox(W + .1, .035, lr, .012, 2), .005, s > 0 ? 3 : 4), mPaja, [x0, Y + H + .055, z0 + s * lr / 2 * Math.cos(ang) - s * .02], [s * ang, 0, 0]);
  put(group, rbox(W + .1, .012, .02, .004, 1), mPaja2, [x0, Y + H + .005, z0 + s * (D / 2 + .05)]); });
put(group, new THREE.CylinderGeometry(.018, .018, W + .1, 7), mPaja2, [x0, Y + H + .115, z0], [0, 0, Math.PI / 2]);
for (let i = 0; i < 4; i++) put(group, new THREE.TorusGeometry(.019, .003, 4, 8), mPalo, [x0 - W / 2 + .03 + i * (W - .06) / 3, Y + H + .115, z0], [0, Math.PI / 2, 0]);
// alero del frente sobre tres palos
const zf = z0 + D / 2;
for (let i = 0; i < 3; i++) put(group, new THREE.CylinderGeometry(.006, .007, H + .02, 6), mPalo, [x0 - W / 2 + .05 + i * (W - .1) / 2, Y + (H + .02) / 2, zf + .07]);
// puerta y postigos pintados del color del jugador
put(group, rbox(.075, .12, .012, .003, 1), mJug, [x0 + .08, Y + .06, zf + .002]);
put(group, rbox(.08, .008, .014, .002, 1), mPalo, [x0 + .08, Y + .125, zf + .003]);
put(group, rbox(.05, .045, .008, .002, 1), mOscuro, [x0 - .1, Y + .09, zf + .001]);
mirror(s => put(group, rbox(.026, .05, .008, .002, 1), mJug, [x0 - .1 + s * .04, Y + .09, zf + .004]));
// ombú: tronco ancho y bajo con raíces, copa enorme
const ox = .27, oz = -.14;
put(group, jitter(lathe([[.08, 0], [.05, .03], [.04, .1], [.045, .16], [0, .17]], seg), .01, 8), mOmbu, [ox, Y, oz]);
for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; put(group, new THREE.CylinderGeometry(.012, .02, .1, 5), mOmbu, [ox + Math.cos(a) * .07, Y + .012, oz + Math.sin(a) * .07], [Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3]); }
for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + .4; put(group, new THREE.CylinderGeometry(.012, .018, .12, 5), mOmbu, [ox + Math.cos(a) * .04, Y + .2, oz + Math.sin(a) * .04], [Math.sin(a) * .6, 0, -Math.cos(a) * .6]); }
put(group, jitter(new THREE.IcosahedronGeometry(.13, 1), .02, 21), mHoja, [ox, Y + .3, oz], [0, 0, 0], [1.25, .72, 1.15]);
put(group, jitter(new THREE.IcosahedronGeometry(.08, 1), .015, 22), mHoja2, [ox - .07, Y + .34, oz + .06], [0, 0, 0], [1.2, .7, 1]);
put(group, jitter(new THREE.IcosahedronGeometry(.07, 1), .015, 23), mHoja2, [ox + .08, Y + .32, oz - .05], [0, 0, 0], [1.2, .7, 1]);
// palenque con el poncho del color del jugador (con guarda oscura)
const px = .12, pz = .22;
mirror(s => put(group, new THREE.CylinderGeometry(.007, .008, .12, 6), mPalo, [px + s * .1, Y + .06, pz]));
put(group, new THREE.CylinderGeometry(.006, .006, .23, 6), mPalo, [px, Y + .11, pz], [0, 0, Math.PI / 2]);
const pon = new THREE.PlaneGeometry(.1, .14, 3, 4); { const P = pon.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .005 * Math.sin(P.getX(i) * 70)); pon.computeVertexNormals(); }
mirror(s => put(group, pon, mTela, [px - .02, Y + .065, pz + s * .006], [s * .16, 0, 0], [1, .55, 1]));
mirror(s => put(group, rbox(.1, .008, .002, .001, 1), mGuarda, [px - .02, Y + .045, pz + s * .016], [s * .16, 0, 0]));
// pozo de balde con roldana
const wx = -.32, wz = .2;
put(group, lathe([[.045, 0], [.05, 0], [.05, .05], [.04, .05], [.04, .006], [0, .006]], seg), mPiedra, [wx, Y, wz]);
mirror(s => put(group, new THREE.CylinderGeometry(.005, .006, .13, 5), mPalo, [wx + s * .045, Y + .065, wz]));
put(group, new THREE.CylinderGeometry(.004, .004, .1, 5), mPalo, [wx, Y + .125, wz], [0, 0, Math.PI / 2]);
put(group, new THREE.CylinderGeometry(.012, .01, .02, 8), mPalo, [wx, Y + .085, wz]);
// banco de troncos junto a la puerta
put(group, rbox(.12, .012, .03, .003, 1), mPalo, [x0 + .2, Y + .04, zf + .05]);
mirror(s => put(group, rbox(.012, .034, .025, .002, 1), mPalo, [x0 + .2 + s * .045, Y + .017, zf + .05]));
return group;
