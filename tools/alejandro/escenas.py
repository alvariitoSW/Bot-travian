"""AQVILA · campaña de Alejandro: las láminas. Uso: python escenas.py <carpeta de salida> [escena …]
Modelos, texturas y movimientos: 0 A.D. (Wildfire Games, CC BY-SA 3.0). Composición y luz: propias. Sin imágenes de IA."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from estudio import *
from mathutils import noise
MAC, PER, IND, HEL = 'units/macedonians/', 'units/persians/', 'units/mauryas/', 'units/hellenes/'
ALEJ, ALEJ_PIE = MAC + 'hero_cavalry_swordsman_alexander_m.xml', MAC + 'hero_infantry_swordsman_alexander.xml'
def lomas(alt=40, desde=120, esc=.006, base=.4, s=3):
    def f(x, y):
        d = max(0, math.hypot(x, y) - desde) / 300; return noise.noise((x * .04, y * .04, s)) * base + min(1, d) ** 1.4 * alt * (1 + 1.3 * noise.fractal((x * esc, y * esc, s), 1, 2.1, 6))
    return f
E_ = {}
def escena(f): E_[f.__name__] = f; return f

CAB = MAC + 'cavalry_spearman_c_m.xml'; PICAS = [MAC + 'infantry_pikeman_e.xml', MAC + 'infantry_pikeman_a.xml', MAC + 'infantry_pikeman_b.xml']
PERSAS = [PER + 'infantry_spearman_c.xml', PER + 'infantry_spearman_c2.xml', PER + 'infantry_spearman_e.xml', PER + 'infantry_spearman_a.xml']; GRIEGOS = ['units/thebans/infantry_spearman_c.xml', 'units/athenians/infantry_spearman_e.xml', 'units/athenians/infantry_spearman_a.xml']
SIN = ('helmet', 'weapon_R', 'shield', 'weapon_L'); CIUD = ['units/macedonians/female_citizen.xml', 'units/spartans/helot_male.xml', 'units/athenians/female_citizen.xml', 'units/hellenes/healer.xml']
ATARDECER = dict(sol=(9, 28), fuerza=5.5, calor=(1, .62, .32), cielo=((.10, .17, .36), (1.0, .50, .20)), niebla=(.95, .52, .26))
TARDE = dict(sol=(20, 60), fuerza=5, calor=(1, .80, .56), cielo=((.14, .27, .50), (.80, .62, .46)), niebla=(.78, .62, .46))
NOCHE = dict(sol=(35, -50), fuerza=.55, calor=(.45, .6, 1), cielo=((.004, .008, .022), (.025, .035, .075)), niebla=(.02, .03, .06))

def bosque(s, arb, puntos, mold=4, **k): s.masa(arb, puntos, 0, 180, mold=mold, **k)
def noche_fuego(s, o, **k): s.revela(o, tinte=((.86, .95, 1.18), (1.06, 1.0, .9)), brillo=.6, **k)

@escena
def portada(o):
    s = Escena(lejos=(50, 620), denso=.82, **ATARDECER)
    f0 = lomas(75, 220); s.suelo(s.terreno_mat('desert_dirt_persia_1.png', 'alpine_grass_rocky.dds', tono=(.95, .8, .6)), lambda x, y: f0(x, y) + 9 * math.exp(-((x - 6) ** 2 / 260 + (y - 2) ** 2 / 110)))
    s.pon(ALEJ, 7, 0, 62, anim=('idle',), bando=ROJO, fase=.3)
    s.masa(PICAS, s.filas(-75, 95, 50, 120, 2.7, 4.6), 0, 5, bando=ROJO, anim=('walk',))
    s.masa(CAB, s.filas(-90, -40, 30, 48, 5, 9) + s.filas(48, 100, 34, 50, 5, 9), 0, 6, bando=ROJO, anim=('walk',), mold=5)
    for x, y, r in ((-45, 125, 40), (35, 135, 45), (95, 110, 34)): s.nube(x, y, 6, r, (.8, .55, .35), .03, .35)
    s.camara((-4, -20, 12.2), (3, 12, 12.6), 32, foco=22, f=1.6); s.revela(o, expo=.25)

@escena
def pela(o):
    s = Escena(lejos=(80, 900), denso=.75, semilla=2, **TARDE)
    f0 = lomas(120, 260, base=1); s.suelo(s.terreno_mat('medit_grass_field.dds' if os.path.exists(ARTE + '/textures/terrain/types/medit_grass_field.dds.cached.dds') else 'alpine_grass_a.png', 'alpine_dirt_grass_50.dds', 9, tono=(.85, .85, .6)), f0)
    s.pon('structures/macedonians/wonder.xml', 8, 118, 0, esc=1.3); s.pon('structures/macedonians/temple.xml', -46, 96, 20, esc=1.2); s.pon('structures/macedonians/library.xml', 60, 100, -20, esc=1.1); s.pon('structures/macedonians/theater.xml', -90, 135, 30, esc=1.2)
    for x, y in s.filas(-75, 80, 45, 82, 17, 17, .22):
        if abs(x - 4) > 9: s.pon('structures/hellenes/house.xml', x, y, s.az.choice((0, 90, 180, 270)), esc=1.05)
    bosque(s, ['flora/trees/mediterranean_cypress.xml', 'flora/trees/olive.xml'], [(-30, 20), (-38, 28), (-24, 34), (30, 24), (38, 30), (46, 20), (-55, 30), (58, 32), (22, 40), (-14, 42)] + s.filas(-120, 120, 150, 190, 22, 18))
    s.masa(CIUD, [(2, 22), (5, 26), (-2, 34), (7, 40), (1, 50), (4, 60), (-3, 28), (9, 32)], 180, 60, anim=('walk', 'idle')); s.pon(CAB, 3, 8, 170, bando=ROJO, anim=('walk',)); s.pon(CAB, 8, 12, 175, bando=ROJO, anim=('walk',))
    s.camara((-6, -22, 22), (6, 70, 12), 30); s.revela(o, expo=.3)

@escena
def bucefalo(o):
    s = Escena(sol=(14, 38), fuerza=5.5, calor=(1, .7, .4), cielo=((.16, .28, .5), (.95, .66, .36)), niebla=(.92, .66, .42), lejos=(40, 500), denso=.8, semilla=3)
    s.suelo(s.terreno_mat('alpine_grass_a.png', 'alpine_dirt.dds', 8, tono=(.95, .85, .5)), lomas(70, 200, base=.8))
    s.pon('fauna/horse_pure_black.xml', 3, 4, 215, anim=('idle',), fase=.4, esc=1.0); s.pon(ALEJ_PIE, -2.4, 4.5, 130, quita=SIN, bando=ROJO, esc=.82, anim=('idle',), fase=.6)
    s.pon(MAC + 'hero_infantry_swordsman_philip.xml', -11, 16, 40, bando=ROJO, quita=('helmet',)); s.masa([MAC + 'infantry_spearman_c_e.xml'] + CIUD[1:2], [(-15, 18), (-18, 15), (-8, 20), (-21, 20), (-4, 23), (-14, 24)], 30, 15, bando=ROJO)
    bosque(s, 'flora/trees/oak.xml', [(26, 45), (44, 60), (-46, 60), (60, 40), (-70, 75)]); s.camara((1, -15, 4), (-1.5, 10, 4.2), 33, foco=19, f=1.6); s.revela(o, expo=.3)

@escena
def mieza(o):
    s = Escena(sol=(38, -50), fuerza=5, calor=(1, .88, .65), cielo=((.2, .4, .65), (.7, .78, .75)), niebla=(.62, .72, .62), lejos=(35, 300), denso=.6, semilla=8)
    s.suelo(s.terreno_mat('alpine_grass_c.png', 'alpine_forrestfloor.dds', 8, tono=(.8, .95, .6)), lomas(50, 90, base=.6)); s.pon('structures/hellenes/propylaea.xml', 14, 46, -14, esc=1.1)
    bosque(s, ['flora/trees/oak.xml', 'flora/trees/poplar.xml', 'flora/trees/olive.xml'], [(-20, 26), (-34, 38), (-10, 52), (36, 34), (44, 52), (-46, 60), (30, 62), (-26, 66), (54, 70)]); s.pon('flora/trees/oak_large.xml', -13, 13, 40)
    s.pon('units/athenians/healer.xml', -1, 5, 60, anim=('idle',), bando=BLANCO); s.pon(ALEJ_PIE, 4.5, 6, -80, quita=SIN + ('root',), esc=.85, bando=ROJO)
    for i, (x, y) in enumerate(((7, 5), (8.5, 8), (6, 10), (2.6, 11))): s.pon(CIUD[1], x, y, -70 - i * 14, esc=.84, bando=(BLANCO, AZUL, OCRE, ROJO)[i])
    s.pon('props/special/eyecandy/bench_1.xml', -5, 8, 0); s.camara((-1, -13, 4.2), (2.5, 12, 4.4), 32, foco=23, f=2); s.revela(o, expo=.5)

@escena
def queronea(o):
    s = Escena(lejos=(25, 380), denso=.72, semilla=5, **TARDE); s.suelo(s.terreno_mat('alpine_dirt_grass_50.dds', 'desert_dirt_persia_1.png', 8, tono=(.85, .85, .6)), lomas(110, 180, base=.4))
    s.pon(ALEJ, -6, 4, 110, bando=ROJO, anim=('attack_melee',), fase=.4); s.masa(CAB, [(-14, 9), (-13, 0), (-20, 5), (-21, 14), (-27, 0), (-28, 9), (-35, 5), (-34, 15), (-11, 16), (-42, 10)], 108, 9, bando=ROJO, anim=('run', 'attack_melee'))
    s.masa(GRIEGOS, [(3, 8), (3.5, 5), (4, 11), (6, 6.5), (6.5, 9.5), (5, 13.5), (2.5, 14)] + s.filas(8, 40, 3, 34, 2.7, 3), -75, 9, bando=AZUL, anim=('attack_melee', 'idle'), mold=10)
    s.pon(GRIEGOS[0], -2, -1, 70, bando=AZUL, anim=('death',), fase=1); s.pon(GRIEGOS[1], 6, .5, 200, bando=AZUL, anim=('death',), fase=1)
    for x, y, r in ((-28, 16, 16), (0, 24, 16), (30, 42, 28)): s.nube(x, y, 3, r, (.72, .6, .45), .05, .4)
    s.camara((-2, -17, 4), (-.5, 10, 4), 30, foco=23, f=3); s.revela(o, expo=.35)

@escena
def teatro(o):
    s = Escena(sol=(24, 150), fuerza=4.5, calor=(1, .86, .64), cielo=((.18, .34, .58), (.80, .74, .62)), niebla=(.80, .74, .62), lejos=(60, 500), denso=.5, semilla=9)
    s.suelo(s.terreno_mat('desert_city_tile.dds', 'desert_dirt_persia_1.png', 7, tono=(.95, .9, .8)), lomas(90, 150, base=.05)); s.pon('structures/macedonians/theater.xml', 0, 58, 180, esc=1.7)
    s.pon(MAC + 'hero_infantry_swordsman_philip.xml', 1, 5, 80, bando=BLANCO, quita=SIN, anim=('death',), fase=.96); s.pon(MAC + 'infantry_swordsman_c_thracian.xml', -9, 9, -110, bando=OCRE, anim=('run',), fase=.3, quita=('helmet',)); s.pon(ALEJ_PIE, 7, 9, -40, bando=ROJO, quita=SIN)
    s.masa(MAC + 'infantry_spearman_c_e.xml', [(14, 14), (17, 11), (12, 18), (20, 16)], -60, 12, bando=ROJO, anim=('run',)); s.masa(CIUD, [(-22, 26), (-18, 30), (-12, 32), (-6, 33), (0, 34), (6, 33), (13, 31), (19, 28), (-25, 21)], 0, 25, bando=BLANCO)
    s.camara((-4, -10, 5.5), (1, 14, 4.2), 30, foco=17, f=3); s.revela(o, expo=.35)

@escena
def tebas(o):
    s = Escena(lejos=(50, 420), denso=.35, semilla=11, **{**NOCHE, 'niebla': (.20, .06, .02)}); s.suelo(s.terreno_mat('alpine_dirt.dds', 'desert_dirt_persia_1.png', 8), lomas(60, 170, base=.3))
    ps = [(x, y) for x, y in s.filas(-65, 65, 32, 100, 19, 19, .2)]
    for i, (x, y) in enumerate(ps):
        s.pon('structures/hellenes/house.xml', x, y, s.az.choice((0, 90, 180, 270)), esc=1.1)
        if i % 2 == 0: s.llama(x + s.az.uniform(-4, 4), y - 3, 7, 9, 1500, 12)
        if i % 3 == 0: s.nube(x, y, 24, 15, (.05, .04, .035), .045, 1.3)
    s.pon('structures/hellenes/temple.xml', -12, 110, 10, esc=1.6); s.luz(0, 50, 30, 9000, (1, .35, .1), 8)
    s.pon(ALEJ, 3, 3, 170, bando=ROJO); s.pon(MAC + 'infantry_pikeman_e.xml', 10, 5, 175, bando=ROJO); s.pon(MAC + 'infantry_pikeman_a.xml', 13, 6, 190, bando=ROJO); s.masa(['units/athenians/female_citizen.xml'], [(-8, 18), (-11, 20), (-14, 17), (-6, 22), (-17, 21), (-20, 18)], -80, 12, bando=OCRE, anim=('walk',)); s.luz(-6, -8, 12, 2500, (1, .55, .3), 3)
    s.camara((-5, -17, 6), (0, 30, 9), 30, foco=22, f=3); noche_fuego(s, o, expo=1.0)

@escena
def troya(o):
    s = Escena(lejos=(70, 700), denso=.8, semilla=12, **ATARDECER)
    f0 = lomas(40, 240, base=.3); s.suelo(s.terreno_mat('beach_c.dds', 'desert_dirt_persia_1.png', 9, tono=(1, .9, .75)), lambda x, y: -.10 * (y - 16) - .004 * max(0, y - 20) ** 2 + noise.noise((x * .05, y * .05, 2)) * .5 if y > 16 else f0(x, y)); s.agua(-1.4, (.03, .08, .10))
    for x, y, g in ((-26, 62, 12), (22, 74, -8), (62, 100, -10), (-72, 110, 14), (6, 150, 0), (-34, 190, 5), (100, 180, 0)): s.pon('structures/hellenes/trireme.xml', x, y, g, z=-1.4, bando=ROJO)
    s.pon(ALEJ_PIE, 1, 6, 20, bando=ROJO, anim=('attack_melee',), fase=.3); s.masa(MAC + 'infantry_spearman_c_e.xml', [(-8, 16), (-12, 20), (9, 18), (13, 15), (17, 21), (-17, 17), (4, 24)], 10, 20, bando=ROJO, anim=('walk',))
    s.camara((-7, -13, 4.5), (3, 26, 6), 30, foco=21, f=2.5); s.revela(o, expo=.3)

@escena
def granico(o):
    s = Escena(lejos=(30, 420), denso=.75, semilla=13, **ATARDECER)
    f0 = lomas(70, 190, base=.5); s.suelo(s.terreno_mat('alpine_dirt_grass_50.dds', 'desert_dirt_persia_1.png', 8, tono=(.85, .8, .6)), lambda x, y: f0(x, y) + (4.5 if x > 13 else -3.2 + 7.7 * max(0, min(1, (x - 5) / 8)) if x > 5 else -3.2) if x > -40 else f0(x, y) + 2); s.agua(-1.7, (.04, .07, .07), rug=.12, onda=.35, esc=.35)
    s.pon(ALEJ, 1, 5, 105, z=-2.6, bando=ROJO, anim=('attack_melee',), fase=.35); s.masa(CAB, [(-8, 9), (-7, 0), (-14, 4), (-15, 13), (-21, 0), (-22, 9), (-29, 4), (-2, 14), (-10, 19), (-28, 15), (-36, 9), (-35, 1)], 100, 9, bando=ROJO, anim=('run',))
    s.masa([PER + 'cavalry_spearman_c_m.xml', PER + 'cavalry_axeman_e_m.xml', PER + 'cavalry_javelinist_e_m.xml'], [(9, 6), (12, 12), (15, 3), (18, 9), (20, 16), (24, 4), (13, 20), (27, 12), (31, 6), (22, 24), (34, 17)], -80, 10, bando=PURPURA, anim=('attack_melee', 'run'), mold=9)
    for x, y in ((-5, 2), (0, 9), (-11, 7), (-3, -1)): s.nube(x, y, -1.3, 3.5, (.9, .9, .92), .10, .4)
    s.nube(28, 30, 8, 24, (.75, .6, .42), .04, .4); s.camara((-7, -16, 1.6), (4, 12, 3), 29, foco=22, f=3); s.revela(o, expo=.35)

@escena
def gordio(o):
    s = Escena(sol=(26, -35), fuerza=6, calor=(1, .82, .56), cielo=((.2, .3, .45), (.75, .6, .45)), niebla=(.7, .56, .4), lejos=(40, 300), denso=.4, semilla=14)
    s.suelo(s.terreno_mat('desert_city_tile.dds', None, 6, tono=(.9, .82, .7)), lomas(80, 150, base=.03)); s.pon('structures/hellenes/temple.xml', 2, 42, 0, esc=1.7)
    s.pon('props/special/wagon_two_wheel_empty.xml', 5, 12, 60); s.pon(ALEJ_PIE, -1.5, 9.5, 95, bando=ROJO, anim=('attack_melee',), fase=.42, quita=('helmet', 'shield'))
    s.masa([MAC + 'infantry_spearman_c_e.xml', MAC + 'infantry_pikeman_e.xml'], [(-12, 17), (-9, 20), (-15, 13), (-4, 22), (-17, 18)], 40, 12, bando=ROJO); s.masa(PER + 'trader.xml', [(16, 18), (19, 14), (13, 22), (20, 20)], -50, 12, bando=OCRE)
    s.camara((-4, -10, 4.4), (1.5, 14, 4.6), 32, foco=20, f=1.8); s.revela(o, expo=.4)

@escena
def fiebre(o):
    s = Escena(lejos=(60, 300), denso=.2, semilla=15, **NOCHE); s.suelo(s.terreno_mat('desert_dirt_persia_1.png', None, 7), lambda x, y: 0)
    tela = s.color((.42, .30, .17), 1); s.caja(0, 21, 9, 44, .3, 18, tela); s.caja(-17, 6, 9, .3, 34, 18, tela, 8); s.caja(18, 6, 9, .3, 34, 18, tela, -8); s.caja(0, 6, 15.5, 44, 34, .3, tela)
    for x in (-9, 9): s.caja(x, 17, 8, .5, .5, 16, s.color((.15, .08, .03)))
    s.caja(2, 11, 1.1, 9, 4, 1.0, s.color((.20, .10, .04))); s.caja(2, 11, 1.75, 8.8, 3.8, .5, s.color((.40, .035, .03))); s.caja(5.4, 11, 2.2, 1.6, 3, .6, s.color((.7, .62, .48)))
    s.pon(ALEJ_PIE, 2.6, 12.2, 0, z=1.95, bando=ROJO, quita=SIN + ('root',), anim=('death',), fase=1); s.pon('units/athenians/healer.xml', -5.5, 10, 75, bando=BLANCO); s.pon(MAC + 'infantry_spearman_c_e.xml', 11, 15, -40, bando=ROJO); s.pon(MAC + 'hero_infantry_swordsman_craterus.xml', -10.5, 14.5, 45, bando=ROJO, quita=('helmet',))
    s.pon('props/special/eyecandy/table_square.xml', -9.5, 10, 0); s.pon('props/special/eyecandy/vase_hele_a.xml', -9.8, 10.2, 0, z=2.1, esc=.4)
    s.pebetero(7.6, 14.5, 5.2, 700); s.pebetero(-6.5, 16, 5.2, 700)
    s.luz(-2, 0, 9, 500, (1, .6, .35), 3); s.camara((-3.5, -4, 5.6), (.6, 12, 2.9), 34, foco=16, f=2.4); noche_fuego(s, o, expo=.9)

@escena
def isos(o):
    s = Escena(sol=(16, 60), fuerza=5, calor=(1, .78, .52), cielo=((.16, .26, .42), (.80, .62, .46)), niebla=(.72, .56, .42), lejos=(25, 420), denso=.8, semilla=4)
    s.suelo(s.terreno_mat('desert_dirt_persia_rocks.png', 'desert_dirt_rough.dds', tono=(.9, .8, .68)), lomas(140, 190))
    s.pon(PER + 'hero_chariot_archer_darius_m.xml', 13, 12, 135, bando=PURPURA, anim=('run', 'walk')); s.pon(ALEJ, -8, 6, 100, bando=ROJO, anim=('attack_melee',), fase=.45)
    s.masa(CAB, [(-16, 12), (-15, 2), (-22, 7), (-24, 15), (-30, 3), (-31, 11), (-14, 20), (-38, 7), (-22, 24), (-37, 17)], 100, 9, bando=ROJO, anim=('run',))
    s.masa(PERSAS, [(1, 9), (2.5, 12), (0, 15), (4, 7), (4, 16), (1, 19), (6, 21), (-1.5, 11.5)], -80, 12, bando=PURPURA, anim=('attack_melee',), fase=.4); s.masa(PERSAS, s.filas(-8, 60, 30, 70, 3, 4), -40, 25, bando=PURPURA, anim=('attack_melee', 'idle'))
    s.pon(PERSAS[0], 0, 2, 60, bando=PURPURA, anim=('death',), fase=1); s.pon(PERSAS[1], 7, 1, 150, bando=PURPURA, anim=('death',), fase=1)
    for x, y, r in ((-32, 16, 16), (4, 38, 24), (45, 50, 30), (-14, 46, 24)): s.nube(x, y, 3, r, (.75, .6, .45), .05, .45)
    s.camara((-1, -17, 4), (2.2, 12, 4.6), 29, foco=24, f=3.5); s.revela(o, expo=.4)

@escena
def rehenes(o):
    s = Escena(lejos=(60, 300), denso=.2, semilla=16, **NOCHE); s.suelo(s.terreno_mat('desert_city_tile_pers.png', None, 5, tono=(.8, .45, .4)), lambda x, y: 0)
    tela = s.color((.30, .05, .16), .8); oro = s.color((.8, .5, .12), .3, metal=1); s.caja(0, 27, 11, 60, .3, 22, tela); s.caja(-23, 8, 11, .3, 44, 22, tela, 8); s.caja(24, 8, 11, .3, 44, 22, tela, -8)
    for x in (-15, -5, 5, 15): s.caja(x, 24, 10, .6, .6, 20, oro)
    s.pon(ALEJ_PIE, 4, 11, -70, bando=ROJO, quita=('helmet', 'weapon_R', 'shield')); s.pon(MAC + 'hero_infantry_swordsman_craterus.xml', 8.5, 13.5, -60, bando=ROJO, quita=('helmet', 'shield'), esc=1.07)
    s.pon(PER + 'female_citizen.xml', -2.5, 10, 75, bando=PURPURA); s.masa(PER + 'female_citizen.xml', [(-8, 13), (-10.5, 11), (-7, 16.5), (-12, 15), (-14, 12)], 70, 15, bando=PURPURA); s.pon('props/special/eyecandy/treasure_persian_metal_big.xml', 15, 17, 0); s.pon('props/special/eyecandy/treasure_persian_metal_small.xml', -17, 19, 40)
    for x, y, z in ((10.5, 17, 6), (-4.5, 19, 6), (-15, 5, 6)): s.pebetero(x, y, z, 1500)
    s.luz(-3, 0, 9, 900, (1, .6, .35), 3); s.camara((-2.5, -4, 4.8), (.2, 13, 3.9), 31, foco=16, f=2.2); noche_fuego(s, o, expo=.8)

@escena
def tiro(o):
    s = Escena(sol=(18, 55), fuerza=5, calor=(1, .74, .46), cielo=((.13, .25, .46), (.88, .60, .38)), niebla=(.82, .60, .42), lejos=(70, 800), denso=.72, semilla=17)
    s.suelo(s.terreno_mat('desert_dirt_persia_rocks.png', 'desert_dirt_rocks_1.dds', 7, tono=(.95, .85, .7)), lambda x, y: (1.2 + noise.noise((x * .3, y * .3, 0)) * .5 if abs(x) < 15 + 2 * noise.noise((y * .1, 0, 4)) else 1.2 - (abs(x) - 15) * .8) if y < 118 else 2.5 - max(0, math.hypot(x * .55, y - 165) - 50) * .8); s.agua(-1.2, (.02, .09, .12), onda=.2)
    for i in range(-3, 4): s.pon('structures/carthaginians/wall_long.xml', i * 36, 122, 0, esc=1.35)
    for i in range(-2, 3): s.pon('structures/carthaginians/wall_tower.xml', i * 48, 121, 0, esc=1.35)
    for x, y in s.filas(-70, 70, 140, 175, 18, 16): s.pon('structures/carthaginians/house.xml', x, y, s.az.choice((0, 90)), esc=1.5)
    s.pon('structures/carthaginians/temple.xml', 0, 165, 0, esc=2.2); s.pon('structures/hellenes/siege_tower.xml', -7, 74, 180, esc=1.35, bando=ROJO); s.pon('structures/hellenes/siege_tower.xml', 9, 84, 180, esc=1.35, bando=ROJO); s.pon('units/hellenes/siege_lithobolos.xml', -7, 42, 180)
    for x, y, g in ((-52, 80, 60), (48, 66, -70), (70, 100, -40), (-80, 50, 80)): s.pon('structures/hellenes/trireme.xml', x, y, g, z=-1.2, bando=ROJO if x > 0 else PURPURA)
    s.masa(PICAS + [MAC + 'infantry_spearman_c_e.xml'], s.filas(-12, 12, 12, 64, 5, 7, .4), 180, 25, bando=ROJO, anim=('walk',)); s.pon('props/special/eyecandy/blocks_limestone_pile_a.xml', 7, 14, 0); s.llama(-20, 126, 20, 6, 4000, 10); s.nube(-20, 132, 42, 20, (.12, .1, .09), .10, 1.4)
    s.camara((-5, -16, 17), (2, 80, 9), 30); s.revela(o, expo=.4)

@escena
def alejandria(o):
    s = Escena(sol=(30, -60), fuerza=5.5, calor=(1, .86, .62), cielo=((.18, .36, .62), (.80, .74, .60)), niebla=(.80, .74, .62), lejos=(90, 900), denso=.65, semilla=18)
    s.suelo(s.terreno_mat('desert_dirt_persia_1.png', 'beach_c.dds', 9, tono=(1, .95, .8)), lambda x, y: noise.noise((x * .03, y * .03, 2)) * .3 - max(0, y - 95 + 12 * noise.noise((x * .02, 0, 1))) * .05); s.agua(-.6, (.02, .13, .17), onda=.1)
    cal = s.color((.85, .82, .74), em=.12)
    for k in range(-2, 4): s.caja(k * 16, 48, .28, .5, 72, .3, cal); s.caja(8, 18 + (k + 2) * 13, .28, 82, .5, .3, cal)
    s.pon(ALEJ_PIE, 2, 8, 160, bando=ROJO, quita=('helmet', 'shield', 'weapon_R')); s.pon('units/spartans/helot_male.xml', 7, 10, 195, bando=BLANCO); s.pon('units/hellenes/healer.xml', -3, 11, 150, bando=BLANCO); s.masa(CIUD[1:2] + ['units/ptolemies/female_citizen.xml'], [(-16, 26), (18, 34), (30, 28), (-24, 50), (12, 60), (38, 58)], 60, 180, bando=BLANCO, anim=('walk',))
    bosque(s, 'flora/trees/palm_date_new.xml', [(-34, 34), (-40, 44), (56, 48), (62, 40), (-52, 70), (70, 78), (-28, 86)]); s.pon('structures/hellenes/pentekonter.xml', -10, 128, 70, z=-.6, bando=ROJO); s.pon('structures/hellenes/trireme.xml', 50, 150, -60, z=-.6, bando=ROJO)
    s.camara((-4, -15, 10), (4, 40, 3), 28); s.revela(o, expo=.4)

@escena
def siwa(o):
    s = Escena(sol=(13, -40), fuerza=5.5, calor=(1, .66, .36), cielo=((.12, .22, .42), (1, .60, .30)), niebla=(.95, .62, .36), lejos=(50, 700), denso=.75, semilla=19)
    s.suelo(s.terreno_mat('desert_sand_dunes_100.dds' if os.path.exists(ARTE + '/textures/terrain/types/desert_sand_dunes_100.dds.cached.dds') else 'beach_c.dds', None, 9, tono=(1.05, .85, .6)), lambda x, y: 3.5 * noise.noise((x * .012 + .3 * noise.noise((y * .02, 0, 0)), y * .03, 7)) + 30 * max(0, min(1, (y - 230) / 200)) * (1 + noise.noise((x * .008, y * .008, 3))))
    s.pon('structures/ptolemies/temple.xml', 30, 120, -15, esc=1.6); bosque(s, 'flora/trees/palm_date_new.xml', [(8, 100), (0, 112), (14, 124), (52, 104), (60, 120), (-10, 128), (46, 140), (22, 92)])
    s.masa('fauna/camel.xml', [(-10, 22), (-5, 31), (0, 41), (5, 52), (-16, 14)], 160, 8, anim=('walk',)); s.pon(ALEJ, 1, 11, 158, bando=ROJO, anim=('walk',), quita=('helmet',)); s.masa(MAC + 'infantry_spearman_c_e.xml', [(-6, 14), (-3, 24), (4, 26), (3, 35), (8, 44), (-9, 30), (10, 34)], 160, 8, bando=ROJO, anim=('walk',))
    s.camara((-9, -13, 6), (6, 40, 7), 32); s.revela(o, expo=.3)

@escena
def gaugamela(o):
    s = Escena(sol=(15, 40), fuerza=5, calor=(1, .70, .42), cielo=((.18, .24, .36), (.92, .62, .36)), niebla=(.86, .60, .38), lejos=(35, 380), denso=.88, semilla=20)
    s.suelo(s.terreno_mat('desert_dirt_persia_1.png', 'desert_dirt_cracks.dds', 9, tono=(1, .82, .6)), lomas(20, 300, base=.2))
    s.masa(PICAS, s.filas(-34, 26, 8, 22, 2.6, 4), 180, 4, bando=ROJO, anim=('attack_melee', 'idle'), fase=.2)
    for x, y in ((-24, 48), (-4, 40), (17, 50), (36, 44)): s.pon(PER + 'chariot_archer_e_m.xml', x, y, s.az.uniform(-12, 12), bando=PURPURA, anim=('run',))
    s.masa('units/persians/elephantry_c_m.xml', [(-34, 78), (-12, 84), (12, 80), (38, 82)], 0, 8, bando=PURPURA, anim=('walk',), mold=2); s.masa(PERSAS, s.filas(-100, 100, 95, 130, 3.4, 5), 0, 8, bando=PURPURA, mold=9)
    for x, y, r in ((-24, 58, 15), (17, 60, 16), (-4, 50, 12), (50, 60, 20), (-55, 60, 24)): s.nube(x, y, 3, r, (.8, .62, .42), .06, .5)
    s.camara((-10, -13, 7.5), (0, 40, 6.5), 30, foco=30, f=4); s.revela(o, expo=.4)

@escena
def babilonia(o):
    s = Escena(sol=(24, -115), fuerza=5, calor=(1, .82, .58), cielo=((.15, .30, .54), (.82, .66, .50)), niebla=(.80, .65, .50), lejos=(80, 700), denso=.6, semilla=21)
    s.suelo(s.terreno_mat('desert_city_tile_pers.png', None, 6), lomas(30, 400, base=.02)); s.pon('structures/persians/wall_gate.xml', 0, 62, 0, esc=1.7, bando=AZUL, anim=('gate_open',), fase=0)
    for k in (-3, -2, -1, 1, 2, 3): s.pon('structures/persians/wall_long.xml', k * 61, 62, 0, esc=1.7, bando=AZUL)
    s.pon('structures/persians/gardens_struct.xml', -62, 125, 0, esc=1.5); s.pon('structures/persians/babylonian_tower.xml', 48, 130, 0, esc=3.4); s.pon('structures/persians/palace.xml', 10, 135, 0, esc=1.6)
    s.pon(ALEJ, 0, 10, 180, bando=ROJO, anim=('walk',)); s.masa(CAB, s.filas(-9, 9, 24, 52, 6, 9.5), 180, 3, bando=ROJO, anim=('walk',), mold=5)
    s.masa([PER + 'female_citizen.xml', PER + 'healer.xml'], s.filas(-34, -13, 6, 54, 4, 5, .4) + s.filas(13, 34, 6, 54, 4, 5, .4), lambda x, y: 75 if x < 0 else -75, 25, bando=PURPURA, mold=10); bosque(s, 'flora/trees/palm_date_new.xml', [(-42, 30), (44, 26), (-46, 50), (48, 48), (-40, 12), (42, 8)])
    s.camara((-5, -16, 8), (1.5, 50, 13), 28); s.revela(o, expo=.35)

@escena
def puertas(o):
    s = Escena(sol=(28, -70), fuerza=5, calor=(1, .95, .92), cielo=((.40, .52, .70), (.85, .90, .96)), niebla=(.72, .78, .86), lejos=(45, 420), cielo_f=1.8, denso=.85, semilla=22)
    def f(x, y):
        c = 14 * math.sin(y * .022); d = abs(x - c); return y * .10 + max(0, d - 9) ** 1.25 * 1.05 * (1 + .55 * noise.fractal((x * .03, y * .03, 5), 1, 2, 6)) + noise.noise((x * .15, y * .15, 1)) * .4
    s.suelo(s.terreno_mat('cliff_granite.dds', 'alpine_snow_rocky.dds', 11, tono=(.85, .85, .9), nieve=4), f, n=340)
    s.masa([MAC + 'infantry_spearman_c_e.xml'] + PICAS[:1], [(14 * math.sin(y * .022) + dx, y) for y in range(8, 110, 5) for dx in (-3.5, 0, 3.5)], 180, 10, bando=ROJO, anim=('walk',)); s.pon(ALEJ_PIE, 1, 2, 170, bando=ROJO, anim=('walk',)); s.masa(PER + 'infantry_archer_e.xml', [(-22, 48), (-25, 56), (32, 62), (36, 70), (-20, 40)], lambda x, y: 60 if x < 0 else -60, 15, bando=PURPURA, anim=('attack_ranged',))
    s.camara((-3, -15, 5.5), (5, 50, 15), 28); s.luz(-6, -10, 12, 2500, (1, .9, .8), 4); s.revela(o, expo=.9, tinte=((.90, .97, 1.10), (1.02, 1.0, .98)))

@escena
def persepolis(o):
    s = Escena(sol=(22, -120), fuerza=4.8, calor=(1, .80, .56), cielo=((.14, .28, .50), (.75, .62, .50)), niebla=(.72, .60, .50), lejos=(80, 900), denso=.7, semilla=6)
    s.suelo(s.terreno_mat('desert_city_tile_pers.png', 'desert_dirt_persia_1.png', 6), lomas(130, 260, base=.03)); s.pon('structures/persians/apadana.xml', 0, 92, 0, esc=2.1); s.pon('structures/persians/palace.xml', -78, 112, 20, esc=1.8); s.pon('structures/persians/hall.xml', 76, 108, -15, esc=2)
    for x in (-15, 15): s.pon('temp/statue_pers_bull.xml', x, 44, 0, esc=1.6)
    s.pon(ALEJ, 0, 14, 180, bando=ROJO, anim=('walk',)); s.masa(CAB, [(-9, 8), (10, 7), (-10, 18), (11, 18)], 180, 5, bando=ROJO, anim=('walk',), mold=4); s.masa(PICAS, s.filas(-40, -21, 14, 60, 3, 4) + s.filas(21, 40, 14, 60, 3, 4), lambda x, y: 90 if x < 0 else -90, 4, bando=ROJO)
    s.camara((-4, -14, 9), (1, 50, 12), 28); s.revela(o, expo=.35)

@escena
def incendio(o):
    s = Escena(lejos=(60, 420), denso=.3, semilla=23, **{**NOCHE, 'niebla': (.24, .07, .02)}); s.suelo(s.terreno_mat('desert_city_tile_pers.png', None, 6), lomas(80, 260, base=.03)); s.pon('structures/persians/apadana.xml', 0, 72, 0, esc=2.1); s.pon('structures/persians/hall.xml', 66, 92, -15, esc=2); s.pon('structures/persians/palace.xml', -70, 96, 15, esc=1.8)
    for x, y, z, t in ((-6, 50, 8, 9), (7, 52, 8, 10), (0, 66, 24, 14), (-20, 60, 24, 11), (20, 62, 25, 12), (66, 80, 22, 12), (-66, 86, 24, 12), (-2, 44, 2, 6), (40, 90, 14, 9)): s.llama(x, y, z, t * 1.2, 5000, 12)
    for x, y, z, r in ((-10, 74, 48, 22), (18, 80, 58, 28), (66, 96, 50, 22), (-66, 100, 52, 22)): s.nube(x, y, z, r, (.06, .045, .035), .035, 1.2)
    s.pon(ALEJ_PIE, -3, 9, 170, bando=ROJO, quita=('helmet', 'shield', 'weapon_R')); s.pon('units/athenians/female_citizen.xml', 2.5, 10, 185, bando=OCRE, anim=('attack_melee', 'idle')); s.llama(3.4, 9.8, 4.4, .7, 250, 22); s.masa(MAC + 'infantry_spearman_c_e.xml', [(-12, 16), (12, 17), (16, 22), (-17, 21), (-9, 26), (10, 28)], 180, 25, bando=ROJO)
    s.luz(-8, -6, 14, 2500, (1, .5, .25), 3); s.camara((-3, -14, 5.5), (0, 40, 12), 28, foco=24, f=3); noche_fuego(s, o, expo=.9)

@escena
def dario(o):
    s = Escena(sol=(6, 20), fuerza=4, calor=(1, .56, .32), cielo=((.10, .14, .28), (.95, .46, .24)), niebla=(.80, .46, .30), lejos=(40, 500), denso=.85, semilla=24)
    s.suelo(s.terreno_mat('desert_dirt_persia_rocky.png', 'desert_dirt_cracks.dds', 8, tono=(.9, .75, .65)), lomas(90, 260, base=.6)); s.pon('props/special/wagon_two_wheel_empty.xml', 5, 15, 65, esc=1.1)
    s.pon(PER + 'hero_infantry_archer_xerxes.xml', 2, 8, 80, bando=PURPURA, anim=('death',), fase=1, quita=('weapon_L', 'weapon_R')); s.pon(ALEJ_PIE, -4, 9.5, 80, bando=ROJO, quita=SIN + ('root',)); s.pon('fauna/horse_pure_black.xml', -12, 15, 100, esc=1.15); s.masa(CAB, [(-20, 26), (-26, 22), (-32, 30), (-18, 36)], 90, 10, bando=ROJO, mold=3); s.pon('flora/trees/dead_a_1.xml', 24, 34, 0)
    s.caja(2.4, 8, .75, 4.4, 2.3, .08, s.color((.45, .03, .03)), -10); s.camara((-1, -11, 4.5), (0, 14, 3.6), 32, foco=20, f=2); s.revela(o, expo=.35)

@escena
def cuco(o):
    s = Escena(sol=(24, -60), fuerza=5.5, calor=(1, .93, .82), cielo=((.18, .30, .50), (.66, .74, .84)), niebla=(.62, .72, .86), lejos=(80, 1500), denso=.6, semilla=25)
    s.suelo(s.terreno_mat('alpine_snow_a.dds', 'alpine_snow_rocky.dds', 12, tono=(.95, .97, 1.05), nieve=0), lambda x, y: 1.2 * noise.noise((x * .03, y * .03, 2)) + max(0, (y - 210)) ** 1.0 * .50 * (1 + 1.1 * noise.fractal((x * .006, y * .006, 9), 1, 2.1, 7)) + max(0, abs(x - 5) - 45) * .35 * (1 + noise.noise((x * .02, y * .02, 4))), n=340)
    s.masa([MAC + 'infantry_spearman_c_e.xml'] + PICAS, [(10 * math.sin(y * .03) + dx + s.az.uniform(-1, 1), y) for y in range(14, 112, 5) for dx in (-4, 0, 4)], 180, 14, bando=ROJO, anim=('walk',)); s.pon(ALEJ_PIE, 1, 6, 175, bando=ROJO, anim=('walk',)); s.pon('fauna/donkey.xml', 7, 13, 170, anim=('walk',)); s.pon(PICAS[0], -7, 9, 60, bando=ROJO, anim=('death',), fase=1)
    for x, y, r in ((-24, 40, 18), (30, 70, 26), (0, 110, 34)): s.nube(x, y, 5, r, (.92, .95, 1), .008, .5)
    s.camara((-4, -15, 5.5), (3, 60, 16), 25); s.revela(o, expo=.15, tinte=((.86, .97, 1.14), (.99, 1.0, 1.02)))

@escena
def clito(o):
    s = Escena(lejos=(80, 300), denso=.1, semilla=26, **NOCHE); s.suelo(s.terreno_mat('desert_city_tile_pers.png', None, 5, tono=(.75, .6, .5)), lambda x, y: 0)
    par = s.color((.36, .22, .13)); rj = s.color((.32, .05, .03)); s.caja(0, 34, 11, 80, .5, 22, par); s.caja(-32, 12, 11, .5, 50, 22, par); s.caja(32, 12, 11, .5, 50, 22, par)
    for x in (-24, -14, -5, 5, 14, 24): s.pon('props/special/eyecandy/column_doric.xml', x, 29, 0, z=0, esc=1.9)
    for x in (-19, 0, 19): s.caja(x, 33.6, 11, 6, .2, 14, rj)
    s.pon(ALEJ_PIE, -4, 10, 85, bando=ROJO, quita=('helmet', 'shield', 'weapon_R', 'root'), anim=('attack_melee',), fase=.35, cambia={}); s.pon(MAC + 'hero_infantry_swordsman_craterus.xml', 4.5, 11, -80, bando=AZUL, quita=('helmet', 'shield', 'weapon_R'), anim=('death',), fase=.35)
    for x, y in ((-13, 18), (11, 19), (-1, 22), (20, 14), (-21, 13)): s.pon('props/special/eyecandy/table_rectangle.xml', x, y, 90); s.pon('props/special/eyecandy/vase_hele_a.xml', x + 1, y, 0, z=2, esc=.9)
    s.masa(['units/spartans/helot_male.xml', MAC + 'infantry_spearman_c_e.xml', PER + 'healer.xml'], [(-9, 20), (-6, 23), (8, 22), (13, 16), (16, 20), (-17, 17), (3, 25), (-13, 14)], lambda x, y: math.degrees(math.atan2(-x, y - 10)), 15, bando=ROJO, mold=8)
    for x, y, z in ((-9.5, 25, 7), (9.5, 25, 7), (0, 27, 7), (-13, 5, 7), (14, 7, 7)): s.pebetero(x, y, z, 2200)
    s.camara((-3, -9, 5), (.5, 13, 4.3), 30, foco=20, f=2); noche_fuego(s, o, expo=.7)

@escena
def roxana(o):
    s = Escena(lejos=(80, 300), denso=.1, semilla=27, **NOCHE); s.suelo(s.terreno_mat('desert_city_tile_pers.png', None, 5, tono=(.9, .6, .45)), lambda x, y: 0)
    par = s.color((.40, .22, .12)); s.caja(0, 32, 11, 80, .5, 22, par); s.caja(-30, 12, 11, .5, 50, 22, par); s.caja(30, 12, 11, .5, 50, 22, par); oro = s.color((.8, .5, .12), .3, metal=1)
    for i, x in enumerate(range(-24, 25, 8)): s.caja(x, 31.4, 12, 5, .2, 15, s.color([(.35, .04, .05), (.10, .12, .35), (.45, .25, .05)][i % 3])); s.caja(x + 4, 31, 11, .7, .7, 22, oro)
    s.pon(ALEJ_PIE, -1.6, 9.5, 75, bando=ROJO, quita=('helmet', 'shield', 'weapon_R')); s.pon(PER + 'female_citizen.xml', 1.5, 9.5, -75, bando=(.5, .3, .05)); s.pon('props/special/eyecandy/treasure_persian_metal_small.xml', 11, 18, 0)
    s.masa([PER + 'female_citizen.xml', PER + 'healer.xml'], [(8, 20), (11, 16), (14, 21), (18, 15), (5, 23)], -40, 12, bando=PURPURA); s.masa([MAC + 'infantry_spearman_c_e.xml', 'units/spartans/helot_male.xml'], [(-9, 20), (-12, 16), (-15, 21), (-18, 15), (-5, 23)], 40, 12, bando=ROJO)
    for x, y, z in ((-7, 25, 7), (8, 26, 7), (-12, 5, 7), (12, 5, 7), (0, 27, 7)): s.pebetero(x, y, z, 2000)
    s.camara((0, -4, 4.8), (0, 13, 4.1), 32, foco=13.5, f=1.8); noche_fuego(s, o, expo=.8)

@escena
def hidaspes(o):
    s = Escena(sol=(30, 40), fuerza=1.6, calor=(.8, .88, 1), cielo=((.10, .13, .18), (.34, .40, .44)), niebla=(.30, .36, .38), lejos=(25, 280), denso=.85, semilla=28)
    s.suelo(s.terreno_mat('alpine_dirt_grass_50.dds', 'alpine_dirt.dds', 8, tono=(.6, .7, .5)), lomas(30, 200, base=.4)); s.agua(-.12, (.05, .06, .05), rug=.05, onda=.05)
    s.pon(IND + 'hero_elephant_chandragupta_m.xml', 11, 20, -25, bando=OCRE, anim=('attack_melee', 'walk'), esc=1.15); s.masa([IND + 'elephantry_c_m.xml', IND + 'elephantry_archer_e_m.xml'], [(-10, 40), (32, 36), (6, 50), (52, 48), (-34, 52), (26, 62)], -10, 12, bando=OCRE, anim=('walk', 'run'), mold=4)
    s.masa(PICAS, [(-7, 9), (-9.5, 11.5), (-5, 12.5), (-12, 9), (-11, 14), (-14.5, 12), (-8, 15.5), (-17, 9.5), (-16, 15), (-19, 13), (-2, 10)], 135, 9, bando=ROJO, anim=('attack_melee',), fase=.3); s.pon(ALEJ, -14, 0, 125, bando=ROJO, anim=('run',))
    s.masa([IND + 'infantry_archer_c.xml', IND + 'infantry_swordsman_e.xml', IND + 'infantry_spearman_e.xml'], s.filas(-50, 70, 26, 70, 4.5, 6, .3), -10, 15, bando=OCRE, anim=('attack_melee', 'idle'), mold=9); s.pon(PICAS[1], 3, 7, 100, bando=ROJO, anim=('death',), fase=1); bosque(s, ['flora/trees/tree_tropic.xml', 'flora/trees/palm_palmyra.xml', 'flora/trees/mangrove.xml'], s.filas(-120, 120, 95, 125, 22, 16), esc=1.8)
    s.camara((-7, -17, 4.2), (0, 18, 6), 28, foco=30, f=4); s.revela(o, expo=.9, tinte=((.88, .98, 1.08), (1, 1, .96)), brillo=.25, lluvia=1)

@escena
def hifasis(o):
    s = Escena(sol=(7, 10), fuerza=3.2, calor=(1, .56, .34), cielo=((.12, .14, .26), (.90, .46, .28)), niebla=(.72, .44, .34), lejos=(50, 600), denso=.85, semilla=29)
    s.suelo(s.terreno_mat('alpine_dirt.dds', 'alpine_dirt_grass_50.dds', 8, tono=(.75, .7, .55)), lambda x, y: noise.noise((x * .04, y * .04, 3)) * .4 - max(0, y - 58) * .06 if y < 230 else -10.3 + min(12, (y - 230) * .15)); s.agua(-1, (.05, .06, .07), onda=.15)
    s.pon(ALEJ_PIE, 2, 8, 180, bando=ROJO, quita=('helmet', 'shield')); s.masa(PICAS + [MAC + 'infantry_spearman_c_e.xml'], s.filas(-50, -10, 14, 52, 3.6, 4.6, .35) + s.filas(14, 54, 14, 52, 3.6, 4.6, .35), lambda x, y: math.degrees(math.atan2(2 - x, y - 8)), 18, bando=ROJO, mold=9)
    pie = s.terreno_mat('desert_city_tile_pers.png', None, 9, tono=(1.2, 1.05, .85))
    for x in (-26, 0, 26): s.caja(x, 66, 6, 9, 9, 15, pie); s.caja(x, 66, 13.6, 10.4, 10.4, .8, pie); s.caja(x, 66, 1, 11, 11, 3, pie); s.llama(x, 66, 14, 3, 2500, 14)
    bosque(s, ['flora/trees/tree_tropic.xml', 'flora/trees/palm_palmyra.xml', 'flora/trees/mangrove.xml'], s.filas(-160, 160, 240, 260, 26, 18), esc=2); s.camara((-2, -13, 7), (3, 40, 5), 29, foco=21, f=2.5); s.revela(o, expo=.45)

@escena
def malios(o):
    s = Escena(sol=(36, -130), fuerza=5, calor=(1, .86, .64), cielo=((.18, .32, .54), (.78, .68, .54)), niebla=(.76, .64, .48), lejos=(50, 400), denso=.6, semilla=30)
    s.suelo(s.terreno_mat('desert_dirt_persia_1.png', 'alpine_dirt.dds', 8, tono=(.95, .8, .62)), lomas(20, 300, base=.3))
    for k in range(-4, 5): s.pon('structures/mauryas/wall_long.xml', k * 24, 30, 0, bando=OCRE, esc=.66)
    mad = s.color((.24, .14, .06)); inc = math.radians(20)
    for x0 in (-4, 9):
        for i in range(-1, 10):
            t = i * 1.15 / 11; s.caja(x0, 24.4 + 11 * t * math.sin(inc), .3 + 11.6 * t * math.cos(inc) + .6, 1.7, .16, .16, mad)
        for dx in (-.85, .85): q = s.caja(x0 + dx, 26.2, 5.4, .24, .24, 12, mad); q.rotation_euler = (-inc, 0, 0)
    s.pon(ALEJ_PIE, -4, 26.9, 170, z=8.2, bando=ROJO, anim=('attack_melee',), fase=.4); s.pon(MAC + 'infantry_spearman_c_e.xml', -4, 25.2, 180, z=3.4, bando=ROJO, anim=('walk',)); s.pon(MAC + 'infantry_spearman_c_e.xml', 9, 25.3, 180, z=3.6, bando=ROJO, anim=('walk',))
    s.masa([MAC + 'infantry_spearman_c_e.xml'] + PICAS, s.filas(-34, 34, 4, 21, 3.6, 4.2, .4), 180, 22, bando=ROJO, anim=('run', 'attack_melee'), mold=9); s.nube(20, 14, 2, 14, (.8, .65, .45), .05, .4); s.camara((-10, -6, 7), (-1, 27, 7.4), 30); s.revela(o, expo=.35)

@escena
def gedrosia(o):
    s = Escena(sol=(50, 25), fuerza=7, calor=(1, .90, .70), cielo=((.40, .50, .62), (.98, .84, .62)), niebla=(.98, .84, .62), lejos=(35, 420), denso=.9, semilla=31)
    s.suelo(s.terreno_mat('beach_c.dds', None, 9, tono=(1.1, .92, .66)), lambda x, y: 5 * noise.noise((x * .012 + .3 * noise.noise((y * .02, 0, 0)), y * .028, 17)) + noise.noise((x * .2, y * .5, 1)) * .10)
    s.pon(ALEJ_PIE, 2, 7, 10, bando=ROJO, quita=('helmet', 'shield', 'weapon_R'), anim=('walk',)); s.masa([MAC + 'infantry_spearman_c_e.xml'] + PICAS + CIUD[:1], [(-6, 13), (6, 15), (0, 19), (-9, 22), (9, 25), (-3, 29), (4, 35), (-11, 36), (12, 40), (-1, 45), (7, 52), (-7, 54), (1, 64), (10, 70), (-5, 76)], 5, 16, bando=ROJO, anim=('walk',), quita=('helmet',), mold=8)
    s.pon(PICAS[0], -9, 5, 70, bando=ROJO, anim=('death',), fase=1); s.pon('fauna/donkey.xml', 14, 9, -80, anim=('death',), fase=1); s.pon('props/special/eyecandy/handcart_1_broken.xml', 18, 22, 30)
    for x, y, r in ((-30, 50, 24), (34, 62, 30), (0, 100, 44)): s.nube(x, y, 4, r, (1, .85, .6), .035, .4)
    s.camara((-4, -13, 4.5), (1.5, 20, 4.4), 32, foco=21, f=2.5); s.revela(o, expo=.1)

@escena
def susa(o):
    s = Escena(sol=(26, -150), fuerza=4.5, calor=(1, .84, .60), cielo=((.16, .32, .56), (.82, .70, .52)), niebla=(.80, .68, .52), lejos=(60, 400), denso=.45, semilla=32)
    s.suelo(s.terreno_mat('desert_city_tile_pers.png', None, 5), lomas(60, 300, base=.02)); s.pon('structures/persians/palace.xml', 0, 76, 0, esc=1.9); s.pon('structures/persians/apadana.xml', -72, 88, 20, esc=1.6); s.pon('structures/persians/apadana.xml', 72, 88, -20, esc=1.6)
    for i in range(8):
        for lado in (-1, 1): x, y = lado * (8.5 + (i % 2) * 9), 14 + (i // 2) * 9; s.pon(MAC + 'infantry_spearman_c_e.xml', x - 1.7, y, 45, bando=ROJO, quita=('shield', 'weapon_R', 'helmet')); s.pon(PER + 'female_citizen.xml', x + 1.7, y, -45, bando=[PURPURA, OCRE, AZUL, ROJO][i % 4])
    s.pon(ALEJ_PIE, -1.9, 11, 55, bando=ROJO, quita=('helmet', 'shield', 'weapon_R')); s.pon(PER + 'female_citizen.xml', 1.9, 11, -55, bando=(.55, .35, .05)); bosque(s, 'flora/trees/palm_date_new.xml', [(-40, 34), (40, 34), (-44, 52), (44, 52)])
    s.camara((-2, -13, 6.5), (0, 24, 6), 29, foco=24, f=3); s.revela(o, expo=.35)

@escena
def muerte(o):
    s = Escena(lejos=(80, 300), denso=.1, semilla=33, **NOCHE); s.suelo(s.terreno_mat('desert_city_tile_pers.png', None, 5, tono=(.55, .5, .6)), lambda x, y: 0)
    par = s.color((.07, .10, .24), .5); s.caja(0, 34, 12, 80, .5, 24, par); s.caja(-32, 12, 12, .5, 50, 24, par); s.caja(32, 12, 12, .5, 50, 24, par); oro = s.color((.8, .5, .12), .3, metal=1)
    for x in (-22, -11, 11, 22): s.caja(x, 32, 12, 1.4, 1.4, 24, oro)
    s.caja(0, 33.6, 12, 14, .2, 18, s.color((.32, .04, .05))); s.caja(1, 17, 1.4, 10, 5, 1.8, oro); s.caja(1, 17, 2.5, 9.6, 4.6, .5, s.color((.42, .035, .03))); s.caja(5, 17, 3, 1.6, 3.4, .6, s.color((.7, .62, .48)))
    s.pon(ALEJ_PIE, 1.8, 18, 0, z=2.7, bando=ROJO, quita=SIN + ('root',), anim=('death',), fase=1); s.masa([MAC + 'infantry_spearman_c_e.xml'] + PICAS, [(-7 - i * 2.9, 15 - (i % 2) * .7 - i * .35) for i in range(7)] , 80, 7, bando=ROJO, anim=('walk', 'idle'), quita=('helmet', 'weapon_R', 'shield'), mold=6); s.pon(MAC + 'hero_infantry_swordsman_craterus.xml', 9, 20, -60, bando=ROJO, quita=('helmet', 'shield', 'weapon_R')); s.pon(PER + 'female_citizen.xml', 11, 15, -70, bando=PURPURA); s.pon('units/hellenes/healer.xml', 3, 22, 0, bando=BLANCO)
    for x, y, z in ((-6.5, 22, 7), (9, 24, 7), (17, 8, 7), (-20, 20, 7)): s.pebetero(x, y, z, 1800)
    s.camara((-2.5, -1, 6.4), (-.8, 17, 3.9), 30, foco=18, f=2.2); noche_fuego(s, o, expo=.8)

@escena
def cortejo(o):
    s = Escena(lejos=(50, 600), denso=.82, semilla=34, **ATARDECER); s.suelo(s.terreno_mat('desert_dirt_persia_1.png', 'desert_dirt_cracks.dds', 8, tono=(1, .82, .62)), lomas(60, 260, base=.4)); s.pon('units/global/catafalque.xml', 2, 14, 70, esc=1.45)
    s.masa('fauna/horse_brown.xml', [(14, 10), (14, 15), (21, 8), (21, 13)], 110, 3, anim=('walk',), esc=1.2); s.masa(PICAS, [(-12 - i * 5, 16 + (i % 2) * 5 + i * 1.5) for i in range(9)] + [(-14 - i * 5, 10 + i * 1.2) for i in range(8)], 105, 4, bando=ROJO, anim=('walk',)); s.masa(CAB, [(30, 4), (38, 2), (31, 12), (40, 9)], 110, 4, bando=ROJO, anim=('walk',), mold=3); bosque(s, 'flora/trees/palm_date_new.xml', [(-50, 60), (-42, 70), (50, 62), (62, 80)])
    s.camara((-6, -16, 5), (3, 16, 6), 30, foco=30, f=3); s.revela(o, expo=.3)

@escena
def faro(o):
    s = Escena(lejos=(80, 900), denso=.7, semilla=35, **ATARDECER); s.agua(0, (.03, .09, .12), onda=.15); s.suelo(s.terreno_mat('desert_dirt_persia_1.png', 'beach_c.dds', 9, tono=(1, .85, .66)), lambda x, y: 3 - max(0, math.hypot(x - 30, (y - 125) * .9) - 30) * .5 if x > -40 and y > 70 else (2 - max(0, y - 6 - x * .1) * .4)); s.pon('structures/ptolemies/lighthouse.xml', 30, 120, 0, esc=2.1); s.llama(30, 112, 80, 5, 9000, 25)
    for x, y, g in ((-26, 60, 50), (6, 88, 120), (-60, 120, 60), (70, 60, -60), (-20, 180, 80)): s.pon('structures/ptolemies/trireme.xml' if x < 0 else 'structures/hellenes/pentekonter.xml', x, y, g, z=0, bando=(ROJO, AZUL)[x > 0])
    s.masa(['units/ptolemies/female_citizen.xml', 'units/spartans/helot_male.xml'], [(-6, 2), (-3, 4), (6, 3)], 170, 15, bando=BLANCO); s.camara((-3, -18, 9), (12, 80, 29), 26); s.revela(o, expo=.3)

if __name__ == '__main__':
    d = sys.argv[1]; os.makedirs(d, exist_ok=True)
    import time
    for n in (sys.argv[2:] or list(E_)):
        t = time.time(); E_[n](os.path.join(d, n + '.webp')); print('LISTA', n, round(time.time() - t), 's', flush=True)
