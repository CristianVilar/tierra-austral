import sys
def web(s):
    s=s.replace('<meta name="robots" content="noindex,nofollow">','',1).replace('<title>[Prueba] Tierra Austral</title>','<title>Tierra Austral</title>',1)
    s=s.replace('<span>v${APPVER} · versión de prueba de diseño</span>','<span>v${APPVER}</span>',1)
    return s.replace('/pruebadiseno/','/').replace('/3d-prueba/','/3d/')
def d3(s): return s.replace('/3d-prueba/','/3d/').replace('/pruebadiseno/fonts/','/fonts/')
if __name__=='__main__':
    a,b,o=sys.argv[1:4]; s=open(a).read(); open(o,'w').write(web(s) if b=='web' else d3(s))
