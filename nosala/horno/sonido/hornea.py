"""Fabrica los sonidos de Nosala y los junta en datos/son.bin (con datos/son.json, que dice dónde está cada uno).
   python3 -I nosala/horno/sonido/hornea.py [carpeta para oírlos sueltos en wav]
Mar, viento, fuego, arena, agua, piedras, aliento, latido y gaviotas: hechos aquí. Voces y golpes de hierro y madera: de assets/sonido
(autor y licencia en su LICENSE.txt; los que obligan a citar llevan «cita» al lado)."""
import sys, json, pathlib, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from taller import *
RAIZ = pathlib.Path(__file__).resolve().parents[3]; g = lambda n: graba(RAIZ / 'assets/sonido' / (n + '.mp3')); S = {}
def pon(nombre, xs, k=36, lazo=False, **o): S[nombre] = dict(x=[iguala(x if lazo else cierra(x, **o)) for x in xs], k=k, lazo=lazo)

# ---------- mar ----------
def ola(i, dur=8.2, fuerza=1.):
    """Una ola entera: se hincha, rompe a tramos a lo largo de la playa, corre la espuma arriba y se retira arrastrando arena"""
    r = azar(100 + i); R = 1.3 + .7 * r.random(); tr = [(R + q, a, r.uniform(330, 620), r.uniform(.22, .5)) for q, a in zip(np.r_[0, np.sort(r.uniform(.25, 1.9, 3))], r.uniform(.45, 1, 4))]
    C = R + 1.5 + .7 * r.random(); F = C + r.uniform(.9, 1.5)
    def E(t, f):
        tt = t[:, 0]; v = (.5 + vaiven(r, tt, .08))[:, None]; lar = (.7 + .6 * vaiven(r, tt, .45))[:, None]
        hin = cam(t, (0, 0), (R * .55, .35), (R, 1), (R + .7, .6), (C + .6, .12), (dur, 0)) * banda(f, 60, 260)
        rom = sum(a * np.clip((t - q + s) / s, 0, 1) ** 2 * np.exp(-np.maximum(t - q, 0) / .62) * (pico(f, c, .95) + .42 * np.clip((t - q + s * .4) / (s * .8), 0, 1) * pico(f, c * 3.1, .9)) for q, a, c, s in tr) * v
        esp = cam(t, (0, 0), (R, 0), (R + .8, .3), (C, .52), (F, .36), (F + 1.2, .12), (dur - .4, 0)) * (pico(f, 2500, .8) + .4 * pico(f, 5400, .6)) * lar
        cae = 1500 * 2 ** (-1.2 * cam(t, (F - .3, 0), (dur, 1))); ret = cam(t, (0, 0), (C + .3, 0), (F + .5, .34), (F + 1.7, .24), (dur - .2, 0)) * pico(f, cae, .6) * v
        return 1.25 * hin + 1.1 * rom * fuerza + .33 * esp + .5 * ret
    x = forma(r, dur, E); n = int(520 * fuerza); w = np.sort(np.clip(R + .4 + r.gamma(2.4, .75, n), 0, dur - .6))
    return x + .05 * uno(burbujas(r, dur, w, r.uniform(.0007, .0028, n))) * np.sqrt(np.mean(x ** 2)) * cam(eje(dur), (0, 0), (R, 1), (F + 1, 7), (dur, 0))
pon('ola', [ola(i, 8.2 + .5 * (i % 3), .8 + .1 * i) for i in range(5)], 26, entra=.25, sale=.8, u=.004)
def orilla(i):
    """Ola chica que lame la orilla: solo se oye de cerca"""
    r = azar(140 + i); d = 3.4
    x = forma(r, d, lambda t, f: cam(t, (0, 0), (.35, .5), (.8, 1), (1.5, .5), (d - .2, 0)) * pico(f, 1100 * 2 ** (-.9 * t / d), .8) * (.5 + vaiven(r, t[:, 0], .07))[:, None] + .35 * cam(t, (0, 0), (.9, 1), (2, .3), (d, 0)) * pico(f, 4200, .6))
    n = 260; return uno(x) + .8 * uno(burbujas(r, d, np.sort(np.clip(r.gamma(2.5, .45, n), 0, d - .3)), r.uniform(.0011, .005, n))) * cam(eje(d), (0, .3), (1, 1), (d, .1))
pon('orilla', [orilla(i) for i in range(3)], 28, entra=.12, sale=.6, u=.006)
r = azar(7); rum = forma(r, 15, lambda t, f: (.5 + .9 * vaiven(r, t[:, 0], 2.6))[:, None] * banda(f, 75, 360, .45) + (.15 + .5 * vaiven(r, t[:, 0], 1.7) ** 2)[:, None] * pico(f, 640, .9) * .8)
pon('rumor', [bucle(rum, 13, 2)], 20, True)

# ---------- viento de duna ----------
r = azar(11)
def Ev(t, f):
    q = vaiven(r, t[:, 0], 1.5)[:, None]; s = vaiven(r, t[:, 0], .35)[:, None]
    return (.35 + .8 * q) * (pico(f, 190 + 180 * q, .9) + .34 * pico(f, 420 + 420 * q * (.7 + .3 * s), .28) + .42 * pico(f, 900, .8) * (.4 + .9 * s)) + (.01 + .05 * q ** 2 * s) * pico(f, 3000, .9)
pon('viento', [bucle(forma(r, 15, Ev, 2048), 13, 2)], 26, True)

# ---------- hoguera ----------
def chasca(r, d=.12, gordo=0.):
    """Un chasquido de leña: estallido de milésimas y, si es gordo, un golpecito grave y chispas detrás"""
    f = r.uniform(900, 3600); t = eje(d); x = forma(r, d, lambda t, F: np.exp(-t / r.uniform(.0025, .007)) * (pico(F, f, .5) + .5 * pico(F, f * 2.3, .4)), 128)
    y = pasa(tope(x) + modos(d, [(f * .8, .5, .012), (f * 1.7, .25, .006)]) * .5, 260)
    if gordo: y = y + gordo * modos(d, [(150 + 90 * r.random(), .9, .05), (310, .4, .03)]); y = y + .5 * gordo * tope(granos(r, d, 500 * np.exp(-t / .04), 2500, 9000))
    return y * np.minimum(1, t / .0002)
def fuego(sem, bajo, aire, dens, d=9., cruce=1.):
    r = azar(sem); D = d + cruce; T = eje(D)
    def E(t, f):
        l = vaiven(r, t[:, 0], .085)[:, None]; m = vaiven(r, t[:, 0], .6)[:, None]; b = vaiven(r, t[:, 0], .045)[:, None]
        return bajo * (.25 + .5 * l + .5 * m) * (banda(f, 60, 200, .4) * .8 + .65 * pico(f, 340 + 170 * m, .6) * b) + aire * (.3 + .7 * m * b) * (pico(f, 1100, .8) + .4 * pico(f, 3800, .9))
    x = forma(r, D, E)
    for _ in range(int(dens * D)):   # chasquidos menudos; los gordos los echa el juego al azar, para que no se repitan
        c = chasca(r, .05) * np.exp(r.normal(-2.6, .7)); i = r.integers(0, len(x) - len(c)); x[i:i + len(c)] += c
    return bucle(x, d, cruce)
pon('llama', [fuego(21, 1., .2, 9)], 34, True); pon('baja', [fuego(22, .42, .13, 6)], 30, True); pon('brasas', [fuego(23, .05, .075, 5)], 26, True)
r = azar(31); pon('chasca', [suma((chasca(r, .14, gd), 1, 0), *[(chasca(r, .05), .25 + .4 * r.random(), .012 + .11 * r.random()) for _ in range(k)]) for gd, k in [(0, 0), (0, 1), (.3, 0), (.6, 2), (.9, 1), (0, 3), (.5, 4), (0, 0)]], 48)
def soplo(sem, d, sube, dura, grave=1., ale=11):
    """Llamarada: aire que se enciende y tiembla"""
    r = azar(sem)
    return forma(r, d, lambda t, f: cam(t, (0, 0), (sube, 1), (sube + dura * .4, .55), (d - .05, 0)) * (.45 + .75 * vaiven(r, t[:, 0], 1 / ale))[:, None] * (grave * banda(f, 60, 260, .4) + .6 * pico(f, 380 * 2 ** (.9 * cam(t, (0, 0), (sube, 1), (d, .1))), .6) + .13 * pico(f, 2400, .9)))
def lena(i):
    r = azar(330 + i); m = pasa(tono(g(f'madera{i + 1}'), .72), 90, 6000); d = 1.6; w = np.sort(.1 + r.gamma(2, .16, 9))
    return suma((tope(m), .75, 0), (modos(.25, [(88, .7, .12), (140, .35, .08)]), .8, 0), (tope(soplo(340 + i, d, .22, .9)), .85, .05), *[(chasca(r, .1, .3 * r.random()), .15 + .3 * r.random(), min(t, 1.3)) for t in w])
pon('lena', [lena(i) for i in range(3)], 40)
pon('tizon', [soplo(350 + i, .62 + .06 * i, .13 + .03 * i, .4, .8, 19) for i in range(4)], 34)
def arena_fuego(i):
    r = azar(360 + i); d = 1.7; T = eje(d); tira = granos(r, d, 26000 * cam(T, (0, .1), (.05, 1), (.16, .7), (.42, .04), (d, 0)), 1500, 9500, 1, .7)
    his = forma(r, d, lambda t, f: cam(t, (0, 0), (.1, .1), (.2, 1), (.5, .5), (d - .1, 0)) * pico(f, 5200 * 2 ** (-.7 * t), .55) * (.6 + .6 * vaiven(r, t[:, 0], .03))[:, None])
    aho = forma(r, d, lambda t, f: cam(t, (0, .8), (.14, 1), (.45, .1), (.8, 0)) * banda(f, 60, 420, .4) * (.4 + .8 * vaiven(r, t[:, 0], .06))[:, None])
    return suma((uno(tira), .6, 0), (uno(his), .5, 0), (uno(aho), .55, 0))
pon('arena_fuego', [arena_fuego(i) for i in range(3)], 36)
r = azar(370); d = 2.8; ap = uno(forma(r, d, lambda t, f: cam(t, (0, .2), (.12, 1), (.7, .5), (d - .1, 0)) * pico(f, 4200 * 2 ** (-1.2 * t / d), .7) * (.55 + .6 * vaiven(r, t[:, 0], .05))[:, None])) + .9 * uno(forma(r, d, lambda t, f: cam(t, (0, 1), (.5, .5), (1.1, 0)) * banda(f, 55, 320, .4) * vaiven(r, t[:, 0], .07)[:, None]))
pon('apaga', [suma((ap, .3, 0), *[(chasca(r, .08), .25 * np.exp(-t), t) for t in np.sort(r.uniform(.2, 2.5, 9))])], 34)

# ---------- pies en la arena ----------
def paso(sem, d, peso, talon, punta, brillo=1., tacto=1., suela=None):
    """Talón que se hunde, planta que rueda y punta que echa arena atrás"""
    r = azar(sem); T = eje(d); a = .035 * tacto; b = a + talon * (.9 + .2 * r.random()); c = b + punta * (.9 + .2 * r.random()); fc = 1500 * brillo * r.uniform(.9, 1.12)
    e = cam(T, (0, 0), (.005 * tacto, 1), (a, .8), (a + .3 * (b - a), .42), (b * .85, .30), (b, .5), (b + .4 * (c - b), .78), (c, .5), (c + .05, .2), (min(d, c + .17), 0), (d + 1, 0))
    basto = np.tanh(uno(granos(r, d, 9000, fc * .38, fc * 2.3, 1, .7)) * .8); fino = np.tanh(uno(granos(r, d, 12000, 3600, 10000, 1, .6)) * .8); roce = uno(forma(r, d, lambda t, f: pico(f, fc * .5, .8), 256))
    y = basto * e ** 1.7 * .75 + fino * e ** 1.5 * cam(T, (0, .5), (b, .6), (c, 1), (d, .7)) * .2 * brillo + roce * e ** 2 * .5
    y = np.tanh(y * 1.1) + .5 * peso * modos(d, [(74 * r.uniform(.9, 1.1), .6, .05), (128, .6, .045), (215, .4, .035)], .004)
    return y if suela is None else suma((y, 1, 0), (pasa(tope(suela), 120, 3200), .38, .004))
suela = [g(f'paso{i}') for i in (1, 2, 3, 4)]
pon('paso', [paso(400 + i, .42, .75, .13, .07, .95, 1, suela[i % 4]) for i in range(5)]); pon('corre', [paso(410 + i, .34, 1.2, .07, .06, 1.1, .6, suela[(i + 1) % 4]) for i in range(5)])
pon('paso_e', [paso(420 + i, .46, .28, .16, .09, 1.05, 1.5) for i in range(6)]); pon('corre_e', [paso(430 + i, .34, .6, .065, .055, 1.25, .8) for i in range(6)])
def patas(i):
    """Mano y rodilla, dos apoyos seguidos y un arrastre corto"""
    r = azar(440 + i); return suma((paso(450 + i, .26, .35, .05, .03, 1.2, .9), .8, 0), (paso(460 + i, .3, .5, .07, .05, .85, 1.2), 1, .10 + .03 * r.random()))
pon('patas', [patas(i) for i in range(5)])
def arrastra(i):
    r = azar(470 + i); d = 1.25; T = eje(d); e = cam(T, (0, 0), (.1, .7), (.35, 1), (.6, .55), (.8, .8), (d - .05, 0)) * (.5 + .7 * vaiven(r, T, .06))
    return np.tanh(uno(granos(r, d, 24000 * e, 700, 3200, 1, .5)) * .6) + uno(forma(r, d, lambda t, f: cam(t, *zip(T[::200], e[::200])) * pico(f, 620, .7), 512)) * .7 + np.tanh(uno(granos(r, d, 16000 * e, 3500, 9000, 1, .5))) * .12
pon('arrastra', [arrastra(i) for i in range(3)], 32)
def cae(i):
    r = azar(480 + i); T = eje(.9); c = pasa(tono(g(f'caida{i + 1}'), .85), 45, 1700)
    return suma((tope(c), .7, 0), (modos(.4, [(52, 1, .2), (84, .7, .13), (150, .35, .07)]), .8, 0), (tope(granos(r, .9, 15000 * cam(T, (0, 1), (.08, .8), (.3, .18), (.8, 0)), 900, 7000, 1)), .42, .005), (paso(490 + i, .3, .5, .06, .05), .3, .24))
pon('cae', [cae(i) for i in range(3)])
def mojado(i):
    """Arena mojada: apoyo sordo y corto, y el chupetón al despegar"""
    r = azar(500 + i); d = .36; T = eje(d); s = .15 + .03 * r.random()
    pl = forma(r, d, lambda t, f: cam(t, (0, 1), (.03, .6), (.09, .1), (.14, 0)) * pico(f, 520, .8), 256); ch = forma(r, d, lambda t, f: cam(t, (0, 0), (s, 0), (s + .05, 1), (s + .10, .2), (s + .16, 0)) * pico(f, 750 * 2 ** (5 * cam(t, (s, 0), (s + .16, .16))), .6), 256)
    w = s + .03 + .09 * r.random(14); return tope(pl) * .8 + modos(d, [(82, .8, .06), (150, .5, .045)], .003) + tope(ch) * .28 + .16 * tope(burbujas(r, d, w, r.uniform(.0012, .0035, 14))) + .22 * tope(granos(r, d, 5000 * cam(T, (0, 1), (.08, .5), (.2, .3), (.3, 0)), 1400, 6000, 1))
pon('mojado', [mojado(i) for i in range(5)])
def agua(i, d=.75, hondo=0.):
    """El pie entra en el agua, salpica y caen gotas; con «hondo», la pierna empuja el agua"""
    r = azar(520 + i + int(100 * hondo)); n = int(150 + 170 * hondo); a = .02 + .16 * hondo
    sal = forma(r, d, lambda t, f: cam(t, (0, .1), (a, 1), (a + .1, .45), (a + .3 + .3 * hondo, .1), (d - .1, 0)) * (pico(f, 1500 - 750 * hondo, .9) + (.3 - .16 * hondo) * pico(f, 4800, .6)) * (.15 + 1.1 * vaiven(r, t[:, 0], .022) ** 1.6)[:, None], 256)
    emp = forma(r, d, lambda t, f: cam(t, (0, .2), (a * 1.2, 1), (d * .55, .5), (d - .1, 0)) * pico(f, 260 + 200 * vaiven(r, t[:, 0], .12)[:, None], .6)); w = np.sort(np.clip(a * .6 + r.gamma(1.6, .10 + .07 * hondo, n), 0, d - .15))
    return uno(sal) * .55 + uno(emp) * (.25 + .5 * hondo) + uno(burbujas(r, d, w, r.uniform(.0012, .0045 + .004 * hondo, n))) * .55 + (1 - hondo * .6) * modos(d, [(110, .8, .06), (190, .5, .04)], .004)
pon('agua', [agua(i) for i in range(5)], 40); pon('vadea', [agua(i, 1.25, 1.) for i in range(4)], 36)

# ---------- piedras ----------
def piedra(i):
    r = azar(540 + i); b = [2150, 2290, 2060, 2400][i]; d = .06
    L = [(b * k * r.uniform(.985, 1.015), a, s) for k, a, s in [(1, 1, .030), (1.47, .7, .022), (2.09, .65, .016), (2.76, .4, .011), (3.9, .25, .007), (.52, .35, .022)]]
    t = eje(d); x = modos(d, L) + 1.3 * tope(forma(r, d, lambda t, f: np.exp(-t / .0016) * banda(f, 900, 9000), 64)); x = pasa(x * np.minimum(1, t / .00012), 380)
    x = suma((x, 1, 0), (x, .22, .0065 + .003 * r.random())); return eco(r, eco(r, x, .125 + .02 * i, .28, .085), .31 + .02 * i, .4, .035, 1200)
pon('piedra', [piedra(i) for i in range(4)], 48, u=.0012, sale=.12)

# ---------- voces: aliento (hecho aquí) y gritos (grabados) ----------
def soplido(r, d, pts, F, temb=.05):
    return forma(r, d, lambda t, f: cam(t, *pts) * (.75 + .5 * vaiven(r, t[:, 0], temb))[:, None] * (sum(a * pico(f, c * (1 + .06 * np.sin(6 * t)), w) for c, a, w in F) + .02) * banda(f, 250, 9000), 512)
def jadeo(i):
    """Respiración con la boca abierta, muy cerca: aire que entra, aire que sale y un fondo de garganta"""
    r = azar(560 + i); a = [.42, .5, .36, .6, .46][i]; b = [.62, .8, .5, .95, .7][i]; k = [1, .92, 1.06, .88, .97][i]
    en = soplido(r, a, [(0, 0), (.25 * a, .7), (.8 * a, 1), (a, 0)], [(1250 * k, .7, .28), (2700 * k, 1, .22), (4300 * k, .55, .25)]); T = eje(b)
    sa = soplido(r, b, [(0, 0), (.05, 1), (.3 * b, .75), (.7 * b, .25), (b, 0)], [(620 * k, 1, .32), (1150 * k, .9, .25), (2500 * k, .5, .25), (3700 * k, .2, .3)])
    p = np.zeros(len(T)); j = 0.02
    while j < b * .75: p[int(j * SR)] = r.uniform(.4, 1); j += r.uniform(.014, .034)          # la garganta, a golpecitos desiguales
    gar = sum(a * lfilter([1], [1, -2 * np.exp(-np.pi * w / SR) * np.cos(2 * np.pi * c / SR), np.exp(-2 * np.pi * w / SR)], p) for c, a, w in [(520 * k, 1, 90), (1080 * k, .8, 120), (2350 * k, .5, 200)])
    return suma((uno(en), .55, 0), (uno(sa), .9, a + .05), (tope(pasa(gar, 200)) * cam(T, (0, .4), (.12, 1), (b * .6, .3), (b, 0)), [.7, 1.1, .4, 1.3, .8][i], a + .05))
pon('jadeo', [jadeo(i) for i in range(5)], 36, entra=.02, sale=.1)
def siseo(i):
    r = azar(580 + i); P = [[(0, 0), (.03, 1), (.28, .7), (.36, 0), (.6, 0)], [(0, 0), (.02, 1), (.09, .1), (.13, .1), (.17, 1), (.42, .4), (.55, 0)], [(0, 0), (.12, .6), (.4, 1), (.62, 0), (.7, 0)], [(0, 0), (.015, 1), (.07, .05), (.12, .9), (.17, .05), (.22, 1), (.45, 0)]][i]
    return soplido(r, P[-1][0], P, [(6100 + 300 * i, 1, .16), (8300, .6, .2), (3300, .22, .3)], .02)
pon('siseo', [siseo(i) for i in range(4)], 40)
r = azar(600)
# cita: grito2 HaelDB (OGA-BY 3.0); grito5 y esfuerzo2-3 F.M.Audio (CC BY 4.0)
pon('grito_e', [suma((tope(ronco(r, tono(g(n), k), hz, .55)), 1, 0), (tope(tono(g(n), k * .97)), .5, .006)) for n, k, hz in [('grito2', .90, 62), ('grito5', .88, 55), ('esfuerzo3', .92, 70), ('grito5', 1.06, 74), ('esfuerzo2', 1.0, 58)]], 44, sale=.12)
# cita: quejido1-3 Michel Baradari (CC BY 3.0)
pon('quejido_e', [ronco(r, tono(g(n), k), 48, .35) for n, k in [('quejido1', .93), ('quejido2', .9), ('quejido3', .96)]], 42)
# cita: herido1, 2, 3 y 4 F.M.Audio (CC BY 4.0); herido5 Michel Baradari (CC BY 3.0)
pon('herida', [g(n) for n in ('herido1', 'herido4', 'herido5')], 42); pon('muere', [suma((g('herido3'), .9, 0), (soplido(r, 1.1, [(0, 0), (.1, 1), (.5, .4), (1.1, 0)], [(560, 1, .3), (1100, .8, .25), (2400, .4, .3)]), .35, .85)), g('herido2')], 42)

# ---------- hierro, madera y cuerpo ----------
pon('escudo', [suma((tope(g(f'escudo{i}')), 1, 0), (modos(.3, [(96, .8, .14), (171, .6, .1), (262, .3, .07)]), .45, 0)) for i in (1, 2, 3, 4)], 42)
def tajo(i):
    r = azar(640 + i); d = .34; v = pasa(tono(g(f'vuelo{i + 1}'), .8), 300); return suma((tope(v), .7, .02), (tope(forma(r, d, lambda t, f: cam(t, (0, 0), (.11 + .02 * i, 1), (.2, .4), (d - .04, 0)) * pico(f, 900 * 2 ** (1.5 * np.sin(np.pi * np.clip(t / .26, 0, 1))), .45), 256)), .6, 0))
pon('tajo', [tajo(i) for i in range(3)], 40)
def carne(i):
    r = azar(650 + i); d = .3; h = pasa(tono(g(['clava1', 'clava2', 'caida1'][i]), .8), 60, 2400)[:int(.32 * SR)]; w = .015 + r.gamma(1.5, .03, 26)
    return suma((tope(h), .7, 0), (modos(d, [(74, 1, .09), (128, .7, .06), (240, .35, .04)]), .8, 0), (tope(burbujas(r, d, np.minimum(w, .25), r.uniform(.002, .006, 26))), .22, 0), (tope(forma(r, d, lambda t, f: np.exp(-t / .03) * pico(f, 900, .9), 256)), .4, 0))
pon('carne', [carne(i) for i in range(3)], 42)
def lenos(i, cae_=False):
    r = azar(660 + i); m = [pasa(tono(g(f'madera{1 + (i + j) % 4}'), k), 120, 7000) for j, k in ((0, .85), (1, 1.05), (2, .78))]; a = paso(670 + i, .4, .3, .1, .07)
    return suma((tope(m[0]), .7, 0), (tope(m[1]), .35, .07 + .03 * r.random()), (tope(a), .5, 0), (modos(.25, [(80, .8, .1), (130, .5, .07)]), .8, 0), (tope(m[2]), .4, .15)) if cae_ else suma((tope(a), .28, 0), (tope(m[0]), .5, .05), (tope(m[1]), .3, .13 + .04 * r.random()))
pon('coge', [lenos(i) for i in range(3)], 40); pon('suelta', [lenos(i + 10, True) for i in range(3)], 40)
def arma(i):
    """Bronce y correa al correr: tintineo menudo"""
    r = azar(680 + i); b = [2650, 3120, 2870, 3400][i]; cuero = tope(forma(r, .22, lambda t, f: cam(t, (0, 0), (.02, 1), (.09, .3), (.2, 0)) * pico(f, 780, .5) * (.3 + vaiven(r, t[:, 0], .011))[:, None], 256)); h = pasa(tope(g(['hierro1', 'hierro3', 'hierro1', 'hierro3'][i])), 1500, 7500)[:int(.28 * SR)] * np.exp(-eje(.28) / .06)
    t = [modos(.3, [(b * k * q, a, s) for k, a, s in [(1, 1, .10), (1.58, .5, .07), (2.23, .35, .05)]]) for q in (1, 1.07)]; return suma((cuero, .6, 0), (h, .5, .012), (t[0], .16, .015), (t[1], .11, .05 + .04 * r.random()))
pon('arma', [arma(i) for i in range(4)], 36)

# ---------- cuerpo por dentro, tensión y gaviotas ----------
def latido(i):
    r = azar(700 + i); g_ = lambda f, d: suma((modos(.3, [(f, 1, d), (f * 1.9, .55, d * .7), (f * 3.1, .55, d * .5), (f * 4.6, .4, d * .4), (f * 6.7, .22, d * .3)]) * np.minimum(1, eje(.3) / .008), 1, 0)); return suma((g_(48 + i, .16), 1, 0), (g_(61 + i, .11), .7, .27 + .01 * i))
pon('latido', [latido(i) for i in range(2)], 32)
r = azar(710); ten = forma(r, 14, lambda t, f: sum(a * np.exp(-.5 * ((f - c) / 5) ** 2) * (.35 + .9 * vaiven(r, t[:, 0], s))[:, None] for c, a, s in [(52, 1, 3.1), (77, .8, 2.3), (113, .5, 1.9), (171, .22, 2.7)]) + .010 * pico(f, 900, .5) * vaiven(r, t[:, 0], 2.2)[:, None], 8192)
pon('tension', [bucle(ten, 12, 2)], 22, True)
def gaviota(i):
    """Gaviota lejana: gañidos que suben y caen, cada vez más flojos, con el aire de la playa alrededor"""
    r = azar(720 + i); K = [5, 3, 4, 1][i]; L = []; t0 = 0
    for j in range(K):
        d = (.62 if K == 1 else .30 + .05 * r.random()) * (1.25 if j == 0 else 1); T = eje(d); u = T / d; f = (980 + 60 * r.random()) * (1 + .42 * np.sin(np.pi * np.minimum(1, u * 1.5) ** .8) - .22 * u) * (1 + .012 * np.sin(2 * np.pi * 31 * T)); ph = 2 * np.pi * np.cumsum(f) / SR
        y = sum(np.sin(h * ph) * (pico(h * f, 2300, .55) + .5 * pico(h * f, 3700, .4) + .12) / h ** .35 for h in range(1, 7)); L.append((y * np.sin(np.pi * u ** .7) ** 1.2 * (1 + .25 * np.sin(2 * np.pi * 62 * T)), .9 ** j * (.8 + .2 * r.random()), t0)); t0 += d * (1.05 + .35 * r.random())
    return pasa(eco(r, suma(*L), .06, .7, .38, 4200), 500, 5200)
pon('gaviota', [gaviota(i) for i in range(4)], 30, sale=.2)

# ---------- empaquetar ----------
if __name__ == '__main__':
    fuera = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; D = RAIZ / 'nosala/datos'; bin_, ind = b'', {}; print('sonido         nº  seg   KB   volumen  pico')
    with tempfile.TemporaryDirectory() as tm:
        for n, s in S.items():
            L = []; kb = 0
            for i, x in enumerate(s['x']):
                p = pathlib.Path(tm) / 'a.ogg'; opus(x, p, s['k']); b = p.read_bytes(); L.append([len(bin_), len(b)]); bin_ += b; kb += len(b) / 1024
                if fuera: fuera.mkdir(parents=True, exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, fuera / f'{n}{i + 1}.wav'], check=True)
            ind[n] = dict(m=L, lazo=[COLCHON, round(len(s['x'][0]) / SR - COLCHON, 5)]) if s['lazo'] else dict(m=L)
            print(f"{n:12} {len(L):4} {sum(len(x) for x in s['x']) / SR:5.1f} {kb:5.0f}  {np.mean([volumen(x) for x in s['x']]):6.1f} {max(20 * np.log10(abs(x).max()) for x in s['x']):6.1f}")
    (D / 'son.bin').write_bytes(bin_); (D / 'son.json').write_text(json.dumps(dict(v=1, s=ind), separators=(',', ':'))); print('total', round(len(bin_) / 1024), 'KB,', sum(len(s['x']) for s in S.values()), 'sonidos')
