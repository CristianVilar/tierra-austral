// Castillo chino (dinastía Qing) — torre de puerta de muralla, como las de Pekín: base de ladrillo gris con almenas
// y túnel en arco, y encima un pabellón de madera roja con doble techo de aleros curvos (tejas del color del jugador).
const {THREE, mat, put, rbox, lathe, extrude, mirror} = K;
const group = new THREE.Group();
const seg = 6 + 4 * K.D;
const mGris = mat(0x8d8f8c, {r: .9}), mGris2 = mat(0x6f716f, {r: .9}), mRojo = mat(0x9e2a22, {r: .55}), mOscuro = mat(0x1e1712, {r: .9});
const mTeja = mat(0xb33a2c, {r: .55}), mCumbrera = mat(0x3c3f44, {r: .6}), mVerde = mat(0x2f6b5a, {r: .6}), mOro = mat(0xd9a93b, {r: .35, m: .6});
group.userData.setColorJugador = c => { mTeja.color.set(c); };
function techoCurvo(largo, vuelo, alto, grosor, curl) {
  const pts = [], n = 10;
  for (let i = 0; i <= n; i++) { const t = i / n, z = -vuelo + 2 * vuelo * t, u = Math.abs(z) / vuelo; pts.push([z, alto * Math.pow(1 - u, 1.6)]); }
  for (let i = n; i >= 0; i--) { const [z, y] = pts[i]; pts.push([z, y - grosor]); }
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), {depth: largo, bevelEnabled: false, steps: 8});
  g.translate(0, 0, -largo / 2); g.rotateY(Math.PI / 2);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)) / (largo / 2), z = Math.abs(P.getZ(i)) / vuelo; P.setY(i, P.getY(i) + curl * Math.pow(x, 4) * Math.pow(z, 2)); }
  g.computeVertexNormals(); return g;
}
// base: muralla de ladrillo con talud, túnel en arco y almenas
const BW = 1.0, BD = .58, BH = .34;
put(group, extrude([[-BW / 2, 0], [BW / 2, 0], [BW / 2 - .04, BH], [-BW / 2 + .04, BH]], BD, 0), mGris, [0, 0, 0]);
for (let k = 1; k < 7; k++) put(group, new THREE.BoxGeometry(BW - .04 * k / 7 * 2 + .004, .003, BD + .004), mGris2, [0, k * BH / 7, 0]);
const arco = [[-.075, 0], [.075, 0], [.075, .16]]; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; arco.push([Math.cos(a) * .075, .16 + Math.sin(a) * .075]); } arco.push([-.075, .16]);
mirror(s => put(group, extrude(arco, .02, 0), mOscuro, [0, 0, s * (BD / 2 - .006)]));
mirror(s => { for (let i = 0; i < 12; i++) put(group, rbox(.05, .04, .03, .004, 1), mGris, [-BW / 2 + .08 + i * (BW - .16) / 11, BH + .02, s * (BD / 2 - .015)]); });
mirror(s => { for (let i = 0; i < 6; i++) put(group, rbox(.03, .04, .05, .004, 1), mGris, [s * (BW / 2 - .055), BH + .02, -BD / 2 + .06 + i * (BD - .12) / 5]); });
// pabellón: plataforma, columnas rojas, muros de celosía y dos techos curvos superpuestos
const y0 = BH, PW = .66, PD = .36;
put(group, rbox(PW + .06, .03, PD + .06, .006, 1), mGris2, [0, y0 + .015, 0]);
for (let i = 0; i < 6; i++) mirror(s => put(group, lathe([[0, 0], [.014, 0], [.014, .2], [0, .2]], seg), mRojo, [-PW / 2 + .03 + i * (PW - .06) / 5, y0 + .03, s * (PD / 2 - .02)]));
put(group, rbox(PW - .06, .19, PD - .08, .006, 1), mRojo, [0, y0 + .03 + .095, 0]);
mirror(s => { for (let i = 0; i < 5; i++) put(group, rbox(.07, .1, .006, .002, 1), mOscuro, [-.24 + i * .12, y0 + .03 + .11, s * (PD / 2 - .039)]); });
put(group, rbox(PW + .02, .025, PD + .02, .004, 1), mVerde, [0, y0 + .23 + .012, 0]);                 // viga pintada bajo el alero
put(group, techoCurvo(PW + .18, PD / 2 + .13, .1, .03, .06), mTeja, [0, y0 + .245, 0]);
put(group, rbox(PW - .14, .1, PD - .16, .006, 1), mRojo, [0, y0 + .33, 0]);
put(group, rbox(PW - .1, .02, PD - .12, .004, 1), mVerde, [0, y0 + .385, 0]);
put(group, techoCurvo(PW + .04, PD / 2 + .1, .17, .03, .06), mTeja, [0, y0 + .395, 0]);
put(group, rbox(PW - .06, .03, .035, .008, 1), mCumbrera, [0, y0 + .395 + .17, 0]);
mirror(s => put(group, rbox(.025, .05, .04, .006, 1), mCumbrera, [s * (PW / 2 - .02), y0 + .395 + .19, 0], [0, 0, s * .3]));
put(group, new THREE.SphereGeometry(.016, 10, 8), mOro, [0, y0 + .395 + .2, 0]);
return group;
