# Cómo integrar un modelo del Taller 3D como estilo (skin) de Tierra Austral

Receta usada con el estilo Gótico (`got`). Repetir para cada skin nueva.

1. **Sacar el código del taller.** Leer el modelo desde la base de datos del artifact Taller 3D
   (colección `models`, campo `code`) y guardarlo en `tools/<estilo>/casa.js` y `castillo.js`.
2. **Color del jugador.** Cada modelo debe exponer
   `group.userData.setColorJugador = c => {...}` que tiña techos (y banderas).
   Si el techo usa textura, la textura debe ser gris claro y el color del material = color del jugador.
3. **Nada de `new Function` / `eval`.** La CSP de Vercel (vercel.json) no permite `unsafe-eval`:
   el código se inserta como `function(K){ ... }` real. Probar siempre con `/tmp/cspsrv.py`
   (servidor local que envía la misma CSP), no con `python -m http.server`.
4. **Insertar en el renderer.** `build.py <ruta>/index.html` agrega el bloque `GOT` (helpers K del
   taller con `D:1` para teléfonos lentos), lo registra como `STYB.t.got` / `STYB.c.got` con
   respaldo al estilo Clásico si algo falla, y llama `userData.animate(T)` en el bucle (`gotAnim`).
   Escala: castillo `.5`, casa `.36` (modelo del taller ≈ 1 unidad de alto).
5. **Menú.** Agregar el id al `STYN` del juego (`got:'Gótico'`).
6. **Vistas previas.** `preview.html` + `shot.py` generan `assets/sty3/t-<id>.jpg` y `c-<id>.jpg`
   (320×240) con el color rojo de ejemplo.
7. **Probar el flujo real**: partida → Vista 3D abierta → colocar pueblo y castillo, con CSP activa.
8. **Orden de publicación:** primero `/3d-prueba` y `/pruebadiseno` (commit «Prueba: …»);
   producción (`/3d`, `/index.html`) solo con aprobación de Cristian.
