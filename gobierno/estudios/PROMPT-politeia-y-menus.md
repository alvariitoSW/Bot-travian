# Dos encargos «de profesional» (pedido del usuario, 01/12/2026)

Pedido literal: «Quiero que pienses el prompt perfecto con todas las skills que posees para coger la parte hecha de politeia y que una IA o LLM pueda coger y mejorar la jugabilidad y darle un sentido a la política y al juego de política y politeia, no hay nada en el menú principal de mejoría, hay menús en el juego que se ven enanos. Quiero rehacer los menús de la parte de citibuilder y hacerlos más minimalistas y generar o rescatar diseños de arte de otros concursos artísticos que quedaron ahí perdidos.»

Método (usuario, 01/12): «más hondo, no más grande»; antes de tocar nada, (1) qué haría un profesional de primera que no se pide, (2) el material más crudo, (3) métodos y herramientas, (4) qué demuestra que está bien sin que lo juzgue quien lo hizo.

---

## Encargo A · Politeia con sentido (Mesa de la Polis)

Eres la sesión **PL7 · Politeia con sentido**. Quiero Politeia **más honda, no más grande**: que la política tenga un porqué, que cada decisión pese y que se note en la ciudad. Partes de lo hecho (PL1–PL6, v180–v181 en el móvil del usuario): no lo tires, dale sentido.

**Lee primero**: `CLAUDE.md`, `gobierno/OBJETIVOS.md`, skills `mesa-polis`, `ministerio-cerebro`, `historia`, `ingenieria-reversa`; `gobierno/estudios/POLITEIA.md`, `GP0-politica-polis.md`, `GP1b-juego-de-intrigas.md`, `GP1d-politeia.md`, `GP1e-politeia-viva.md`, `EV6-critica-politica.md`; los partes `gobierno/partes/2026-11-28-PL*.md` y `2026-11-30-PL*.md`; las decisiones del usuario sobre Politeia en `gobierno/BITACORA.md` (juicio → guerra civil después de la 1.0; revuelta en verano, rara; tu casa «Lechuza»). Juega tú una partida con Playwright a 390×844 antes de opinar.

**Antes de tocar nada, escribe `gobierno/estudios/PL7-plan.md` con:**
1. **Qué haría un diseñador de juegos políticos de primera que no te pido**: el bucle en una frase (qué quieres → qué arriesgas → qué cambia); que cada acción política cambie algo de la ciudad que construyes (grano, plata, soldados, contento de barrios) y al revés; facciones con deseos y memoria (te recuerdan); tensión que sube durante el año; una meta clara y varias formas de perder (desterrado, condenado al ostracismo, tirano derrocado); pocas acciones, cada una con peso; que el menú principal y la ciudad enseñen tu posición política de un vistazo.
2. **Material crudo, no masticado**: Aristóteles, *Constitución de los atenienses* y *Política* (tipos de régimen y por qué caen); Plutarco, *Solón* y *Pericles*; Tucídides III (la *stasis* de Corcira); Heródoto (Pisístrato); arqueología (óstraka del Ágora, *kleroterion*, la Pnyx). Ideas, nunca código ni arte, de juegos de decisiones políticas (Reigns, Suzerain, Democracy, Crusader Kings) con la skill `ingenieria-reversa`.
3. **Métodos y herramientas**: el mapa del bucle en una página; tres bots con estilos distintos (demagogo, aristócrata, mercader) que juegan 50 partidas con semillas; prueba de los cinco minutos (un jugador nuevo, ¿sabe qué hacer y por qué?); prototipo en papel de cada acción con su coste, riesgo y efecto; cada número nuevo con fuente o marcado como licencia de juego.
4. **Qué demostrará que está bien, sin que lo juzgues tú**: con los bots, al menos tres caminos ganadores y ninguna acción usada más del 40 %; partidas distintas entre semillas; cada decisión con un efecto visible en la ciudad en una captura; examen de una sesión que no lo construyó; y el usuario en su móvil.

**Después**: página para el móvil (skill `artifact-design`) con el antes y el después del bucle en imágenes, y **tres preguntas al usuario** (A)/(B) con la recomendada marcada. **No construyas hasta su «sí»**. Presupuesto de esta fase: 1,5 M, tope 3 M. Contexto ≤ 45–50 %.

---

## Encargo B · Menús minimalistas y arte rescatado (Músculo + Arte)

Eres la sesión **MN5 · Menús minimalistas**. Quiero los menús **más limpios, no más llenos**: hoy hay menús que se ven enanos en el móvil y el menú principal no enseña lo que ha mejorado. Rehaz los de la ciudad (city builder) y el menú principal, y rescata el arte de los concursos que se quedaron por el camino.

**Lee primero**: `CLAUDE.md`, skills `ministerio-musculo`, `arte`, `artifact-design`; `gobierno/estudios/MN0-objetivo-menus.md`, `MN0-encargo-artistico.md`, `MR1-menus-romanos.md`, `MR3-menus-rome2.md`, `E1-guia-de-arte.md`; los concursos guardados: `gobierno/maquetas/concurso` … `concurso9`, `gobierno/maquetas/ciudad-nueva-concurso`, `gobierno/estudios/CD0b-concurso-arte.md`, `GM43d-concurso-arte-testudo.md`, `K*-concurso.md`, y sus partes en `gobierno/partes/`.

**Antes de tocar nada, escribe `gobierno/estudios/MN5-plan.md` con:**
1. **Qué haría un diseñador de interfaces de primera que no te pido**: un sistema de diseño de una página (dos tipos de letra, tres colores, un juego de iconos del mismo trazo, márgenes fijos); inventario de todas las pantallas; que lo que se toca a menudo sea grande y lo raro esté guardado; una sola forma de cerrar y de volver; el menú principal como portada viva (versión, novedades, % de la 1.0, tu ciudad de fondo); minimalista no es vacío, es que cada cosa en pantalla tenga una razón.
2. **Material crudo**: capturas reales de **todas** las pantallas de hoy a 390×844 y 844×390 (no lo que dicen los documentos); los concursos de arte guardados en el repositorio, cada uno con su ficha (de dónde sale, licencia, nota que sacó, por qué se quedó fuera); las láminas del usuario en `gobierno/referencias/`; el arte libre de 0 A.D. Lo que falte se genera **gratis** con el modelo libre local que usó PL6 (FLUX.1-schnell, Apache-2.0); nada de pago.
3. **Métodos y herramientas**: una auditoría que mide con Playwright cada texto y cada botón de cada pantalla; «enano» = letra < 14 px o zona de toque < 44 px; una galería de lo rescatado; dos o tres maquetas de menú minimalista (HTML, a 390 px); `gobierno/juez-aspecto.mjs` con su ficha de objetivo.
4. **Qué demostrará que está bien, sin que lo juzgues tú**: la auditoría da 0 enanos en las pantallas rehechas; capturas antes/después de cada pantalla; examen de una sesión que no lo construyó (nota ≥ 8,5); y el usuario elige maqueta en su móvil.

**Después**: página para el móvil con la galería de arte rescatado, la auditoría (cuántos enanos hay y dónde) y las maquetas, y **tres preguntas al usuario** (A)/(B). **No construyas hasta su «sí»**. Toca los comunes (`js/ui.js`, `style.css`, `index.html`) solo en la fase de construir y como única sesión «de paso». Presupuesto de esta fase: 2 M, tope 4 M. Contexto ≤ 45–50 %.

---

## Correcciones del usuario (01/12, «1A, 2A, 3A, 4A»)
- **Visión**: AQVILA ya no es «un juego de Roma»: es **un simulador de la vida en la Antigüedad** («te creas tu ciudad y vives la historia desde la política hasta las batallas hasta sentir viva la ciudad»). Nombre: **AQVILA** con subtítulo nuevo (tipo «Vida en la Antigüedad»). Jugar con otros: se estudia más adelante (en la portada, solo «Con amigos · próximamente»).
- **Politeia NO se gana por política** (literal): «el fin es mantener la estabilidad en tiempos de crisis y conseguir bonanza en tiempos de paz y mejoras diplomáticas con otras tierras, y poder ir en barco a otras ciudades a verlas, pero eso más adelante». Por tanto, en el encargo A: fuera «meta de victoria» y «formas de perder» como fin; el bucle es **gobernar bien**: atravesar crisis (hambre, peste, guerra, revuelta) sin que la polis se rompa, hacer crecer la bonanza en paz y mejorar las relaciones con otras tierras. La prueba de los bots mide eso: en cuántas semillas la polis aguanta las crisis, cuánta bonanza logra en paz, y que no haya una sola forma de lograrlo (ninguna acción > 40 %). Los viajes en barco a otras ciudades: solo se dejan previstos, no se diseñan aún.
- **Corrección «2B» (01/12)**: ahora solo la portada; los menús de escaramuzas, campaña y ciudad, después.
- **Encargo B ampliado** (sustituido por «2B»): rehace la **portada entera** con la visión nueva: «Crea tu ciudad» (griega o romana), «Vive la historia», «Batallas», «Politeia» y «Con amigos (próximamente)»; más los menús de escaramuzas, de campaña y de la ciudad, minimalistas, con el arte de los concursos rescatado. Primero plan y maquetas.

- **Añadido a PL7 (01/12)**: modo «época histórica» elegible desde la portada (ciudad real ya construida, unos años de un periodo, con las batallas que pasaron); turnos de medio año en vez de estaciones (partidas cortas); se puede perder: derrocado por guerra civil, ostracismo por pueblo descontento, y 2–4 finales más por proponer.

Reglas comunes: Opus; una sola pasada de jueces y solo al construir; capturas en `gobierno/capturas-tarea/<ID>-*.jpg`; parte con gasto (`node gobierno/gasto.mjs`); commit y push a la rama propia; sin PR; avisar al vigía con `send_message`.
