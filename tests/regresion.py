#!/usr/bin/env python3
"""Pruebas de regresión de Tierra Austral (navegador sin pantalla, con la misma CSP de Vercel).

Uso:
  python3 tests/regresion.py prueba        # /pruebadiseno + /3d-prueba
  python3 tests/regresion.py produccion    # /index.html + /3d
Requisitos: python3, playwright (pip install playwright && playwright install chromium).

Cada prueba informa OK, FALLA o NO EVALUADO (no se pudo correr: eso NO es un OK).
El código de salida es 1 si alguna prueba falla o no se pudo evaluar.
Correrlas antes de cada paso a producción."""
import json, os, subprocess, sys, time, traceback
from playwright.sync_api import sync_playwright

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODO = (sys.argv[1] if len(sys.argv) > 1 else 'prueba').lower()
PAG = os.environ.get('PAGINA') or ('/pruebadiseno/index.html' if MODO.startswith('prueba') else '/index.html')
PORT = int(os.environ.get('PORT', '8830'))
BASE = f'http://localhost:{PORT}'
GL = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
RES = []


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


def pagina(b, vp=None, sty=None, extra_init='', movil=False):
    ctx = b.new_context(viewport=vp or {'width': 1280, 'height': 800}, is_mobile=movil, has_touch=movil)
    init = "localStorage.setItem('ta-lang','es');localStorage.setItem('ta-view','2d');"
    if sty is not None:
        init += f"localStorage.setItem('ta-sty',{json.dumps(json.dumps(sty))});"
    ctx.add_init_script("if(!sessionStorage.__t){sessionStorage.__t=1;" + init + extra_init + "}")
    pg = ctx.new_page()
    pg._errs = []
    pg.on('pageerror', lambda e: pg._errs.append('pageerror: ' + str(e)[:200]))
    pg.on('console', lambda m: pg._errs.append('console: ' + m.text[:200]) if m.type == 'error' and 'GL Driver' not in m.text and 'Failed to load resource' not in m.text else None)
    pg.goto(BASE + PAG)
    pg.wait_for_timeout(2000)
    return ctx, pg


def esperar(pg, js, ms=60000):
    t = time.time()
    while time.time() - t < ms / 1000:
        if pg.evaluate(js):
            return True
        pg.wait_for_timeout(250)
    return False


def frame3d(pg):
    for f in pg.frames:
        if '/3d' in f.url:
            return f
    return None


# ---------------------------------------------------------------- pruebas
@prueba
def carga_sin_errores(b):
    for nombre, vp, mov in [('PC', {'width': 1440, 'height': 860}, False), ('teléfono', {'width': 390, 'height': 780}, True)]:
        ctx, pg = pagina(b, vp, movil=mov)
        assert pg.evaluate("()=>typeof launch==='function'&&typeof G==='object'"), f'{nombre}: el juego no cargó'
        csp = [e for e in pg._errs if 'Content Security Policy' in e]
        assert not csp, f'{nombre}: violación de CSP: {csp[:1]}'
        assert not pg._errs, f'{nombre}: errores al cargar: {pg._errs[:2]}'
        ctx.close()
    informe('carga_sin_errores', 'OK', 'PC y teléfono')


@prueba
def menu_inferior_y_botones_de_ajustes(b):
    """Progreso y Ajustes siguen a mano en el menú (en la lista, o en la barra inferior en versiones anteriores) tras cerrar Ajustes → Apariencia, y los botones de cada grupo quedan parejos y sin cortes."""
    if MODO.startswith('prod') and 'h2nav' not in open(os.path.join(R, PAG.lstrip('/')), encoding='utf-8').read():
        informe('menu_inferior_y_botones_de_ajustes', 'OK', 'no aplica a esta versión'); return
    for vp in ({'width': 320, 'height': 568}, {'width': 390, 'height': 780}):
        ctx, pg = pagina(b, vp, movil=True)
        pg.evaluate("()=>{PNAME=PNAME||'Prueba';showMenu()}"); pg.wait_for_timeout(400)
        vis = "()=>{if(document.querySelector('#landin .fjmi')){const t=[...document.querySelectorAll('#landin .fjmi')].filter(e=>e.offsetParent).map(e=>e.textContent.trim().toLowerCase());return t.some(x=>x.startsWith('progreso'))&&t.some(x=>x.startsWith('ajustes'))}const n=document.getElementById('h2nav');if(!n)return false;const r=n.getBoundingClientRect();return getComputedStyle(n).display!=='none'&&Math.abs(r.bottom-innerHeight)<2}"
        assert pg.evaluate(vis), f'{vp["width"]}px: no se ve la barra inferior del menú'
        pg.evaluate("()=>showSettings('look')"); pg.wait_for_timeout(600)
        g = pg.evaluate("""()=>{const sb=document.getElementById('sbody').getBoundingClientRect();return [...document.querySelectorAll('#modal .thm')].map(x=>{const bs=[...x.children].map(c=>c.getBoundingClientRect());
          return {w:new Set(bs.map(r=>Math.round(r.width))).size,cut:bs.some(r=>r.left<sb.left-0.5||r.right>sb.right+0.5),over:[...x.children].some(c=>c.scrollWidth>c.clientWidth+1)}})}""")
        assert all(x['w'] == 1 for x in g), f'{vp["width"]}px: botones de distinto ancho en un grupo: {g}'
        assert not any(x['cut'] or x['over'] for x in g), f'{vp["width"]}px: algún botón queda cortado: {g}'
        pg.evaluate("()=>{const c=document.querySelector('.civw [data-civ]:last-child');c&&c.click()}"); pg.wait_for_timeout(300)
        pg.click('#modal .mact .btn.primary'); pg.wait_for_timeout(400)
        assert pg.evaluate(vis), f'{vp["width"]}px: la barra inferior desapareció al cerrar Ajustes'
        assert not pg._errs, f'errores: {pg._errs[:2]}'
        ctx.close()
    informe('menu_inferior_y_botones_de_ajustes', 'OK', '320 y 390 px')


@prueba
def menu_fiordo(b):
    """Inicio y Ajustes con el diseño Fiordo: menú, teclas Q/E/Esc y lista de civilizaciones sin cortes."""
    if 'fjmi' not in open(os.path.join(R, PAG.lstrip('/')), encoding='utf-8').read():
        informe('menu_fiordo', 'OK', 'no aplica a esta versión'); return
    for vp, mov in (({'width': 1440, 'height': 900}, False), ({'width': 390, 'height': 844}, True), ({'width': 320, 'height': 568}, True)):
        ctx, pg = pagina(b, vp, movil=mov)
        pg.evaluate("()=>{PNAME=PNAME||'Prueba';showMenu()}"); pg.wait_for_timeout(400)
        n = pg.evaluate("()=>document.querySelectorAll('#landin .fjmi').length")
        assert n >= 5, f'{vp["width"]}px: faltan opciones en el menú ({n})'
        assert pg.evaluate("()=>[...document.querySelectorAll('#landin .fjmi')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+0.5})"), f'{vp["width"]}px: el menú se sale de la pantalla'
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        assert pg.evaluate("()=>!!document.querySelector('#modal.open.fjs')&&SETTAB==='board'"), 'Esc no abrió Ajustes'
        pg.keyboard.press('e'); pg.wait_for_timeout(600)
        assert pg.evaluate("()=>SETTAB==='look'"), 'E no pasó a Apariencia'
        c = pg.evaluate("""()=>{const bs=[...document.querySelectorAll('.fjcv .btn')];return {n:bs.length,cut:bs.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent),
          over:document.querySelector('.fjsb').scrollWidth>document.querySelector('.fjsb').clientWidth+1}}""")
        assert c['n'] >= 19 and not c['cut'] and not c['over'], f'{vp["width"]}px: lista de civilizaciones: {c}'
        pg.keyboard.press('q'); pg.wait_for_timeout(300)
        assert pg.evaluate("()=>SETTAB==='board'"), 'Q no volvió a Juego'
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        assert pg.evaluate("()=>!document.querySelector('#modal.open')"), 'Esc no cerró Ajustes'
        assert not pg._errs, f'errores: {pg._errs[:2]}'
        ctx.close()
    informe('menu_fiordo', 'OK', '1440, 390 y 320 px; teclas Esc, Q y E')


@prueba
def invitado_en_linea_telefono(b):
    """Invitado en teléfono: el tablero recibido se encuadra, se ven los íconos de recursos y los rivales, y Menú → Volver / Salir de la sala funcionan."""
    src = open(os.path.join(R, PAG.lstrip('/')), encoding='utf-8').read()
    if 'pc:d.innerHTML' not in src:
        informe('invitado_en_linea_telefono', 'OK', 'no aplica a esta versión'); return
    hc, h = pagina(b, {'width': 1440, 'height': 900})
    h.evaluate("()=>{try{landHide()}catch(e){};launch({name:'Host',bots:3,speed:0,spectate:false,rules:{},diff:['normal','normal','normal']});}"); h.wait_for_timeout(900)
    v = h.evaluate("()=>{NET.role='host';const v=netView(1);NET.role=null;return {b:v.b,s:v.s,mb:v.mb,m:v.m,vb:VB,pc:v.pc}}")
    hc.close()
    ctx, g = pagina(b, {'width': 390, 'height': 844}, movil=True)
    g.evaluate("""async v=>{try{landHide()}catch(e){};NET.role='guest';NET.code='PRUEB';NET.id='x';window.netSend=()=>{};
       await netGuestHandle({t:'start',h:1,roster:[{tag:netTag('x','PRUEB'),name:'Inv',seat:1,online:true}]});
       await netGuestHandle({t:'view',h:1,to:1,b:v.b,bn:netHash(v.b),s:v.s,sn:netHash(v.s),mb:v.mb,m:v.m,vb:v.vb,pc:v.pc,my:0});}""", v)
    g.wait_for_timeout(600)
    r = g.evaluate("""()=>{const s=document.querySelector('#board svg');let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of s.querySelectorAll(':scope > polygon')){const q=p.getBoundingClientRect();x0=Math.min(x0,q.left);y0=Math.min(y0,q.top);x1=Math.max(x1,q.right);y1=Math.max(y1,q.bottom);}
       return {fit:x0>-30&&x1<innerWidth+30&&y1<innerHeight&&(x1-x0)>innerWidth*0.7,
               icons:[...document.querySelectorAll('#mbar img')].filter(i=>i.getAttribute('src')).length,
               chips:document.querySelectorAll('#pchips .pc').length}}""")
    assert r['fit'], f'el tablero del invitado no queda encuadrado: {r}'
    assert r['icons'] >= 5, f'faltan íconos de recursos para el invitado: {r}'
    assert r['chips'] == 4, f'el invitado no ve a los jugadores: {r}'
    g.click('#cmenu'); g.wait_for_timeout(300)
    assert g.evaluate("()=>!!document.querySelector('#modal.open')"), 'Menú no abrió la ventana de la sala'
    g.tap('#modal .btn:not(.primary)'); g.wait_for_timeout(300)
    assert g.evaluate("()=>!document.querySelector('#modal.open')"), 'Volver a la partida no cerró la ventana'
    g.click('#cmenu'); g.wait_for_timeout(300); g.tap('#modal .btn.primary'); g.wait_for_timeout(600)
    assert g.evaluate("()=>NET.role===null"), 'Salir de la sala no funcionó'
    assert not g._errs, f'errores: {g._errs[:2]}'
    ctx.close()
    informe('invitado_en_linea_telefono', 'OK', 'tablero, íconos, rivales, Volver y Salir')


@prueba
def partida_completa_bots(b):
    ctx, pg = pagina(b)
    r = pg.evaluate("""async()=>{landHide();window.showWin=()=>{};
      launch({name:'A',bots:4,speed:0,spectate:true,rules:{},diff:['normal','normal','normal','normal']});SPEED=0;
      const t0=performance.now();while(!G.over&&performance.now()-t0<60000)await new Promise(r=>setTimeout(r,50));
      return {over:G.over,turn:G.turn,win:G.winner,vpw:G.winner!=null?vp(G.winner):-1,target:G.rules.target}}""")
    assert r['over'], f'la partida no terminó en 60 s (turno {r["turn"]})'
    assert r['vpw'] >= r['target'], f'el ganador tiene {r["vpw"]} pts, meta {r["target"]}'
    assert not pg._errs, f'errores durante la partida: {pg._errs[:2]}'
    informe('partida_completa_bots', 'OK', f'terminó en el turno {r["turn"]}')
    ctx.close()


@prueba
def estilos_y_ladron_en_3d(b):
    sty = {'0': {'t': 'fut', 'c': 'fut'}, '1': {'t': 'got', 'c': 'got'}, '2': {'t': 'fut', 'c': 'got'}, '3': {'t': 'en', 'c': 'en'}}
    ctx, pg = pagina(b, sty=sty)
    pg.evaluate("()=>{landHide();launch({name:'Tú',bots:3,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal']})}")
    pg.wait_for_timeout(800)
    pg.evaluate("()=>open3d(true)")
    ok = esperar(pg, "()=>{const f=[...document.querySelectorAll('iframe')].find(x=>x.src.includes('/3d'));return !!(f&&f.contentWindow&&f.contentWindow.TA3D)}", 90000)
    assert ok, 'la vista 3D no cargó'
    sty_ok = pg.evaluate("()=>JSON.stringify(G.players.map(p=>p.sty))")
    assert '"fut"' in sty_ok and '"got"' in sty_ok, f'estilos no aplicados a los jugadores: {sty_ok}'
    pg.evaluate("""()=>{const ids=V.map((v,i)=>i).filter(i=>!V[i].isl);placeSettle(0,ids[4],true);placeSettle(0,ids[20],true);placeCity(0,ids[20]);
      for(const k of[1,2,3]){placeSettle(k,ids[8+k*7],true);}placeSettle(2,ids[40],true);placeCity(2,ids[40]);sync3d();render();}""")
    pg.wait_for_timeout(5000)
    f = frame3d(pg)
    n = f.evaluate("()=>TA3D.buildings.length")
    assert n >= 6, f'solo {n} edificios en el tablero 3D'
    rob = f.evaluate("()=>{let m=0;TA3D.robber.traverse(o=>{if(o.isMesh)m++});return {hijos:TA3D.robber.children.length,mallas:m}}")
    assert rob['hijos'] >= 2 and rob['mallas'] > 20, f'el ladrón del taller no está: {rob}'
    fus = f.evaluate("()=>window.__merge||null")
    if MODO.startswith('prueba') or fus is not None:
        assert fus and fus['despues'] < fus['antes'], f'no se fusionó la decoración del tablero: {fus}'
    malos = [e for e in pg._errs if 'skin' in e or 'ladron' in e or 'Content Security' in e or 'fusion' in e]
    assert not malos, f'errores de skins/ladrón: {malos[:2]}'
    informe('estilos_y_ladron_en_3d', 'OK', f'{n} edificios; ladrón {rob["mallas"]} piezas' + (f'; decoración {fus["antes"]}→{fus["despues"]} objetos' if fus else ''))
    ctx.close()


@prueba
def senderos_por_estilo_en_3d(b):
    sty = {'0': {'t': 'fut', 'c': 'fut'}, '1': {'t': 'got', 'c': 'got'}, '2': {'t': 'def', 'c': 'def'}, '3': {'t': 'es', 'c': 'es'}}
    ctx, pg = pagina(b, sty=sty)
    pg.evaluate("()=>{landHide();launch({name:'Tú',bots:3,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal']})}")
    pg.wait_for_timeout(800)
    pg.evaluate("()=>open3d(true)")
    ok = esperar(pg, "()=>{const f=[...document.querySelectorAll('iframe')].find(x=>x.src.includes('/3d'));return !!(f&&f.contentWindow&&f.contentWindow.TA3D)}", 90000)
    assert ok, 'la vista 3D no cargó'
    puestos = pg.evaluate("""()=>{const ids=V.map((v,i)=>i).filter(i=>!V[i].isl);const out=[];
      for(const k of[0,1,2,3]){const v=ids[6+k*9];placeSettle(k,v,true);const e=E.findIndex(x=>(x.a===v||x.b===v)&&x.owner==null);if(e>=0){placeRoad(k,e,true);out.push(e);}}
      sync3d();render();return out.length}""")
    assert puestos == 4, f'solo se pudieron poner {puestos} senderos'
    f = frame3d(pg)
    esperar(f, "()=>window.__TA&&__TA.MK.LRD&&__TA.MK.LRD.size>=4", 15000)
    r = f.evaluate("()=>{const out={};if(!__TA.MK.LRD)return null;for(const [id,v] of __TA.MK.LRD){let m=0;v.g.traverse(o=>{if(o.isMesh)m++});out[v.sk]=m;}return out}")
    assert r, 'el tablero 3D no expone los senderos (MK.LRD)'
    for k in ['fut', 'got', 'def', 'es']:
        assert k in r and r[k] >= 3, f'falta el sendero de estilo {k}: {r}'
    pg.evaluate("()=>{setSty(0,'t','en');sync3d();render();}")
    pg.wait_for_timeout(1500)
    r2 = f.evaluate("()=>[...__TA.MK.LRD.values()].map(v=>v.sk).sort().join(',')")
    assert 'en' in r2.split(',') and 'fut' not in r2.split(','), f'el sendero no cambió al cambiar el estilo del pueblo: {r2}'
    malos = [e for e in pg._errs if 'sendero' in e or 'skin' in e or 'Content Security' in e]
    assert not malos, f'errores de senderos: {malos[:2]}'
    informe('senderos_por_estilo_en_3d', 'OK', 'estilos ' + ', '.join(f'{k}: {v} piezas' for k, v in sorted(r.items())) + '; cambia al cambiar estilo')
    ctx.close()


@prueba
def civilizacion_original_en_3d(b):
    sty = {'0': {'t': 'ori', 'c': 'ori'}, '1': {'t': 'got', 'c': 'got'}}
    ctx, pg = pagina(b, sty=sty, extra_init="localStorage.setItem('ta-rob','ori');")
    assert pg.evaluate("()=>STYN.ori==='Original'&&ROBSKIN==='ori'"), 'la civilización o el ladrón Original no están en el menú'
    pg.evaluate("()=>{landHide();launch({name:'Tú',bots:3,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal']})}")
    pg.wait_for_timeout(800)
    pg.evaluate("()=>open3d(true)")
    ok = esperar(pg, "()=>{const f=[...document.querySelectorAll('iframe')].find(x=>x.src.includes('/3d'));return !!(f&&f.contentWindow&&f.contentWindow.TA3D)}", 90000)
    assert ok, 'la vista 3D no cargó'
    pg.evaluate("""()=>{const ids=V.map((v,i)=>i).filter(i=>!V[i].isl);const v=ids[5];placeSettle(0,v,true);
      const e=E.findIndex(x=>(x.a===v||x.b===v)&&x.owner==null);if(e>=0)placeRoad(0,e,true);placeSettle(0,ids[30],true);placeCity(0,ids[30]);sync3d();render();}""")
    pg.wait_for_timeout(4000)
    f = frame3d(pg)
    r = f.evaluate("""()=>{const out={rd:0,ladron:null};for(const v of __TA.MK.LRD.values())if(v.sk==='ori')out.rd++;
      const R=TA3D.robber;const vis=R.children.filter(o=>o.visible).length;let m=0;R.traverse(o=>{if(o.isMesh&&o.visible)m++});out.ladron={visibles:vis,hijos:R.children.length};return out}""")
    assert r['rd'] >= 1, f'no hay sendero Original: {r}'
    assert r['ladron']['visibles'] == 1 and r['ladron']['hijos'] >= 3, f'el ladrón Original no se muestra solo: {r}'
    malos = [e for e in pg._errs if 'skin' in e or 'ladron' in e or 'sendero' in e or 'Content Security' in e]
    assert not malos, f'errores: {malos[:2]}'
    informe('civilizacion_original_en_3d', 'OK', f"sendero Original x{r['rd']}; ladrón Original visible")
    ctx.close()


@prueba
def menu_una_sola_civilizacion(b):
    ctx, pg = pagina(b, sty={'0': {'t': 'fut', 'c': 'got'}})
    r = pg.evaluate("""()=>{const a=JSON.stringify(styOf(0));showSettings('look');setCiv(0,'ori');
      const h=document.querySelector('.civw');const grupos=[...document.querySelectorAll('[aria-label="Civilización"]')].length;
      const img=h&&h.querySelector('img');return {antes:a,despues:JSON.stringify(styOf(0)),grupos,img:img&&img.getAttribute('src'),
        pueblo:!![...document.querySelectorAll('[aria-label="Pueblo"],[aria-label="Castillo"]')].length}}""")
    assert r['antes'] == '{"t":"fut","c":"fut"}', f'un estilo mezclado no se unificó: {r}'
    assert r['despues'] == '{"t":"ori","c":"ori"}', f'elegir la civilización no cambió pueblo y castillo: {r}'
    assert r['grupos'] == 1 and not r['pueblo'], f'el menú aún separa pueblo y castillo: {r}'
    assert r['img'] and r['img'].endswith('/v-ori.jpg'), f'la imagen de la civilización no corresponde: {r}'
    vivo = esperar(pg, "()=>!!document.querySelector('.civbox.vivo iframe.civ3d')", 60000)
    assert vivo, 'el visor 3D de la civilización no cargó en el menú'
    f = [x for x in pg.frames if 'civ=' in x.url]
    assert f and f[-1].evaluate("()=>{const c=window.__civPv&&window.__civPv();return !!(c&&c.s&&c.s.children.length>20)}"), 'el visor 3D no armó la escena'
    informe('menu_una_sola_civilizacion', 'OK', 'una fila de civilización; visor 3D en vivo que se puede girar')
    ctx.close()


@prueba
def nombres_de_bots_por_civilizacion(b):
    sty = {'1': {'t': 'de', 'c': 'de'}, '2': {'t': 'de', 'c': 'de'}, '3': {'t': 'def', 'c': 'def'}, '4': {'t': 'es', 'c': 'es'}}
    ctx, pg = pagina(b, sty=sty)
    pg.evaluate("()=>{landHide();launch({name:'Tú',bots:4,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal','normal']})}")
    pg.wait_for_timeout(800)
    r = pg.evaluate("()=>G.players.map(p=>[p.name,p.sty.t])")
    nombres = [n for n, _ in r[1:]]
    assert len(set(nombres)) == len(nombres), f'nombres repetidos: {r}'
    for n, c in r[1:]:
        assert pg.evaluate(f"()=>BOTN['{c}'].includes({n!r})"), f'{n} no es un nombre de la civilización {c}: {r}'
    pg.evaluate("()=>{STYS[3]={t:'fut',c:'fut'};applySty();}")
    n3 = pg.evaluate("()=>G.players[3].name")
    assert pg.evaluate(f"()=>BOTN.fut.includes({n3!r})"), f'el bot no cambió de nombre al cambiar de civilización: {n3}'
    assert r[0][0] == 'Tú', 'cambió el nombre del jugador humano'
    informe('nombres_de_bots_por_civilizacion', 'OK', ', '.join(f'{n} ({c})' for n, c in r[1:]) + f'; al pasar a Futurista: {n3}')
    ctx.close()


@prueba
def tanda1_civilizaciones_en_3d(b):
    sty = {'0': {'t': 'rom', 'c': 'rom'}, '1': {'t': 'egi', 'c': 'egi'}, '2': {'t': 'inc', 'c': 'inc'}, '3': {'t': 'chi', 'c': 'chi'}}
    ctx, pg = pagina(b, sty=sty)
    assert pg.evaluate("()=>['rom','egi','inc','chi'].every(k=>STYN[k]&&BOTN[k]&&BOTN[k].length===6&&CIVD[k])"), 'faltan nombres o descripciones de la tanda 1'
    pg.evaluate("()=>{landHide();launch({name:'Tú',bots:3,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal']})}")
    pg.wait_for_timeout(800)
    pg.evaluate("()=>open3d(true)")
    ok = esperar(pg, "()=>{const f=[...document.querySelectorAll('iframe')].find(x=>x.src.includes('/3d'));return !!(f&&f.contentWindow&&f.contentWindow.TA3D)}", 90000)
    assert ok, 'la vista 3D no cargó'
    pg.evaluate("""()=>{const ids=V.map((v,i)=>i).filter(i=>!V[i].isl);
      for(const k of[0,1,2,3]){const v=ids[6+k*9];placeSettle(k,v,true);const e=E.findIndex(x=>(x.a===v||x.b===v)&&x.owner==null);if(e>=0)placeRoad(k,e,true);placeSettle(k,ids[30+k*3],true);placeCity(k,ids[30+k*3]);}
      sync3d();render();}""")
    f = frame3d(pg)
    esperar(f, "()=>window.__TA&&__TA.MK.LRD&&__TA.MK.LRD.size>=4", 15000)
    r = f.evaluate("""()=>{const MK=__TA.MK,out={};for(const k of['rom','egi','inc','chi']){let m=0;const g=MK.STYB.c[k]('#ff0000');g.traverse(o=>{if(o.isMesh)m++});out[k]=m;}
      out.rd=[...MK.LRD.values()].map(v=>v.sk).sort().join(',');return out}""")
    for k in ['rom', 'egi', 'inc', 'chi']:
        assert r[k] >= 3, f'el castillo {k} no cargó su modelo: {r}'
        assert k in r['rd'].split(','), f'falta el sendero {k}: {r}'
    malos = [e for e in pg._errs if 'skin' in e or 'sendero' in e or 'Content Security' in e]
    assert not malos, f'errores: {malos[:2]}'
    informe('tanda1_civilizaciones_en_3d', 'OK', 'Roma, Egipto, Inca y China: castillos ' + ', '.join(f"{k} {r[k]} piezas" for k in ['rom','egi','inc','chi']) + '; senderos presentes')
    ctx.close()


@prueba
def tanda2_civilizaciones_en_3d(b):
    sty = {'0': {'t': 'gre', 'c': 'gre'}, '1': {'t': 'may', 'c': 'may'}, '2': {'t': 'azt', 'c': 'azt'}, '3': {'t': 'rus', 'c': 'rus'}}
    ctx, pg = pagina(b, sty=sty)
    assert pg.evaluate("()=>['gre','may','azt','rus'].every(k=>STYN[k]&&BOTN[k]&&BOTN[k].length===6&&CIVD[k])"), 'faltan nombres o descripciones de la tanda 2'
    pg.evaluate("()=>{landHide();launch({name:'Tú',bots:3,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal']})}")
    pg.wait_for_timeout(800)
    pg.evaluate("()=>open3d(true)")
    ok = esperar(pg, "()=>{const f=[...document.querySelectorAll('iframe')].find(x=>x.src.includes('/3d'));return !!(f&&f.contentWindow&&f.contentWindow.TA3D)}", 90000)
    assert ok, 'la vista 3D no cargó'
    pg.evaluate("""()=>{const ids=V.map((v,i)=>i).filter(i=>!V[i].isl);
      for(const k of[0,1,2,3]){const v=ids[6+k*9];placeSettle(k,v,true);const e=E.findIndex(x=>(x.a===v||x.b===v)&&x.owner==null);if(e>=0)placeRoad(k,e,true);placeSettle(k,ids[30+k*3],true);placeCity(k,ids[30+k*3]);}
      sync3d();render();}""")
    f = frame3d(pg)
    esperar(f, "()=>window.__TA&&__TA.MK.LRD&&__TA.MK.LRD.size>=4", 15000)
    r = f.evaluate("""()=>{const MK=__TA.MK,out={};for(const k of['gre','may','azt','rus']){let m=0;const g=MK.STYB.c[k]('#ff0000');g.traverse(o=>{if(o.isMesh)m++});out[k]=m;}
      out.rd=[...MK.LRD.values()].map(v=>v.sk).sort().join(',');return out}""")
    for k in ['gre', 'may', 'azt', 'rus']:
        assert r[k] >= 3, f'el castillo {k} no cargó su modelo: {r}'
        assert k in r['rd'].split(','), f'falta el sendero {k}: {r}'
    malos = [e for e in pg._errs if 'skin' in e or 'sendero' in e or 'Content Security' in e]
    assert not malos, f'errores: {malos[:2]}'
    informe('tanda2_civilizaciones_en_3d', 'OK', 'Grecia, Maya, Azteca y Ruso: castillos ' + ', '.join(f"{k} {r[k]} piezas" for k in ['gre','may','azt','rus']) + '; senderos presentes')
    ctx.close()


@prueba
def tanda3_civilizaciones_en_3d(b):
    sty = {'0': {'t': 'per', 'c': 'per'}, '1': {'t': 'mes', 'c': 'mes'}, '2': {'t': 'ind', 'c': 'ind'}, '3': {'t': 'rus', 'c': 'rus'}}
    ctx, pg = pagina(b, sty=sty)
    assert pg.evaluate("()=>['per','mes','ind'].every(k=>STYN[k]&&BOTN[k]&&BOTN[k].length===6&&CIVD[k])"), 'faltan nombres o descripciones de la tanda 3'
    pg.evaluate("()=>{landHide();launch({name:'Tú',bots:3,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal']})}")
    pg.wait_for_timeout(800)
    pg.evaluate("()=>open3d(true)")
    ok = esperar(pg, "()=>{const f=[...document.querySelectorAll('iframe')].find(x=>x.src.includes('/3d'));return !!(f&&f.contentWindow&&f.contentWindow.TA3D)}", 90000)
    assert ok, 'la vista 3D no cargó'
    pg.evaluate("""()=>{const ids=V.map((v,i)=>i).filter(i=>!V[i].isl);
      for(const k of[0,1,2,3]){const v=ids[6+k*9];placeSettle(k,v,true);const e=E.findIndex(x=>(x.a===v||x.b===v)&&x.owner==null);if(e>=0)placeRoad(k,e,true);placeSettle(k,ids[30+k*3],true);placeCity(k,ids[30+k*3]);}
      sync3d();render();}""")
    f = frame3d(pg)
    esperar(f, "()=>window.__TA&&__TA.MK.LRD&&__TA.MK.LRD.size>=4", 15000)
    r = f.evaluate("""()=>{const MK=__TA.MK,out={};for(const k of['per','mes','ind']){let m=0;const g=MK.STYB.c[k]('#ff0000');g.traverse(o=>{if(o.isMesh)m++});out[k]=m;}
      out.rd=[...MK.LRD.values()].map(v=>v.sk).sort().join(',');return out}""")
    for k in ['per', 'mes', 'ind']:
        assert r[k] >= 3, f'el castillo {k} no cargó su modelo: {r}'
        assert k in r['rd'].split(','), f'falta el sendero {k}: {r}'
    malos = [e for e in pg._errs if 'skin' in e or 'sendero' in e or 'Content Security' in e]
    assert not malos, f'errores: {malos[:2]}'
    informe('tanda3_civilizaciones_en_3d', 'OK', 'Persa, Mesopotamia y Valle del Indo: castillos ' + ', '.join(f"{k} {r[k]} piezas" for k in ['per','mes','ind']) + '; senderos presentes')
    ctx.close()


@prueba
def chile_argentina_en_3d(b):
    sty = {'0': {'t': 'map', 'c': 'map'}, '1': {'t': 'gau', 'c': 'gau'}, '2': {'t': 'map', 'c': 'map'}, '3': {'t': 'gau', 'c': 'gau'}}
    ctx, pg = pagina(b, sty=sty)
    assert pg.evaluate("()=>['map','gau'].every(k=>STYN[k]&&BOTN[k]&&BOTN[k].length===6&&CIVD[k])"), 'faltan nombres o descripciones de Mapuche o Gaucho'
    pg.evaluate("()=>{landHide();launch({name:'Tú',bots:3,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal']})}")
    pg.wait_for_timeout(800)
    pg.evaluate("()=>open3d(true)")
    ok = esperar(pg, "()=>{const f=[...document.querySelectorAll('iframe')].find(x=>x.src.includes('/3d'));return !!(f&&f.contentWindow&&f.contentWindow.TA3D)}", 90000)
    assert ok, 'la vista 3D no cargó'
    pg.evaluate("""()=>{const ids=V.map((v,i)=>i).filter(i=>!V[i].isl);
      for(const k of[0,1,2,3]){const v=ids[6+k*9];placeSettle(k,v,true);const e=E.findIndex(x=>(x.a===v||x.b===v)&&x.owner==null);if(e>=0)placeRoad(k,e,true);placeSettle(k,ids[30+k*3],true);placeCity(k,ids[30+k*3]);}
      sync3d();render();}""")
    f = frame3d(pg)
    esperar(f, "()=>window.__TA&&__TA.MK.LRD&&__TA.MK.LRD.size>=4", 15000)
    r = f.evaluate("""()=>{const MK=__TA.MK,out={};for(const k of['map','gau']){let m=0;const g=MK.STYB.c[k]('#ff0000');g.traverse(o=>{if(o.isMesh)m++});out[k]=m;}
      out.rd=[...MK.LRD.values()].map(v=>v.sk).sort().join(',');return out}""")
    for k in ['map', 'gau']:
        assert r[k] >= 3, f'el castillo {k} no cargó su modelo: {r}'
        assert k in r['rd'].split(','), f'falta el sendero {k}: {r}'
    malos = [e for e in pg._errs if 'skin' in e or 'sendero' in e or 'Content Security' in e]
    assert not malos, f'errores: {malos[:2]}'
    informe('chile_argentina_en_3d', 'OK', 'Mapuche y Gaucho: castillos ' + ', '.join(f"{k} {r[k]} piezas" for k in ['map','gau']) + '; senderos presentes')
    ctx.close()


@prueba
def panel_de_jugadores_en_telefono(b):
    """En teléfono con 6 jugadores: insignias de color, la ficha de quien juega muestra su nombre completo, y al tocar la barra baja el marcador con los 6."""
    if MODO.startswith('prod') and 'pboard' not in open(os.path.join(R, PAG.lstrip('/')), encoding='utf-8').read():
        informe('panel_de_jugadores_en_telefono', 'OK', 'no aplica a esta versión'); return
    for vp in ({'width': 320, 'height': 640}, {'width': 390, 'height': 844}):
        ctx, pg = pagina(b, vp, movil=True)
        pg.evaluate("()=>{landHide();launch({name:'Tú',bots:5,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal','normal','normal']});G.players[3].name='Mama Ocllo';G.cur=3;renderChips()}")
        pg.wait_for_timeout(700)
        r = pg.evaluate("""()=>{chipFit();const el=document.getElementById('pchips'),c=el.querySelector('.pc.cur small'),cr=el.getBoundingClientRect();
          return {badge:el.classList.contains('badge'),name:c&&getComputedStyle(c).display!=='none'?c.querySelector('.nmm').textContent:'',cut:c?c.scrollWidth>c.clientWidth+1:true,
                  fuera:[...el.children].some(x=>{const q=x.getBoundingClientRect();return q.right>cr.right+.5||q.left<cr.left-.5})}}""")
        assert r['badge'], f'{vp["width"]}px: la barra no pasó a insignias'
        if vp['width'] >= 390: assert r['name'] == 'Mama Ocllo' and not r['cut'], f'{vp["width"]}px: el nombre de quien juega no se ve completo: {r}'
        else: assert r['name'] in ('', 'Mama Ocllo') and not r['cut'], f'{vp["width"]}px: el nombre de quien juega queda cortado: {r}'
        assert not r['fuera'], f'{vp["width"]}px: alguna ficha se sale de la barra'
        pg.click('#pchips'); pg.wait_for_timeout(400)
        n = pg.evaluate("()=>document.body.classList.contains('pboard-open')?[...document.querySelectorAll('#pboard li')].map(l=>l.querySelector('b').textContent):[]")
        assert len(n) == 6 and any('Mama Ocllo' in x for x in n), f'{vp["width"]}px: el marcador no muestra los 6 jugadores: {n}'
        pg.click('#pboardbk', position={'x': 10, 'y': vp['height'] - 20}); pg.wait_for_timeout(300)
        assert not pg.evaluate("()=>document.body.classList.contains('pboard-open')"), 'el marcador no se cierra al tocar fuera'
        ctx.close()
    informe('panel_de_jugadores_en_telefono', 'OK', 'insignias + nombre de quien juega + marcador desplegable en 320 y 390 px')


SYNC_JS = """async([local,nube,edadNube])=>{
  AUTH.user=null; if(local){setSty(0,'t',local[0]);setSty(0,'c',local[1]);}
  const row={k:'prefs',v:JSON.parse(JSON.stringify(await CLOUD.pack('prefs'))),updated_at:new Date(Date.now()-edadNube).toISOString()};
  row.v.sty={0:{t:nube[0],c:nube[1]}};
  AUTH.user={id:'U1'};
  const fake={from:()=>({select:async()=>({data:[row],error:null}),upsert:async()=>({error:null}),delete:()=>({in:async()=>({error:null})})})};
  AUTH.client=async()=>fake; await CLOUD.pull(true); return STYS[0];}"""


@prueba
def sync_cambio_local_pendiente_gana(b):
    old = "localStorage.setItem('ta-uid','U1');localStorage.setItem('ta-syncts',JSON.stringify({prefs:Date.now()-3600e3}));"
    ctx, pg = pagina(b, sty={'0': {'t': 'got', 'c': 'got'}}, extra_init=old)
    r = pg.evaluate(SYNC_JS, [['fut', 'fut'], ['got', 'got'], 600e3])
    assert r == {'t': 'fut', 'c': 'fut'}, f'la nube pisó el cambio local: {r}'
    informe('sync_cambio_local_pendiente_gana', 'OK')
    ctx.close()


@prueba
def sync_cambio_de_otro_dispositivo_llega(b):
    old = "localStorage.setItem('ta-uid','U1');localStorage.setItem('ta-syncts',JSON.stringify({prefs:Date.now()-3600e3}));"
    ctx, pg = pagina(b, sty={'0': {'t': 'got', 'c': 'got'}}, extra_init=old)
    r = pg.evaluate(SYNC_JS, [None, ['fut', 'got'], 60e3])
    assert r == {'t': 'fut', 'c': 'got'}, f'no llegó el cambio de la nube: {r}'
    informe('sync_cambio_de_otro_dispositivo_llega', 'OK')
    ctx.close()


@prueba
def retomar_partida_aplica_estilos(b):
    ctx, pg = pagina(b, sty={'0': {'t': 'got', 'c': 'got'}})
    r = pg.evaluate("""()=>{landHide();newGame({name:'Tú',bots:3,speed:1,spectate:false});const t=ser();
      setSty(0,'t','fut');setSty(0,'c','fut');loadSerial(t);return G.players[0].sty}""")
    assert r == {'t': 'fut', 'c': 'fut'}, f'al retomar quedó el estilo viejo: {r}'
    informe('retomar_partida_aplica_estilos', 'OK')
    ctx.close()


@prueba
def rivales_al_azar(b):
    ctx, pg = pagina(b, sty={'0': {'t': 'got', 'c': 'got'}, '1': {'t': 'en', 'c': 'en'}, 'rnd': True})
    r = pg.evaluate("""()=>{const out=[];for(let k=0;k<12;k++){newGame({name:'Tú',bots:3,speed:1,spectate:false});out.push(G.players.map(p=>p.sty));}
      return {out,ids:Object.keys(STYN)}}""")
    vistos = set()
    for partida in r['out']:
        assert partida[0] == {'t': 'got', 'c': 'got'}, f'el estilo del jugador cambió: {partida[0]}'
        for s in partida[1:]:
            assert s['t'] == s['c'] and s['t'] in r['ids'], f'estilo de rival inválido: {s}'
            vistos.add(s['t'])
    assert len(vistos) >= 3, f'poca variedad al azar en 12 partidas: {vistos}'
    informe('rivales_al_azar', 'OK', f'{len(vistos)} civilizaciones distintas')
    ctx.close()


@prueba
def columna_derecha_notebook(b):
    ctx, pg = pagina(b, {'width': 1366, 'height': 625})
    pg.evaluate("()=>{landHide();launch({name:'Tú',bots:3,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal']})}")
    pg.wait_for_timeout(1200)
    pg.evaluate("()=>{G.dice=[3,4];for(let i=0;i<25;i++)say('Prueba '+i);render();}")
    pg.wait_for_timeout(800)
    r = pg.evaluate("""()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {t:r.top,b:r.bottom,h:r.height}};
      return {col:q('.sidecol'),log:q('#sec-log'),dev:q('#sec-dev'),vh:innerHeight}}""")
    if not r['col'] or not r['log']:
        raise RuntimeError(f'no se encontró la columna derecha: {r}')
    assert r['log']['h'] >= 140, f'la Crónica quedó aplastada ({r["log"]["h"]:.0f}px)'
    if r['dev']:
        assert r['dev']['t'] >= r['log']['b'] - 1, 'la Crónica se monta sobre Tus cartas'
    assert r['col']['b'] <= r['vh'], 'la columna se sale de la pantalla'
    informe('columna_derecha_notebook', 'OK', f'Crónica {r["log"]["h"]:.0f}px')
    ctx.close()


@prueba
def sorteo_de_quien_empieza(b):
    ctx, pg = pagina(b)
    r = pg.evaluate("""async()=>{landHide();const f=new Set();let ok=true;
      for(let k=0;k<30;k++){newGame({name:'Tú',bots:3,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal']});
        f.add(G.first);if(G.setupSeq[0]!==G.first||G.setupSeq[G.setupSeq.length-1]!==G.first)ok=false;}
      newGame({name:'Tú',bots:3,speed:1,spectate:false,rules:{},diff:['normal','normal','normal','normal'],camp:0});const camp=G.first;
      newGame({name:'Tú',bots:2,speed:1,spectate:false,rules:{},diff:['normal','easy','easy'],tut:true});const tut=G.first;
      return {distintos:f.size,ok,camp,tut}}""")
    if r['distintos'] is None:
        raise RuntimeError('el juego no expone G.first')
    assert r['ok'], 'el orden de colocación no parte ni termina en quien empieza'
    assert r['distintos'] >= 3, f'quien empieza casi no varía en 30 partidas ({r["distintos"]} asientos)'
    assert r['camp'] == 0 and r['tut'] == 0, f'en campaña/tutorial debe empezar el jugador: {r}'
    informe('sorteo_de_quien_empieza', 'OK', f'{r["distintos"]} asientos distintos en 30 partidas')
    ctx.close()


@prueba
def tutorial_con_clics_reales(b):
    for nombre, vp, mov in [('PC', {'width': 1873, 'height': 960}, False), ('notebook', {'width': 1366, 'height': 700}, False), ('teléfono', {'width': 390, 'height': 844}, True)]:
        ctx, pg = pagina(b, vp, movil=mov)
        pg.evaluate("()=>{landHide();playTutorial()}")
        pg.wait_for_timeout(1500)
        for _ in range(4):
            sig = pg.locator('#tut button', has_text='Siguiente')
            if sig.count() == 0:
                break
            sig.click(timeout=4000)
            pg.wait_for_timeout(300)
        assert pg.evaluate("()=>G.mode==='setupS'"), f'{nombre}: «Siguiente» no deja colocar el primer pueblo'
        pg.locator('#board circle.hl').first.click(timeout=4000)
        pg.wait_for_timeout(600)
        assert pg.evaluate("()=>G.mode==='setupR'"), f'{nombre}: tocar una intersección no coloca el pueblo'
        pg.locator('#cmenu:visible, button:visible:has-text("Menú")').first.click(timeout=4000)
        pg.wait_for_timeout(500)
        assert pg.evaluate("()=>document.querySelector('#land').classList.contains('on')"), f'{nombre}: el botón Menú no abre el menú'
        ctx.close()
    informe('tutorial_con_clics_reales', 'OK', 'Siguiente, pueblo y Menú en PC, notebook y teléfono')


@prueba
def campana_hexagonos(b):
    ctx, pg = pagina(b)
    pg.evaluate("()=>{localStorage.setItem('ta-camp',JSON.stringify({done:[1,1,1,1,1,1],best:[9,9,9,9,9,9]}));landHide();showCampaign()}")
    pg.wait_for_timeout(900)
    assert pg.locator('.cph').count() == 4, 'faltan los hexágonos de capítulo'
    assert pg.locator('.cph.lock').count() == 0, 'con el capítulo I completo deberían abrirse II, III y IV'
    pg.locator('.cph').nth(1).click()
    pg.wait_for_timeout(900)
    assert pg.evaluate("()=>document.querySelector('.fjcp').dataset.v==='ch'&&CPV.sel===6"), 'no abrió el capítulo II en su primera misión'
    pg.locator('.cpm').nth(1).click()
    assert pg.evaluate("()=>/Bloqueada|Gana la misión anterior/.test(document.querySelector('#cpdw').textContent)"), 'la misión bloqueada no lo dice'
    pg.keyboard.press('Escape'); pg.wait_for_timeout(600)
    assert pg.evaluate("()=>document.querySelector('.fjcp').dataset.v==='all'"), 'Esc no volvió a los capítulos'
    pg.locator('.cph').nth(0).click(); pg.wait_for_timeout(900)
    pg.locator('.cpplay').click(); pg.wait_for_timeout(1200)
    assert pg.evaluate("()=>G.camp===CPV.sel||G.cfg&&G.cfg.camp!=null||G.phase!=='idle'"), 'Jugar misión no inició la partida'
    informe('campana_hexagonos', 'OK', 'capítulos en hexágonos, misión bloqueada, Esc y Jugar misión')
    ctx.close()


@prueba
def transiciones_menu(b):
    ctx, pg = pagina(b)
    pg.evaluate("()=>showMenu()"); pg.wait_for_timeout(700)
    pg.locator('.fjmi', has_text='Ajustes').click()
    pg.wait_for_timeout(80)
    assert pg.evaluate("()=>document.querySelector('#landin').classList.contains('fjout')&&!document.querySelector('#modal.open')"), 'el menú no hizo su salida antes de abrir Ajustes'
    pg.wait_for_timeout(500)
    assert pg.evaluate("()=>!!document.querySelector('#modal.open .fjset.fjin')"), 'Ajustes no entró con su animación'
    pg.locator('.fjtb button').nth(2).click(); pg.wait_for_timeout(60)
    assert pg.evaluate("()=>!!document.querySelector('.fjsb.fjtabin')&&!document.querySelector('.fjset.fjout')"), 'el cambio de pestaña no se animó o salió de la pantalla'
    pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
    assert pg.evaluate("()=>!!document.querySelector('.fjset.fjout')"), 'Esc no hizo la salida'
    pg.wait_for_timeout(500)
    assert pg.evaluate("()=>!document.querySelector('#modal.open')&&document.querySelector('#landin').classList.contains('fjin')"), 'no volvió al menú con su entrada'
    informe('transiciones_menu', 'OK', 'salida del menú, entrada de Ajustes, cambio de pestaña, Esc y regreso al menú')
    ctx.close()


@prueba
def multijugador_pantalla_completa(b):
    ctx, pg = pagina(b)
    pg.evaluate("()=>{AUTH.need=()=>true;NETT.list=()=>Promise.resolve([{code:'KQ7RX',host_name:'Martina',n:2,mx:4}]);showMenu()}"); pg.wait_for_timeout(600)
    pg.locator('.fjmi', has_text='Multijugador').click(); pg.wait_for_timeout(900)
    assert pg.evaluate("()=>document.querySelector('#modal.open.fjs .fjmp')?.dataset.v==='home'"), 'Multijugador no abrió a pantalla completa'
    pg.locator('.mpcard', has_text='Salas abiertas').click(); pg.wait_for_timeout(900)
    assert pg.locator('.mproom:not(.sk)').count() == 1, 'no listó la sala abierta'
    pg.keyboard.press('Escape'); pg.wait_for_timeout(700)
    assert pg.evaluate("()=>document.querySelector('.fjmp')?.dataset.v==='home'"), 'Esc en Salas abiertas no volvió a Multijugador'
    pg.evaluate("()=>{Object.assign(NET,{role:'host',code:'KQ7RX',id:'h1',lobby:true,pub:false,roster:[{id:'h1',name:'Ana',seat:0,online:true}]});showLobby()}"); pg.wait_for_timeout(600)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
    assert pg.evaluate("()=>document.querySelector('.fjmp')?.dataset.v==='lobby'"), 'Esc cerró la sala de espera'
    assert pg.locator('.mpseat').count() == 6 and pg.locator('.mpcode i').count() == 5, 'faltan asientos o el código'
    pg.evaluate("()=>{NET.role=null;NET.lobby=false}")
    informe('multijugador_pantalla_completa', 'OK', 'inicio, salas abiertas, Esc y sala de espera con 6 asientos')
    ctx.close()


@prueba
def arranque_en_3d_sin_2d(b):
    """La portada tapa el juego vacío al cargar; la partida abre en 3D y en perspectiva, sin asomar el 2D ni dejar jugar a los bots antes."""
    ctx = b.new_context(viewport={'width': 1280, 'height': 800})
    pg = ctx.new_page()
    pg.goto(BASE + PAG, wait_until='commit')
    pg.wait_for_selector('header.top', state='attached')
    assert pg.evaluate("()=>{const e=document.elementFromPoint(innerWidth/2,40),l=document.querySelector('#land.on');return !!l||!!(e&&e.closest('#boot'))}"), 'al cargar se ve el tablero 2D vacío'
    assert esperar(pg, "()=>landOpen()&&!document.getElementById('boot')", 12000), 'la portada no se retiró'
    r = pg.evaluate("""()=>{landHide();launch({name:'Ana',bots:3,speed:.05,spectate:true,rules:{target:10},diff:['normal','normal','normal']});
      return {on:$('#v3d').classList.contains('on'),pausa:MENUPAUSE,velo:!$('#v3s').classList.contains('off')}}""")
    assert r == {'on': True, 'pausa': True, 'velo': True}, f'la partida no abrió directo en 3D: {r}'
    assert esperar(pg, "()=>$('#v3s').classList.contains('off')&&!MENUPAUSE", 60000), 'el 3D no cargó o los bots quedaron en pausa'
    fr = next(f for f in pg.frames if 'embed=1' in f.url)
    t = time.time()
    while time.time() - t < 60 and not fr.evaluate("()=>__ctl.enabled"):
        pg.wait_for_timeout(500)
    ang = fr.evaluate("()=>__ctl.getPolarAngle()")
    assert .5 < ang < 1.1, f'la cámara no parte en perspectiva (ángulo {ang:.2f})'
    informe('arranque_en_3d_sin_2d', 'OK', f'portada, 3D directo y cámara en perspectiva ({ang:.2f} rad)')
    ctx.close()


@prueba
def dados_3d_muestran_el_resultado(b):
    """La física de los dados siempre deja arriba el número que salió, dentro de la bandeja, y el juego recibe el aviso con la tarjeta."""
    ctx, pg = pagina(b, extra_init="localStorage.setItem('ta-view','3d');")
    pg.evaluate("()=>{landHide();launch({name:'Ana',bots:3,speed:1,spectate:true,rules:{target:10},diff:['normal','normal','normal']})}")
    assert esperar(pg, "()=>$('#v3s').classList.contains('off')", 60000), 'el 3D no cargó'
    fr = next(f for f in pg.frames if 'embed=1' in f.url)
    r = fr.evaluate("""()=>{let mal=0,fuera=0;for(let a=1;a<7;a++)for(let c=1;c<7;c++)for(let k=0;k<3;k++){TA3D.throwDice(a,c,true);[a,c].forEach((v,i)=>{const d=TA3D.dice[i];
      if(TA3D.NORM[v].clone().applyQuaternion(d.quaternion).y<.999)mal++;if(Math.abs(d.position.x)>1||Math.abs(d.position.z)>.62)fuera++;});}return [mal,fuera]}""")
    assert r == [0, 0], f'dados con cara equivocada o fuera de la bandeja: {r}'
    assert esperar(pg, "()=>!!document.getElementById('rollc')", 90000), 'no apareció la tarjeta del resultado'
    ok = pg.evaluate("()=>{const e=document.getElementById('rollc');return e?+e.querySelector('.rch b').textContent:-1}")
    assert ok == -1 or 2 <= ok <= 12, f'resultado raro: {ok}'
    assert not pg._errs, f'errores: {pg._errs[:2]}'
    informe('dados_3d_muestran_el_resultado', 'OK', '108 tiros con la cara correcta y tarjeta visible')
    ctx.close()


@prueba
def fin_de_partida(b):
    """Pantalla final en PC y teléfono: podio, pestañas, botones visibles, y versión del invitado en línea."""
    for nombre, vp, mov in [('PC', {'width': 1440, 'height': 860}, False), ('teléfono', {'width': 390, 'height': 780}, True)]:
        ctx, pg = pagina(b, vp, movil=mov)
        pg.evaluate("()=>{landHide();launch({name:'A',bots:3,speed:0,spectate:true,rules:{target:5},diff:['normal','normal','normal']})}")
        assert esperar(pg, "()=>!!document.querySelector('#modal.open .fjwin')", 90000), f'{nombre}: no salió la pantalla final'
        pg.wait_for_timeout(1500)
        r = pg.evaluate("""()=>{const v=[...document.querySelectorAll('.wpod .wpt b')].map(e=>+e.textContent),m=[...document.querySelectorAll('.fjwin .mact .btn')].map(e=>e.getBoundingClientRect());
          document.querySelector('.wtabs [data-w=evo]').click();const g=document.querySelector('.wpan.on');
          return {orden:v.length===G.n&&v.every((x,i)=>!i||v[i-1]>=x),bot:m.length===2&&m.every(q=>q.bottom<=innerHeight+1&&q.left>=0&&q.right<=innerWidth+1),tab:g.dataset.w==='evo'&&!!g.querySelector('svg'),ancho:document.documentElement.scrollWidth<=innerWidth}}""")
        assert all(r.values()), f'{nombre}: {r}'
        inv = pg.evaluate("()=>{netGuestModal(netEndHTML(0));return [!!document.querySelector('#modal .mbox .fjwin'),document.querySelectorAll('#modal .wpod li').length===G.n,!!document.querySelector('#modal [data-local]')]}")
        assert all(inv), f'{nombre}: la pantalla del invitado salió incompleta {inv}'
        assert not pg._errs, f'{nombre}: errores {pg._errs[:2]}'
        ctx.close()
    informe('fin_de_partida', 'OK', 'podio ordenado, pestañas y botones a la vista en PC y teléfono; invitado completo')


@prueba
def mapa_oculto_en_3d(b):
    """Con mapa oculto la partida abre en 3D con niebla, no delata terrenos y los revela al final; el invitado en línea no recibe el mapa antes."""
    def visor(pg):
        return next((f for f in pg.frames if 'embed=1' in f.url), None)

    def espera_visor(pg, js, seg=70):
        t = time.time()
        while time.time() - t < seg:
            f = visor(pg)
            try:
                if f and f.evaluate(js):
                    return True
            except Exception:
                pass
            pg.wait_for_timeout(400)
        return False
    ctx, pg = pagina(b, extra_init="localStorage.setItem('ta-view','3d');")
    pg.evaluate("()=>{landHide();launch({name:'Ana',bots:2,speed:.05,map:'blind',spectate:false,rules:{target:10},diff:['normal','normal']})}")
    assert pg.evaluate("()=>G.hidden&&$('#v3d').classList.contains('on')"), 'el mapa oculto no abre en 3D'
    assert espera_visor(pg, "()=>!!window.__TA&&__TA.fog&&!document.getElementById('load')"), 'no hay niebla en el 3D'
    r = visor(pg).evaluate("()=>[__TA.tiles.some(t=>t.token&&t.token.visible),__TA.robber.visible]")
    assert r == [False, False], f'con el mapa oculto se ven números o el ladrón: {r}'
    inv = pg.evaluate("()=>{const o=JSON.parse(ser3dFor(1));return [o.B.H.every(h=>h.type==='desert'&&!h.num),o.G.robber]}")
    assert inv == [True, -1], f'el invitado recibe el mapa verdadero antes de tiempo: {inv}'
    pg.evaluate("()=>{G.hidden=false;G.revealAt=Date.now();render();push3d()}")
    assert espera_visor(pg, "()=>!__TA.fog&&__TA.robber.visible&&__TA.tiles.every(t=>!t.token||(t.token.visible&&t.token.scale.x>1))"), 'la niebla no se disipó'
    assert not pg._errs, f'errores: {pg._errs[:2]}'
    ctx.close()
    # invitado en línea
    ctx, pg = pagina(b)
    pg.evaluate("""()=>{landHide();launch({name:'Ana',bots:2,speed:9,map:'blind',spectate:false,rules:{target:10},diff:['normal','normal']});
      NET.tp={send(){}};window.__gx=()=>{NET.role=null;const x=JSON.stringify({ser:ser3dFor(0),ui:ui3d()});NET.role='guest';NET.gx=x;push3d()};NET.role='guest';__gx();open3d(true)}""")
    assert espera_visor(pg, "()=>!!window.__TA&&__TA.fog&&__TA.tiles.every(t=>t.type==='desert')"), 'el invitado no ve la niebla'
    pg.wait_for_timeout(1500)
    pg.evaluate("()=>{G.hidden=false;__gx()}")
    assert espera_visor(pg, "()=>!!window.__TA&&!__TA.fog&&!document.getElementById('load')&&__TA.tiles.some(t=>t.type==='wood')&&__TA.robber.visible"), 'al invitado no se le reveló el mapa'
    assert not pg._errs, f'errores (invitado): {pg._errs[:2]}'
    informe('mapa_oculto_en_3d', 'OK', 'niebla, sin delatar terrenos, revelación y mapa protegido para invitados')
    ctx.close()


# ---------------------------------------------------------------- ejecución
srv = subprocess.Popen(['python3', os.path.join(R, 'tools/skins/cspsrv.py'), str(PORT)])
time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=GL)
        for t in [t for t in [carga_sin_errores, menu_inferior_y_botones_de_ajustes, menu_fiordo, invitado_en_linea_telefono, partida_completa_bots, estilos_y_ladron_en_3d, senderos_por_estilo_en_3d, civilizacion_original_en_3d, menu_una_sola_civilizacion, nombres_de_bots_por_civilizacion, tanda1_civilizaciones_en_3d, tanda2_civilizaciones_en_3d, tanda3_civilizaciones_en_3d, panel_de_jugadores_en_telefono, sync_cambio_local_pendiente_gana,
                  sync_cambio_de_otro_dispositivo_llega, retomar_partida_aplica_estilos, rivales_al_azar, columna_derecha_notebook, sorteo_de_quien_empieza, tutorial_con_clics_reales, chile_argentina_en_3d, campana_hexagonos, transiciones_menu, multijugador_pantalla_completa, arranque_en_3d_sin_2d, dados_3d_muestran_el_resultado, fin_de_partida, mapa_oculto_en_3d] if len(sys.argv) < 3 or t.__name__ in sys.argv[2:]]:
            t(b)
        b.close()
finally:
    srv.terminate()

malos = [r for r in RES if r[1] != 'OK']
print(f'\n{len(RES) - len(malos)}/{len(RES)} OK' + (f' · {len(malos)} con FALLA o NO EVALUADO' if malos else ''))
sys.exit(1 if malos else 0)
