# "The Tallest" sound: playful-ominous synth bed + a sound per action + whoosh on every cut, under the cloned voice.
import json, re, numpy as np, soundfile as sf
SR = 48000; T = json.load(open("voice/timing.json")); W = json.load(open("voice/words.json")); DUR = T["dur"]; L = T["lines"]
N = int(SR * DUR); rng = np.random.default_rng(7)
LS = lambda i: L[i]["s"]; LE = lambda i: L[i]["e"]
norm = lambda w: re.sub(r"[^a-z0-9-]", "", w.lower())
def wt(i, w, k=0):
    ws = [x for x in W if LS(i) - 0.05 <= x["s"] <= LE(i) + 0.05 and norm(x["w"]).startswith(w)]
    return ws[min(k, len(ws) - 1)]["s"] if ws else LS(i)
def env(n, a=0.004, d=0.25): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def tone(f, dur, d=0.25, harm=(1, .5, .25)): n = int(dur * SR); x = np.arange(n) / SR; return sum(h * np.sin(2 * np.pi * f * (k + 1) * x) for k, h in enumerate(harm)) * env(n, d=d)
def sweep(f0, f1, dur, d=0.2): n = int(dur * SR); f = np.geomspace(f0, f1, n); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, d)
def noise(dur, lo=1, d=0.2): n = int(dur * SR); w = rng.normal(0, 1, n); w = np.convolve(w, np.ones(lo) / lo, "same") if lo > 1 else w; return w / (np.abs(w).max() + 1e-9) * env(n, 0.003, d)
def put(buf, sig, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf): buf[i:j] += g * sig[: j - i]
music = np.zeros(N); sfx = np.zeros(N)
beat = 0.5; prog = [[220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7], [164.8, 207.7, 246.9]]   # Am F G E — sneaky-fun
for b in range(int(DUR / beat) + 1):
    tb = b * beat; c = prog[(b // 4) % 4]
    put(music, tone(c[0] / 2, 0.4, 0.15, (1, .4)), tb, 0.35)
    put(music, tone(c[b % 3] * 2, 0.2, 0.07, (1, .3, .1)), tb + beat / 2, 0.13)
    kn = int(.12 * SR); put(music, np.sin(2 * np.pi * (50 + 80 * np.exp(-np.arange(kn) / SR / .025)) * np.arange(kn) / SR) * env(kn, .001, .06), tb, 0.35 if b % 2 == 0 else 0.0)
    put(music, noise(0.04, 1, 0.01), tb + beat / 2, 0.05)
def whoosh(at, g=0.25): n = int(0.28 * SR); w = np.convolve(rng.normal(0, 1, n), np.ones(30) / 30, "same") * np.sin(np.linspace(0, np.pi, n)) ** 2; put(sfx, w / (np.abs(w).max() + 1e-9), at - 0.12, g)
def boing(at, g=0.4): put(sfx, sweep(180, 520, 0.35, 0.25), at, g)
def ding(at, f=1318.5, g=0.25): put(sfx, tone(f, 0.6, 0.3, (1, .3)), at, g)
shots = re.findall(r'^\s*\[(\d+), (null|"[^"]+"), \(t', open("shots_src.js").read(), re.M)
cuts = sorted({(wt(int(l), w.strip('"')) if w != "null" else LS(int(l))) - 0.06 for l, w in shots}); cuts = [c for c in cuts if c > 0.3]
for c in cuts: whoosh(c)
put(sfx, sweep(1600, 250, 0.7, 0.4), 0.0, 0.3); whoosh(0.5, 0.5)                                          # dive
ding(wt(0, "sunday"), 659.3, 0.2)
tg = wt(0, "giant"); put(sfx, tone(45, 1.4, 0.7, (1, .8, .5, .3)), tg, 0.9); put(sfx, noise(0.5, 40, 0.3), tg, 0.5)          # giant boom
for k in range(2): put(sfx, tone(38, 0.5, 0.2, (1, .6)), tg + 0.55 + k * 0.5, 0.5)                                         # footsteps
tt = wt(0, "tallest"); put(sfx, tone(90, 0.4, 0.15, (1, .6)) + noise(0.4, 10, 0.1) * 0.5, tt + 0.35, 0.6)                 # grab
put(sfx, sweep(400, 1400, 0.8, 0.6), tt + 0.55, 0.3); put(sfx, sweep(900, 1800, 0.5, 0.3) * 0.5, tt + 0.6, 0.25)          # yank up + yelp
for k in range(3): put(sfx, sweep(500, 380, 0.25, 0.15), LS(1) + k * 0.15, 0.2)                                           # "?" boops
put(sfx, sweep(300, 900, 0.15, 0.1), wt(2, "leo"), 0.35); ding(wt(2, "leo") + 0.08, 1568, 0.25)
put(sfx, sweep(700, 200, 0.3, 0.2), wt(2, "shortest") + 0.6, 0.3)                                                          # tiny "bwomp"
ding(wt(3, "brother"), 1568, 0.22); put(sfx, sweep(900, 500, 0.2, 0.1), wt(3, "shorter"), 0.25)
put(sfx, sweep(500, 300, 0.4, 0.3), LS(4) + 0.2, 0.2)                                                                      # sad trombone-ish
for k in range(3): ding(wt(4, "grow") + k * 0.08, [1046.5, 1318.5, 1568][k], 0.2)                                          # sparkle
for k in range(12): put(sfx, tone(700 + k * 60, 0.06, 0.02, (1,)), wt(5, "took") + k * 0.07, 0.18)                          # pills
put(sfx, sweep(120, 900, 0.5, 0.35), wt(6, "window") - 0.1, 0.45)                                                         # BOING
put(sfx, tone(110, 1.5, 0.8, (1, .5, .3)), wt(6, "saturday"), 0.3)
for k, w in enumerate(["heels", "hats", "ladders"]): put(sfx, sweep(300 + k * 150, 900 + k * 200, 0.2, 0.12), wt(7, w), 0.3)
put(sfx, tone(220, 0.6, 0.3, (1, .4)), wt(8, "knees"), 0.15)
for k in range(3): put(sfx, tone(392, 2.0, 1.2, (1, .6, .4, .3, .2)), LS(9) + k * 0.05, 0.35 if k == 0 else 0)               # bell DONG
for k in range(4): put(sfx, tone(40, 0.6, 0.25, (1, .6)) + noise(0.6, 60, 0.2) * 0.4, wt(9, "monster") + k * 0.55, 0.7)    # monster steps
put(sfx, tone(60, 1.2, 0.6, (1, .7, .5)), wt(9, "eyes"), 0.4)
for k in range(6): put(sfx, noise(0.08, 4, 0.03), LS(10) + k * 0.2, 0.25)                                                   # mom running
music *= 1.0
put(sfx, tone(65, 1.4, 0.7, (1, .6, .3)), LS(12), 0.6); put(sfx, noise(0.5, 20, 0.2), LS(12) + 0.3, 0.4)                     # claw swoop
put(sfx, sweep(300, 1500, 0.8, 0.5), wt(12, "picked"), 0.4); boing(wt(12, "french"), 0.3)
put(sfx, sweep(400, 1600, 1.2, 0.9), LS(13), 0.25); for_ = [ding(LS(13) + 0.5 + k * 0.15, [1318.5, 1568, 2093][k], 0.15) for k in range(3)]
put(sfx, tone(150, 0.25, 0.08, (1, .5)), wt(13, "basketball") + 0.3, 0.4); put(sfx, tone(150, 0.25, 0.08, (1, .5)), wt(13, "basketball") + 0.75, 0.3)
ding(wt(14, "no"), 1760, 0.2); ding(wt(14, "three"), 1318.5, 0.2)
for k in range(4): ding(LS(15) + k * 0.25, [1046.5, 1318.5, 1568, 2093][k], 0.12)
for k, w in enumerate(["tiny", "pink", "big"]): put(sfx, sweep(900 + k * 200, 1800 + k * 300, 0.18, 0.1), wt(16, w), 0.3)   # cute squeaks
put(sfx, sweep(1400, 2000, 0.3, 0.2), wt(17, "waved"), 0.15)
put(sfx, tone(98, 1.6, 0.9, (1, .6, .4)), LS(18), 0.45); put(sfx, tone(92.5, 1.6, 0.9, (1, .6, .4)), LS(18) + 0.6, 0.35)      # sting
put(sfx, sweep(600, 200, 0.5, 0.3) + noise(0.5, 6, 0.2) * 0.5, wt(19, "shortest"), 0.6)                                      # baby roar
voice, sr = sf.read("voice/voice.wav"); vo = np.zeros(N); vo[: min(N, len(voice))] = voice[:N]
e = np.convolve(np.abs(vo), np.ones(2400) / 2400, "same"); dk = 1 - 0.55 * np.clip(e / (e.max() * 0.25), 0, 1)
def duck(a, b, g):
    i, j = int(a * SR), int(b * SR); r = int(0.2 * SR); m = np.ones(N); m[i:j] = g; m[max(0, i - r):i] = np.linspace(1, g, i - max(0, i - r)); m[j:j + r] = np.linspace(g, 1, len(m[j:j + r])); return m
music *= duck(LS(10) + 1.0, LE(11) + 0.2, 0.3) * duck(LS(18), DUR, 0.35)
mix = vo + music * 0.4 * dk + sfx * 0.5; mix /= np.abs(mix).max() * 1.05
fade = np.ones(N); fade[-int(.3 * SR):] = np.linspace(1, 0, int(.3 * SR)); mix *= fade
sf.write("mix.wav", mix.astype(np.float32), SR); print("ok", round(DUR, 2), len(cuts), "cuts")
