# Animales y criaturas con pelo

Se cargan igual que siempre: `await bicho(M, lee, 'ibice', {ancho:1.6, alto:1.7, pelaje:true, sombra:'plana'})`. Sin `pelaje`, `bicho` hace lo de antes.

| Archivo | Qué hace |
|---|---|
| `pelaje.js` | Piel, hueso, ojos y pelo que cogen el sol, la luna y la hoguera. Una fila por animal en `PELOS` |
| `vivo.js` | Lo que se mueve encima del gesto: mirada, orejas, respiración, cola, y el cuerpo que se pega a la cuesta |
| `crin.js` | Crin, flequillo y cola de pelo suelto con peso, viento y choque con el cuello. Sale sola si el animal trae `crin` en su `.json` (hoy, Janto) |
| `salpica.js` | Agua que salta: `const A=salpica(M); A.rompe(x,z,{giro,largo,fuerza}); A.pon(dt)` |
| `criatura-prueba.html` | Banco de pruebas dentro del juego: `?n=hambriento,ibice&hora=ocaso&lugar=loma` (`&antes=1`, sin pelo) |
| `horno/fauna/pasa.mjs` | Pasa un animal de Fur Loop (GLB) a este formato |

- **`b.vi.mira = Vector3 | null`**: a dónde mira. **`b.vi.ansia = 0…1`**: miedo. **`b.pj.u.moj.value = 0…1`**: mojado.
- **Sombra**: el mapa de sombra propio solo sirve para **una** criatura a la vez. Todas las demás, con `sombra:'plana'`.
- **Capas de pelo**: 13 de cerca, menos según se alejan y ninguna a más de 16 m; 6 como mucho si `M.movil`. Falta medirlo en un ordenador y en un móvil de verdad: el máximo por noche manda.
- **Nombres**: `viejo` ya es el remero. Los de la familia de El que llama son `llama_viejo` y `llama_joven`.

| Animal | Gestos | Talla |
|---|---|---|
| `hambriento`, `llama_joven`, `llama_viejo`, `rompehuesos` | quieta anda corre huye huele muerde roba teme_fuego herida cae frena; y `avisa` (joven), `se_sienta sentado habla se_levanta` (viejo), `embiste` (rompehuesos) | 1 · 0,78 · 1,15 · 1,1 |
| `ibice`, `gacela`, `jabali_monte`, `lobo`, `vaca`, `oveja`, `cuervo` | anda corre quieta mira come (el cuervo, sin corre ni mira) | ya aplicada |
| `jabali` (el de Calidón, monstruo) | quieta anda corre huye huele muerde (cornada) roba teme_fuego herida cae frena `embiste` | 1,3 |
| `cocodrilo` | anda corre quieta echado (al sol, boca abierta) muerde herida cae; en el agua, nada flota embosca (salta) gira | 4,5 m |
| `janto` (el caballo) | anda 1,35 m/s · trota 3,1 · galopa 4,7 · corre 9,6 · frena quieta pasta relincha sacude asusta encabrita `lapida` (llora con la crin en la arena) `frente` (apoya la frente en tu pecho) | 1,5 m a la cruz |

**Janto**: `bicho(M,lee,'janto',{ancho:2.3,alto:3.4,pelaje:true})`. La sombra propia hace falta para que la crin se dé sombra. `b.cr.ra` = fuerza del viento en la crin (1,2 si no se dice). Para pararse, igual que los demás: `anda.frena` y `sale`; `asusta` lo deja 62 cm atrás. La crin son 216 cuerdas de 9 nudos calculadas en el procesador; de cerca, unos 140.000 triángulos, y se aligera sola con la distancia. **Sin medir en un ordenador ni en un móvil de verdad.**

**Sombra del cocodrilo**: es largo; `ancho:2.7, alto:3.2`, o sale cortada en recto. El jabalí, `alto:2`.

**El cocodrilo en el agua**: `y` = nivel del mar − 0,64, y los ojos y el lomo quedan fuera. `embosca` lo adelanta 1,9 m (`sale`); al acabar, mover el grupo esa distancia. Vive en el río (el Hingol, donde aún quedan), no en el mar abierto ni en la isla.

De esa costa constan la cabra salvaje, la gacela y el lobo. **Del jabalí no hay constancia**: guardarlo para otra isla o para el mito.

## Créditos
- La familia de El que llama y el jabalí de Calidón: «Model created with Meshy (https://www.meshy.ai/) – CC BY 4.0 License». Huesos y movimientos, hechos aquí.
- El cocodrilo y Janto: esculpidos con Meshy (cuenta de pago); huesos, movimientos y piel, hechos aquí.
- Los demás animales: Fur Loop (github.com/offbyone1/fur-loop), CC0, sobre mallas de Quaternius, CC0. Cuernos de la gacela, pelo y ojos, hechos aquí.
