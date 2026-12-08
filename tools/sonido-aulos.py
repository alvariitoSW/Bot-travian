# AQVILA · VIVA-7 · aulós sintetizado (doble flauta de lengüeta griega) -> assets/sonido/aulos1.mp3 y aulos2.mp3
# Hecho por código (numpy + ffmpeg), sin muestras de nadie: CC0 de AQVILA. python3 -I tools/sonido-aulos.py <carpeta de salida>
import sys, subprocess, numpy as np
SR = 32000
rng = np.random.default_rng(7)
def nota(f, d, vib=0.0035, amp=1.0):
    t = np.arange(int(d * SR)) / SR
    vf = f * (1 + vib * np.sin(2 * np.pi * 5.2 * t + rng.random() * 6) * np.minimum(1, t / 0.25))
    ph = 2 * np.pi * np.cumsum(vf) / SR
    # lengüeta doble: armónicos impares fuertes y algunos pares (timbre nasal)
    s = sum((1.0 / k ** 0.8) * np.sin(k * ph) * (1.0 if k % 2 else 0.45) for k in range(1, 15))
    ataque = np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.08)
    aliento = rng.normal(0, 0.05, len(t))
    return amp * (s + aliento) * ataque
def frase(notas, drone, d_total):
    out = np.zeros(int(d_total * SR)); t0 = 0.0
    for f, d in notas:
        x = nota(f, d + 0.06); i = int(t0 * SR); out[i:i + len(x)] += x[:len(out) - i]; t0 += d
    out += 0.55 * nota(drone, d_total)   # la segunda caña, un bordón
    # filtro de formante (paso banda suave 600-3200 Hz) por FFT
    F = np.fft.rfft(out); fr = np.fft.rfftfreq(len(out), 1 / SR)
    out = np.fft.irfft(F * (1 / (1 + (fr / 3200) ** 4)) * (1 / (1 + (250 / np.maximum(fr, 1)) ** 4)), len(out))
    env = np.minimum(1, np.arange(len(out)) / (0.5 * SR)) * np.minimum(1, (len(out) - np.arange(len(out))) / (0.6 * SR))
    return out * env
# modo frigio sobre re (D4 293,66 Hz): re mi fa sol la si♭ do
D, E, Fa, G, A, Bb, C, D2 = 293.66, 329.63, 349.23, 392.0, 440.0, 466.16, 523.25, 587.33
frases = {
  'aulos1': ([(D, .5), (E, .25), (Fa, .5), (G, .75), (Fa, .25), (E, .5), (D, 1.0), (A, .5), (G, .25), (Fa, .5), (E, .5), (Fa, .5), (D, 1.5)], 146.83 * 2 / 2),
  'aulos2': ([(A, .5), (G, .5), (Fa, .25), (G, .25), (A, .75), (Bb, .5), (A, .5), (G, .5), (Fa, .5), (E, .25), (D, .25), (E, .5), (D, 1.25), (E, .5)], 146.83),
}
sal = sys.argv[1]
for nom, (ns, dr) in frases.items():
    dur = sum(d for _, d in ns) + 0.3; x = frase(ns, dr, dur); x = x / np.max(np.abs(x))
    rms = np.sqrt(np.mean(x ** 2)); x = x * (10 ** (-18 / 20) / rms); x = np.clip(x, -0.89, 0.89)   # media ≈ −18 dB como el resto del banco
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '7', f'{sal}/{nom}.mp3'], input=x.astype('<f4').tobytes(), check=True)
    print(nom, round(dur, 2), 's')
