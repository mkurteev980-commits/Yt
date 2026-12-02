# Sound for the 5 s test: Liam voice (ElevenLabs) + soft pluck music bed + footsteps, cut whooshes, counter bell.
import numpy as np, soundfile as sf
SR, DUR = 48000, 5.0; N = int(SR * DUR); rng = np.random.default_rng(5)
def env(n, a=0.003, d=0.2): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def tone(f, dur, d=0.2, h=(1, .35, .12)): n = int(dur * SR); x = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f * (k + 1) * x) for k, a in enumerate(h)) * env(n, d=d)
def put(b, s, at, g):
    i = int(at * SR); j = min(len(b), i + len(s))
    if j > i: b[i:j] += g * s[: j - i]
mus, sfx = np.zeros(N), np.zeros(N)
beat = 60 / 120; prog = [[261.6, 329.6, 392.0], [293.7, 349.2, 440.0], [220.0, 261.6, 329.6], [246.9, 311.1, 392.0]]
for b in range(11):
    c = prog[(b // 2) % 4]; put(mus, tone(c[0] / 2, .45, .18, (1, .4)), b * beat, .35)
    for k, f in enumerate(c): put(mus, tone(f * 2, .25, .09), b * beat + k * beat / 3, .08)
for k in range(9):  # footsteps while Walt walks
    n = int(.05 * SR); put(sfx, rng.normal(0, 1, n) * env(n, .001, .012) + np.sin(2 * np.pi * 90 * np.arange(n) / SR) * env(n, .001, .03), 0.15 + k * 0.34, .18)
for c in (2.05, 3.15):  # cut whooshes
    n = int(.24 * SR); put(sfx, np.convolve(rng.normal(0, 1, n), np.ones(30) / 30, "same") * np.sin(np.linspace(0, np.pi, n)) ** 2, c - .12, .35)
x = np.arange(int(1.5 * SR)) / SR
put(sfx, sum(a * np.sin(2 * np.pi * 1760 * r * x) * np.exp(-x / d) for r, a, d in [(1, 1, .8), (2.0, .4, .5), (2.76, .3, .3)]), 2.25, .18)  # counter bell
put(sfx, np.convolve(rng.normal(0, 1, int(.3 * SR)), np.ones(8) / 8, "same") * env(int(.3 * SR), .01, .08), 3.55, .25)                        # sitting thump
v, sr = sf.read("voice/voice_full.wav"); assert sr == SR
vo = np.zeros(N); m = min(N, len(v)); vo[:m] = v[:m]
cut = int(4.86 * SR); fade = int(0.04 * SR); vo[cut - fade:cut] *= np.linspace(1, 0, fade); vo[cut:] = 0   # end on "...on a shelf"
e = np.convolve(np.abs(vo), np.ones(2400) / 2400, "same"); duck = 1 - .5 * np.clip(e / (e.max() * .25), 0, 1)
mix = vo + mus * .35 * duck + sfx * .5
mix[-int(.15 * SR):] *= np.linspace(1, 0, int(.15 * SR)); mix /= np.abs(mix).max() * 1.05
sf.write("mix5.wav", mix.astype(np.float32), SR); print("ok")
