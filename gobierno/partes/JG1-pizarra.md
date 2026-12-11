# Parte · JG1 · La pizarra del general (pasos 1, 2 y 4)

**Encargo**: /mnt/project-files/jugabilidad/encargo-pizarra.md (decisión de Ale, 11/12 21:19). Rama `claude/project-thread-q14xln` desde `claude/project-thread-jgfrhu`.
**Cambio de rumbo** (Ale, 11/12 21:44: «TODO EL JUEGO A ORDENADOR»): la pantalla se diseñó primero para PC; también cabe a 390 px.

## Hecho
- **Paso 1, el plan como dato** (`js/pizarra.js`, lógica pura, corre en Node). El plan vive dentro de la batalla pendiente
  (`s.pending[i].plan`): cuerpos de tropa por ala (izquierda, centro, derecha), una orden por ala (Avanzar, Aguantar, Flanquear,
  Cargar, Reserva) y una orden «si cae un flanco» (aguantar, cargar, retirada). Se guarda, se exporta y se migra en `G.load`
  (`G.migrarPlanes`: un plan roto se quita). En `game.js`: `G.planPendiente`, `G.guardarPlan`, `G.tienePlan`, `G.resolverConPlan`;
  `G.estadoGuerra(info, ch, bono0, plan)` y `G.jugarNueva(info, { plan })`.
  `Pizarra.aplicar(S, plan)` coloca a Roma en el simulador según el plan; `Pizarra.jugar(S, plan)` es el legado (vigila si cae un ala).
- **Paso 2, la pizarra** (`js/ui-pizarra.js`): plano visto desde arriba, fichas que se arrastran (ratón o dedo) o se tocan y luego el ala,
  órdenes por ala, «Guardar plan» y «Que la resuelva el legado». En la pregunta de la batalla: «Hacer el plan en la pizarra» y, con plan,
  «Que la resuelva el legado» y el resumen del plan. La batalla jugada en pantalla también empieza con el despliegue del plan.
- **Paso 4, pasar la partida** (`js/pasar.js`): código `AQV1-…` (partida comprimida). Botones en «Postal y copias» y en Opciones:
  «Pasar a otro aparato (código)» y «Seguir con un código». **Sin QR** (decisión delegada): la partida comprimida ocupa unas 5 800 letras
  al empezar y un QR cabe unas 2 900; se ofrece «Copiar código» y «Enviar…».

## Pruebas
- `node test/jg1-pizarra.test.mjs`: 9 bien + C4 (el código lleva la partida con el plan). C2: mismo plan y semilla, mismo resultado.
- `test/nb7.test.mjs` y `test/batalla-rapida.test.mjs` siguen bien.
- Recorrido a mano en Chromium a 390×844 y 1366×768: pregunta → pizarra → arrastrar → guardar → recargar → legado → código → otro aparato. Sin errores de consola.
- `juez-area batallas`: NO APTO con 9 fallos **que ya estaban antes de este cambio** (mismo resultado con el código de la rama base):
  el juez busca «Testudo a pie» en Escaramuzas, que ya no existe tras BT0 (Batallas rehecho), y en cascada fallan los demás pasos.
  Pase para quien lleve el juez de Batallas.

## Capturas
`gobierno/capturas-tarea/JG1-*.jpg`. Página para tocar: https://claude.ai/artifact/66yZsgivx3QudVySdidRjF (motor real, batalla de prueba contra Epiro).

## Falta (pases)
- **Paso 3** (hilo de batallas, en el PC): que la batalla 3D lea `G.planPendiente()` y coloque las tropas y las órdenes. Lo más corto:
  crear el estado con `G.estadoGuerra(info, ch, bono0, G.planPendiente())` o llamar `Pizarra.aplicar(S, plan)` sobre el estado que ya crea.
- Licencias de juego: cuerpos de ~360 hombres por ficha, «si cae un flanco» (menos del 40 % del ala en pie), la orden Reserva.
- Historia: triplex acies y caballería en las alas (Polibio 6.21-26; Livio 8.8).
