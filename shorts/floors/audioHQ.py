import numpy as np, soundfile as sf
from scipy.signal import lfilter
SR=48000; DUR=6.56; N=int(SR*DUR); t=np.arange(N)/SR; rng=np.random.default_rng(2)
v,_=sf.read("voice/hook_clone.wav"); out=np.zeros(N)
def put(x,at,g=1):
    i=int(at*SR); j=min(N,i+len(x)); out[i:j]+=g*x[:j-i]
lp=lambda x,a: lfilter([a],[1,a-1],x)
# light street ambience + soft music box chords
out+=lp(rng.standard_normal(N),0.02)*0.04
for k,(a,fs) in enumerate([(0,[523,659,784]),(1.5,[440,523,659]),(3.0,[392,494,587])]):
    for f in fs:
        n=int(1.4*SR); tt=np.arange(n)/SR; put(np.sin(2*np.pi*f*tt)*np.exp(-tt*2.5)*0.5,a+0.1*fs.index(f),0.05)
out*=np.clip((4.5-t)/0.3,0,1)+np.where(t>4.5,0,0)   # music stops before the groan
# groan/creak 3.95-4.5: low detuned saw with wobble
n=int(0.6*SR); tt=np.arange(n)/SR; f=48+6*np.sin(2*np.pi*3*tt); ph=np.cumsum(f)/SR
put(((ph%1)*2-1)*0.5*np.minimum(1,tt/0.1)+lp(rng.standard_normal(n),0.05)*0.6,4.6,0.35)
# crunch + thud when it lands (~4.72)
n=int(1.2*SR); tt=np.arange(n)/SR
thud=np.sin(2*np.pi*np.cumsum(70*np.exp(-tt*4)+30)/SR)*np.exp(-tt*4)
crunch=lp(rng.standard_normal(n),0.4)*np.exp(-tt*9)*(1+0.5*(rng.random(n)<0.01))
put(thud*1.0+crunch*0.5,5.37,0.9)
put(v,0.3,1.0)
out=out/np.max(np.abs(out))*0.89; out*=np.clip((DUR-t)/0.3,0,1)
sf.write("mixHQ.wav",out.astype(np.float32),SR); print("ok")
