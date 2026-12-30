# Banco de los que acechan (acechan.*, fuera del juego) y gestos sueltos (ges). Se cuece con cuece2.py.
# captura, desde, hasta (segundos), tipo, y lo que se le hace: r = más deprisa, inc = tronco adelante como poco (grados), fiera = de gatear a manos y pies,
#   zan = zancada, R = radio de la curva (m), va = arranca/para, vida = postura fija de esa captura + el balanceo de otra
L2='''
113_21 .3 11.0 v
139_02 .2 7.6 v
91_24 .3 5.3 v
142_07 14.0 24.5 l r=1.2
142_07 46.0 57.0 l r=1.25
91_25 2.2 13.4 l r=1.15
17_05 16.2 26.0 l r=1.2
91_24 7.0 11.0 l
77_34 .9 9.2 s
77_31 1.5 11.0 s
77_32 1.7 14.0 s
77_14 .4 8.0 s
77_15 .4 5.0 s
136_11 .8 7.0 s
17_03 .2 12.4 s
17_03 19.0 22.0 s
77_01 1.7 5.0 k
77_06 4.2 9.3 k
77_06 2.5 2.5 k vida=140_06:8.5:17
142_16 35.0 35.0 k vida=140_07:.2:10.2
77_13 .9 11.2 r inc=12
77_12 .9 7.2 r inc=12
77_10 1.0 4.7 r inc=12
77_11 .8 2.6 r inc=12
127_37 .7 1.55 r inc=12
127_38 .95 1.6 r inc=12
143_03 1.0 2.0 r inc=14
143_02 .03 1.3 r inc=12
127_03 .9 2.4 r inc=14
127_07 .03 1.05 r inc=14
127_08 .03 1.0 r inc=14
16_35 .06 1.35 r inc=14
133_01 4.45 7.9 m fiera
133_02 3.55 8.2 m fiera R=1.2
133_02 3.55 8.2 m fiera r=1.8 zan=1.15
133_01 4.45 7.9 m fiera r=1.7 zan=1.15 R=1.1
133_02 3.55 8.2 m fiera r=2.1 zan=1.35
133_02 3.55 8.2 m fiera r=2.4 zan=1.5
133_02 3.55 8.2 m fiera r=1.9 zan=1.25 R=1.6
133_01 4.45 7.9 m fiera r=1.4 va=1
133_02 3.55 8.2 m fiera r=1.5 zan=1.1 va=-1
111_03 3.5 9.3 m fiera r=1.4 zan=1.2 R=.55
120_02 8.2 8.2 n vida=140_06:8.5:16
133_02 5.55 5.55 n fiera vida=140_07:2:9
'''
# mira = a qué apunta el rumbo del gesto: la mano al dar (si no se dice), el asta, hacia donde va o de donde viene, la cadera al empezar, al acabar o de media
# gesto: trozos captura:desde:hasta[:ritmo[:espejo]], encadenados; marcas en segundos de la primera captura… salvo las que llevan +, que son del gesto ya hecho
G='''
tajo1 86_04:42.7:43.8:1.15 golpe=43.22 fin=43.6
tajo2 15_13:12.8:13.9:1.1 golpe=13.42 fin=13.75
coge 02_06:.4:1.95 golpe=1.2 fin=1.75
echa 02_05:9.65:10.75 golpe=10.12 fin=10.6
daño 76_03:3.72:4.65:1.1 golpe=3.8 fin=4.45 mira=ini
cae 90_18:.35:2.35 golpe=1.1 fin=2.2 mira=ini
levanta 140_08:.9:5.6:1.2 golpe=4.6 fin=5.3 mira=fin
arriba 76_03:6.55:7.2,vida:140_07:1:3.2,76_03:7.3:8.1 mira=med
zarpa1 17_10:17.5:18.6 golpe=18.07 fin=18.45
zarpa2 76_02:8.6:9.75:1.15:1 golpe=9.2 fin=9.6
salto 90_21:4.05:5.75 golpe=5.3 fin=5.7 vuela=4.75:5.3:.65 suelo=.65:1.35 mira=va
lanzada 76_02:8.6:9.85:1.1 golpe=9.2 fin=9.7 lanza mira=asta
retrocede 76_03:3.0:3.5,76_11:1.05:2.6:1.25 golpe=3.05 fin=+1.3 mira=viene
cae2 90_16:2.35:2.72,90_16:3.4:4.5 golpe=+.75 fin=+1.2 baja mira=ini
arrastra 81_08:.95:10.6 golpe=2.35 fin=10.4 sost=4.4:9.9 mira=viene
tira 113_24:6.35:7.7:1.15 golpe=7.15 fin=7.55
roba 127_38:.03:1.62 golpe=.55 fin=1.3 mira=va
señal 62_07:1.35:6.4 golpe=+1.2 fin=+4.6 sost=+1.1:+4.1 piedras mira=med
sienta 114_16:2.5:6.95:1.25,82_05:.3:18.0:.9 golpe=+3.3 fin=+22.5 sost=+3.9:+22.6 mira=fin
alza 140_03:3.55:6.25:1.15 golpe=5.3 fin=6.0 mira=ini
'''
