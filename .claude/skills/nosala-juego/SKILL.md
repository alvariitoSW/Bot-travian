---
name: nosala-juego
description: "El programa de Nosala: mandos, cámara, capítulos, cargas y fluidez en ordenador modesto y móvil. Úsala al tocar o revisar código o rendimiento."
---

# Juego, mandos y fluidez
**Qué lleva:** que se maneje bien y vaya suave.

## Cómo está hecho
HTML, CSS y JavaScript sin compilar, con three.js r188. Carpeta `nosala/` de Bot-travian; el mapa de archivos, en `nosala/LEEME.md`. Un solo motor para toda la partida: el sitio que viene se prepara a raciones de 4 ms mientras se juega.

## Límites
- El portátil manda: Intel HD 620. 350.000 triángulos y 60 llamadas a la vista.
- Nunca una pantalla negra muda ni una barra de carga.
- Cada ayuda se explica una vez y se quita cuando deja de ser verdad.
- Mandos y cuándo salta cada gesto son de aquí; el motor del cuerpo (`mov.js`), de Movimientos.

## Al revisar código
Da archivo y línea, qué pasa, cómo se reproduce y qué arreglo cabe. Separa lo que has ejecutado de lo que has leído. No se quita ni se afloja una prueba para que salga verde: `test/nosala*.test.mjs`.

## Flojo hoy
De noche se pasa de triángulos y de llamadas. Avisos de fabricar que tardan en callarse. Casi todo está sin medir en los aparatos del usuario.

## Oficios de apoyo
Skills que se abren si hacen falta: `asset-optimization`.

Puesta al día: 31/12/2026. Si choca con lo último que ha dicho el usuario, manda el usuario.
