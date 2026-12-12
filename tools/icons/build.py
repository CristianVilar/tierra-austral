#!/usr/bin/env python3
"""Genera el bloque de iconos `MI` de Tierra Austral a partir de formas Lucide (ISC).

Uso:  python3 tools/icons/build.py [archivo.html ...]
 - Lee tools/icons/lucide-subset.json (formas ya extraídas, versionadas en el repo).
 - Con --refresh vuelve a extraerlas desde `lucide-static` (npm) y reescribe el JSON.
 - Reemplaza en cada html el bloque entre `const MI={` y `const mi=n=>...;`.
"""
import json, os, re, subprocess, sys, tempfile, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SUBSET = os.path.join(HERE, 'lucide-subset.json')
LUCIDE_VERSION = '1.87.0'

# nombre en el juego -> nombre Lucide
PICK = {
 'map': 'map', 'bolt': 'zap', 'play': 'play', 'flag': 'flag', 'cal': 'calendar',
 'trophy': 'trophy', 'book': 'book-open', 'list': 'list', 'users': 'users',
 'plus': 'circle-plus', 'palette': 'palette', 'install': 'download',
 'gear': 'settings', 'hammer': 'hammer', 'swap': 'arrow-left-right',
 'dice': 'dice-5', 'home': 'house', 'door': 'log-out', 'chev': 'chevron-down',
 'shield': 'shield', 'route': 'route', 'wheat': 'wheat', 'coins': 'coins',
 'star': 'star', 'castle': 'castle', 'ship': 'ship', 'gavel': 'gavel',
 'handshake': 'handshake',
 # nuevos: reemplazan emojis y glifos de texto
 'menu': 'menu', 'chat': 'message-circle', 'close': 'x', 'check': 'check',
 'sun': 'sun', 'snow': 'snowflake', 'bell': 'bell-ring', 'timer': 'timer',
 'pickaxe': 'pickaxe', 'skull': 'skull', 'thief': 'venetian-mask', 'sparkle': 'sparkles',
 'party': 'users-round', 'crown': 'crown', 'swords': 'swords',
 # eventos y modalidades
 'wind': 'wind', 'waves': 'waves', 'sprout': 'sprout', 'store': 'store', 'hardhat': 'hard-hat',
 'storm': 'cloud-lightning', 'tax': 'landmark', 'aid': 'heart-handshake', 'party2': 'party-popper',
 'paw': 'paw-print', 'target': 'target', 'wx': 'cloud-sun', 'anchor': 'anchor',
}
# Lucide no tiene un buen equivalente: se mantienen los dibujos propios del juego.
CUSTOM = {
 'card': '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v0"/><path d="M12 8l1.5 3 3 .4-2.2 2.1.5 3L12 15l-2.8 1.5.5-3-2.2-2.1 3-.4z"/>',
 'upgrade': '<path d="M4 21V11l3 1.5V9l5-4 5 4v3.5l3-1.5v10z"/><path d="M12 18v-7"/><path d="M9 13.5l3-3 3 3"/>',
}

def extract():
    tmp = tempfile.mkdtemp()
    subprocess.check_call(['npm', 'pack', f'lucide-static@{LUCIDE_VERSION}', '--silent'], cwd=tmp)
    tgz = glob.glob(os.path.join(tmp, 'lucide-static-*.tgz'))[0]
    subprocess.check_call(['tar', 'xzf', tgz], cwd=tmp)
    out = {}
    for game, lu in PICK.items():
        svg = open(os.path.join(tmp, 'package', 'icons', lu + '.svg'), encoding='utf-8').read()
        inner = re.sub(r'<!--.*?-->', '', svg, flags=re.S)
        inner = re.sub(r'^.*?<svg[^>]*>', '', inner, flags=re.S)
        inner = re.sub(r'</svg>.*$', '', inner, flags=re.S)
        inner = re.sub(r'\s*/>', '/>', re.sub(r'\s+', ' ', inner).strip())
        inner = re.sub(r'>\s+<', '><', inner)
        out[game] = {'lucide': lu, 'svg': inner}
    json.dump({'version': LUCIDE_VERSION, 'icons': out}, open(SUBSET, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return out

def load():
    return {k: v['svg'] for k, v in json.load(open(SUBSET, encoding='utf-8'))['icons'].items()}

MI_FN = ("const MIC={};\n"
 "const mi=n=>{let h=MIC[n];if(h===undefined){h=MIC[n]=(MI[n]||'').replace(/<(path|circle|ellipse|rect|line|polyline|polygon)\\b/g,'<$1 pathLength=\"1\"');}"
 "return `<svg class=\"mi\" data-ic=\"${n}\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">${h}</svg>`;};")

def block(icons):
    rows = [f" {k}:'{v}'" for k, v in icons.items()]
    rows += [f" {k}:'{v}'" for k, v in CUSTOM.items()]
    return "/* Iconos: formas de Lucide v%s (licencia ISC) + 2 dibujos propios. Generado por tools/icons/build.py */\nconst MI={\n%s};\n%s" % (LUCIDE_VERSION, ",\n".join(rows), MI_FN)

def patch(path, icons):
    s = open(path, encoding='utf-8').read()
    a = s.find('const MI={')
    if a < 0:
        raise SystemExit('no encuentro const MI en ' + path)
    # quita un comentario generado anterior
    c = s.rfind('/* Iconos: formas de Lucide', 0, a)
    if c >= 0 and a - c < 200:
        a = c
    m = re.compile(r"const mi=n=>\{.*?\};|const mi=n=>`[^`]*`;", re.S).search(s, a)
    if not m:
        raise SystemExit('no encuentro const mi en ' + path)
    s = s[:a] + block(icons) + s[m.end():]
    open(path, 'w', encoding='utf-8').write(s)
    print('ok', path, len(icons) + len(CUSTOM), 'iconos')

def patch_css(path):
    s = open(path, encoding='utf-8').read()
    css = open(os.path.join(HERE, 'anim.css'), encoding='utf-8').read().strip()
    blk = '/*ICONANIM*/\n' + css + '\n/*/ICONANIM*/'
    if '/*ICONANIM*/' in s:
        s = re.sub(r'/\*ICONANIM\*/.*?/\*/ICONANIM\*/', lambda m: blk, s, flags=re.S)
    else:
        m = re.search(r'\n\.mi\{width:22px;height:22px;flex:none;color:var\(--accent\)[^\n]*\n', s)
        if not m:
            raise SystemExit('no encuentro la regla .mi base en ' + path)
        s = s[:m.end()] + blk + '\n' + s[m.end():]
    open(path, 'w', encoding='utf-8').write(s)
    print('ok css', path)

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    icons = extract() if ('--refresh' in sys.argv or not os.path.exists(SUBSET)) else None
    icons = {k: v['svg'] for k, v in icons.items()} if icons else load()
    for f in args or [os.path.join(ROOT, 'pruebadiseno', 'index.html')]:
        patch(f, icons)
        patch_css(f)
