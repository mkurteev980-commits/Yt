# Full mix for the zoo short: voice + music bed (instrumental separated from the user's reference video) + synthesized SFX.
# usage: python3 audio.py <instrumental.wav>   -> mix.wav (48 kHz stereo)
import sys, subprocess, numpy as np, soundfile as sf
SR, DUR = 48000, 55.6
N = int(SR * DUR); rng = np.random.default_rng(3)
def env(n, a=0.004, d=0.25): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def tone(f, dur, d=0.25, harm=(1, .4, .15)):
    n = int(dur * SR); x = np.arange(n) / SR
    return sum(h * np.sin(2 * np.pi * f * (k + 1) * x) for k, h in enumerate(harm)) * env(n, d=d)
def noise(dur, smooth=1):
    w = rng.normal(0, 1, int(dur * SR)); return np.convolve(w, np.ones(smooth) / smooth, "same") if smooth > 1 else w
def put(buf, sig, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf): buf[i:j] += g * sig[: j - i]
def whoosh(at, g=0.3, d=0.26): n = int(d * SR); put(sfx, noise(d, 30) * np.sin(np.linspace(0, np.pi, n)) ** 2, at - d / 2, g)
def ping(at, g=0.26): put(sfx, tone(988, .12, .06, (1, .2)), at, g); put(sfx, tone(1319, .18, .09, (1, .2)), at + 0.07, g)
def pop(at, g=0.3, f=700): n = int(.12 * SR); x = np.arange(n) / SR; put(sfx, np.sin(2 * np.pi * (f + 900 * np.exp(-x / .02)) * x) * env(n, .001, .05), at, g)
def poof(at, g=0.4): n = int(.5 * SR); put(sfx, noise(.5, 12) * env(n, .005, .14), at, g); pop(at, g * 0.6, 300)
def sparkle(at, g=0.12): [put(sfx, tone(f, .25, .12, (1,)), at + k * 0.045, g) for k, f in enumerate([1568, 2093, 2637, 3136])]
def trumpet(at, g=0.25, dur=1.0, f0=520):
    n = int(dur * SR); x = np.arange(n) / SR; f = f0 + f0 * 0.5 * np.sin(np.pi * x / dur) + 18 * np.sin(2 * np.pi * 7 * x)
    ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k for k in range(1, 9)) * np.sin(np.pi * x / dur) ** 0.6; put(sfx, np.convolve(s, np.ones(6) / 6, "same"), at, g)
def thud(at, g=0.6): n = int(.35 * SR); put(sfx, np.sin(2 * np.pi * 55 * np.arange(n) / SR) * env(n, .002, .1), at, g)
sfx = np.zeros(N)
# --- opening (same beats as the test cut) ---
for k in range(31): put(sfx, noise(.03, 3) * env(int(.03 * SR), .0005, .008), 0.5 + k * (2.35 / 31) + rng.random() * 0.01, 0.35)
whoosh(3.3, 0.45); put(sfx, tone(1320, .12, .06, (1,)), 3.42, 0.2); ping(4.3); ping(4.75)
for c in (5.0, 6.75): whoosh(c)
for tt in (5.95, 6.1, 6.25): put(sfx, tone(2600, .03, .01, (1,)), tt, 0.25)
n = int(0.8 * SR); x = np.arange(n) / SR
put(sfx, np.sign(np.sin(2 * np.pi * (200 + 1800 * x / 0.8) * x)) * (rng.random(n) < 0.6) * (x / 0.8) * 0.5 + noise(.8) * 0.2 * (x / 0.8), 7.55, 0.35)
n = int(2.2 * SR); x = np.arange(n) / SR
bell = sum(a * np.sin(2 * np.pi * 880 * r * x) * np.exp(-x / d) for r, a, d in [(1, 1, 1.2), (2.0, .5, .8), (2.76, .35, .5), (5.4, .2, .25), (8.9, .1, .12)])
put(sfx, bell, 8.35, 0.5); thud(8.35, 0.7); sparkle(8.4)
# --- office: clock tick, doors burst, elephants ---
for k in range(4): put(sfx, tone(3000, .02, .008, (1,)), 9.0 + k * 0.25, 0.2)
put(sfx, bell * 0.6, 9.5, 0.25); whoosh(9.3)
for k in range(6): thud(9.9 + k * 0.08, 0.15 * (k / 6))
thud(10.4, 0.9); put(sfx, noise(.4, 3) * env(int(.4 * SR), .001, .12), 10.4, 0.5); poof(10.42, 0.35)
for k in range(8): thud(10.6 + k * 0.32, 0.45)
trumpet(11.5, 0.3, 1.0)
whoosh(12.25); put(sfx, tone(220, .4, .2, (1, .5, .3)), 12.6, 0.15); pop(12.75, 0.25)      # rhino grunt + bubble
whoosh(14.15); ping(15.0, 0.3); pop(15.0, 0.25)
whoosh(16.8)
for k in range(3):                                                                         # snores
    n = int(1.0 * SR); x = np.arange(n) / SR; put(sfx, noise(1.0, 40) * np.sin(np.pi * x / 1.0) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * x)), 17.2 + k * 0.7, 0.18)
# --- monkeys ---
whoosh(19.2); [put(sfx, noise(.02, 3) * env(int(.02 * SR), .0005, .006), 19.6 + k * 0.07, 0.3) for k in range(18)]; pop(20.3, 0.3); sparkle(21.0)
whoosh(21.2, 0.4)
def ooh(at, g=0.12, f0=600):
    n = int(.22 * SR); x = np.arange(n) / SR; f = f0 + 500 * np.sin(np.pi * x / .22); ph = 2 * np.pi * np.cumsum(f) / SR
    put(sfx, (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.sin(np.pi * x / .22), at, g)
for k in range(22): ooh(21.3 + rng.random() * 2.0, 0.1, 500 + rng.random() * 400); pop(21.3 + rng.random() * 1.6, 0.08, 400)
whoosh(23.4); [put(sfx, tone(f, .25, .2, (1, .6)), 23.6 + k * 0.3, 0.12) for k, f in enumerate([392, 330, 392, 330])]  # toy honks
n = int(1.5 * SR); put(sfx, noise(1.5, 60) * 0.5, 23.45, 0.2)
whoosh(24.95); put(sfx, tone(2637, .5, .3, (1, .5)), 25.4, 0.15); put(sfx, tone(3520, .5, .3, (1, .5)), 25.48, 0.12)   # cash register
whoosh(26.25); [put(sfx, noise(.25, 30) * env(int(.25 * SR), .02, .1), 26.6 + k * 0.45, 0.12) for k in range(3)]       # sips
whoosh(27.95); ooh(28.3, 0.2, 700); put(sfx, noise(.15, 2) * env(int(.15 * SR), .001, .05), 28.9, 0.4); sparkle(29.6); pop(29.45, 0.3)
for k in range(4): put(sfx, tone(1046.5 * (1.25 ** (k % 2)), .2, .1, (1, .3)), 29.8 + k * 0.4, 0.08)
# --- mayor alert, house lift ---
whoosh(31.65)
for k in range(6): put(sfx, np.sign(tone(853, .22, .3, (1,))) * env(int(.22 * SR), .002, .3) + np.sign(tone(960, .22, .3, (1,))) * 0.6, 31.85 + k * 0.36, 0.08)
whoosh(34.05); n = int(1.2 * SR); put(sfx, noise(1.2, 80) * np.sin(np.pi * np.arange(n) / n), 34.1, 0.35)
n = int(1.6 * SR); x = np.arange(n) / SR; put(sfx, np.sin(2 * np.pi * np.cumsum(300 + 500 * x / 1.6) / SR) * np.sin(np.pi * x / 1.6) * 0.5, 34.9, 0.15); sparkle(35.1)
# --- the fix ---
whoosh(36.45); [put(sfx, tone(60, .3, .15, (1,)), 36.7 + k * 0.55, 0.3) for k in range(4)]   # heartbeat
for k in range(24): put(sfx, noise(.03, 3) * env(int(.03 * SR), .0005, .008), 38.75 + k * (2.7 / 24) + rng.random() * 0.03, 0.35)
whoosh(41.9, 0.5); sparkle(41.95, 0.18); put(sfx, tone(784, .6, .4, (1, .5, .3)), 41.95, 0.15)
whoosh(42.6); [poof(42.9 + k * 0.04, 0.3) for k in range(4)]; sparkle(42.95, 0.2)
whoosh(43.85); [ooh(44.0 + k * 0.15, 0.08, 900) for k in range(5)]; [poof(44.95 + k * 0.08, 0.15) for k in range(7)]
whoosh(45.6); thud(46.2, 0.3); put(sfx, tone(523.3, .5, .3, (1, .3)), 46.9, 0.08); put(sfx, tone(659.3, .5, .3, (1, .3)), 47.0, 0.08)
whoosh(49.7)
for k in range(3): n = int(.32 * SR); x = np.arange(n) / SR; put(sfx, np.sin(2 * np.pi * 140 * x) * (np.sin(2 * np.pi * 18 * x) > 0) * env(n, .002, .3), 49.85 + k * 0.42, 0.35)
whoosh(51.35); ping(51.5, 0.35)
put(sfx, tone(523.3, 1.2, .6, (1, .5, .3)) + tone(659.3, 1.2, .6, (1, .4)) + tone(784, 1.2, .6, (1, .4)), 53.5, 0.08)
# --- music from the reference video (separated instrumental), gently ducked under the voice ---
inst, isr = sf.read(sys.argv[1]); inst = inst if inst.ndim == 2 else np.stack([inst, inst], 1)
if isr != SR: sf.write("/tmp/inst_in.wav", inst, isr); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/inst_in.wav", "-ar", str(SR), "/tmp/inst_48.wav"], check=True); inst, _ = sf.read("/tmp/inst_48.wav")
mus = np.zeros((N, 2)); m = min(N, len(inst)); mus[:m] = inst[:m]; mus /= np.sqrt((mus ** 2).mean()) + 1e-9     # loudness-normalize
mf = np.ones(N); mf[int(54.4 * SR):int(55.4 * SR)] = np.linspace(1, 0, int(1.0 * SR)); mf[int(55.4 * SR):] = 0
voice, sr = sf.read("voice/voice.wav"); assert sr == SR
vo = np.zeros(N); vo[: min(N, len(voice))] = voice[:N]
e = np.convolve(np.abs(vo), np.ones(2400) / 2400, "same"); duck = 1 - 0.5 * np.clip(e / (e.max() * 0.25), 0, 1)
vo_rms = np.sqrt((vo[vo != 0] ** 2).mean())
mf[:int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR)); mix = np.stack([vo, vo], 1) + mus * (vo_rms * float(sys.argv[2] if len(sys.argv) > 2 else 0.42)) * (duck * mf)[:, None] + np.stack([sfx, sfx], 1) * 0.55
mix[-int(0.15 * SR):] *= np.linspace(1, 0, int(0.15 * SR))[:, None]
mix /= np.abs(mix).max() * 1.05
sf.write("mix.wav", mix.astype(np.float32), SR); print("ok", mix.shape)
