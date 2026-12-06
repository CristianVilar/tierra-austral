// Sendero egipcio — avenida de esfinges: losas de arenisca entre dos plintos, con tres esfinges pequeñas a cada lado
// cuyo tocado (nemes) lleva franjas del color del jugador. Largo 0,74 sobre el eje X, base en y=0.
const {THREE, mat, put, rbox, extrude, mirror} = K;
const group = new THREE.Group();
const L = .74, A = .13;
const mArena = mat(0xd8c08e, {r: .95}), mLosa = mat(0xe3cfa0, {r: .9}), mJunta = mat(0xb89d6c, {r: 1}), mEsf = mat(0xcfb27a, {r: .85});
const mJug = mat(0xb33a2c, {r: .6}), mOro = mat(0xd9a93b, {r: .4, m: .5});
group.userData.setColorJugador = c => { mJug.color.set(c); };
put(group, rbox(L + .03, .018, A + .14, .006, 1), mArena, [0, .009, 0]);
put(group, rbox(L, .01, A, .003, 1), mJunta, [0, .022, 0]);
for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) put(group, rbox(L / 8 - .006, .008, A / 2 - .006, .002, 1), mLosa, [-L / 2 + (i + .5) * L / 8 + (j ? .02 : 0) * 0, .03, (j - .5) * A / 2]);
// esfinge: plinto, cuerpo echado, patas delanteras, cabeza con nemes del color del jugador mirando al camino
const esfinge = (x, s) => {
  const g = new THREE.Group(); g.position.set(x, 0, s * (A / 2 + .045)); g.rotation.y = s > 0 ? Math.PI : 0; group.add(g);
  put(g, rbox(.11, .03, .06, .004, 1), mLosa, [0, .015 + .018, 0]);
  put(g, rbox(.09, .03, .04, .012, 2), mEsf, [-.01, .045 + .018, 0]);                                   // cuerpo echado
  mirror(k => put(g, rbox(.014, .012, .036, .004, 1), mEsf, [k * .011, .037 + .018, .03]));              // patas delanteras
  put(g, rbox(.034, .022, .03, .008, 1), mEsf, [0, .07 + .018, .012]);                                    // pecho
  put(g, extrude([[-.024, 0], [.024, 0], [.015, .04], [-.015, .04]], .024, 0), mJug, [0, .074 + .018, .01]);   // nemes
  put(g, rbox(.02, .024, .012, .004, 1), mEsf, [0, .098 + .018, .025]);                                   // rostro
  put(g, rbox(.022, .008, .022, .003, 1), mJug, [0, .118 + .018, .012]);                                  // copete del nemes
};
mirror(s => { for (const x of [-.24, 0, .24]) esfinge(x, s); });
return group;
