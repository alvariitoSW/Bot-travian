"""AQVILA · OB-P1 · Las recetas de los movimientos del muro de hoplitas (qué trozo de qué captura de CMU, y cómo se le ponen el aspis y la lanza).
Lo usa tools/mocap_cmu.py. Cada receta devuelve una toma ya con los brazos; main() las hornea todas y escribe assets/soldados/movimientos_ob_*."""
import os, sys, json, numpy as np
import mocap_cmu as M
from mocap_cmu import toma, corta, en_sitio, bucle, ciclo, recentra, funde, remuestrea, ritmo, suaviza, inclina, aspis, brazo, lanza_a, manos_de, ss, eje, planta, piernas, espejo, endereza, reves, vence

BVH = None
def B(id_): return os.path.join(BVH, id_ + '.bvh')

def main(arg):
    global BVH
    BVH = arg[arg.index('--bvh') + 1]
    if '--mira' in arg:
        v = arg[arg.index('--mira') + 1].split(','); id_ = v[0]; t0 = float(v[1]) if len(v) > 1 else 0.0; t1 = float(v[2]) if len(v) > 2 else None; sal = arg[arg.index('--tira') + 1]; os.makedirs(sal, exist_ok=True)
        T = toma(B(id_), t0, t1, fps=30); A = M.hornea(T); cols = 16; cada = max(1, int(np.ceil(len(A) / (cols * 2))))
        M.tira(A, os.path.join(sal, 'mira-%s.jpg' % id_), '%s  %.1f-%.1f s  %d cuadros a 30/s, uno de cada %d (%.2f s)' % (id_, t0, t0 + (len(A) - 1) / 30, len(A), cada, cada / 30), cada=cada, cols=cols); print(id_, len(A), 'cuadros'); return
    hacer(arg)

# ------------------------------------------------------------------ posturas de los brazos (m, pegado al torso: +X la izquierda del hombre, +Z delante)
# La lanza (dory) sale del puño por el lado del pulgar. dir = hacia dónde apunta; dorso = hacia dónde mira el dorso de la mano; polo = el codo.
LZ = {
    # primera fila: en alto, junto a la sien, palma arriba y codo fuera (como en los vasos); la punta al rival, por encima de su escudo
    'empuja':  dict(obj=[-0.39, 1.70, -0.27], dir=[0.10, -0.24, 1], dorso=[-0.30, -0.95, 0.0], polo=[-0.8, 0.0, -0.6]),   # trabado: la lanza armada atrás, la punta al borde del escudo rival
    'guardia': dict(obj=[-0.36, 1.64, -0.30], dir=[0.11, 0.07, 1], dorso=[-0.25, -0.95, 0.1], polo=[-0.8, -0.25, -0.55]),
    'arma':    dict(obj=[-0.39, 1.66, -0.34], dir=[0.10, -0.02, 1], dorso=[-0.30, -0.95, 0.0], polo=[-0.8, 0.0, -0.6]),
    'golpe':   dict(obj=[-0.10, 1.50, 0.52], dir=[0.04, -0.24, 1], dorso=[-0.10, -0.99, 0.1], polo=[-0.9, -0.3, 0.0]),
    'abierto': dict(obj=[-0.42, 1.42, 0.05], dir=[-0.25, 0.45, 1], dorso=[-0.5, -0.8, 0.2], polo=[-0.9, -0.3, -0.3]),
    # segunda fila: por encima del hombro del de delante, la punta algo alzada
    'segunda': dict(obj=[-0.37, 1.50, -0.10], dir=[-0.10, 0.58, 1], dorso=[-0.25, -0.95, 0.1], polo=[-0.8, -0.2, -0.55]),
    # filas de atrás: lanza en alto, inclinada hacia delante; la mano a la altura del pecho
    'alta':    dict(obj=[-0.24, 1.28, 0.15], dir=[0.02, 1, 0.42], dorso=[-0.85, 0.0, 0.5], polo=[-0.25, -0.7, -0.7]),
    # corriendo: lanza baja, a lo largo del cuerpo
    'porte':   dict(obj=[-0.30, 1.05, 0.12], dir=[0.03, 1, 0.45], dorso=[-0.95, 0.0, 0.2], polo=[-0.5, -0.3, -0.8]),
}
def lanza(T, cual, peso=None, mueve=None, sigue=0.5, fijo=1.0):
    """La lanza en una postura fija ('guardia'…) o por cuadro: cual = lista de (postura, peso (F,)) que suman 1. mueve (F, 3): desvío del puño."""
    n = T['F']
    if isinstance(cual, str): cual = [(cual, np.ones(n))]
    obj = np.zeros((n, 3)); dr = np.zeros((n, 3)); do = np.zeros((n, 3)); po = np.zeros((n, 3))
    for k, w in cual:
        q = LZ[k]; w = np.asarray(w, float)[:, None]; obj += w * q['obj']; dr += w * (np.array(q['dir']) / np.linalg.norm(q['dir'])); do += w * q['dorso']; po += w * q['polo']
    if mueve is not None: obj += mueve
    X_, N_ = lanza_a(dr, do); return brazo(T, 'R', obj, X_, N_, po, peso=peso, sigue=sigue, fijo=fijo)

def respira(T, seg=4.2, cuanto=0.012):
    """Un respirar que la captura de pie casi no trae: el pecho sube y se abre un poco (se suma al de la captura)."""
    n = T['F']; t = np.arange(n) / T['fps']; a = np.sin(2 * np.pi * t / seg); inclina(T, list(-1.6 * a), 'spine02'); return T

# ------------------------------------------------------------------ las recetas
def quieto(seg, gira=0.0):
    """De pie, cambiando el peso de pierna (139_02 «Shifting Weight»): la base de todos los quietos."""
    t0, t1 = seg; T = toma(B('139_02'), t0, t1, fps=30); T = en_sitio(T, todo=False); T = bucle(T, 14); return T

def guardia(seg, bajar=0.06, cubre=False):
    T = quieto(seg); T = planta(T, bajar=bajar, adel=0.17, atras=0.13, abre=0.02); inclina(T, 7 if not cubre else 12, 'spine05'); inclina(T, -14, 'spine05', (0, 1, 0)); inclina(T, 10, 'neck01', (0, 1, 0)); inclina(T, -6 if not cubre else -9, 'neck01')
    suaviza(T, ['head', 'neck01', 'neck03'], 2)
    if cubre: aspis(T, dy=0.09, dz=0.15, vuelca=0.10); lanza(T, 'guardia', mueve=np.array([0.0, 0.06, -0.04]), sigue=0.2)
    else: aspis(T); lanza(T, 'guardia', sigue=0.2)
    return T
def fila_atras(seg, cual):
    T = quieto(seg); T = planta(T, bajar=0.02, adel=0.08, atras=0.06); inclina(T, 2, 'spine05'); suaviza(T, ['head', 'neck01', 'neck03'], 2); aspis(T, dx=-0.05, dy=-0.03, dz=-0.03); lanza(T, cual, sigue=0.3); return T

def andar(cual, bajar=0.03, cae=4):
    T = toma(B('07_01'), 0.2, 2.6, fps=30); T = ciclo(T, 28, 42); T = en_sitio(T); T = bucle(T, 6); T['raiz'][:, 0] -= T['raiz'][:, 0].mean()
    T = planta(T, bajar=bajar); inclina(T, cae, 'spine05'); suaviza(T, ['head'], 1)
    aspis(T, dy=0.0 if cual == 'guardia' else -0.03, dz=0.0 if cual == 'guardia' else -0.03); lanza(T, cual); return T

def empuje(cual):
    """El ōthismos: el hombro tras el aspis, las piernas empujan (81_05 «push heavy object», andando contra el peso)."""
    T = toma(B('81_05'), 6.2, 10.2, fps=30); T = ciclo(T, 30, 62); T = en_sitio(T); T = bucle(T, 8); T['raiz'][:, 0] -= T['raiz'][:, 0].mean()
    vence(T, 20 if cual == 'guardia' else 14); inclina(T, -8, 'neck01'); T['raiz'][:, 1] += 0.03; piernas(T)
    aspis(T, dx=-0.02 if cual == 'guardia' else -0.06, dy=0.02, dz=0.02 if cual == 'guardia' else -0.19, sigue=0.75 if cual == 'guardia' else 0.3); lanza(T, cual if cual != 'guardia' else 'empuja', sigue=0.15 if cual == 'guardia' else 0.4); return T

def lanzada(t0, t1, G):
    """La lanzada por encima del hombro. El cuerpo (el paso, la cadera, el tronco que gira y cae sobre el golpe) es el de 02_05 «punch/strike»;
    el brazo va de la guardia al armado y al golpe con el RITMO del puño capturado. Devuelve la toma y sus marcas (s): armado y golpe."""
    T = toma(B('02_05'), t0, t1, fps=30); z = manos_de(T)['R'][:, 2]; n = T['F']
    fh = int(np.argmax(z)); fa = max(3, fh - 9)
    T = recentra(T); T = planta(T, bajar=0.04, adel=0.12, atras=0.10); funde(T, G, 7, 9)
    # u: -1 armado, +1 golpe, 0 guardia. Hasta el armado, suave; del armado al golpe y la vuelta, lo que hizo el puño de la captura
    u = np.zeros(n); za, zh, z1 = z[fa], z[fh], z[-1]
    for f in range(n):
        if f <= fa: u[f] = -ss(f / fa)
        elif f <= fh: u[f] = -1 + 2 * np.clip((z[f] - za) / max(1e-6, zh - za), 0, 1) ** 1.5
        else: u[f] = np.clip((z[f] - z1) / max(1e-6, zh - z1), 0, 1) ** 1.2 * (1 - ss((f - (n - 10)) / 9))
    wa = np.clip(-u, 0, 1); wg = np.clip(u, 0, 1); w0 = 1 - wa - wg
    paso = ss((np.arange(n) - (fa + 1)) / max(2, fh - fa - 2)) * (1 - ss((np.arange(n) - (fh + 6)) / 12.0))   # el paso: el pie izquierdo entra con el golpe y vuelve
    T['tob']['L'][:, 2] += 0.24 * paso; T['tob']['L'][:, 1] += 0.05 * np.sin(np.pi * np.clip(paso, 0, 1)) * (np.abs(np.gradient(paso)) > 1e-3)
    T['raiz'][:, 2] += 0.20 * paso + 0.04 * wg - 0.04 * wa; T['raiz'][:, 1] -= 0.04 * wg; inclina(T, list(11 * wg - 4 * wa), 'spine05'); inclina(T, list(-8 * wg), 'neck01'); piernas(T)                 # el peso va con la lanza (algo más que el del actor, que pegaba al aire)
    aspis(T, gira=0.32 * wa - 0.06 * wg, dx=0.05 * wa, dy=-0.03 * wa + 0.03 * wg, dz=-0.04 * wa - 0.03 * wg, fijo=1.0)
    lanza(T, [('guardia', w0), ('arma', wa), ('golpe', wg)], sigue=0.6, fijo=1.0)
    return T, dict(arma=round(fa / 30, 3), golpe=round(fh / 30, 3))

def empuje_quieto(cual):
    """Trabado, haciendo fuerza sin ganar suelo: el cuerpo vencido sobre el aspis, los pies clavados (81_05, antes de que ceda el peso)."""
    T = toma(B('81_05'), 2.3, 5.5, fps=30); T = en_sitio(T); T = bucle(T, 16); delante = cual == 'guardia'
    for L, dz in (('L', 0.16), ('R', -0.42)):                           # los pies, clavados (uno delante y otro atrás haciendo fuerza): no patinan
        q = T['tob'][L].mean(0); q[1] = M.cuerpo()['cab']['foot.L'][1]; q[2] = dz; T['tob'][L][:] = q
    T['raiz'][:, 0] = T['raiz'][:, 0] * 0.5; T['raiz'][:, 2] = (T['raiz'][:, 2] - T['raiz'][:, 2].mean()) * 0.6
    vence(T, 18 if delante else 13); inclina(T, -8, 'neck01'); T['raiz'][:, 1] += 0.02; T['raiz'][:, 2] += 0.02; piernas(T)
    aspis(T, dx=-0.02 if delante else -0.06, dy=-0.07 if delante else -0.14, dz=0.08 if delante else -0.12, sigue=0.7 if delante else 0.3, fijo=1.0)
    lanza(T, 'empuja' if delante else cual, sigue=0.15 if delante else 0.4); return T

def encaja(G):
    """Encaja un golpe: el cuerpo se va atrás y da un paso (23_12: a B le cae A encima)."""
    T = toma(B('23_12'), 0.25, 1.4, fps=30); T = recentra(T); T = planta(T, bajar=0.04, adel=0.12, atras=0.10); funde(T, G, 4, 9)
    n = T['F']; w = np.sin(np.pi * np.clip(np.arange(n) / (n - 1), 0, 1)) ** 0.7; inclina(T, list(-7 * w), 'spine05'); inclina(T, list(9 * w), 'neck01')
    aspis(T, dy=0.05 * w, dz=-0.06 * w, gira=-0.1 * w, vuelca=0.2 * w); lanza(T, [('guardia', 1 - 0.5 * w), ('arma', 0.5 * w)], mueve=np.outer(w, [0.0, 0.05, 0.0])); return T

def abierto(G):
    """Le han parado la lanzada: se queda descubierto, el aspis caído a un lado y la lanza arriba (pasos atrás de 76_11)."""
    T = toma(B('76_11'), 0.8, 1.9, fps=30, gira=0); T = recentra(T); T = planta(T, bajar=0.02); funde(T, G, 5, 9)
    n = T['F']; w = ss(np.arange(n) / 6) * (1 - ss((np.arange(n) - (n - 9)) / 8))
    aspis(T, dx=0.20 * w, dy=-0.24 * w, dz=-0.20 * w, gira=0.95 * w, vuelca=-0.25 * w, fijo=0.5); lanza(T, [('guardia', 1 - w), ('abierto', w)]); return T

def caer(id_, t0, t1, G, hasta=-0.55, esp=False, fps=30, yace=None):
    """Cae hacia atrás (hacia donde le empujan) y se queda. Brazos y piernas, los de la captura; el aspis sigue en el brazo."""
    T = toma(B(id_), t0, t1, fps=30)
    if esp: T = espejo(T)
    n = T['F']; u = ss(np.arange(n) / (n * 0.55)); d = hasta - T['raiz'][-1, 2]; T['raiz'][:, 2] += d * u
    for L in 'LR': T['tob'][L][:, 2] += d * u
    dx = -T['raiz'][-1, 0]; T['raiz'][:, 0] += dx * u
    for L in 'LR': T['tob'][L][:, 0] += dx * u; T['tob'][L][:, 0] = T['raiz'][:, 0] + (T['tob'][L][:, 0] - T['raiz'][:, 0]) * (1 - 0.6 * u)   # las piernas, más juntas al quedar tendido (no se meten bajo los vivos)
    if yace is not None:                                                 # acaba tendido como otro caído (las piernas bajan al suelo)
        nf = 26; Y = dict(yace); k = Y['F'] - 1; d3 = T['raiz'][-1] * [1, 0, 1] - Y['raiz'][k] * [1, 0, 1]; Y['raiz'] = Y['raiz'] + d3; Y['tob'] = {L: v + d3 for L, v in Y['tob'].items()}; funde(T, Y, 0, nf, fg1=k)
    piernas(T); funde(T, G, 5, 0); w = 1 - ss(np.arange(n) / 9.0); 
    if w.max() > 0: aspis(T, peso=w); lanza(T, 'guardia', peso=w)
    T['cruda'] = dict(T, D=T['D'].copy(), raiz=T['raiz'].copy(), tob={L: v.copy() for L, v in T['tob'].items()}); return remuestrea(T, fps)

def desplome(G, yace):
    """Se le doblan las piernas, se sienta y cae de espaldas (140_08 «Get Up From Ground Laying on Back», del revés y más deprisa)."""
    T = reves(toma(B('140_08'), 0.75, 5.4, fps=30, ref=-1)); T = remuestrea(T, 30 / 2.4); T['fps'] = 30; n = T['F']
    u = ss(np.arange(n) / (n * 0.7)); d = -0.55 - T['raiz'][-1, 2]; dx = -T['raiz'][-1, 0]
    T['raiz'][:, 2] += d * u; T['raiz'][:, 0] += dx * u
    for L in 'LR': T['tob'][L][:, 2] += d * u; T['tob'][L][:, 0] += dx * u
    Y = dict(yace); k = Y['F'] - 1; d3 = T['raiz'][-1] * [1, 0, 1] - Y['raiz'][k] * [1, 0, 1]; Y['raiz'] = Y['raiz'] + d3; Y['tob'] = {L: v + d3 for L, v in Y['tob'].items()}; funde(T, Y, 0, 14, fg1=k)
    piernas(T); funde(T, G, 6, 0); w = 1 - ss(np.arange(n) / 12.0); aspis(T, peso=w); lanza(T, 'guardia', peso=w); return T

def encaja2(G):
    """Otro golpe encajado, más fuerte: dos pasos atrás con el aspis arriba (76_11)."""
    T = toma(B('76_11'), 0.7, 1.75, fps=30); T = recentra(T); T = planta(T, bajar=0.04); funde(T, G, 4, 9)
    n = T['F']; w = np.sin(np.pi * np.arange(n) / (n - 1)) ** 0.6; inclina(T, list(8 * w), 'neck01')
    aspis(T, dy=0.07 * w, dz=-0.05 * w, vuelca=0.25 * w); lanza(T, [('guardia', 1 - 0.6 * w), ('arma', 0.6 * w)], mueve=np.outer(w, [0.0, 0.06, 0.0])); return T

def huir():
    T = toma(B('09_01'), 0.0, 1.2, fps=30); T = ciclo(T, 16, 30); T = en_sitio(T); T = bucle(T, 4); T['raiz'][:, 0] -= T['raiz'][:, 0].mean(); piernas(T)
    aspis(T, dx=0.12, dy=-0.10, dz=-0.10, gira=0.5, peso=np.full(T['F'], 0.75), sigue=0.6, fijo=0.3)   # el aspis, recogido al costado (si no, le da en la cara al correr)
    lanza(T, 'porte', peso=np.full(T['F'], 0.8), sigue=0.3, fijo=0.5); return T

# ------------------------------------------------------------------ OB-P1v10g: marcha erguida, huida suelta y empuje de hombro (clips nuevos; los de arriba no cambian)
def marcha(id_, t0, t1, cual='guardia'):
    """Marcha de soldado, el tronco alto y el paso firme (20_06 / 21_06 «soldiers march», dos actores para que no vayan en coro). Sin agacharse."""
    T = toma(B(id_), t0, t1, fps=30); T = ciclo(T, 30, 44); T = en_sitio(T); T = bucle(T, 6); T['raiz'][:, 0] -= T['raiz'][:, 0].mean()
    T = planta(T, bajar=0.0); endereza(T, 2); inclina(T, -3, 'neck01'); suaviza(T, ['head'], 1)
    aspis(T, dy=0.0 if cual == 'guardia' else -0.03, dz=0.0 if cual == 'guardia' else -0.03, sigue=0.45); lanza(T, cual, sigue=0.4); return T

def huida(id_, t0, t1, pmin, pmax):
    """Corre a la desbandada: el aspis caído y suelto al costado (de canto, colgando del brazo), la lanza baja; el cuerpo, el de la carrera capturada."""
    T = toma(B(id_), t0, t1, fps=30); T = ciclo(T, pmin, pmax); T = en_sitio(T); T = bucle(T, 4); T['raiz'][:, 0] -= T['raiz'][:, 0].mean(); piernas(T)
    aspis(T, dx=0.22, dy=-0.42, dz=-0.22, gira=1.25, vuelca=-0.35, peso=np.full(T['F'], 0.85), sigue=0.7, fijo=0.2)
    lanza(T, 'porte', mueve=np.array([0.02, -0.12, 0.0]), peso=np.full(T['F'], 0.7), sigue=0.4, fijo=0.4); return T

def empuje_hombro():
    """Ōthismos con el hombro: el izquierdo metido en el cuenco del aspis, el tronco vencido y las piernas atrás clavando (82_07 «Pushing on heavy object»,
    enderezado: el actor empujaba un peso bajo)."""
    T = toma(B('82_07'), 1.8, 4.2, fps=30); T = ciclo(T, 26, 50); T = en_sitio(T); T = bucle(T, 8); T['raiz'][:, 0] -= T['raiz'][:, 0].mean()
    vence(T, 24); inclina(T, -14, 'neck01'); inclina(T, 8, 'spine05', (0, 1, 0)); piernas(T)
    # OB-P1v10g C3: el aspis, adelantado y algo fuera (dz −0,10 → +0,02, dx −0,04 → 0): con −0,10 la cabeza entraba 5–6 cm en él en la maqueta
    aspis(T, dx=0.0, dy=0.04, dz=0.02, sigue=0.85, fijo=1.0); lanza(T, 'empuja', sigue=0.2); return T

FUENTES = {'139_02': 'Shifting Weight', '07_01': 'walk', '81_05': 'push heavy object', '02_05': 'punch/strike', '23_12': 'A stumbles into B (subject B)', '76_11': 'quick large steps backwards',
           '90_18': 'RugPullFall', '140_08': 'Get Up From Ground Laying on Back (del revés)', '09_01': 'run',
           '20_06': 'soldiers march (2 subjects - subject A)', '21_06': 'soldiers march (2 subjects - subject B)', '16_55': 'run', '35_17': 'run/jog', '82_07': 'Pushing on heavy object'}

def hacer(arg):
    sal = arg[arg.index('--tira') + 1] if '--tira' in arg else None; solo = arg[arg.index('--solo') + 1].split(',') if '--solo' in arg else None
    C = {}; marcas = {}
    def pon(k, f, fps=None, bucle_=1, **mas):
        if solo and k not in solo and k != 'guardia1': return
        T = f(); 
        if isinstance(T, tuple): T, mk = T; marcas[k] = mk
        if fps: T = remuestrea(T, fps)
        C[k] = (M.hornea(T), T['fps'], bucle_); marcas.setdefault(k, {}).update(mas); C[k + '#T'] = T
    pon('guardia1', lambda: guardia((0.4, 5.2)), 12)
    G = C['guardia1#T']; G = dict(G, D=G['D'].copy(), raiz=G['raiz'].copy(), tob={L: v.copy() for L, v in G['tob'].items()})
    # la postura de guardia SIN brazos puestos, para fundir (los brazos se ponen después en cada receta)
    G0 = quieto((0.4, 5.2)); G0 = planta(G0, bajar=0.06, adel=0.17, atras=0.13, abre=0.02); inclina(G0, 7, 'spine05'); inclina(G0, -14, 'spine05', (0, 1, 0)); inclina(G0, 10, 'neck01', (0, 1, 0)); inclina(G0, -6, 'neck01')
    pon('guardia2', lambda: guardia((2.9, 7.7)), 12)
    pon('cubre', lambda: guardia((0.4, 5.2), bajar=0.13, cubre=True), 12)
    pon('segunda', lambda: fila_atras((1.6, 6.4), 'segunda'), 12)
    pon('alta1', lambda: fila_atras((0.4, 5.2), 'alta'), 12)
    pon('alta2', lambda: fila_atras((2.9, 7.7), 'alta'), 12)
    pon('andarG', lambda: andar('guardia', 0.05, 6)); pon('andarS', lambda: andar('segunda')); pon('andarA', lambda: andar('alta', 0.02, 3))
    pon('empujeG', lambda: empuje('guardia')); pon('empujeA', lambda: empuje('alta'))
    pon('empujeQG', lambda: empuje_quieto('guardia'), 12); pon('empujeQA', lambda: empuje_quieto('alta'), 12)
    pon('lanzada1', lambda: lanzada(0.55, 2.2, G0), None, 0); pon('lanzada2', lambda: lanzada(2.05, 3.7, G0), None, 0)
    pon('encaja', lambda: encaja(G0), None, 0); pon('encaja2', lambda: encaja2(G0), None, 0); pon('abierto', lambda: abierto(G0), None, 0)
    pon('caer1', lambda: caer('90_18', 0.55, 2.3, G0), None, 0, suelta=0.85); pon('caer2', lambda: desplome(G0, C['caer1#T']['cruda']), None, 0, suelta=1.3); pon('caer3', lambda: caer('90_18', 0.55, 2.3, G0, esp=True, hasta=-0.6), None, 0, suelta=0.85)
    pon('huir', huir)
    pon('marchaA', lambda: marcha('20_06', 0.0, 2.4)); pon('marchaB', lambda: marcha('21_06', 0.0, 2.4))
    pon('huirA', lambda: huida('16_55', 0.0, 1.5, 18, 30)); pon('huirB', lambda: huida('35_17', 0.0, 1.4, 18, 30))
    pon('empujeH', empuje_hombro)
    clips = {}; filas = []; f0 = 0
    for k, v in C.items():
        if k.endswith('#T'): continue
        A, fps, bu = v; clips[k] = dict(ini=f0, n=len(A), fps=fps, bucle=bu, **marcas.get(k, {})); f0 += len(A); filas.append(A)
        if bu and k.startswith(('andar', 'huir', 'empuje', 'marcha')): clips[k]['zancada'] = round(M.zancada(A), 3)
        if sal: os.makedirs(sal, exist_ok=True); M.tira(A, os.path.join(sal, 'clip-%s.jpg' % k), '%s · %d cuadros a %d/s · %s' % (k, len(A), fps, json.dumps(clips[k])), cols=14)
        print('%-9s %3d cuadros a %2d/s  cabeza-escudo %+.2f  %s' % (k, len(A), fps, M.cabeza_escudo(A), {a: (float(b) if not isinstance(b, int) else b) for a, b in clips[k].items() if a not in ('ini', 'n', 'fps')}))
    if solo: return
    A = np.concatenate(filas); nb = A.shape[1]; tex = A.reshape(len(A), nb * 3, 4).astype(np.float16); ruta = M.RAIZ + '/assets/soldados/movimientos_ob_%d' % nb
    open(ruta + '.bin', 'wb').write(tex.tobytes())
    json.dump(dict(_ayuda='OB-P1: movimientos del muro de hoplitas sacados de captura real (CMU Graphics Lab Motion Capture Database). Los escribe tools/mocap_cmu.py; no editar a mano.',
                   huesos=nb, cuadros=len(A), anim='movimientos_ob_%d' % nb, clips=clips, fuentes={k: 'CMU %s «%s»' % (k, v) for k, v in FUENTES.items()}), open(M.RAIZ + '/assets/soldados/movimientos_ob.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(A), 'cuadros ·', round(os.path.getsize(ruta + '.bin') / 1e3), 'KB')
