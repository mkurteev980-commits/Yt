# parts/NN.wav -> voice.wav + timing.json (line/scene starts) + words.json (one-word captions) + qa.txt (whisper check per line)
# usage: python assemble.py [tempo]
import json, subprocess, sys, re, difflib, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
R = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
GS = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0   # gap scale
L = json.load(open("lines.json")); SR = 48000; LEAD = 0.25
wm = WhisperModel("base.en", device="cpu", compute_type="int8")
out, t, lines, words, qa = [np.zeros(int(LEAD * SR))], LEAD, [], [], []
norm = lambda s: re.sub(r"[^a-z0-9' -]", "", s.lower().replace("-", " ")).split()
for i, (sc, txt, gap) in enumerate(L):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"parts/{i:02d}.wav", "-af",
        f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
        f"silenceremove=stop_periods=-1:stop_duration=0.12:stop_threshold=-42dB,atempo={R}", "-ar", str(SR), "-ac", "1", "/tmp/p.wav"], check=True)
    a, _ = sf.read("/tmp/p.wav"); a = a / (np.max(np.abs(a)) + 1e-9) * 0.9
    segs, _ = wm.transcribe("/tmp/p.wav", word_timestamps=True, language="en", beam_size=5)
    ww = [w for s in segs for w in s.words]
    heard = " ".join(w.word.strip() for w in ww)
    ratio = difflib.SequenceMatcher(None, norm(txt), norm(heard)).ratio()
    qa.append(f"{i:02d} {ratio:.2f} | {txt}\n      heard: {heard}")
    script = txt.split()
    if len(ww) == len(script): toks = [(script[k], ww[k].start, ww[k].end) for k in range(len(ww))]
    else:                                           # numbers etc. heard differently: spread the script words over the spoken span
        a0, a1 = (ww[0].start, ww[-1].end) if ww else (0, len(a) / SR); wl = [len(x) + 2 for x in script]; c = np.cumsum([0] + wl) / sum(wl)
        toks = [(script[k], a0 + (a1 - a0) * c[k], a0 + (a1 - a0) * c[k + 1]) for k in range(len(script))]
    for w, s0, e0 in toks: words.append({"w": w, "s": round(t + s0, 3), "e": round(t + e0, 3)})
    lines.append({"s": round(t, 3), "e": round(t + len(a) / SR, 3), "scene": sc, "ok": round(ratio, 2)})
    out.append(a); t += len(a) / SR
    g2 = max(0.08, gap * GS); out.append(np.zeros(int(g2 * SR))); t += g2
v = np.concatenate(out + [np.zeros(int(0.6 * SR))]); sf.write("voice.wav", v.astype(np.float32), SR)
dur = len(v) / SR; scenes = []
for ln in lines:
    if len(scenes) <= ln["scene"]: scenes.append(0.0 if not scenes else round(ln["s"] - 0.15, 3))
json.dump({"scenes": scenes, "lines": lines, "dur": round(dur, 3)}, open("timing.json", "w"), indent=1)
json.dump(words, open("words.json", "w"), indent=0)
open("qa.txt", "w").write("\n".join(qa) + "\n")
nw = sum(len(x[1].split()) for x in L); print(round(dur, 2), "s", round(nw / dur * 60), "wpm"); print("\n".join(q for q in qa if float(q.split()[1]) < 0.85) or "all lines match")
