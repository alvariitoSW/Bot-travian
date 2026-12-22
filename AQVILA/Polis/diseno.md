# Polis · Guía de gobierno

El mandato dura cuatro años. Cada estación tienes tres acciones. Puedes responder al asunto de la plaza y dar tu palabra a una bancada aunque ya hayas gastado las tres. Si dejas una pregunta abierta, al cierre se aplica la última de sus opciones.

Al terminar el cuarto invierno necesitas **68 habitantes**, **65 de concordia**, **3 leyes en vigor** y **40 de apoyo en cada bando**. Estas cifras se comprueban después del reparto de pan y de la rendición anual de cuentas. Con menos de ocho habitantes o con la concordia a cero, la asamblea te destituye antes. Siempre puedes continuar en modo libre.

## El primer año

1. Decide a quién dará el pan Mélita. Su respuesta volverá a la plaza la primavera siguiente.
2. Busca un terreno fértil junto al granero. Si prometes otro trigal a la Llanura antes de levantarlo, tendrás sus votos para aprobar las acequias y podrás cumplir en la misma estación.
3. Prueba otra salida en una partida nueva. Construye un mercado entre las casas y los talleres de la rada. Un pacto con la Costa puede abrir las rutas de cabotaje y traer trigo incluso en invierno.
4. Prepara viviendas antes de que se llenen las actuales. Una casa junto a una fuente aloja a dos personas más y ayuda a atraer familias. Los vecinos comparten lado. Las diagonales no cuentan.
5. Revisa las existencias en otoño. El grano que supera la capacidad de los graneros se pierde al cierre. Mientras haya excedentes puedes venderlos y financiar la próxima obra.

## Escaños y compromisos

Cada grupo conserva cinco escaños. Los quince restantes se reparten según los niveles de las obras que representa cada grupo, con los escaños sobrantes para los mayores restos. El ágora pertenece a todos. Una mejora puede trasladar un escaño a otra bancada antes de votar.

La asamblea requiere 16 votos de 30. El sentido del voto depende del apoyo de cada bancada y de su postura ante la propuesta. Se muestra el recuento exacto antes de gastar una acción. Se puede aprobar una ley por estación. En cada uno de los cuatro ámbitos, aprobar una ley sustituye la anterior. La nueva regla económica se aplica ya en el próximo cierre. El apoyo ganado o perdido en votaciones pasadas permanece.

Puedes firmar un pacto por estación. La bancada aporta hasta cuatro votos adicionales mientras espere la obra. El nivel total de la obra prometida debe superar el que había al firmar. Una obra que ya existía no basta. Se comprueba cada cierre, con plazo hasta el final de la estación siguiente o el del mandato, lo que llegue antes.

| Resultado | Apoyo de la bancada | Concordia |
|---|---:|---:|
| Construir o mejorar una obra de la bancada | +3 | Depende de la obra |
| Cumplir una promesa | +8 | +3 |
| Romperla | −18 | −8 |
| Demoler una obra | −5 por nivel | Depende de los vecinos |
| Cerrar el invierno | −3 para todos | −1 por el frío |

Con menos de 30 de apoyo, cada bando en protesta resta dos de concordia por estación. El acuerdo que permite ganar una votación puede poner en riesgo el mandato si luego faltan recursos para cumplir.

## La cuenta de cada estación

- **Primavera.** Los trigales vuelven a su producción normal. Cada familia consume grano a razón de una unidad por cada tres habitantes, redondeando hacia arriba.
- **Verano.** Cada nivel de fuente abastece a 20 habitantes. Por cada diez personas sin agua o fracción se pierde una unidad de concordia.
- **Otoño.** Los trigales y olivares producen dos unidades de grano adicionales por nivel.
- **Invierno.** Cada nivel de trigal da cuatro unidades menos que en primavera. Los puertos ingresan tres de plata menos por nivel. La ciudad consume una unidad de grano adicional por cada seis habitantes o fracción.

La ciudad almacena 12 unidades de grano más 20 por nivel de granero. Si falta pan, se marchan habitantes y cae el apoyo. Si falta plata para pagar los servicios, también hay protestas. Hay un trato de mercado por estación y consume una acción.

El saldo previsto incorpora el límite de almacenamiento, las promesas que se resolverán y la respuesta automática de un asunto sin decidir. La comparación de obras mide la producción antes del límite de almacenamiento. Un campo nuevo puede mejorar la cosecha sin aumentar las reservas si el granero ya está lleno.

## Procedencia y pruebas

Esta polis, su reparto de escaños, los personajes y los sucesos forman un escenario ficticio. Retoma la ciudad por parcelas y los barrios de AQVILA, los tres bandos de Politeia y el dilema del precio del pan. La campaña, sus guardados y las batallas funcionan por separado.

El archivo `motor.js` expone `globalThis.Polis`. La interfaz consulta `resumen`, `parcela`, `asamblea`, `evento`, `comercio` y `prever`. Solo `hacer` cambia una partida existente. `cargar` admite texto JSON o un objeto de partida, comprueba los datos y devuelve una copia. Las decisiones y el mapa se reproducen con la misma semilla.

Desde la carpeta del proyecto, `node Polis/pruebas.mjs` ejecuta las dos campañas de ejemplo, comprueba cargas y errores, compara pronósticos con resultados y ensaya partidas con decisiones automáticas.
