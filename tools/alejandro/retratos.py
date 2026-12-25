"""AQVILA · campaña de Alejandro: los retratos (bustos). Uso: python retratos.py <carpeta> [nombre …]. Mismos modelos y licencia que escenas.py."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from escenas import *
H, G = 'hero_infantry_', 'units/athenians/'; SC = ('helmet', 'weapon', 'shield')
# nombre: actor, color de la ropa, qué se le quita, semilla (cambia la cara), fondo
R = dict(
    alejandro=(ALEJ_PIE, ROJO, SC, 1), alejandro_yelmo=(ALEJ_PIE, ROJO, ('weapon', 'shield'), 1), filipo=(MAC + H + 'swordsman_philip.xml', PURPURA, SC, 1), olimpiade=('units/macedonians/female_citizen.xml', PURPURA, (), 4),
    aristoteles=(G + 'healer.xml', BLANCO, ('weapon', 'helmet'), 2), hefestion=(MAC + H + 'swordsman_demetrius.xml', AZUL, SC, 1), parmenion=(G + H + 'swordsman_themistocles.xml', ROJO, SC, 1), filotas=('units/seleucids/' + H + 'swordsman_antiochus_IV.xml', ROJO, SC, 2),
    clito=(MAC + H + 'swordsman_craterus.xml', ROJO, SC, 1), crateros=(MAC + 'infantry_spearman_c_e.xml', AZUL, SC, 5), ptolomeo=('units/ptolemies/' + H + 'swordsman_ptolemy_I.xml', VERDE, SC, 1), seleuco=('units/seleucids/' + H + 'swordsman_antiochus_III.xml', AZUL, SC, 1),
    calistenes=(G + H + 'javelinist_xenophon.xml', BLANCO, SC, 1), diogenes=('units/spartans/helot_male.xml', OCRE, ('weapon',), 3), medico=('units/hellenes/healer.xml', BLANCO, ('weapon',), 1), critodemo=('units/hellenes/healer.xml', OCRE, ('weapon',), 7), demostenes=(G + H + 'spearman_pericles.xml', BLANCO, SC, 1),
    dario=(PER + H + 'archer_xerxes.xml', PURPURA, ('weapon', 'shield'), 1), sisigambis=(PER + 'female_citizen.xml', PURPURA, (), 2), roxana=(PER + 'female_citizen.xml', (.5, .3, .05), (), 5), beso=(PER + 'infantry_javelinist_e.xml', OCRE, ('weapon', 'shield'), 3), bagoas=(PER + 'healer.xml', AZUL, ('weapon',), 2),
    memnon=(G + 'infantry_spearman_e.xml', AZUL, ('weapon', 'shield'), 2), poro=(IND + H + 'swordsman_chandragupta.xml', OCRE, ('weapon', 'shield'), 1), calano=(IND + 'hero_healer_chanakya.xml', BLANCO, ('weapon',), 1), ceno=(MAC + 'infantry_spearman_c_a.xml', ROJO, SC, 9), antipatro=('units/spartans/' + H + 'spearman_agis.xml', ROJO, SC, 1), tais=('units/athenians/female_citizen.xml', OCRE, (), 3), nearco=('units/hellenes/infantry_swordsman_c_thorakites.xml', AZUL, SC, 4), perdicas=(MAC + 'infantry_spearman_c_e.xml', ROJO, ('weapon', 'shield'), 7), soldado=(MAC + 'infantry_pikeman_a.xml', ROJO, ('weapon', 'shield'), 3))
CABEZA = dict(filipo='head_philip', parmenion='head_hele_healer_2', hefestion='head_dude', filotas='head_spart_a', clito='head_beard_wide', crateros='head_corinthian', ptolomeo='head_rome_hero_maximus', seleuco='head_viridomarus', calistenes='head_beard_small', demostenes='head_athen_pericles',
    antipatro='rome_head_veteran', ceno='head_hele_e', perdicas='head_goatee', nearco='head_newhead', dario='head_pers_darius', beso='head_pers_b', memnon='head_goatee', poro='head_chandragupta', roxana='head_female_c', sisigambis='head_pers_fem_1')
def retrato(n, sale):
    a, c, q, k = R[n]; s = Escena(lejos=(50, 60), denso=0, semilla=k, sol=(30, -140), fuerza=0, cielo=((.02, .025, .05), (.10, .055, .03)), cielo_f=1); s.f = lambda x, y: 0
    s.pon(a, 0, 0, 14, bando=c, quita=q, semilla=k, fase=.1, cambia={'*cabeza': CABEZA[n]} if n in CABEZA else {}); s.caja(0, 4, 3, 20, .1, 20, s.color((.10, .055, .03)))
    s.luz(-3.4, -4.2, 5.4, 300, (1, .70, .48), 2.2); s.luz(3.2, 2.2, 4.6, 380, (1, .5, .2), .4); s.luz(3, -4, 2.8, 70, (.6, .6, .8), 2)
    s.camara((.25, -5.2, 3.75), (0, 0, 3.74), 150); s.revela(sale, 360, 360, 40, expo=.3, vineta=.5, brillo=.2)
if __name__ == '__main__':
    d = sys.argv[1]; os.makedirs(d, exist_ok=True)
    for n in (sys.argv[2:] or list(R)): retrato(n, os.path.join(d, n + '.webp')); print('LISTO', n, flush=True)
