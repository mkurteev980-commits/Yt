# Re-time voice/words.json from a Whisper pass (word timestamps), keeping our display spelling.
import json, subprocess, soundfile as sf
from faster_whisper import WhisperModel
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "voice/voice.wav", "-ar", "16000", "/tmp/v16.wav"], check=True)
a, _ = sf.read("/tmp/v16.wav", dtype="float32")
segs, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(a, language="en", word_timestamps=True)
A = [w for s in segs for w in s.words]
print(" ".join(w.word.strip() for w in A))
lines, out = json.load(open("voice/lines.json")), []
for L in lines:
    aw = [w for w in A if w.start >= L["s"] - 0.15 and w.start < L["e"] + 0.1]
    dw = L["text"].split()
    for i, d in enumerate(dw):
        j0 = min(len(aw) - 1, round(i * len(aw) / len(dw))); j1 = min(len(aw) - 1, max(j0, round((i + 1) * len(aw) / len(dw)) - 1))
        out.append({"w": d, "s": round(aw[j0].start, 3), "e": round(aw[j1].end, 3)})
json.dump(out, open("voice/words.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "words")
