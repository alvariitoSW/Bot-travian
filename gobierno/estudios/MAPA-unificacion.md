# Mapa de unificación de la batalla (10/12/2026)

Pedido del usuario (10/12): «desde aquí quiero unificar todo, centralizar todo y hacerlo bien». Lo que se vea en
Escaramuza, en una batalla del mapa o en una maqueta tiene que ser **la misma batalla, con el mismo aspecto**: el
general en la colina, al estilo Rome II pero más sencillo, y la posibilidad de bajar a luchar con un manípulo.

## 1. Qué hay hoy y dónde

**La batalla del juego** (Escaramuza y batalla del mapa)
- Entrada: `js/ui-escaramuza.js` y la campaña (`js/game.js`) llevan a `js/ui-batalla-rapida.js`, que ofrece «en vivo»,
  «rápida» o «resolver».
- La batalla en vivo es `js/ui-mando.js`, con el simulador de manípulos `js/simulador.js`, más `mando-varios.js` y
  `fisica-batalla.js`.
- **Ya usa los soldados nuevos** (`js/gfx/soldado.js` y `assets/soldados`, tabla `NUEVO`): hastatus, triario, vélite,
  hondero, peltasta, hoplita, falangita, ibero y galo.
- Caballería y elefantes siguen con 0 A.D. (`assets/units`).
- Cámara de cine: `js/gfx/cine-mando.js`. Luz y campo: `js/gfx/campo-mando.js`, con la luz de la maqueta A y el campo
  de la B del concurso de arte del testudo.
- «Bajar a pie» abre `gobierno/maquetas/bloque/`: tu manípulo y la vista del oficial.

**El concurso de arte**
- Es el GM43d del testudo a pie (17/11), en `gobierno/maquetas/testudo-concurso/a|b|c`. Notas: B «Campo de batalla»
  84, C 75, A «Luz de cine» 73.
- El usuario aprobó la luz de A y el campo de B. Su mezcla es `testudo-luz-campo/`, **y ya está en el juego** a
  través de `campo-mando.js`.
- `concurso/` a `concurso9/` son otro concurso, de interfaz, sin relación con este.

**El muro de hoplitas** (OB-P1, `gobierno/maquetas/muro/`)
- Lo más fino que hay de cerca: yelmo corintio, capa, manos, captura de movimiento, vista de hombro, golpear y escudo.
- Motor propio en `js/batalla/` (`viva.js`, `motor.js`): moral, oleadas y sonido.
- Solo dos bloques de hoplitas. En el juego entra por un enlace: Escaramuzas, «Pruebas rápidas», «Muro hoplita».

**Mis maquetas de hoy** (estudios, no juego)
- `gobierno/estudios/MAQUETA-batalla.html`: las reglas dibujadas (contras, moral por motivos, augurio, *devotio*).
- `gobierno/maquetas/colina/`: esas reglas en 3D, **con los soldados viejos de 0 A.D.** Fue un error: no partí de lo que
  ya hay. Es la cuarta copia de lo mismo, no hay que seguirla.

## 2. El problema: tres batallas que no se hablan
| | `ui-mando.js` (juego) | muro (`js/batalla/`) | colina / maqueta (hoy) |
|---|---|---|---|
| Soldados | nuevos (sin el yelmo ni la capa del muro) | hoplita del muro, el más fino | 0 A.D. (viejos) |
| Mandar desde arriba | sí, por manípulos | no | sí, con el dedo |
| Bajar a luchar | sí, va a la maqueta `bloque` | sí, al hombro | sí, «ojos del oficial» |
| Reglas | simulador de manípulos | viva.js: moral, oleadas | contras, moral por motivos |
| Luz y campo del concurso | sí | no | no |

## 3. Comentarios del usuario en «Todas las vías» (10/12, no estaban integrados)
1. **Figuritas con física** como modo de Escaramuza, «1 contra 1», con animaciones sencillas que parezcan una batalla
   real.
2. **Vasija viva**: un narrador con voz grave que cuenta batallas históricas.
3. **El general en la colina** es «lo perfecto»: Rome II sin tanta complejidad. Desde la colina das órdenes
   encadenadas («cuando acaben, si resisten, que apoyen este flanco»), recolocas a los que huyen y bajas a luchar
   desde un manípulo. Debe ser la batalla propia del juego, con las tropas que aguante el móvil.
4. **Pixel art en diagonal**, también para narrar: antes de una batalla histórica (Alesia: la muralla, los galos
   dentro y fuera) te la cuentan con vasija y pixel art, «rollo TikTok».
5. Vías técnicas: «ok a todo esto».

## 4. Propuesta: una sola batalla, partiendo de `ui-mando.js`
No se hace otra maqueta. Se mejora la batalla que ya está en el juego, porque es la que ya tiene los soldados nuevos,
la luz del concurso, la cámara de cine y el paso a pie. Es el OB-P3 del tablero («Una sola batalla en todo el juego»,
40 M), que llega antes de lo previsto. Por orden:

1. **Mirarla primero.** Capturas a 390 px de la batalla en vivo de Escaramuza tal como está hoy, y el usuario dice qué
   le falta frente a la colina que le gustó.
2. **El hoplita del muro en el juego.** El yelmo, la capa y las manos del muro pasan a `soldado.js`, para que todos los
   hoplitas y falangitas del juego sean los del muro.
3. **La colina de Rome II en `ui-mando.js`.** Tocar unidad y luego destino, órdenes encadenadas («cuando acabes, ve a
   ese flanco»), recolocar a los que huyen y la moral con sus motivos a la vista. Las contras y los motivos salen de
   `js/batalla/` (P-ING1 y P-ING2).
4. **Bajar al oficial sin salir de la batalla.** La vista de hombro del muro dentro de `ui-mando.js`, en lugar de abrir
   otra página.
5. **Retirar lo duplicado:** colina, el enlace «Muro hoplita» suelto, y el paso de `bloque` cuando el punto 4 funcione.
6. **Después:** el modo «figuritas 1 contra 1» de Escaramuza y la narración histórica con vasija y pixel art (comentarios
   1, 2 y 4).

Toca código del juego que hoy llevan otras sesiones (`js/batalla/` lo edita ping1-moral). Por eso va en una sesión
propia, con un spec en `gobierno/specs/` antes de empezar, y el vigía lo pasa al tablero.
