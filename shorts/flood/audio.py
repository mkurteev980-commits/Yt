# Music bed + SFX for "The Water Rises", synthesized with numpy, mixed under the cloned voice. Event times come from voice/timing.json.
import json, numpy as np, soundfile as sf
SR = 48000; T = json.load(open("voice/timing.json")); DUR = T["dur"]; L = T["lines"]; S = T["scenes"]
LS = lambda i: L[i]["s"]; LE = lambda i: L[i]["e"]
N = int(SR * DUR); rng = np.random.default_rng(3)
def env(n, a=0.005, d=0.3): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def tone(f, dur, d=0.3, harm=(1, .5, .25)):
    n = int(dur * SR); x = np.arange(n) / SR; return sum(h * np.sin(2 * np.pi * f * (k + 1) * x) for k, h in enumerate(harm)) * env(n, d=d)
def put(buf, sig, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf): buf[i:j] += g * sig[: j - i]
def lp(x, k): return np.convolve(x, np.ones(k) / k, "same")
music = np.zeros(N); sfx = np.zeros(N)
# --- music: soft plucked arpeggio, Am F C G, 96 bpm; darker pad in the race, lighter for grandma ---
bpm = 96; beat = 60 / bpm
prog = [[220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 261.6, 329.6], [196.0, 246.9, 293.7]]
for b in range(int(DUR / beat) + 1):
    tb = b * beat; c = prog[(b // 4) % 4]
    put(music, tone(c[0] / 2, 0.9, 0.5, (1, .3)), tb, 0.30)
    for k, f in enumerate(c + [c[1] * 2]): put(music, tone(f * 2, 0.4, 0.16, (1, .35, .1)), tb + k * beat / 4, 0.10)
    if S[3] <= tb < S[4]:                                                   # the race: kick + hat drive
        kn = int(.15 * SR); kick = np.sin(2 * np.pi * (55 + 90 * np.exp(-np.arange(kn) / SR / .03)) * np.arange(kn) / SR) * env(kn, .001, .07); put(music, kick, tb, 0.55)
        put(music, rng.normal(0, 1, int(.05 * SR)) * env(int(.05 * SR), .001, .012), tb + beat / 2, 0.08)
# hush for "nothing" and for the twist, then swell
for a, b, g in [(LS(12), LS(14), 0.25), (S[6] - 0.3, S[6] + 0.9, 0.3)]:
    i, j = int(a * SR), int(b * SR); music[i:j] *= g
# --- sfx ---
def whoosh(at, dur=1.2, g=0.5, lo=40):
    n = int(dur * SR); w = lp(rng.normal(0, 1, n), lo) * np.sin(np.linspace(0, np.pi, n)) ** 2; put(sfx, w / (np.abs(w).max() + 1e-9), at, g)
def gurgle(at, dur=1.3, g=0.5):                                             # water climbing a block: low rumble + bubbles
    n = int(dur * SR); x = np.arange(n) / SR; rum = lp(rng.normal(0, 1, n), 200) * np.sin(np.linspace(0, np.pi, n)); rum /= np.abs(rum).max() + 1e-9
    put(sfx, rum, at, g)
    for k in range(10): put(sfx, tone(300 + rng.random() * 500, 0.07, 0.02, (1,)), at + rng.random() * dur, 0.12)
    put(sfx, tone(60, 0.6, 0.25, (1, .5)), at + dur * 0.85, 0.5)
def pop(at, f=620, g=0.35): put(sfx, tone(f, 0.1, 0.035, (1, .3)), at, g)
gurgle(1.0, 1.4, 0.6)                                                       # hook: the water rises
pop(LS(8) + 0.2 + 0.9, 520, 0.5); put(sfx, tone(80, 0.3, 0.1, (1, .5)), LS(8) + 0.2 + 0.95, 0.5)  # Bo's block lands
gurgle(LE(8) - 0.6, 1.0, 0.65)
d3 = S[4] - S[3]
for n in range(9):
    t0 = S[3] + d3 * n / 9
    for k in range(5): pop(t0 + d3 / 9 * 0.45 * k / 5, 560 + 60 * k, 0.18)
    gurgle(t0 + d3 / 9 * 0.75, 0.6, 0.35)
whoosh(LS(12) - 0.3, 1.6, 0.6, 20)                                         # through the clouds
for k in range(4): whoosh(LS(13) + k * 0.9, 1.4, 0.3, 12)                   # wind
put(sfx, tone(110, 1.4, 0.7, (1, .6, .3, .15)), S[6] - 0.1, 0.5); put(sfx, tone(164.8, 1.4, 0.7, (1, .5, .2)), S[6] + 0.25, 0.4)  # twist sting
for t0 in [LS(18) + 0.6, LS(18) + 2.8]: gurgle(t0, 1.0, 0.45); put(sfx, tone(70, 0.5, 0.2, (1, .6)), t0 + 0.2, 0.4)   # water + ground rise
for c in S[1:]: whoosh(c - 0.15, 0.3, 0.18, 30)
put(sfx, tone(1318.5, 1.2, 0.5, (1, .2)), LS(23) + 0.2, 0.15); put(sfx, tone(1760, 1.2, 0.5, (1, .2)), LS(23) + 0.32, 0.12)  # "the view is nice"
# --- mix ---
voice, sr = sf.read("voice/voice.wav"); assert sr == SR
vo = np.zeros(N); vo[: min(N, len(voice))] = voice[:N]
e = np.convolve(np.abs(vo), np.ones(2400) / 2400, "same"); duck = 1 - 0.6 * np.clip(e / (e.max() * 0.25), 0, 1)
import sys, subprocess
if len(sys.argv) > 1:                                    # use a supplied music track instead of the synth bed
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(SR), "/tmp/m.wav"], check=True)
    m, _ = sf.read("/tmp/m.wav"); m = np.tile(m, int(np.ceil(N / len(m))))[:N]; music = m / (np.abs(m).max() + 1e-9) * 0.9
mix = vo * 1.0 + music * 0.45 * duck + sfx * 0.55
fade = np.ones(N); fade[-int(.6 * SR):] = np.linspace(1, 0, int(.6 * SR)); mix *= fade
mix /= np.abs(mix).max() * 1.05
sf.write(sys.argv[2] if len(sys.argv) > 2 else "mix.wav", mix.astype(np.float32), SR); print("ok", round(len(mix) / SR, 2))
