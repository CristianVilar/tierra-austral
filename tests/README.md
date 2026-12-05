# Pruebas de Tierra Austral

Requisitos: `pip install playwright && playwright install chromium`.

## Pruebas de regresión (correr antes de cada paso a producción)
```
python3 tests/regresion.py prueba        # /pruebadiseno + /3d-prueba
python3 tests/regresion.py produccion    # /index.html + /3d
```
Sirven el sitio con la misma política de seguridad (CSP) de Vercel y revisan: carga sin errores (PC y teléfono),
una partida completa entre bots, estilos y ladrón en el tablero 3D, sincronización de preferencias en ambos sentidos,
retomar una partida, rivales con estilo al azar y la columna derecha en notebook y el sorteo de quién empieza.
Cada prueba dice OK, FALLA o NO EVALUADO; NO EVALUADO no es un OK. Se comprobó que fallan contra la versión anterior
a las correcciones de diciembre de 2026.

## Simulación de balance
```
python3 tests/sim/simular.py pruebadiseno 200 4 normal,normal,normal,normal /tmp/s4.json
python3 tests/sim/analizar.py /tmp/s4.json
```
Juega partidas completas entre bots a velocidad instantánea (~0,5 s cada una) y resume: ventaja por asiento y por orden
de juego, largo de partida, cómo se gana, peso de la posición inicial, producción por recurso y efecto de la dificultad.
Los resultados describen a los bots, no a personas: sirven para detectar desequilibrios, no para medir la diversión.

Estas carpetas (`tests/`, `tools/`, `docs/`) no se publican en Vercel (`.vercelignore`).
