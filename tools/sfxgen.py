"""Generador de efectos de sonido de Tierra Austral (síntesis física offline, sin muestras de terceros).
Uso: python3 tools/sfxgen.py  -> escribe assets/sfx/*.mp3 (y .wav para clics muy cortos)."""
import numpy as np, scipy.signal as ss, subprocess, os, sys, json
SR=44100
OUT=os.path.join(os.path.dirname(__file__),'..','assets','sfx')
os.makedirs(OUT,exist_ok=True)
R=np.random.default_rng(7)

def acc(y,x):
    n=min(len(y),len(x));y=y.copy();y[:n]+=x[:n];return y
def mix(*xs):
    L=max(len(x) for x in xs);o=np.zeros(L)
    for x in xs:o[:len(x)]+=x
    return o
def N(d): return max(1,int(round(d*SR)))
def T(d): return np.arange(N(d))/SR
def buf(d,ch=1): return np.zeros((N(d),) if ch==1 else (N(d),2))
def add(dst,src,at,gain=1.0,pan=0.0):
    i=int(at*SR)
    if i>=len(dst):return
    s=src[:len(dst)-i]*gain
    if dst.ndim==2:
        if s.ndim==1:
            l=np.cos((pan+1)*np.pi/4);r=np.sin((pan+1)*np.pi/4)
            dst[i:i+len(s),0]+=s*l*1.414;dst[i:i+len(s),1]+=s*r*1.414
        else: dst[i:i+len(s)]+=s
    else: dst[i:i+len(s)]+=s if s.ndim==1 else s.mean(1)
def sos(kind,f,order=2):
    f=np.atleast_1d(f)/(SR/2);f=np.clip(f,1e-4,.999)
    return ss.butter(order,f if len(f)>1 else f[0],btype=kind,output='sos')
def filt(x,kind,f,order=2): return ss.sosfilt(sos(kind,f,order),x,axis=0)
def noise(d): return R.standard_normal(N(d))
def pink(d):
    w=R.standard_normal(N(d));X=np.fft.rfft(w);fr=np.fft.rfftfreq(len(w),1/SR);fr[0]=1
    return np.fft.irfft(X/np.sqrt(fr),len(w))*30
def env_ad(d,a,tau):
    t=T(d);e=np.where(t<a,(t/max(a,1e-5)),np.exp(-(t-a)/tau));return e
def fade(x,ms=8):
    n=min(len(x),int(ms*SR/1000));
    if n>1:
        w=np.linspace(1,0,n)**2
        x[-n:]*= w if x.ndim==1 else w[:,None]
    return x

# ---------- resonadores modales ----------
def modes(f0,ratios,decays,amps,d,contact=0.0004,jit=0.004,phase=True):
    d=min(max(d,4*max(decays)),max(d,6.0));t=T(d);y=np.zeros_like(t)
    for r,dc,a in zip(ratios,decays,amps):
        f=f0*r*(1+R.uniform(-jit,jit))
        if f>SR*.45: continue
        hard=np.exp(-(f*contact)**2*2.0)            # mazo blando = menos agudos
        ph=R.uniform(0,2*np.pi) if phase else 0
        y=acc(y,a*hard*np.exp(-t/dc)*np.sin(2*np.pi*f*t+ph))
    att=np.minimum(1,t/0.0007);tl=np.clip((d-t)/(d*.35),0,1);return y*att*np.sin(tl*np.pi/2)**2
def click(d=0.004,f=(1500,9000)):
    x=noise(d)*np.exp(-T(d)/(d/4));return filt(x,'bandpass',f)

WOOD_R=[1,1.93,2.71,3.62,4.45,5.6];WOOD_D=[.09,.06,.045,.03,.022,.015];WOOD_A=[1,.55,.4,.28,.18,.1]
def wood(f0,v=1,d=.35,contact=.0003,decay=1.0):
    y=modes(f0,WOOD_R,[x*decay for x in WOOD_D],WOOD_A,d,contact)
    y=acc(y,.35*filt(click(.006),'bandpass',(800,6000)))
    y=acc(y,.5*modes(f0*.48,[1],[.05*decay],[1],d,contact))  # cuerpo grave
    return y*v
def table_thud(v=1,f0=110,d=.4):
    y=modes(f0,[1,1.6,2.3,3.1,4.2],[.16,.1,.07,.05,.03],[1,.6,.4,.25,.15],d,.0012)
    y=acc(y,.4*filt(noise(d)*np.exp(-T(d)/.02),'lowpass',900))
    return y*v
def die_hit(v=1,soft=1.0):
    d=.25;f0=R.uniform(2600,3400)
    y=.5*modes(f0,[1,1.42,1.87,2.31,2.9],[.022,.017,.013,.01,.008],[1,.8,.6,.4,.3],d,.00008)
    y=acc(y,.9*wood(R.uniform(230,290),1,d,.00025,.8))
    y=acc(y,.25*click(.003,(2500,12000)))
    y=filt(y,'lowpass',9000*soft+1500)
    return y*v
def coin_ring(v=1,f0=None,d=.9):
    f0=f0 or R.uniform(3300,4300)
    y=modes(f0,[1,1.54,2.16,2.72,3.4,4.1],[.42,.34,.27,.2,.14,.1],[1,.8,.62,.45,.32,.2],d,.00004,.01)
    y=acc(y,.35*click(.002,(4000,15000)))
    return y*v
def nail_ping(v=1,f0=None,d=.4):
    f0=f0 or R.uniform(1900,2300)
    return v*mix(modes(f0,[1,2.83,5.42,8.9],[.14,.08,.05,.03],[1,.45,.25,.12],d,.00006),.3*click(.003,(2000,11000)))
def stone(v=1,d=.5):
    y=modes(R.uniform(85,105),[1,1.37,1.9,2.6,3.3],[.12,.08,.06,.04,.03],[1,.7,.5,.35,.2],d,.002)
    g=np.zeros(N(d));idx=R.integers(0,int(.12*SR),60);g[idx]=R.uniform(-1,1,60)*np.exp(-idx/(.05*SR))
    y=acc(y,.5*filt(g,'bandpass',(1500,7000))+.6*filt(noise(d)*np.exp(-T(d)/.03),'lowpass',600))
    return y*v

# ---------- instrumentos ----------
def adsr(d,a,dec,s,rel):
    t=T(d);e=np.ones_like(t)*s
    e[t<a]=t[t<a]/a
    m=(t>=a)&(t<a+dec);e[m]=1-(1-s)*(t[m]-a)/dec
    r0=d-rel;m=t>r0;e[m]*=np.clip((d-t[m])/rel,0,1)
    return e
def brass(f,d,v=1,bright=1.0,voices=3,mute=False):
    out=np.zeros(N(d))
    for k in range(voices):
        det=1+R.uniform(-.0035,.0035)*(k>0);off=R.uniform(0,.012)*(k>0)
        t=T(d);a=.045
        scoop=1-.012*np.exp(-t/.05)                       # entra un poco bajo, como un labio
        vib=1+.0045*np.sin(2*np.pi*5.4*t+R.uniform(0,6))*np.clip((t-.18)/.25,0,1)
        fi=f*det*scoop*vib;ph=2*np.pi*np.cumsum(fi)/SR
        e=adsr(d,a,.12,.78,min(.4,d*.32))
        br=(2.5+7*e*bright)                                # el timbre se abre con la intensidad
        y=np.zeros_like(t)
        for n in range(1,26):
            if f*n>SR*.42:break
            y=acc(y,np.exp(-n/br)/n**.35/(1+(n*f/2600)**2)*np.sin(n*ph+R.uniform(0,.3)))
        y*=e
        if mute:y=filt(y,'bandpass',(f*1.2,f*5))
        o=np.zeros(N(d));i=int(off*SR);o[i:]=y[:len(o)-i];out+=o
    out+=.012*filt(noise(d),'bandpass',(f*1.5,f*4))*adsr(d,.03,.1,.5,.1)
    return out*v/voices
def timpani(f,v=1,d=2.2,soft=1):
    y=modes(f,[1,1.504,1.742,2.0,2.245,2.494],[1.1,.8,.55,.5,.4,.3],[1,.55,.35,.3,.18,.12],d,.0025*soft)
    t=T(d);y=acc(y,.5*filt(noise(d)*np.exp(-t/.03),'lowpass',350))
    return y*v
def taiko(v=1,d=1.6,f=62):
    t=T(d);fi=f*(1+.35*np.exp(-t/.04));ph=2*np.pi*np.cumsum(fi)/SR
    y=np.sin(ph)*np.exp(-t/.45)+.5*np.sin(1.59*ph)*np.exp(-t/.25)+.3*np.sin(2.14*ph)*np.exp(-t/.18)
    y=acc(y,.7*filt(noise(d)*np.exp(-t/.025),'lowpass',900))
    return y*v
def snare(v=1,d=.25):
    t=T(d);y=.6*modes(190,[1,1.6,2.1],[.06,.04,.03],[1,.5,.3],d,.0008)
    y=acc(y,filt(noise(d)*np.exp(-t/.07),'bandpass',(1800,9000))*.9)
    return y*v
def cymbal(v=1,d=2.6,swell=False):
    t=T(d);x=filt(noise(d),'bandpass',(3000,14000))
    x+=.5*filt(noise(d),'bandpass',(600,3000))*np.exp(-t/.4)
    if swell: e=np.clip(t/d,0,1)**2.2*np.clip((d-t)/.03,0,1)
    else: e=np.exp(-t/.9)*(1-np.exp(-t/.002))*np.sin(np.clip((d-t)/(d*.4),0,1)*np.pi/2)**2
    return x*e*v
def bell(f,v=1,d=2.0,kind='glock'):
    if kind=='glock': r,dc,a=[1,2.756,5.404,8.933],[1.4,.5,.2,.1],[1,.35,.18,.08]
    elif kind=='hand': r,dc,a=[1,2.0,2.4,3.0,4.0,5.3],[1.6,1.1,.8,.6,.4,.25],[1,.5,.35,.3,.18,.1]
    else: r,dc,a=[.5,1,1.19,1.5,2,2.5,3],[2.2,1.6,1.1,.9,.8,.5,.4],[.4,1,.55,.35,.6,.25,.2]
    return v*mix(modes(f,r,dc,a,d,.00015,.001),.15*click(.002,(3000,12000)))
def marimba(f,v=1,d=1.0):
    y=modes(f,[1,3.93,9.2],[.45,.12,.04],[1,.28,.08],d,.0006,.001)
    y=acc(y,.25*modes(f,[1],[.6],[1],d,.0006,0))  # resonador tubular
    return y*v
def pluck(f,v=1,d=1.2,bright=.6):
    n=int(SR/f);buf_=R.uniform(-1,1,n);buf_=filt(buf_,'lowpass',f*8*bright+400)
    out=np.zeros(N(d));b=buf_.copy();i=0
    for k in range(len(out)):
        out[k]=b[i];nx=(i+1)%n;b[i]=.4985*(b[i]+b[nx]);i=nx
    return out*v
def whoosh(d,f0,f1,v=1,q=1.2):
    x=pink(d);t=T(d);out=np.zeros_like(x);steps=24;L=len(x)//steps+1
    for s in range(steps):
        a=s*L;b=min(len(x),a+L+512)
        fc=f0*(f1/f0)**(s/steps);seg=filt(x[a:b],'bandpass',(fc/q,min(fc*q,20000)))
        w=np.hanning(len(seg));out[a:b]+=seg*w
    e=np.sin(np.pi*np.clip(t/d,0,1))**1.5
    return out*e*v
def bubble(r_mm,v=1):
    f=3.26/(r_mm/1000)/ (1) ;d=min(.08,.012+r_mm*.006)
    t=T(d);fi=f*(1+t*R.uniform(4,10));ph=2*np.pi*np.cumsum(fi)/SR
    return v*np.sin(ph)*np.exp(-t/(d/3))*(1-np.exp(-t/.0008))
def growl(d,v=1):
    t=T(d);f=np.interp(t,[0,d*.3,d*.6,d],[78,104,96,62])*(1+.03*filt(noise(d),'lowpass',8))
    ph=2*np.pi*np.cumsum(f)/SR;src=((ph/(2*np.pi))%1)*2-1          # sierra (pulso glotal)
    sub=np.sin(ph/2)*.5;rough=1+.7*np.sin(2*np.pi*np.interp(t,[0,d],[29,21])*t)
    x=(src+sub)*rough
    y=sum(g*filt(x,'bandpass',(fc*.8,fc*1.25)) for fc,g in [(520,1),(1150,.6),(2400,.25)])
    y=acc(y,.35*filt(noise(d),'bandpass',(700,3000))*np.interp(t,[0,d*.4,d],[0,1,.2]))
    e=np.interp(t,[0,d*.25,d*.6,d],[0,1,.85,0])**1.2
    return y*e*v

# ---------- sala ----------
def ir(t60=.8,size=.5,d=None,bright=1.0):
    d=d or t60*1.2;n=N(d);t=T(d);out=np.zeros((n,2))
    bands=[(60,250,1.15),(250,1000,1),(1000,4000,.75),(4000,16000,.45*bright)]
    for ch in range(2):
        y=np.zeros(n)
        for lo,hi,k in bands:
            y=acc(y,filt(R.standard_normal(n),'bandpass',(lo,hi))*np.exp(-6.91*t/(t60*k)))
        er=np.zeros(n)
        for _ in range(14):
            i=int(R.uniform(.004,.045)*size*2*SR);er[i]+=R.uniform(-.8,.8)*(1-i/(0.1*SR))
        y=y*(1-np.exp(-t/.006))*.5+er*.7
        out[:,ch]=y
    return out/np.max(np.abs(out))
IR_ROOM=ir(.55,.35);IR_HALL=ir(1.9,.9,d=2.6);IR_TAV=ir(.9,.5)
def verb(x,irr,wet=.2):
    if x.ndim==1:x=np.stack([x,x],1)
    w=np.stack([ss.fftconvolve(x[:,c],irr[:,c])[:len(x)] for c in range(2)],1)
    w*= (np.sqrt(np.mean(x**2))+1e-9)/(np.sqrt(np.mean(w**2))+1e-9)
    return x*(1-wet*.5)+w*wet
def pad(x,d):
    n=N(d)
    if len(x)>=n:return x[:n]
    z=np.zeros((n,)+x.shape[1:]);z[:len(x)]=x;return z

# ---------- masterización ----------
def kweight(x):
    m=x.mean(1) if x.ndim==2 else x
    m=filt(m,'highpass',90,2);hi=filt(m,'highpass',1500,1)
    return m+.4*hi
def loud(x):
    m=kweight(x);w=int(.1*SR);
    if len(m)<w:return 10*np.log10(np.mean(m**2)+1e-12)
    p=np.convolve(m**2,np.ones(w)/w,'valid');p=np.sort(p)[::-1][:max(1,len(p)//3)]
    return 10*np.log10(np.mean(p)+1e-12)
def limiter(x,lim,look=.004,rel=.06):
    a=np.abs(x) if x.ndim==1 else np.abs(x).max(1)
    if a.max()<=lim:return x
    g=np.minimum(1,lim/(a+1e-12));w=max(1,int(look*SR))
    g=-ss.order_filter(-g,np.ones(2*w+1),2*w) if False else np.array([g[max(0,i-w):i+w+1].min() for i in range(len(g))]) if len(g)<20000 else _minf(g,w)
    k=np.exp(-1/(rel*SR));o=np.empty_like(g);c=1.0
    for i in range(len(g)):
        c=g[i] if g[i]<c else g[i]+(c-g[i])*k;o[i]=c
    o=np.minimum(o,g)
    y=x*o if x.ndim==1 else x*o[:,None]
    return y*min(1,lim/np.max(np.abs(y)))
def _minf(g,w):
    from scipy.ndimage import minimum_filter1d
    return minimum_filter1d(g,2*w+1)
def master(x,target,hp=35,tail=.25):
    x=filt(x,'highpass',hp,2)
    # recorta silencio final
    a=np.abs(x if x.ndim==1 else x.max(1));thr=np.max(a)*10**(-60/20)
    nz=np.nonzero(a>thr)[0];end=min(len(x),(nz[-1] if len(nz) else len(x))+int(.02*SR))
    x=fade(x[:end].copy(),40 if end>SR*.3 else 6)
    g=10**((target-loud(x))/20);x=x*g
    lim=10**(-3.0/20);x=limiter(x,lim)
    return x

def write(name,x,stereo=False,wav=False,br=None):
    if x.ndim==2 and not stereo:x=x.mean(1)
    pcm=np.clip(x,-1,1)
    tmp=f'/tmp/_{name}.wav';import wave
    ch=2 if pcm.ndim==2 else 1
    with wave.open(tmp,'wb') as w:
        w.setnchannels(ch);w.setsampwidth(2);w.setframerate(SR);w.writeframes((pcm*32767).astype('<i2').tobytes())
    if wav:
        # clics de interfaz: WAV 22 kHz para latencia cero
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp,'-ar','22050','-ac','1','-sample_fmt','s16',os.path.join(OUT,name+'.wav')],check=True)
    else:
        br=br or ('112k' if ch==2 else '80k')
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp,'-c:a','libmp3lame','-b:a',br,os.path.join(OUT,name+'.mp3')],check=True)
    os.remove(tmp)
    return len(x)/SR

# ================= efectos =================
def S_tick():
    x=mix(.6*modes(R.uniform(1500,1800),[1,2.4,4.1],[.018,.01,.006],[1,.4,.15],.06,.0001),.25*click(.0025,(2000,8000)))
    return master(verb(x,IR_ROOM,.08),-30,200)
def S_beep():
    x=wood(R.uniform(900,1000),1,.25,.0002,.7)
    return master(verb(x,IR_ROOM,.12),-24,150)
def S_dice():
    d=2.3;out=buf(d,2)
    # agitar en la mano: choques secos entre dados
    for k in range(R.integers(9,13)):
        add(out,.18*die_hit(R.uniform(.3,1),.7),R.uniform(0,.34),pan=R.uniform(-.2,.2))
    add(out,.06*whoosh(.3,900,2600),.22)
    for di in range(2):
        t0=.48+di*R.uniform(.02,.07);gap=R.uniform(.12,.16);v=1;pan=(-.35 if di==0 else .35)+R.uniform(-.1,.1)
        add(out,.55*table_thud(1,R.uniform(95,125)),t0,pan=pan)
        tt=t0
        for b in range(5):             # rebotes
            add(out,v*die_hit(1),tt,pan=pan);tt+=gap;gap*=R.uniform(.6,.68);v*=R.uniform(.62,.72)
        rr=R.uniform(13,19)            # rodar sobre aristas
        for b in range(int(R.uniform(7,11))):
            add(out,v*.9*die_hit(1,.6),tt,pan=pan);tt+=1/rr*R.uniform(.85,1.15);rr*=.93;v*=.83
        add(out,v*1.4*die_hit(1,.5),tt+.05,pan=pan)   # se asienta
        pan+=0
    if R.random()<.8: add(out,.5*die_hit(1),.48+R.uniform(.2,.35))   # los dados chocan entre sí
    roll=filt(pink(1.6),'bandpass',(150,1200))*np.interp(T(1.6),[0,.2,1.6],[0,1,0])*.05
    add(out,roll,.5)
    return master(verb(out,IR_TAV,.18),-17)
def S_road():
    d=.7;out=buf(d,2)
    add(out,whoosh(.16,600,1800,.15),0)
    add(out,wood(R.uniform(280,320),1,.4),.13,pan=-.1)
    add(out,wood(R.uniform(330,360),.7,.4),.24,pan=.1)
    add(out,.3*filt(pink(.12),'bandpass',(400,3000))*np.hanning(N(.12)),.15)   # roce al acomodar
    return master(verb(out,IR_TAV,.16),-19)
def S_settle():
    d=1.6;out=buf(d,2)
    for i,(tt,vv) in enumerate([(0,.9),(.17,1),(.33,1.1)]):   # tres martillazos sobre clavo y madera
        add(out,nail_ping(.5*vv),tt,pan=.15);add(out,wood(R.uniform(200,240),vv,.4),tt,pan=.1)
    add(out,wood(150,1.1,.5,.0008),.55,pan=0);add(out,table_thud(.6,100),.55)
    add(out,bell(1046.5,.18,1.6,'hand'),.72,pan=-.2);add(out,bell(1318.5,.13,1.4,'hand'),.86,pan=.2)
    return master(verb(out,IR_TAV,.2),-17)
def S_city():
    d=3.2;out=buf(d,2)
    add(out,stone(1.2),0);add(out,taiko(.7,1.2,55),0)
    for tt in (.28,.4):add(out,nail_ping(.45,R.uniform(2500,2900)),tt,pan=R.uniform(-.3,.3));add(out,stone(.35),.28)
    for i,(f,tt,dd) in enumerate([(392,.62,.24),(523.25,.84,.24),(659.25,1.06,1.5)]):
        for h in (1,1.5) if i==2 else (1,):
            add(out,brass(f*h if h==1 else f*1.25,dd,.5 if h==1 else .28),tt,pan=(-.25 if h==1 else .25))
    add(out,brass(261.6,1.5,.35),1.06,pan=0)
    add(out,cymbal(.06,2.2),1.06);add(out,bell(1318.5,.2,2,'glock'),1.06,pan=.3);add(out,timpani(98,.6),1.06)
    return master(verb(out,IR_HALL,.28),-15)
def S_collect():
    d=1.1;out=buf(d,2)
    for k in range(3):add(out,card_snap(.5),k*.06,pan=R.uniform(-.3,.3))
    for i,f in enumerate([784,1046.5,1318.5]):add(out,marimba(f,.55-.08*i),.14+i*.075,pan=-.2+.2*i)
    return master(verb(out,IR_ROOM,.18),-19)
def card_snap(v=1):
    d=.18;t=T(d)
    slide=filt(pink(.11),'bandpass',(1200,7000))*np.sin(np.pi*np.clip(t[:N(.11)]/.11,0,1))**2*.5
    x=np.zeros(N(d));x[:len(slide)]+=slide
    snap=filt(noise(.03),'bandpass',(900,4500))*np.exp(-T(.03)/.006)
    i=N(.1);x[i:i+len(snap)]+=snap*1.3
    m=.4*modes(180,[1,2.2],[.02,.01],[1,.4],.05,.0008)[:len(x)-i];x[i:i+len(m)]+=m
    return x*v
def S_card():
    d=.4;out=buf(d,2)
    add(out,card_snap(1),0,pan=R.uniform(-.2,.2))
    return master(verb(out,IR_ROOM,.12),-21,120)
def S_coin():
    d=1.3;out=buf(d,2)
    times=[0,.075+R.uniform(-.01,.01),.16+R.uniform(-.01,.02)]
    for k,tt in enumerate(times):
        f0=R.uniform(3300,4300);pan=R.uniform(-.4,.4)
        add(out,coin_ring(1 if k<2 else .7,f0,1.0),tt,pan=pan)
        add(out,coin_ring(.35,f0*R.uniform(.97,1.03),.6),tt+R.uniform(.025,.04),pan=pan)   # rebote
    add(out,.4*wood(500,1,.2,.0002),0)
    return master(verb(out,IR_ROOM,.16),-20)
def S_seven():
    d=2.6;out=buf(d,2)
    add(out,taiko(1.1,1.8,58),0);add(out,taiko(.8,1.5,52),.18)
    add(out,growl(1.2,.9),.12)
    for f in (110,130.8,155.6):add(out,brass(f,1.0,.32,.8),.1,pan=R.uniform(-.3,.3))   # acorde menor grave
    add(out,cymbal(.07,1.8),0)
    return master(verb(out,IR_HALL,.24),-15)
def S_thud():
    d=.8;out=buf(d,2)
    add(out,table_thud(1,R.uniform(80,100)),0);add(out,wood(160,.6,.4,.001),0);add(out,taiko(.35,.6,70),0)
    return master(verb(out,IR_TAV,.15),-18)
def S_steal():
    d=.9;out=buf(d,2)
    add(out,whoosh(.32,500,4200,1,1.5),0,pan=-.4)
    add(out,.5*filt(pink(.2),'bandpass',(800,5000))*np.hanning(N(.2)),.05,pan=-.2)   # roce de tela
    add(out,coin_ring(.35,None,.5),.3,pan=.4);add(out,card_snap(.6),.3,pan=.3)
    return master(verb(out,IR_ROOM,.16),-19)
def S_magic():
    d=2.4;out=buf(d,2)
    add(out,cymbal(.18,.36,True),0)
    notes=[1046.5,1318.5,1568,2093,2637,3136]
    for i,f in enumerate(notes):add(out,bell(f,.5-.04*i,1.6,'glock'),.35+i*.07,pan=-.5+i*.2)
    sp=filt(noise(1.2),'bandpass',(6000,14000))*np.exp(-T(1.2)/.5)
    g=(R.random(N(1.2))<.004)*1.0;add(out,.4*np.convolve(sp*g,np.ones(30)/30,'same'),.4)
    return master(verb(out,IR_HALL,.35),-18)
def S_turn():
    d=1.8;out=buf(d,2)
    add(out,bell(659.25,.8,1.6,'hand'),0,pan=-.15);add(out,bell(987.8,.7,1.5,'hand'),.15,pan=.15)
    add(out,marimba(329.6,.35),0)
    return master(verb(out,IR_HALL,.25),-20)
def S_award():
    d=2.8;out=buf(d,2)
    add(out,snare(.4),0);add(out,snare(.5),.07)
    for f,tt,dd in [(523.25,.0,.16),(659.25,.15,.16),(783.99,.3,1.4)]:add(out,brass(f,dd,.55),tt,pan=-.15);add(out,brass(f/2,dd,.25),tt,pan=.15)
    add(out,brass(659.25,1.4,.3),.3,pan=.25)
    add(out,cymbal(.14,2.2),.3);add(out,timpani(130.8,.7),.3);add(out,bell(1568,.22,2,'glock'),.3,pan=.3)
    return master(verb(out,IR_HALL,.28),-15)
def S_win():
    d=5.2;out=buf(d,2)
    for k in range(22):add(out,timpani(98,.15+.03*k,.6),k*.04)            # redoble
    add(out,cymbal(.22,.92,True),.0)
    seq=[(.9,[261.6,329.6,392],.3),(1.22,[349.2,440,523.25],.3),(1.54,[392,493.9,587.3],.3),(1.86,[523.25,659.25,784,1046.5],2.6)]
    for tt,ch,dd in seq:
        for j,f in enumerate(ch):add(out,brass(f,dd,.42,1.1),tt,pan=-.4+.8*j/max(1,len(ch)-1))
        add(out,timpani(ch[0]/2 if ch[0]>200 else ch[0],.8),tt)
    add(out,cymbal(.16,3.2),1.86)
    for i,f in enumerate([1046.5,1318.5,1568,2093,2637]):add(out,bell(f,.25,2,'glock'),2.0+i*.09,pan=-.4+.2*i)
    add(out,bell(523.25,.3,3,'church'),1.86)
    return master(verb(out,IR_HALL,.3),-14)
def S_lose():
    d=3.4;out=buf(d,2)
    add(out,timpani(73.4,.8,2.4),0)
    for i,(f,tt,dd) in enumerate([(392,.1,.38),(370,.5,.38),(349.2,.9,.38),(329.6,1.3,1.6)]):
        add(out,brass(f/2,dd,.6,.6,3,mute=True),tt);add(out,brass(f/2*1.5,dd,.2,.5,2,mute=True),tt,pan=.3)
    return master(verb(out,IR_HALL,.26),-18)
def S_event():
    d=2.4;out=buf(d,2)
    for k in range(14):add(out,snare(.25+.04*k),k*.035,pan=R.uniform(-.1,.1))
    add(out,taiko(.6,1.2,65),.5)
    add(out,brass(293.7,.28,.55),.5,pan=-.15);add(out,brass(440,1.3,.55),.8,pan=.15);add(out,brass(220,1.3,.3),.8)
    add(out,cymbal(.14,2),.8)
    return master(verb(out,IR_HALL,.26),-15)
def S_splash():
    d=1.4;out=buf(d,2)
    slap=filt(noise(.12),'bandpass',(300,5000))*np.exp(-T(.12)/.03);add(out,slap,0)
    add(out,.6*filt(noise(.15)*np.exp(-T(.15)/.05),'lowpass',400),0)
    add(out,.5*filt(pink(.8),'bandpass',(800,6000))*np.exp(-T(.8)/.18),.02)
    for k in range(70):
        tt=R.exponential(.18);r=R.uniform(.8,5)
        add(out,bubble(r,.25*np.exp(-tt/.4)),.04+tt,pan=R.uniform(-.6,.6))
    for k in range(10):add(out,bubble(R.uniform(1.5,3),.15),R.uniform(.35,1.1),pan=R.uniform(-.7,.7))   # gotas
    return master(verb(out,IR_ROOM,.16),-18)
def S_deny():
    d=.7;out=buf(d,2)
    add(out,wood(330,.9,.3,.0006,.7),0);add(out,wood(262,1,.35,.0007,.7),.14)
    add(out,marimba(196,.35,.5),.14)
    return master(verb(out,IR_ROOM,.12),-21)

SPEC={ # nombre: (función, variantes, estéreo, wav)
 'tick':(S_tick,3,False,True),'beep':(S_beep,2,False,True),'dice':(S_dice,4,True,False),'road':(S_road,2,True,False),
 'settle':(S_settle,1,True,False),'city':(S_city,1,True,False),'collect':(S_collect,2,True,False),'card':(S_card,3,False,False),
 'coin':(S_coin,3,True,False),'seven':(S_seven,1,True,False),'thud':(S_thud,2,True,False),'steal':(S_steal,1,True,False),
 'magic':(S_magic,1,True,False),'turn':(S_turn,1,True,False),'award':(S_award,1,True,False),'win':(S_win,1,True,False),
 'lose':(S_lose,1,True,False),'event':(S_event,1,True,False),'splash':(S_splash,1,True,False),'deny':(S_deny,1,False,False)}
if __name__=='__main__':
    only=sys.argv[1:];man={}
    for k,(fn,nv,st,wv) in SPEC.items():
        if only and k not in only:continue
        for i in range(nv):
            nm=k if i==0 else f'{k}-{i+1}'
            x=fn();dur=write(nm,x,st,wv);print(f'{nm:10s} {dur:5.2f}s peak {np.max(np.abs(x)):.2f}')
        man[k]={'n':nv,'ext':'wav' if wv else 'mp3'}
    if not only: json.dump(man,open(os.path.join(OUT,'manifest.json'),'w'))
