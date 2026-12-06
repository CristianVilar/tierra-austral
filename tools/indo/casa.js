// Pueblo del Valle del Indo — casa rectangular de ladrillo cocido, sin ventanas hacia la calle, techo plano con pretil y
// escalera exterior de ladrillo que sube a la azotea. Color del jugador: toldo de tela tendido sobre la azotea y la
// franja pintada del pretil. Al lado, un patio cercado con pozo de ladrillo, tinajas y un desagüe cubierto.
const {THREE, mat, put, rbox, lathe, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 8 + 4 * K.D;
const mLad = mat(0xb35a3a, {r: .95}), mLad2 = mat(0x9c4b30, {r: .95}), mJunta = mat(0x7e3c26, {r: 1}), mBase = mat(0xa98a6a, {r: 1});
const mOscuro = mat(0x24170f, {r: .9}), mMadera = mat(0x6e5236, {r: .95}), mBarro = mat(0xc07a4a, {r: .85}), mAgua = mat(0x3f7f9a, {r: .2, m: .1});
const mJug = mat(0xb33a2c, {r: .7}), mTela = mat(0xb33a2c, {r: .8, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
const Y = .03, W = .44, D = .34, H = .24, x0 = -.1, z0 = -.04;
put(group, rbox(.76, Y, .6, .008, 1), mBase, [0, Y / 2, .02]);
put(group, rbox(W, H, D, .006, 1), mLad, [x0, Y + H / 2, z0]);
// hiladas de ladrillo (líneas de junta) y franja del pretil
for (let f = 1; f < 10; f++) put(group, new THREE.BoxGeometry(W + .002, .002, D + .002), mJunta, [x0, Y + f * H / 10, z0]);
mirror(s => {
  put(group, rbox(W, .03, .02, .004, 1), mLad2, [x0, Y + H + .015, z0 + s * (D / 2 - .01)]);
  put(group, rbox(.02, .03, D, .004, 1), mLad2, [x0 + s * (W / 2 - .01), Y + H + .015, z0]);
});
mirror(s => { put(group, rbox(W + .008, .014, .004, .001, 1), mJug, [x0, Y + H - .012, z0 + s * (D / 2 + .002)]); put(group, rbox(.004, .014, D + .008, .001, 1), mJug, [x0 + s * (W / 2 + .002), Y + H - .012, z0]); });   // franja pintada solo por fuera de los muros (sin tocar la azotea)
// puerta lateral pequeña (sin ventanas a la calle) y canaleta de desagüe del techo
put(group, rbox(.02, .13, .07, .003, 1), mOscuro, [x0 + W / 2 + .002, Y + .065, z0 - .08]);
put(group, rbox(.03, .012, .02, .003, 1), mLad2, [x0 - .1, Y + H - .02, z0 + D / 2 + .015]);
// escalera exterior de ladrillo adosada al frente, subiendo hacia la izquierda
const nE = 9;
for (let i = 0; i < nE; i++) put(group, rbox(.034, (i + 1) * H / nE, .06, .003, 1), i % 2 ? mLad : mLad2, [x0 + W / 2 - .03 - i * .034, Y + (i + 1) * H / nE / 2, z0 + D / 2 + .03]);
// toldo del color del jugador sobre la azotea, con cuatro varas
const tx = x0 - .05, tz = z0 - .02;
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(group, new THREE.CylinderGeometry(.004, .004, .1, 5), mMadera, [tx + sx * .11, Y + H + .05, tz + sz * .1]);
const toldo = new THREE.PlaneGeometry(.24, .22, 6, 6); toldo.rotateX(-Math.PI / 2);
{ const P = toldo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / .12, z = P.getZ(i) / .11; P.setY(i, -.012 * (1 - x * x) * (1 - z * z)); } toldo.computeVertexNormals(); }
put(group, toldo, mTela, [tx, Y + H + .1, tz]);
// patio cercado con pozo de ladrillo y tinajas
const px = x0 + W / 2 + .12, pz = z0;
mirror(s => put(group, rbox(.2, .07, .02, .004, 1), mLad2, [px, Y + .035, pz + s * .16]));
put(group, rbox(.02, .07, .34, .004, 1), mLad2, [px + .1, Y + .035, pz]);
put(group, lathe([[0, 0], [.035, 0], [.035, .05], [.025, .05], [.025, .006], [0, .006]], seg), mLad, [px - .01, Y, pz - .05]);
put(group, new THREE.CylinderGeometry(.024, .024, .004, seg), mAgua, [px - .01, Y + .04, pz - .05]);
const tin = lathe([[0, 0], [.014, 0], [.024, .03], [.018, .055], [.01, .06], [0, .06]], 10);
put(group, tin, mBarro, [px + .03, Y, pz + .07]); put(group, tin, mBarro, [px + .06, Y, pz + .1]);
// desagüe cubierto con losas a lo largo de la calle
put(group, rbox(.6, .012, .035, .003, 1), mLad2, [0, Y + .006, .27]);
for (let i = 0; i < 5; i++) put(group, rbox(.07, .008, .04, .002, 1), mBase, [-.26 + i * .13, Y + .016, .27]);
return group;
