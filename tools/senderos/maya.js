// Sendero maya — sacbé: calzada elevada de piedra caliza blanca con bordes de estuco del color del jugador, helechos y
// piedras sueltas a los costados. Largo 0,74 sobre el eje X, base en y=0.
const {THREE, mat, put, rbox, jitter, rng, mirror} = K;
const group = new THREE.Group();
const r = rng(29), L = .74, A = .16, H = .045;
const mMuro = mat(0xd8cfba, {r: .95}), mBlanco = mat(0xf4f0e6, {r: .85}), mBlanco2 = mat(0xe8e2d2, {r: .85}), mHelecho = mat(0x3f7a3a, {r: .95}), mHelecho2 = mat(0x5a9446, {r: .95});
const mJug = mat(0xb33a2c, {r: .7});
group.userData.setColorJugador = c => { mJug.color.set(c); };
// terraplén con muros de piedra en talud
put(group, rbox(L, H, A + .03, .006, 1), mMuro, [0, H / 2, 0]);
for (let i = 0; i < 12; i++) mirror(s => put(group, jitter(rbox(L / 12 - .006, H - .012, .012, .004, 1), .002, i + (s > 0 ? 20 : 0)), i % 2 ? mMuro : mBlanco2, [-L / 2 + (i + .5) * L / 12, H / 2, s * (A / 2 + .016)]));
// superficie de estuco blanco y bordes pintados del color del jugador
put(group, rbox(L, .01, A, .003, 1), mBlanco, [0, H + .005, 0]);
mirror(s => put(group, rbox(L, .014, .018, .003, 1), mJug, [0, H + .008, s * (A / 2 - .004)]));
// helechos y piedras a los costados
const helecho = (x, z, k) => { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + k; put(group, new THREE.BoxGeometry(.05, .003, .012), i % 2 ? mHelecho : mHelecho2, [x + Math.cos(a) * .02, .02, z + Math.sin(a) * .02], [0, -a, .5]); } };
helecho(-.24, A / 2 + .06, 0); helecho(.1, A / 2 + .065, 1); helecho(.28, -(A / 2 + .06), 2); helecho(-.06, -(A / 2 + .065), 3);
for (let k = 0; k < 4; k++) put(group, jitter(new THREE.DodecahedronGeometry(.012 + r() * .008, 0), .004, k), mMuro, [-.3 + k * .2, .01, (k % 2 ? 1 : -1) * (A / 2 + .045)]);
return group;
