# Voiceover for the zoo short (full script): Piper TTS (en_US-ryan-high), one line at a time, then glued with short pauses.
# Writes voice/voice.wav (48 kHz mono) + voice/words.json (display words with estimated timings) + voice/lines.json.
# usage: python3 voice.py /path/to/ru_RU-denis-medium.onnx
import sys, json, subprocess, wave, numpy as np
from piper import PiperVoice, SynthesisConfig

# (what the voice reads, what the captions show)
LINES = [  # (what the voice reads, what the captions show, extra pause after)
    ("In this city, whatever you text happens. For reel.", "In this city, whatever you text happens. For real.", 0),
    ("My dad texted our family group: Meeting at nine. Don't be late.", "My dad texted our family group: Meeting at nine. Don't be late.", 0),
    ("Autocorrect changed nine, to ZOO.", "Autocorrect changed nine to ZOO.", 0.5),
    ("At nine A M, elephants walked into the office.", "At 9 a.m., elephants walked into the office.", 0.1),
    ("Rhinos took the conference room.", "Rhinos took the conference room.", 0.1),
    ("The bauss texted: Everyone, calm down.", "The boss texted: Everyone calm down.", 0.1),
    ("Everyone fell asleep standing up.", "Everyone fell asleep standing up.", 0.5),
    ("Then my little sister sent forty monkey emojis, and monkeys poured into the street.", "Then my little sister sent 40 monkey emojis, and monkeys poured into the street.", 0.1),
    ("Monkeys in cars.", "Monkeys in cars.", 0.05), ("Monkeys at the bank.", "Monkeys at the bank.", 0.05), ("Monkeys drinking coffee.", "Monkeys drinking coffee.", 0.1),
    ("A monkey stole my dad's tie, and wore it better than he did.", "A monkey stole my dad's tie and wore it better than he did.", 0.5),
    ("The mayor texted: Stay in your homes.", "The mayor texted: Stay in your homes.", 0.1),
    ("My mom's house floated to the roof.", "My mom's house floated to the roof.", 0.5),
    ("I had one text left to fix it.", "I had one text left to fix it.", 0.15),
    ("I typed slowly, with shaking hands: Meeting at home, on-line.", "I typed slowly, with shaking hands: Meeting at home, online.", 0.5),
    ("The zoo vanished.", "The zoo vanished.", 0.1), ("The monkeys waved goodbye.", "The monkeys waved goodbye.", 0.15),
    ("Dad sat down and said: Finally, a normal meeting.", "Dad sat down and said, Finally, a normal meeting.", 0.6),
    ("Then my phone buzzed.", "Then my phone buzzed.", 0.25), ("Mom had texted: Dinner is ready.", "Mom had texted: Dinner is ready.", 0),
]
GAP = 0.28  # seconds of silence between lines

voice = PiperVoice.load(sys.argv[1])
cfg = SynthesisConfig(length_scale=0.92, noise_scale=0.6, noise_w_scale=0.7)
sr = voice.config.sample_rate
chunks, words, lines, t = [], [], [], 0.25
chunks.append(np.zeros(int(0.25 * sr), np.int16))
for say, show, extra in LINES:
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
    chunks.append(audio); chunks.append(np.zeros(int((GAP + extra) * sr), np.int16)); t += dur + GAP + extra
chunks.append(np.zeros(int(1.2 * sr), np.int16))
raw = np.concatenate(chunks)
with wave.open("voice/voice_22k.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes(raw.tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "voice/voice_22k.wav", "-ar", "48000", "voice/voice.wav"], check=True)
json.dump(words, open("voice/words.json", "w"), ensure_ascii=False, indent=1)
json.dump(lines, open("voice/lines.json", "w"), ensure_ascii=False, indent=1)
print("total", round(len(raw) / sr, 2), "s")
for l in lines: print(l["s"], l["e"], l["text"])
