# mix for the full short: voice + footstep booms (Blink every 1.0 s, mom slower/heavier) + wind + music bed + bell + crowd + squeaks
import numpy as np, soundfile as sf
SR=48000; DUR=34.2; N=int(SR*DUR); rng=np.random.default_rng(5)
v,sr=sf.read("full/voice.wav"); assert sr==SR
out=np.zeros(N); t=np.arange(N)/SR
def put(x,at,g=1.0):
    i=int(at*SR); j=min(N,i+len(x))
    if j>i: out[i:j]+=g*x[:j-i]
def lp(x,a):
    from scipy.signal import lfilter
    return lfilter([a],[1,a-1],x)
def boom(f0=55,dec=5,n=0.9):
    n=int(n*SR); tt=np.arange(n)/SR; f=f0*np.exp(-tt*3)+f0*0.5
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*dec)+lp(rng.standard_normal(n),0.02)*np.exp(-tt*9)*3
T_STOP=15.34
for k in range(0,16):
    if k*1.0<T_STOP: put(boom(),k*1.0,0.5)
put(boom(),T_STOP,0.8)
for k in range(3): put(boom(),16.1+k*0.5,0.25)
for k in range(7): put(boom(38,3,1.4),17.5+k*1.29,0.8+0.05*k)   # mom's steps
# wind
w=lp(rng.standard_normal(N),0.03)-lp(rng.standard_normal(N),0.003); out+=w*0.22*(0.6+0.4*np.sin(t*0.7))
# music: day pad (0-13), dusk minor pad (13-17.8), tension drone (17.8-27), warm resolve (27.2-end)
def pad(fs,a,b,g):
    seg=(t>=a)&(t<b); env=np.clip(np.minimum(t-a,b-t)/0.6,0,1)
    return seg*env*g*sum(sum(np.sin(2*np.pi*f*m*t+m)/m**1.5 for m in (1,2,3)) for f in fs)
bed=pad([146.8,185,220],0,4.4,1)+pad([130.8,164.8,196],4.4,8.8,1)+pad([146.8,174.6,220],8.8,13.2,1)
bed+=pad([110,130.8,164.8],13.0,17.9,1)
bed+=pad([55,58.3],17.8,27.2,1.6)*(0.6+0.4*np.sin(t*7))
bed+=pad([130.8,164.8,196,261.6],27.1,34.2,1.1)
import sys
if len(sys.argv)>1:
    m,_=sf.read(sys.argv[1]); m=np.pad(m,(0,max(0,N-len(m))))[:N]
    m=m/np.sqrt((m**2).mean())*0.06
    env=np.convolve(np.abs(np.pad(v,(0,max(0,N-len(v))))[:N]),np.ones(SR//5)/(SR//5),'same')   # duck under the voice
    duck=1-0.45*np.clip(env/0.05,0,1)
    m*=duck*np.clip(t/0.4,0,1)
    m*=np.where((t>17.8)&(t<18.6),0.25,1)      # drop out for the reveal hit
    out+=m
else: out+=bed*0.03
# bell dings
for at in (7.96,8.36,8.9):
    n=int(2.2*SR); tt=np.arange(n)/SR; put(sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*d) for f,d in ((660,1.6),(1584,3),(1980,4.5),(830,2))) ,at,0.12)
# crowd laugh (11.9) and scream (20.3): bursts of band noise with pitch-ish wobble
def crowd(n_s,hi):
    n=int(n_s*SR); tt=np.arange(n)/SR; x=np.zeros(n)
    for v_ in range(9):
        f=hi*(0.8+0.5*rng.random()); x+=np.sin(2*np.pi*f*tt+3*np.sin(2*np.pi*(5+rng.random()*4)*tt))*(0.5+0.5*np.sin(2*np.pi*(3+rng.random()*3)*tt+v_))
    return x*np.clip(np.minimum(tt/0.1,(n_s-tt)/0.4),0,1)/9
put(crowd(1.1,300),11.95,0.12); put(crowd(1.3,700),20.3,0.16)
# reveal hit
n=int(1.6*SR); tt=np.arange(n)/SR; put((np.sin(2*np.pi*41*tt)+0.5*np.sin(2*np.pi*61.7*tt))*np.minimum(1,tt/0.03)*np.exp(-tt*1.1),17.9,0.7)
# puppy squeak (Blink) and the same, deeper, back from mom
def squeak(f0,dur):
    n=int(dur*SR); tt=np.arange(n)/SR; f=f0*(1+0.35*np.sin(np.pi*tt/dur))*(1+0.03*np.sin(2*np.pi*7*tt))
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*tt/dur)**0.7
put(squeak(900,0.45),24.15,0.15); put(squeak(950,0.3),24.65,0.12)
put(squeak(180,0.9)+0.4*squeak(360,0.9),26.0,0.35)
put(v,0.0,1.0)
out=out/np.max(np.abs(out))*0.89; out*=np.clip((DUR-t)/0.5,0,1)
sf.write(sys.argv[2] if len(sys.argv)>2 else "mix_full.wav",out.astype(np.float32),SR); print("ok")
