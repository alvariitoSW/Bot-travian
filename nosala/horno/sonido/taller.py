"""Herramientas para fabricar sonido con numpy: ruido con forma, granos de arena, burbujas, golpes, bucles y medida.
Todo a 48.000 muestras por segundo y en mono. Con la misma semilla sale siempre lo mismo."""
import subprocess, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, lfilter, resample
SR = 48000
azar = np.random.default_rng

# ---------- curvas ----------
def cam(t, *p):
    """Curva a tramos: cam(t, (0,0), (.1,1), (.5,0))"""
    a = np.array(p, float); return np.interp(t, a[:, 0], a[:, 1])
def pico(f, fc, ancho):
    """Joroba alrededor de fc; ancho en octavas"""
    return np.exp(-.5 * (np.log2(np.maximum(f, 1) / fc) / ancho) ** 2)
def banda(f, a, b, s=.35):
    """Deja pasar de a a b, con bordes suaves (s en octavas)"""
    l = np.log2(np.maximum(f, 1)); return 1 / (1 + np.exp(-(l - np.log2(a)) / s)) / (1 + np.exp((l - np.log2(b)) / s))
def vaiven(r, t, cada, suelo=0., techo=1.):
    """Sube y baja al azar, sin saltos: un valor nuevo cada «cada» segundos"""
    n = int(t[-1] / cada) + 4; v = r.random(n) * (techo - suelo) + suelo; x = t / cada; i = x.astype(int); u = x - i; u = u * u * (3 - 2 * u)
    return v[i] * (1 - u) + v[i + 1] * u
def eje(d): return np.arange(int(d * SR)) / SR

# ---------- materia prima ----------
def forma(r, d, E, n=1024):
    """Ruido blanco esculpido: E(t, f) dice cuánto suena cada tono en cada momento. Con n pequeña, más seco"""
    N = int(d * SR); h = n // 4; w = np.sqrt(.5 - .5 * np.cos(2 * np.pi * np.arange(n) / n)); x = r.standard_normal(N + 2 * n); k = (len(x) - n) // h
    X = np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, n)[::h][:k] * w, axis=1)
    t = ((np.arange(k) * h + n / 2 - n) / SR)[:, None]; f = np.fft.rfftfreq(n, 1 / SR)[None]
    Y = np.fft.irfft(X * E(np.clip(t, 0, d), f), n, axis=1) * w / 2; y = np.zeros(len(x))
    for i in range(k): y[i * h:i * h + n] += Y[i]
    return y[n:n + N]
def granos(r, d, dens, a, b, orden=2, cola=1.1):
    """Miles de choques diminutos (arena). dens = granos por segundo a lo largo del sonido; a..b = tono; cola = lo desiguales que son"""
    N = int(d * SR); q = r.random(N) < dens / SR; x = q * r.standard_normal(N) * np.exp(cola * r.standard_normal(N))
    return pasa(x, a, b, orden)
def burbujas(r, d, cuando, radio, amp=None, sube=.04):
    """Burbujas de agua: cada una es una campanita que se apaga y sube de tono (radio en metros; las chicas, agudas)"""
    y = np.zeros(int(d * SR) + SR // 2)
    for i, (t0, R) in enumerate(zip(cuando, radio)):
        f = 3 / R; c = .13 / R + .0072 * R ** -1.5; n = min(int(5 / c * SR), SR // 2); t = np.arange(n) / SR; s = sube * c * r.random()
        j = int(t0 * SR); y[j:j + n] += (amp[i] if amp is not None else (R / .003) ** 1.2) * np.sin(2 * np.pi * f * (1 + s * t) * t) * np.exp(-c * t) * np.minimum(1, t * f / 1.5)
    return y[:int(d * SR)]
def modos(d, L, t0=0):
    """Cuerpo que resuena al golpearlo: lista de (tono, fuerza, segundos que dura)"""
    t = eje(d) - t0; o = t >= 0; return sum(a * np.where(o, np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(t, 0) / k * 3), 0) for f, a, k in L)
def pasa(x, a=None, b=None, orden=2):
    if a: x = sosfilt(butter(orden, a, 'hp', fs=SR, output='sos'), x)
    if b and b < SR / 2: x = sosfilt(butter(orden, b, 'lp', fs=SR, output='sos'), x)
    return x

# ---------- grabaciones ----------
def graba(ruta):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ruta), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return ataca(np.frombuffer(b, np.float32).astype(float))
def tono(x, k):
    """Más grave (k<1) o más agudo (k>1), como una cinta a otra velocidad"""
    return resample(x, int(len(x) / k))
def ronco(r, x, hz, k=.5):
    """Raspa la voz: la hace vibrar deprisa y desigual, y la aprieta un poco"""
    t = np.arange(len(x)) / SR; f = hz * (1 + .25 * (vaiven(r, t, .05) - .5)); m = np.sin(2 * np.pi * np.cumsum(f) / SR)
    y = x / (abs(x).max() + 1e-9); return np.tanh(1.3 * y * (1 - k + k * (m * .5 + .5) * 1.6))

# ---------- montaje ----------
def suma(*p):
    """Mezcla capas: (sonido, volumen, segundo en que entra)"""
    N = max(len(x) + int(t * SR) for x, _, t in p); y = np.zeros(N)
    for x, v, t in p: i = int(t * SR); y[i:i + len(x)] += x * v
    return y
def uno(x): return x / (np.sqrt(np.mean(x ** 2)) + 1e-12)
def tope(x): return x / (abs(x).max() + 1e-12)
def eco(r, x, retardo, d, v, agudos=1800):
    """El rebote de la duna: tarda, llega borroso y sin agudos"""
    n = int(d * SR); h = r.standard_normal(n) * np.exp(-np.arange(n) / n * 5) * np.minimum(1, np.arange(n) / (.15 * n)); h = pasa(h, 200, agudos)
    return suma((x, 1, 0), (tope(np.convolve(x, h)) * abs(x).max(), v, retardo))
def ataca(x, u=.012):
    """Quita el silencio del principio"""
    i = np.argmax(abs(x) > u * abs(x).max()); return x[max(0, i - 40):]
def cierra(x, entra=.0003, sale=.03, u=.0025):
    """Sin corriente continua, sin silencio delante ni detrás y sin chasquido al cortar"""
    x = sosfiltfilt(butter(1, 18, 'hp', fs=SR, output='sos'), np.r_[x, np.zeros(2400)]); x = ataca(x); j = np.nonzero(abs(x) > u * abs(x).max())[0][-1]; x = x[:j + 240].copy()
    a, b = max(1, int(entra * SR)), min(len(x) // 2, int(sale * SR)); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2; return x
COLCHON = .06
def bucle(x, d, cruce=1.):
    """Corta d segundos que empalman consigo mismos y deja un colchón a cada lado, para que el empalme no se oiga al comprimir"""
    x = sosfilt(butter(2, 25, 'hp', fs=SR, output='sos'), x)[-int((d + cruce) * SR):]; n, c = int(d * SR), int(cruce * SR); u = np.linspace(0, np.pi / 2, c); y = x[:n].copy()
    y[:c] = x[:c] * np.sin(u) + x[n:n + c] * np.cos(u); p = int(COLCHON * SR); return np.r_[y[-p:], y, y[:p]]

# ---------- medida: volumen como lo oye una persona (norma BS.1770, ventana de 0,4 s) ----------
def oido(x):
    s = np.array([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, .73248077421585], [1, -2, 1, 1, -1.99004745483398, .99007225036621]]); return sosfilt(s, x)
def volumen(x):
    y = np.r_[np.zeros(19200), oido(x), np.zeros(19200)] ** 2; c = np.cumsum(y); return -.691 + 10 * np.log10(max(1e-12, ((c[19200:] - c[:-19200]) / 19200).max()))
def iguala(x, lufs=-20, pic=-2.5):
    """Mismo volumen para todas; si es un golpe muy seco, manda el pico"""
    return x * 10 ** (min(lufs - volumen(x), pic - 20 * np.log10(abs(x).max())) / 20)
def opus(x, ruta, k=32):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libopus', '-b:a', f'{k}k', '-vbr', 'on', '-application', 'audio', '-page_duration', '1000000', str(ruta)], input=x.astype(np.float32).tobytes(), check=True)
