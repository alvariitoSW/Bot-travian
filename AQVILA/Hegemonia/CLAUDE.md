# Hegemonía de AQVILA · Instrucciones para Claude

Esta es la campaña de Calípolis. El desarrollo continúa en paralelo con Codex. El usuario quiere seguir construyendo este mismo juego en castellano, con la ciudad, la política, los ejércitos persistentes, el mapa y las grandes batallas conectados. Mantén jugable lo que ya funciona. Explica las consecuencias con ejemplos de una partida y enseña el resultado cuando cambies la interfaz.

## Ubicación y límites

- La rama de referencia es `codex/hegemonia` en `alvariitoSW/Bot-travian`. Dentro de ella abre `AQVILA/Hegemonia`. Comprueba qué commit estás leyendo con `git log -1 --oneline -- AQVILA` desde la raíz. Si trabajas en otra rama, consulta `git fetch origin codex/hegemonia` y `git show FETCH_HEAD:AQVILA/Hegemonia/RELEVO.md` sin cambiar de rama.
- Las fuentes editables de la campaña están aquí. `../AQVILA-Hegemonia.html` es el juego portátil generado. Reconstrúyelo con `node compilar.mjs` desde esta carpeta. No edites ese HTML a mano.
- El usuario mantiene otro desarrollo de Batallas en paralelo. Conserva intactos `../bot-travian/`, `../Polis/`, `../AQVILA-Polis.html`, `../AQVILA-Batallas.html`, Heraclea, Tarento y los demás proyectos. El compilador lee entradas compartidas y adapta copias en memoria. Si necesitas cambiar una integración, hazlo en Hegemonía.
- Los archivos del resto del repositorio corresponden a otros desarrollos. Si vas a contribuir, parte del último commit de Hegemonía en una rama propia y comparte el diff o el commit para coordinar los cambios. Preserva el trabajo ajeno.
- El juego y las pruebas de reglas funcionan sin conexión. Mantén los créditos y las licencias incluidos. El antiguo ZIP de relevo correspondía a la fase 3.

## Primera lectura

1. Lee [RELEVO.md](RELEVO.md) para entender el flujo, las comprobaciones y los riesgos. [LEEME.md](LEEME.md) explica cómo jugar.
2. Revisa [RUMBO.md](RUMBO.md) y, según la tarea, [EJERCITO.md](EJERCITO.md), [MEDITERRANEO.md](MEDITERRANEO.md), [CAMPOS.md](CAMPOS.md) o [GOBIERNO.md](GOBIERNO.md).
3. Inspecciona `compilar.mjs` y los módulos implicados antes de editar. El HTML portátil contiene recursos binarios codificados y es demasiado grande para leerlo completo como texto.
4. Las seis fases de [RUMBO.md](RUMBO.md) ya son jugables. Para revisar la fase 6 abre [El precio de la paz](Precio.html) y prueba B y C. Consulta [la revisión de Calípolis](REVISION-CALIPOLIS.md) antes de proponer cambios de ciudad o política. Para probar los consejos abre [El invierno de Siracusa](Invierno.html) y pulsa **G**. Si te piden una revisión, resume lo que has verificado. Si te encargan una mejora, prueba y recompila.

## Reglas que hay que conservar

- Un presupuesto, un calendario y un solo censo. La previsión económica se consulta sin mutar el estado. Los efectos de una estación se aplican una sola vez. Las decisiones políticas se reflejan en votos, apoyos y recursos reales.
- Una expedición activa bloquea las órdenes de campaña. Toda resolución pasa por `Liga.resolver`. Los renderizadores leen la simulación. Evita descontar dos veces las bajas de la compañía, la guarnición o la facción rival.
- Conserva las partidas existentes, las expediciones pausadas y la separación entre campaña y escenario. Si añades campos, aplica migración y validación. Comprueba una carga anterior y una recarga a mitad del combate.
- Mantén la vista de escritorio y la móvil, el funcionamiento local y las misiones del Ática. Trabaja en la capa propia de Hegemonía cuando el cambio afecte a grandes batallas.

## Comprobación mínima desde esta carpeta

```powershell
node verificar.mjs
```

Para generar la entrega ejecuta `node compilar.mjs`. Después prueba el HTML que acabas de construir. Con Edge y Playwright, `node probar-campal.mjs` recorre Siracusa y Atenas. `node probar-gobierno.mjs` revisa el invierno, las votaciones, el guardado independiente y la interfaz móvil. Las pruebas gráficas escriben capturas en esta carpeta. Usa un perfil de prueba para proteger los guardados del jugador.

Deja constancia de las pruebas que realmente ejecutaste, los límites que quedan y cómo jugar lo nuevo. Actualiza la documentación de la campaña al cerrar una fase.
