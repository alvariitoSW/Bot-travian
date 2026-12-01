# IR-hezfx · ¿Sirve la simulación de músculos de HézFX para que nuestros soldados no parezcan muñecos? · 01/12/2026

Estudio de ingeniería reversa (solo ideas). Fuente: https://hezfx.shirzadbahrami.com/ (comercial: no se toma código, mallas,
vídeos, imágenes ni textos). Método: skill `ingenieria-reversa` de este repositorio y el método que describió el usuario
(un guion de Playwright a 390×844 con mapa de la red; etiquetas **visto / deducido / no visto**). La skill de
fiebres-neutropenias no se pudo leer: el permiso para añadir ese repositorio fue denegado en esta sesión.

## 0. Las cuatro preguntas antes de investigar
1. **Qué haría un artista técnico de personajes de primera que no se pide**: no empezaría por la herramienta. Primero
   diagnostica *qué* delata al muñeco **al tamaño real en pantalla** (un hoplita mide 30–80 px a 390 px): ¿codos y hombros
   que se aplastan al doblar, telas rígidas, todos moviéndose a la vez, material de plástico, proporciones? Hace una prueba
   de rango de movimiento (doblar cada articulación al tope) y mira dónde se pierde volumen.
2. **Material en bruto**: nuestra propia malla, esqueleto y pesos (MakeHuman con sus deformadores), los clips de Quaternius,
   capturas de nuestra batalla a 390 px y fotos de recreadores con equipo de hoplita. No la web ni sus vídeos de márketing.
3. **Métodos y herramientas**: piel por cuaterniones duales (DQS) o huesos de giro contra el «envoltorio de caramelo»;
   formas correctivas por pose; simulación de tela o tejido en **Blender** y luego **descomposición en huesos**
   (SSDR, Le y Deng 2012; herramienta libre **Dem Bones** de Electronic Arts, BSD-3 — visto) para que el resultado quepa en
   nuestra textura de huesos; perfilado de fps con 1.000–2.000 hombres.
4. **Qué demostraría que sale bien, aparte de ti o de mí**: el juez de aspecto pasado por **otra sesión** con su ficha
   (vara 8,5); cifras medidas (volumen perdido en codo y hombro por fotograma, MB con `arte.mjs`, fps con 2.000 por bando);
   y una prueba **a ciegas** A/B (antes/después sin decir cuál es cuál) con otras personas.

**Encargo reescrito en una frase**: «Averigua, con capturas a 390 px y medidas, qué hace que nuestros hoplitas parezcan
muñecos, y si la idea de HézFX (horneado de tejido sobre el esqueleto) se puede traducir con Blender y herramientas libres
a algo que quepa en nuestra textura de huesos sin subir la descarga ni bajar los fps; si no sirve, dilo».

## 1. Qué es HézFX (visto en la web)
- «FEM tissue solver for creature FX», **v0.31.1 del 28/11/2026**, con aviso «In development». (visto)
- Resuelve **músculo, fascia, grasa y piel** juntos con elementos finitos; cada tejido con su rigidez, volumen, dirección
  de fibra y contracción: los músculos se hinchan, resbalan y se asientan. (visto)
- Entra un **esqueleto animado**; encima se añaden capas; sale la criatura simulada. La malla final «va embebida» en el
  volumen simulado y no se simula ella misma. (visto)
- Es **«offline»**: se calcula antes, en el programa 3D, y se guarda como caché (en el ejemplo, Alembic). (visto)
  No corre en tiempo real ni en un juego. (deducido: lo dicen «offline», «farm» y «tissue caches»)
- Programas: 3ds Max 2024–2028, Maya 2024–2027, **Blender 5.2**, Houdini 22.0 y suelto; **solo Windows**. (visto)
- Precio de salida: Academy 34 £/año (estudiantes y profesores, **no para proyectos de pago**); Individual 27 £/mes;
  Studio 97 £/puesto/mes. Prueba gratis de 10 días solo para estudios. (visto)
- Guía, tutoriales y API: **cerrados** tras la suscripción; solo se ve el índice. (visto) Su contenido: no visto.
- Ejemplos: criaturas, zombi, brazo; ninguno es un soldado con ropa ni una multitud. (visto)
- Red: todo sale de su dominio. Bloqueados y no necesarios: `js.stripe.com`, `www.paypal.com`, `cdn.sift.com` (pagos). (visto)
  Nota: el guion abrió también tres enlaces «add-to-cart» de la tienda (sin pagar ni dar datos); no debió abrirlos.

## 2. Frente a lo nuestro
| | HézFX | AQVILA hoy |
|---|---|---|
| Dónde corre | Programa 3D en Windows, antes | Móvil, en el navegador, en directo |
| Qué guarda | Posición de cada vértice en cada fotograma | 310 fotogramas de huesos compartidos por todos (deducido del tamaño: `movimientos_escudo_74.bin` 1,1 MB) |
| Cuánto pesaría | Hoplita 8.784 vértices × 310 fotogramas ≈ **16 MB por soldado** (deducido) | 23 MB **todos** los soldados; descarga 55,6 de 56 MB (PLAN-2.0; tope ~80 MB aprobado) |
| Cuántos a la vez | Una criatura en primer plano | 1.000–2.000 por bando, de 30–80 px |
| Cómo deforma | Tejido real, volumen conservado | Piel lineal (suma de huesos por peso, `js/gfx/soldado.js`): pierde volumen al doblar (deducido del código) |
| Ropa | Grasa y piel; tela no vista | Telas rígidas pegadas al cuerpo (deducido) |
| Licencia | Comercial, de pago | Todo libre (CC0, CC BY, CC BY-SA 3.0) |

**Veredicto franco**: HézFX **no sirve tal cual**. Es para primeros planos de cine, pesa 100 veces lo que cabe, es de pago,
solo en Windows y aún en desarrollo. A 40 px, con armadura y túnica, el músculo que resbala bajo la piel **no se vería**.
**Sí sirve su idea**: «el esqueleto manda, lo blando se calcula antes y se guarda». Eso lo podemos hacer gratis.

## 3. Lo que sí se puede traer (de lo barato a lo grande)
| # | Mejora | Qué se nota | Coste | Peso |
|---|---|---|---|---|
| 1 | **Diagnóstico**: clip de rango de movimiento y capturas a 390 px de codo, hombro, cadera y falda; lista de lo que delata al muñeco | Saber qué arreglar antes de gastar | 0,5 sesión | 0 |
| 2 | **Piel por cuaterniones duales** en el sombreador (solo el nivel cercano si cuesta fps) | Codos y hombros que no se aplastan | 1 sesión (Animación) | 0 |
| 3 | **Telas que se mueven**: falda de tiras (pteryges), túnica y capa simuladas en Blender y pasadas a 6–10 huesos con Dem Bones | Falda que se balancea al andar y al chocar | 2–3 sesiones (Arte + Animación) | ≈ +0,1 MB por juego de movimientos (deducido) |
| 4 | **Formas correctivas** de hombro y codo, horneadas desde una simulación de tejido libre en Blender, solo para los 40 más cercanos | Brazos con volumen al alzar la lanza | 2–3 sesiones | ≈ 0,2 MB por modelo (deducido) |
| 5 | **Un solo cuerpo** para soldados y ciudadanos (MakeHuman + Quaternius, con ropa propia), que sustituya poco a poco a los aldeanos de Meshy | Se acaban los «dos estilos que no casan» | 4–6 sesiones | Neutro o menos (deducido) |

La 5 no viene de HézFX, pero resuelve el segundo problema del encargo, y con el mismo esqueleto cualquier mejora de 2–4
sirve a soldados y ciudadanos a la vez.

## 4. Lo que no traería
- HézFX ni ninguna licencia de pago; ni su prueba de 10 días (es para estudios).
- Cachés por vértice (Alembic) en el juego: no caben ni en peso ni en memoria.
- Músculos o tela simulados en directo en el móvil con 2.000 hombres.
- Nada de su web: vídeos, criaturas, imágenes, textos.

## 5. Preguntas para el usuario (A/B)
1. **Por dónde empezar**: A) diagnóstico + piel por cuaterniones (barato, 0 MB) **(recomendado)**; B) directo a telas que se mueven.
2. **Dos estilos de personas**: A) un solo cuerpo MakeHuman para soldados y ciudadanos **(recomendado)**; B) seguir mezclando con Meshy hasta tener créditos.

## 6. Dónde viviría (si se aprueba)
Sombreador de piel: `js/gfx/soldado.js` (Animación). Telas, huesos auxiliares y formas: `tools/blender/` y
`assets/soldados/` (Arte de soldados). Juez: `juez-aspecto` con ficha nueva y examen de otra sesión. Es estudio: no entra
en el tablero sin aprobación del usuario (lo lleva el vigía).

## Fuentes
- HézFX, página de inicio, docs (índice) y notas 0.31.1, vistas el 01/12/2026 a 390×844.
- Dem Bones: https://github.com/electronicarts/dem-bones (BSD-3-Clause, visto el README el 01/12/2026).
- B. H. Le y Z. Deng, «Smooth Skinning Decomposition with Rigid Bones», ACM TOG 31(6), SIGGRAPH Asia 2012.
- Código propio: `js/gfx/soldado.js`, `assets/soldados/` (tamaños), `gobierno/estudios/PLAN-2.0.md`, `assets/personajes/LICENSE.txt`.
