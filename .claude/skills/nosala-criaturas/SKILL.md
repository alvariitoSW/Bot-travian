---
name: nosala-criaturas
description: "Monstruos, animales y el caballo Janto en Nosala: diseño, escultura, huesos, pelo y conducta. Úsala al crear, animar o revisar una criatura."
---

# Criaturas y caballo
**Qué lleva:** todo lo vivo que no es una persona.

## Decidido
- Familias aprobadas: el mismo enemigo en varios tipos, distintos por su estética. Aprobados también pelo, piel, fauna, cocodrilo y jabalí de Calidón.
- Cada enemigo busca con un sentido (olor, oído, vista, voz, temblor). Tres avisos iguales para todos: callan los grillos, su ruido, su gesto. A todos se les puede vencer sin pelear (propuesta).
- El fuego tiene una regla única: radio y valor según la criatura.
- El caballo: montar, bajarse y tratarlo; se gana con el trato.

## Cómo se hace
Dibujo y medidas cerrados → UNA escultura → huesos → movimientos copiados de un animal real → pelo → juego. **No se vuelve a esculpir**: los créditos de escultura tienen que durar todo el mes y solo los gasta este departamento.

## Medidas
De cerca, una criatura suma unos 150.000 triángulos; en manada, la versión ligera de unos 1.100. Falta medir en el portátil.

## Fallos típicos
Pies que resbalan al parar. Alas o patas que se pliegan demasiado deprisa. Dos ataques con el mismo aviso.

**Código:** `nosala/bicho.js`, `pelaje.js`, `vivo.js`, `monta.js`, `ave.js`. Leer `nosala/ANIMALES.md`.

## Oficios de apoyo
Skills que se abren si hacen falta: `creature-artist`, `rigging`, `hair-groom`.

Puesta al día: 31/12/2026. Si choca con lo último que ha dicho el usuario, manda el usuario.
