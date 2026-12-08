// Castillo mapuche de la época colonial — malal: plaza cercada por una empalizada de troncos de punta, con una gran ruka de lonko, el
// rehue (tronco tallado en escalones) rodeado de ramas de canelo y una torre de vigía de varas. Color del jugador:
// las banderas de tela en lo alto del rehue y de la torre, el makuñ de la entrada de la ruka y los banderines
// de las lanzas. Dentro, la caballada: dos caballos criollos y un haz de lanzas de coligüe junto al portón.
const {THREE, mat, put, rbox, lathe, jitter, mirror} = K;
const group = new THREE.Group();
const seg = 12 + 4 * K.D;
const mPaja = mat(0xb89a5a, {r: 1}), mPaja2 = mat(0x9c8048, {r: 1}), mBase = mat(0x8a7a58, {r: 1}), mPlaza = mat(0x9c8a64, {r: 1});
const mTronco = mat(0x6e5034, {r: .95}), mTronco2 = mat(0x5a4028, {r: .95}), mOscuro = mat(0x1e140c, {r: .9});
const mHoja = mat(0x3f7a3a, {r: .95}), mTallado = mat(0x8a6a44, {r: .9}), mBlanco = mat(0xe8e0cc, {r: .9});
const mColigue = mat(0xb8a86a, {r: .9}), mHierro = mat(0x5a5a5e, {r: .45, m: .6}), mCaballo = mat(0x6a4024, {r: .9}), mCaballo2 = mat(0xd8cfc0, {r: .9}), mCrin = mat(0x2a1a10, {r: .95});
const mJug = mat(0xb33a2c, {r: .75}), mTela = mat(0xb33a2c, {r: .8, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
const Y = .03, R = .42;
// caballo criollo low-poly: cuerpo, cuello, cabeza, cuatro patas y cola
const caballo = (x, z, ry, mPelo, mCrin) => { const h = new THREE.Group(); h.position.set(x, Y, z); h.rotation.y = ry; group.add(h);
  put(h, rbox(.15, .06, .055, .02, 2), mPelo, [0, .105, 0]);
  put(h, rbox(.04, .075, .035, .012, 1), mPelo, [.075, .145, 0], [0, 0, -.6]);
  put(h, rbox(.055, .03, .028, .01, 1), mPelo, [.115, .17, 0], [0, 0, -.35]);
  put(h, rbox(.05, .008, .01, .003, 1), mCrin, [.065, .175, 0], [0, 0, -.6]);
  for (const [lx, lz] of [[.055, .018], [.055, -.018], [-.055, .018], [-.055, -.018]]) put(h, new THREE.CylinderGeometry(.007, .006, .085, 5), mPelo, [lx, .043, lz]);
  put(h, new THREE.CylinderGeometry(.004, .008, .07, 5), mCrin, [-.085, .09, 0], [0, 0, -.5]);
  return h; };
// lanza de coligüe con banderín del color del jugador
const lanza = (x, z, rx, rz, l = .42) => { const g = new THREE.Group(); g.position.set(x, Y, z); g.rotation.set(rx, 0, rz); group.add(g);
  put(g, new THREE.CylinderGeometry(.003, .004, l, 5), mColigue, [0, l / 2, 0]);
  put(g, new THREE.ConeGeometry(.006, .03, 5), mHierro, [0, l + .015, 0]);
  const b = new THREE.PlaneGeometry(.05, .03, 2, 1); const P = b.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .004 * Math.sin((P.getX(i) + .025) * 60)); b.computeVertexNormals();
  put(g, b, mTela, [.026, l - .03, 0]); return g; };
put(group, new THREE.CylinderGeometry(R + .05, R + .06, Y, seg * 2), mBase, [0, Y / 2, 0]);
put(group, new THREE.CylinderGeometry(R - .02, R - .02, .006, seg * 2), mPlaza, [0, Y + .003, 0]);
// empalizada circular de troncos de punta, con un portón al frente
const n = 38 + 6 * K.D;
for (let i = 0; i < n; i++) {
  const a = i / n * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < .2) continue;
  const h = .2 + ((i * 37) % 7) * .006, x = Math.cos(a) * R, z = Math.sin(a) * R;
  put(group, new THREE.CylinderGeometry(.016, .018, h, 6), i % 3 ? mTronco : mTronco2, [x, Y + h / 2, z]);
  put(group, new THREE.ConeGeometry(.016, .035, 6), mTronco2, [x, Y + h + .017, z]);
}
for (const yy of [.07, .15]) put(group, new THREE.TorusGeometry(R - .02, .005, 4, seg * 3), mTronco2, [0, Y + yy, 0], [Math.PI / 2, 0, 0]);
// portón: dos troncos altos y un travesaño
mirror(s => put(group, new THREE.CylinderGeometry(.022, .024, .28, 7), mTronco, [s * .085, Y + .14, R]));
put(group, new THREE.CylinderGeometry(.012, .012, .22, 6), mTronco2, [0, Y + .25, R], [0, 0, Math.PI / 2]);
// ruka grande del lonko, al fondo
const rx = -.06, rz = -.12;
put(group, jitter(lathe([[.29, 0], [.28, .08], [.25, .17], [.2, .25], [.12, .29], [0, .3]], seg), .006, 4), mPaja, [rx, Y, rz], [0, 0, 0], [1.05, 1, .75]);
for (let i = 0; i < 3; i++) put(group, jitter(lathe([[.29 - i * .06, .02 + i * .07], [.24 - i * .055, .1 + i * .07]], seg), .004, 11 + i), mPaja2, [rx, Y + .01, rz], [0, 0, 0], [1.07, 1, .77]);
put(group, rbox(.17, .03, .05, .01, 1), mPaja2, [rx, Y + .29, rz]);
put(group, rbox(.1, .13, .03, .005, 1), mOscuro, [rx, Y + .065, rz + .29 * .75 - .01]);
const mk = new THREE.PlaneGeometry(.05, .12, 2, 4); { const P = mk.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .005 * Math.sin(P.getY(i) * 60)); mk.computeVertexNormals(); }
put(group, mk, mTela, [rx - .03, Y + .065, rz + .29 * .75 + .008]);
// rehue: tronco tallado en escalones, rodeado de ramas de canelo, con bandera del color del jugador
const hx = .2, hz = .12;
put(group, new THREE.CylinderGeometry(.03, .035, .36, 7), mTallado, [hx, Y + .18, hz]);
for (let i = 0; i < 5; i++) put(group, rbox(.05, .012, .03, .003, 1), mTronco2, [hx, Y + .05 + i * .06, hz + .03]);   // peldaños
put(group, new THREE.SphereGeometry(.03, 8, 6), mTallado, [hx, Y + .38, hz], [0, 0, 0], [1, .8, 1]);   // cabeza tallada
for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3;
  put(group, new THREE.CylinderGeometry(.004, .005, .26, 5), mTronco, [hx + Math.cos(a) * .05, Y + .13, hz + Math.sin(a) * .05], [Math.cos(a) * .25, 0, -Math.sin(a) * .25]);
  put(group, jitter(new THREE.IcosahedronGeometry(.03, 0), .008, i), mHoja, [hx + Math.cos(a) * .08, Y + .26, hz + Math.sin(a) * .08]); }
put(group, new THREE.CylinderGeometry(.004, .004, .2, 5), mTronco2, [hx + .02, Y + .48, hz]);
const flag = new THREE.PlaneGeometry(.12, .07, 4, 2); { const P = flag.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .008 * Math.sin((P.getX(i) + .06) * 40)); flag.computeVertexNormals(); }
put(group, flag, mTela, [hx + .085, Y + .54, hz]);
put(group, rbox(.03, .03, .004, .001, 1), mBlanco, [hx + .09, Y + .54, hz + .007], [0, 0, Math.PI / 4]);   // lucero blanco
// torre de vigía de varas junto al portón, con plataforma y bandera
const tx = -.2, tz = -.3, th = .5;
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(group, new THREE.CylinderGeometry(.008, .01, th, 6), mTronco, [tx + sx * .045, Y + th / 2, tz + sz * .045], [sz * .04, 0, -sx * .04]);
put(group, rbox(.12, .012, .12, .003, 1), mTronco2, [tx, Y + th - .04, tz]);
for (let i = 0; i < 4; i++) put(group, rbox(.11, .006, .006, .001, 1), mTronco, [tx, Y + th - .01, tz], [0, i * Math.PI / 2, 0]).position.add(new THREE.Vector3(Math.sin(i * Math.PI / 2) * .055, 0, Math.cos(i * Math.PI / 2) * .055));
for (let i = 0; i < 5; i++) put(group, new THREE.CylinderGeometry(.003, .003, .1, 4), mTronco2, [tx + .055, Y + .06 + i * .07, tz], [0, 0, Math.PI / 2]);   // escalones
put(group, new THREE.CylinderGeometry(.004, .004, .16, 5), mTronco2, [tx, Y + th + .07, tz]);
const f2 = flag.clone(); put(group, f2, mTela, [tx + .06, Y + th + .11, tz], [0, 0, 0], [.8, .8, 1]);
// caballada y haz de lanzas junto al portón
caballo(.27, -.06, 1.9, mCaballo, mCrin); caballo(.24, -.24, 2.3, mCaballo2, mCrin);
for (let i = 0; i < 5; i++) lanza(-.3 + i * .022, .16, -.1, (i - 2) * .06, .52);
put(group, new THREE.CylinderGeometry(.004, .004, .14, 4), mTronco2, [-.256, Y + .24, .15], [0, 0, Math.PI / 2]);
// fogón y canelo en la plaza
for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; put(group, jitter(new THREE.IcosahedronGeometry(.012, 0), .003, i + 3), mTronco2, [.05 + Math.cos(a) * .03, Y + .008, .22 + Math.sin(a) * .03]); }

return group;
