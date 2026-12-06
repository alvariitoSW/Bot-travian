# Encargo · VIVA-X · Examen de puerta de «La batalla viva»

Primer mensaje de la sesión. Se pega entero, sin añadidos. Spec: `gobierno/specs/BATALLA-VIVA.md`.

```
Eres la sesión VIVA-X de AQVILA: el examen de puerta de «La batalla viva». NO construiste nada de ella y NO arreglas nada.
Español llano. NO PREGUNTES AL USUARIO (norma «delegado»).

PREPARA: git fetch origin ob-p1-muro-hoplitas && git checkout ob-p1-muro-hoplitas && git pull --no-rebase origin ob-p1-muro-hoplitas

LEE SOLO: de gobierno/specs/BATALLA-VIVA.md, «Qué verá el jugador», «Ficha de lo que se tiene que ver», «Criterios de
aceptación», «Esto NO vale» y «Rúbrica del examen». CLAUDE.md. NO leas los partes VIVA-1 a VIVA-5 hasta haber puesto nota.

ORDEN (no lo cambies):
0. CALIBRA. Con la rúbrica, puntúa `gobierno/capturas-tarea/OB-P1m-choque30-h.mp4` (el usuario le dio 6,5 de conjunto; esta
   rúbrica solo mira la vida, así que debe salirte entre 5,0 y 6,5). Si te sale más, tu vara es blanda: dilo y para.
1. Ve una batalla entera con sonido (`gobierno/maquetas/muro/?batalla=1&semilla=3`, grabada a 1688×780, 30/s) y escribe
   qué pasó, sin rótulos ni partes. ¿Cuentas los cinco actos?
2. Ve tres semillas más, de hombro y de arriba, una con `&bot=pasivo`. Lee sus diarios (`&diario=1`).
3. Apunta cada tramo «igual» o «muerto» con su segundo. Busca cada «Esto NO vale».
4. Pasa las pruebas: `test/viva-*.test.mjs` y `test/ob-p1-*.test.mjs`. Mide el sonido (`ffmpeg astats`, `silencedetect`).
5. Nota por apartado (8 apartados) con el segundo de vídeo o la captura que la prueba, o «no lo sé». Todos los CA de un
   apartado ✔ = 8. Para bajar hay que señalar el segundo. Un 8 o más sin prueba no cuenta.
6. Escribe qué recuerdas sin mirar y si jugarías otra.
Aquí no hay tarjeta gráfica (≈ 3 imágenes/s): no juzgues el tacto en vivo; dilo. Eso lo juzga el usuario.

PASA con conjunto ≥ 8,0 y ningún apartado < 7 (CA29). Di «se puede enseñar: sí/no» y, si no pasa, los DOS apartados que
más restan, con lo que habría que ver para subirlos.

GASTO: presupuesto 1,5 M, tope 3 M. Tú solo, sin agentes. Capturas `VIVA-X-*.jpg` en gobierno/capturas-tarea/.
NO TOCAS: código, tablero, bitácora. Sin PR.
CIERRE: parte gobierno/partes/<fecha>-VIVA-X.md (calibración, tabla de notas con pruebas, lo que falla por lo que más
resta, gasto); fila en «Convergencia» de la spec; commit y push a ob-p1-muro-hoplitas; aviso al vigía activo en 6 líneas:
calibración, nota, pasa o no, los dos apartados más bajos, gasto, y qué toca (pasa → VIVA-U y, si P1 = A, VIVA-6;
no pasa → vuelta corta de ≤ 3 M a esos dos apartados y reexamen; si esa vuelta sube < 0,5, se le enseña y se le pregunta).
```
