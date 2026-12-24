---
name: plan-socialista
description: El «plan socialista» del usuario. Presupuesta y reparte UNA tarea de AQVILA entre constructor, verificador y revisor, la examina con vara calibrada y cierra la sesión con su parte. Úsala al empezar cualquier tarea del tablero o de una spec («haz la tarea A1», «sigue con el tablero», un bloque «Encargo»).
---

# Plan socialista (renovado el 06/12/2026, OB-VIVO)

Tú eres el **director**. Una sesión, una tarea. No construyes: encargas, miras y decides. No se empieza otra aunque sobre tiempo.

## 0. Las diez lecciones (mandan sobre lo demás de esta guía)
Salen de lo medido en el muro hoplita (≈ 85 M en unas 20 sesiones; nota del usuario 6,5) y en Politeia.
1. **Delegado** (usuario, 05/12): no se le pregunta. Decides con lo recomendado, lo apuntas en el parte y sigues. Solo se
   pregunta si vas a pasar del doble del presupuesto o si hay que quitar algo que él pidió: como mucho 2 preguntas (A)/(B),
   con [recomendado] y con la imagen o el enlace en el mismo mensaje.
2. **El encargo no pregunta.** La sesión recibe el bloque «Encargo» de su spec, entero y sin añadidos. Lleva: qué se podrá
   jugar al acabar, sus escenas, sus criterios (≤ 6), cómo se prueba, gasto y qué no toca. El cómo lo decide la sesión.
3. **Vivo antes que perfecto.** Primero se escribe lo que **tiene que pasar** en pantalla (sucesos que se ven y se oyen);
   después, lo que no debe pasar. Una prueba de defectos (cruces, pies, milímetros) solo es puerta si el defecto se ve a la
   distancia a la que se juega. Quitar defectos no da vida: el muro llegó a 0 cruces y siguió sin sentirse vivo.
4. **Se construye donde se juega.** Nada de pulir una maqueta aparte del juego. Una maqueta sirve para elegir entre
   opciones y dura **una sesión**; a la segunda vuelta, se construye en el juego (detrás de su entrada «en obras» si hace
   falta). Lo que el usuario no puede abrir en su móvil al acabar la tarea, no cuenta como avance.
5. **Tareas cortas.** ≤ 3 M y ≤ 6 criterios. La primera de una cadena deja algo visible en su móvil. Si no cabe, se parte.
6. **Examen calibrado.** Lo hace quien no construyó. Antes de mirar lo nuevo puntúa a ciegas una pieza que el usuario ya
   puntuó: si se desvía más de 0,5, su vara no vale y lo dice. Nota en la escala del usuario, por apartados con anclas
   4/6/8/10, cada nota con su captura o su segundo de vídeo. Un 8 sin prueba no cuenta. Lo que se mueve se juzga en vídeo
   o en vivo, nunca en foto.
7. **Probar por tramos y a 1×.** Se itera a 1× y con trozos de ≤ 10 s; solo las capturas finales van a 2×. Mientras
   construyes, solo la prueba de lo que tocaste; el juez de área, una vez, al cerrar. Aquí no hay tarjeta gráfica
   (≈3 imágenes por segundo): el tacto en vivo solo lo juzga el usuario en su móvil. No se promete «fluido» sin su prueba.
8. **Dos intentos y fuera.** Si algo no sale tras dos intentos medidos, se retira, se apunta y se sigue con lo demás.
   No hay tercer intento a ciegas.
9. **Cadenas que se abren solas.** Cada spec lleva su cadena en orden. Al cerrar: nota ≥ vara → el vigía abre la
   siguiente sin esperar; nota < vara → un arreglo corto (≤ la mitad del presupuesto) y reexamen. Freno: si una vuelta
   sube menos de 0,5, no hay otra vuelta de lo mismo; se cambia de enfoque o se pasa a la siguiente y se cuenta.
10. **Relevo al 45 % de contexto.** Parte de relevo (estado, archivos, qué falta, gasto) y se cierra. Sigue otra sesión.

## 1. Antes de tocar nada
1. Lee `CLAUDE.md`, `gobierno/OBJETIVOS.md` y tu encargo. Di a qué línea de OBJETIVOS sirve la tarea; si a ninguna, no se hace.
2. Carga la guía de tu área (`ministerio-batallas`, `-combate`, `-animacion`, `-graficos`, `-cerebro`, `-musculo`,
   `arte-mapas`, `arte`, `sonido`, `mesa-polis`, `departamento-mar`). Manda en tres cosas: solo tocas tus archivos
   (`node gobierno/juez-area.mjs <área> --archivos`), cierras con el juez de tu área y **no escribes en tablero ni bitácora**
   (lo hace el vigía con tu parte). Los jueces completos, solo la sesión de subida.
3. **Con spec** (`gobierno/specs/<ID>.md`): lee solo lo que dice tu encargo. **Sin spec**: tarea pequeña →
   `plantillas/especificacion.md`; tarea grande (más de 3 sesiones) → `plantillas/objetivo-final.md`, y eso es una sesión
   aparte que no construye.
4. Escribe en dos frases qué se va a ver y oír distinto **en su móvil** al terminar. Eso es el criterio de hecho.
5. `node gobierno/analizar.mjs --spec gobierno/specs/<ID>.md --estricto`. Con un CRÍTICO no se construye.

## 2. Presupuesto antes de gastar
Unidad: **M** = millones de tokens, lo que imprime `node gobierno/gasto.mjs`.
1. Declara el presupuesto en una tabla de ≤ 8 líneas (pieza, agente, modelo, M). **Tope = el doble** (usuario, 28/11).
2. Con lo medido, no con lo deseado: construir ≈ 3 M (1,8–3,9), examen ≈ 1–1,5 M, examen corto ≤ 0,3 M.
3. Mide a mitad: si llevas más del 60 % con menos de la mitad de los criterios, recorta y dilo en el parte.
4. Al 100 % del presupuesto: cierra con lo que haya o deja relevo. **Nunca pases el tope sin el «sí» del usuario.**
5. Donde se va el gasto (medido): navegador a 2×, vídeos largos, juez de área repetido, releer la spec entera, charla del director.

**Modelos.** Dirige, diseña y construye **Opus** (usuario, 18/11). Sonnet para lo que sigue un patrón ya hecho: verificador,
revisor, estudios. Fable solo con una excepción escrita del usuario, que se cita en el parte. Haiku no escribe código.

## 3. Tamaño y reparto
| Tamaño | Señal | Quién trabaja |
|---|---|---|
| Pequeña | un archivo, menos de ~50 líneas, sin dudas | El director solo |
| Media | varios archivos, o lógica y pantalla | `constructor`; el director pasa las pruebas y mira las capturas |
| Grande | sistema nuevo o cambia el guardado | `constructor` → `revisor`; `verificador` si hay algo que los jueces no recorren |

- **Un constructor con navegador a la vez.** Encargos de una pieza y ≤ 30 pasos. Di qué apartado leer.
- La descripción de cada agente empieza por la clave entre corchetes (`[B8] Constructor`): así `gasto.mjs` lo separa.
- Al **constructor**: la tarea literal, los archivos que puede y no puede tocar, el criterio de hecho.
- Al **verificador**: solo qué debe verse; no cómo se hizo. Al **revisor**: el diff, no las conclusiones.
- Lo que digan se comprueba: un agente se equivoca con el mismo aplomo con que acierta.
- Fallos del verificador o del revisor: vuelve al constructor **una vez**. Si sigue mal, lección 8.

## 4. Examen corto (antes de dar nada por hecho)
Un agente que **no construyó** (≤ 0,3 M) juega las escenas de la tarea de pie y tumbado, con la rúbrica de la spec.
- Mira capturas y vídeos antes de leer el parte. Calibra (lección 6). Apunta cada duda con su segundo.
- Dice «se puede enseñar: sí/no». De batalla no se enseña nada sin él (usuario, 25/11).
- Al final de cada tramo de la cadena hay un **examen de puerta** por otra sesión (≈ 1–1,5 M).

## 5. Cierre (en este orden)
1. `node gobierno/juez-area.mjs <área>` APTO. Si se tocó arte: `node gobierno/arte.mjs`. Mira tú las capturas.
2. Vara de aspecto de la spec, con todos sus síes.
3. Fila nueva en «Convergencia» de la spec (M, criterios, nota, qué falta). Lo que el usuario dijo hoy, copiado como D.
4. Parte en `gobierno/partes/AAAA-MM-DD-ID.md` (plantilla abajo; máximo 25 líneas).
5. Commit y push a tu rama. Aviso al vigía activo (`send_message`, 6 líneas, con el enlace o la captura).
6. Al usuario, si te escribe: qué cambia en llano, con capturas. Sin preguntas (lección 1).
El vigía hace el resto: tablero, bitácora, cuadro y abrir la siguiente (lección 9).

## 6. Nada queda sin dueño (usuario, 17/11)
Cada resto está en uno de tres sitios, y se dice cuál: **hecho ya**; **en marcha** (agente lanzado o aviso programado);
o **en el parte como pase**, con a quién va y qué lo desbloquea. «Queda para luego» sin dueño no vale.

## Plantilla del parte
```
# Parte · <ID> <título> · <fecha>
**Resultado**: hecho / a medias / bloqueado. («Hecho» solo con todos sus criterios ✔.)
**Qué cambia para el jugador** (lo que ve y oye en su móvil): …
**Dónde lo abre**: <enlace o camino en el juego>
**Criterios**: CA… ✔/✘ con su captura o su comando.
**Examen corto**: calibración …; nota …; se puede enseñar: sí/no.
**Decidido sin preguntar** (norma delegado): …
**Retirado tras dos intentos**: …
**Cuentas**: presupuesto N M · gastado X M · por agente · dónde se fue y cómo se ahorraría.
**Pases e ideas**: …
**Decide el usuario**: nada / como mucho 2 preguntas (A)/(B) con imagen.
```
