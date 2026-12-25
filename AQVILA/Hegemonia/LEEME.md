# Hegemonía · Una campaña de POLIS

Abre [AQVILA-Hegemonia.html](../AQVILA-Hegemonia.html) en un navegador con WebGL 2. El HTML incluye el mapa, la ciudad, las cuatro misiones del Ática y las grandes batallas. Todo funciona localmente. La ambientación toma elementos de la Antigüedad y la situación política es ficticia.

## Fase 6 · El precio de la paz

Abre [el nuevo escenario](Precio.html) o sigue con tu partida. Pulsa **B** para recorrer los barrios de Calípolis, elegir el solar del faro, votar una ordenanza y responder a los debates. **C** permite comparar precios, contratar fletes y elegir cómo proteger las rutas. Puedes probar el escenario desde el menú del juego sin cambiar el guardado principal. Consulta [las reglas y ejemplos](MERCADO.md) y [la revisión de las propuestas de ciudad y política](REVISION-CALIPOLIS.md).

## Fases 4 y 5 · Ciudades autónomas y política con memoria

Pulsa **G** para abrir **Gobierno**. En **Ciudades** puedes consultar la cosecha, el puerto y la lealtad de cada aliada. En **Dirigentes** negocias coaliciones y decides quién recibe el mérito de las campañas. En **Elecciones** puedes ver el reparto de los 30 escaños y las cuatro vías de victoria.

Prueba [El invierno de Siracusa](Invierno.html). Una helada pone en riesgo el envío de trigo y se aproxima el primer escrutinio. El escenario tiene su propio guardado. Consulta la [guía de gobierno](GOBIERNO.md) para comparar las decisiones.

## Fase 3 · Grandes batallas

En [El estrecho de Siracusa](Siracusa.html), elige **Gran batalla · Defender la playa** y luego **Desplegar ejércitos**. En campaña pulsa **M**, escoge un puerto disponible y entra en **Gran batalla**. Si un ejército amenaza a un aliado, puedes interceptarlo desde su ficha. Consulta la [guía del campo de batalla](CAMPOS.md) para dirigir las formaciones, leer el terreno y volver a la campaña.

## Fase 2 · El Mediterráneo vivo

Abre el mapa con **M** y el Consejo exterior con **X**. Ocho potencias compiten en veinte puertos. Los ejércitos y los convoyes se mueven cuando avanza la estación. Prueba [El estrecho de Siracusa](Siracusa.html), con guardado propio, o consulta la [guía del Mediterráneo](MEDITERRANEO.md).

## Fase 1 · Ejércitos persistentes

Pulsa **J** o **Ejército**. Puedes pasar revista en 3D, formar hasta tres compañías, licenciar a los trabajadores y convocar después a los mismos veteranos. Las bajas llegan a la Asamblea. Consulta la [guía del ejército](EJERCITO.md) para dirigir tu primera expedición y conocer los efectos de cada orden.

## Una partida en cinco pasos

1. En Calípolis, pulsa **Mapamundo** o **M**. Puedes arrastrar, acercarte con la rueda o pellizcar la pantalla. **Puertos** enumera todos los destinos.
2. Elige **Siracusa** para asegurar grano, **Tarento** para obtener piedra o **Atenas** para recibir plata. Cada puerto desbloquea nuevos destinos. En el mapa, la estrella marca la capital.
3. Consulta los votos de cada bando y el coste. Una misión consume una acción y requiere 16 votos. Puedes realizar una por estación. Si falta apoyo, abre **Asamblea**, negocia con una bancada y cumple su encargo antes del plazo. La ley de cabotaje reduce el coste en dos de plata.
4. Escoge **Diplomacia** para firmar sin combatir o **Batalla** para dirigir a tus soldados. En Siracusa cuentan los carros que llegan. Salva al menos ocho y evita retirarte. La falange protege de las flechas, reforzar el sector anunciado reduce los daños y empujar aprovecha la réplica. El menú de combate guarda la posición y regresa al mapa. Mientras la misión esté pendiente puedes consultar las cuentas, reanudarla o retirarte.
5. Regresa a **Calípolis**. Pulsa un recurso para ver los ingresos por ruta. Conserva el puerto y responde a las marchas de los rivales. Los bloqueos pueden surgir en cualquier estación. Si no actúas antes del plazo, pierdes la alianza y cuatro puntos de concordia.

Para ganar al final del cuarto invierno necesitas **16 escaños** y cumplir una de las [cuatro vías de victoria](GOBIERNO.md#cuatro-vías-de-victoria). El mandato original exige 68 habitantes, 65 de concordia, tres leyes vigentes, 40 de apoyo en cada bando y tres puertos aliados que hayan entregado suministros. También puedes ganar por alianzas autónomas, prosperidad o conquistas duraderas. Puedes seguir después en juego libre. El [manual de la ciudad](../Polis/diseno.md) explica las parcelas, el clima y la economía local.

## Guardado e independencia

La clave local es `aqvila.hegemonia.v1`. Para traer una ciudad existente, descarga su partida desde el menú de POLIS y elige **Menú → Importar partida** en Hegemonía. Se conserva la estación de origen y se comienza sin alianzas exteriores. Guarda una copia si cambias de navegador, de carpeta o de equipo. Una partida de Hegemonía debe continuar en Hegemonía para conservar las expediciones.

El archivo de juego ya contiene el código y los recursos. Para regenerarlo desde la carpeta AQVILA, ejecuta `node Hegemonia/compilar.mjs`. Lee las ediciones portátiles estables de POLIS y Batallas, las fuentes de POLIS y los datos de costa, ríos y altitud de AQVILA. El único destino de compilación es `AQVILA-Hegemonia.html`. La conexión vive en esta carpeta. No se toca el motor táctico compartido, Heraclea, Tarento ni el instalador de campaña.

- `node Hegemonia/verificar.mjs` ejecuta los siete grupos de pruebas de reglas.
- `node Hegemonia/pruebas-gobierno.mjs` verifica los consejos, las votaciones, las crisis, la censura, los guardados y las tres nuevas vías de victoria en 16 estaciones.
- `node Hegemonia/probar-ciudad.mjs` y `node Hegemonia/probar-mercado.mjs` recorren las nuevas pantallas en Edge.
- `node Hegemonia/probar-gobierno.mjs` comprueba en Edge el escenario de invierno, el gobierno, las coaliciones, el mapa, el cierre y el diseño móvil.
- `node Hegemonia/pruebas.mjs` prueba balances, pactos, bloqueos, votos, reanudación, los cuatro modos de combate y una victoria diplomática.
- `node Hegemonia/pruebas-ejercito.mjs` comprueba la continuidad de cada soldado, los costes civiles, las leyes, el hospital, las familias y la migración de partidas.
- `node Hegemonia/pruebas-mundo.mjs` compara cuatro desenlaces de la misma invasión, comprueba los acuerdos y simula 24 mundos durante 60 estaciones con recarga.
- `node Hegemonia/probar-exterior.mjs` prueba el atlas, las tres capas, los acuerdos, la guarnición y el diario en Edge.
- `node Hegemonia/probar-estrecho.mjs` comprueba el escenario, la defensa, el bloqueo y la separación de los guardados.
- `node Hegemonia/probar-cuartel.mjs` comprueba el cuartel en Edge, incluida la vista 3D, una compañía de 16, la retirada desde el mapa y el diseño móvil.
- `node Hegemonia/probar-regreso.mjs` juega una escolta en tiempo real en un perfil temporal y contrasta el parte con la lista de supervivientes, la reacción de las familias y el guardado.
- `node Hegemonia/probar-ui.mjs` recorre la partida en un perfil temporal de Edge con Playwright. Las capturas se escriben en esta carpeta.
- [Plan de desarrollo](RUMBO.md) resume las seis fases jugables.
