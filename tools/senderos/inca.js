// Sendero inca — tramo del Qhapaq Ñan: dos rampas de piedra con escalones y, entre ellas, un pequeño puente colgante
// de fibra (como el Q'eswachaka) sobre un arroyo. Cuerdas de la baranda del color del jugador.
// Largo 0,74 sobre el eje X, base en y=0.
const {THREE, mat, put, rbox, jitter, rng, mirror} = K;
const group = new THREE.Group();
const r = rng(5), L = .74, A = .14;
const mPiedras = [mat(0x948a78, {r: .95}), mat(0xa89f8b, {r: .95})], mTierra = mat(0x7a6448, {r: 1}), mAgua = mat(0x4f9fc7, {r: .2, m: .1});
const mFibra = mat(0xc9a24f, {r: 1}), mFibra2 = mat(0xa8873c, {r: 1}), mJug = mat(0xb33a2c, {r: .7});
group.userData.setColorJugador = c => { mJug.color.set(c); };
// arroyo bajo el puente
put(group, rbox(.3, .006, A + .14, .002, 1), mAgua, [0, .003, 0]);
// estribos de piedra con escalones (bajan hacia el puente)
const HE = .07, LE = .22;
mirror(s => {
  put(group, rbox(LE, .02, A + .1, .006, 1), mTierra, [s * (L / 2 - LE / 2), .01, 0]);
  for (let i = 0; i < 4; i++) {
    const h = HE - i * .012;
    put(group, jitter(rbox(LE / 4 - .004, h, A, .006, 1), .003, i + (s > 0 ? 9 : 0)), mPiedras[i & 1], [s * (L / 2 - (i + .5) * LE / 4), .02 + h / 2, 0]);
  }
  // pilares de amarre
  mirror(k => put(group, jitter(rbox(.03, .09, .03, .006, 1), .003, 7 + k), mPiedras[1], [s * (L / 2 - LE + .015), .02 + HE + .02, k * (A / 2 - .01)]));
});
// puente colgante: cables curvos (catenaria) y tablero de fibra trenzada
const x0 = -(L / 2 - LE + .015), x1 = -x0, n = 16, flecha = .03, yA = .02 + HE + .05;
const curva = (t, y) => [x0 + (x1 - x0) * t, y - flecha * 4 * t * (1 - t)];
for (let i = 0; i < n; i++) {
  const t = (i + .5) / n, [x, y] = curva(t, yA - .045);
  put(group, rbox((x1 - x0) / n - .003, .008, A - .03, .002, 1), i & 1 ? mFibra : mFibra2, [x, y, 0]);
}
mirror(k => {
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, [ax, ay] = curva(t0, yA), [bx, by] = curva(t1, yA);
    const len = Math.hypot(bx - ax, by - ay), ang = Math.atan2(by - ay, bx - ax);
    put(group, new THREE.CylinderGeometry(.004, .004, len, 5), mJug, [(ax + bx) / 2, (ay + by) / 2, k * (A / 2 - .01)], [0, 0, ang - Math.PI / 2]);
    if (i % 2 === 0) put(group, new THREE.CylinderGeometry(.0018, .0018, .045, 4), mFibra2, [(ax + bx) / 2, (ay + by) / 2 - .022, k * (A / 2 - .01)]);
  }
});
return group;
