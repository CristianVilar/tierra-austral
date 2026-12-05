#!/usr/bin/env python3
"""Resume los JSON de simular.py: ventaja por asiento, largo de partida, cómo se gana,
posición inicial, producción por recurso y efecto de la dificultad.
Uso: python3 tests/sim/analizar.py archivo1.json [archivo2.json ...]"""
import json, sys, math, statistics as st
from collections import Counter, defaultdict

RN = {'wood': 'barraca', 'brick': 'adobe', 'wool': 'lana', 'grain': 'trigo', 'ore': 'metal'}


def ic95(k, n):
    if not n:
        return (0, 0)
    p = k / n
    e = 1.96 * math.sqrt(p * (1 - p) / n)
    return (max(0, p - e) * 100, min(1, p + e) * 100)


for f in sys.argv[1:]:
    d = json.load(open(f))
    P = [g for g in d['partidas'] if g.get('over') and g.get('ganador') is not None]
    n = len(P)
    npj = d['jugadores']
    print(f"\n=== {f}: {npj} jugadores, dificultades {d['diffs']}, {n} partidas terminadas de {len(d['partidas'])}, errores {len(d['errores'])}")
    if not n:
        print('NO EVALUADO — sin partidas terminadas')
        continue
    tur = [g['turnos'] for g in P]
    print(f"Turnos: mediana {st.median(tur)}, media {st.mean(tur):.1f}, rango {min(tur)}–{max(tur)}  (rondas ≈ {st.median(tur)/npj:.1f})")
    w = Counter(g['ganador'] for g in P)
    print('Victorias por asiento (esperado ' + f'{100/npj:.0f}%):')
    for s in range(npj):
        lo, hi = ic95(w[s], n)
        print(f"  asiento {s+1} ({d['diffs'][s]}): {100*w[s]/n:5.1f}%  [IC95 {lo:.0f}–{hi:.0f}%]")
    pos = Counter((g['ganador'] - g.get('primero', 0)) % npj for g in P)
    print('Victorias según orden de juego (1.º = el que empieza):  ' + '  '.join(f"{k+1}.º {100*pos[k]/n:.0f}%" for k in range(npj)))
    # cómo gana el ganador
    comp = defaultdict(list)
    for g in P:
        j = g['jug'][g['ganador']]
        comp['pueblos'].append(j['pueblos']); comp['castillos'].append(j['castillos'])
        comp['sendero'].append(1 if j['sendero'] else 0); comp['guardia'].append(1 if j['guardia'] else 0)
        comp['cartasVP'].append(j['cartasVP'])
    print('El ganador típico: ' + ', '.join(f"{k} {st.mean(v):.2f}" if k not in ('sendero', 'guardia') else f"{k} {100*st.mean(v):.0f}%" for k, v in comp.items()))
    perd = [j['vp'] for g in P for i, j in enumerate(g['jug']) if i != g['ganador']]
    print(f"Puntos de los perdedores: media {st.mean(perd):.1f}; segundo lugar media {st.mean(sorted([j['vp'] for i,j in enumerate(g['jug']) if i!=g['ganador']])[-1] for g in P):.1f}")
    # posición inicial
    con = [g for g in P if g.get('inicio')]
    if con:
        best = sum(1 for g in con if max(range(npj), key=lambda i: g['inicio'][i]['pips']) == g['ganador'])
        worst = sum(1 for g in con if min(range(npj), key=lambda i: g['inicio'][i]['pips']) == g['ganador'])
        print(f"Mejor posición inicial (más puntos de dado) gana: {100*best/len(con):.0f}% · peor posición gana: {100*worst/len(con):.0f}%  (de {len(con)})")
        pw = st.mean(g['inicio'][g['ganador']]['pips'] for g in con)
        pa = st.mean(x['pips'] for g in con for x in g['inicio'])
        print(f"Puntos de dado iniciales: ganador {pw:.1f} vs promedio {pa:.1f}")
        t5 = [g for g in con if g['inicio'][g['ganador']]['tipos'] >= 5]
        print(f"Ganadores que empezaron con los 5 recursos: {100*len(t5)/len(con):.0f}%")
    else:
        print('Posición inicial: NO EVALUADO — sin datos')
    # producción por recurso
    tot = Counter()
    for g in P:
        for j in g['jug']:
            for k, v in j['gan'].items():
                tot[k] += v
    if tot:
        s = sum(tot.values())
        print('Producción por dados, por recurso: ' + ', '.join(f"{RN.get(k,k)} {100*v/s:.0f}%" for k, v in tot.most_common()))
    print(f"Sietes por partida: {st.mean(g['sietes'] for g in P):.1f}")
