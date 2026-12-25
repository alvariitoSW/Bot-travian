# Relevo de Hegemonía · Seis fases jugables

La campaña griega de Calípolis reúne las seis fases de [RUMBO.md](RUMBO.md). El desarrollo sigue en Codex. Para revisar el trabajo compartido con Claude consulta la rama `codex/hegemonia` en `alvariitoSW/Bot-travian`. El ZIP de la fase 3 es anterior a esta rama.

## Qué quiere mantener el jugador

Una sola partida que conecte el constructor de ciudades, el gobierno, el ejército y el Mediterráneo. El jugador debe poder explicar cómo una decisión en el mapa alteró el precio de una expedición, quién volvió a casa y qué bancada cambió su voto. Prefiere entregas jugables, controles claros, buen aspecto en PC y móvil y explicaciones en castellano llano. El desarrollo de Batallas transcurre en paralelo. Se puede aprovechar la base existente sin editar los archivos de ese equipo.

## Dónde empezar

- Abre `AQVILA/Hegemonia` en la rama `codex/hegemonia`. Para comparar las dos últimas entregas usa `git log -2 --oneline -- AQVILA` desde la raíz. Conserva los cambios de otras ramas por separado.
- Prueba [El invierno de Siracusa](Invierno.html). Pulsa **G** y compara el coste del socorro, el compromiso con Cartago y el efecto de movilizar a los labradores sobre la próxima cosecha. Revisa los votos y el balance antes de cerrar el invierno.
- Abre [el juego portátil](../AQVILA-Hegemonia.html) en un navegador con WebGL 2. Usa **M** para el mapa, **J** para el ejército y **X** para Exterior. Pulsa sobre un recurso para ver de dónde sale.
- Prueba [El estrecho de Siracusa](Siracusa.html). En un perfil de prueba, elige **Gran batalla · Defender la playa**, **Desplegar ejércitos**, **En cuña** y **Comenzar**. Pausa con espacio, guarda y sal al mapa. Recarga, reanuda y recibe el parte. Compara los efectivos de Alejandría, el suministro de trigo, la enfermería, los nombres del memorial y el Consejo.
- Como contraste, en una campaña nueva elige Atenas y **Gran batalla**. Verás un desfiladero. En la pestaña **Batalla** sigue disponible la misión original. **Diplomacia** permite abrir la ruta sin combatir.

### Referencia visual de la versión entregada

| Situación | Capturas |
| --- | --- |
| Capital y gobierno | [Ciudad](ciudad.jpg) · [Consejo](consejo.jpg) · [Familias](familias.jpg) |
| Tropas y potencias | [Cuartel](cuartel.jpg) · [Ejército](revista.jpg) · [Mapa](mapamundo.jpg) · [Exterior](exterior.jpg) |
| Fase 3 | [Plan](plan-playa.jpg) · [Playa](campo-playa.jpg) · [Atenas](campo-atenas.jpg) · [Móvil](campo-movil.jpg) · [Parte](campo-parte.jpg) |
| Fases 4 y 5 | [Invierno](invierno-consejo.jpg) · [Dirigentes](dirigentes.jpg) · [Elecciones](elecciones.jpg) · [Móvil](elecciones-movil.jpg) |

## Estado jugable

**Calípolis.** La ciudad construye, mejora y comercia. La Asamblea de Costa, Llanura y Montaña vota leyes, promesas y expediciones. El mandato habitual dura 16 estaciones y hay juego libre. Las cinco metas originales son una de las cuatro vías de victoria. La capital sigue siendo la única ciudad edificable.

**Fase 1.** Tres compañías, efectivos con identidad, oficio, experiencia, bajas, salud, moral y fatiga. La movilización afecta a la producción. El mando, la enfermería, los honores y la atención a las familias conectan la guerra con la política. Hay una sola lista de embarque por expedición. Véase [EJERCITO.md](EJERCITO.md).

**Fase 2.** Veinte puertos además de Calípolis, 37 enlaces y ocho potencias. Roma, Cartago, Atenas, Siracusa, Tarento, Rodas, Alejandría y Masalia tienen ejércitos, recursos, objetivos y relaciones propias. Hay convoyes, treguas, bloqueos, incursiones, embargos y guarniciones. Una alianza con Calípolis y el control territorial de una potencia son conceptos distintos. Véase [MEDITERRANEO.md](MEDITERRANEO.md).

**Fase 3.** Las misiones de escolta, asalto, dominio y duelo del Ática conviven con las grandes batallas 3D de Hegemonía. El terreno del campo combina los datos regionales del mapa con obstáculos, caminos y vegetación generados. Una intercepción terrestre toma la posición de la columna sobre su ruta. La naval ocurre en la costa de llegada. Se representan playas, vados, llanuras, colinas y pasos estrechos. La estación afecta a fatiga, cruces o alcance. Los choques automáticos del mundo usan una bonificación regional simplificada. Véase [CAMPOS.md](CAMPOS.md).

**Fase 4.** Los consejos administran reservas, población, muelles y lealtad. La Asamblea puede auxiliar a las ciudades, cobrar tributo o asumir el gobierno directo. Los bloqueos, la escasez y las huelgas suspenden los envíos.

**Fase 6.** [El precio de la paz](MERCADO.md) añade el menú municipal con B y la lonja con C. [El escenario](Precio.html) tiene su propio guardado. La revisión de las propuestas de la versión romana está en [REVISION-CALIPOLIS.md](REVISION-CALIPOLIS.md).

**Fase 5.** Los seis dirigentes recuerdan promesas, victorias y bajas. El jugador puede atribuir los méritos y pactar coaliciones. Cada invierno hay escrutinio. El desgaste de guerra puede provocar una censura. El cuarto invierno exige 16 escaños y una vía de victoria. Véase [GOBIERNO.md](GOBIERNO.md).

### Límites actuales que conviene conocer

- Se dirige una compañía persistente de hasta 32 plazas más apoyos en el campo grande. Cada plaza equivale a 12 figuras tácticas. La infantería se reparte las identidades del destacamento. Los auxiliares y jinetes no crean ciudadanos adicionales.
- El terreno a escala local es una interpretación jugable de las coordenadas y el relieve. El combate naval en mar abierto, la construcción parcela a parcela fuera de Calípolis y la integración del motor de Heraclea quedan fuera de esta versión.
- El combate calcula posiciones y bajas por formación. La animación es una representación del cálculo. El paquete contiene los recursos que necesita la campaña y las entradas compartidas para sus pruebas. No sustituye a los proyectos completos de Polis, Heraclea o Batallas.

## Mapa del código

| Archivos de Hegemonia | Responsabilidad |
| --- | --- |
| `compilar.mjs` | Genera el HTML autocontenido. `reglas()` ensambla la lógica pura para los ensayos. `campo()` prepara en memoria las misiones existentes. `cambiar` y `adaptar` exigen coincidencias únicas en la base. |
| `aliadas.js` | Previsión de cosecha, carga, tributo, compromisos y cierre local. Incluye la apertura del invierno de Siracusa. |
| `senado.js` | Votos, prestigio, desgaste, honores, coalición, escrutinio y desenlaces. |
| `gobierno.js`, `gobierno.css` | Ciudades, dirigentes, elecciones y comparación de propuestas antes de confirmar. |
| `liga.js` | Puertos, alianzas, acceso, votos, costes, expediciones, resultados y validación general. |
| `ejercito.js` | Registro militar, oficios, nóminas, mandos, formación del destacamento y regreso. |
| `mercado.js`, `lonja.js` | Precios, contratos, almacén, seguridad y presión comercial. |
| `civitas.js`, `ciudad.js`, `monumentos.js`, `anales.js` | Gobierno municipal, solares, ordenanzas, debates y archivo de la campaña romana. |
| `mediterraneo.js` | Potencias, red, movimientos, convoyes, comercio, relaciones, órdenes exteriores y cierre de estación. |
| `relieve.js` | Rejilla de cotas, ríos, curva de ruta y selección de campo. Se comparte entre carta y simulación. |
| `campal.js` | Combate determinista, despliegue, órdenes, IA, objetivos, moral, bajas, restauración y parte. |
| `atlas.js`, `frentes.js`, `atlas.html` | Atlas 3D, capas, recorridos, banderas y contenedores de la interfaz. |
| `campana.js`, `exterior.js`, `cuartel.js`, `revista.js` | Puente con los controles de la ciudad, paneles de puerto, diplomacia y revista 3D. |
| `estratega.js`, `valle.js`, `campal.css` | Preparación y control de la gran batalla, cámara, instancias y animaciones. |
| `puente.js` | Adaptador de las misiones del Ática en su propio marco. Está separado del módulo campal. |
| `Siracusa.html`, `El-estrecho-de-Siracusa.json` | Acceso al escenario y partida de demostración en la estación 6. |

La parte urbana procede de `../Polis/motor.js`, `interfaz.js`, `mundo.js` y la cabecera de `../AQVILA-Polis.html`. La compilación adapta esas entradas en memoria, añade los módulos locales y empaqueta los recursos de `../bot-travian/assets`. Los módulos de interfaz se concatenan como scripts clásicos. Vigila los nombres globales y el orden de carga. Para incorporar un módulo de reglas, inclúyelo en `reglas()` para que participe también en las pruebas. No suprimas una comprobación de coincidencia única si cambia la base. Actualiza el adaptador local y verifica el resultado.

## Datos y contratos importantes

- El estado es JSON. `Polis.nueva(37)` da la partida inicial reproducible. `Polis.cargar(texto)` valida y migra. El estado de campaña está en `s.liga` con versión 3, y contiene `ejercito`, `mundo`, `gobierno`, `politica`, `socios`, `amenaza`, `expedicion` y `parte`. `Mundo` mantiene su propia versión 1. Los identificadores de ciudad son estables. El id de la capital es `cali`.
- Guardado de campaña · `aqvila.hegemonia.v1`. Guardado del escenario · `aqvila.hegemonia.estrecho.v1`. El estrecho usa `?escenario=siracusa`. El invierno usa `?escenario=invierno` y `aqvila.hegemonia.invierno.v1`. Las partidas del jugador viven en el navegador y no se incluyen en el paquete. Para continuar una partida personal desde otro perfil o ubicación se puede exportar e importar el JSON desde Menú.
- `Polis.resumen` y `Polis.prever` deben ser consultas puras. `Polis.hacer(s,{tipo:'pasar'})` aplica el balance, los cierres de las ciudades, el mundo, el ejército y el Senado y el avance del calendario. La carta interpola posiciones ya decididas. Nunca debe avanzar el mundo con el reloj de animación.
- `Liga.plan` calcula costes y el apoyo de las tres bancadas. `Liga.enviar` cobra, registra la votación y abre la misión o sella el tratado. Hay una misión y una decisión exterior disponibles por estación, sujetas al presupuesto y a la Asamblea.
- `Mundo.orden` y `Ejercito.orden` separan consulta y ejecución. El bloqueo, los cortes de ruta y la protección de una alianza tienen duraciones diferentes. Mantén sincronizados el balance, las órdenes, el diario, el panel del puerto y la crónica.
- Para un gran combate, `expedicion.grande` vale `'plaza'` o el id de la potencia interceptada. `Campal.paso` avanza medio segundo. La partida conserva el turno y las órdenes. `Campal.restaurar` reconstruye el estado y `Campal.resultado` devuelve un parte. Cambiar las reglas o el orden de las operaciones puede alterar una partida interrumpida. Si cambias la simulación, prevé cómo reanudar las expediciones de la versión anterior.
- `Liga.resolver` aplica una sola vez los cambios de ciudad y llama a `Ejercito.volver` y `Mundo.respuesta`. El parte asocia una situación a cada id embarcado. Una intercepción victoriosa cancela la marcha del adversario y mantiene la alianza existente. No concede otra alianza ni aplica el desgaste fijo de una misión clásica.

## Comprobar la entrega

La ruta de los comandos siguientes es la carpeta `Hegemonia`. Se utilizó Node.js 26.15.0 en Windows. Las pruebas lógicas y el compilador utilizan módulos locales y bibliotecas estándar de Node.

```powershell
node verificar.mjs
node compilar.mjs
```

El primer comando encadena las siete pruebas de reglas. El segundo reemplaza el HTML de Hegemonía situado un nivel más arriba. Para una comparación limpia hazlo en una copia de la rama. No ejecutes el compilador de Polis ni un proceso de publicación para construir esta campaña.

| Prueba | Lo que comprueba |
| --- | --- |
| `pruebas.mjs` | Economía, fin de mandato, diplomacia y las cuatro misiones clásicas. Importa los módulos de prueba incluidos de la edición táctica. |
| `pruebas-ejercito.mjs` | Identidades, oficios, experiencia, bajas, salud, mandos, familias, leyes y migraciones. |
| `pruebas-mundo.mjs` | Decisiones, acuerdos, reanudación, 24 mundos durante 60 estaciones y cuatro respuestas a la invasión. La opción `--escenario` vuelve a escribir la partida de ejemplo. |
| `pruebas-campal.mjs` | Cinco terrenos, marcha terrestre, desembarco, bloqueo, refuerzos, retirada, guardado y una matriz controlada de 20 puertos por 4 estaciones. |
| `pruebas-mercado.mjs`, `pruebas-ciudad.mjs` | Fletes, precios, guardados, 11 obras, 13 ordenanzas y las dos respuestas a cada debate. |
| `pruebas-gobierno.mjs` | Consejos, crisis, memoria, censura, guardados y tres campañas de 16 estaciones. La vía militar usa partes de victoria simulados. |

Las pruebas de interfaz son independientes. Usan Playwright con Edge en un perfil temporal. La instalación local utilizada tiene Playwright 1.65.2. La copia portátil no contiene navegadores ni `node_modules`. Si faltan en otro equipo, se puede seguir jugando en un navegador con WebGL 2 y ejecutando las pruebas lógicas. Para automatizar allí, instala Playwright en la raíz de la copia y utiliza Edge.

```powershell
node probar-ciudad.mjs
node probar-mercado.mjs
node probar-gobierno.mjs
node probar-campal.mjs
node probar-estrecho.mjs
node probar-ui.mjs
```

La entrega de las cinco fases se comprobó con `verificar.mjs`, `probar-gobierno.mjs` y `probar-campal.mjs`. Las pruebas de gobierno revisan el socorro, la coalición, el cierre, el cambio de escenario y el diseño móvil. Los guiones de interfaz pueden reemplazar las capturas del mismo nombre. Hay recorridos adicionales en `probar-exterior.mjs`, `probar-regreso.mjs` y `probar-cuartel.mjs`.

Como referencia, el escenario parte del verano del año 2 con 39 efectivos de Alejandría en ruta desde Cirene. La playa enfrenta a 576 figuras de Calípolis y 468 enemigas. En una prueba con despliegue en cuña se rechazó el ataque, Alejandría perdió 15 efectivos, la Guardia sufrió dos caídos y seis heridos y la ruta mantuvo cuatro de grano. Las decisiones y el instante de las órdenes pueden cambiar ese resultado.

## Continuidad de las partidas

Al cargar una partida previa, `Aliadas.validar` y `Senado.validar` inicializan los campos nuevos. Cuando la partida no conserva el origen de las alianzas, las ciudades empiezan como pactadas y con cero entregas. Conserva el censo y las órdenes en curso. El ensayo de gobierno carga la partida anterior del estrecho y restaura también una gran batalla interrumpida.

Comprueba que `Aliadas.prever` coincide con las entregas y deducciones reales, que cada compromiso se liquida una vez y que el escrutinio previsto para el invierno coincide con el cierre. La ruta de prosperidad permite ganar sin alianzas.
