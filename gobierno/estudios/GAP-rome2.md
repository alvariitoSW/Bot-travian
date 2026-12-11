# GAP · Lo que nos separa de Rome II y en qué ponemos el esfuerzo (10/12/2026)
**Decisión del usuario (10/12, «Sí, me encaja»)**: reglas, sonido y cámara primero; **dejar de pulir el hombre de cerca**; el arte se elige con lo que
tenemos, sin perseguir el realismo de Rome II. Toda sesión de batallas lee esta página antes de proponer trabajo. Detalle de las reglas: `ING-rome2-batallas.md`.

## Las cifras (contadas en su copia de Rome II, solo el índice; las nuestras, del repositorio)
| | Rome II | AQVILA |
|---|---|---|
| Arte | ≈ 30 GB (30.392 texturas, 14.919 modelos) | 71 MB (0 A.D., CC BY-SA) |
| Animaciones | 6.013 | unas decenas (0 A.D. + CMU) |
| Sonidos | 43.491 | unos cientos |
| Reglas | 611 tablas de datos | `js/data.js` + el motor |
| Hombres | 160 por unidad, miles por batalla | 64 por bando en el muro |
| Máquina | PC con tarjeta, programa nativo | navegador del móvil (portátil del usuario: ≈ 22 img/s en el empuje) |

## Las tres capas del hueco
1. **Reglas (el cerebro): hueco pequeño.** Son números bien ajustados, no magia. Alcanzable, y ahora con su hoja delante para aprender cómo la piensan. **Aquí va el esfuerzo.**
2. **Arte y animación (lo que se ve): casi todo el hueco.** Es trabajo de artistas que no se cierra con ingenio, y su arte no se toma nunca. Aquí se dejó de invertir:
   el plano de cerca (piel, yelmos, dedos) queda como está.
3. **Máquina: hueco físico.** Miles de hombres con detalle en un móvil no existen. Se dice y no se promete.

## Hacia dónde
1. **Todo en tablas**: unidades, armas, moral y cansancio como datos separados del motor (la idea más valiosa de Rome II).
2. **Reglas a su nivel**: empezando por P-ING1 (aprobada): peso, moral por motivos que se ven, cansancio, flancos y golpe con respuesta.
3. **Pocos hombres que se lean bien** (60–200), cámara de hombro y **sonido con muchas variantes**, para que nunca suene igual (con sonidos libres o propios).
4. **Animación**: capturas libres, movimiento por código o figuras más sencillas y estilizadas; no se persigue el cine.
5. **Pendiente de él** (no decidido): si el juego tiene que seguir siendo solo para móvil. Un juego de PC achicaría la capa 3.
