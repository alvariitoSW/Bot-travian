## Créditos
- Soldado: hecho con Meshy, CC BY 4.0. Sus movimientos son de actores: CMU Graphics Lab Motion Capture Database
  (mocap.cs.cmu.edu; creada con fondos de la NSF, EIA-0196217), en la versión BVH de B. Hahne. Uso libre, también comercial, salvo revender
  las capturas. Sujetos 08, 09, 16, 35, 38, 69, 77, 82, 91, 102, 104, 127, 128, 137 y 143 (correr, sobre todo el 104; esprintar, 102, 104 y 127);
  parado, agachado, arrancar, derrengado y gestos de reposo, 16, 40, 62, 80, 81, 105, 136, 139 y 140. Sacudirse la arena está hecho a mano.
- Andar en curva: los mismos actores que andan recto (CMU 16_47, 16_58 y 35_01), con el camino doblado (`horno/cuerpo/curvas.py`).
- Escala de mano: el tronco, mezclando cinco tomas de actores de la CMU (13_33, 13_34, 14_33, 14_35 y 143_37); manos y pies, calculados. Subir un bordillo: Mesh2Motion, CC0.
- Figuras de la noche: andar, CMU; reposo, Quaternius, CC0.
- Tumbarse y arrastrarse (`datos/sigilo`): movimientos base de Mesh2Motion, CC0.
- Hojas, hierba, pasto alto y el soplo del viento que guía: pintados y calculados aquí.
- Escondido (andar, girar y quieto): sujeto 77 de la CMU (77_15 y 77_31 a 77_34). Se cuece con `horno/cuerpo/andares.py`, que también devuelve a los brazos del andar los codos de su actor; se pasa el último, encima de mov.* y mov2.*.
- Coger, tirar, sentarse, caer y levantarse: actores de la CMU (sentarse 114_16 y 82_05; levantarse 140_03).
- Coger del suelo (137_27), coger lo que cuelga (144_25), tirar parado (124_01) y pasar un tronco (143_16): también CMU. Se añaden a ges.* con `horno/cuerpo/gestos2.py`, sin rehacer lo demás. Tirar andando usa el gesto de antes, `tiraanda`. Para pasar el tronco corriendo, el mismo `pasa` a más ritmo.
- El cíclope y la mantícora: hechos aquí (`horno/ciclope`, `horno/manticora`). Parten del cuerpo y la cabeza humanos de MPFB /
  MakeHuman, CC0. El andar del cíclope lleva encima el de un actor corpulento (CMU 17_08) y el tanteo, el de la 77_28.
- **Cuerpo del soldado** (`piel_*`, `ropa.*`): hecho en `horno/ropa` a partir de MPFB y de dos hojas de piel de MakeHuman, CC0 (`skin_middleage_caucasian_male`, `skin_old_caucasian_male`).
- **Cara y pelo del soldado** (`cara0_*`, `cara1_*`, `pelo.webp`): láminas de la cara generadas con Gemini a partir de una descripción; la persona no existe. La malla es la de MPFB, CC0, ajustada a esas láminas.
- Gacelas, íbices y cuervos de la isla: Fur Loop (github.com/offbyone1/fur-loop), CC0, sobre mallas de Quaternius, CC0; aligerados aquí (`horno/isla/fauna.mjs`). El coloso, la cabeza, la
  puerta y las acacias: propios.
- Luz del amanecer: «dawn», Poly Haven, CC0. three.js: MIT. meshoptimizer: MIT.
- Barco, choza, hoguera, rocas, arena y mar: propios.
- Ruidos de fabricar (`ruidos-obra.js`, `datos/obra.*`): tomas CC0 1.0 de Freesound, por la colección FSD50K (CC BY 4.0: Fonseca, Favory, Pons,
  Font y Serra). Autor (número en freesound.org/s/): fotoshop (93346), SoundCollectah (109359), romulofs (127555), lucaslara (154465), FrogPrince79 (172625), corkscr3w (183453), dragdark (202271), Ownederd (208689), natenaterson (223373), Electroviolence (234548), hnhnh (244926), ani_music (244976), ani_music (244977), jemburyturner (273466), memuse (280205), jorgepotter (335181), Adam_N (346694), simonjeffery13 (349847), Bini_trns (354095), Bini_trns (354097), Bini_trns (354099), Bini_trns (354104), northern87 (369981), ldezem (386222), ldezem (386223), ldezem (386224), ldezem (386226), ldezem (386385), TylerAM (389665), meggiepie (389692), Pipe98x (409608), 29chaza (418274), LittleRainySeasons (418860), PrdiChlp (426954).
  «resbala» es calculado. Sonido a sonido, con lo añadido el 30/12 por la noche: `CREDITOS-SONIDOS.md`.
- Talar, tirar la lanza, martillear y plantar (`datos/faena.*`): gestos de Mesh2Motion, CC0 1.0, recortados y pasados a este cuerpo en `horno/faena`.
- Pieles de lo que se fabrica (`datos/pz_*.webp`): fotos de ambientCG (ambientcg.com), CC0 1.0: Bark002, Wood011, Rope001, Fabric061, Fabric036,
  Leather028, Leather033C, Metal017 y Metal058C, retocadas en `horno/piezas`. La piedra, el hueso y todas las formas (`piezas.js`): propios.
- Sonido propio del primer gigante (`nosala/gigante/sonido-gigante.js`: tiro interior de piedra, aire alto, bruma de cala, crujido del tablón que cede, roce de cuerda, eco de paso y goteo): calculado íntegramente aquí por síntesis WebAudio (sin grabaciones de terceros). Pasos por suelo, mar, viento base, `cruje`, `jarcia`, `cuaderna` y `sordo`: reutilizan las tomas libres ya acreditadas en `nosala/CREDITOS-SONIDOS.md` (CC0 1.0, Freesound / FSD50K) y `nosala/CREDITOS-PASOS.md` (CC0 1.0 / CC BY 3.0, Freesound / FSD50K).

## El motor del cuerpo: lo que hay que saber para usarlo (mov.js)
- **Dedos del pie.** Los calcula el motor en cada pie (`s.pies[i].de`, radianes). No son una articulación más: siguen siendo 21, y los bancos no cambian.
- **Cortar un gesto.** `c.corta(mueve)` en cada cuadro, antes de `paso`. Si se corta, devuelve `{nom, hecho}`: con `hecho` falso, el objeto ni se ha cogido ni se ha tirado. Los tiempos, en `CORTA`.
- **Un gesto encima del paso.** `c.encima('tira', {zona:'alto', pie:'L'})`: el brazo y el tronco a lo suyo y las piernas siguen andando. `zona` es `D`, `I` o `alto`. Mientras dura, `c.enc.q` no es nulo.
- **Inclinarse en la curva.** Solo, andando; los de correr ya vienen inclinados.

## La isla entera (`?pruebas&cap=isla`)
Se entra con `&hora=amanecer|manana|tarde|luna`; con `&gris`, la isla de bultos, casas y gente.
- **Suelo y trozos:** `mundo.js` abre la copia gruesa y los trozos finos de 128 m; `trozo.js` los lee, `suelo.js` los dibuja y `pradera.js` pone la hierba.
- **Plano:** `isla-nosala.js` (v5) y, encima, `isla-mas.js` (caminos que serpentean, puertas, palmeras). Quien toca una altura, un camino o el pasto vuelve a hornear: `node nosala/horno/isla/hornea.mjs` (un minuto) y, si cambia el suelo bajo las estatuas, `llena.mjs`.
- **Aspecto:** `isla-bella.js` junta las piezas en orden; `aspecto.js` pone luz, aire, suelo y hierba. Una pieza nueva es un archivo con `pon(cx)` que se añade a la lista de `isla-bella.js` y devuelve `{paso, hora, ciudad, alza}`, lo que use.
- **Se siembra al cargar:** `alt()` solo es exacta donde el trozo fino está abierto. Los del tramo se abren antes (`TRAMO`, en `isla-bella.js`); si plantas fuera, añade tu sitio ahí.
- **En los dibujos no se lee `tN` ni `tC` a pelo:** `terr`, `verN`, `verC`, `leeN` y `leeC`. La sombra del sol, `tS` con `uvS(P)`.
- **La ciudad** va además entera y fina en `isla.bin` (`ruf`, `calles`): desde la peña queda fuera de la ventana fina.
- **Para saltar lejos** en una prueba: `await NOSALA.M.lleva(x,z)` antes de colocar al soldado; si no, se ve unos segundos la copia gruesa.
