# La música de Nosala

La música es una mecánica: dice cosas que el jugador aún no ve. Suave y casi sin notarse (Ale, 30/12 14:55 y 14:59). **Nadie la ha oído: está medida. Manda el oído de Ale. Falta su nota.**

## Qué suena, cuándo y qué dice

| Estado | Suena | Le dice al jugador |
|---|---|---|
| A salvo | Una frase de lira (de día, una de cada tres es de siringa) y silencio | Puedes trabajar |
| Algo te mira (peligro > 0,28) | La lira se corta a media frase. Un golpe sordo suelto y una caña grave | Aún puedes irte |
| Peligro (> 0,58) | Parche en cinco (largo-corto-largo, el pie crético griego), dos cañas que rozan y voces de hombre | Te buscan |
| Encima (> 0,84) | El parche corre, las cañas muerden | Corre o escóndete |
| Susto (de tranquilo a encima de golpe) | Un segundo de nada y luego el golpe | Mira ya |
| Ya pasó | Una caña que baja; nueve segundos después, la lira puede volver | Suelta el aire |
| Dios contento | Voces en quintas limpias | Te escucha |
| Dios enfadado | Las mismas voces a cuartos de tono (género enarmónico, afinación de Arquitas) | Le debes algo |
| Cueva cerca | Aire en la piedra y una voz baja, por el lado donde está | Hay algo ahí |
| Dentro | Se apaga el mar; gotas; todo lleva eco de piedra | Estás solo |
| Recuerdo | El mundo se aleja y alguien canta con la boca cerrada la melodía de la lira | Esto es tuyo |

La melodía de la lira y la del recuerdo es la misma: es la del náufrago. Cada protagonista puede tener la suya o tocarla con su instrumento.

## Cómo se pasa de uno a otro
- Todo está sobre la misma nota (re), así que cualquier capa casa con cualquier otra. Nada se corta, menos la lira y el susto, que cortan a propósito.
- El peligro sube en un segundo y baja en unos cuatro. Hay holgura entre estados para que no vaya y venga.

## Cuándo hay silencio
- En calma, entre 7 y 16 segundos entre frases, y uno largo (el doble) cada cuatro.
- Tras el peligro. En el susto. Dentro de la cueva no hay lira.
- Lo que dura más de 25 segundos sin cambiar se va apagando a la mitad.

## Para meterlo en el juego (hilo del juego)
1. Copiar `musica.js` y la carpeta `s/` (sin mar, campo, gotas ni mundo.json, que son de la página). Son 3,4 MB: cargarlos después de la primera pantalla.
2. `const mu = await musica({ctx: so.ctx, salida: so.salida, lee})`. Diez veces por segundo: `mu.pon({peligro, dios, ira, cueva, dentro, lado, dia}); mu.tic()`.
3. `peligro` puede salir de `N.tension` de ciego.js. `lado`: seno del ángulo entre la mirada y la boca de la cueva.
4. Aplicar `mu.mundo.vol` y `mu.mundo.corte` a la capa `fondo` de sonido.js: así el mar calla solo. **Quitar el lazo `tension` viejo**, o habrá dos.
5. `mu.recuerdo()` en los recuerdos. Volúmenes en `MEZCLA`, arriba del archivo. La página suena 1,7 veces más alta que el motor y con pausas más cortas (`pausas: .6`).
6. Regla para no engañar: la música nunca avisa de un peligro que no existe.

## Medidas
Volumen (LUFS, a corto plazo, sin la subida de la página): calma, unos −31; inquieto, −31; peligro, −28; encima, −24; todo a la vez, −21. Entre 2.000 y 5.000 Hz, donde chirría, siempre 28 dB o más por debajo del total. Sin saturación ni chasquidos en nueve escenas grabadas con el motor (`prueba.cjs`, `mide2.py`).

## Licencias (van a los créditos)
- Instrumentos: VSCO 2 Community Edition y VCSL, Versilian Studios, CC0.
- Voces: VocalSet, J. Wilkins, P. Seetharaman, A. Wahl y B. Pardo, CC BY 4.0, modificadas (https://zenodo.org/records/1193957). **El crédito es obligatorio.**
- Mar, campo y gotas de la página: ra_gun, SamuelGremaud y corkob, Freesound, CC0, por FSD50K.
- Composición: propia.

## Lo que no es de época
La lira es un arpa pequeña; el aulós, clarinete y oboe unidos y oscurecidos; la siringa, una flauta dulce baja; y en los dioses hay vidrio frotado muy bajo. No encontramos grabaciones libres de los instrumentos reconstruidos.

Se rehace con `compone.py` (carpetas de VSCO, VCSL y VocalSet como argumentos).
