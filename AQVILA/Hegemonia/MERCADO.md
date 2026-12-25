# Fase 6 · El precio de la paz

Abre [Hegemonía](../AQVILA-Hegemonia.html) y pulsa **B** para entrar en Calípolis o **C** para comerciar. Prueba [El precio de la paz](Precio.html) para jugar las tres últimas estaciones con un guardado independiente. La campaña principal, El estrecho, El invierno y El precio de la paz se guardan por separado.

## Dos partidas para empezar

1. **El primer faro.** En una ciudad nueva abre Calípolis → Grandes obras → Faro de la Rada. Elige un solar de costa. Inspecciona la parcela, vuelve a la propuesta y vota. Observa los tres tramos en el escenario 3D. A partir del siguiente cierre ganas 2 de plata, proteges un tramo de comercio y ahorras 1 en los portes que aún tengan margen.
2. **El último verano.** En el escenario de la paz hay 72 vecinos, 29 de plata, 27 de grano y 74 de concordia. La reserva está en casa y hay cuatro tramos sin cubrir. Compara el seguro en Comercio → Consejo con la reincorporación en Ejército. Revisa la diferencia en el balance y la previsión de escaños en Gobierno. La victoria por prosperidad exige también 55 de plata, 12 de grano, 70 de concordia, tres leyes y una mayoría de 16 votos al final del invierno.

![Barrio, elección de solar y próximos pagos](ciudad-obras.jpg)

## Ciudad y política

- Cada hogar recibe una parte del censo según sus plazas. El reparto por restos conserva a las personas incluso cuando sobran o faltan viviendas. En **Barrios** se ve la cobertura de agua, abasto y ocio. Cada recomendación busca primero la obra que llegue a más vecinos sin servicio. El número indica los vecinos actuales que alcanzaría, antes de redistribuirlos por cambios de capacidad.
- La distancia se mide por calles, sin diagonales. Una fuente llega un paso por nivel. Mercado, granero, teatro y templo llegan un paso más. Las fuentes conservan sus efectos de vecindad y la comprobación estival de agua. Hasta 6 puntos del porcentaje electoral de cada bancada dependen de la proporción de vecinos con los tres servicios. Con Juntas de barrio, cada ocho personas cubiertas aportan además 1 de concordia, hasta 4.
- El rango depende de los vecinos presentes. De villa se pasa a ciudad con 32, a capital con 48 y a metrópolis con 68. Puedes trasladar un edificio ordinario conservando su nivel. Se comprueba el terreno y se muestra el cambio de capacidad y saldo. El ágora permanece fija.
- Hay diez proyectos cívicos y una muralla costera. Solo se puede levantar uno a la vez. Requiere mayoría, una acción y un solar compatible. El pago de plata de cada tramo suma al precio base hasta 3 por el saldo neto positivo del último cierre y hasta 2 por reservas. La piedra es fija. El flete tiene prioridad. Si no queda suficiente plata o piedra, la obra espera. Se puede pausar, reanudar o abandonar. Abandonar libera el solar, cuesta una acción y disgusta a la bancada promotora. No devuelve lo pagado.
- Cada dos estaciones se abre un debate entre 17 asuntos sin repetir. La selección da prioridad a problemas actuales de la ciudad y la Liga. Las dos respuestas cambian el apoyo y la memoria de los dirigentes. Cada una tiene un coste inmediato y un efecto en dos cierres. Si el plazo vence sin decisión, se archiva. Las peticiones ordinarias conservan su propio calendario y respuesta por defecto.
- Las 13 ordenanzas se desbloquean por estación y duran cuatro cierres. Se votan una vez cada una. Comparten la jornada legislativa con la Asamblea y la votación municipal con las grandes obras. Las leyes permanentes siguen siendo las que cuentan para las condiciones de victoria.
- **Archivo romano** conserva los textos de desenlace, referencias y cautelas de 17 decisiones y 10 obras de la campaña romana de AQVILA. Son datos del proyecto, no una verificación independiente de las fuentes antiguas. Los debates de Calípolis son ficción.

![El faro terminado en la costa de Calípolis](ciudad-faro-3.jpg)

## Mercados y seguridad

**C → Lonja** compara las ofertas que pueden cumplirse. La mejor compra y la mejor venta pueden estar en lugares distintos. La compra de grano es de 12, la venta de 14 y los lotes de piedra son de 8. Puedes elegir contraparte en Rutas y abrir el trazado en el mapa. Si no hay oferta exterior válida queda el mercado interior de emergencia. La tesorería y el trigo del exterior pertenecen a cada potencia, la piedra es local. Se actualizan al confirmar una operación.

**Rutas** compara 20 puertos sobre 37 enlaces. La distancia, las existencias, el invierno, la escasez local, el desgaste, el comercio, las tropas y las restricciones modifican el precio. Los puertos contiguos heredan parte de la presión de una crisis. Un flete reserva tres envíos de medio lote al precio de cada cierre. Al fallar el origen, el armador busca un proveedor abierto. Si no puede entregar, no cobra ese tramo. La orden inicial cuesta 2 de plata y una acción.

**Consejo** permite votar seguro, pan subvencionado o aduana durante cuatro cierres. Se admite una medida comercial y un trato por estación. En **Almacén** puedes apartar 14 de grano y decidir a partir de la próxima estación si lo vendes o lo devuelves al reparto. Acaparar sube la inflación y reduce el apoyo de la Montaña. Se conservan doce cierres de precios.

Los soldados aptos que quedan en casa patrullan en grupos de ocho, hasta cuatro. Quienes están desplegados o acaban de luchar quedan fuera. Con dos niveles de puerto las patrullas también recuperan mercancía. Ayudan las aliadas que entregan suministros, los acuerdos de tránsito, los mercados adicionales, las escoltas, los pilotos, el faro y la muralla. El seguro civil cubre cuatro tramos por 2 de plata en cada cierre. Cada tramo descubierto resta 2 de plata, 1 de grano y 1 de apoyo de la Costa. La concordia baja a partir del segundo. Cada ocho puntos de inflación elevan el coste de vida. La Montaña es la bancada más sensible a ese encarecimiento.

En Almacén puedes elegir **Amparo**, **Equilibrio** o **Rivalidad**. La presión base crece con la población y el peligro de las rutas. Amparo reduce en uno la presión y ayuda a una ciudad en apuros. Rivalidad añade un punto. El ajuste no modifica las reglas de las batallas.

![Cuentas de la lonja](precio-lonja.jpg)

## Comprobaciones

Desde la carpeta que contiene el HTML ejecuta lo siguiente.

```sh
node Hegemonia/verificar.mjs
node Hegemonia/compilar.mjs
node Hegemonia/probar-ciudad.mjs
node Hegemonia/probar-mercado.mjs
node Hegemonia/pruebas-mercado.mjs --balance
```

Las pruebas de navegador requieren Playwright y Edge. La comparación ensaya un guion de construcción fijo en las semillas 1 a 64, intentando las mismas órdenes y dejando pasar las inviables. Compara licenciar, mantener la Guardia, contratar seguro en las estaciones 10 y 14 o llamar a la reserva en la 10. Mide ese guion, sin estimar la dificultad para todos los estilos de juego. Para regenerar deliberadamente el escenario usa `node Hegemonia/pruebas-mercado.mjs --escenario` antes de compilar.
