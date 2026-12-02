import numpy as np, soundfile as sf
from scipy.signal import lfilter
SR=48000; DUR=11.0; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(4)
v,_=sf.read("nar/n10f.wav"); out=np.zeros(N)
def put(x,at,g=1):
    i=int(at*SR); j=min(N,i+len(x)); out[i:j]+=g*x[:j-i]
lp=lambda x,a: lfilter([a],[1,a-1],x)
def boom(f0=55,dec=5,n=0.9):
    n=int(n*SR); tt=np.arange(n)/SR; f=f0*np.exp(-tt*3)+f0*0.5
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*dec)+lp(rng.standard_normal(n),0.02)*np.exp(-tt*9)*3
for k in range(14): put(boom(),k*0.8,0.45)
for k in range(9): put(boom(36,2.5,1.6),0.3+k*1.23,0.35)
w=lp(rng.standard_normal(N),0.03)-lp(rng.standard_normal(N),0.003); out+=w*0.2*(0.6+0.4*np.sin(t*0.8))
# light pulse music
for k in range(int(DUR/0.4)):
    f=[110,110,130.8,98][(k//4)%4]; n=int(0.35*SR); tt=np.arange(n)/SR
    put(np.sin(2*np.pi*f*tt)*np.exp(-tt*6)+0.3*np.sin(2*np.pi*f*2*tt)*np.exp(-tt*8),k*0.4,0.08)
# slosh at soup, whoosh + snip at the bump
n=int(0.5*SR); tt=np.arange(n)/SR
for a in (7.2,8.0): put(lp(rng.standard_normal(n),0.08)*np.sin(np.pi*tt/0.5)*np.sin(2*np.pi*6*tt)**2,a,0.25)
n=int(0.7*SR); tt=np.arange(n)/SR; put(lp(rng.standard_normal(n),0.15)*np.sin(np.pi*tt/0.7),9.7,0.3)
for a in (9.95,10.1,10.25):
    n=int(0.06*SR); tt=np.arange(n)/SR; put(rng.standard_normal(n)*np.exp(-tt*80)+np.sin(2*np.pi*3200*tt)*np.exp(-tt*60),a,0.25)
put(v,0,1.0)
out=out/np.max(np.abs(out))*0.89; out*=np.clip((DUR-t)/0.4,0,1)
sf.write("nar/mix.wav",out.astype(np.float32),SR); print("ok")
