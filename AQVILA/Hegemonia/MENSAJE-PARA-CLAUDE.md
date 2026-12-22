# Consultar Hegemonía desde Claude

Sigue el desarrollo de AQVILA en [alvariitoSW/Bot-travian, rama codex/hegemonia](https://github.com/alvariitoSW/Bot-travian/tree/codex/hegemonia/AQVILA). Seguimos trabajando también en Codex. Antes de revisar los cambios, comprueba el último commit de esta rama. Si ya tienes el repositorio en otra rama puedes consultar la entrega sin cambiar tu árbol de trabajo.

```sh
git fetch origin codex/hegemonia
git log -3 --oneline FETCH_HEAD -- AQVILA
git show FETCH_HEAD:AQVILA/Hegemonia/CLAUDE.md
git show FETCH_HEAD:AQVILA/Hegemonia/RELEVO.md
```

Las cinco fases son jugables. Revisa la decisión de Siracusa en el primer invierno para ver cómo se conectan la ciudad, el comercio y los votos. Para probar una copia de esta rama ejecuta `node AQVILA/Hegemonia/verificar.mjs` desde la raíz. Conserva los guardados y respeta el desarrollo paralelo de Batallas. Si te encargo cambios, hazlos en una rama propia a partir de la entrega que acabas de revisar. Cuéntame en castellano qué has comprobado y qué queda pendiente.
