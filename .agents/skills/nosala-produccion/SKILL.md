---
name: nosala-produccion
description: "Reparto, estado, coste y entregas de Nosala entre Claude, ChatGPT y Antigravity. Úsala al entregar algo, relevar a otra IA o actualizar en qué está cada trabajo."
---

# Producción de Nosala
**Qué lleva:** que nadie pise a nadie y que todo lo hecho se pueda ver y continuar.

## Cómo trabaja un departamento
Empieza por Movimientos (31/12/2026). Los demás lo copian cuando el usuario diga que funciona.
1. **Un contrato antes de empezar.** Qué se verá, hasta seis cosas que tiene que cumplir, cómo se prueba, qué gasta y qué no se toca. Sin contrato no se construye.
2. **Freno.** Dos intentos que no pasan y se para. Se cuenta qué se probó y por qué falló, y se busca otra manera u otra IA. No hay tercer intento igual.
3. **Examina otro, a ciegas.** Quien construye no se puntúa. Se comparan lo de antes y lo de ahora sin saber cuál es cuál. Pasa con un 7.
4. **Atasco.** Dos fallos seguidos, más de tres horas sin novedades, una entrega sin comprobar o dos tareas sobre lo mismo. Se dice en qué está parado y qué hace falta para que siga.
5. **Lo siguiente.** Todo informe acaba con una sola cosa que hacer ahora. Si le toca al usuario, que pueda hacerla con un toque.
6. **Una firma por departamento, no por tarea.** Es una propuesta: mientras el usuario no la firme, se sigue como hasta ahora. Siempre esperan a su sí el dinero, lo público, lo que no se deshace, la historia y cambiar un aspecto aprobado.

El trabajo de cada departamento se apunta en `heraclea/oficina/departamentos.json` (Bot-travian). El director de El taller cuenta solo lo que hay ahí y en `encargos.json`: si no está al día, miente.

## Entregar una obra
Una carpeta con fecha y nombre (`2026-12-31-caer-y-levantarse`), y dentro:
- `ficha.json`: titulo, fecha, departamento, archivo, que_es, pregunta, estado.
- El vídeo (25 MB como mucho) o las fotos (`f1.jpg`…) y `portada.jpg`.
- `HOJA.md`, menos de 3 KB: de dónde sale, qué se descartó, notas, qué sigue flojo, qué se cambia fácil.
En el repositorio público no va el nombre del usuario, ni la música, ni nada del desenlace de la historia.

## Entregar una propuesta
Un archivo nuevo, `propuestas/AAAA-MM-DD-tema-ia.md`, en una rama propia de `heraclea-privado`. Di qué has abierto, qué has comprobado y qué supones.

## Relevar
Quien se para deja: qué estaba haciendo, rama y commit, qué falta, trampas y cómo se comprueba. Modelo: `heraclea/comun/RELEVO.md` en Bot-travian.

## Antes de decir «hecho»
Está en su rama, se ha abierto y se ha mirado. Lo que haga ChatGPT o Antigravity, Claude lo comprueba antes de juntarlo.

Puesta al día: 31/12/2026. Si choca con lo último que ha dicho el usuario, manda el usuario.
