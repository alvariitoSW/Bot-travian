# Cómo se hace un movimiento en Nosala
Vale para todos: el soldado, los enemigos y cualquier IA que ayude. El listón: que dé gusto mirarlo. Si parece hecho por una máquina, si algo se atraviesa o si nada pesa, no entra.

## Los siete pasos
1. **Partir de una persona grabada.** No se dibuja a mano: lo dibujado a mano ha salido mal siempre. Se miran varias tomas (`mira.py`) y se elige por el cuerpo entero, no por el nombre del archivo.
2. **Mirar si el actor hacía mímica.** Casi todos levantan cajas vacías y cortan sin hacha. Lo que no pesaba allí tiene que pesar aquí.
3. **Devolver el peso con los tiempos.** Antes de levantar, un tirón que no puede. Arriba, una pausa. Lo que cae acelera. Al soltar, el cuerpo tarda en parar. Subir cuesta cerca del doble que bajar.
4. **Devolver el peso con el cuerpo.** La cadera baja, el tronco hace contrapeso, las rodillas empujan. Se añade en capas suaves sobre lo grabado.
5. **Clavar lo que toca.** Los pies que pisan no resbalan. Las manos van a la cosa, y la cosa sigue a las manos cuadro a cuadro.
6. **Pasar la prueba del cuerpo.** `node nosala/lab/revisa.mjs <gesto> --detalle`, antes y después.
7. **Mirarlo de verdad.** De lado y de frente, a velocidad real y sin capa, que tapa. Y que lo examine a ciegas alguien que no lo ha hecho, comparándolo con un juego bueno.

## El listón
| Qué | Pasa si |
|---|---|
| Dobla mal, ya corregido | 3 % de los cuadros o menos; hasta 10 % si es un paso rápido y a la vista no se nota |
| Se atraviesa | 1 % o menos; 5 % solo entre los muslos |
| Mal en el suelo | 5 % o menos |
| Examen de fuera | mejor que lo que había, y 7 o más |
| Quien dirige el proyecto | su nota manda sobre todo lo demás |

Un número bueno no aprueba un movimiento feo. Un movimiento bonito con un brazo dentro del pecho tampoco pasa.

## De dónde se puede sacar
| Fuente | Se puede usar | Qué hay que poner |
|---|---|---|
| [CMU](http://mocap.cs.cmu.edu), en BVH en [este repositorio](https://github.com/una-dinosauria/cmu-mocap) | Sí, también para vender; no se revende la base en sí | «mocap.cs.cmu.edu, NSF EIA-0196217» |
| [100STYLE](https://zenodo.org/record/8127870): cien maneras de andar y correr | Sí, CC BY 4.0 | Autor y enlace |
| [Mesh2Motion](https://mesh2motion.org) | Sí, CC0 | Nada; se cita igual |
| LAFAN1, Bandai Namco, Noitom HiPHI | **No:** no comercial | |
| Mixamo, muestras de Rokoko | **No:** no dejan repartir los archivos, y este repositorio es público | |
| Movimientos sacados de juegos | **Nunca** | |
Lo que no esté aquí: leer su licencia y poner el enlace antes de usarlo.

**Lo aprendido a la primera.** Una versión nueva de tumbarse medía casi perfecta y el examen a ciegas prefirió dos veces la vieja: la nueva escondía la cara, y en este juego uno se tumba para vigilar. Primero, para qué sirve el gesto; después, los grados.

## La cocina
Hace falta Python con numpy y scipy (matplotlib solo para `mira.py`). En una carpeta con las capturas en `bvh/`:
```
python3 nosala/horno/cuerpo/mira.py 62_07                          hoja de contacto en v/
python3 nosala/horno/cuerpo/ficha.py 62_07                         la toma en números, cada décima
python3 nosala/horno/cuerpo/propuesta.py salida/ una.json          cuece la propuesta de otra IA (`encargos/`)
python3 nosala/horno/cuerpo/reales.py salida/ mi-receta.py         cuece lo tuyo
node nosala/lab/revisa.mjs --banco salida/reales --haz martillo --detalle
```
Para verlo moverse: `nosala/laboratorio.html?banco=<ruta a salida/reales>&haz=martillo&util=maza`. Con `&g=<gesto>` sin lo demás, abre uno de los que hay.
Una receta entera, para empezar:
```python
from reales import *
def gestos():
    T=de('62_07',0,.4)                              # la toma; de 0 a 0,4 s está de pie: ahí se miden los pies y el suelo
    T=frente(tiempos(T,[(.2,0),(1.5,1.8),(3,2.8)])) # segundo de la toma → segundo del gesto
    return[cierra(T,'martillo',golpe=1.,fin=2.7)]
```
Las piezas que hay: `tiempos` (más lento donde pesa, o hacia atrás), `cadera`, `tronco`, `abre` (la rodilla), `mano` (la muñeca a un sitio), `pies`, `une_` (casar tomas). `pesado()` es el ejemplo más completo.

**Trampas ya pisadas.** Los pies se miden con el actor de pie: en una toma donde se tumba, si no, sale de puntillas. Un gesto que empieza en el cuadro 0 del banco no arranca: por eso `pie0` va primero. Lo que se levanta del suelo sale mejor deshaciendo la bajada más deprisa que con otra toma, si la otra dobla la cadera de más.
