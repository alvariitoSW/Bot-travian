# Comprueba lo entregado leyendo datos/manticora.* como el juego: topes, suelo, pies que no resbalan y bucles que cierran.   python prueba.py
import json, os, numpy as np
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../datos/manticora'); I = json.load(open(A+'.json')); B = open(A+'.bin', 'rb').read(); g = I['g']['manticora']; n = g['n']; rd = lambda t, o, c: np.frombuffer(B, t, c, o)
P = rd('<u2', g['p'], n*4).reshape(-1, 4)[:, :3]*g['e']+g['mi']; si = rd('u1', g['si'], n*4).reshape(-1, 4); sw = rd('u1', g['sw'], n*4).reshape(-1, 4)/255.; nh = len(I['huesos']); J = np.array(I['junta']); ok = lambda c, t: print(('bien ' if c else 'MAL  ')+t)
ok(g['t'] <= 16000, f"triángulos {g['t']}"); ok(nh <= 60, f'huesos {nh}'); ok(len(B) < 1.6e6, f'{len(B)/1e6:.2f} MB'); ok(np.allclose(sw.sum(1), 1, atol=.01), 'reparto suma 1'); print('reposo: alto', P[:, 1].min().round(3), P[:, 1].max().round(3), 'sin cola', (P[:, 2].max()+1.12*1.09).round(2))
for x in ('c', 'n'): s = os.path.getsize(f'{A}_{x}.webp'); ok(s < 450e3, f'dibujo {x} {s//1024} KB')
for k, a in I['a'].items():
    M = rd('<f2', a['k'], a['n']*nh*12).astype(float).reshape(a['n'], nh, 3, 4); ok(np.isfinite(M).all(), k) if not np.isfinite(M).all() else None; mi = []
    for f in range(0, a['n'], 2): m = M[f][si]; q = np.einsum('nk,nkij,nj->ni', sw, m, np.c_[P, np.ones(n)]); i = q[:, 1].argmin(); mi.append((q[i, 1], I['huesos'][si[i, sw[i].argmax()]]))
    t = f"{k:9s} n {a['n']:3d} v {a['v']} golpe {a['golpe']} suelo mín {min(mi)[0]:+.3f} ({min(mi)[1]}) pisa {a['pisa']}"
    if a['bucle']:  # en apoyo el pie retrocede a v: resbalón por cuadro; y el salto de la última a la primera como uno cualquiera
        r = 0
        for h in ('dedos_L', 'dedos_R', 'garra_L', 'garra_R'): i = I['huesos'].index(h); q = np.einsum('fij,j->fi', M[:, i], np.r_[J[i], 1]); d = np.roll(q, -1, 0)-q; s = (q[:, 1] < .0605)&(np.roll(q, -1, 0)[:, 1] < .0605); r = max(r, np.abs(d[s][:, 2]+a['v']/a['fps']).max() if s.any() else 0)
        e = np.abs(np.roll(M, -1, 0)-M).max((1, 2, 3)); t += f" | resbala {r*1000:.1f} mm/cuadro, cierre {e[-1]:.3f} (normal {e[:-1].max():.3f})"
    print(t)
a = I['a']['cae']; M = rd('<f2', a['k'], a['n']*nh*12).astype(float).reshape(a['n'], nh, 3, 4)[-1]; q = np.einsum('nk,nkij,nj->ni', sw, M[si], np.c_[P, np.ones(n)])[:, 1]; top = si[np.arange(n), sw.argmax(1)]; print('caída, altura mínima de cada parte:', {h: round(float(q[top == i].min()), 2) for i, h in enumerate(I['huesos']) if (top == i).any()})

# lo que falló en el examen: el aguijón debe pasar la nariz sin tocar la cabeza, el salto no patina al caer, los gestos vuelven a «quieta», y al andar el pie se levanta
K = lambda k: rd('<f2', I['a'][k]['k'], I['a'][k]['n']*nh*12).astype(float).reshape(-1, nh, 3, 4); pt = lambda M, h, p: np.einsum('fij,j->fi', M[:, I['huesos'].index(h)], np.r_[p, 1]); piel = lambda m: np.einsum('nk,nkij,nj->ni', sw, m[si], np.c_[P, np.ones(n)]); D = lambda *b: np.isin(top, [I['huesos'].index(h) for h in b])
M = K('aguijon'); f = I['a']['aguijon']['golpe']; pu = pt(M, 'aguijon', I['punta']); V = piel(M[f]); ok(.75 < pu[f, 2]-V[D('cabeza')][:, 2].max() < 1.3 and 1. < pu[f, 1] < 1.5, f"aguijón: {pu[f, 2]-V[D('cabeza')][:, 2].max():.2f} m por delante de la nariz, a {pu[f, 1]:.2f} m de alto")
h = min(np.linalg.norm(piel(M[i])[D('aguijon', 'cola11', 'cola10', 'cola9')][:, None]-piel(M[i])[D('cabeza')][None, ::9], axis=2).min() for i in range(12, 30, 2)); ok(h > .3, f'aguijón: la cola pasa a {h:.2f} m de la cabeza como poco')
M = K('salta'); av = np.array(I['a']['salta']['avanza']); q = [pt(M, h, J[I['huesos'].index(h)])[:, 2]+av for h in ('dedos_L', 'dedos_R', 'garra_L', 'garra_R')]; r = max(np.ptp(x[29:]) for x in q); ok(r < .02, f'salto: al caer las patas se mueven {r*100:.1f} cm')
Q0 = K('quieta')[0]; e = {k: round(max(float(np.linalg.norm(pt(K(k)[-1:], h, J[I['huesos'].index(h)])-pt(Q0[None], h, J[I['huesos'].index(h)]))) for h in ('dedos_L', 'dedos_R', 'garra_L', 'garra_R', 'cabeza')), 3) for k in ('salta', 'zarpazo', 'aguijon', 'dispara', 'llama', 'herida')}; ok(max(e.values()) < .06, f'vuelven a la postura de quieta (m): {e}')
for k in ('anda', 'acecha'): M = K(k); z = {h: round(max(piel(m)[D(h)][:, 1].min() for m in M)*100, 1) for h in ('dedos_L', 'garra_L')}; ok(min(z.values()) > 9, f'{k}: el pie se levanta (cm) {z}')
