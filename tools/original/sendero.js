// Sendero original — la ficha clásica: un listón rectangular de madera, delgado y alargado, del color del jugador.
// Largo 0,74 sobre el eje X (un lado de hexágono = 1), base en y=0.
const {THREE, mat, put, rbox} = K;
const group = new THREE.Group();
const mMadera = mat(0x2f6fc0, {r: .78});                       // pintura del jugador
group.userData.setColorJugador = c => { mMadera.color.set(c); };
const L = .74, A = .09, H = .085;                              // largo, ancho, alto
put(group, rbox(L, H, A, .012, 2), mMadera, [0, H / 2, 0]);
return group;
