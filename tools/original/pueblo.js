// Pueblo original — la ficha clásica de madera pintada: casita de cinco caras (paredes y techo a dos aguas), toda del color del jugador.
// Alto ≈ 0,72 (proporción real junto al castillo de alto 1), +Z al frente; el caballete corre de adelante hacia atrás.
const {THREE, mat, put, extrude} = K;
const group = new THREE.Group();
const mMadera = mat(0x2f6fc0, {r: .78});                       // pintura del jugador
group.userData.setColorJugador = c => { mMadera.color.set(c); };
const W = .52, H = .45, P = .72, F = .78, b = .02;            // ancho (frontón), alto de pared, alto del caballete, largo, bisel (castillo ≈ 1 de alto)
const perfil = [[-W / 2 + b, b], [W / 2 - b, b], [W / 2 - b, H], [0, P - b * 1.6], [-W / 2 + b, H]];
put(group, extrude(perfil, F - 2 * b, b), mMadera, [0, 0, 0], [0, 0, 0]);

return group;
