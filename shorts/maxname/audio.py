# "Say My Name" sound: bouncy synth music + a sound for every action + a whoosh on every cut, under the cloned voice.
# usage: python audio.py [music_file] [out.wav]
import json, re, sys, subprocess, numpy as np, soundfile as sf
SR = 48000; T = json.load(open("voice/timing.json")); W = json.load(open("voice/words.json")); DUR = T["dur"]; L = T["lines"]
N = int(SR * DUR); rng = np.random.default_rng(5)
LS = lambda i: L[i]["s"]; LE = lambda i: L[i]["e"]
norm = lambda w: re.sub(r"[^a-z0-9-]", "", w.lower())
def wt(i, w, k=0):
    ws = [x for x in W if LS(i) - 0.05 <= x["s"] <= LE(i) + 0.05 and norm(x["w"]).startswith(w)]
    return ws[min(k, len(ws) - 1)]["s"] if ws else LS(i)
def env(n, a=0.004, d=0.25): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def tone(f, dur, d=0.25, harm=(1, .5, .25)):
    n = int(dur * SR); x = np.arange(n) / SR; return sum(h * np.sin(2 * np.pi * f * (k + 1) * x) for k, h in enumerate(harm)) * env(n, d=d)
def sweep(f0, f1, dur, d=0.2):
    n = int(dur * SR); f = np.geomspace(f0, f1, n); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, d)
def noise(dur, lo=1, d=0.2): n = int(dur * SR); w = rng.normal(0, 1, n); w = np.convolve(w, np.ones(lo) / lo, "same") if lo > 1 else w; return w / (np.abs(w).max() + 1e-9) * env(n, 0.003, d)
def put(buf, sig, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf): buf[i:j] += g * sig[: j - i]
music = np.zeros(N); sfx = np.zeros(N)
# ---- music: 120 bpm bouncy major (C G Am F), plucks + bass + light drums; drops out during the "silence" lines and the void reveal ----
beat = 0.5; prog = [[261.6, 329.6, 392.0], [196.0, 246.9, 293.7], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6]]
for b in range(int(DUR / beat) + 1):
    tb = b * beat; c = prog[(b // 4) % 4]
    put(music, tone(c[0] / 2, 0.45, 0.18, (1, .4)), tb, 0.35)
    for k in range(2): put(music, tone(c[(b + k) % 3] * 2, 0.22, 0.08, (1, .3, .1)), tb + k * beat / 2, 0.12)
    kn = int(.12 * SR); put(music, np.sin(2 * np.pi * (50 + 80 * np.exp(-np.arange(kn) / SR / .025)) * np.arange(kn) / SR) * env(kn, .001, .06), tb, 0.35 if b % 2 == 0 else 0.0)
    put(music, noise(0.05, 1, 0.012), tb + beat / 2, 0.05)
    if b % 4 == 2: put(music, noise(0.12, 3, 0.05), tb, 0.12)
def duck(a, b, g):
    i, j = int(a * SR), int(b * SR); r = int(0.15 * SR); m = np.ones(N); m[i:j] = g
    m[max(0, i - r):i] = np.linspace(1, g, i - max(0, i - r)); m[j:j + r] = np.linspace(g, 1, len(m[j:j + r])); return m
music *= duck(LS(14) - 0.1, LE(15) + 0.3, 0.12) * duck(LS(18), LS(20), 0.25) * duck(LS(28), DUR, 0.5)
# ---- sfx ----
def poof(at, g=0.6): put(sfx, noise(0.35, 6, 0.1), at, g); put(sfx, sweep(900, 260, 0.25, 0.1), at, g * 0.5); put(sfx, tone(1400, 0.2, 0.06, (1,)), at + 0.05, g * 0.15)
def whoosh(at, g=0.25): n = int(0.28 * SR); w = np.convolve(rng.normal(0, 1, n), np.ones(30) / 30, "same") * np.sin(np.linspace(0, np.pi, n)) ** 2; put(sfx, w / (np.abs(w).max() + 1e-9), at - 0.12, g)
def boing(at, g=0.4): put(sfx, sweep(180, 520, 0.35, 0.25) * (1 + 0.3 * np.sin(np.arange(int(.35 * SR)) / SR * 2 * np.pi * 18)), at, g)
def ding(at, f=1318.5, g=0.25): put(sfx, tone(f, 0.6, 0.3, (1, .3)), at, g)
def crowd(at, dur, g=0.35): n = int(dur * SR); w = np.convolve(rng.normal(0, 1, n), np.ones(8) / 8, "same"); w *= np.minimum(1, np.arange(n) / (0.2 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.4 * SR)); put(sfx, w / np.abs(w).max(), at, g)
def bark(at, g=0.5): put(sfx, sweep(700, 300, 0.12, 0.06) + noise(0.12, 3, 0.04) * 0.4, at, g); put(sfx, sweep(650, 280, 0.12, 0.06), at + 0.18, g * 0.8)
shots = re.findall(r'^\s*\[(\d+), (null|"[^"]+"), \(t', open("max_shots_src.js").read(), re.M)
cuts = sorted({(wt(int(l), w.strip('"')) if w != "null" else LS(int(l))) - 0.06 for l, w in shots}); cuts = [c for c in cuts if c > 0.3]
for c in cuts: whoosh(c)
pf = [wt(0, "teleport") + 0.15, LS(1) + 0.25, LS(1) + 0.7, LS(1) + 1.15, wt(4, "poof") + 0.05, wt(5, "poof") + 0.05, wt(6, "poof") + 0.05,
      wt(8, "poof", 0), wt(8, "poof", 1), wt(8, "poof", 2), wt(10, "show") - 0.05, LS(19) + 0.05]
pf += [wt(3, "chaos") + k * 0.22 for k in range(3)] + [wt(5, "every") + k * 0.35 for k in range(3)]
for p in pf: poof(p)
put(sfx, sweep(1600, 300, 0.5, 0.3), 0.0, 0.3); whoosh(0.6, 0.5)                                          # hook dive
put(sfx, tone(220, 0.5, 0.2, (1, .8, .6, .4)), wt(4, "max") - 0.1, 0.0)
for k in range(6): put(sfx, tone(500 + rng.random() * 600, 0.08, 0.03, (1,)), wt(4, "hot") + k * 0.07, 0.15)   # bubbling soup
put(sfx, noise(0.6, 2, 0.25), wt(8, "sneezes") + 0.35, 0.7); put(sfx, sweep(700, 200, 0.3, 0.15), wt(8, "sneezes") + 0.3, 0.3)     # sneeze
crowd(LS(6), LE(6) - LS(6) + 0.3, 0.3); crowd(wt(7, "we"), 2.0, 0.45)
put(sfx, tone(140, 0.25, 0.08, (1, .6)) + noise(0.25, 2, 0.05) * 0.5, LS(7) + 0.5, 0.8); boing(LS(7) + 0.55, 0.3)              # BONK
bark(LS(10) + 0.3); bark(wt(10, "show") + 0.1, 0.4); ding(LS(11) + 0.4, 1760, 0.2)
ding(LS(12) + 0.2, 1046.5, 0.3); ding(wt(12, "bartholomew"), 1568, 0.25); ding(wt(12, "bartholomew") + 0.12, 2093, 0.2)
for k, w in enumerate(["poofs", "soup", "ball"]): ding(wt(13, w), 880 * (1 + k * 0.25), 0.22)
put(sfx, sweep(1200, 150, 0.4, 0.3), LS(14) - 0.05, 0.35)                                                  # record scratch -> silence
for k in range(3): put(sfx, tone(330, 0.15, 0.06, (1, .3)), wt(14, "three") + k * 0.45, 0.2)
put(sfx, tone(110, 1.2, 0.5, (1, .6, .3)), LS(17) + 0.4, 0.0); put(sfx, noise(0.25, 2, 0.08), LS(17) + 0.4, 0.4)               # rip
put(sfx, tone(880, 1.5, 0.8, (1, .2)), wt(18, "max"), 0.12)
put(sfx, tone(55, 1.6, 0.8, (1, .7, .4, .2)), LS(19), 0.8); put(sfx, tone(82.4, 1.6, 0.8, (1, .5)), wt(19, "enormous"), 0.5)  # void boom
put(sfx, tone(65, 1.0, 0.4, (1, .6)), wt(20, "you"), 0.5); boing(wt(21, "sorry"), 0.25)
put(sfx, tone(70, 1.5, 0.9, (1, .5)), LS(24), 0.5); put(sfx, tone(60, 1.0, 0.5, (1, .5)), wt(24, "no"), 0.4)                  # thumb
put(sfx, sweep(300, 900, 0.4, 0.3), LS(25), 0.25)
put(sfx, tone(30, 0.1, 0.05, (1,)), 0, 0)
for k, w in enumerate(["three", "two", "one"]): put(sfx, tone(880 if k < 2 else 1760, 0.18, 0.1, (1, .2)), wt(28, w), 0.35)
put(sfx, sweep(200, 2400, 0.4, 0.4), DUR - 0.4, 0.3)                                                         # loop-back riser
# ---- mix ----
if len(sys.argv) > 1 and sys.argv[1] != "-":
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(SR), "/tmp/m.wav"], check=True)
    m, _ = sf.read("/tmp/m.wav"); music = np.tile(m, int(np.ceil(N / len(m))))[:N] / (np.abs(m).max() + 1e-9) * 0.9
voice, sr = sf.read("voice/voice.wav"); vo = np.zeros(N); vo[: min(N, len(voice))] = voice[:N]
e = np.convolve(np.abs(vo), np.ones(2400) / 2400, "same"); dk = 1 - 0.55 * np.clip(e / (e.max() * 0.25), 0, 1)
mix = vo + music * 0.4 * dk + sfx * 0.5; mix /= np.abs(mix).max() * 1.05
sf.write(sys.argv[2] if len(sys.argv) > 2 else "mix.wav", mix.astype(np.float32), SR); print("ok", round(DUR, 2), len(cuts), "cuts", len(pf), "poofs")
