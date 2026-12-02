import json, subprocess, numpy as np, soundfile as sf, sys
R=float(sys.argv[1]); L=json.load(open("lines.json")); SR=48000; out=[np.zeros(int(0.25*SR))]
for i,(txt,gap) in enumerate(L):
    if not txt: continue
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"parts2/{i:02d}.wav","-af",f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=stop_periods=-1:stop_duration=0.08:stop_threshold=-40dB,atempo={R}","-ar",str(SR),"-ac","1","/tmp/p.wav"],check=True)
    a,_=sf.read("/tmp/p.wav"); out.append(a); out.append(np.zeros(int(max(0.06,gap*0.5)*SR)))
v=np.concatenate(out); v=v/np.max(np.abs(v))*0.95; sf.write("voice_full.wav",v.astype(np.float32),SR)
words=sum(len(t.split()) for t,_ in L); print(round(len(v)/SR,2),"s", round(words/(len(v)/SR)*60),"wpm")
