# "The Egg" sound: cave ambience + snoring + roar + spooky-wonder music, under the cloned voice.
import json, re, sys, subprocess, numpy as np, soundfile as sf
SR = 48000; T = json.load(open("voice/timing.json")); W = json.load(open("voice/words.json")); DUR = T["dur"]; L = T["lines"]
N = int(SR * DUR); rng = np.random.default_rng(11)
LS = lambda i: L[i]["s"]; LE = lambda i: L[i]["e"]
norm = lambda w: re.sub(r"[^a-z0-9-]", "", w.lower())
def wt(i, w, k=0):
    ws = [x for x in W if LS(i) - 0.05 <= x["s"] <= LE(i) + 0.05 and norm(x["w"]).startswith(w)]
    return ws[min(k, len(ws) - 1)]["s"] if ws else LS(i)
def env(n, a=0.004, d=0.25): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def tone(f, dur, d=0.25, harm=(1, .5, .25)): n = int(dur * SR); x = np.arange(n) / SR; return sum(h * np.sin(2 * np.pi * f * (k + 1) * x) for k, h in enumerate(harm)) * env(n, d=d)
def sweep(f0, f1, dur, d=0.2): n = int(dur * SR); f = np.geomspace(f0, f1, n); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, d)
def lp(x, k): return np.convolve(x, np.ones(k) / k, "same")
def put(buf, sig, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf): buf[i:j] += g * sig[: j - i]
t = np.arange(N) / SR
music = np.zeros(N); sfx = np.zeros(N)
# music: slow minor pad (Dm - Bb - Gm - A) + celesta-like plucks, music-box wonder with a dark undertone
chords = [[146.8, 174.6, 220.0], [116.5, 146.8, 174.6], [98.0, 116.5, 146.8], [110.0, 138.6, 164.8]]
cd = 2.4
for k in range(int(DUR / cd) + 1):
    c = chords[k % 4]; n = int(cd * SR * 1.2); x = np.arange(n) / SR; e = np.minimum(1, x / 0.6) * np.minimum(1, (n / SR - x) / 0.8)
    pad = sum(np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2.003 * x) for f in c) * e; put(music, pad / 4, k * cd, 0.5)
    for j in range(4): put(music, tone(c[(j + k) % 3] * 4, 0.7, 0.35, (1, .15)), k * cd + j * cd / 4, 0.06)
# ambience: low cave drone + filtered wind + drips
music += 0.12 * np.sin(2 * np.pi * 41 * t) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.1 * t))
sfx += lp(rng.normal(0, 1, N), 300) * 0.25
for k in range(int(DUR * 1.3)): put(sfx, sweep(1800 + rng.random() * 800, 900, 0.08, 0.04), rng.random() * DUR, 0.12)
for k in range(int(DUR * 6)): put(sfx, rng.normal(0, 1, int(0.01 * SR)) * env(int(0.01 * SR), 0.001, 0.004), rng.random() * DUR, 0.05)      # torch crackle
# snoring: inhale rasp + exhale rumble following the monster's 1.4 rad/s breath (render uses sin(t*1.4))
snore = np.zeros(N); ph = np.sin(t * 1.4)
rasp = lp(rng.normal(0, 1, N), 6) * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * t)); rum = lp(rng.normal(0, 1, N), 120) + 0.6 * np.sin(2 * np.pi * 55 * t)
snore = np.where(ph > 0, rasp * np.clip(ph, 0, 1) ** 2 * 0.5, rum * np.clip(-ph, 0, 1) ** 2 * 0.9)
t_eat = wt(1, "eats") - 0.15
mask = np.ones(N); mask[int((t_eat) * SR):int((t_eat + 2.2) * SR)] = 0.0
sfx += snore * 0.55 * mask
# roar on "eats you"
roar_n = int(1.6 * SR); x = np.arange(roar_n) / SR; roar = (lp(rng.normal(0, 1, roar_n), 8) + 0.8 * np.sin(2 * np.pi * (70 + 40 * np.exp(-x * 3)) * x) + 0.4 * np.sin(2 * np.pi * 140 * x)) * np.minimum(1, x / 0.05) * np.exp(-x * 1.4)
put(sfx, roar / np.abs(roar).max(), t_eat + 0.25, 1.4); put(sfx, tone(38, 1.8, 0.9, (1, .6, .3)), t_eat + 0.25, 0.9)
put(sfx, sweep(200, 2400, 0.2, 0.15), t_eat + 0.05, 0.25)                                                            # eye-snap whoosh
for i in range(2): put(music, np.zeros(1), 0, 0)
music[int(t_eat * SR):int((t_eat + 1.4) * SR)] *= 0.2
# egg wobble rattle + shimmer
for k in range(6): put(sfx, tone(900 + k * 40, 0.05, 0.02, (1,)), LS(1) + 0.3 + k * 0.12, 0.08)
put(sfx, tone(1568, 1.0, 0.6, (1, .2)), LS(1) + 0.1, 0.06)
# second half: grabs, laughs, hatch, king shimmer, monsters, giant kneel
for i, w in [(4, "grabbed"), (5, "took")]: put(sfx, tone(220, 0.25, 0.1, (1, .4)), wt(i, w), 0.3)
for k in range(8): put(sfx, tone(1318.5 * (1 + (k % 3) * 0.25), 0.4, 0.2, (1, .2)), LS(5) + 0.2 + k * 0.09, 0.05)          # gold sparkle
for k in range(6): put(sfx, sweep(500 + rng.random() * 300, 300, 0.12, 0.06), LS(6) + 0.1 + k * 0.16, 0.18)                      # kid laughs
td = wt(8, "did"); [put(sfx, tone(600 + k * 80, 0.05, 0.02, (1,)), td - 1.0 + k * 0.12, 0.2) for k in range(8)]                  # cracking
put(sfx, rng.normal(0, 1, int(0.3 * SR)) * env(int(0.3 * SR), 0.002, 0.08), td, 0.6); put(sfx, sweep(300, 2400, 0.8, 0.6), td, 0.35)  # crack + whoosh of light
for k in range(4): put(sfx, tone([1046.5, 1318.5, 1568, 2093][k], 1.2, 0.6, (1, .2)), LS(9) + k * 0.12, 0.12)                    # reveal chime
for k in range(3): put(sfx, tone([523.3, 659.3, 784][k] * 2, 1.5, 0.9, (1, .3, .1)), wt(10, "king") + k * 0.05, 0.12)            # royal chord
for i in range(5): put(sfx, tone(60, 0.3, 0.12, (1, .5)) + lp(rng.normal(0, 1, int(0.3 * SR)), 40) * 0.3, LS(11) + 0.3 + i * 0.45, 0.35)   # monster steps
put(sfx, lp(rng.normal(0, 1, int(0.8 * SR)), 60) * env(int(0.8 * SR), 0.01, 0.3), wt(11, "knelt"), 0.5)                            # kneel thud
put(sfx, tone(48, 1.4, 0.7, (1, .6, .4)), wt(12, "opened"), 0.6)
put(sfx, tone(36, 2.2, 1.2, (1, .7, .4)) + lp(rng.normal(0, 1, int(2.2 * SR)), 80) * 0.4, wt(14, "knelt") + 0.2, 1.0)             # giant kneel boom
for k in range(5): put(sfx, tone([523.3, 659.3, 784, 1046.5, 1318.5][k], 2.0, 1.2, (1, .3)), LS(15) + k * 0.1, 0.1)                  # ending chord
music[int(LS(8) * SR):int((LS(9)) * SR)] *= 0.4
# kids: footsteps on gravel + whooshes on cuts
for k in range(14): put(sfx, lp(rng.normal(0, 1, int(0.06 * SR)), 3) * env(int(0.06 * SR), 0.002, 0.02), LS(2) + 0.15 + k * 0.28, 0.25)
shots = re.findall(r'^\s*\[(\d+), (null|"[^"]+"), \(t', open("shots_src.js").read(), re.M)
cuts = sorted({(wt(int(l), w.strip('"')) if w != "null" else LS(int(l))) - 0.06 for l, w in shots}); cuts = [c for c in cuts if c > 0.3]
for c in cuts: n = int(0.3 * SR); w = lp(rng.normal(0, 1, n), 30) * np.sin(np.linspace(0, np.pi, n)) ** 2; put(sfx, w / np.abs(w).max(), c - 0.12, 0.18)
if len(sys.argv) > 1:
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(SR), "/tmp/m.wav"], check=True)
    m, _ = sf.read("/tmp/m.wav"); music = np.tile(m, int(np.ceil(N / len(m))))[:N] / (np.abs(m).max() + 1e-9) * 0.9

# ---- three featured sounds, loud enough to sit above any music track ----
fx3 = np.zeros(N)
# 1) big monster snore over the opening (until the eye snaps open), synced to the breath sin(t*1.4)
sn_end = t_eat; n_end = int(sn_end * SR); tt = t[:n_end]; ph3 = np.sin(tt * 1.4)
inh = lp(rng.normal(0, 1, n_end), 4) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * tt)) * np.clip(ph3, 0, 1) ** 1.5
exh = (lp(rng.normal(0, 1, n_end), 90) * 1.4 + 0.9 * np.sin(2 * np.pi * (48 + 6 * np.sin(2 * np.pi * 3 * tt)) * tt)) * np.clip(-ph3, 0, 1) ** 1.5
whistle = 0.25 * np.sin(2 * np.pi * (700 + 200 * np.clip(-ph3, 0, 1)) * tt) * np.clip(-ph3, 0, 1) ** 4
snore3 = inh * 0.7 + exh + whistle; snore3 /= np.abs(snore3).max() + 1e-9; fx3[:n_end] += snore3 * 0.75
# also snore under the second cave sequence (kids sneaking, choosing eggs) — quieter
a0, a1 = int(LS(2) * SR), int(LS(8) * SR); tt = t[a0:a1]; ph3 = np.sin(tt * 1.4)
ex2 = (lp(rng.normal(0, 1, a1 - a0), 90) * 1.4 + 0.9 * np.sin(2 * np.pi * 50 * tt)) * np.clip(-ph3, 0, 1) ** 1.5; fx3[a0:a1] += ex2 / (np.abs(ex2).max() + 1e-9) * 0.35
# 2) egg crack at the hatch: three sharp cracks building up + a final shell crunch and pop
td3 = wt(8, "did")
def crack(at, g):
    n = int(0.09 * SR); c = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR / 0.012); c = c - lp(c, 6); put(fx3, c / np.abs(c).max(), at, g)
for k, (dt, g) in enumerate([(-0.9, 0.45), (-0.55, 0.55), (-0.25, 0.65), (0.0, 1.0)]): crack(td3 + dt, g)
for k in range(10): crack(td3 + 0.02 + k * 0.025, 0.35 * (1 - k / 10))
put(fx3, sweep(180, 90, 0.25, 0.12), td3, 0.6); put(fx3, sweep(400, 2600, 0.7, 0.5), td3 + 0.05, 0.25)
# 3) deep thud when the giant drops to his knee (and a smaller one when the small monsters kneel)
def thud(at, g, f0=42):
    n = int(1.6 * SR); x = np.arange(n) / SR; b = np.sin(2 * np.pi * (f0 + 30 * np.exp(-x * 9)) * x) * np.exp(-x * 2.6); r = lp(rng.normal(0, 1, n), 140) * np.exp(-x * 3.5)
    d = b + 0.7 * r / (np.abs(r).max() + 1e-9); put(fx3, d / np.abs(d).max(), at, g)
thud(wt(14, "knelt") + 0.45, 1.0, 38); thud(wt(14, "knelt") + 0.55, 0.4, 60)
thud(wt(11, "knelt") + 0.3, 0.45, 55)
voice, sr = sf.read("voice/voice.wav"); vo = np.zeros(N); vo[: min(N, len(voice))] = voice[:N]
e = np.convolve(np.abs(vo), np.ones(2400) / 2400, "same"); dk = 1 - 0.5 * np.clip(e / (e.max() * 0.25), 0, 1)
mix = vo + music * (0.38 if len(sys.argv) > 1 else 0.5) * dk + sfx * 0.45 * (1 - 0.3 * np.clip(e / (e.max() * 0.25), 0, 1)) + fx3 * 0.55; mix /= np.abs(mix).max() * 1.05
fade = np.ones(N); fade[-int(.3 * SR):] = np.linspace(1, 0, int(.3 * SR)); mix *= fade
sf.write(sys.argv[2] if len(sys.argv) > 2 else "mix.wav", mix.astype(np.float32), SR); print("ok", round(DUR, 2), len(cuts), "cuts")
