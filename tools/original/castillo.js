// Castillo original — la ficha clásica de madera pintada: un cuerpo alto a dos aguas con un cuerpo bajo de techo plano al costado,
// todo de una pieza y del color del jugador. Alto ≈ 1 (caballete), +Z al frente.
const {THREE, mat, put, extrude} = K;
const group = new THREE.Group();
const mMadera = mat(0x2f6fc0, {r: .78});                       // pintura del jugador
group.userData.setColorJugador = c => { mMadera.color.set(c); };
const b = .022, F = .72;                                       // bisel y fondo de la pieza
// silueta frontal: cuerpo bajo (izquierda, techo plano) + cuerpo alto con frontón (derecha)
const x0 = -.6, xm = -.1, x1 = .6, hb = .52, hp = .86, pico = 1.18;   // el cuerpo alto sobresale claramente del bajo
const perfil = [[x0 + b, b], [x1 - b, b], [x1 - b, hp], [(xm + x1) / 2, pico - b * 1.6], [xm, hp], [xm, hb - b], [x0 + b, hb - b]];
put(group, extrude(perfil, F - 2 * b, b), mMadera, [0, 0, 0]);
return group;
