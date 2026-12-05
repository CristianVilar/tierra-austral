// Sendero futurista — vía magnética: losa grafito flotante sobre pilones, carenado blanco con franja del color del jugador,
// barandas de vidrio con pasamanos de luz, arco de acceso, cápsula de transporte y paneles solares. Largo 0,74 (eje X), base en y=0
const {THREE, mat, put, rbox, lathe, mirror} = K;
const group = new THREE.Group();
const L = 0.74;
const mGrafito = mat(0x232a33, {r: .45, m: .35}), mPanel = mat(0x3c4757, {r: .4}), mMetal = mat(0x9aa5ae, {m: .75, r: .28});
const mBlanco = mat(0xeef2f5, {r: .35}), mOscuro = mat(0x14181e, {r: .3, m: .4});
const glow = (c, k = 1.1) => { const m = mat(c, {r: .3}); if (m.emissive) { m.emissive.set(c); m.emissiveIntensity = k; } return m; };
const mCian = glow(0x3fe0ff), mJug = glow(0xcc3333), mJugMate = mat(0xcc3333, {r: .4});      // color del jugador
const mVidrio = new THREE.MeshStandardMaterial({color: 0x9fe8ff, roughness: .05, metalness: .1, transparent: true, opacity: .32, depthWrite: false});
const mSolar = mat(0x1b2f5c, {r: .2, m: .5}), mVentana = mat(0x0f1a26, {r: .1, m: .6});
group.userData.setColorJugador = c => {
  mJug.color.set(c); if (mJug.emissive) mJug.emissive.set(c);
  mJugMate.color.set(c);
};

const Y = .05;                                                     // altura de la losa
// placa de anclaje en el suelo con anillo de luz bajo la vía
put(group, rbox(L - .1, .006, .1, .003, 1), mOscuro, [0, .003, 0]);
mirror(s => put(group, rbox(L - .14, .003, .006, .001, 1), mCian, [0, .007, s * .044]));
// pilones de tres patas con anillo de levitación
mirror(s => {
  const x = s * (L / 2 - .11);
  put(group, new THREE.CylinderGeometry(.028, .034, .01, 8), mGrafito, [x, .008, 0]);
  put(group, lathe([[0, 0], [.016, 0], [.011, .02], [.011, Y - .03], [.018, Y - .022], [0, Y - .022]], 10), mMetal, [x, .012, 0]);
  put(group, new THREE.TorusGeometry(.021, .0035, 4, 14), mCian, [x, Y - .02, 0], [Math.PI / 2, 0, 0]);
  mirror(z => put(group, rbox(.008, .02, .05, .002, 1), mGrafito, [x, .02, z * .02], [z * .5, 0, 0]));   // aletas
});
// losa flotante: núcleo grafito + carenado blanco a los costados con franja del color del jugador
put(group, rbox(L, .018, .17, .008, 2), mGrafito, [0, Y, 0]);
mirror(s => {
  put(group, rbox(L - .02, .024, .022, .009, 2), mBlanco, [0, Y - .002, s * .086]);
  put(group, rbox(L - .06, .006, .004, .001, 1), mJug, [0, Y - .002, s * .098]);            // franja lateral (color del jugador)
  for (let i = 0; i < 7; i++) put(group, new THREE.SphereGeometry(.0035, 6, 4), mCian, [-L / 2 + .07 + i * (L - .14) / 6, Y - .013, s * .095]);   // luces de posición
});
// cubierta: paneles con juntas
for (let i = 0; i < 6; i++) put(group, rbox((L - .04) / 6 - .006, .004, .12, .002, 1), mPanel, [-L / 2 + .02 + (L - .04) / 6 * (i + .5), Y + .011, 0]);
// carril central: dos líneas y chevrones del color del jugador
mirror(s => put(group, rbox(L - .08, .004, .006, .002, 1), mJug, [0, Y + .0135, s * .026]));
for (let i = 0; i < 6; i++) {
  const x = -L / 2 + .09 + i * (L - .18) / 5;
  mirror(s => put(group, rbox(.03, .005, .008, .002, 1), mJug, [x - .009, Y + .014, s * .009], [0, s * .75, 0]));
}
// barandas de vidrio con postes y pasamanos de luz cian
mirror(s => {
  const z = s * .076, HV = .04;
  put(group, new THREE.BoxGeometry(L - .14, HV, .003), mVidrio, [0, Y + .01 + HV / 2, z]);
  put(group, rbox(L - .13, .006, .008, .002, 1), mCian, [0, Y + .012 + HV, z]);
  for (let i = 0; i < 5; i++) put(group, rbox(.006, HV + .004, .01, .002, 1), mBlanco, [-(L - .14) / 2 + i * (L - .14) / 4, Y + .01 + HV / 2, z]);
});
// arco de acceso en una punta: marco blanco, aro interior del color del jugador y antena
{
  const x = L / 2 - .035, HA = .12, W = .16;
  mirror(s => put(group, rbox(.026, HA, .016, .005, 2), mBlanco, [x, Y + HA / 2, s * (W / 2)]));
  put(group, rbox(.026, .02, W + .016, .006, 2), mBlanco, [x, Y + HA, 0]);
  put(group, rbox(.028, .006, W - .02, .002, 1), mJug, [x, Y + HA - .015, 0]);
  mirror(s => put(group, rbox(.012, HA - .03, .004, .0015, 1), mJug, [x, Y + (HA - .03) / 2 + .005, s * (W / 2 - .01)]));
  put(group, rbox(.03, .01, .03, .003, 1), mOscuro, [x, Y + HA + .015, 0]);
  put(group, new THREE.CylinderGeometry(.0018, .0018, .05, 4), mMetal, [x, Y + HA + .045, 0]);
  put(group, new THREE.SphereGeometry(.006, 8, 6), mJug, [x, Y + HA + .072, 0]);
}
// cápsula de transporte que va y vuelve por la vía (parte móvil: no se fusiona)
const capsula = new THREE.Group();
{
  const mCasco = mat(0xf4f7fa, {r: .25, flat: false}), mCabina = mat(0x0d1824, {r: .08, m: .5, flat: false});
  // casco aerodinámico: perfil torneado acostado a lo largo de X (punta delantera más aguda)
  const perfil = [[0, -.062], [.008, -.06], [.016, -.052], [.021, -.038], [.023, -.015], [.023, .02], [.021, .04], [.016, .054], [.009, .063], [0, .068]];
  put(capsula, lathe(perfil, 20), mCasco, [0, 0, 0], [0, 0, -Math.PI / 2], [1, 1, .82]);
  // cabina de vidrio oscuro en la parte delantera superior
  put(capsula, new THREE.SphereGeometry(.019, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mCabina, [.02, .013, 0], [0, 0, 0], [2.1, .95, .86]);
  mirror(z => put(capsula, rbox(.07, .004, .002, .001, 1), mJugMate, [-.012, .003, z * .0185]));             // filete lateral
  // falda del color del jugador y colchón magnético
  put(capsula, rbox(.104, .007, .04, .003, 2), mJugMate, [0, -.012, 0]);
  put(capsula, rbox(.08, .003, .026, .0015, 1), mCian, [0, -.018, 0]);
  // faro delantero y luz trasera del color del jugador
  put(capsula, new THREE.SphereGeometry(.0045, 10, 8), mCian, [.066, -.002, 0]);
  put(capsula, rbox(.003, .005, .022, .001, 1), mJug, [-.06, -.001, 0]);
}
capsula.position.set(0, Y + .036, 0);
group.add(capsula);
// en la otra punta: aerogenerador (como el del pueblo) y panel solar
{
  const x = -L / 2 + .035, z = .118;
  put(group, rbox(.03, .008, .03, .003, 1), mOscuro, [x, .004, z]);
  put(group, new THREE.CylinderGeometry(.0028, .0045, .17, 8), mBlanco, [x, .093, z]);
  put(group, rbox(.022, .009, .01, .004, 2), mBlanco, [x + .004, .178, z]);
  put(group, new THREE.SphereGeometry(.0045, 8, 6), mJug, [x + .016, .178, z]);
  for (let k = 0; k < 3; k++) {
    const a = k * Math.PI * 2 / 3 + .3;
    put(group, rbox(.003, .062, .008, .0015, 1), mBlanco, [x + .018, .178 + Math.cos(a) * .031, z + Math.sin(a) * .031], [a, 0, 0]);
  }
}
{
  const x = -L / 2 + .04, z = -.118;
  put(group, rbox(.006, .03, .006, .001, 1), mMetal, [x, .015, z]);
  put(group, rbox(.062, .002, .046, .001, 1), mBlanco, [x, .0295, z], [.45, 0, 0]);
  put(group, rbox(.058, .004, .042, .001, 1), mSolar, [x, .032, z], [.45, 0, 0]);
  for (let k = 1; k < 3; k++) put(group, new THREE.BoxGeometry(.001, .005, .04), mMetal, [x - .029 + k * .0193, .032, z], [.45, 0, 0]);
}
// balizas en las puntas del lado sin arco
[-1].forEach(sz => {
  put(group, new THREE.CylinderGeometry(.006, .008, .03, 6), mPanel, [-(L / 2 - .012), Y + .022, sz * .072]);
  put(group, new THREE.SphereGeometry(.006, 6, 4), mJug, [-(L / 2 - .012), Y + .04, sz * .072]);
});
// movimiento: va y vuelve entre las dos puntas con frenado suave; da media vuelta en cada extremo
const RECORRIDO = .22, PERIODO = 9, fase = Math.random() * PERIODO;
group.userData.dyn = [capsula];
group.userData.animate = t => {
  const u = ((t + fase) % PERIODO) / PERIODO;                      // 0..1
  const ida = u < .5, k = ida ? u * 2 : (u - .5) * 2;               // tramo 0..1
  const e = k < .12 ? 0 : k > .88 ? 1 : (k - .12) / .76;            // pausa breve en cada punta
  const s = e * e * (3 - 2 * e);                                    // aceleración y frenado
  capsula.position.x = ida ? -RECORRIDO + 2 * RECORRIDO * s : RECORRIDO - 2 * RECORRIDO * s;
  capsula.rotation.y = ida ? 0 : Math.PI;
  capsula.position.y = Y + .036 + Math.sin((t + fase) * 3.1) * .0018;   // flota
};
return group;
