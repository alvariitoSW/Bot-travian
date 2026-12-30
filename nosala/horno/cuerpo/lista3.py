# Segundo banco del juego (mov2): parado, agachado, derrengado y gestos de cuando no hace nada. Se cuece con cuece3.py.
# captura, desde, hasta (segundos), tipo y opciones:
#   q parado · s agachado andando · k agachado quieto · d derrengado (recién salido del mar) · Q gesto en reposo (solo tronco, cuello y brazos)
#   R = radio de la curva (m) · vida = postura fija que respira como otra captura · nom = nombre del gesto · con = trozo que sigue · cara = la mano sigue llegando a la frente aunque bajen los hombros
L3='''
40_11 .3 3.4 q
139_02 .2 7.6 q
136_09 2.3 9.1 s
136_10 1.5 9.1 s
136_14 1.9 7.4 s
136_10 1.5 9.1 s R=1.4
136_09 2.3 9.1 s R=.7
136_09 3.67 3.67 k vida=140_07:.2:10.2
105_14 2.6 19.6 d
62_10 .2 1.35 a
62_08 .3 1.55 a
62_07 .45 1.65 a
16_31 .05 3.4 a
40_10 18.45 21.55 Q nom=mar
40_11 26.0 28.6 Q nom=mar2
81_18 .25 2.3 Q nom=frente con=81_01:4.65:5.85 cara=.85
40_10 38.7 43.7 Q nom=jarras
80_41 .9 8.3 Q nom=frio
- 0 3.4 Q nom=arena
'''
