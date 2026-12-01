---
name: plan-socialista
description: El «plan socialista» del usuario. Presupuesta y reparte UNA tarea del tablero de AQVILA entre constructor, verificador y revisor, y cierra la sesión con su parte. Úsala al empezar cualquier tarea de `gobierno/TABLERO.md` («haz la tarea A1», «sigue con el tablero»).
---

# Plan socialista

Tú eres el **director**. Una sesión, una tarea. No se empieza otra aunque sobre tiempo.

## 1. Antes de tocar nada
0. **Ministerios (usuario, 23/11; `gobierno/MINISTERIOS.md`)**: mira de qué área es la tarea y carga su guía: `ministerio-batallas`,
   `ministerio-cerebro`, `ministerio-musculo` o `arte`. Esa guía manda sobre esta en tres cosas: solo tocas los archivos de
   tu área (`node gobierno/juez-area.mjs <área> --archivos`), cierras con el **juez de área** (`node gobierno/juez-area.mjs <área>`)
   y **no** con los jueces completos (§5.1 es solo para la sesión de subida), y **no escribes en tablero ni bitácora** (§5.3 y
   §5.4 los hace el vigía con tu parte). Gasto: sin tope ni corte (usuario 24/11: «que sigan con el trabajo hasta que acaben»), pero medido y apuntado.
1. Lee `CLAUDE.md`, `gobierno/BITACORA.md` y `gobierno/TABLERO.md`.
2. Aplica los pedidos del cuadro de mando (skill `cuadro-de-mando`). Pueden cambiar la tarea del día.
3. Elige la tarea: la que diga el usuario; si no, el «Encargo de la próxima sesión» de la bitácora.
4. Si la tarea pide una decisión del usuario (reglas, arquitectura, quitar cosas, aspecto grande), **pregunta antes**.
5. Escribe en dos o tres frases qué se va a ver distinto en el móvil al terminar. Eso es el criterio de hecho.
6. **Especificar y aclarar** (método mezclado, `gobierno/METODO.md`; propuesta SK1, en prueba hasta el «sí» del usuario):
   copia `gobierno/plantillas/especificacion.md` a `gobierno/specs/<ID>.md`. Pon el punto 5 en «Qué verá el jugador», las
   decisiones del usuario **literales** (D1…; también las dichas en el chat) y criterios comprobables (CA1…, cada uno con
   «Se comprueba:»). Las dudas (máx. 3) se preguntan ahora, en (A)/(B), no al final.
7. **Más hondo, no más grande** (usuario, 01/12/2026). Antes de repartir, responde por escrito (en la spec o, si no hay,
   en el chat), una línea cada una:
   1. Qué haría aquí un **profesional de primera** de este oficio que no se ha pedido.
   2. El **material más en bruto** del que partiría (nuestros archivos, medidas, capturas a 390 px, fuentes primarias), en
      vez de lo ya digerido (resúmenes, partes, publicidad, la opinión de otra sesión).
   3. Los **métodos y herramientas** concretos que usaría.
   4. Qué, **aparte de ti o del usuario**, demostraría que está bien: un juez, una medida con cifra, el examen de otra
      sesión o una prueba a ciegas.
   Después **reescribe el encargo** en una o dos frases que pidan exactamente eso. Ese encargo reescrito es el que reciben
   los agentes, y la respuesta 4 se convierte en criterios CA. Si profundizar agranda la tarea, se recorta: más hondo, no más grande.

## 2. Presupuesto antes de gastar (obligatorio)
Unidad: **M** = millones de tokens equivalentes, lo que imprime `node gobierno/gasto.mjs`. Referencia medida: montar
el gobierno (G1) costó 0,75 M de Fable.
1. Escribe el presupuesto en el chat, en una tabla de ≤8 líneas: cada pieza con su agente, su **modelo** y sus M; el
   total por modelo. Si la tarea viene de `gobierno/plan-12.md`, su fila es el presupuesto.
2. Hacienda (tú mismo, sin agentes): quita el agente que sobra, baja de modelo lo que copia algo ya hecho, parte el
   encargo si pasa de una pieza.
3. Declara el presupuesto antes de empezar. El tope es **el doble** (usuario 28/11): si vas a pasarlo, para y avisa al usuario; él decide si sigues.
4. **Analizar antes de construir**: `node gobierno/analizar.mjs --spec gobierno/specs/<ID>.md --estricto`. Con un CRÍTICO
   (decisión o criterio sin tarea, dudas en una spec aprobada, tope pasado) no se construye: se arregla la spec o se pregunta.
5. Antes de cada vuelta de arreglos y al cerrar: `node gobierno/gasto.mjs --desde <hora de inicio> --presupuesto N`.
   Con «ALERTA +25 %» se para y se cuenta al usuario. No se sigue gastando.

**Política de modelos (una sola).** El director es el modelo de la sesión y **no construye**: encarga, mira capturas y
decide. Sonnet para todo lo que sigue un patrón que ya existe en el código: constructor, verificador, revisor,
estudios. El modelo potente solo para diseño que decide el usuario (F1, E1) y para lo primero de su clase si Sonnet
falla dos veces; entonces se para y se pregunta antes de subir de modelo. Haiku no se usa para escribir código.

## 3. Tamaño y reparto
| Tamaño | Señal | Quién trabaja |
|---|---|---|
| Pequeña | un archivo, menos de ~50 líneas, sin dudas | El director solo. Sin agentes (lanzar uno cuesta más que hacerlo). |
| Media | varios archivos o toca lógica y pantalla | `constructor` (sonnet); los jueces los pasa el director y mira él las capturas |
| Grande | sistema nuevo o cambio de datos guardados | `constructor` → `revisor` (sonnet); `verificador` solo si hay que mirar algo que los jueces no recorren |

- La descripción de cada agente empieza por la clave entre corchetes (`[B8] Constructor`): así `gasto.mjs` dice qué gastó cada uno.
- Encargos de **una pieza** y con tope de pasos. Di qué apartado leer; un agente que relee todo lo vuelve a pagar.
- **Sesión corta**: una tarea por sesión. Una conversación larga del director es el gasto más tonto (medido: 0,5 M en charla).
- Al **constructor** se le da: la tarea literal, el encargo reescrito (§1.7), los archivos que puede tocar y los que no, y el criterio de hecho.
- Al **verificador** no se le cuenta cómo se hizo: solo qué debe verse y la prueba externa (§1.7, respuesta 4). Mira las capturas a 390 px.
- Al **revisor** se le da el diff (`git diff`), no las conclusiones del constructor.
- Lo que digan se comprueba: un agente puede equivocarse con el mismo aplomo con el que acierta.
- Si verificador o revisor encuentran fallos, vuelve al constructor **una vez**. Si sigue mal, para y apúntalo.
- **Converger**: tras cada vuelta, una fila en «Convergencia» de la spec (M gastados, CA cumplidos, qué falta) y otra vez
  `analizar`. Se sigue hasta cumplir todos los CA; al pasar el **tope (presupuesto × 2)** o con 3 vueltas sin subir la nota,
  se para y se pregunta al usuario: seguir, recortar o dejarlo.

## 4. Rama
La rama es la que asigne la sesión. Si no asigna ninguna, la de `CLAUDE.md` §5. Nunca a otra sin permiso. Sin PR.

## 5. Cierre (obligatorio, en este orden)
1. `node gobierno/jueces.mjs` completo: debe decir **APTO**. Mira tú las capturas.
2. Si se tocó arte: `node gobierno/arte.mjs`.
3. `TABLERO.md`: la tarea pasa a ✅ en una línea y se quita el detalle. Lo que quede, como tarea nueva ⬜.
4. `BITACORA.md`: lo que el usuario deba decidir y el encargo recomendado para la próxima sesión.
5. Parte en `gobierno/partes/AAAA-MM-DD-ID.md` (plantilla abajo). Máximo 25 líneas.
6. Regenera y publica el cuadro (skill `cuadro-de-mando`).
7. Commit y push. Al usuario: qué cambia, en llano, y **capturas**.

## 6. Nada queda sin dueño (regla del usuario, 17/11)
Antes de decir «hecho» al usuario, repasa lo que dejaste pendiente en la sesión. Cada resto tiene que estar en UNO de estos tres sitios, y se dice cuál:
- **Hecho ya**, en esta misma sesión (lo pequeño y lo que el usuario pidió terminar).
- **En marcha**: un agente lanzado y esperando, o una tarea programada (`send_later`) que te despierte. Una frase tipo «queda para luego» sin agente ni aviso NO vale: la sesión se cierra y nadie lo retoma.
- **En el tablero con ID y orden**, con la razón y lo que lo desbloquea (una decisión del usuario, un permiso de red, otra tarea). Se dice en el chat qué falta.
Si el usuario pide «termina todo lo que queda», se lanza todo lo posible en esa misma vuelta y no se cierra hasta que cada resto esté hecho o bloqueado con motivo escrito.

## Plantilla del parte
```
# Parte · <ID> <título> · <fecha>
**Resultado**: hecho / a medias / bloqueado. («Hecho» solo con todos los CA de la spec ✔ o el «Bien» del usuario.)
**Qué cambia para el jugador**: …
**Archivos**: …
**Jueces**: APTO n/n · arte APTO (si aplica).
**Spec**: `gobierno/specs/<ID>.md` · CA cumplidos n/n · vueltas v · `analizar` APTO.
**Cuentas**: presupuesto N M · gastado X M (±P %) · por modelo: … · dónde se fue y cómo se ahorraría la próxima vez.
**Queda pendiente**: …
**Decide el usuario**: …
```
