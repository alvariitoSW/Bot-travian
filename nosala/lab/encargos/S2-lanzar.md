Trabajas en Nosala, un juego de supervivencia en la Antigüedad. Eres una de tres IA que mejoran los movimientos del soldado. El listón: que dé gusto mirarlo, como en los buenos juegos de aventuras. Si parece hecho por una máquina o si nada pesa, no entra.

No hace falta ejecutar nada ni abrir otros archivos: aquí está todo lo que necesitas. Las pruebas las pasa Claude al recoger tu respuesta, y te devuelve los números. Hasta el 13 de enero de 2027 solo se propone.

# Encargo S2 · Tirar la jabalina
Una lanza de madera de 1,8 m. La fuerza sale de la pierna de atrás, pasa por la cadera y el brazo llega el último, como un látigo. Después de soltar, el cuerpo sigue y un paso lo frena.

**Cómo está hoy** (medido el 30/12/2026, ya corregido): dobla mal el 14 % del tiempo, porque el hombro derecho gira hasta 25 grados de más; los muslos se atraviesan el 4 %. Está dibujado a mano.

**La toma.** 124_01 es un lanzamiento de béisbol. Mira en los datos con qué mano tira y dilo: el soldado tira con la derecha, y si hace falta se le da la vuelta en espejo. Levanta mucho la rodilla, y un hoplita no. El actor no llevaba lanza. Propón qué trozo vale, a qué ritmo, y por dónde tiene que pasar la mano para que la lanza vaya recta hacia delante y no le roce la cabeza. El gesto, entre 1,6 y 2,6 segundos.

## Qué entregas
Una propuesta en JSON, en un archivo `propuestas/<tu nombre>-S2.json` de tu copia; si no puedes escribir archivos, pégala en la respuesta. Y debajo, en menos de 200 palabras: por qué esos tiempos, qué tiene que notar quien lo mire y qué es lo que más dudas. Este es el formato; los números son de relleno:
```json
{"toma":"124_01","de_pie":[0,1.2],
 "tiempos":[[1.4,0],[2.4,1.2]],
 "cadera":[[0,0,0,0],[1.0,0,-0.04,0]],
 "tronco":[[0,0],[1.0,8]],
 "palmas":false,
 "golpe":1.0}
```
- `tiempos`: [segundo de la toma, segundo del gesto]. Es lo más importante. Entre dos puntos, el actor va más despacio o más deprisa. El segundo de la toma puede ir hacia atrás.
- `cadera`: [segundo del gesto, x, y, z] en metros que se suman, 0,3 como mucho. Los pies no se mueven.
- `tronco`: [segundo del gesto, grados] que se suman hacia delante; negativo, hacia atrás. 45 como mucho.
- `mano_izq` y `mano_der`, si hacen falta: [segundo del gesto, x, y, z, fuerza]; la muñeca va a ese punto, con fuerza de 0 (lo que hizo el actor) a 1. Mismos ejes que la tabla, contados desde donde está el actor en el primer cuadro del gesto.
- `palmas`: true si las manos se apoyan en el suelo.
- `de_pie`: de qué segundo a qué segundo de la toma está de pie y quieto; ahí se miden los pies.
- `golpe`: el segundo del gesto en el que pasa lo importante.
Todo lo que sumes tiene que entrar y salir en 0,3 s o más, o dará un tirón.

## Cómo se pesa
Antes de un esfuerzo hay un intento que no puede. Arriba, una pausa. Lo que cae acelera. Al acabar, el cuerpo tarda en parar. Subir cuesta cerca del doble que bajar. Dos tiempos iguales seguidos parecen de máquina.

## Cómo se te va a juzgar
1. Con la prueba del cuerpo: doblar mal, 3 % de los cuadros o menos; atravesarse, 1 %; suelo, 5 %.
2. A ciegas, en vídeo, al lado de la versión de otra IA y de la de ahora. Gana la que parezca una persona a la que le cuesta.

## Los datos: 124_01
```
Toma CMU 124_01, de 0.0 a 5.4 s. «seg» es el segundo de la toma. tronco: grados hacia delante. rumbo: grados que ha girado. codo y rodilla: 0 = recto. vel: metros por segundo.
seg   cadera tronco rumbo | mano izq x,y,z     vel codo | mano der x,y,z     vel codo | rodilla izq der | tobillo izq y,z  der y,z
  0.0  0.91      2     0  |  0.04  1.13  0.29  0.1   89 | -0.09  1.09  0.29  0.0   90 |   45   36      | 0.10 -0.01   0.10  0.01
  0.1  0.91      3    -0  |  0.02  1.13  0.29  0.1   89 | -0.09  1.09  0.29  0.0   90 |   49   36      | 0.11  0.01   0.10  0.01
  0.2  0.91      2    -2  |  0.02  1.13  0.29  0.1   90 | -0.10  1.09  0.29  0.1   90 |   44   36      | 0.09  0.03   0.10  0.01
  0.3  0.91      1    -3  |  0.03  1.14  0.29  0.1   90 | -0.10  1.10  0.30  0.1   89 |   43   36      | 0.09  0.03   0.10  0.01
  0.4  0.91      0    -3  |  0.04  1.14  0.30  0.0   90 | -0.09  1.10  0.30  0.1   89 |   42   37      | 0.09  0.03   0.10  0.01
  0.5  0.91      0    -4  |  0.04  1.14  0.30  0.0   90 | -0.09  1.10  0.29  0.0   88 |   42   37      | 0.09  0.03   0.10  0.01
  0.6  0.91      0    -4  |  0.03  1.14  0.29  0.1   90 | -0.09  1.10  0.29  0.1   88 |   42   37      | 0.09  0.03   0.10  0.01
  0.7  0.91      0    -4  |  0.02  1.14  0.29  0.1   90 | -0.10  1.10  0.29  0.1   88 |   42   37      | 0.09  0.03   0.10  0.01
  0.8  0.91     -0    -5  |  0.01  1.14  0.28  0.1   90 | -0.11  1.09  0.28  0.1   88 |   42   37      | 0.09  0.03   0.10  0.01
  0.9  0.91     -0    -5  |  0.00  1.14  0.28  0.1   90 | -0.12  1.09  0.27  0.1   88 |   42   38      | 0.09  0.03   0.10  0.01
  1.0  0.91     -1    -5  | -0.00  1.14  0.28  0.1   90 | -0.12  1.09  0.27  0.0   88 |   42   38      | 0.09  0.03   0.10  0.01
  1.1  0.91     -1    -6  | -0.01  1.14  0.28  0.1   90 | -0.12  1.09  0.27  0.0   88 |   42   39      | 0.09  0.03   0.10  0.01
  1.2  0.91      0    -6  | -0.02  1.15  0.28  0.1   92 | -0.13  1.10  0.27  0.1   88 |   44   40      | 0.09  0.03   0.10  0.01
  1.3  0.91      4    -4  | -0.02  1.15  0.28  0.1   93 | -0.12  1.10  0.28  0.1   89 |   47   41      | 0.10  0.03   0.10  0.01
  1.4  0.91      8    -1  | -0.03  1.16  0.28  0.2   96 | -0.11  1.10  0.27  0.2   92 |   53   40      | 0.12 -0.04   0.10  0.01
  1.5  0.91      9     0  | -0.02  1.17  0.24  0.5   99 | -0.11  1.12  0.24  0.5   95 |   62   38      | 0.18 -0.24   0.10  0.01
  1.6  0.91      9     4  | -0.01  1.18  0.18  0.6  103 | -0.09  1.13  0.19  0.6   98 |   57   38      | 0.21 -0.42   0.10  0.01
  1.7  0.90     10    10  |  0.00  1.18  0.12  0.7  106 | -0.07  1.13  0.13  0.7  102 |   39   41      | 0.17 -0.53   0.10  0.00
  1.8  0.88     11    15  |  0.04  1.17  0.04  0.9  109 | -0.03  1.11  0.07  0.8  106 |   31   46      | 0.12 -0.59   0.10  0.00
  1.9  0.87      9    19  |  0.08  1.17 -0.03  0.8  110 |  0.03  1.11  0.00  0.8  105 |   31   45      | 0.09 -0.60   0.10 -0.00
  2.0  0.87      6    22  |  0.11  1.18 -0.09  0.5  112 |  0.07  1.14 -0.06  0.6  105 |   30   43      | 0.08 -0.60   0.10 -0.00
  2.1  0.87      2    21  |  0.12  1.21 -0.11  0.3  113 |  0.08  1.17 -0.08  0.4  106 |   30   43      | 0.08 -0.60   0.10 -0.00
  2.2  0.86     -2    15  |  0.08  1.24 -0.10  0.5  115 |  0.06  1.21 -0.07  0.5  108 |   29   49      | 0.08 -0.60   0.10  0.00
  2.3  0.84     -8     8  |  0.03  1.27 -0.09  0.6  117 |  0.01  1.25 -0.05  0.7  111 |   29   57      | 0.09 -0.60   0.10  0.00
  2.4  0.84    -15    -0  | -0.01  1.29 -0.08  0.5  117 | -0.05  1.28 -0.03  0.6  116 |   36   61      | 0.14 -0.58   0.10  0.01
  2.5  0.85    -22   -10  | -0.04  1.32 -0.06  0.6  118 | -0.09  1.32 -0.02  0.6  118 |   61   59      | 0.21 -0.43   0.10  0.01
  2.6  0.86    -24   -19  | -0.07  1.36 -0.00  1.0  115 | -0.12  1.35  0.03  0.8  118 |  102   56      | 0.30 -0.11   0.10  0.02
  2.7  0.86    -22   -26  | -0.10  1.38  0.12  1.6  101 | -0.14  1.36  0.12  1.2  108 |  111   55      | 0.38  0.30   0.10  0.02
  2.8  0.86    -20   -29  | -0.11  1.39  0.30  2.0   69 | -0.18  1.34  0.25  1.5   84 |   82   54      | 0.61  0.72   0.10  0.02
  2.9  0.87    -19   -31  | -0.00  1.40  0.48  2.2   32 | -0.22  1.19  0.33  2.1   51 |   43   55      | 0.93  0.93   0.10  0.03
  3.0  0.86    -16   -30  |  0.20  1.46  0.54  2.2   21 | -0.24  0.95  0.30  2.3   23 |   28   56      | 1.06  0.97   0.10  0.03
  3.1  0.86    -12   -24  |  0.42  1.51  0.51  2.2   23 | -0.26  0.81  0.14  1.8   15 |   25   56      | 0.98  1.00   0.09  0.03
  3.2  0.85     -6   -15  |  0.61  1.52  0.44  2.0   23 | -0.34  0.85 -0.00  1.8   25 |   27   55      | 0.77  0.99   0.09  0.03
  3.3  0.83     -3    -5  |  0.78  1.47  0.33  2.1   21 | -0.42  1.06 -0.04  2.6   38 |   31   52      | 0.53  0.89   0.09  0.03
  3.4  0.81     -1     7  |  0.92  1.32  0.20  2.8   20 | -0.35  1.34  0.05  3.4   54 |   35   49      | 0.32  0.72   0.11  0.03
  3.5  0.78      1    20  |  0.95  1.04  0.07  3.2   19 | -0.12  1.55  0.27  4.3   62 |   45   45      | 0.17  0.54   0.15  0.05
  3.6  0.74      9    56  |  0.88  0.75  0.06  2.3   30 |  0.29  1.61  0.55  6.5   65 |   58   29      | 0.09  0.47   0.20  0.20
  3.7  0.73     34    87  |  0.90  0.61  0.13  0.7   35 |  1.13  1.39  0.80  9.5   58 |   59   60      | 0.09  0.47   0.24  0.37
  3.8  0.81     52    95  |  0.84  0.64  0.17  1.2   53 |  1.32  0.70  0.33  5.8   40 |   47   57      | 0.09  0.47   0.29  0.45
  3.9  0.83     58   111  |  0.72  0.73  0.16  1.5   48 |  0.93  0.76  0.12  3.3   31 |   42   41      | 0.09  0.47   0.39  0.64
  4.0  0.85     59   117  |  0.66  0.84  0.16  0.9   51 |  0.80  0.92  0.28  1.6   55 |   38   47      | 0.09  0.48   0.51  0.90
  4.1  0.88     54   116  |  0.65  0.89  0.19  0.6   55 |  0.85  0.89  0.38  1.8   69 |   36   54      | 0.09  0.48   0.52  1.03
  4.2  0.89     47   113  |  0.67  0.88  0.26  0.9   52 |  1.04  0.75  0.48  2.6   51 |   37   55      | 0.09  0.49   0.41  1.06
  4.3  0.89     37   110  |  0.74  0.83  0.33  1.2   52 |  1.23  0.81  0.62  1.9   48 |   40   49      | 0.09  0.49   0.23  1.00
  4.4  0.87     26   106  |  0.85  0.83  0.39  1.4   59 |  1.27  0.93  0.69  1.3   56 |   42   48      | 0.09  0.49   0.15  0.93
  4.5  0.87     16   101  |  0.94  0.91  0.47  1.5   66 |  1.20  1.03  0.71  1.3   69 |   40   43      | 0.09  0.49   0.12  0.93
  4.6  0.89     10    94  |  0.98  1.02  0.56  1.3   73 |  1.06  1.08  0.72  1.4   78 |   40   42      | 0.10  0.49   0.12  0.92
  4.7  0.91      6    86  |  0.97  1.10  0.65  1.1   78 |  0.94  1.10  0.77  1.1   81 |   48   41      | 0.12  0.48   0.12  0.92
  4.8  0.92      3    75  |  0.91  1.13  0.72  0.9   84 |  0.86  1.10  0.81  0.9   82 |   56   39      | 0.17  0.43   0.12  0.92
  4.9  0.91      1    66  |  0.84  1.14  0.76  0.7   86 |  0.78  1.10  0.86  0.8   85 |   54   40      | 0.19  0.37   0.11  0.92
  5.0  0.90      1    59  |  0.77  1.13  0.76  0.6   85 |  0.70  1.08  0.86  0.8   88 |   43   41      | 0.15  0.33   0.11  0.92
  5.1  0.90      4    52  |  0.72  1.13  0.73  0.7   85 |  0.63  1.08  0.81  0.9   89 |   35   36      | 0.11  0.33   0.11  0.91
  5.2  0.91      6    45  |  0.66  1.12  0.68  0.7   87 |  0.57  1.08  0.75  0.8   89 |   35   36      | 0.10  0.32   0.12  0.83
  5.3  0.92      6    40  |  0.62  1.12  0.63  0.5   88 |  0.52  1.09  0.69  0.6   89 |   39   45      | 0.11  0.32   0.12  0.68
```
