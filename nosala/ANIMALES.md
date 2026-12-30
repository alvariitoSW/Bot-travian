# Animales y criaturas con pelo

Se cargan igual que siempre: `await bicho(M, lee, 'ibice', {ancho:1.6, alto:1.7, pelaje:true, sombra:'plana'})`. Sin `pelaje`, `bicho` hace lo de antes.

| Archivo | Qué hace |
|---|---|
| `pelaje.js` | Piel, hueso, ojos y pelo que cogen el sol, la luna y la hoguera. Una fila por animal en `PELOS` |
| `vivo.js` | Lo que se mueve encima del gesto: mirada, orejas, respiración, cola, y el cuerpo que se pega a la cuesta |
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

De esa costa constan la cabra salvaje, la gacela y el lobo. **Del jabalí no hay constancia**: guardarlo para otra isla o para el mito.

## Créditos
- La familia de El que llama: «Model created with Meshy (https://www.meshy.ai/) – CC BY 4.0 License». Huesos y movimientos, hechos aquí.
- Los demás animales: Fur Loop (github.com/offbyone1/fur-loop), CC0, sobre mallas de Quaternius, CC0. Cuernos de la gacela, pelo y ojos, hechos aquí.
