import json, re, numpy as np, soundfile as sf
from scipy.signal import lfilter
SR=48000; W=json.load(open("clone/words.json")); DUR=W[-1]["e"]+2.2; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(7)
n_=lambda s: re.sub(r"[^a-z0-9']","",s.lower()); cur=[0]
def at(p,end=False):
    p=[n_(x) for x in p.split()]
    for i in range(cur[0],len(W)):
        if all(i+j<len(W) and n_(W[i+j]["w"])==w for j,w in enumerate(p)): cur[0]=i; return W[i+len(p)-1]["e"] if end else W[i]["s"]
    raise SystemExit("missing "+" ".join(p))
K={}
for k,p in [("no0","no your"),("floor0","a floor"),("mom","my mom says"),("bike","no to the bike"),("trip","no to the trip"),("shoes","no to new shoes"),("last","last year"),("now","now we live"),("night","every night"),("groan","groan"),("drop","drop"),("tue","tuesday"),("word2","word again"),("two","two floors"),("whisp","then she whispered"),("yes","yes"),("rose","the floor rose"),("a1","then another")]: K[k]=at(p)
cur[0]+=1; K["a2"]=at("then another"); K["ten"]=at("ten floors"); K["popped"]=at("popped"); K["keep"]=at("she said yes to keeping"); K["eleven"]=at("11 years")
K["yesE"]=[w for w in W if n_(w["w"])=="yes" and w["s"]>=K["yes"]-0.01][0]["e"]
out=np.zeros(N); mus=np.zeros(N)
def put(x,a,g=1,buf=None):
    b=out if buf is None else buf; i=int(a*SR); j=min(N,i+len(x)); 
    if j>i: b[i:j]+=g*x[:j-i]
lp=lambda x,a: lfilter([a],[1,a-1],x)
def thud(big=1.0):
    n=int(1.2*SR); tt=np.arange(n)/SR
    return np.sin(2*np.pi*np.cumsum(70*np.exp(-tt*4)+28)/SR)*np.exp(-tt*4)*big + lp(rng.standard_normal(n),0.35)*np.exp(-tt*10)*0.5
def creak(d=0.6,f0=48):
    n=int(d*SR); tt=np.arange(n)/SR; ph=np.cumsum(f0+8*np.sin(2*np.pi*3*tt))/SR
    return (((ph%1)*2-1)*0.5+lp(rng.standard_normal(n),0.05)*0.6)*np.minimum(1,tt/0.08)*np.minimum(1,(d-tt)/0.1)
def whoosh(d,up=True):
    n=int(d*SR); tt=np.arange(n)/SR; x=lp(rng.standard_normal(n),0.08); env=np.sin(np.pi*tt/d)
    return x*env*(0.6+0.4*(tt/d if up else 1-tt/d))
def clunk():
    n=int(0.35*SR); tt=np.arange(n)/SR; return (np.sin(2*np.pi*140*tt)*np.exp(-tt*18)+lp(rng.standard_normal(n),0.5)*np.exp(-tt*30)*0.4)
def knock():
    n=int(0.18*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*180*tt)*np.exp(-tt*40)+lp(rng.standard_normal(n),0.3)*np.exp(-tt*60)
# floor drops (top floor squashes and lands)
for e,g in [(K["floor0"]+0.35,0.9),(K["bike"]+0.5,0.7),(K["trip"]+0.5,0.7),(K["shoes"]+0.5,0.75)]: put(creak(0.4),e-0.42,0.25); put(thud(),e,g)
put(creak(1.1,42),K["groan"]-0.1,0.4); put(thud(0.6),K["drop"]+0.05,0.5)
for k in range(3): put(knock(),K["tue"]+0.55+k*0.2,0.35)
put(creak(0.5),K["two"]-0.1,0.3); put(thud(1.4),K["two"]+0.45,1.0); put(thud(0.8),K["two"]+0.62,0.6)
for e in [K["rose"]+0.35,K["a1"]+0.3,K["a2"]+0.3]: put(whoosh(0.45),e-0.05,0.25); put(clunk(),e+0.4,0.5)
d=K["popped"]+0.35-K["ten"]; put(whoosh(d),K["ten"],0.5)
for k in range(int(d/0.11)): put(clunk(),K["ten"]+0.05+k*0.11,0.22)
n=int(0.12*SR); tt=np.arange(n)/SR; put(np.sin(2*np.pi*np.cumsum(900*np.exp(-tt*20)+200)/SR)*np.exp(-tt*25),K["popped"]+0.1,0.3)
put(clunk(),K["eleven"]+0.65,0.7); put(thud(0.5),K["eleven"]+0.65,0.4)
# ambience: birds by day, crickets at night
day=(t<K["night"]-0.05)|((t>K["tue"]-0.05))
out+=lp(rng.standard_normal(N),0.02)*0.035
for k in range(int(DUR*1.5)):
    a=rng.random()*DUR; f=2600+rng.random()*1400; n=int(0.12*SR); tt=np.arange(n)/SR
    if day[min(N-1,int(a*SR))]: put(np.sin(2*np.pi*(f+800*np.sin(2*np.pi*14*tt))*tt)*np.sin(np.pi*tt/0.12),a,0.02)
for k in range(int((K["tue"]-K["night"])*6)):
    a=K["night"]+k/6; n=int(0.07*SR); tt=np.arange(n)/SR; put(np.sin(2*np.pi*4300*tt)*(np.sin(2*np.pi*60*tt)>0)*np.sin(np.pi*tt/0.07),a,0.015)
# music: music-box arpeggio by day, sparse at night, tense pulse Tuesday, warm swell after "yes"
def note(f,d=0.9,g=1.0):
    n=int(d*SR); tt=np.arange(n)/SR; return (np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*2*f*tt))*np.exp(-tt*3.5)*g
prog=[[523,659,784],[440,523,659],[349,440,523],[392,494,587]]
def arp(a,b,step=0.25,g=0.05,oct=1.0):
    k=0; x=a
    while x<b: ch=prog[int(k//8)%4]; put(note(ch[k%3]*oct),x,g,mus); x+=step; k+=1
arp(0.2,K["floor0"]+0.2); arp(K["mom"],K["night"]-0.1)
arp(K["night"],K["tue"]-0.1,step=0.5,g=0.035,oct=0.5)
for k in range(int((K["whisp"]-K["tue"])/0.5)): put(note(110,0.45,1.0),K["tue"]+k*0.5,0.06,mus)
# silence from the whisper to just after "yes", then a big warm swell
mus*=np.where((t>K["whisp"]-0.2)&(t<K["yesE"]+0.4),0,1)
arp(K["rose"],DUR-0.3,step=0.18,g=0.06)
pad=np.zeros(N)
for f in (261.6,329.6,392,523.2): pad+=np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*2*f*t)
pad*=np.clip((t-K["ten"])/1.5,0,1)*np.clip((DUR-t)/1.0,0,1)*0.012
mus+=pad
import sys
if len(sys.argv)>1:
    m,_=sf.read(sys.argv[1]); m=np.pad(m,(0,max(0,N-len(m))))[:N]; m=m/np.sqrt((m**2).mean())*0.05
    m*=np.clip(t/0.5,0,1)*np.where((t>K["whisp"]-0.2)&(t<K["yesE"]+0.4),0.0,1.0)*np.clip((DUR-t)/1.0,0,1)
    mus=m
v,_=sf.read("clone/voice_full.wav"); vv=np.zeros(N); vv[:min(N,len(v))]=v[:N]
env=np.convolve(np.abs(vv),np.ones(SR//6)/(SR//6),'same'); duck=1-0.45*np.clip(env/0.05,0,1)
mix=out*0.9+mus*duck+vv*1.0
mix=mix/np.max(np.abs(mix))*0.9; mix*=np.clip((DUR-t)/0.6,0,1)
sf.write(sys.argv[2] if len(sys.argv)>2 else "mix_full.wav",mix.astype(np.float32),SR); print("ok",round(DUR,2),{k:round(v,2) for k,v in K.items()})
