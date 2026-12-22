# Batallas del Ática

En el menú Batallas, abre **El paso del Ática** y pulsa **Elegir batalla y tropas**. También se puede entrar por `atenas.html?reto=noche`. El enlace anterior sigue siendo válido. El escenario es ficticio y permite anacronismos al cruzar pueblos.

| Partida | Órdenes | Victoria |
| --- | --- | --- |
| Duelo | A para, E ataca | Abatir al rival o tener más vida tras 40 s |
| Escolta | Elegir ala, resistir y empujar después de las flechas | Salvar los doce carros |
| Asalto | Alternar empuje, descanso y relevo | Ganar siete metros o provocar la huida del rival |
| Dominio | Mantener la primera fila más allá de la línea | Sumar quince segundos o provocar la huida del rival |

En formación, 1, 2 y 3 eligen sector. A resiste, E empuja, F activa la habilidad y R llama al relevo. C cambia de cámara, H oculta los mandos y Espacio pausa. El botón de sonido lo activa. La partida libre y su repetición comparten un único hueco local. El capítulo de Atenas y la campaña tienen sus propios guardados.

## Cómo se construye un combate

- `js/batalla/tropas.js` define arma, escudo, modelo, alcance, ritmo, golpes y habilidad de cada formación. Las estadísticas son reglas de juego.
- `motor.js` y `duelo.js` conservan la autoridad sobre filas, alcance, rivales, heridas, cansancio, bloqueos y moral. `reglas.js` declara las misiones. `encuentro.js` genera los dos bandos, procesa órdenes y avanza a 25 pasos por segundo. `singular.js` conecta el duelo con el combatiente que controla el jugador.
- `js/atenas/escolta.js` traduce la partida de Atenas o la selección libre a esas reglas. La clave heredada `noche` identifica la ranura de desafíos. La luz depende del modo elegido.
- `js/batalla/figuras.js` asigna las poses por estado, distancia y respuesta del defensor. Usa los cuatro niveles de detalle del soldado de AQVILA. El muro de hoplitas de la escolta original conserva su tratamiento específico de lanzas y vecinos. `js/atenas/campo.js` gestiona terreno, cámaras y efectos. Si WebGL 2 falla se utiliza una vista táctica en lienzo.
- La repetición vuelve a simular las órdenes aceptadas con su semilla y su paso. Reconstruye el resultado y las posiciones con la misma versión de las reglas. Las partículas, el sonido y los fotogramas de cámara dependen del dispositivo. No es un archivo de vídeo.
- En las batallas en vivo de campaña, Ásculo y las escaramuzas, `js/batalla/campana.js` conecta el simulador estratégico con el de infantería. Por cada pareja de manípulos compatibles en contacto simula dos filas de tres combatientes por bando a 25 Hz. Presión, golpes, paradas y habilidades modifican el daño entre manípulos. Solo el simulador estratégico descuenta soldados, contabiliza heridos y resuelve capturas. Las muestras se reconstruyen con su semilla, su fatiga inicial y hasta diez segundos de órdenes.
- `js/batalla/ejercito.js` reasigna manípulos entre alas, centro y reserva. El parte selecciona los grupos que organizó el jugador. En despliegues sin grupos conserva los sectores geográficos. El botón de la primera fila sigue duelos reales de la escena.
- `js/batalla/armas.js` usa la pose interpolada para medir puños, puntas y regatones. Separa a los combatientes próximos y busca el desvío de menor ángulo sobre cápsulas. El shader aplica la rotación alrededor de la mano. En el mando se mide la infantería articulada en lucha visible a menos de 90 m. El sistema es discreto y aproximado. No cubre cada triángulo, todos los niveles de detalle, los caídos, la caballería ni los proyectiles en vuelo. `__mn.armas()` cuenta los solapamientos por encima de 2 mm. `cruces` indica arma contra arma y `despues` incluye los demás obstáculos.

En ataques rápidos se comprueba el movimiento entre los segmentos de dos fotogramas consecutivos por avance conservador, con hasta doce pasos. Si una hoja queda atrapada, se recalcula la pose dándole prioridad y se conserva la solución con menos cruces. `rapidos` cuenta los posibles cruces intermedios del gesto original y `pendientes` los de la pose resuelta. La interpolación entre dos instantáneas solo aproxima el gesto completo.

## Probar la campaña

Ejecuta `node tools/campana-local.mjs` y abre `http://127.0.0.1:8786/?batalla=aliados` para la partida independiente de 2.100 contra 2.100. Abre la raíz para entrar en campaña. Desde el mapa puedes ajustar cada contingente antes de enviarlo. Selecciona «Jugar en vivo», «Organizar ejército» y «Reparto mixto». Con P se abre el parte, J, K y L seleccionan el ala izquierda, el centro y el ala derecha y F activa la habilidad de cada tipo preparado. Desde el parte puedes seleccionar también la reserva. «Batalla rápida» y «Resolver» conservan sus reglas.

## Reproducir el taller en Windows

Ejecutar desde la raíz de Bot-travian. El ejecutable portátil se obtuvo de la distribución oficial de Blender 4.5.9 LTS y se verificó con su SHA-256. Se puede usar otra carpeta de salida para conservar intacta la escena original.

```powershell
node tools/blender/gestos.mjs ../taller-3d/medidas
$env:BLENDER_USER_RESOURCES = (Resolve-Path ../taller-3d).Path + '/usuario'
& '../taller-3d/blender-4.5.9-windows-x64/blender.exe' --background --factory-startup --threads 4 --python-exit-code 1 --python tools/blender/contacto.py -- ../taller-3d/medidas
```

El primer paso aplica el código de movimiento a los pesos, vértices y 74 huesos de cada modelo fino. El segundo mide la punta o el filo a 30 Hz en nueve ataques. La escena `AQVILA-Golpes.blend` muestra el primer ataque de cada tropa mediante claves de forma editables. Es un banco de inspección. El juego reproduce las poses con matrices de huesos. Para modificar los ataques de forma persistente se cambian las poses de `js/gfx/movimientos.js` y se vuelven a generar las medidas.

Revisar el archivo generado y copiar `trayectorias.js` a `js/batalla/` si los valores han cambiado. `contacto.js` interpola la primera llegada según la separación y la posición aproximada de cuerpo o escudo. Esta medición longitudinal tiene límites. Una lanza oblicua, un enemigo que gira o varias filas muy juntas aún pueden mostrar cruces de geometría.

## Fuentes del proyecto revisadas con GitHub

Se contrastaron los inventarios [RD5b](RD5b-repos-blender-a-fondo.md) y [RD10](RD10-guias-blender.md) con los repositorios localizados. El taller ejecuta dos guiones propios. Ningún servidor de terceros ni extensión de Blender es necesario para abrir el juego.

- Los modelos, el esqueleto y los movimientos previos de AQVILA proceden del trabajo con [MakeHuman](https://github.com/makehumancommunity/makehuman) y datos de CMU, disponibles también en [cmu-mocap](https://github.com/una-dinosauria/cmu-mocap). Las atribuciones están en [la licencia de los soldados](../../assets/soldados/LICENSE.txt).
- Como referencias para el trabajo por lotes y la revisión de las poses se consultaron [Scenario](https://github.com/scenario-labs/skills), [arjun988](https://github.com/arjun988/blender-skills) y [EL4CTEO](https://github.com/EL4CTEO/blender-skills).
- Se revisaron las descripciones de [mcp-for-blender](https://github.com/ahujasid/mcp-for-blender), [3dviz-pro-max](https://github.com/viettranx/3dviz-pro-max), [Infinigen](https://github.com/princeton-vl/infinigen), [dream-loop](https://github.com/achimala/dream-loop) y [awesome-blender](https://github.com/agmmnn/awesome-blender). Se han dejado como referencias externas.

## Verificación y copias autónomas

```powershell
node test/encuentro.test.mjs
node test/campana-mixta.test.mjs
node test/simulador.test.mjs
node test/guerra-juego.test.mjs
node test/atenas.test.mjs
node test/ob-p1-muro.test.mjs
node test/viva-golpes.test.mjs
node test/viva-ordenes.test.mjs
node test/combate-poses.test.mjs
node test/batalla-rapida.test.mjs
node test/sw-archivos.test.mjs
node test/novedades.test.mjs
node tools/atenas-portatil.mjs ../AQVILA-Batallas.html --noche
node tools/atenas-portatil.mjs ../AQVILA-Atenas.html
```

La matriz de 64 partidas cubre cuatro modos y los 16 emparejamientos ordenados con una semilla fija. Compara los resultados y la huella de todos los combatientes al repetir. El equilibrio contra estrategias humanas y el rendimiento en teléfonos físicos requieren pruebas independientes.
