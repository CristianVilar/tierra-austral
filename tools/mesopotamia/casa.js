// Pueblo mesopotámico — casa de adobe de techo plano alrededor de un patio, con las vigas de palmera asomando por la
// fachada. Color del jugador: cortina de la puerta y toldo tendido sobre la azotea. Al lado, una palmera datilera, un
// horno de pan (tannur) y una hilera de cañas.
const {THREE, mat, put, rbox, lathe, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 8 + 4 * K.D;
const mAdobe = mat(0xb08a5e, {r: 1}), mAdobe2 = mat(0x9a7650, {r: 1}), mBase = mat(0xa58a66, {r: 1}), mPatio = mat(0xc2a57c, {r: 1});
const mViga = mat(0x6e5236, {r: .95}), mOscuro = mat(0x24190f, {r: .9}), mPalma = mat(0x7a6040, {r: 1}), mHoja = mat(0x5f8a3c, {r: .95}), mHoja2 = mat(0x7aa04a, {r: .95});
const mDatil = mat(0xd08a2a, {r: .8}), mCana = mat(0xc9b46a, {r: .95});
const mJug = mat(0xb33a2c, {r: .7}), mTela = mat(0xb33a2c, {r: .8, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
const Y = .03, W = .48, D = .44, H = .2, x0 = -.08, a = .12;   // a: grosor de las alas alrededor del patio
put(group, rbox(.76, Y, .6, .008, 1), mBase, [0, Y / 2, .01]);
// cuatro alas alrededor del patio
put(group, jitter(rbox(W, H, a, .012, 2), .004, 1), mAdobe, [x0, Y + H / 2, D / 2 - a / 2]);
put(group, jitter(rbox(W, H, a, .012, 2), .004, 2), mAdobe, [x0, Y + H / 2, -D / 2 + a / 2]);
mirror(s => put(group, jitter(rbox(a, H * .92, D - 2 * a + .01, .012, 2), .004, s > 0 ? 3 : 4), mAdobe2, [x0 + s * (W / 2 - a / 2), Y + H * .46, 0]));
put(group, rbox(W - 2 * a, .006, D - 2 * a, .002, 1), mPatio, [x0, Y + .003, 0]);
put(group, lathe([[0, 0], [.022, 0], [.022, .03], [.016, .03], [.016, .004], [0, .004]], seg), mAdobe2, [x0, Y, 0]);   // pozo
// vigas de palmera que asoman por la fachada y por el costado
for (let i = 0; i < 9; i++) put(group, new THREE.CylinderGeometry(.007, .007, .03, 6), mViga, [x0 - W / 2 + .03 + i * (W - .06) / 8, Y + H - .03, D / 2 + .01], [Math.PI / 2, 0, 0]);
for (let i = 0; i < 7; i++) put(group, new THREE.CylinderGeometry(.007, .007, .03, 6), mViga, [x0 + W / 2 + .01, Y + H * .92 - .03, -D / 2 + .04 + i * (D - .08) / 6], [0, 0, Math.PI / 2]);
// puerta con cortina del color del jugador y ventanita alta
put(group, rbox(.08, .14, .02, .004, 1), mOscuro, [x0 + .08, Y + .07, D / 2 + .002]);
const cort = new THREE.PlaneGeometry(.085, .13, 3, 1); { const P = cort.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .004 * Math.sin(P.getX(i) * 120)); cort.computeVertexNormals(); }
put(group, cort, mTela, [x0 + .08, Y + .07, D / 2 + .014]);
put(group, rbox(.11, .012, .02, .003, 1), mJug, [x0 + .08, Y + .146, D / 2 + .006]);
put(group, rbox(.04, .025, .02, .003, 1), mOscuro, [x0 - .1, Y + .15, D / 2 + .002]);
// toldo del color del jugador sobre el ala del frente, con varas
const tx = x0 - .06, tz = D / 2 - a / 2;
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(group, new THREE.CylinderGeometry(.004, .004, .09, 5), mViga, [tx + sx * .1, Y + H + .045, tz + sz * .045]);
const toldo = new THREE.PlaneGeometry(.22, .11, 6, 3); toldo.rotateX(-Math.PI / 2);
{ const P = toldo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / .11; P.setY(i, -.01 * (1 - x * x)); } toldo.computeVertexNormals(); }
put(group, toldo, mTela, [tx, Y + H + .09, tz]);
// palmera datilera: tronco anillado y curvado, penachos caídos y racimos
const px = x0 + W / 2 + .12, pz = .1;
for (let i = 0; i < 7; i++) put(group, new THREE.CylinderGeometry(.013, .016, .045, 7), i % 2 ? mPalma : mViga, [px + i * .004, Y + .022 + i * .044, pz - i * .002]);
const top = [px + .028, Y + .32, pz - .014];
for (let k = 0; k < 9; k++) { const ang = k / 9 * Math.PI * 2; const f = new THREE.Group(); f.position.set(...top); f.rotation.set(0, -ang, 0); group.add(f);
  put(f, rbox(.13, .004, .03, .002, 1), k % 2 ? mHoja : mHoja2, [.06, -.02, 0], [0, 0, -.45]); }
for (let k = 0; k < 3; k++) put(group, new THREE.SphereGeometry(.012, 6, 5), mDatil, [top[0] + Math.cos(k * 2.1) * .02, top[1] - .03, top[2] + Math.sin(k * 2.1) * .02], [0, 0, 0], [1, 1.4, 1]);
// horno de pan (tannur) y cañas
put(group, lathe([[0, 0], [.035, 0], [.032, .03], [.02, .055], [.012, .06], [0, .06]], seg), mAdobe2, [px - .02, Y, pz + .17]);
for (let i = 0; i < 12; i++) put(group, new THREE.CylinderGeometry(.003, .003, .14 + (i % 3) * .02, 4), mCana, [x0 - W / 2 - .04, Y + .07, -D / 2 + .05 + i * .03], [0, 0, (i % 2 - .5) * .1]);
return group;
