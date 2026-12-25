"""AQVILA · campaña de Alejandro: la infantería persa e india, a partir del peltasta del juego (mismo cuerpo, mismos huesos y mismos golpes).
Se le quitan el gorro de zorro, el manto o la pelta, y se le ponen la tiara, el turbante y los escudos de 0 A.D.; calzones y mangas se pintan en su textura.
Uso: python tools/alejandro/disfraza.py <art de 0 A.D.> [soldado…]     (numpy y pillow). Escribe assets/soldados/<soldado>*.
Arte: cuerpo y ropa, ver assets/soldados/LICENSE.txt; tiara, turbante y escudos, Wildfire Games (0 A.D.), CC BY-SA 3.0: por eso el conjunto va con CC BY-SA 3.0."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
QUE = sys.argv[2:]; ART = sys.argv[1]; sys.argv = ['x', ART, '/tmp']
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hornea as H
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'soldados')
LANZA = ['lanza_asta', 'lanza_punta', 'lanza_regaton']
JAB = ['jabalina_asta', 'jabalina_punta', 'jabalina_rep0_asta', 'jabalina_rep0_punta', 'jabalina_rep1_asta', 'jabalina_rep1_punta']
ZORRO = ['zorro_capa', 'zorro_hocico', 'zorro_oreja']; PELTA = ['escudo_frente', 'escudo_dorso', 'escudo_canto', 'escudo_asa']
TIARA = dict(m='props/helmet/pers_kidaris_loose.dae', cab='props/new/head_beard_large.dae')
SOLDADOS = {
    # persa: tiara de fieltro, calzones y mangas de color, pelta de mimbre y jabalinas (Heródoto 7.61; mosaico de Issos; «sarcófago de Alejandro»)
    'persa-ligero': dict(quita=ZORRO + ['cota_zeira'], gorro=dict(TIARA, t='props/helmet/pers_kidaris_3'), calzon=((188, 142, 62), (140, 70, 40))),
    # el guardia: escudo grande de mimbre y cuero, y lanza
    'persa-guardia': dict(quita=ZORRO + ['cota_zeira'] + PELTA + JAB, lanza=True, gorro=dict(TIARA, t='props/helmet/pers_kidaris_1'), calzon=((142, 56, 42), (186, 132, 70)),
                          escudo=dict(f='props/shield/spara_a_f.dae', d='props/shield/spara_a_b.dae', tf='props/shield/pers_rect_b', td='props/shield/pers_rect_f', alto=1.22, fuera=.1)),
    # indio: algodón blanco, manto al hombro y turbante (Arriano, Indica 16); el escudo de cuero sin curtir, estrecho y casi tan alto como él
    'indio-ligero': dict(quita=ZORRO + PELTA, gorro=dict(m='props/helmet/maur_inf_short_wrap_a.dae', cab='props/new/head_mauryan_short_hair.dae', t='props/helmet/maur_inf_turban_a'),
                         escudo=dict(f='props/maur_shield_small.dae', tf='props/shield/maur_shield_small_c', alto=.62)),
    'indio-infante': dict(quita=ZORRO + ['cota_zeira'] + PELTA + JAB, lanza=True, gorro=dict(m='props/helmet/maur_inf_battle_turban_a.dae', cab='props/new/head_mauryan_tall_hair.dae', t='props/helmet/maur_inf_turban_a'),
                          escudo=dict(f='props/maur_shield_curved.dae', tf='props/shield/maur_shield_curved_a', alto=1.25)),
}
ESPEJO = np.array([-1.0, 1, 1])


def lee(n):
    j = json.load(open(os.path.join(S, n + '.json'))); b = open(os.path.join(S, n + '.bin'), 'rb').read(); o, v = j['off'], j['verts']
    g = lambda k, t, c: np.frombuffer(b, t, v * c, o[k]).reshape(v, c)
    d = dict(pos=g('pos', '<f4', 3).astype(float), nor=g('nor', 'i1', 3) / 127, uv=g('uv', '<f4', 2).astype(float), si=g('si', 'u1', 4).astype(int), sw=g('sw', 'u1', 4).astype(int), set=g('set', 'u1', 1).astype(int))
    ix = np.frombuffer(b, '<u4' if j['idx32'] else '<u2', j['tris'] * 3, o['idx']).reshape(-1, 3).astype(int); pz, t = {}, 0
    for k, c in j['piezas'].items(): pz[k] = {a: x[ix[t:t + c].reshape(-1)] for a, x in d.items()}; t += c
    return j, pz


def pieza(g, p, n, uv, h, conj=0):                        # una pieza de 0 A.D. (triángulos sueltos) atada a un hueso
    i = g['c'][:, ::-1].reshape(-1); m = len(i); si = np.zeros((m, 4), int); si[:, 0] = h; sw = np.zeros((m, 4), int); sw[:, 0] = 255
    n = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)
    return dict(pos=p[i], nor=n[i], uv=uv[i], si=si, sw=sw, set=np.full((m, 1), conj))


def cuadricula(g):                                        # un tablero de dos triángulos se parte en más: el motor mide el escudo por sus vértices
    while len(g['c']) < 8:
        p, n, uv = (np.concatenate([g[k], (g[k][g['c']] + g[k][np.roll(g['c'], -1, 1)]).reshape(-1, g[k].shape[1]) / 2]) for k in ('p', 'n', 'uv')); b = len(g['p']); q = b + np.arange(len(g['c']) * 3).reshape(-1, 3); a = g['c']
        g = dict(p=p, n=n, uv=uv, c=np.concatenate([np.c_[a[:, 0], q[:, 0], q[:, 2]], np.c_[a[:, 1], q[:, 1], q[:, 0]], np.c_[a[:, 2], q[:, 2], q[:, 1]], q]))
    return g


def textura(t, l):
    import glob
    f = [x for x in glob.glob(os.path.join(ART, 'textures/skins', t) + '.*') if x.endswith('.dds') or x.endswith('.png')][0]; return Image.open(f).convert('RGBA').resize((l, l), Image.LANCZOS)


def hueco(oc, usados):                                    # el cuadrado libre más grande de la textura (oc: 256×256, True = ocupado)
    n = oc.shape[0]; d = np.zeros((n, n), int)
    for y in range(n):
        for x in range(n): d[y, x] = 0 if oc[y, x] else 1 + (min(d[y - 1, x], d[y, x - 1], d[y - 1, x - 1]) if x and y else 0)
    y, x = np.unravel_index(min(d.argmax(), n * n - 1), d.shape); l = min(int(d[y, x]) - 2, 52); x0, y0 = x - l, y - l; oc[y0 - 1:y + 1, x0 - 1:x + 1] = True; return x0 / n, y0 / n, l / n


def viste(nom, niv):
    c = SOLDADOS[nom]; j, pz = lee('peltasta' + niv); hu = j['huesos']; cab = hu.index('head'); viejo = {k: pz[k] for k in PELTA if k in pz}
    piel = pz['piel']; fijo = (piel['si'][:, 0] == cab) & (piel['sw'][:, 0] > 230); P = piel['pos'][fijo]; caja = (P.min(0), P.max(0))
    pz = {k: v for k, v in pz.items() if k not in c['quita']}
    if c.get('lanza'):                                     # la lanza del hoplita, con la madera y el hierro de las jabalinas
        jh, ph = lee('hoplita' + niv); _, pp = lee('peltasta' + niv)
        for k in LANZA:
            if k not in ph: continue
            q = ph[k]; r = pp['jabalina_asta' if k == 'lanza_asta' else 'jabalina_punta']['uv']; a, b = q['uv'].min(0), q['uv'].max(0); q['uv'] = r.min(0) + (q['uv'] - a) / (b - a + 1e-9) * (r.max(0) - r.min(0)); pz[k] = q
        j['muestra'] = jh['muestra']; j.pop('tiro', None)
    # qué queda ocupado en la textura
    oc = Image.new('L', (256, 256)); D = ImageDraw.Draw(oc)
    for v in pz.values():
        for t in v['uv'].reshape(-1, 3, 2): D.polygon([tuple(x) for x in t * 256], fill=255, outline=255)
    oc = np.asarray(oc.filter(ImageFilter.MaxFilter(5))) > 0; oc = oc.copy(); oc[0] = oc[:, 0] = oc[-1] = oc[:, -1] = True
    ims = {k: Image.open(os.path.join(S, j['texturas'][k])).convert('RGB') for k in ('color', 'normal', 'orm', 'masc')}
    def mete(t, equipo=False):
        x, y, l = hueco(oc, None)
        for k, im in ims.items():
            W = im.size[0]; q = max(4, round(l * W)); a = textura(t, q); v = np.asarray(a).astype(float); al = v[..., 3:] / 255
            if k == 'color': o = v[..., :3] * (al if equipo else 1) + (116 * (1 - al) if equipo else 0)
            elif k == 'masc': o = np.concatenate([np.zeros((q, q, 2)), 255 * (1 - al) if equipo else np.zeros((q, q, 1))], 2)
            else: o = np.full((q, q, 3), (128, 128, 255) if k == 'normal' else (255, 215, 0))
            im.paste(Image.fromarray(o.clip(0, 255).astype('u1')), (round(x * W), round(y * W)))
        return lambda uv: np.c_[x + .01 * l + (uv[:, 0] % 1.0001) * l * .98, y + .01 * l + (1 - uv[:, 1] % 1.0001) * l * .98]
    # el gorro, ajustado a la cabeza del juego: las dos cabezas (la de 0 A.D. y la de aquí) se hacen coincidir caja con caja
    G = c['gorro']; g, k0 = H.malla(G['m']), H.malla(G['cab']); a, b = k0['p'][k0['p'][:, 1] > -.02].min(0), k0['p'].max(0)
    esc = (caja[1] - caja[0]) * [1.10, 1.0, 1.07] / (b - a); GIRA = np.array([1.0, 1, -1])   # la cabeza de 0 A.D. mira a −z
    f = lambda p: ((p - (a + b) / 2) * GIRA) * esc + (caja[0] + caja[1]) / 2 + [0, .008, -.004]
    pz['gorro'] = pieza(g, f(g['p']), g['n'] * GIRA / esc, mete(G['t'])(g['uv']), cab)
    # el escudo. Uno alto va cogido como el scutum del hastatus (el motor ya sabe llevar un escudo largo: testudo.js, movimientos.js); uno pequeño, como la pelta
    if 'escudo' in c:
        E = c['escudo']; largo = c.get('lanza'); v = (lee('hastatus' + niv)[1] if largo else viejo)['escudo_frente']; cen = v['pos'].mean(0) if not largo else (v['pos'].max(0) + v['pos'].min(0)) / 2
        cara = np.array([.75, .66, -.02]); arr = np.linalg.svd(v['pos'] - v['pos'].mean(0), full_matrices=False)[2][0] if largo else np.array([-.67, .74, .06]); arr = arr if arr @ [-.6, .7, .1] > 0 else -arr
        cara = cara - arr * (cara @ arr); cara /= np.linalg.norm(cara); arr /= np.linalg.norm(arr); cen = cen + cara * E.get('fuera', .03); R = np.stack([np.cross(arr, cara), arr, cara])
        ff = H.malla(E['f']); k = E['alto'] / np.ptp(ff['p'][:, 1]); me = (ff['p'].max(0) + ff['p'].min(0)) / 2; DELANTE = np.array([1.0, 1, -1])   # en 0 A.D. la cara del escudo mira a −z
        for i, (m, t) in enumerate([(E['f'], E['tf'])] + ([(E['d'], E['td'])] if 'd' in E else [])):
            g = cuadricula(H.malla(m)); z = pieza(g, ((g['p'] - me) * DELANTE * k) @ R + cen, (g['n'] * DELANTE) @ R, mete(t, i == 0)(g['uv']), hu.index('wrist.L'))
            fuera = np.repeat((z['nor'].reshape(-1, 3, 3).mean(1) @ cara) > (-.2 if i == 0 else 9), 3)
            for nn, q in (('escudo_frente', fuera), ('escudo_dorso', ~fuera)):
                if q.any(): w = {a: x[q] for a, x in z.items()}; pz[nn] = {a: np.concatenate([pz[nn][a], x]) for a, x in w.items()} if nn in pz else w
    # calzones y mangas: se pintan sobre la piel de brazos y piernas, triángulo a triángulo, con un dibujo que sigue la altura
    if 'calzon' in c: pinta(ims, piel, hu, c['calzon']); hincha(pz['piel'], hu)
    escribe(nom, niv, j, pz, ims)


def tramo(v, hu, que):                                    # peso de cada vértice en los huesos cuyo nombre empieza así
    H_ = np.array([any(n.startswith(q) for q in que) for n in hu]); return (H_[v['si']] * v['sw']).sum(1) / 255


PIERNA = ['upperleg', 'lowerleg']; BRAZO = ['upperarm', 'lowerarm']; PIE = ['foot', 'toe']


def hincha(v, hu):                                        # la tela no va pegada: un centímetro y medio de holgura, menos en los puños
    w = np.minimum(1, tramo(v, hu, PIERNA) + .7 * tramo(v, hu, BRAZO)); v['pos'] += v['nor'] * (.014 * w)[:, None]


def pinta(ims, v, hu, col):
    pi, br, pe = tramo(v, hu, PIERNA), tramo(v, hu, BRAZO), tramo(v, hu, PIE); W = ims['color'].size[0]; C = np.asarray(ims['color']).astype(float).copy(); M = np.asarray(ims['masc'].resize((W, W), Image.NEAREST)).copy()
    for t in range(0, len(pi), 3):
        s = slice(t, t + 3); tela = max(pi[s].mean(), br[s].mean()) > .5; bota = pe[s].mean() > .5
        if not tela and not bota: continue
        uv = v['uv'][s] * W; p = v['pos'][s]; x0, y0 = np.floor(uv.min(0) - 1).astype(int); x1, y1 = np.ceil(uv.max(0) + 2).astype(int); x0, y0 = max(x0, 0), max(y0, 0); X, Y = np.meshgrid(np.arange(x0, min(x1, W)), np.arange(y0, min(y1, W)))
        (ax, ay), (bx, by), (cx, cy) = uv; d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(d) < 1e-9: continue
        a = ((by - cy) * (X + .5 - cx) + (cx - bx) * (Y + .5 - cy)) / d; b = ((cy - ay) * (X + .5 - cx) + (ax - cx) * (Y + .5 - cy)) / d; q = 1 - a - b; e = -1.2 / max(1, abs(d) ** .5); den = (a > e) & (b > e) & (q > e)
        if not den.any(): continue
        P = a[den, None] * p[0] + b[den, None] * p[1] + q[den, None] * p[2]; yy, xx = Y[den], X[den]; luz = C[yy, xx].mean(1) / 160
        if bota: o = np.array([92, 60, 38]) * (.8 + .3 * luz[:, None])
        else:
            pierna = pi[s].mean() > .5; alto = P[:, 1] if pierna else np.abs(P[:, 0]) * 1.0
            ang = P[:, 0] * 14 if not pierna else (np.abs(P[:, 0]) - .12) * 14 + P[:, 2] * 14
            z = np.abs(((alto * 13 + np.abs((ang % 1) - .5) * .9) % 1) - .5) * 2; raya = np.clip((.28 - z) * 9, 0, 1)[:, None]
            o = (np.array(col[0]) * (1 - raya) + np.array(col[1]) * raya) * (.72 + .34 * luz[:, None])
        C[yy, xx] = o; M[yy, xx] = 0
    ims['color'] = Image.fromarray(C.clip(0, 255).astype('u1')); ims['masc'] = Image.fromarray(M).resize(ims['masc'].size, Image.BOX)


def escribe(nom, niv, j, pz, ims):
    F = {k: np.concatenate([v[k] for v in pz.values()]) for k in ('pos', 'nor', 'uv', 'si', 'sw', 'set')}
    cl = np.c_[np.round(F['pos'], 5), np.round(F['nor'], 2), np.round(F['uv'], 5), F['si'], F['sw'], F['set']]; _, pr, inv = np.unique(cl, axis=0, return_index=True, return_inverse=True); o = np.argsort(pr); rk = np.empty(len(o), int); rk[o] = np.arange(len(o)); pr = pr[o]; ix = rk[inv.reshape(-1)]
    F = {k: v[pr] for k, v in F.items()}; b, off = b'', {}
    if len(pr) > 65535: raise SystemExit('demasiados vértices')
    for k, a in dict(pos=F['pos'].astype('<f4'), nor=np.round(F['nor'] * 127).clip(-127, 127).astype('i1'), uv=F['uv'].astype('<f4'), si=F['si'].astype('u1'), sw=F['sw'].astype('u1'), set=F['set'].astype('u1'), idx=ix.astype('<u2')).items(): off[k] = len(b); b += a.tobytes(); b += b'\0' * (-len(b) % 4)
    open(os.path.join(S, nom + niv + '.bin'), 'wb').write(b); tx = {}
    for k, im in ims.items(): tx[k] = f'{nom}{niv}_{k}.webp'; im.save(os.path.join(S, tx[k]), 'WEBP', quality=84 if k == 'color' else 80, method=6)
    j.update(verts=len(pr), tris=len(ix) // 3, off=off, idx32=False, piezas={k: len(v['pos']) // 3 for k, v in pz.items()}, texturas=tx); json.dump(j, open(os.path.join(S, nom + niv + '.json'), 'w'), separators=(',', ':'))
    print(nom + niv, 'triángulos', len(ix) // 3, 'KB', len(b) // 1024 + sum(os.path.getsize(os.path.join(S, t)) for t in tx.values()) // 1024)


for n in QUE or SOLDADOS:
    for niv in ('', '_lejos', '_muylejos', '_fondo'): viste(n, niv)
