# Music bed + SFX for the Roblox short, synthesized with numpy (no samples), mixed under the voice -> mix.wav
import numpy as np, soundfile as sf
SR, DUR = 48000, 37.35
N = int(SR * DUR); rng = np.random.default_rng(1)
def env(n, a=0.005, d=0.3):
    x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def tone(f, dur, d=0.3, harm=(1, .5, .25)):
    n = int(dur * SR); x = np.arange(n) / SR
    return sum(h * np.sin(2 * np.pi * f * (k + 1) * x) for k, h in enumerate(harm)) * env(n, d=d)
def put(buf, sig, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf): buf[i:j] += g * sig[: j - i]
def noise(dur, smooth=1):
    n = int(dur * SR); w = rng.normal(0, 1, n); return np.convolve(w, np.ones(smooth) / smooth, "same") if smooth > 1 else w
def sweep(f0, f1, dur, d=0.2):
    n = int(dur * SR); f = np.linspace(f0, f1, n); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.005, d)
music, sfx = np.zeros(N), np.zeros(N)
bpm = 118; beat = 60 / bpm
chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]  # C Am F G
mel = [784, 659, 523, 659, 698, 659, 587, 523]
for b in range(int(DUR / beat) + 1):
    t0 = b * beat; c = chords[(b // 4) % 4]
    soft = 0.5 if 13.2 < t0 < 16.3 else 1.0                                   # hush for the "idea" beat
    put(music, tone(c[0] / 2, 0.5, 0.25, (1, .3)), t0, 0.32 * soft)
    for k, f in enumerate(c): put(music, tone(f * 2, 0.3, 0.1, (1, .4, .2)), t0 + k * beat / 3, 0.1 * soft)
    if not (13.2 < t0 < 16.3):
        n = int(.15 * SR); x = np.arange(n) / SR
        put(music, np.sin(2 * np.pi * (55 + 80 * np.exp(-x / .03)) * x) * env(n, .001, .06), t0, 0.45)
        if b % 2: put(music, noise(.06) * env(int(.06 * SR), .001, .015), t0, 0.07)
    if b >= 32 and b % 2 == 0: put(music, tone(mel[(b // 2) % 8], 0.4, 0.18, (1, .3)), t0, 0.07)  # lead joins later
# cuts: soft whooshes
for c in [4.55, 8.85, 10.75, 13.2, 16.3, 20.75, 26.5, 29.4, 33.3]:
    n = int(.28 * SR); put(sfx, noise(.28, 30) * np.sin(np.linspace(0, np.pi, n)) ** 2, c - 0.14, 0.22)
# the crash on screen: tyre squeal-ish sweep, then a bang + debris clicks
put(sfx, sweep(900, 600, 0.5, 0.4) * 0.3, 11.65, 0.25)
bang = np.sin(2 * np.pi * 50 * np.arange(int(.5 * SR)) / SR) * env(int(.5 * SR), .002, .15) + noise(.5) * env(int(.5 * SR), .001, .08)
put(sfx, bang, 12.2, 0.9)
for k in range(8): put(sfx, tone(1200 + 300 * (k % 3), .05, .02, (1,)), 12.3 + k * 0.06 + rng.random() * 0.03, 0.15)
# the idea: "?" pop, then a bright bulb ding
put(sfx, sweep(300, 700, 0.15, 0.1), 13.55, 0.25)
for k, f in enumerate([1046.5, 1318.5, 1568]): put(sfx, tone(f, 0.9, 0.45, (1, .3)), 15.55 + k * 0.05, 0.22)
# blocks raining into the sign
for k, tt in enumerate(np.linspace(16.5, 19.6, 26)): put(sfx, tone(500 + 50 * (k % 6), 0.07, 0.03, (1, .3)), tt + 0.3, 0.25)
put(sfx, sweep(400, 900, 0.25, 0.2), 19.85, 0.3)
# rename: scribble strike, flip whoosh + pop, robot beeps, block thud
put(sfx, noise(.35, 4) * env(int(.35 * SR), .01, .2), 22.0, 0.15)
put(sfx, sweep(300, 1200, 0.3, 0.25), 23.9, 0.3); put(sfx, tone(880, .2, .1), 24.1, 0.3)
for k, f in enumerate([1400, 1000, 1700]): put(sfx, np.sign(tone(f, .08, .05, (1,))) * env(int(.08 * SR), .001, .05), 25.05 + k * 0.09, 0.08)
put(sfx, np.sin(2 * np.pi * 70 * np.arange(int(.3 * SR)) / SR) * env(int(.3 * SR), .002, .1), 25.65, 0.6)
# ribbon snap + confetti pops + party horn
put(sfx, noise(.05) * env(int(.05 * SR), .001, .02), 27.35, 0.5)
for k in range(10): put(sfx, noise(.03) * env(int(.03 * SR), .001, .01), 27.4 + rng.random() * 0.6, 0.25)
put(sfx, tone(466, 0.6, 0.6, (1, .8, .6, .4)) * (1 + 0.3 * np.sin(np.arange(int(.6 * SR)) / SR * 40)), 27.45, 0.15)
# crowd: swelling cheer noise, then counter ticks + boom at 100M
n = int(4.0 * SR); cheer = noise(4.0, 6) * np.minimum(1, np.arange(n) / SR / 1.5) * np.minimum(1, (4.0 - np.arange(n) / SR) / 0.6)
put(sfx, cheer, 29.4, 0.12)
for k, tt in enumerate(np.linspace(30.7, 31.8, 14)): put(sfx, tone(1800, .03, .015, (1,)), tt, 0.12)
put(sfx, bang * 0.6, 31.9, 0.6)
# homework toss: paper flap + end sting
put(sfx, noise(.3, 10) * env(int(.3 * SR), .01, .12), 35.6, 0.3)
for k, f in enumerate([523, 659, 784, 1046.5]): put(sfx, tone(f, .5, .3, (1, .3)), 36.2 + k * 0.07, 0.15)
voice, sr = sf.read("voice/voice.wav"); assert sr == SR
vo = np.zeros(N); vo[: min(N, len(voice))] = voice[:N]
e = np.convolve(np.abs(vo), np.ones(2400) / 2400, "same"); duck = 1 - 0.6 * np.clip(e / (e.max() * 0.25), 0, 1)
mix = vo * 1.0 + music * 0.45 * duck + sfx * 0.55
fade = np.ones(N); fade[-int(.5 * SR):] = np.linspace(1, 0, int(.5 * SR)); mix *= fade
mix /= np.abs(mix).max() * 1.05
sf.write("mix.wav", mix.astype(np.float32), SR)
print("ok", len(mix) / SR)
