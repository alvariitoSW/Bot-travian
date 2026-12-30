"""Los pasos de Nosala: un suelo, un sonido → datos/pasos.bin + pasos.json, con el mismo molde que son.bin.
   python3 -I nosala/horno/sonido/pasos.py carpeta_con_las_pisadas_en_wav
Son 160 pisadas de verdad, buscadas y limpiadas en /mnt/project-files/herramientas/pisadas-2026-12-30 (autores y licencias en su LEEME.md y en nosala/CREDITOS-PASOS.md).
Aquí se suavizan: se oyen a todas horas y no deben cansar. Se les quita el retumbo y lo que chirría, se redondea el golpe, se igualan al oído suelo por suelo, y se fabrica el roce de la hierba alta."""
import sys, json, pathlib, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from taller import *
from concurrent.futures import ThreadPoolExecutor
RAIZ = pathlib.Path(__file__).resolve().parents[3]; DE = pathlib.Path(sys.argv[1])
# suelo: [volumen al oído, quita por debajo de, desde dónde caen los agudos, segundos de entrada]. Lo blando entra despacio
QUE = {'arena': (-29, 90, 2300, .022), 'arena-mojada': (-28.5, 90, 2300, .014), 'tierra': (-28, 80, 2400, .012), 'camino': (-28.5, 90, 2500, .012), 'cesped': (-30, 100, 2700, .020), 'campo': (-29.5, 100, 2900, .018), 'hojarasca': (-29.5, 100, 3200, .012),
       'roca': (-29, 85, 2400, .006), 'madera': (-28.5, 70, 2200, .007), 'agua': (-28, 100, 3000, .010), 'barro': (-28.5, 85, 2500, .012), 'tierra-corre': (-26.5, 75, 2700, .009), 'roca-corre': (-27, 80, 2800, .005), 'madera-corre': (-27, 70, 2400, .006), 'cesped-corre': (-28.5, 95, 3000, .015)}
def suave(x, a, b):
    """como oído de verdad desde la cabeza de quien anda: sin aristas. El golpe seco baja hasta 8 dB y los agudos caen poco a poco"""
    x = pasa(x, a); y = sosfilt(butter(1, b, 'lp', fs=SR, output='sos'), x); y = sosfilt(butter(2, b * 2.2, 'lp', fs=SR, output='sos'), y)
    f = lambda t: np.sqrt(np.maximum(1e-12, sosfilt(butter(1, 1 / (2 * np.pi * t), 'lp', fs=SR, output='sos'), y * y))); g = np.clip((1.25 * f(.030) + 1e-4) / (f(.0015) + 1e-4), .40, 1); g = sosfiltfilt(butter(1, 160, 'lp', fs=SR, output='sos'), g); return y * g
def roce(r, d, a, b, grano):
    """briznas que se corren: aire con grano, que sube y baja a dos golpes (una pierna y la otra)"""
    T = eje(d); y = pasa(r.normal(size=len(T)), a, b); k = np.arange(0, d + grano, grano); m = .35 + .65 * np.interp(T, k, r.random(len(k))) ** 1.6
    return uno(y * m * (np.exp(-.5 * ((T - .13) / .075) ** 2) + .6 * np.exp(-.5 * ((T - .13 - .11 - .05 * r.random()) / .06) ** 2)))
S = {}
for n, (v, a, b, e) in QUE.items(): S[n] = [iguala(cierra(suave(graba(p), a, b), entra=e, sale=.07), v, -6) for p in sorted(DE.glob(n + '-[0-9]*.wav'))]
S['alta'] = [iguala(cierra(roce(azar(1400 + i), .44, 600 + 40 * i, 3400, .020), entra=.03, sale=.10), -32, -8) for i in range(8)]
B, ind, D = b'', {}, RAIZ / 'nosala/datos'
with tempfile.TemporaryDirectory() as tm:
    W = [(n, i, x) for n, L in S.items() for i, x in enumerate(L)]
    def uno_(w): p = pathlib.Path(tm) / f'{w[0]}{w[1]}.ogg'; opus(w[2], p, 40); return p.read_bytes()
    with ThreadPoolExecutor(3) as e: R = list(e.map(uno_, W))
for (n, i, x), b in zip(W, R): ind.setdefault('p_' + n, dict(m=[]))['m'].append([len(B), len(b)]); B += b
for n, L in S.items(): print(f"{n:14} {len(L):3} {np.mean([len(x) for x in L]) / SR:4.2f}s {np.mean([volumen(x) for x in L]):6.1f} ± {np.std([volumen(x) for x in L]):.1f}")
(D / 'pasos.bin').write_bytes(B); (D / 'pasos.json').write_text(json.dumps(dict(v=1, s=ind), separators=(',', ':'))); print('total', round(len(B) / 1024), 'KB,', len(W), 'pisadas')
