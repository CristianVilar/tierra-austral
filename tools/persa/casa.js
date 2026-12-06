// Pueblo persa — casa de adobe con cúpula baja de azulejos del color del jugador y una torre de viento (badgir) con
// ranuras y franja de azulejos del color del jugador. Entrada en arco apuntado (iwán) con marco turquesa, un estanque
// pequeño (hoz) delante y un ciprés.
const {THREE, mat, put, rbox, lathe, extrude, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 10 + 6 * K.D;
const mAdobe = mat(0xd9c29c, {r: 1}), mAdobe2 = mat(0xc9ae84, {r: 1}), mBase = mat(0xbfa982, {r: 1}), mOscuro = mat(0x2a1f16, {r: .9});
const mTurq = mat(0x2f9fa8, {r: .35, m: .1}), mOro = mat(0xe0b040, {r: .3, m: .7}), mAgua = mat(0x4fa7c8, {r: .15, m: .1});
const mCipres = mat(0x2f5a34, {r: 1}), mCipres2 = mat(0x3d6c3e, {r: 1}), mTronco = mat(0x5a4030, {r: 1});
const mJug = mat(0xb33a2c, {r: .35, m: .15});   // azulejos vidriados: color del jugador
group.userData.setColorJugador = c => { mJug.color.set(c); };
const W = .42, D = .38, H = .22, x0 = -.06, Y = .03;
put(group, rbox(.72, Y, .58, .008, 1), mBase, [0, Y / 2, .02]);
put(group, jitter(rbox(W, H, D, .02, 2), .004, 3), mAdobe, [x0, Y + H / 2, 0]);
// pretil con remate escalonado
mirror(s => {
  put(group, rbox(W, .025, .02, .006, 1), mAdobe2, [x0, Y + H + .012, s * (D / 2 - .01)]);
  put(group, rbox(.02, .025, D, .006, 1), mAdobe2, [x0 + s * (W / 2 - .01), Y + H + .012, 0]);
});
// cúpula baja sobre tambor, de azulejos del color del jugador, con remate dorado
const cx = x0 - .05, cz = .02;
put(group, new THREE.CylinderGeometry(.125, .13, .04, seg), mAdobe2, [cx, Y + H + .02, cz]);
put(group, lathe([[0, 0], [.13, 0], [.125, .035], [.1, .08], [.06, .115], [0, .13]], seg), mJug, [cx, Y + H + .04, cz]);
put(group, new THREE.CylinderGeometry(.132, .132, .014, seg), mTurq, [cx, Y + H + .047, cz]);   // franja turquesa en el arranque de la cúpula
put(group, new THREE.CylinderGeometry(.004, .006, .05, 6), mOro, [cx, Y + H + .19, cz]);
put(group, new THREE.SphereGeometry(.01, 8, 6), mOro, [cx, Y + H + .2, cz]);
// torre de viento (badgir): cuerpo alto, ranuras en las cuatro caras, franja de azulejos y techo plano
const bx = x0 + .13, bz = -.1, BH = .28, BW = .1;
put(group, jitter(rbox(BW, BH, BW, .008, 2), .002, 5), mAdobe, [bx, Y + H + BH / 2 - .02, bz]);
for (const [ax, az] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) for (let k = -1; k <= 1; k++)
  put(group, rbox(ax ? .006 : .014, .07, az ? .006 : .014, .002, 1), mOscuro, [bx + ax * (BW / 2 + .001) + (az ? k * .027 : 0), Y + H + BH - .08, bz + az * (BW / 2 + .001) + (ax ? k * .027 : 0)]);
put(group, rbox(BW + .012, .022, BW + .012, .003, 1), mJug, [bx, Y + H + BH - .028, bz]);
put(group, rbox(BW + .024, .014, BW + .024, .004, 1), mAdobe2, [bx, Y + H + BH - .01, bz]);
// iwán: entrada en arco apuntado con marco de azulejos turquesa
const ojiva = (w, h) => { const p = [[-w / 2, 0], [w / 2, 0], [w / 2, h * .6]]; for (let i = 1; i < 8; i++) { const t = i / 8; p.push([w / 2 * (1 - t), h * .6 + h * .4 * Math.sin(t * Math.PI / 2)]); } p.push([0, h]); for (let i = 7; i >= 1; i--) { const t = i / 8; p.push([-w / 2 * (1 - t), h * .6 + h * .4 * Math.sin(t * Math.PI / 2)]); } p.push([-w / 2, h * .6]); return p; };
put(group, rbox(.15, .19, .02, .004, 1), mTurq, [x0 + .02, Y + .095, D / 2 + .006]);
put(group, extrude(ojiva(.11, .165), .012, 0), mAdobe2, [x0 + .02, Y, D / 2 + .012]);
put(group, extrude(ojiva(.07, .12), .014, 0), mOscuro, [x0 + .02, Y, D / 2 + .016]);
put(group, rbox(.15, .012, .024, .003, 1), mJug, [x0 + .02, Y + .19, D / 2 + .008]);
// estanque (hoz) con borde turquesa y ciprés
const px = x0 + W / 2 + .1, pz = .14;
put(group, rbox(.13, .02, .13, .006, 1), mTurq, [px, Y + .01, pz]);
put(group, rbox(.1, .008, .1, .003, 1), mAgua, [px, Y + .018, pz]);
put(group, new THREE.CylinderGeometry(.008, .012, .03, 8), mAdobe2, [px, Y + .03, pz]);
const tx = px + .02, tz = -.14;
put(group, new THREE.CylinderGeometry(.008, .01, .05, 6), mTronco, [tx, Y + .025, tz]);
put(group, jitter(lathe([[0, 0], [.04, .02], [.045, .08], [.03, .17], [0, .24]], 8), .006, 7), mCipres, [tx, Y + .04, tz]);
put(group, jitter(lathe([[0, 0], [.025, .02], [.03, .06], [0, .12]], 7), .005, 8), mCipres2, [tx - .045, Y, tz + .06]);
// cántaros de agua junto a la puerta
const cant = lathe([[0, 0], [.012, 0], [.02, .025], [.014, .045], [.008, .05], [.009, .058], [0, .058]], 10), mBarro = mat(0xb86f44, {r: .85});
put(group, cant, mBarro, [x0 + .14, Y, D / 2 + .05]); put(group, cant, mBarro, [x0 + .17, Y, D / 2 + .07]);
return group;
