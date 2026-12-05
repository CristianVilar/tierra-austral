// Ladrón original — el peón gris torneado de las primeras ediciones: base redonda, cuerpo ovalado y cabeza en forma de cúpula.
// Alto ≈ 1, una sola pieza de madera gris mate. No usa color de jugador.
const {THREE, mat, put, lathe} = K;
const group = new THREE.Group();
const mGris = mat(0x8e948f, {r: .82, flat: false});
const seg = Math.max(16, Math.round(28 * (K.D || 1)));
// perfil (radio, altura) de abajo hacia arriba
const perfil = [
  [0, 0], [.2, 0], [.225, .008], [.235, .03], [.232, .05], [.22, .066], [.19, .074],   // base con canto redondeado
  [.17, .08], [.168, .11], [.175, .17], [.178, .24], [.172, .31], [.158, .38], [.14, .44], [.125, .48],   // cuerpo ovalado
  [.118, .5], [.122, .53],                                                              // cuello apenas marcado
  [.128, .58], [.13, .65], [.127, .72], [.117, .79], [.1, .85], [.076, .9], [.045, .935], [.018, .95], [0, .953]   // cabeza
];
put(group, lathe(perfil, seg), mGris, [0, 0, 0]);
return group;
