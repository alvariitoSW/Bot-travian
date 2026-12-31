"""Los sonidos de la lid: de tomas CC0 a datos/lid-son.bin + lid-son.json, con el mismo molde que son.bin.
   python3 nosala/horno/lid/sonido/hornea.py carpeta_de_tomas [carpeta para oírlos sueltos en wav] [solo,estos]
carpeta_de_tomas: donde se bajan las grabaciones originales y las fichas de FSD50K (se bajan solas si faltan). Necesita numpy, scipy y ffmpeg.
Cada toma se comprueba contra su ficha: si no es CC0, se para. Autores y enlaces: FUENTES.md, que escribe este mismo guion.
Trato: nada de agudos que duren (de 2,5 a 8 kHz solo pasa el primer instante y bajo), golpes con el filo redondeado, colas cortas: un escudo lo sujeta un brazo, no cuelga de un hilo."""
import sys, json, csv, os, re, pathlib, tempfile, urllib.request
AQUI = pathlib.Path(__file__).resolve(); RAIZ = AQUI.parents[4]; sys.path.insert(0, str(RAIZ / 'nosala/horno/sonido'))
from taller import *
from scipy.signal import fftconvolve
from concurrent.futures import ThreadPoolExecutor
TOMAS = pathlib.Path(sys.argv[1]); WAV = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None; SOLO = sys.argv[3].split(',') if len(sys.argv) > 3 else None
HF = 'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main'; FI, USA, CACHE, AHORA = {}, {}, {}, ''
for p in ('dev', 'eval'):
    f = TOMAS / f'{p}_clips_info_FSD50K.json'
    if not f.exists(): urllib.request.urlretrieve(f'{HF}/metadata/{f.name}', f)
    for k, v in json.load(open(f)).items(): FI[k] = dict(v, parte=p)
def toma(i):
    """la grabación entera, en mono y a 48 kHz"""
    i = str(i); assert 'publicdomain/zero' in FI[i]['license'], i + ' no es CC0'; USA.setdefault(i, set()).add(AHORA)
    if i not in CACHE:
        f = TOMAS / f'orig/{i}.wav'; f.parent.mkdir(exist_ok=True)
        if not f.exists(): subprocess.run(['curl', '-sfL', '--retry', '4', '-m', '120', '-o', str(f), f"{HF}/clips/{FI[i]['parte']}/{i}.wav"], check=True)
        b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; CACHE[i] = np.frombuffer(b, np.float32).astype(float)
    return CACHE[i]
def corta(i, t, d, k=1., pre=.004, um=.14, busca=.16):
    """un golpe suelto: desde justo antes del ataque que hay cerca de t, d segundos (ya a la velocidad k)"""
    x = toma(i); a = max(0, int((t - .05) * SR)); v = abs(x[a:int((t + busca) * SR)]); j = int(np.argmax(v > um * v.max())); s = max(0, a + j - int(pre * SR)); y = x[s:s + int(d * k * SR)].copy(); return tope(tono(y, k) if k != 1 else y)
def tramo(i, a, b, k=1.):
    y = toma(i)[int(a * SR):int(b * SR)].copy(); return tope(tono(y, k) if k != 1 else y)
def muere(x, tau, desde=0., suelo=0.):
    """la mano que apaga el metal: cola que se va en tau segundos"""
    t = np.arange(len(x)) / SR; return x * (suelo + (1 - suelo) * np.exp(-np.maximum(t - desde, 0) / tau))
def lp1(x, b): return sosfilt(butter(1, b, 'lp', fs=SR, output='sos'), x)
def cae_(x, b, a=None):
    """agudos que caen despacio desde b (como a través de la madera, el casco o el aire)"""
    if a: x = pasa(x, a)
    return pasa(lp1(x, b), None, b * 2.4)
def filo(x, tope_=.45, tr=.0018, tl=.03):
    """redondea el chasquido del ataque: hasta 7 dB menos en los primeros milisegundos"""
    f = lambda t: np.sqrt(np.maximum(1e-12, lp1(x * x, 1 / (2 * np.pi * t)))); g = np.clip((1.3 * f(tl) + 1e-4) / (f(tr) + 1e-4), tope_, 1); return x * sosfiltfilt(butter(1, 180, 'lp', fs=SR, output='sos'), g)
def aprieta(x, k=2.4):
    """dobla la punta en vez de recortarla: más presencia con menos pico, como lo oye quien está dentro"""
    return np.tanh(k * x / abs(x).max())
def amansa(x, dif=-13., gracia=.03, a=2300, b=9500, pico_=7.):
    """lo que chirría: de a a b no puede pasar de dif dB por debajo del cuerpo (150-2000 Hz), salvo el primer instante; y ningún tono suelto sobresale de sus vecinos"""
    n, h = 1024, 256; w = np.sqrt(np.hanning(n + 1)[:n]); y = np.r_[np.zeros(n), x, np.zeros(2 * n)]; k = (len(y) - n) // h + 1; X = np.fft.rfft(np.lib.stride_tricks.sliding_window_view(y, n)[::h][:k] * w, axis=1); f = np.fft.rfftfreq(n, 1 / SR); P = abs(X) ** 2 + 1e-14
    al, cu = (f >= a) & (f <= b), (f > 150) & (f < 2000); E = P[:, cu].sum(1); m = np.maximum.accumulate(E[::-1])[::-1]; E = np.maximum(E, m * .25); H = P[:, al].sum(1); t = (np.arange(k) * h - n + n / 2) / SR
    t0 = t[np.argmax(E > .05 * E.max())]; per = dif + 7 * np.exp(-np.maximum(t - t0, 0) / max(gracia, .001)); g = np.minimum(1, np.sqrt(E * 10 ** (per / 10) / H)); G = np.ones_like(P); sube = 1 / (1 + np.exp(-(np.log2(np.maximum(f, 1) / a)) / .12)); G *= 1 - sube[None] * (1 - g[:, None])
    Q = np.lib.stride_tricks.sliding_window_view(np.pad(P, ((0, 0), (10, 10)), 'edge'), 21, axis=1); med = np.median(Q, axis=2); s = np.sqrt(np.minimum(1, med * 10 ** (pico_ / 10) / P)); G *= np.where(f[None] > 1500, s, 1); X *= G; Y = np.fft.irfft(X, n, axis=1) * w * .5; o = np.zeros(len(y))
    for i in range(k): o[i * h:i * h + n] += Y[i]
    return o[n:n + len(x)]
def casco(x, k=1.):
    """tu propia voz y tu aliento dentro del bronce: cajón hacia 420 y 900 Hz, rebote de un palmo, sin aire"""
    N = len(x); y = np.r_[x, np.zeros(2400)]; F = np.fft.rfft(y); f = np.fft.rfftfreq(len(y), 1 / SR); F *= .5 + .95 * k * pico(f, 430, .42) + .55 * k * pico(f, 940, .30); y = np.fft.irfft(F, len(y)); z = y.copy()
    for ms, g in ((1.05, .34), (1.7, -.22), (2.6, .15)): j = int(ms * SR / 1000); z[j:] += k * g * y[:-j]
    return cae_(z, 1500, 110)[:N + 1200]
def lejos(r, x, d=1.):
    """a treinta metros y con niebla: sin graves de cerca, sin agudos, y detrás el eco blando del llano"""
    y = pasa(lp1(x, 1500 / d), 130, 2600 / d); n = int(.5 * SR); h = r.standard_normal(n) * np.exp(-np.arange(n) / n * 5) * np.minimum(1, np.arange(n) / (.15 * n)); return suma((y, 1, 0), (tope(fftconvolve(y, pasa(h, 200, 1100))) * abs(y).max(), .20 + .12 * d, .05 + .05 * r.random()))
S = {}
def son(n, lufs=-20, k=40, pic=-3, entra=.0012, sale=.05, u=.003, lazo=False):
    def d(f):
        global AHORA
        if SOLO and n not in SOLO: return f
        AHORA = n; X = f(); S[n] = dict(x=[iguala(x if lazo else cierra(x, entra=entra, sale=sale, u=u), lufs, pic) for x in X], k=k, lazo=lazo); print(n, len(X), flush=True); return f
    return d

# ---------------------------------------------------------------- hierro, bronce y madera
CHOQUE = ['326800', '326848', '326838', '326841', '326782', '326850']; TAPA = ['33919', '33921', '33926', '33925']; MADERA = (.14, .81, 1.47, 2.12, 2.77, 3.38, 4.03, 4.66); CHAPA = (.23, .74, 1.22, 1.69, 2.12, 2.57, 3.04, 3.53, 3.96, 4.45, 4.9)
@son('escudo', -17, 48, -2)
def _(): # su golpe en TU escudo, oído desde detrás: madera que retumba en el brazo, bronce que contesta y el filo que muerde
    o = []
    for i in range(6):
        r = azar(20 + i); ma = muere(corta('386226', 0, .8, .56 + .05 * r.random(), um=.3), .16); mb = muere(corta('154465', MADERA[i], .45, .50 + .04 * i % .12, um=.3), .11); br = muere(corta(TAPA[i % 3], 0, 1.1, [.78, .86, .70][i % 3] + .06 * r.random()), .15 + .05 * r.random()); ba = muere(corta('340533', CHAPA[i], .4, .72), .09)
        fi = muere(corta(CHOQUE[i], 0, .4, .50 + .06 * r.random()), .045); hu = modos(.5, [(66 + 5 * i % 13, 1, .22), (118 + 7 * r.random(), .55, .15), (176, .3, .1)]); cu = corta('396429', .45, .25, .8)
        mc = muere(corta('154465', MADERA[7 - i], .3, .88 + .1 * r.random(), um=.3), .06)
        x = suma((cae_(ma, 1700, 90), 1, 0), (cae_(mb, 1500, 90), .8, .003), (cae_(mc, 1700, 260), .75, 0), (cae_(br, 1800, 330), .85, .001), (cae_(ba, 1700, 200), .75, .001), (cae_(fi, 1900, 300), .50, 0), (hu, .36, .002), (cae_(cu, 900, 150), .10, .05)); o.append(amansa(aprieta(filo(x), 3), -14))
    return o
@son('bronce', -19, 44)
def _(): # tu hierro en SU escudo: más chapa y menos retumbo; está delante, no en tu brazo
    o = []
    for i in range(6):
        r = azar(40 + i); br = muere(corta(['164573', '33931', '164581', '164573', '33931', '164581'][i], [.2, .01, .12][i % 3], .6, [.55, .52, .62, .62, .60, .54][i]), .10); ta = muere(corta(TAPA[(i + 1) % 4], 0, .9, 1. + .12 * r.random()), .13); ba = muere(corta('340496', [.53, 1.08, 1.65, 2.21, 2.9, 3.44][i], .45, .80), .10); fi = muere(corta(CHOQUE[(i + 2) % 6], 0, .5, .56 + .06 * r.random()), .07); ma = muere(corta('154465', MADERA[7 - i], .4, .72), .08)
        x = suma((cae_(br, 1700, 170), .55, 0), (cae_(ta, 1700, 180), .60, .001), (cae_(ba, 1700, 150), .62, 0), (cae_(fi, 2300, 350), .62, 0), (cae_(ma, 1300), .62, .002)); o.append(amansa(aprieta(filo(x)), -14))
    return o
@son('hierro', -20, 44)
def _(): # hoja contra hoja: grave para ser hierro, como si pesara; el canto se apaga enseguida
    o = []
    for i in range(6):
        r = azar(60 + i); a = muere(corta(CHOQUE[i], 0, .8, .46 + .07 * r.random()), .13); b = muere(corta('340493', [.23, .81, 1.4, 2.02, 2.6, 3.15][i], .5, .62), .09); c = muere(corta(['118796', '118799'][i % 2], .09 - .08 * (i % 2), .8, .42 + .03 * r.random()), .11); go = modos(.25, [(150 + 20 * r.random(), 1, .07), (310, .5, .05)])
        x = suma((cae_(a, 2100, 260), .8, 0), (cae_(b, 1800, 180), .7, .001), (cae_(c, 2000, 300), .30, .002), (go, .35, 0)); o.append(amansa(aprieta(filo(x)), -12, .04, pico_=5))
    return o
@son('roza', -26, 36, entra=.02, sale=.08)
def _(): # hoja que resbala por el bronce
    o = []
    for i in range(3):
        r = azar(80 + i); a, b = [(.3, .75), (.95, 1.38), (1.5, 2.0)][i]; x = cae_(tramo('405761', a, b, .62), 1500, 300); t = np.arange(len(x)) / SR; z = forma(r, len(x) / SR, lambda t, f: pico(f, 1500 - 700 * t, .35) + .6 * pico(f, 760, .4), 512); n = min(len(x), len(z)); x = tope(x[:n]) * .6 + tope(z[:n]) * .5 * (.6 + .4 * vaiven(r, t[:n], .02)); o.append(amansa(x * np.sin(np.linspace(0, np.pi, n)) ** .7, -14))
    return o
@son('escudazo', -18, 44, -2)
def _(): # escudo contra escudo con todo el cuerpo detrás
    o = []
    for i in range(4):
        r = azar(90 + i); a = muere(corta('400866', [0, 1.73, 5.27, 7.12][i], .6, .86, um=.1), .16); b = muere(corta('154465', MADERA[i + 2], .5, .46), .13); c = muere(corta(TAPA[i % 3], 0, .8, .64 + .05 * r.random()), .12); d = corta('396429', .45, .5, .78); hu = modos(.4, [(58 + 4 * i, 1, .2), (104, .5, .14)])
        e = muere(corta('154465', MADERA[i], .35, .74), .08); x = suma((cae_(a, 1500, 110), .8, 0), (cae_(b, 1400, 90), .8, .004), (cae_(e, 1500, 220), .8, .002), (cae_(c, 1500, 240), .7, .003), (cae_(d, 1300, 160), .24, .02), (hu, .34, 0)); o.append(amansa(aprieta(filo(x), 3), -16))
    return o
@son('maza', -17, 44, -2, sale=.6, u=.0015)
def _(): # la maza en el casco: no se oye, se siente. Golpe sordo, bronce por dentro y un fondo que se queda
    o = []
    for i in range(2):
        g = tramo('375533', .05, 3., .80 + .06 * i); g = g * np.minimum(1, np.arange(len(g)) / (.05 * SR)); a = muere(corta(TAPA[i], 0, 2.4, .52 + .05 * i), .5, .05); b = muere(corta('400866', [1.73, 5.27][i], .6, .6, um=.1), .14); c = muere(corta('416890', .09, .2, .62), .04); d = muere(corta('348243', 0, .4, .8), .12); hu = modos(1.2, [(52, 1, .5), (92, .8, .4), (139, .45, .3)])
        m = muere(corta('154465', MADERA[i], .3, .6), .07); x = suma((pasa(b, 60, 1100), .9, 0), (pasa(d, None, 1000), .6, 0), (cae_(c, 1400, 150), .6, 0), (cae_(m, 1300, 200), .6, 0), (pasa(a, 160, 1000), .95, .002), (hu, .45, 0), (muere(pasa(g, 110, 520), .9), .5, .04)); o.append(amansa(filo(x), -22))
    return o

# ---------------------------------------------------------------- aire, carne y cuerpos
@son('aire', -25, 36, entra=.02, sale=.09)
def _(): # la hoja que pasa
    L = [('60004', 0, .38, .74), ('59992', 0, .40, .70), ('60024', .02, .5, .80), ('367182', .08, .45, 1.12), ('268227', .33, .85, .78), ('390775', .18, .45, .9)]; return [amansa(cae_(tramo(i, a, b, k), 1500, 150 if i != '390775' else 90), -12) for i, a, b, k in L]
@son('peso', -23, 36, entra=.04, sale=.12)
def _(): # un golpe cargado o la maza: el aire se aparta
    return [amansa(cae_(suma((tramo('367182', .06, .5, k), 1, 0), (cae_(tramo('268227', .33, .85, k * .62), 900, 260), .8, .03), (cae_(tramo('60024', .02, .5, k * .62), 1000, 200), .8, .04)), 1200, 110), -18) for k in (.72, .64)]
@son('carne', -20, 40)
def _(): # tela, cuero y lo de debajo. Sordo y corto, sin recrearse
    o = []
    for i in range(5):
        a = muere(corta('413292', [.58, 3.4, 4.88, 7.28, 9.38][i], .25, .62), .06); b = muere(corta(['348243', '348244'][i % 2], 0, .3, .9 + .06 * i), .08); c = muere(corta(['360942', '361030'][i % 2], 0, .35, .62 + .05 * i), .09); d = muere(corta('259559', [.21, 1.06, 1.85, 2.55, 3.35][i], .2, .45), .03)
        x = suma((cae_(a, 1500, 150), .95, 0), (pasa(b, 90, 1400), .55, 0), (cae_(c, 1400, 220), .62, .012), (cae_(d, 1500, 200), .22, 0)); o.append(amansa(aprieta(filo(x)), -15))
    return o
FANGO = ((.0, .33), (.95, 1.3), (1.98, 2.45), (3.14, 3.4), (3.86, 4.3), (4.95, 5.5))
def fango(i, k, b=1500): a, z = FANGO[i % 6]; return cae_(tramo('30934', a, z, k), b, 90)
@son('cae', -19, 40, sale=.15)
def _(): # un cuerpo con armas que da en el barro
    o = []
    for i, (n, t) in enumerate((('346692', .0), ('346694', .0), ('187136', .37), ('346695', .0))):
        r = azar(120 + i); y = toma(n); t = t or np.argmax(abs(y) > .25 * abs(y).max()) / SR; a = muere(corta(n, t, 1., .84), .3); b = muere(corta('389665', .5, .6, .8), .16); f = fango(i, .74); h = muere(corta('340533', CHAPA[i + 3], .4, .8), .09); q = muere(corta('340534', .14, .3, .7), .09); hu = modos(.4, [(56, 1, .2), (97, .5, .15)])
        x = suma((cae_(a, 1500, 110), .95, 0), (pasa(b, 80, 1200), .6, 0), (f, .9, .02), (cae_(h, 1400, 260), .34, .05), (cae_(q, 1300, 300), .16, .09 + .05 * r.random()), (hu, .22, 0)); o.append(amansa(aprieta(filo(x)), -16))
    return o
@son('barro', -24, 36, entra=.006, sale=.08)
def _(): # el pie entra, y al salir el barro lo chupa
    o = []
    for i in range(6):
        r = azar(140 + i); f = fango(i, [.86, .92, .80, .95, .84, .78][i], 1400); g = muere(corta('422751', .07, .3, .7), .06); x = suma((f, .75, .01), (pasa(g, 50, 700), .6, 0), (muere(fango(i + 2, 1.15, 1200)[:int(.12 * SR)], .05), .16, .24 + .05 * r.random())); o.append(amansa(filo(x), -14))
    return o
@son('charco', -24, 36, entra=.006, sale=.1)
def _(): # el pie en el agua: chapoteo y goteo, con el barro debajo
    o = []
    for i in range(5):
        r = azar(160 + i); n = ['166966', '166969', '166961'][i % 3]; a = tramo(n, .0, .5, [.62, .72, .66, .55, .80][i]); d = .5; m = 70; bu = tope(burbujas(r, d, np.sort(np.clip(r.gamma(2, .07, m), 0, d - .1)), r.uniform(.0016, .0052, m))); fo = tope(forma(r, d, lambda t, f: np.exp(-((t - .05) / .07) ** 2) * pico(f, 700 - 500 * t, .8) + .4 * np.exp(-((t - .16) / .1) ** 2) * pico(f, 1500, .6)))
        x = suma((cae_(a, 1500, 160), .6, 0), (cae_(bu, 1700, 250), .22, .01), (fo, .6, 0), (fango(i, .8, 1000), .35, .005)); o.append(amansa(filo(x), -13))
    return o
@son('rueda', -21, 40, sale=.3)
def _(): # el casco cae al barro, bota sordo, rueda media vuelta y se queda
    o = []
    for i in range(2):
        r = azar(180 + i); c = [(fango(i, .8), .5, 0), (muere(cae_(corta(TAPA[1 + i], 0, .8, .92), 1500, 170), .10), .75, 0), (muere(cae_(corta('340533', CHAPA[i], .4, .9), 1400, 140), .08), .5, 0)]; t = .30
        for j in range(5): c.append((muere(cae_(corta(TAPA[(j + i) % 4], 0, .5, 1. + .1 * r.random()), 1300, 200), .06), .42 * .68 ** j, t)); c.append((fango(j, 1.05, 900)[:int(.16 * SR)], .22 * .7 ** j, t)); t += (.26 - .028 * j) * (.85 + .3 * r.random())
        y = cae_(tramo('405761', .4, 1.7, .60 + .05 * i), 1100, 260); T = np.arange(len(y)) / SR; c.append((y * np.exp(-T / .55) * np.minimum(1, T / .15), .20, .22)); o.append(amansa(filo(suma(*c)), -15))
    return o
@son('recoge', -23, 36, entra=.01, sale=.1)
def _(): # la espada que sale del barro
    o = []
    for i in range(2):
        a = fango([2, 5][i], .68, 1200); b = tramo('405761', [.3, 1.1][i], [.95, 1.8][i], .72); b = cae_(b, 1300, 350) * np.sin(np.linspace(0, np.pi, len(b))); o.append(amansa(suma((a, .8, 0), (b, .16, .26), (fango([4, 1][i], 1.0, 1300)[:int(.2 * SR)], .35, .42)), -14))
    return o
@son('arreo', -31, 32, entra=.02, sale=.1)
def _(): # correas, tela y coraza al moverse
    return [amansa(cae_(suma((tramo('396429', a, b, k), .8, 0), (muere(corta('340534', .14, .28, .6), .08), .16, .05)), 1200, 140), -14) for a, b, k in ((.36, .72, .8), (.78, 1.15, .74), (1.38, 1.7, .8))]

# ---------------------------------------------------------------- alientos y voces (sin palabras)
def voz(i, a, b, k, techo=2000): return amansa(filo(cae_(tramo(i, a, b, k), techo, 95), .6), -13, .05)
@son('espira', -27, 36, entra=.05, sale=.12)
def _(): # tú, dentro del casco: el aire que sale…
    return [amansa(casco(tramo('202271', a, b, .90)), -17) for a, b in ((.62, 1.12), (2.16, 2.70), (3.88, 4.42), (5.25, 5.80), (7.80, 8.42))]
@son('aspira', -30, 36, entra=.07, sale=.10)
def _(): # … y el que entra
    return [amansa(casco(tramo('434548', a, b, k)), -15) for a, b, k in ((.40, .62, .62), (1.12, 1.40, .66), (2.56, 2.84, .64), (4.18, 4.44, .62), (6.96, 7.22, .66))]
@son('esfuerzo', -23, 40, entra=.006, sale=.08)
def _(): # tú, al pegar
    return [amansa(casco(voz('218895', a, b, .90), .7), -14) for a, b in ((1.18, 1.62), (2.60, 3.0), (4.16, 4.55), (5.76, 6.12), (6.94, 7.34), (8.28, 8.70))]
@son('quejido', -21, 40, entra=.008, sale=.12)
def _(): # tú, cuando te dan
    return [amansa(casco(voz('218894', a, b, k), .7), -14) for a, b, k in ((4.05, 4.60, .92), (.0, .60, .94), (10.52, 11.25, .92), (6.05, 6.70, .90))]
@son('ahogo', -23, 40, entra=.02, sale=.2)
def _(): # vuelves en ti: una bocanada, y el aire que se escapa roto
    return [amansa(casco(suma((voz('344407', .14, .46, .78), .8, 0), (tramo('202271', a, b, .84), .6, .62)), .5), -15) for a, b in ((.62, 1.25), (5.25, 5.85))]
@son('rival_e', -21, 40, entra=.006, sale=.08)
def _(): # él, al pegar
    return [voz('427972', a, b, k, 1900) for a, b, k in ((.55, 1.0, .86), (2.0, 2.4, .88), (3.24, 3.65, .84), (5.62, 5.98, .88), (6.80, 7.30, .84), (9.10, 9.65, .86))]
@son('rival_q', -21, 40, entra=.006, sale=.10)
def _(): # él, cuando le dan
    return [voz('128227', a, b, k, 1900) for a, b, k in ((0., .45, .92), (2.15, 2.62, .90), (4.12, 4.50, .92), (5.60, 6.05, .90), (8.74, 9.25, .90))]
@son('rival_m', -20, 40, entra=.01, sale=.25)
def _(): # él, al caer: se le va el aire
    return [voz('256603', .25, .95, .84, 1700), voz('345450', .06, 1.3, .80, 1500), voz('256603', 6.95, 7.60, .82, 1700)]
@son('resopla', -27, 36, entra=.03, sale=.12)
def _(): # él, que respira fuerte antes de entrar
    return [amansa(cae_(suma((tramo('202271', a, b, .76), 1, 0), (cae_(tramo('386573', c, c + .30, .84), 900, 120), .35, .02)), 1500, 160), -14) for a, b, c in ((2.16, 2.62, .34), (3.88, 4.36, 2.0), (7.80, 8.30, 3.6), (.62, 1.05, 4.4))]
@son('reta', -20, 40, entra=.02, sale=.25)
def _(): # él, que te reta: un grito sin palabra
    return [suma((voz('249791', .42, 1.35, k, 1500), 1, 0), (voz('427972', 9.1, 9.65, .72, 1300), .5, .0), (voz('249791', .60, 1.45, k * .985, 1200), .35, .02)) for k in (.74, .66)]

# ---------------------------------------------------------------- el cuerpo por dentro
@son('corazon', -20, 32, sale=.08)
def _():
    o = []
    for i in range(2):
        r = azar(200 + i); d = lambda q, f, a: modos(.32, [(f, 1, a), (f * 1.62, .5, a * .7), (f * 2.6, .28, a * .45)]) * np.minimum(1, eje(.32) / .012); x = suma((d(0, 54 + i, .20), 1, 0), (d(0, 66 + i, .13), .62, .27)); y = np.tanh(x * 3.2); o.append(pasa(suma((y, .6, 0), (pasa(y * abs(y), 110, 420), 1.6, 0)), 40, 420))
    return o
@son('zumbido', -24, 28, lazo=True)
def _(): # oídos tapados: grave, como tener la cabeza dentro del agua. Nada de pitido
    r = azar(210); D = 8.; t = eje(D + 2); y = sum(a * np.sin(2 * np.pi * f * t + p) * (.6 + .4 * np.sin(2 * np.pi * t * q + p)) for f, a, p, q in ((87, 1, 0, .25), (88.25, .7, 1, .125), (131, .5, 2, .375), (174.5, .55, .5, .25), (219, .34, 3, .5), (263, .16, 1, .375)))
    n = forma(r, D + 2, lambda t, f: banda(f, 80, 330, .4) * (.5 + .5 * vaiven(r, t[:, 0], .7))[:, None]); return [bucle(pasa(uno(y) + .7 * uno(n), 45, 420), D, 2)]

# ---------------------------------------------------------------- la batalla de lejos: tres lechos de largos distintos, para que no se repita
def reparte(r, D, L, cada, d=(.8, 1.5), v=(.25, 1)):
    """echa golpes de L al azar por un lecho que da la vuelta"""
    y = np.zeros(int(D * SR)); t = 0.
    while t < D:
        x = L[r.integers(len(L))]; x = lejos(r, tono(x, .86 + .26 * r.random()), d[0] + (d[1] - d[0]) * r.random()); g = v[0] + (v[1] - v[0]) * r.random() ** 2; i = (int(t * SR) + np.arange(len(x))) % len(y); np.add.at(y, i, x * g); t += r.exponential(cada) * (.35 if r.random() < .35 else 1.2) + .05
    return y
def redondo(f, y): n = len(y); return f(np.r_[y, y, y])[n:2 * n] # un filtro por un lecho que da la vuelta, sin costura
def cola_(y): p = int(COLCHON * SR); return np.r_[y[-p:], y, y[:p]]
@son('lid_golpes', -26, 28, lazo=True)
def _(): # hierro, escudos y cuerpos, sueltos y a rachas
    r = azar(300); D = 13.; h = [muere(corta(i, 0, .5, .60), .10) for i in CHOQUE[:4]]; e = [muere(corta('340533', t, .4, .85), .10) for t in CHAPA[:5]] + [muere(corta(i, 0, .6, .95), .10) for i in TAPA[:3]]; m = [muere(corta('154465', t, .35, .62), .10) for t in MADERA[:4]]; c = [muere(corta('346692', 0, .7, .85), .2)]
    y = uno(reparte(r, D, h, .62)) * .55 + uno(reparte(r, D, e, .55)) * 1. + uno(reparte(r, D, m, .5)) * .8 + uno(reparte(r, D, c, 2.6)) * .4; return [cola_(redondo(lambda q: amansa(q, -17, 0), y))]
@son('lid_voces', -26, 28, lazo=True)
def _(): # hombres que gritan y se esfuerzan, ninguno dice nada: la multitud va hecha añicos y barajada
    r = azar(310); D = 17.; x = toma('316640'); g = int(.19 * SR); y = np.zeros(int(D * SR)); w = np.hanning(g)
    for _ in range(int(D / .035)): a = r.integers(0, len(x) - g); q = tono(x[a:a + g][::r.choice((1, -1))] * w, .72 + .2 * r.random()); i = (r.integers(len(y)) + np.arange(len(q))) % len(y); np.add.at(y, i, q)
    t = eje(D); va = vaiven(r, t, 1.9); c = int(2 * SR); va[-c:] = va[-c:] * np.linspace(1, 0, c) + va[0] * np.linspace(0, 1, c); y = redondo(lambda q: pasa(lp1(q, 900), 170, 1700), y) * (.55 + .6 * va); G = [tramo(i, a, b, .84) for i, a, b in (('249791', .42, 1.5), ('274510', .1, 1.75), ('50924', 0, .36), ('222589', 0, 1.2), ('161340', 0, .6), ('218895', 1.18, 1.62), ('218895', 5.76, 6.12), ('427972', 6.8, 7.3), ('427972', 9.1, 9.65), ('128227', 2.15, 2.62), ('128227', 8.74, 9.25), ('218894', 10.52, 11.25))]
    G = [q * np.minimum(1, np.minimum(np.arange(len(q)), np.arange(len(q))[::-1]) / (.03 * SR)) for q in G]; z = reparte(r, D, G, .75, (.9, 1.7), (.2, 1)); return [cola_(redondo(lambda q: amansa(q, -18, 0), uno(y) * .75 + uno(z)))]
@son('lid_mar', -27, 26, lazo=True)
def _(): # la marea que se fue y vuelve: toma de verdad, sin silbido
    x = pasa(lp1(toma('77468')[SR:], 1100), 70, 2600); n = min(len(x), int(17.5 * SR)); return [bucle(amansa(x[:n], -16, 0), min(15., n / SR - 2.2), 2)]

# ---------------------------------------------------------------- empaquetar
if __name__ == '__main__':
    if WAV:
        import wave; WAV.mkdir(exist_ok=True)
        for n, s in S.items():
            for i, x in enumerate(s['x']):
                w = wave.open(str(WAV / f'{n}-{i}.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
    if not SOLO:
        B, ind, D = b'', {}, RAIZ / 'nosala/datos'
        with tempfile.TemporaryDirectory() as tm:
            W = [(n, i, x, s['k']) for n, s in S.items() for i, x in enumerate(s['x'])]
            def uno_(w): p = pathlib.Path(tm) / f'{w[0]}{w[1]}.ogg'; opus(w[2], p, w[3]); return p.read_bytes()
            with ThreadPoolExecutor(3) as e: R = list(e.map(uno_, W))
        for (n, i, x, k), b in zip(W, R):
            q = ind.setdefault(n, dict(m=[])); q['m'].append([len(B), len(b)]); B += b
            if S[n]['lazo']: q['lazo'] = [COLCHON, round(len(x) / SR - COLCHON, 5)]
        (D / 'lid-son.bin').write_bytes(B); (D / 'lid-son.json').write_text(json.dumps(dict(v=1, s=ind), separators=(',', ':'))); print('total', round(len(B) / 1024), 'KB,', len(W), 'muestras')
        T = ['# De quién son los sonidos de la lid', '', 'Grabaciones de Freesound recogidas por la colección FSD50K (E. Fonseca, X. Favory, J. Pons, F. Font y X. Serra; la colección, CC BY 4.0). Cada toma de esta lista es **CC0 1.0** según su ficha, comprobada una a una al hornear. No obligan a citar: se cita por gratitud. Cortadas, mezcladas y suavizadas para Nosala; el corazón, el zumbido y parte del agua son nuestros, calculados.', '', '| Autor | Título | Identificador | Dónde suena |', '|---|---|---|---|']
        for i in sorted(USA, key=int): T.append(f"| {FI[i]['uploader']} | [{FI[i]['title'].replace('|', '/')}](https://freesound.org/s/{i}/) | {i} | {', '.join(sorted(USA[i]))} |")
        (AQUI.parent / 'FUENTES.md').write_text('\n'.join(T) + '\n')
