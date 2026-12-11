#!/usr/bin/env python3
"""Selector de vista 2D/3D al iniciar partida (Nueva partida y sala de espera del invitado).

Uso:
  python3 tests/selector_vista.py            # /pruebadiseno/index.html
  PAGINA=/index.html python3 tests/selector_vista.py
Requisitos: python3, playwright (pip install playwright && playwright install chromium).
Sirve el sitio con la misma CSP de Vercel. Cada prueba dice OK, FALLA o NO EVALUADO; NO EVALUADO no es un OK."""
import http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAG = os.environ.get('PAGINA') or '/pruebadiseno/index.html'
PORT = int(os.environ.get('PORT', '8840'))
BASE = f'http://localhost:{PORT}'
GL = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
CSP = json.load(open(os.path.join(R, 'vercel.json')))['headers'][0]['headers'][0]['value']
RES = []


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=R, **k)

    def end_headers(self):
        self.send_header('Content-Security-Policy', CSP)
        super().end_headers()

    def log_message(self, *a):
        pass


def informe(nombre, estado, detalle=''):
    RES.append((nombre, estado, detalle))
    print(f'{estado:12} {nombre}  {detalle}', flush=True)


def prueba(fn):
    def run(b):
        try:
            fn(b)
        except AssertionError as e:
            informe(fn.__name__, 'FALLA', str(e)[:300])
        except Exception as e:
            informe(fn.__name__, 'NO EVALUADO', (type(e).__name__ + ': ' + str(e))[:300])
    run.__name__ = fn.__name__
    return run


def pagina(b, vp=None, movil=False, vista='2d'):
    ctx = b.new_context(viewport=vp or {'width': 1280, 'height': 800}, is_mobile=movil, has_touch=movil)
    ctx.add_init_script("if(!sessionStorage.__t){sessionStorage.__t=1;localStorage.setItem('ta-lang','es');localStorage.setItem('ta-view','%s');}" % vista)
    pg = ctx.new_page()
    pg._errs = []
    pg.on('pageerror', lambda e: pg._errs.append('pageerror: ' + str(e)[:200]))
    pg.on('console', lambda m: pg._errs.append('console: ' + m.text[:200]) if m.type == 'error' and 'GL Driver' not in m.text and 'Failed to load resource' not in m.text else None)
    pg.goto(BASE + PAG)
    pg.wait_for_timeout(2000)
    return ctx, pg


def esperar(pg, js, ms=15000):
    t = time.time()
    while time.time() - t < ms / 1000:
        if pg.evaluate(js):
            return True
        pg.wait_for_timeout(200)
    return False


ABIERTO = "()=>document.getElementById('v3d').classList.contains('on')"


def empezar(pg, vista):
    pg.evaluate("()=>{try{landHide()}catch(e){};showStart()}"); pg.wait_for_timeout(700)
    assert pg.locator('#c-view').count() == 1, 'Nueva partida no tiene el selector de vista'
    if pg.evaluate("()=>$('#c-view').value") != vista:
        pg.locator('#c-view + .fjcy button').last.click(); pg.wait_for_timeout(150)
    assert pg.evaluate("()=>$('#c-view').value") == vista, f'el selector no quedó en {vista}'
    txt = pg.evaluate("()=>$('#c-view + .fjcy b').textContent.trim()")
    assert txt == ('3D (beta)' if vista == '3d' else '2D'), f'el selector muestra «{txt}»'
    assert ('Tablero ' + vista.upper()) in pg.evaluate("()=>document.querySelector('.fjngsum').textContent"), 'el resumen no muestra la vista'
    pg.evaluate("()=>{SPEED=0}")
    pg.locator('.fjns .fjsf .btn.primary').click(); pg.wait_for_timeout(1200)


@prueba
def selector_en_nueva_partida(b):
    """Nueva partida trae «Vista del tablero» con la preferencia actual; 3D abre el tablero 3D y 2D lo cierra si quedó abierto."""
    for nombre, vp, mov in (('PC', {'width': 1440, 'height': 900}, False), ('teléfono', {'width': 390, 'height': 844}, True)):
        ctx, pg = pagina(b, vp, movil=mov, vista='2d')
        pg.evaluate("()=>{try{landHide()}catch(e){};showStart()}"); pg.wait_for_timeout(700)
        assert pg.evaluate("()=>$('#c-view').value") == '2d', f'{nombre}: el selector no parte en la preferencia guardada (2D)'
        fila = pg.evaluate("()=>{const r=$('#c-view').closest('.fjr').getBoundingClientRect(),c=$('#c-view + .fjcy').getBoundingClientRect();return r.width>0&&c.right<=innerWidth+0.5&&c.left>=0}")
        assert fila, f'{nombre}: la fila «Vista del tablero» no se ve completa'
        empezar(pg, '3d')
        assert esperar(pg, ABIERTO), f'{nombre}: eligió 3D y el tablero 3D no se abrió'
        assert pg.evaluate("()=>localStorage.getItem('ta-view')") == '3d', f'{nombre}: no guardó la vista 3D'
        empezar(pg, '2d')
        assert esperar(pg, "()=>!document.getElementById('v3d').classList.contains('on')&&!document.body.classList.contains('m3d')"), f'{nombre}: eligió 2D y el 3D siguió abierto'
        assert pg.evaluate("()=>localStorage.getItem('ta-view')") == '2d', f'{nombre}: no guardó la vista 2D'
        assert not pg._errs, f'{nombre}: errores: {pg._errs[:2]}'
        ctx.close()
    informe('selector_en_nueva_partida', 'OK', 'PC y teléfono, 3D abre y 2D cierra')


@prueba
def selector_en_sala_del_invitado(b):
    """El invitado elige 2D o 3D en la sala de espera; al empezar la partida se abre su vista y se avisa al anfitrión."""
    ctx, g = pagina(b, {'width': 390, 'height': 844}, movil=True, vista='2d')
    g.evaluate("""()=>{try{landHide()}catch(e){};window.__sent=[];window.netSend=m=>{__sent.push(m)};
       Object.assign(NET,{role:'guest',code:'PRUEB',id:'x',started:false,roster:[{tag:'h',name:'Ana',seat:0,online:true},{tag:netTag('x','PRUEB'),name:'Inv',seat:1,online:true}]});showGuestLobby()}""")
    g.wait_for_timeout(700)
    assert g.locator('#modal .mpview .fjcy b').count() == 1, 'la sala del invitado no tiene el selector de vista'
    assert g.evaluate("()=>document.querySelector('#modal .mpview .fjcy b').textContent.trim()") == '2D', 'el selector no parte en 2D'
    assert g.locator('#modal .mpview button[data-local="lobbyView()"]').count() == 2, 'los botones del selector perdieron su acción al limpiar el HTML'
    g.locator('#modal .mpview button').last.tap(); g.wait_for_timeout(200)
    assert g.evaluate("()=>localStorage.getItem('ta-view')") == '3d', 'tocar › no cambió la preferencia a 3D'
    assert g.evaluate("()=>document.querySelector('#modal .mpview .fjcy b').textContent.trim()") == '3D (beta)', 'el selector no muestra 3D'
    assert not any(m.get('t') == 'call' for m in g.evaluate("()=>__sent")), 'el cambio de vista se envió al anfitrión como jugada'
    g.evaluate("""async()=>{await netGuestHandle({t:'start',h:1,roster:[{tag:'h',name:'Ana',seat:0,online:true},{tag:netTag('x','PRUEB'),name:'Inv',seat:1,online:true}]})}""")
    assert esperar(g, ABIERTO, 5000), 'la partida empezó y el 3D del invitado no se abrió'
    assert any(m.get('t') == 'v3' and m.get('on') for m in g.evaluate("()=>__sent")), 'no se avisó al anfitrión que el invitado juega en 3D'
    assert not g._errs, f'errores: {g._errs[:2]}'
    ctx.close()
    informe('selector_en_sala_del_invitado', 'OK', 'elige 3D en la sala, se abre al empezar y avisa al anfitrión')


srv = http.server.ThreadingHTTPServer(('', PORT), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=GL)
        for t in [selector_en_nueva_partida, selector_en_sala_del_invitado]:
            t(b)
        b.close()
finally:
    srv.shutdown()

malos = [r for r in RES if r[1] != 'OK']
print(f'\n{len(RES) - len(malos)}/{len(RES)} OK' + (f' · {len(malos)} con FALLA o NO EVALUADO' if malos else ''))
sys.exit(1 if malos else 0)
