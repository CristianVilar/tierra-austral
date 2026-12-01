"""Arma assets/sfx2: los sonidos elegidos por el autor desde grabaciones CC0 de Kenney (tools/kenney-src)
y, para el resto, copia los efectos sintetizados de assets/sfx (tools/sfxgen.py).
Uso: python3 tools/sfxkenney.py

Fuentes: Kenney Vleugels (kenney.nl), packs Casino Audio, RPG Audio, Impact Sounds, Foley Sounds y
Music Jingles. Licencia Creative Commons Zero (CC0): uso libre, también comercial, sin atribución obligatoria.
"""
import os, json, shutil, subprocess, wave
import numpy as np
import scipy.signal as ss

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'kenney-src')
OLD = os.path.join(HERE, '..', 'assets', 'sfx')
OUT = os.path.join(HERE, '..', 'assets', 'sfx2')


def load(name):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', os.path.join(SRC, name), '-f', 'f32le',
                          '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def cut(x, a, b, fade=.06):
    y = x[int(a * SR):int(b * SR)].copy()
    n = int(fade * SR)
    y[-n:] *= np.linspace(1, 0, n)[:, None] ** 2
    return y


def mix(layers):
    """layers: [(señal o nombre de archivo, inicio en segundos, ganancia)]"""
    xs = [((load(s) if isinstance(s, str) else s), int(t * SR), g) for s, t, g in layers]
    out = np.zeros((max(len(x) + o for x, o, _ in xs), 2))
    for x, o, g in xs:
        out[o:o + len(x)] += x * g
    return out


def loud(x):
    m = ss.sosfilt(ss.butter(2, 90 / (SR / 2), 'high', output='sos'), x.mean(1))
    w = int(.1 * SR)
    if len(m) < w:
        return 10 * np.log10(np.mean(m ** 2) + 1e-12)
    p = np.sort(np.convolve(m ** 2, np.ones(w) / w, 'valid'))[::-1]
    return 10 * np.log10(np.mean(p[:max(1, len(p) // 3)]) + 1e-12)


def master(x, target):
    a = np.abs(x).max(1)
    nz = np.nonzero(a > a.max() * 10 ** (-55 / 20))[0]
    x = x[:nz[-1] + int(.03 * SR)] if len(nz) else x
    n = int(.02 * SR)
    x[-n:] *= np.linspace(1, 0, n)[:, None]
    x = x * 10 ** ((target - loud(x)) / 20)
    pk, lim = np.abs(x).max(), 10 ** (-3 / 20)
    return x * (lim / pk) if pk > lim else x


def write(name, x, stereo, as_wav=False):
    tmp = '/tmp/_sfx2.wav'
    d = x if stereo else x.mean(1, keepdims=True)
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(2 if stereo else 1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(d, -1, 1) * 32767).astype('<i2').tobytes())
    if as_wav:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ar', '22050', '-ac', '1', '-sample_fmt', 's16',
                        os.path.join(OUT, name + '.wav')], check=True)
    else:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-c:a', 'libmp3lame',
                        '-b:a', '112k' if stereo else '80k', os.path.join(OUT, name + '.mp3')], check=True)
    os.remove(tmp)


# Agitar: tramo de cada grabación desde su primer golpe; el golpe del lanzamiento cae a ~0,47 s,
# como la caída de los dados en la animación 2D (en 3D el juego lo retrasa 0,36 s).
SHAKE = {1: ('dice-shake-1.ogg', .30, .76), 2: ('dice-shake-2.ogg', .25, .71), 3: ('dice-shake-3.ogg', 0, .46)}
THROW = {1: ('dice-throw-1.ogg', .43), 2: ('dice-throw-2.ogg', .43), 3: ('dice-throw-3.ogg', .41)}


def dice(s, t):
    f, a, b = SHAKE[s]
    tf, tt = THROW[t]
    sh = cut(load(f), a, b)
    sh *= min(1, .55 / (np.abs(sh).max() + 1e-9))  # el agitado nunca tapa el golpe contra la mesa
    return mix([(sh, 0, 1), (tf, tt, 1)])


def martilleo(lights, medium):
    return mix([(f'impactWood_light_00{lights[0]}.ogg', 0, .8), (f'impactWood_light_00{lights[1]}.ogg', .17, .85),
                (f'impactWood_light_00{lights[2]}.ogg', .34, .9), (f'impactWood_medium_00{medium}.ogg', .55, 1)])


# clave: (objetivo de volumen, estéreo, [variantes]) — elección del autor en el comparador ampliado (1 dic 2026)
SPEC = {
    'dice': (-17, True, [lambda: mix([('dice-throw-3.ogg', .41, 1)])]),                       # Puñado 3
    'coin': (-20, False, [lambda: mix([('handleCoins.ogg', 0, 1)])]),                          # se mantiene
    'card': (-21, False, [lambda: mix([('card-place-4.ogg', 0, 1)])]),                         # Dejar una carta 4
    'collect': (-19, False, [lambda i=i: mix([(f'cards-pack-take-out-{i}.ogg', 0, 1)]) for i in (1, 2)]),  # se mantiene
    'road': (-19, False, [lambda a=a, b=b: mix([(f'impactWood_light_00{a}.ogg', 0, 1), (f'impactWood_light_00{b}.ogg', .12, .85)])
                          for a, b in ((3, 0), (1, 2), (4, 0))]),                              # se mantiene
    'settle': (-17, False, [lambda: martilleo((3, 1, 4), 3)]),                                  # Martilleo 4
    'thud': (-18, False, [lambda: mix([('setDown1.ogg', 0, 1)])]),                               # Apoyar
    'steal': (-19, False, [lambda: mix([('woosh5.ogg', 0, 1), ('handleCoins2.ogg', .25, .6)])]),  # Silbido 5 + monedas
    'seven': (-16, True, [lambda: mix([('jingles_PIZZI07.ogg', 0, 1)])]),                      # Pizzicato 07
    'turn': (-20, True, [lambda: mix([('jingles_STEEL16.ogg', 0, 1)])]),                       # Steel drum 16
    'magic': (-18, True, [lambda: mix([('jingles_PIZZI15.ogg', 0, 1)])]),                      # se mantiene
    'tick': (-28, False, [lambda: mix([('switch25.ogg', 0, 1)])]),                              # Interruptor suave
    'splash': (-18, False, [lambda: mix([('sinkWater3.ogg', 0, 1)])]),                         # Agua
}
WAV = {'tick'}  # clics: WAV sin compresión, sin retardo al reproducir

if __name__ == '__main__':
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT, exist_ok=True)
    old = json.load(open(os.path.join(OLD, 'manifest.json')))
    man = {}
    for key, (target, stereo, variants) in SPEC.items():
        for i, fn in enumerate(variants):
            write(key if i == 0 else f'{key}-{i + 1}', master(fn(), target), stereo, key in WAV)
        man[key] = {'n': len(variants), 'ext': 'wav' if key in WAV else 'mp3'}
        print(f'{key:8s} {len(variants)} variantes (Kenney CC0)')
    for key, v in old.items():  # el resto sigue con los efectos sintetizados
        if key in SPEC:
            continue
        for i in range(v['n']):
            nm = (key if i == 0 else f'{key}-{i + 1}') + '.' + v['ext']
            shutil.copy(os.path.join(OLD, nm), os.path.join(OUT, nm))
        man[key] = v
    json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'))
    print('listo:', len(os.listdir(OUT)), 'archivos')
