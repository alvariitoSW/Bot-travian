# AQVILA · Hegemonía

Campaña de estrategia en castellano con seis fases jugables. Construye Calípolis, consigue una mayoría en la Asamblea y decide qué ciudades, generales y rutas sostendrán tu gobierno. Las decisiones en el mapa afectan a los suministros, las bajas y las elecciones.

**[Descargar el juego portátil](https://raw.githubusercontent.com/alvariitoSW/Bot-travian/codex/hegemonia/AQVILA/AQVILA-Hegemonia.html)** · [Cómo jugar](Hegemonia/LEEME.md) · [Guía de gobierno](Hegemonia/GOBIERNO.md) · [Últimos cambios](https://github.com/alvariitoSW/Bot-travian/commits/codex/hegemonia/AQVILA)

Guarda el HTML y ábrelo localmente en un navegador con WebGL 2. El archivo incluye los recursos y funciona sin conexión. Desde el menú puedes probar **El precio de la paz**, **El invierno de Siracusa** y **El estrecho de Siracusa** sin alterar la partida principal.

## Fase 6 · El precio de la paz

Abre [la guía](Hegemonia/MERCADO.md) y [la revisión de ciudad y política](Hegemonia/REVISION-CALIPOLIS.md). Prueba el faro en una ciudad nueva o el seguro de los armadores en el último verano del escenario.

![El faro terminado en la costa de Calípolis](Hegemonia/ciudad-faro-3.jpg)

| Control | Qué abre |
| --- | --- |
| **B** | Barrios, grandes obras, debates, ordenanzas y archivo romano |
| **C** | Lonja, rutas comerciales, seguros y almacén |
| **G** | Ciudades, dirigentes y elecciones |
| **M** | Mapamundo, expediciones y grandes batallas |
| **J** | Ejército persistente, compañías y familias |
| **X** | Política exterior, convoyes y acuerdos |

## Seguir el desarrollo con Claude

La rama de Hegemonía es **`codex/hegemonia`**. Todos los cambios de esta campaña están dentro de `AQVILA/`. Lee [las instrucciones para Claude](Hegemonia/CLAUDE.md), la [guía técnica](Hegemonia/RELEVO.md) y el [plan de las seis fases](Hegemonia/RUMBO.md). El ZIP del relevo anterior corresponde a la fase 3.

Si estás trabajando en otra rama del mismo repositorio, consulta la entrega con estos comandos desde la raíz. Tu carpeta de trabajo se conserva.

```sh
git fetch origin codex/hegemonia
git log -3 --oneline FETCH_HEAD -- AQVILA
git show FETCH_HEAD:AQVILA/Hegemonia/RELEVO.md
```

Para probar la rama en una carpeta independiente con Node.js 22 o posterior puedes usar una copia parcial del repositorio.

```sh
git clone --branch codex/hegemonia --single-branch --depth 1 --filter=blob:none --sparse https://github.com/alvariitoSW/Bot-travian.git aqvila-hegemonia
cd aqvila-hegemonia
git sparse-checkout set AQVILA
node AQVILA/Hegemonia/verificar.mjs
node AQVILA/Hegemonia/compilar.mjs
```

El compilador genera `AQVILA/AQVILA-Hegemonia.html`. La carpeta [Hegemonia](Hegemonia) contiene las fuentes editables, las guías y las pruebas. Las copias de Polis, Batallas y los recursos de `AQVILA/bot-travian` son entradas estables para reproducir la entrega. El trabajo paralelo de las batallas continúa en sus ramas.

Los recursos conservan sus créditos y condiciones de uso en [unidades](bot-travian/assets/units/LICENSE.txt), [mapa](bot-travian/assets/mapa/LICENSE.txt), [soldados](bot-travian/assets/soldados/LICENSE.txt) y [sonido](bot-travian/assets/sonido/LICENSE.txt).
