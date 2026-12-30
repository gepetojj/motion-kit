"""Chooses, places and levels sounds made elsewhere (references/sound.md). It makes no sound of its own.

  python3 scripts/mix.py takes audio/*.mp3 [--bpm 95] [--cuts 10.1,30.3]     measures every take: a long one as music (tempo, bars, level per bar), a short one as an effect (its loud moment)

The mix itself is a short script per film, src/<id>/mix.py, run from the template's folder:

  import sys; sys.path.insert(0, 'scripts')
  from mix import Mix
  m = Mix(seconds=20, fps=30)
  m.music('audio/music2.mp3', bpm=95, first=0.02)      # first: where beat 1 of bar 0 falls, from `takes`; start=4 leaves out the track's first 4 s
  m.jump(m.bar(8), m.bar(12))                          # leaves the track at bar 8 and goes on from its bar 12
  m.muffle(12, 14.1); m.gain([(0, 1.5), (5, 1.5), (5.1, 1)]); m.ring(m.bar(9), .5)
  m.fx('audio/click1.mp3', frame=132, db=-9, duck=2)   # the loud moment of the sample lands on the frame
  m.save('audio/mix.wav')                              # and prints how far each effect stands over the music

Needs ffmpeg, numpy and scipy.
"""
import subprocess, sys, wave
try:
    import numpy as np
    from scipy.signal import butter, fftconvolve, sosfilt
except ImportError as e: raise SystemExit(f'mix.py needs numpy and scipy ({e.name} is missing): python3 -m venv .venv && .venv/bin/pip install numpy scipy, then run it with .venv/bin/python')

SR = 48000
db = lambda x: 20 * np.log10(np.maximum(x, 1e-6))


def load(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True)
    if r.returncode or not r.stdout: raise SystemExit(f'{path} cannot be read: {r.stderr.decode().strip()}')
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)


def cut(x, kind, hz): return sosfilt(butter(4 if kind == 'low' else 2, hz, kind, fs=SR, output='sos'), x, axis=0)


def loud(x):
    """Seconds of the loudest moment, of the start and of the end of a short sound."""
    h = SR // 200; n = max(1, len(x) // h); e = np.sqrt((x[:n * h].reshape(n, -1) ** 2).mean(1)); top = e.max()
    return e.argmax() * h / SR, np.argmax(e > .15 * top) * h / SR, (n - np.argmax(e[::-1] > .05 * top)) * h / SR


def beat(x, bpm=None):
    """Tempo and the second of the first beat, from the onsets. A guess: half and double tempo look alike, so give the tempo you asked for."""
    m = x.mean(1); h = 480; w = np.lib.stride_tricks.sliding_window_view(m, 1024)[::h]
    s = np.log1p(50 * np.abs(np.fft.rfft(w * np.hanning(1024), axis=1))); f = np.maximum(np.diff(s, axis=0), 0).sum(1); f -= f.mean(); at = np.arange(len(f))
    a = np.correlate(f, f, 'full')[len(f) - 1:]; tries = np.arange(bpm - 2, bpm + 2.01, .05) if bpm else np.arange(70, 160, .25)
    score = lambda t: sum(np.interp(k * 6000 / t, at, a) for k in (1, 2, 4, 8, 16))
    t = max(tries, key=score); p = 6000 / t
    q = max(np.arange(0, p, .5), key=lambda q: np.interp(np.arange(q, len(f) - 1, p), at, f).sum())
    first = (q * h + h + 512) / SR; first, sure = kick(m, 60 / t, first % (60 / t))   # the frame that brought the new sound, at its middle
    return float(t), float(first), sure


def kick(m, p, first):
    """A hi-hat between the beats is often louder than the beat. The low drum says where the beat is: on `first`, or half a beat later. Not sure when both have one, or when the bass comes in on the other."""
    h = 480; w = np.lib.stride_tricks.sliding_window_view(np.pad(m, 1024), 2048)[::h]; s = np.abs(np.fft.rfft(w * np.hanning(2048), axis=1)); hz = np.fft.rfftfreq(2048, 1 / SR); on, off = 0, 0
    for lo, hi in ((30, 120), (120, 500)):
        f = np.maximum(np.diff(np.log1p(20 * s[:, (hz >= lo) & (hz < hi)]), axis=0), 0).sum(1); f -= f.mean(); at = (np.arange(len(f)) + 1) * h / SR
        a, b = (max(0, *(np.interp(np.arange((first + q + d) % p, at[-1], p), at, f).sum() for d in np.arange(-.03, .031, .01))) for q in (0, p / 2)); top = max(a, b, 1e-9); on += a / top; off += b / top
    half = (first + p / 2) % p; drum = half if off > on else first
    low = cut(m, 'low', 160); e = np.maximum(db(np.sqrt((low[:len(low) // h * h].reshape(-1, h) ** 2).mean(1))), -45); k = int(4 * p * SR / h); sure = max(on, off) > 1.9 * min(on, off)
    if sure and len(e) > 3 * k:
        c = np.cumsum(np.r_[0, e]); rise = np.array([c[i + k] - 2 * c[i] + c[i - k] for i in range(k, len(e) - k)]) / k; i = int(rise.argmax()); i += int(np.argmax(e[i + k:i + 2 * k] > e[i + k:i + 2 * k].max() - 18))
        sure = rise.max() < 6 or abs(((i + k) * h / SR - drum + p / 2) % p - p / 2) < p / 4
    return drum, sure


def one(x, t, first):
    """Which beat starts a bar: the one where the bass comes in hardest, usually the drop. None when nothing comes in."""
    b = 60 / t; low = cut(x, 'low', 160); n = int((len(x) / SR - first) / b); r = np.array([db(np.sqrt((low[int((first + i * b) * SR):int((first + (i + 1) * b) * SR)] ** 2).mean())) for i in range(n)])
    if n < 12: return None
    r = np.maximum(r, r.max() - 30)
    rise = [r[i:i + 4].mean() - r[i - 4:i].mean() for i in range(4, n - 4)]; i = int(np.argmax(rise)); return (i + 4) % 4 if rise[i] > 6 else None


def takes(files, bpm=None, cuts=()):
    for p in files:
        x = load(p); long = len(x) / SR
        if long < 8:
            on, a, b = loud(x); print(f'{p}: effect, {long:.2f} s; loud moment {on:.3f}, starts {a:.3f}, ends {b:.3f}; peak {db(abs(x).max()):.1f} dBFS'); continue
        t, first, sure = beat(x, bpm); bar = 240 / t; k = one(x, t, first); first += (k or 0) * 60 / t; first -= bar * (first > bar - .06); first = max(0, first)
        print(f'{p}: music, {long:.1f} s; {t:.2f} bpm, first={first:.3f}{"" if k is not None else " (which beat is 1 is not clear: it may be 1 to 3 beats later)"}{"" if sure else f" (syncopated: the beat may be {30 / t:.2f} s off, compare it with the second where the bass comes in)"}, a bar is {bar:.3f} s')
        lo, hi = cut(x, 'low', 160), cut(x, 'high', 3000); r = lambda y, i: db(np.sqrt((y[int((first + i * bar) * SR):int((first + (i + 1) * bar) * SR)] ** 2).mean()))
        print('  bar second  all  bass  treble (dB)'); n = int((long - first) / bar)
        for i in range(n): print(f'  {i:3d} {first + i * bar:6.2f} {r(x, i):5.0f} {r(lo, i):5.0f} {r(hi, i):6.0f}')
        for c in cuts:
            k = round((c - first) / bar * 4); print(f'  cut at {c:.2f}: nearest beat {first + k * bar / 4:.2f} (bar {k // 4}, beat {k % 4 + 1}), {abs(first + k * bar / 4 - c) * 1000:.0f} ms away')


class Mix:
    def __init__(self, seconds, fps=30):
        self.fps, self.long = fps, seconds; self.n = int(seconds * SR); self.mu = np.zeros((self.n, 2)); self.f = np.zeros((self.n, 2)); self.d = np.ones(self.n); self.log = []; self.bpm = None; self.cut = 0; self.shaped = False

    def music(self, path, bpm=None, first=0, db=0, start=0):
        """`first` as `takes` gives it. `start`: the film begins on this second of the track; bar 0 is then the first bar that begins at or after it."""
        x = load(path)[round(start * SR):]; self.bpm = bpm; self.first = first - start; bar = 240 / bpm if bpm else 0
        if bar and self.first < -.02: self.first += bar * np.ceil((-.02 - self.first) / bar)
        if start: z = min(len(x), SR // 100); x[:z] *= np.linspace(0, 1, z)[:, None]
        self.src = x * 10 ** (db / 20); self.mu[:] = 0; k = min(self.n, len(x)); self.mu[:k] = self.src[:k]

    def bar(self, n, beat=0):
        if not self.bpm: raise SystemExit('music(..., bpm=, first=) first: `takes` measures both')
        return self.first + (n + beat / 4) * 240 / self.bpm

    def jump(self, at, to):
        """From film second `at` on, plays the track from its own second `to`. Both on a bar line, or the ear hears the cut. As many as needed, in the order of the film, before gain, muffle and ring."""
        if self.shaped: raise SystemExit('jump and repeat come before gain, muffle and ring')
        if at < self.cut: raise SystemExit(f'jump at {at:.2f} comes before the last one, at {self.cut:.2f}: write them in the order of the film')
        self.cut = at
        a, b, x = round(at * SR), round(to * SR), int(.012 * SR); a0 = max(0, a - x); x = a - a0; w = np.linspace(0, 1, x)[:, None]
        if b < x or b >= len(self.src): raise SystemExit(f'jump: the track has no second {to:.2f}')
        self.mu[a0:a] = self.mu[a0:a] * (1 - w) + self.src[b - x:b] * w; e = self.src[b:b + self.n - a]; self.mu[a:] = 0; self.mu[a:a + len(e)] = e

    def repeat(self, a, b, times=1):
        """Makes a short track longer: the bars from track second a to b are heard `times` more, and then it goes on. Before any `jump`. Hide a seam in a `muffle`."""
        for i in range(times): self.jump(b + i * (b - a), a)

    def gain(self, points): self.shaped = True; t = np.arange(self.n) / SR; self.mu *= np.interp(t, *zip(*points))[:, None]

    def muffle(self, a, b, hz=420):
        """The music goes behind a wall from a to b, and opens at once on b (put b on a beat)."""
        self.shaped = True; k = np.interp(np.arange(self.n) / SR, [a, a + .35, b - .02, b], [0, 1, 1, 0])[:, None]; self.mu = self.mu * (1 - k) + cut(self.mu, 'low', hz) * 1.15 * k

    def ring(self, at, amount=.5, seconds=2):
        """The hit at `at` rings on in a small room."""
        self.shaped = True; g = np.random.default_rng(4); k = int(seconds * SR); ir = g.standard_normal((k, 2)) * np.exp(-np.arange(k) / SR * 7 / seconds)[:, None]; ir = cut(cut(ir, 'high', 180), 'low', 3800); ir /= np.sqrt((ir ** 2).sum(0))
        i = int(at * SR); hit = self.mu[i:i + SR // 2]; tail = np.stack([fftconvolve(hit[:, c], ir[:, c]) for c in (0, 1)], 1)[:self.n - i]; self.mu[i:i + len(tail)] += amount * tail

    def fx(self, path, frame=None, at=None, db=-12, on=None, rate=1, pan=0, lo=None, hi=None, duck=0, small=False):
        """small: a sound that only supports another one, or falls with the kick: the report does not ask for it to be heard alone. `on`: second of the sample that lands on the frame (its loudest moment if left out). rate: <1 lower and slower. pan: -1 to 1. lo, hi: high-pass, low-pass in Hz. duck: dB the music steps back."""
        at = frame / self.fps if at is None else at; s = load(path); on = loud(s)[0] if on is None else on
        if rate != 1: q = np.arange(0, len(s) - 1, rate); s = np.stack([np.interp(q, np.arange(len(s)), s[:, c]) for c in (0, 1)], 1)
        if lo: s = cut(s, 'high', lo)
        if hi: s = cut(s, 'low', hi)
        z = min(len(s) // 2, int(.005 * SR)); s[:z] *= np.linspace(0, 1, z)[:, None]; s[-z:] *= np.linspace(1, 0, z)[:, None]
        s = s / abs(s).max() * 10 ** (db / 20) * np.array([min(1, 1 - pan), min(1, 1 + pan)]); i = round((at - on / rate) * SR)
        if not 0 <= at < self.long: raise SystemExit(f'{path}: second {at:.2f} is outside the film')
        s = s[max(0, -i):]; i = max(0, i); s = s[:self.n - i]; self.f[i:i + len(s)] += s; self.log.append((at, path, s, i, small))
        if duck: t = np.arange(self.n) / SR; self.d *= 10 ** (-duck / 20 * np.interp(t, [at - .02, at - .01, at + .05, at + .23], [0, 1, 1, 0]))

    def save(self, path, music=.62, effects=.8, end=.35):
        """Writes the mix and prints, for each effect, its lift over the music in its best octave. Music and effects alone go beside it."""
        mu, f = self.mu * music * self.d[:, None], self.f * effects; z = int(end * SR); fade = np.ones(self.n); fade[-z:] = np.linspace(1, 0, z); x = (mu + f) * fade[:, None]
        if not abs(x).max(): raise SystemExit('the mix is silent')
        g = .89 / abs(x).max()
        for name, y in ((path, x), (path.replace('.wav', '-music.wav'), mu * fade[:, None]), (path.replace('.wav', '-effects.wav'), f * fade[:, None])):
            with wave.open(name, 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(y * g, -1, 1) * 32767).astype('<i2').tobytes())
        hz = np.fft.rfftfreq(SR // 10, 1 / SR); faint = under = 0; floor = (SR // 10) ** 2 * .19 * 10 ** (-60 / 10)   # where the music is silent, against -60 dBFS
        for at, name, s, i, small in sorted(self.log, key=lambda l: l[0]):
            a = max(0, int((at - .03) * SR)); part = lambda y: np.pad(y[a:a + SR // 10].mean(1), (0, max(0, SR // 10 - len(y[a:a + SR // 10])))); own = np.zeros((self.n, 2)); own[i:i + len(s)] = s * effects
            e, m = (np.abs(np.fft.rfft(part(y) * np.hanning(SR // 10))) ** 2 for y in (own, mu)); bands = [(hz >= c / 1.414) & (hz < c * 1.414) for c in (125, 250, 500, 1000, 2000, 4000, 8000)]; heard = e.sum()
            lift = max([10 * np.log10(e[b].sum() / (m[b].sum() + floor)) for b in bands if e[b].sum() > .05 * heard] or [-99]); low = e[hz < 120].sum() > .6 * heard
            quiet = lift < 5; under += quiet and small; note = '   under 5 dB: may not be heard' if quiet and not small else ''; note += '   mostly below 120 Hz: a phone loses it (lo=300)' if low else ''; faint += bool(note)
            print(f'{at:6.2f} s  {name}  {min(lift, 60):+.1f} dB{" (small)" if small else ""}{note}')
        mono = db(np.sqrt((x.mean(1) ** 2).mean())) - db(np.sqrt((x ** 2).mean())); print(f'wrote {path}: {self.long} s; in mono it loses {-mono:.1f} dB{" (over 3: the sides cancel out)" if mono < -3 else ""}; {faint} of {len(self.log)} effects to look at{f', and {under} small ones under the music, as meant' if under else ''}. Measured, not heard.')


if __name__ == '__main__':
    a = sys.argv[1:]; opt = {}
    for k in ('--bpm', '--cuts'):
        if k in a: i = a.index(k); opt[k] = a[i + 1]; del a[i:i + 2]
    if len(a) < 2 or a[0] != 'takes': raise SystemExit(__doc__)
    takes(a[1:], float(opt['--bpm']) if '--bpm' in opt else None, [float(c) for c in opt.get('--cuts', '').split(',') if c])
