# mix for the 10 s monster-town test: voice + giant footstep booms + wind + soft music bed + drone hit at the reveal
import numpy as np, soundfile as sf
SR=48000; DUR=10.4; N=int(SR*DUR); rng=np.random.default_rng(3)
v,sr=sf.read("voice/voice.wav"); assert sr==SR
out=np.zeros(N); t=np.arange(N)/SR
def put(x,at,g=1.0):
    i=int(at*SR); j=min(N,i+len(x))
    if j>i: out[i:j]+=g*x[:j-i]
def lp(x,a):
    y=np.zeros_like(x); s=0.0
    for k in range(len(x)): s+=a*(x[k]-s); y[k]=s
    return y
# footstep boom: low sine drop + filtered noise thud
def boom(g=1.0):
    n=int(0.9*SR); tt=np.arange(n)/SR; f=55*np.exp(-tt*3)+28
    s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*5)
    nz=lp(rng.standard_normal(n),0.02)*np.exp(-tt*9)*3
    return g*(s+nz)
STEP=0.62
for k in range(int(7.8/STEP)+1):
    at=k*STEP; g=0.55 if at<7.1 else 0.35
    put(boom(),at,g)
put(boom(),7.8,0.8)
# wind: band-ish noise, swells
w=lp(rng.standard_normal(N),0.03)-lp(rng.standard_normal(N),0.003)
out+=w*0.25*(0.6+0.4*np.sin(t*0.9))
# soft music bed: two detuned pads, fades out before "stopped"
def pad(fr): return sum(np.sin(2*np.pi*fr*m*t+m)/m for m in (1,2,3))
chords=[(0,[146.8,174.6,220]),(2.6,[130.8,164.8,196]),(5.2,[116.5,146.8,174.6])]
bed=np.zeros(N)
for st,fs in chords:
    seg=(t>=st)&(t<st+2.6); env=np.clip(np.minimum(t-st,st+2.6-t)/0.4,0,1)
    bed+=seg*env*sum(pad(f) for f in fs)
bed*=np.clip((7.6-t)/0.6,0,1)
out+=bed*0.035
# reveal: drone hit + low rumble
n=int(1.0*SR); tt=np.arange(n)/SR
hit=(np.sin(2*np.pi*41*tt)+0.5*np.sin(2*np.pi*61.7*tt)+0.3*lp(rng.standard_normal(n),0.05))*np.minimum(1,tt/0.03)*np.exp(-tt*1.2)
put(hit,9.55,0.9)
# voice on top
put(v*1.0,0.0)
out=out/np.max(np.abs(out))*0.89
fade=np.clip((DUR-t)/0.35,0,1); out*=fade
sf.write("mix.wav",out.astype(np.float32),SR)
print("ok",np.max(np.abs(out)))
