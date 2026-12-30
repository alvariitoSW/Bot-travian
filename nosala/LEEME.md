# Nosala

Juego de supervivencia en una isla, 325 a. C. (nombre y punto de partida: Arriano, *Indica* 31). Etapa 1: medir el portátil y andar por la playa.

| Archivo | Qué hace |
|---|---|
| `terreno.js` | Altura de la playa y niveles de la marea. Sin pantalla |
| `mov.js` | El cuerpo: busca en minutos de actores reales el movimiento que mejor sigue y clava los pies en la arena. Sin pantalla |
| `cuerpo.js`, `gesto.js` | Esqueleto; peso del escudo y la espada, mirada y respiración |
| `capa.js` | La capa: tela calculada en cada cuadro |
| `andar.js` | Obstáculos, agua y cámara; dice al cuerpo a qué velocidad y hacia dónde. Sin pantalla |
| `motor.js`, `texturas.js`, `datos.js` | Dibujo ligero: arena mojada, mar, cielo, soldado, figuras y hoguera |
| `pieles.js`, `piezas.js` | Lo que se fabrica, visto de cerca: ocho pieles en un solo material, y las piezas sueltas y montadas |
| `faena.js`, `faena-reglas.js`, `pino.js`, `muesca.js`, `pecio.js`, `vuela.js`, `bulto.js` | De pie por la playa, desde sus ojos: talar el pino, arrancar lo del casco, tirar la lanza y encender la antorcha (`datos/faena.*` ya no lo carga el juego: solo lo lee la prueba) |
| `brazos-obra.js` | Los dos brazos vistos desde sus ojos, los mismos para la capa y para la faena |
| `cap-vivir.js`, `refugio.js`, `vela.js`, `brazos-pie.js`, `aguante.js` | «Vivir en la playa»: un capítulo suelto, sin final y con su propia partida. Días y noches, el refugio de tres varas, cuerda y vela, y el cuerpo, que se nota en él y no en barras |
| `juego.js`, `index.html` | La página: mide y, si llega, deja andar |
| `datos/` | Lo horneado: mallas aligeradas, movimientos, capa y texturas |
| `horno/` | Cómo se hornea desde las escenas de las fotos; `horno/cuerpo/`, de las capturas a `datos/mov.*` |
| `empaqueta.mjs` | Junta todo en una página que se puede compartir |

Usa three.js r188 (la batalla sigue con la suya, 0.170). La página pesa unos 10 MB.

La prueba (`test/nosala.test.mjs`) medía al soldado antiguo, que arrancaba y paraba en seco en un cuarto de segundo. Un cuerpo de verdad da
el paso que le falta: ahora se mide lo que tarda en responder y cuántos metros se pasa. Lo demás se exige igual o más.

## La música
`musica.js` elige la pieza con lo que ya recibe `so.ambiente()`; `nosala.js` solo dice en qué parte estamos (`so.musica('orilla')`, `so.musica(null)` en los menús). Los .mp3 van en `nosala/musica/`, que no está en el repositorio: su base es de Suno y falta aclarar la licencia. Sin ellos el juego va igual, callado.

## Créditos
- Soldado: hecho con Meshy, CC BY 4.0. Sus movimientos son de actores: CMU Graphics Lab Motion Capture Database
  (mocap.cs.cmu.edu; creada con fondos de la NSF, EIA-0196217), en la versión BVH de B. Hahne. Uso libre, también comercial, salvo revender
  las capturas. Sujetos 08, 16, 35, 38, 69, 77, 82, 91, 104, 127, 128, 137 y 143.
- Figuras de la noche: andar, CMU; reposo, Quaternius, CC0.
- Agacharse, coger, tirar, sentarse, caer y levantarse: actores de la CMU (sentarse 114_16 y 82_05; levantarse 140_03).
- El cíclope y la mantícora: hechos aquí (`horno/ciclope`, `horno/manticora`). Parten del cuerpo y la cabeza humanos de MPFB /
  MakeHuman, CC0. El andar del cíclope lleva encima el de un actor corpulento (CMU 17_08) y el tanteo, el de la 77_28.
- Luz del amanecer: «dawn», Poly Haven, CC0. three.js: MIT. meshoptimizer: MIT.
- Barco, choza, hoguera, rocas, arena y mar: propios.
- Ruidos de fabricar (`ruidos-obra.js`, `datos/obra.*`): tomas CC0 1.0 de Freesound, por la colección FSD50K (CC BY 4.0: Fonseca, Favory, Pons,
  Font y Serra). Autor (número en freesound.org/s/): fotoshop (93346), SoundCollectah (109359), romulofs (127555), lucaslara (154465), FrogPrince79 (172625), corkscr3w (183453), dragdark (202271), Ownederd (208689), natenaterson (223373), Electroviolence (234548), hnhnh (244926), ani_music (244976), ani_music (244977), jemburyturner (273466), memuse (280205), jorgepotter (335181), Adam_N (346694), simonjeffery13 (349847), Bini_trns (354095), Bini_trns (354097), Bini_trns (354099), Bini_trns (354104), northern87 (369981), ldezem (386222), ldezem (386223), ldezem (386224), ldezem (386226), ldezem (386385), TylerAM (389665), meggiepie (389692), Pipe98x (409608), 29chaza (418274), LittleRainySeasons (418860), PrdiChlp (426954).
  «resbala» es calculado. El detalle, sonido a sonido, está en la carpeta de trabajo del proyecto.
- Talar, tirar la lanza, martillear y plantar (`datos/faena.*`): gestos de Mesh2Motion, CC0 1.0, recortados y pasados a este cuerpo en `horno/faena`.
- Pieles de lo que se fabrica (`datos/pz_*.webp`): fotos de ambientCG (ambientcg.com), CC0 1.0: Bark002, Wood011, Rope001, Fabric061, Fabric036,
  Leather028, Leather033C, Metal017 y Metal058C, retocadas en `horno/piezas`. La piedra, el hueso y todas las formas (`piezas.js`): propios.
