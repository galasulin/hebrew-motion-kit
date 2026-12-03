"""sound.py <name> <palette> : בונה פסקול (מוזיקת רקע + אפקטים) לפי videos/<name>.sfx.json ומחבר ל-out/<name>-<palette>.mp4
sfx.json: {"duration":27, "bpm":112, "music":0.22, "cues":[{"t":3.6,"s":"whoosh"},...]}
סוגים: whoosh, hit, pop, riser, tick, ding, glitch, stamp. הכל מסונתז (בלי זכויות יוצרים)."""
import sys, json, subprocess, numpy as np, wave
SR = 44100
def env(n, a=.005, r=.2):
    t = np.arange(n)/SR; e = np.minimum(1, t/a) * np.exp(-t/r); return e
def noise(n, seed=0): return np.random.default_rng(seed).standard_normal(n)
def lp(x, k):  # one-pole lowpass, k in 0..1
    y = np.empty_like(x); acc = 0.
    for i, v in enumerate(x): acc += k*(v-acc); y[i] = acc
    return y
def sweep_bp(x, f0, f1):
    n = len(x); f = np.linspace(f0, f1, n); y = np.zeros(n); lo = 0.; bp = 0.
    for i in range(n):
        c = 2*np.sin(np.pi*f[i]/SR); hi = x[i]-lo-.7*bp; bp += c*hi; lo += c*bp; y[i] = bp
    return y
def sfx(kind):
    if kind == 'whoosh':
        n = int(.45*SR); x = sweep_bp(noise(n, 1), 300, 4500)*np.sin(np.linspace(0, np.pi, n))**1.5; return .9*x/np.abs(x).max()
    if kind == 'hit':
        n = int(.6*SR); t = np.arange(n)/SR; f = 90*np.exp(-t*9)+38
        x = np.sin(2*np.pi*np.cumsum(f)/SR)*env(n, .002, .18) + .25*lp(noise(n, 2), .3)*env(n, .001, .03); return x/np.abs(x).max()
    if kind == 'stamp':
        a = sfx('hit'); b = .5*lp(noise(len(a), 3), .15)*env(len(a), .001, .08); return (a+b)/np.abs(a+b).max()
    if kind == 'pop':
        n = int(.12*SR); t = np.arange(n)/SR; f = 700+1200*t/.12
        return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n, .002, .04)
    if kind == 'tick':
        n = int(.05*SR); return .7*lp(noise(n, 4), .6)*env(n, .0005, .008)
    if kind == 'ding':
        n = int(1.1*SR); t = np.arange(n)/SR
        x = sum(a*np.sin(2*np.pi*f*t) for f, a in [(1318, 1), (2637, .35), (3951, .15)])*env(n, .003, .35); return .7*x/np.abs(x).max()
    if kind == 'riser':
        n = int(1.2*SR); t = np.arange(n)/SR; f = 200*np.exp(t*2.3)
        x = .5*np.sin(2*np.pi*np.cumsum(f)/SR) + .5*sweep_bp(noise(n, 5), 400, 6000); x *= (t/t[-1])**2; return x/np.abs(x).max()
    if kind == 'glitch':
        n = int(.3*SR); x = noise(n, 6); m = (np.floor(np.arange(n)/(SR*.02)) % 2); x = x*m*np.sign(np.sin(2*np.pi*180*np.arange(n)/SR)); return .5*x*env(n, .001, .15)
    raise ValueError(kind)
def music(dur, bpm):
    n = int(dur*SR); out = np.zeros(n); beat = 60/bpm; t = np.arange(n)/SR
    chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]]  # Am F C G
    bar = 4*beat
    for i, ch in enumerate(chords*50):
        s = int(i*bar*SR)
        if s >= n: break
        e = min(n, int((i+1)*bar*SR)); tt = np.arange(e-s)/SR
        pad = sum(np.sin(2*np.pi*f*tt)+.3*np.sin(2*np.pi*2*f*tt) for f in ch)/len(ch)
        out[s:e] += .35*pad*np.minimum(1, tt/.4)*np.minimum(1, (bar-tt)/.3)
    out = lp(out, .08)
    k = 0
    while k*beat < dur:
        s = int(k*beat*SR); ln = int(.35*SR); seg = np.arange(min(ln, n-s))/SR
        out[s:s+len(seg)] += .9*np.sin(2*np.pi*(55*np.exp(-seg*12)+42)*seg)*np.exp(-seg*9)
        h = int((k+.5)*beat*SR)
        if h < n: hl = min(int(.04*SR), n-h); out[h:h+hl] += .18*noise(hl, k)*np.exp(-np.arange(hl)/(SR*.01))
        k += 1
    fade = np.minimum(1, t/1.0)*np.minimum(1, (dur-t)/1.2); return out*fade/np.abs(out).max()
def main():
    name, pal = sys.argv[1], sys.argv[2]
    cfg = json.load(open(f'videos/{name}.sfx.json', encoding='utf-8'))
    dur = cfg['duration']; n = int(dur*SR)
    if cfg.get('style') == 'drive':
        import music2; mix = cfg.get('music', .3)*music2.music(dur, cfg.get('bpm', 120))
    else:
        mix = cfg.get('music', .22)*music(dur, cfg.get('bpm', 112))
    cache = {}
    for c in cfg['cues']:
        k = c['s']; cache.setdefault(k, sfx(k)); x = cache[k]*c.get('v', .8)*cfg.get('sfx', 1.0)
        s = int(c['t']*SR) - (int(.3*SR) if k == 'whoosh' else int(1.1*SR) if k == 'riser' else 0)
        s = max(0, s); e = min(n, s+len(x)); mix[s:e] += x[:e-s]
    mix = np.tanh(mix*1.1)*.89
    pcm = (mix*32767).astype(np.int16)
    w = wave.open(f'out/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
    src = cfg.get('video', f'out/{name}-{pal}.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-i', f'out/{name}.wav', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', f'out/{name}-{pal}-sound.mp4'], check=True)
    print('ok', f'out/{name}-{pal}-sound.mp4')
if __name__ == '__main__': main()
