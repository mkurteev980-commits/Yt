# Chatterbox voice clone: each line of lines.json -> parts/NN.wav, spoken in the narrator's voice from ref.wav
import json, sys, os, time, torch, torchaudio
from chatterbox.tts import ChatterboxTTS
torch.set_num_threads(os.cpu_count())
L = json.load(open("lines.json")); only = [int(x) for x in sys.argv[1:]] or range(len(L))
m = ChatterboxTTS.from_pretrained(device="cpu")
for i in only:
    out = f"parts/{i:02d}.wav"
    if os.path.exists(out) and not sys.argv[1:]: continue
    torch.manual_seed(int(os.environ.get("SEED", 1000)) + i); t = time.time()
    wav = m.generate(L[i][1], audio_prompt_path="ref.wav", exaggeration=0.5, cfg_weight=0.5, temperature=0.8)
    torchaudio.save(out, wav, m.sr); print(i, round(wav.shape[1] / m.sr, 2), "s in", round(time.time() - t), "s", flush=True)
