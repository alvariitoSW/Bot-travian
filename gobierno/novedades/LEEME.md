# Novedades pendientes

Cada trabajo deja aquí un archivo `<rama>.txt` con lo que trae, en llano: una frase por línea, de 1 a 6.
No se toca el número de caché de `sw.js` ni `js/novedades.js` en las ramas.
Al llegar a main, `node gobierno/publicar.mjs` (lo corre sola la GitHub Action «Pruebas y publicar»)
sube el número en uno, junta estas frases en `js/novedades.js` y borra los `.txt`.
