// Sendero castellano — puente de piedra en arco con pretil de azulejos del color del jugador. Largo 0,74 (eje X), base en y=0
const {THREE, mat, put, rbox, extrude, jitter, rng, mirror} = K;
const group = new THREE.Group();
const L = 0.74, W = 0.2, r = rng(7);
const mArenisca = mat(0xd8b27a, {r: .9}), mArenisca2 = mat(0xc49a63, {r: .9});
const mAdoquin = mat(0xb9946a, {r: 1}), mJunta = mat(0x7d5f3d, {r: 1});
const mTerracota = mat(0xb5573a, {r: .85});
const mAzulejo = mat(0xcc3333, {r: .45});                     // color del jugador
const mBlanco = mat(0xf2ede2, {r: .8});
group.userData.setColorJugador = c => { mAzulejo.color.set(c); };

// tablero del puente con leve lomo (más alto al centro)
const N = 7, H0 = .045, H1 = .075;
const perfil = [];
for (let i = 0; i <= N; i++) { const t = i / N; perfil.push([-L / 2 + t * L, H0 + (H1 - H0) * Math.sin(Math.PI * t)]); }
// cuerpo con arco: silueta lateral con el ojo del puente recortado abajo
const ra = .15, arco = [];
for (let i = 0; i <= 10; i++) { const a = Math.PI - Math.PI * i / 10; arco.push([Math.cos(a) * ra, Math.sin(a) * ra * .32]); }
const silueta = [[-L / 2, 0], ...arco, [L / 2, 0], ...perfil.slice().reverse()];
const cuerpo = extrude(silueta, W, 0);
put(group, cuerpo, mArenisca, [0, 0, 0]);
// dovelas del arco (color más oscuro) y sombra bajo el arco
mirror(s => {
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (i + .5) / 7;
    put(group, rbox(.026, .02, .012, .003, 1), mArenisca2, [Math.cos(a) * ra * 1.04, Math.sin(a) * ra * .32 + .006, s * (W / 2 + .002)], [0, 0, a - Math.PI / 2]);
  }
});
put(group, new THREE.BoxGeometry(ra * 1.6, .01, W * .9), mJunta, [0, .004, 0]);
// adoquinado sobre el tablero (sigue el lomo)
for (let i = 0; i < N; i++) {
  const x0 = perfil[i][0], x1 = perfil[i + 1][0], y0 = perfil[i][1], y1 = perfil[i + 1][1];
  const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
  for (let k = 0; k < 3; k++) put(group, rbox(len - .006, .008, .036, .003, 1), k === 1 ? mAdoquin : mArenisca2, [xm, ym + .004, (k - 1) * .04], [0, 0, ang]);
  // pretiles bajos encalados con remate de azulejo
  mirror(s => {
    put(group, rbox(len + .002, .03, .022, .003, 1), mBlanco, [xm, ym + .018, s * (W / 2 - .011)], [0, 0, ang]);
    put(group, rbox(len + .002, .01, .028, .003, 1), mAzulejo, [xm, ym + .038, s * (W / 2 - .011)], [0, 0, ang]);
  });
}
// pilares de terracota en las cuatro puntas, con bola
mirror(sx => mirror(sz => {
  const x = sx * (L / 2 - .02);
  put(group, rbox(.034, .07, .034, .004, 1), mTerracota, [x, H0 + .035, sz * (W / 2 - .011)]);
  put(group, new THREE.SphereGeometry(.014, 8, 6), mAzulejo, [x, H0 + .082, sz * (W / 2 - .011)]);
}));
// rampas de tierra a los extremos
mirror(s => put(group, extrude([[0, 0], [.035, 0], [0, H0]], W, 0), mJunta, [s * (L / 2), 0, 0], [0, s > 0 ? 0 : Math.PI, 0]));
return group;
