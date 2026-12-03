"""music2.py - מוזיקת רקע טכנולוגית אנרגטית (מסונתזת, בלי זכויות יוצרים).
style 'drive': 120BPM, kick 4/4 עם sidechain על הפד, בס אופבית, היי-האטס 16, ארפג'יו פלאק, מעברים כל 8 תיבות."""
import numpy as np
SR = 44100
def _lp(x, a):
    from scipy.signal import lfilter
    return lfilter([a], [1, a-1], x)
def _hp(x, a):
    return x - _lp(x, a)
def _env(n, a, d):
    t = np.arange(n)/SR; return np.minimum(1, t/max(a, 1e-4))*np.exp(-t/d)
def music(dur, bpm=120, seed=1, intensity=1.0):
    rng = np.random.default_rng(seed); n = int(dur*SR); out = np.zeros(n)
    beat = 60/bpm; step = beat/4; t = np.arange(n)/SR
    prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (60, [60, 64, 67]), (55, [55, 59, 62])]  # Am F C G
    f = lambda m: 440*2**((m-69)/12)
    bar = 4*beat
    # sidechain envelope
    sc = np.ones(n)
    k = 0
    while k*beat < dur:
        s = int(k*beat*SR); L = min(int(beat*SR), n-s); tt = np.arange(L)/SR
        sc[s:s+L] = 1 - .75*np.exp(-tt/.09)
        k += 1
    pad = np.zeros(n); bass = np.zeros(n); arp = np.zeros(n)
    i = 0
    while i*bar < dur:
        root, ch = prog[i % 4]; s = int(i*bar*SR); e = min(n, int((i+1)*bar*SR)); tt = np.arange(e-s)/SR
        for m in ch:  # supersaw-ish pad
            for det in (-.08, 0, .08):
                ph = 2*np.pi*f(m+det+12)*tt
                pad[s:e] += .12*(2*((ph/(2*np.pi)) % 1)-1)
        # offbeat bass (8ths on the "and")
        for b in range(8):
            if b % 2 == 0: continue
            bs = s+int(b*beat/2*SR); L = min(int(beat/2*SR*.9), n-bs)
            if L <= 0: continue
            tb = np.arange(L)/SR
            bass[bs:bs+L] += np.tanh(2.2*np.sin(2*np.pi*f(root-24)*tb))*_env(L, .004, .18)
        # arp 16ths
        notes = [ch[0]+12, ch[1]+12, ch[2]+12, ch[1]+24]
        for st in range(16):
            ss = s+int(st*step*SR); L = min(int(step*SR*.95), n-ss)
            if L <= 0: continue
            ta = np.arange(L)/SR; m = notes[st % 4]
            arp[ss:ss+L] += (np.sin(2*np.pi*f(m)*ta)+.4*np.sin(2*np.pi*2*f(m)*ta))*_env(L, .002, .07)
        i += 1
    pad = _lp(pad, .06)*sc; arp = _lp(arp, .35)*sc
    drums = np.zeros(n)
    k = 0
    while k*beat < dur:
        s = int(k*beat*SR); L = min(int(.3*SR), n-s); tk = np.arange(L)/SR
        drums[s:s+L] += .95*np.sin(2*np.pi*(48+110*np.exp(-tk*30))*tk)*np.exp(-tk*10)
        if k % 2 == 1:  # clap
            L2 = min(int(.15*SR), n-s); drums[s:s+L2] += .35*_hp(rng.standard_normal(L2), .3)*_env(L2, .001, .04)
        for h in range(4):  # hats
            hs = s+int(h*step*SR); L3 = min(int(.04*SR), n-hs)
            if L3 > 0: drums[hs:hs+L3] += (.13 if h % 2 else .07)*_hp(rng.standard_normal(L3), .6)*_env(L3, .0005, .012)
        k += 1
    mix = .55*pad + .55*bass + .32*arp*intensity + .8*drums
    fade = np.minimum(1, t/.6)*np.minimum(1, (dur-t)/1.0)
    mix = mix*fade; return mix/np.abs(mix).max()
