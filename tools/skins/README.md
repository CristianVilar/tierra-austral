# Cómo integrar un modelo del Taller 3D como estilo (skin) de Tierra Austral

Receta usada con Gótico (`got`) y Futurista (`fut`). Repetir para cada skin nueva.

1. **Sacar el código del taller.** Leer el modelo desde la base de datos del artifact Taller 3D
   (colección `models`, campo `code`) y guardarlo en `tools/<carpeta>/casa.js` y `castillo.js`, y agregar la skin a `tools/skins/skins.json`
   (id corto, nombre, carpeta, escala de castillo y de casa).
2. **Color del jugador.** Cada modelo debe exponer
   `group.userData.setColorJugador = c => {...}` que tiña techos (y banderas).
   Si el techo usa textura, la textura debe ser gris claro y el color del material = color del jugador.
3. **Nada de `new Function` / `eval`.** La CSP de Vercel (vercel.json) no permite `unsafe-eval`:
   el código se inserta como `function(K){ ... }` real. Probar siempre con `tools/skins/cspsrv.py <puerto>`
   (servidor local que envía la misma CSP), no con `python -m http.server`.
4. **Insertar en el renderer.** `python3 tools/skins/build.py 3d-prueba/index.html` agrega el bloque
   `SKN` con todas las skins (helpers K del taller con `D:1` para teléfonos lentos), las registra como
   `STYB.t.<id>` / `STYB.c.<id>` con respaldo al estilo Clásico si algo falla, y llama
   `userData.animate(T)` en el bucle (`sknAnim`). Es idempotente: se vuelve a correr tras cada cambio.
   Escalas de referencia: castillo `.5`, casa `.32`–`.36` (modelo del taller ≈ 1 unidad de alto).
5. **Menú.** Agregar el id al `STYN` del juego (`got:'Gótico',fut:'Futurista'`).
6. **Vistas previas.** `python3 tools/skins/shot.py [id]` genera `assets/sty3/t-<id>.jpg` y `c-<id>.jpg`
   (320×240) con el color rojo de ejemplo.
7. **Probar el flujo real**: partida → Vista 3D abierta → colocar pueblo y castillo, con CSP activa.
8. **Orden de publicación:** primero `/3d-prueba` y `/pruebadiseno` (commit «Prueba: …»);
   producción (`/3d`, `/index.html`) solo con aprobación de Cristian.

Si el modelo no tiene techo clásico (p. ej. futurista), el color del jugador va en lo que hace de techo:
cúpulas, cabezas de torre, marquesinas y acentos.

## Ladrón
El ladrón del tablero 3D sale de `tools/ladron/ladron.js` (copia del «Ladrón encapuchado v2» del taller).
`build.py` lo expone como `MK.ROB()` (alto ≈ 0,55 en el tablero, detalle D:2) y reemplaza al ladrón dibujado a mano,
que queda solo como respaldo si el modelo fallara. Para actualizarlo: copiar el código nuevo del taller a ese archivo
y volver a correr `build.py`. La ficha «Puma» de Ajustes sigue funcionando igual.

## Rendimiento: fusión de piezas
`build.py` fusiona, en cada edificio con skin, todas las piezas fijas que comparten material en un solo objeto
(el castillo gótico pasa de ~470 objetos a 19). Las piezas que se mueven deben declararse en el modelo con
`group.userData.dyn = [grupos que se animan]` (banderas, humo, aerogenerador…); si un modelo tiene `animate`
pero no declara `dyn`, no se fusiona (queda correcto, pero más pesado). Al integrar una skin nueva con animación,
agregar esa línea.

## Senderos por civilización
Cada sendero del tablero 3D sigue el estilo del **pueblo** de su dueño (`sty.t`). Los modelos están en
`tools/senderos/<archivo>.js` (formato Taller, largo 0,74 sobre X, base en y=0) y la tabla estilo→archivo está en
`build.py` (`SENDEROS`; Clásico usa `clasico2`, el «Clásico B»). `build.py` los expone como `MK.RD.<estilo>(color)`:
se arma y fusiona un molde por estilo y color, y cada sendero es una copia que comparte geometría y materiales.
`mkRoad(..., sk)` usa ese molde (y el sendero antiguo como respaldo si falla); si un jugador cambia de estilo a mitad
de partida, sus senderos se rehacen. El visor `tools/senderos/visor.html` (`visor_build.py`) muestra todos.
Prueba: `senderos_por_estilo_en_3d` en `tests/regresion.py`.

## Civilización «Original»
Las fichas clásicas de madera (tools/original: pueblo.js, castillo.js, ladron.js, sendero.js), modeladas a partir de las fotos de Cristian.
En skins.json la casa usa el campo `casa` (`pueblo.js`). El ladrón original es una tercera ficha de ladrón (`ta-rob`='ori',
botón «Original» en Apariencia): `build.py` lo expone como `MK.ORI()` y `setRobSkin` alterna ladrón / puma / original.
`render.py` en esa carpeta dibuja las cuatro piezas juntas para revisarlas. Prueba: `civilizacion_original_en_3d`.

## Menú «Civilización» (Apariencia)
Desde diciembre se elige una sola civilización por jugador: `setCiv(asiento, id)` fija pueblo, castillo y sendero, y `styOk`
iguala siempre el castillo al pueblo (también para estilos guardados antes o recibidos en partidas en línea).
La vista previa del menú es `assets/sty3/v-<id>.jpg` (y `v-<id>.mp4`, bucle de 4 s, si la civilización tiene animaciones:
hoy Gótico y Futurista, listadas en `CIVVID` del juego). Muestra el pueblo y el castillo a dos senderos de distancia (como exige la regla) sobre siete hexágonos de pradera
del propio tablero, sin recursos, números ni puertos, apoyados en la mesa de madera con fichas de mar (modo «mesa»), con los modelos reales del renderer:
`python3 tools/skins/civ_previews.py [ids]`. Al agregar una civilización: generarla, sumar su descripción a `CIVD` y, si se
anima, su id a `CIVVID`. Con «reducir movimiento» activo en el sistema se muestra la imagen fija.

### Visor 3D en vivo del menú
Sobre la imagen de la civilización se monta un iframe `/3d-prueba/?civ=<id>&col=<color>&demo` (código en
`tools/civpv/civpv.js`, que `build.py` inserta en el renderer). Ese modo arma solo la escena de siete hexágonos con las
piezas y la mesa, con OrbitControls (girar, acercar; gira solo hasta que el jugador lo toca, salvo «reducir movimiento»).
Al cambiar de civilización o de jugador el menú no recarga el iframe: le manda `postMessage({t:'civ',id,col})`.
La imagen o video `v-<id>` queda debajo como respaldo mientras carga o si WebGL falla.
