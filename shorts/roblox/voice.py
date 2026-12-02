# Voiceover for the Roblox short: Piper TTS (ru_RU-denis-medium), one line at a time, then glued with short pauses.
# Writes voice/voice.wav (48 kHz mono) + voice/words.json (display words with estimated timings) + voice/lines.json.
# usage: python3 voice.py /path/to/ru_RU-denis-medium.onnx
import sys, json, subprocess, wave, numpy as np
from piper import PiperVoice, SynthesisConfig

# (what the voice reads, what the captions show)
LINES = [
    ("Роблокс появился потому, что школьники ломали программу для уроков физики.",
     "Roblox появился потому, что школьники ломали программу для уроков физики."),
    ("Её сделал Дэвид Базуки. Она называлась Интерэктив Физикс.",
     "Её сделал Дэвид Базуки. Она называлась Interactive Physics."),
    ("Учителя ждали опытов. А дети строили машины... и разбивали их.",
     "Учителя ждали опытов. А дети строили машины... и разбивали их."),
    ("И Дэвид подумал: а что, если это и есть игра?",
     "И Дэвид подумал: а что, если это и есть игра?"),
    ("В две тысячи четвёртом году он и Эрик Кассел начали проект ДайнаБлокс.",
     "В 2004 году он и Эрик Кассел начали проект DynaBlocks."),
    ("Название никто не мог запомнить. И его поменяли на Роблокс. Роботы и блоки.",
     "Название никто не мог запомнить. И его поменяли на Roblox. Роботы + блоки."),
    ("В две тысячи шестом игра открылась для всех.",
     "В 2006-м игра открылась для всех."),
    ("А сегодня в Роблокс каждый день заходят больше ста миллионов человек.",
     "А сегодня в Roblox каждый день заходят больше 100 миллионов человек."),
    ("И всё потому, что дети не захотели делать домашку.",
     "И всё потому, что дети не захотели делать домашку."),
]
GAP = 0.32  # seconds of silence between lines

voice = PiperVoice.load(sys.argv[1])
cfg = SynthesisConfig(length_scale=0.9, noise_scale=0.6, noise_w_scale=0.7)
sr = voice.config.sample_rate
chunks, words, lines, t = [], [], [], 0.25
chunks.append(np.zeros(int(0.25 * sr), np.int16))
for say, show in LINES:
    audio = np.concatenate([np.frombuffer(c.audio_int16_bytes, np.int16) for c in voice.synthesize(say, cfg)])
    # trim leading/trailing silence
    a = np.abs(audio.astype(np.float32)); idx = np.where(a > 400)[0]
    audio = audio[max(0, idx[0] - 200): idx[-1] + 600]
    dur = len(audio) / sr
    # word timings: proportional to (letters + 2) so short words still get a beat; punctuation adds a small pause weight
    toks = show.split()
    wts = [len([ch for ch in w if ch.isalnum()]) + 2 + (3 if w[-1] in ".?:" else 1.5 if w[-1] in ",—" else 0) for w in toks]
    tot, acc = sum(wts), 0.0
    for w, k in zip(toks, wts):
        s = t + dur * acc / tot; acc += k; e = t + dur * acc / tot
        words.append({"w": w, "s": round(s, 3), "e": round(e, 3)})
    lines.append({"text": show, "s": round(t, 3), "e": round(t + dur, 3)})
    chunks.append(audio); chunks.append(np.zeros(int(GAP * sr), np.int16)); t += dur + GAP
chunks.append(np.zeros(int(0.6 * sr), np.int16))
raw = np.concatenate(chunks)
with wave.open("voice/voice_22k.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes(raw.tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "voice/voice_22k.wav", "-ar", "48000", "voice/voice.wav"], check=True)
json.dump(words, open("voice/words.json", "w"), ensure_ascii=False, indent=1)
json.dump(lines, open("voice/lines.json", "w"), ensure_ascii=False, indent=1)
print("total", round(len(raw) / sr, 2), "s")
for l in lines: print(l["s"], l["e"], l["text"])
