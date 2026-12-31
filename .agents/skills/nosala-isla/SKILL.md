---
name: nosala-isla
description: "La isla de Nosala: relieve, caminos, ruinas, ciudades, monumentos, vegetación y barcos. Úsala al diseñar, llenar o construir un sitio."
---

# Isla, ruinas y barcos
**Qué lleva:** los sitios y lo que se siente al ir de uno a otro.

## Decidido
- Isla de 1.012 × 704 m. Corriendo, algo nuevo cada 25 segundos, sin iconos; el viento guía desde el jugador.
- Lo primero de cada isla es lo más alto: tres o cuatro alturas encadenadas y una revelación.
- Campamento solo sobre ruinas. Tres vacíos a propósito; el resto no puede sentirse vacío: bosques, animales, pasos, cuevas.
- **Tres ciudades viejas:** dos griegas y una de aire indio, ruinas del siglo IV a. C., irregulares, sin cuadrícula. Alrededor, con sentido: campos olvidados. En cada una, un monumento de 40 a 50 m que se escala.
- **Caminar es una mecánica:** carga que pesa, tres rutas que se ven antes de elegir, la senda pisada se queda.

## Cómo se hace
Planta en gris y paseo a pie; luego piezas repetibles; luego textura y luz. Un trozo acabado antes que la isla entera. Las plantas las elige el usuario.

## Límites
Menos de 350.000 triángulos a la vista. Árboles y casas, con versión de lejos. Los sitios se cambian a raciones de 4 ms: sin pantallas de carga.

## Fallos típicos
Cuadrícula. Casas iguales. Talla o musgo en todas partes. Bonito desde arriba y vacío a pie.

**Código:** `nosala/isla.js`, `terreno.js`, `loma.js`, `cala.js`, `barco.js`; se hornea con `nosala/horno/sitios/`.

## Oficios de apoyo
Skills que se abren si hacen falta: `environment-artist`, `vegetation-artist`, `set-dressing`, `historical-worlds`.

Puesta al día: 31/12/2026. Si choca con lo último que ha dicho el usuario, manda el usuario.
