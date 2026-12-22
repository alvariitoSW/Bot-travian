# Hegemonía · Grandes batallas

[Campaña](../AQVILA-Hegemonia.html) · [El estrecho de Siracusa](Siracusa.html) · [Ejército](EJERCITO.md) · [Mediterráneo](MEDITERRANEO.md)

## Defiende Siracusa

Abre el escenario y elige **Gran batalla · Defender la playa**. Si ya hay una partida de Siracusa en curso, el menú permite reiniciar ese escenario. El guardado de la campaña principal es independiente.

1. Revisa el terreno y la compañía. Necesitas una acción, plata, grano y 16 votos. El despliegue consume la misión de esta estación. Puedes negociar en la Asamblea antes de salir.
2. Pulsa **Desplegar ejércitos**. Verás a Calípolis en azul y al enemigo en rojo. Las tres enseñas marcan las posiciones que se disputan. Los números sobre cada formación indican combatientes y la línea inferior muestra la moral.
3. Prueba **En cuña**. El centro adelantado puede ocupar la segunda enseña mientras la izquierda se cubre en los olivos. Selecciona los jinetes y toca tierra firme junto a la tercera enseña para rodear la línea. Reserva la carga hasta que el enemigo esté cerca.
4. Pulsa **Comenzar**. Consigue 45 segundos netos de ventaja controlando más enseñas o fuerza la huida de todo el frente contrario. Una enseña disputada favorece al grupo con más combatientes, moral y capacidad de resistencia. Al cabo de 150 segundos decide la ventaja acumulada y, en empate, los efectivos en pie. El empate total favorece al rival.
5. Pulsa **Recibir el parte**. Si ganas, Alejandría cancela su expedición. Si pierdes, los supervivientes continúan su marcha. Revisa el balance del grano, el diario exterior y el cuartel.

![El desembarco de Alejandría](campo-playa.jpg)

## Órdenes

| Control | Efecto |
| --- | --- |
| 1 a 6 o ficha azul | Selecciona una formación. El 6 corresponde a los refuerzos cuando los hay. |
| 0 o Todos | Da la misma orden al ejército. |
| Suelo o enseña | Marcha al punto y resiste al llegar. Una línea discontinua muestra el destino. |
| Ficha roja | Persigue a esa formación. |
| Avanzar | Busca la enseña más cercana y combate a quien se interponga. |
| Resistir | Mantén posición, reduce el daño y aumenta el peso al disputar una enseña. |
| Cargar | Seis segundos de impulso. Necesitas terreno favorable y fatiga de 75 o menos. La recuperación tarda 26 segundos desde el inicio de la carga. Los peltastas combaten a distancia. |
| Replegar | Vuelve a retaguardia para recobrar fuerzas. Si cae demasiado la moral, la tropa huye y deja de aceptar órdenes. |
| Espacio, 1×, 2×, 4× | Pausa para dar órdenes o cambia la velocidad. |
| Arrastrar, rueda, botón derecho | Desplaza, acerca o gira la cámara. También puedes usar los controles en pantalla. El ojo sigue a la unidad elegida. |
| Guardar y salir | Conserva la misión en el mapa. **Reanudar batalla** devuelve el control. **Ordenar la retirada** concede la derrota y conserva las bajas ya sufridas. |

## Cómo se elige el terreno

La posición terrestre se calcula sobre la misma ruta curva y con el mismo avance estacionario de la bandera del atlas. Las expediciones navales se reciben en la costa de destino. Las operaciones de plaza toman las coordenadas del puerto. La altitud regional y la distancia a los ríos provienen de los datos del mapa incluidos en AQVILA. El campo a escala táctica se genera a partir de esos datos. Los caminos, olivares, construcciones y obstáculos son interpretaciones jugables del lugar.

| Campo | Qué cambia |
| --- | --- |
| Llanura de Tarento | Hay espacio para que los jinetes rodeen las alas. |
| Desfiladero de Atenas | El frente se estrecha. Las crestas ralentizan el movimiento y limitan el paso. |
| Vados de Roma | Cruzar el río corta la carga. La lluvia de otoño dificulta el cruce fuera de los vados. |
| Colinas de Cirene | Subir cuesta tiempo. Un atacante situado más arriba causa más daño. |
| Playa de Siracusa | El mar cierra un flanco. La arena reduce la movilidad, sobre todo a caballo. |

El calor acelera el cansancio. Lluvia y niebla reducen el alcance de las jabalinas. El olivar da cobertura. Los combates entre potencias al cerrar la estación reciben una bonificación defensiva según la región y el acceso al puerto, reflejada en el diario.

## Qué vuelve a la campaña

Una plaza de campaña equivale a doce figuras tácticas. La infantería de línea se reparte las identidades de la lista de embarque. Sus pérdidas se convierten en bajas por ala y se aplican una sola vez. Caballería, peltastas y apoyos se representan por separado. Un refuerzo puede proceder de una guarnición, una ciudad vecina conectada, los veteranos o un relevo pagado. La guarnición que acude recibe fatiga y un cambio de moral. El adversario aporta su ejército si está presente, defensores locales y, si llega en la próxima estación, una avanzadilla.

El parte separa figuras tácticas, bajas de campaña y defensa del puerto. El cuartel actualiza la experiencia, la enfermería, las familias y el memorial. La victoria en una plaza abre la alianza o levanta el bloqueo. Interceptar a un ejército solo cancela la marcha de ese atacante. Las demás amenazas siguen en el mapa.

## Verificación local

- `node Hegemonia/compilar.mjs` regenera el archivo portátil.
- `node Hegemonia/pruebas-campal.mjs` verifica terreno, costes, identidad, refuerzos, órdenes, repetición y consecuencias.
- `node Hegemonia/probar-campal.mjs` juega en Edge con Playwright, guarda, recarga, termina el desembarco y visita el paso de Atenas.
- `node Hegemonia/pruebas.mjs`, `node Hegemonia/pruebas-ejercito.mjs` y `node Hegemonia/pruebas-mundo.mjs` cubren las demás reglas de campaña.

El módulo vive en Hegemonía. El proyecto de Batallas, las misiones existentes y Heraclea conservan sus propios archivos.
