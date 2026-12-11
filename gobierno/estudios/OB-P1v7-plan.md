# OB-P1v7 · El muro de hoplitas, más hondo · plan antes de tocar nada · 01/12/2026
**Encargo del usuario (01/12)**: «más hondo, no más grande». Partir de la base (vuelta 6 y lo rescatado de la 6b) y mejorarla.
**Sirve a**: `OBJETIVOS.md`, línea de batallas (OB1, paso 1). Construye Opus. Presupuesto 3 M, tope 6 M.

## (1) Qué haría un animador de primera que no me estás pidiendo
1. **Peso antes que gesto**. Un aspis pesa unos 7–8 kg y se lleva en el antebrazo y el hombro: el hombre camina con el hombro
   izquierdo bajo y adelantado, el escudo apoyado y no «flotando». Antes de chocar, **se encoge** (rodillas dobladas, mentón tras el
   borde del escudo): la postura de la vasija no es de pie y recto.
2. **Anticipación y contragolpe**. Cada lanzada tiene tres tiempos: preparación (el codo atrás, ~0,4 s), impacto (seco, 2–3 cuadros) y
   recuperación (~0,5 s, más lenta). El que recibe el golpe en el escudo **cede un paso corto** y el de detrás lo sujeta.
3. **Ritmo desigual**. En una línea de 8, nunca golpean todos a la vez: cada pareja va a su compás. Lo que más delata a un juego es el
   «ballet» sincronizado.
4. **El choque se nota en todo el bloque**: cuando la primera fila frena, la segunda y la tercera se comprimen (se acercan) y luego
   recuperan su distancia. Es lo que hace que el muro parezca **hondo**: la onda pasa hacia atrás.
5. **Caer es un acto, no un cambio de estado**: el herido se dobla primero, suelta la lanza, y cae hacia donde le empujaban.
6. **La huida empieza por la espalda**: los de las últimas filas miran atrás y se van antes que los de delante; los escudos se
   tiran (Arquíloco fr. 5 West: «el escudo lo dejé junto a un arbusto»).
7. **Silueta**: en negro, a 390 px, se tiene que leer «hombre con escudo redondo y lanza» y hacia dónde va cada bando.
8. **La cámara cuenta la historia**: plano ancho para el acercamiento, cerca en el choque, alto cuando un bando cede.

De esta lista, en esta vuelta entra: 2 (ritmo de cada golpe ya existe; se mide), 3, 4 (compresión de filas), 6 (miran atrás y se van
por la espalda: la huida ya sale de atrás en el motor), 7 (prueba de silueta) y 8 (cámara del choque de 30 s). El 1 (encogerse) y el
5 (caída por fases) quedan apuntados para Animación si no caben en el gasto.

## (2) De dónde parto (fuentes, nunca juegos)
**Textos antiguos**
- Tirteo, fr. 11 West, 29–34: «pie junto a pie, escudo contra escudo, cimera con cimera, pecho con pecho». → hombros juntos, filas apretadas.
- Tucídides 5.70–71 (Mantinea, 418 a.C.): los espartanos avanzan **despacio, al son de flautas**, para no romper la fila; cada hombre
  se arrima al escudo del de su derecha y la línea **deriva a la derecha**. → paso lento y regular; el muro se tuerce un poco.
- Tucídides 4.96 (Delion, 424 a.C.): lucha «con empuje de escudos» (*ōthismos aspidōn*). → empuje.
- Heródoto 9.62 (Platea): «llegaron al empuje»; 6.112 (Maratón): los atenienses cargan **a la carrera** el último tramo.
- Jenofonte, *Helénicas* 4.3.19 y *Agesilao* 2.12 (Coronea, 394 a.C.): «chocando los escudos empujaban, luchaban, mataban, morían».
  → el orden de las fases del guion.
- Arquíloco fr. 5 West: el escudo tirado al huir.
- Debate moderno (se dice así en el juego): Hanson, *The Western Way of War* (1989) lee el empuje como literal; Krentz, «The Nature of
  Hoplite Battle» (1985) y van Wees, *Greek Warfare* (2004) como figurado o intermitente. **Licencia de juego**: empuje intermitente,
  a golpes, no un melé de rugby continuo (sigue a van Wees).

**Vasijas (solo idea de postura; no se copia imagen al repositorio)**
- Olpe Chigi, protocorintio, c. 640 a.C. (Roma, Museo Nacional Etrusco de Villa Giulia, inv. 22679): dos falanges que se acercan,
  lanzas **en alto, por encima del hombro**, escudos solapados, un flautista. → postura del acercamiento y del choque.
- Aríbalo Macmillan, protocorintio, c. 650 a.C. (Londres, British Museum 1889,0418.1): hoplitas en lucha, estocada por arriba.
- Ánfora de figuras negras de Exequias, Aquiles y Pentesilea, c. 530 a.C. (British Museum 1836,0224.127, B210): **estocada por encima
  del hombro**, peso en la pierna de delante, escudo cubriendo del hombro a la rodilla. → postura del impacto.
- Copa de figuras rojas del Pintor de Brygos, Iliupersis, c. 490 a.C. (París, Louvre G152): guerreros caídos y golpes de arriba.
  → postura del caído y del que remata.
Las fotos de museo tienen sus propias condiciones: no entran al repositorio. La tira «escena ↔ referencia» usa un **dibujo propio de
la postura** (líneas de cabeza, tronco, brazos, lanza y escudo medidos sobre la idea de la vasija) y la postura del **mocap** CMU.

**Medidas arqueológicas** (Snodgrass, *Arms and Armour of the Greeks*, 1967; Schwartz, *Reinstating the Hoplite*, 2009; Matthew,
*A Storm of Spears*, 2012): aspis de 0,9–1 m de diámetro y 6,5–8 kg; dory de 2,1–2,7 m (aquí 2,5 m), empuñado por el tercio de atrás;
regatón de bronce de contrapeso. Separación entre filas en orden cerrado: ~0,9–1 m.

**Movimiento real**: la base de datos libre de captura de movimiento de Carnegie Mellon (CMU), ya convertida en
`assets/soldados/movimientos_ob*` (andar, empujar, golpear, caer). Se toma su **ritmo** (tiempos de cada fase) y su postura clave.

## (3) Métodos
- **Posturas clave**: 5 por golpe y fase — guardia (lanza en alto), preparación, impacto, recuperación, encogido tras el escudo.
  Se comprueban con la tira lado a lado.
- **Ritmo de cada golpe**: preparación–impacto–recuperación medidos en cuadros (a 30 por segundo) y apuntados en el parte; nunca
  todos a la vez (cada pareja con su desfase).
- **Silueta a 390 px**: captura de los soldados en negro sobre fondo claro (prueba propia, `?silueta=1`).
- **Manos**: el puño cierra tangente al asta (`manos.js`, vuelta 6); se mira de cerca en la tira.
- **Cruces**: la prueba `test/ob-p1-atraviesa.test.mjs` mide asta-hombre y asta-asta en cada momento y ahora también en cinco instantes
  del choque de 30 s. Techo 0. Se corre **cuatro veces seguidas**: mismo resultado siempre (los caídos se apartan del todo al congelar).

## (4) Qué demostrará que está bien (sin que me ponga nota)
| Prueba | Archivo |
|---|---|
| Escena al lado de la referencia, en los mismos instantes | `gobierno/capturas-tarea/OB-P1v7-ref-*.jpg` |
| Silueta en negro a 390 px | `gobierno/capturas-tarea/OB-P1v7-silueta-*.jpg` |
| Cruces = 0 en cuatro pasadas seguidas | `node test/ob-p1-atraviesa.test.mjs` ×4, techo `{}` |
| Fluidez: cuadros por segundo medidos en la escena (render por software aquí; el móvil real lo prueba el usuario) | anotado en el parte |
| Examen de jugabilidad y aspecto de otra sesión | lo encarga el vigía |

## Guion del choque de 30 s (`?choque30=1`; `&t=N` congela el segundo N)
| Seg. | Fase | Qué se ve | Postura clave | Ritmo |
|---|---|---|---|---|
| 0–6 | Acercarse | Los dos muros andan al paso, lanzas en alto, escudos juntos. Cámara ancha y baja de lado. | Guardia, lanza alta | Paso lento (Tuc. 5.70) |
| 6–8 | Bajar lanzas | A ~6 m las primeras filas bajan la lanza a la estocada; las de detrás siguen en alto. | Preparación | Todos casi a la vez, con desfase |
| 8–10 | Choque | Escudo contra escudo; la segunda y tercera fila se comprimen. Polvo. | Impacto | Seco |
| 10–17 | Empuje y golpes | Estocadas por encima del escudo, cada pareja a su compás. Cámara cerca. | Prep.–impacto–recup. | ~1,5 s por golpe |
| 17–21 | Caídos | Caen hombres de Argos; los de detrás pisan hueco y entran. | Caída | — |
| 21–25 | Uno cede | El ala derecha de Argos retrocede; el muro se comba. Cámara alta. | Encogido | — |
| 25–30 | Huida | Argos se rompe; las últimas filas se van primero, de espaldas. | Huida | — |
