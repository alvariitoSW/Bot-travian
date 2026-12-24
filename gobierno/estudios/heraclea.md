# Heraclea, 280 a. C.

Desde **Batallas**, elige **Mandar Roma** o **Ser Pirro**. El botón
**Ver el choque** reproduce la marcha de los dos ejércitos hasta el contacto
de la infantería. Desde ese momento puedes tomar el mando con **V**.
El terreno muestra el Siris a un costado. La batalla comienza tras el cruce.

| Acción | Control |
| --- | --- |
| Confirmar el despliegue | Enter |
| Ver una pareja de la primera fila o volver al mando | V |
| Cambiar la altura | Q y E |
| Acercarse o alejarse | Rueda del ratón |
| Observar a cámara lenta | ×½ |
| Parar y reanudar | Espacio |

Se puede entrar directamente con `?batalla=heraclea`. Para jugar con
Pirro se añade `&bando=pirro`. Las entradas `&vista=choque` y
`&vista=duelo` usan el simulador normal y avanzan hasta el primer contacto
de infantería pesada o hasta el primer encuentro sin sarisas, respectivamente.

## Decisiones de diseño

El escenario se inspira en [Plutarco, Vida de Pirro, 16–17](https://penelope.uchicago.edu/thayer/e/roman/texts/plutarch/lives/pyrrhus%2A.html).
La escala, los efectivos, el despliegue y el instante en que intervienen los
elefantes son decisiones de juego. El río forma parte del paisaje.

La lógica de bajas y moral sigue en el simulador. Los duelos visibles se
coordinan por parejas. La distancia de guardia depende del arma y del tamaño
del modelo. El alcance se calcula con las poses de Blender y se ajusta
el giro de la hoja en la mano con la pose interpolada de cada fotograma.
El escudo se mide desde su malla, incluidos el canto y el dorso. Su volumen
se inclina con el brazo. El cuerpo se aproxima con cápsulas que siguen la
pose, con brazos y piernas separados a menos de 20 m de la cámara.
Se comprueba el arma desde el regatón o el pomo hasta la punta, incluido
el recorrido entre poses consecutivas. Si el giro del arma resulta
insuficiente, el combatiente puede retroceder o dar un paso de lado.

### Cuerpos, pies y gestos (22/12)

- **Inercia.** El sitio que se dibuja (`f.px`, `f.pz` en `js/ui-mando.js`)
  va detrás del sitio que pide la formación. Nadie salta: el soldado llega
  andando. Solo es aspecto. El simulador no lee ese sitio.
- **Relevo.** Cuando varios manípulos del mismo bando acuden al mismo punto,
  el primero da la cara y los demás se dibujan detrás, en espera (`enCola`).
  La fila se mantiene al romperse el contacto, mientras sigan encimados.
  Al caer un hombre avanza el de detrás en su hilera.
- **Presencia.** Quien queda fuera del encuadre sigue ocupando su sitio.
- **Apoyos.** `apoyar` en `js/batalla/armas.js` clava cada pie donde pisó. Si
  la cadera se aleja más de 10 cm, ese pie da un paso corto, levantándose.
  El sombreador de `js/gfx/soldado.js` dobla la pierna hasta ese punto.
- **Desvíos.** El arma frenada resbala desde donde estaba y elige la salida
  libre más cercana.
- **Gestos.** En `js/gfx/movimientos.js`, la mano sale y vuelve por fuera del
  costado y el pie que da el paso se levanta. Las guardias, las paradas y la
  pica dejan libre el propio escudo y el propio tronco. Estos gestos los
  comparten las demás batallas.

Las mediciones cubren la infantería viva cercana durante el combate.
Quedan fuera los cuerpos caídos, proyectiles, caballos y elefantes.
La mano y el brazo que sujetan el arma pueden tocarla. El cálculo usa
volúmenes aproximados y puede quedar algún cruce entre fotogramas,
especialmente cuando varias picas cambian de dirección a la vez.

## Verificación

Para repetir las medidas desde la carpeta del juego, ejecuta
`node tools/blender/gestos.mjs ../taller-3d/heraclea`. Después ejecuta
`blender -b --factory-startup --python-exit-code 1 --python tools/blender/contacto.py -- ../taller-3d/heraclea`.
Compara el archivo generado `trayectorias.js` con `js/batalla/trayectorias.js`.

Las pruebas son `node test/heraclea-contactos.test.mjs`,
`node test/heraclea-apoyos.test.mjs`, `node test/heraclea.test.mjs` y
`node test/campana-mixta.test.mjs`.

Para comparar dos versiones con la misma cámara y el mismo azar, usa
`../taller-3d/heraclea/rodar2.cjs`. `auditor.mjs`, en la misma carpeta, mide
los contactos sin usar el código del motor. El combate visible es sensible a
cualquier cambio: compara varias semillas y mira los cruces por cada mil armas.
En una partida, `__mn.primeraFila()` identifica la pareja enfocada y
`__mn.armas()` informa de cruces y penetraciones en el último fotograma.
Los contadores `escudos`, `cuerpos`, `manos` y `cruces` describen la pose
dibujada. La cifra de `pendientes` indica posibles cruces en el recorrido
desde la pose anterior y `conflictos` identifica a los implicados.
`impactos` recoge el comienzo de cada contacto con un escudo u otra arma.
