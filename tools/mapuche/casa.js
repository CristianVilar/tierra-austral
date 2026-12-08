// Pueblo mapuche — ruka: casa ovalada de paja que baja casi hasta el suelo, con la entrada mirando al oriente y el
// humo del fogón saliendo por la cumbrera. Color del jugador: el makuñ (manta tejida) que cubre la entrada y las mantas
// tendidas en la vara de secado. Al lado, un canelo, la leña apilada y un witral (telar) de varas.
const {THREE, mat, put, rbox, lathe, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 10 + 4 * K.D;
const mPaja = mat(0xb89a5a, {r: 1}), mPaja2 = mat(0x9c8048, {r: 1}), mBase = mat(0x8a7a58, {r: 1}), mTierra = mat(0x7a6448, {r: 1});
const mPalo = mat(0x6b4c30, {r: .95}), mOscuro = mat(0x1e140c, {r: .9}), mHoja = mat(0x3f7a3a, {r: .95}), mHoja2 = mat(0x5c9448, {r: .95});
const mBlanco = mat(0xe8e0cc, {r: .9}), mNegro = mat(0x2a2420, {r: .9});
const mJug = mat(0xb33a2c, {r: .8}), mTela = mat(0xb33a2c, {r: .85, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
const Y = .03;
put(group, rbox(.82, Y, .66, .01, 1), mBase, [0, Y / 2, 0]);
// cuerpo de la ruka: media cáscara de paja alargada, con dos capas para que se lea el quinchado
const prof = [[0, .34], [.12, .33], [.21, .29], [.27, .21], [.3, .12], [.31, .04], [.32, 0]];
const ruka = put(group, jitter(lathe(prof.slice().reverse(), seg), .006, 3), mPaja, [-.06, Y, -.02], [0, 0, 0], [1.2, 1, .92]);
for (let i = 0; i < 3; i++) put(group, jitter(lathe([[.29 - i * .06, .02 + i * .07], [.24 - i * .055, .1 + i * .07]], seg), .004, 7 + i), mPaja2, [-.06, Y + .01, -.02], [0, 0, 0], [1.22, 1, .94]);
// cumbrera con salida de humo
put(group, rbox(.2, .03, .05, .01, 1), mPaja2, [-.06, Y + .33, -.02]);
put(group, rbox(.05, .02, .03, .005, 1), mOscuro, [-.02, Y + .35, -.02]);
// entrada al oriente: vano oscuro, dintel de palo y makuñ del color del jugador recogido a un lado
const ex = -.06 + .32 * 1.2 - .04;
put(group, rbox(.03, .13, .1, .005, 1), mOscuro, [ex, Y + .065, -.02]);
put(group, new THREE.CylinderGeometry(.007, .007, .14, 6), mPalo, [ex + .02, Y + .14, -.02], [Math.PI / 2, 0, 0]);
mirror(s => put(group, new THREE.CylinderGeometry(.007, .008, .14, 6), mPalo, [ex + .02, Y + .07, -.02 + s * .06]));
const mk = new THREE.PlaneGeometry(.085, .13, 2, 4); { const P = mk.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .006 * Math.sin(P.getY(i) * 60)); mk.computeVertexNormals(); }
put(group, mk, mTela, [ex + .025, Y + .07, .015], [0, Math.PI / 2, 0]);
// guarda tejida (franja) en la parte baja del quinchado, junto a la entrada
for (let i = 0; i < 5; i++) put(group, rbox(.02, .014, .006, .002, 1), i % 2 ? mBlanco : mJug, [ex - .005, Y + .16, -.07 + i * .025], [0, Math.PI / 2, 0]);
// vara de secado con mantas del color del jugador
const vx = .18, vz = .22;
mirror(s => put(group, new THREE.CylinderGeometry(.006, .007, .13, 6), mPalo, [vx + s * .09, Y + .065, vz]));
put(group, new THREE.CylinderGeometry(.005, .005, .2, 6), mPalo, [vx, Y + .13, vz], [0, 0, Math.PI / 2]);
const manta = (x, w, m) => { const g = new THREE.PlaneGeometry(w, .12, 3, 3); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .004 * Math.sin(P.getX(i) * 90)); g.computeVertexNormals(); put(group, g, m, [x, Y + .07, vz + .004]); };
manta(vx - .04, .085, mTela); manta(vx + .045, .085, mTela);
for (let i = 0; i < 3; i++) put(group, rbox(.07, .008, .002, .001, 1), i % 2 ? mNegro : mBlanco, [vx - .04, Y + .065 + i * .02, vz + .009]);
// canelo: tronco claro y copa alargada
const cx = .3, cz = -.18;
put(group, new THREE.CylinderGeometry(.012, .016, .17, 7), mBlanco, [cx, Y + .085, cz]);
put(group, jitter(new THREE.IcosahedronGeometry(.075, 1), .012, 5), mHoja, [cx, Y + .21, cz], [0, 0, 0], [.9, 1.25, .9]);
put(group, jitter(new THREE.IcosahedronGeometry(.05, 0), .01, 9), mHoja2, [cx + .035, Y + .17, cz + .03]);
// leña apilada
for (let i = 0; i < 2; i++) for (let j = 0; j < 4 - i; j++) put(group, new THREE.CylinderGeometry(.011, .011, .09, 6), mPalo, [-.3 + j * .023 + i * .011, Y + .011 + i * .02, .24], [Math.PI / 2, 0, 0]);
// fogón de piedras al frente de la entrada
for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; put(group, jitter(new THREE.IcosahedronGeometry(.012, 0), .003, i), mTierra, [ex + .1 + Math.cos(a) * .028, Y + .008, .14 + Math.sin(a) * .028]); }
return group;
