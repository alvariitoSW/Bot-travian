# Especificación · OB-P1 El muro de hoplitas, de cerca

**Estado**: en obra
**Sirve a**: OBJETIVOS.md, órgano Corazón («se puede ganar por las armas; hay una sola batalla») · OB1 §5 paso 1
**Área**: batallas
**Rama**: ob-p1-muro-hoplitas
**Creada**: 30/11/2026

## Qué verá el jugador
En una página de prueba aparte, en su móvil en horizontal: un muro de hoplitas contra otro, visto desde el hombro del oficial.
Ve soldados de bronce con cimera y manto, lanza en la mano y aspis en el brazo; el rival arma el golpe (rojo), él para (verde) y golpea;
el muro empuja, se comba y huye por detrás; los muertos se quedan en el suelo. Con un botón sube a la vista de arriba, el mismo campo.

## Decisiones del usuario
- **D1** (30/11): «(A) El muro de hoplitas, porque estamos en Grecia. El testudo llega en el paso 3 como habilidad de Roma» → «2 A».
- **D2** (30/11): «(A) Vale tal cual. Es el mando final, desde arriba y desde el oficial» (maqueta 5) → «3 A».
- **D3** (30/11): «(A) Se reciclan por piezas y ninguna se revive entera» (maquetas viejas).
- **D4** (30/11): «(A) Solo con los movimientos que ya hay […]. Techo realista: un 7 de 10 visto de cerca» (sin Meshy).
- **D5** (30/11): «1 B»: no se sube nada al juego hasta terminar el rediseño (página de prueba aparte).
- **D6** (30/11): «5B»: no se relajan las varas (juez de aspecto ≥ 8,5 y examen por quien no construyó).
- **D7** (30/11, tras ver la vuelta 1): «Tienes que mejorar aún más la parte visual, se ve aún como muñecos, hay que mejorar los movimientos y hacerlos más reales, no tanto de muñecos, aún esto que veo le doy un 0,5. Hay que mejorar todo mucho más, que intervenga fable o alguien pero se ve muy mal».
- **D8** (30/11): movimientos nuevos → «Solo captura libre» (captura de movimiento real con licencia libre, sin Meshy). Sustituye a D4 en lo de «solo los movimientos que ya hay».
- **D9** (30/11): «Fable diseña y construye» la animación y el aspecto de esta pieza. Presupuesto: «Sin tope, medido».

## Criterios de aceptación
- **CA1** (de D1, D4): cosas 1–6 de la ficha (soldado fino de cerca, manos en el arma, pies sin patinar, nada atraviesa, duelo rojo/verde con peso, caídos) · Se comprueba: capturas `OB-P1-*` y examen (`juez-aspecto OB-P1`).
- **CA2** (de D1): cosa 7 (empuje, línea que se comba, huida por detrás) · Se comprueba: `node test/ob-p1-muro.test.mjs` y examen.
- **CA3** (de D2): cosa 8 (pulgar izquierdo mueve; Golpear, Escudo, Falange a la derecha; si caes, otro hombre) · Se comprueba: captura y examen.
- **CA4** (de D3): reusa `js/gfx/soldado.js`, `js/combate.js`, el campo de BT1; núcleo nuevo en `js/batalla/` que corre en Node · Se comprueba: `node test/ob-p1-muro.test.mjs` y revisor.
- **CA5** (de D4): cosa 4 con prueba automática de cruces con techo que solo baja · Se comprueba: `node test/ob-p1-atraviesa.test.mjs`.
- **CA6** (de D5): cosas 9–11 en una página aparte, publicada como Artifact para el móvil · Se comprueba: enlace y capturas 844×390 y 390×844.
- **CA8** (de D7, D8, D9): movimientos de cerca sacados de captura libre (andar con escudo, lanzada, parada, recibir golpe, caer), con licencia y crédito; el usuario deja de verlos «de muñecos» · Se comprueba: `node gobierno/arte.mjs`, examen y nota del usuario.
- **CA7** (de D6): juez de aspecto ≥ 8,5 cerrado por un examen de otra sesión · Se comprueba: `node gobierno/juez-aspecto.mjs OB-P1` y `partes/2026-11-30-OB-P1-examen.md`.

## Fuera de esta tarea
Varios bloques, peltastas y arqueros, mando entero desde arriba (paso 2). Testudo, sarisas, otros pueblos, quitar lo viejo (paso 3).

## Por aclarar
Ninguna (todo cerrado en OB1 §3).

## Plan y presupuesto
| Pieza | Quién | Modelo | M decl. (esperable) |
|---|---|---|---|
| Dirección, ficha, spec, capturas, cierre | director | opus | 3 (5) |
| Núcleo `js/batalla/` + página `maquetas/muro/` (vuelta 1) | constructor | opus | 13 (20) |
| Nota interna del duelo y capturas | verificador | opus | 3 (4) |
| Revisión del diff | revisor | opus | 2 (3) |
| Vuelta 2 de arreglos | constructor | opus | 7 (10) |
| Examen (sesión que no construyó, vía vigía) | otra sesión | — | 2 (fuera) |

## Tareas
| Tarea | Qué se ve al acabar | Cumple | Tamaño |
|---|---|---|---|
| OB-P1 | Página de prueba del muro de hoplitas, en el móvil | CA1, CA2, CA3, CA4, CA5, CA6, CA7, CA8 (D1, D2, D3, D4, D5, D6, D7, D8, D9) | grande |

## Convergencia
**Sin tope, medido** (D9; antes 60 M) · avisos al vigía cada 10 M.
| Vuelta | M gastados | CA cumplidos | Qué falta |
|---|---|---|---|
| 1 | 5,7 | 0/7 | encuadre, rojo/verde, choque, lanzas, manto |
| 2 | 8,9 | pruebas BIEN; nota propia 7 | usuario: 0,5, «muñecos» → movimientos de captura libre con Fable (D7–D9) |
| 3 | 16,8 | captura CMU; nota propia 6 | cabeza en el escudo, velo pardo, mantos, aviso rojo/verde |
| 4 | 20,5 | examen 7,0 (duelo 6,5) | caras «de plástico» iguales, muros que se funden, deuda de cruces, lectura desde arriba, luz de tarde → freno: decide el usuario |
| 5 | 27,5 | nota propia 7,5 (duelo 7); falta examen | yelmo corintio de malla, comba desde arriba, sol de tarde (Gráficos), lanzas en caídos, más caídas |

## Referencias
`gobierno/estudios/OB1-objetivo-final-batallas.md`, `gobierno/aspecto/OB-P1.md`, `gobierno/estudios/REF-batallas-referencias.md`, `gobierno/estudios/BT1-maqueta5-batalla.html`.
