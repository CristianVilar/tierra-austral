// Castillo inca — fortaleza de terrazas: tres muros de piedra poligonal ensamblada, cada vez más pequeños, con pasto de
// cultivo encima, escalinata central, puerta trapezoidal y en la cima un recinto (kallanka) con techo del color del jugador.
// Tejidos del color del jugador cuelgan de los muros.
const {THREE, mat, put, rbox, extrude, jitter, rng, mirror} = K;
const group = new THREE.Group();
const r = rng(23);
const mPiedras = [mat(0x948a78, {r: .95}), mat(0x7d7464, {r: .95}), mat(0xa89f8b, {r: .95})];
const mPasto = mat(0x6f9a44, {r: 1}), mPasto2 = mat(0x8ab055, {r: 1}), mOscuro = mat(0x24190f, {r: .9}), mPaja2 = mat(0xb08a3c, {r: 1});
const mJug = mat(0xb33a2c, {r: .8}), mTela = mat(0xb33a2c, {r: .8, side: THREE.DoubleSide}), mOro = mat(0xf0d36b, {r: .6, side: THREE.DoubleSide});
group.userData.setColorJugador = c => { mJug.color.set(c); mTela.color.set(c); };
// cada terraza: núcleo, piedras poligonales en la cara frontal y laterales, y pasto encima
const terraza = (w, d, y, h, k) => {
  put(group, rbox(w, h, d, .01, 1), mPiedras[0], [0, y + h / 2, 0]);
  put(group, rbox(w - .02, .02, d - .02, .006, 1), k % 2 ? mPasto : mPasto2, [0, y + h + .005, 0]);
  const filas = Math.max(2, Math.round(h / .06));
  for (let f = 0; f < filas; f++) {
    const yy = y + (f + .5) * h / filas;
    mirror(s => {
      let x = -w / 2 + (f % 2) * .03;
      while (x < w / 2 - .02) { const pw = .06 + r() * .05; const cx = Math.min(x + pw / 2, w / 2 - .025);
        if (!(s > 0 && Math.abs(cx) < .09)) put(group, jitter(rbox(pw - .008, h / filas - .008, .02, .01, 1), .005, (cx * 997 + yy * 91 + k) | 0), mPiedras[1 + ((f + (cx * 50 | 0)) & 1)], [cx, yy, s * (d / 2 - .002)]);
        x += pw; }
      let z = -d / 2 + (f % 2) * .03;
      while (z < d / 2 - .02) { const pw = .06 + r() * .05; const cz = Math.min(z + pw / 2, d / 2 - .025);
        put(group, jitter(rbox(.02, h / filas - .008, pw - .008, .01, 1), .005, (cz * 991 + yy * 37 + k) | 0), mPiedras[1 + ((f + (cz * 50 | 0)) & 1)], [s * (w / 2 - .002), yy, cz]);
        z += pw; }
    });
  }
  // tejidos colgados en la cara frontal, a ambos lados de la escalera
  mirror(s => {
    const t = new THREE.PlaneGeometry(.06, h * .8); t.translate(0, -h * .4, 0);
    put(group, t, mTela, [s * (w / 2 - .09), y + h - .005, d / 2 + .016]);
    put(group, new THREE.BoxGeometry(.06, .012, .004), mOro, [s * (w / 2 - .09), y + h * .45, d / 2 + .019]);
  });
};
terraza(1.0, .96, 0, .2, 0);
terraza(.76, .72, .2, .18, 1);
terraza(.52, .5, .38, .16, 2);
// escalinata central que sube por las tres terrazas
for (let i = 0; i < 14; i++) put(group, rbox(.13, .04, .05, .006, 1), mPiedras[2], [0, i * .038 + .02, .48 - i * .036]);
// puerta trapezoidal en la terraza baja (al costado de la escalera)
mirror(s => put(group, extrude([[-.04, 0], [.04, 0], [.028, .13], [-.028, .13]], .03, 0), mOscuro, [s * .3, .02, .482]));
// kallanka en la cima: muros de piedra, puerta trapezoidal y techo a dos aguas del color del jugador
const y0 = .54, KW = .34, KD = .22, KH = .14;
put(group, rbox(KW, KH, KD, .01, 1), mPiedras[2], [0, y0 + KH / 2, -.04]);
put(group, extrude([[-.035, 0], [.035, 0], [.025, .1], [-.025, .1]], .02, 0), mOscuro, [0, y0, -.04 + KD / 2 + .003]);
mirror(s => put(group, extrude([[-KW / 2, 0], [KW / 2, 0], [0, .16]], .02, 0), mPiedras[2], [0, y0 + KH, -.04 + s * (KD / 2 - .01)]));
const HR = .16, an = Math.hypot(KW / 2 + .04, HR), ang = Math.atan2(HR, KW / 2 + .04);
mirror(s => put(group, jitter(new THREE.BoxGeometry(an, .035, KD + .08, 4, 1, 4), .006, s > 0 ? 5 : 6), mJug, [s * (KW / 2 + .04) / 2, y0 + KH + HR / 2, -.04], [0, 0, -s * ang]));
put(group, new THREE.CylinderGeometry(.02, .02, KD + .1, 7), mPaja2, [0, y0 + KH + HR - .004, -.04], [Math.PI / 2, 0, 0]);
return group;
