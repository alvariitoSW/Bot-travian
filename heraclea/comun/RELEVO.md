# Relevo entre Claude, ChatGPT y Antigravity
31/12/2026. Para que ningún trabajo se quede parado si una IA no puede seguir, y para que las tres vean lo que a una se le escapa.

## Cómo se trabaja siempre
1. **Uno construye, los otros miran.** Nadie edita a la vez lo mismo.
2. Quien construye deja la obra en `heraclea/obras/` con su vídeo, sus fotos con el segundo y una pregunta.
3. Los otros dos contestan primero sin leerse y después leyéndose: cinco cambios como mucho, en orden, y en qué no están de acuerdo. Cada fallo, con la foto y el segundo donde se ve. Lo que no se haya comprobado se dice.
4. Quien construye comprueba cada fallo, arregla los ciertos y enseña el antes y el después.
5. El usuario da la nota, mirándolo en movimiento. Es la que vale.

## Si quien construye no puede seguir
**Quien se va** deja antes una hoja `heraclea/comun/relevos/AAAA-MM-DD-trabajo.md` con seis líneas:
- qué se quería conseguir, con las palabras del usuario;
- rama y último commit subido;
- qué está hecho y cómo se comprobó;
- qué está a medias y cuál es el siguiente paso, uno solo;
- qué se probó y no funcionó;
- qué no se toca.

**Quien llega:**
- lee `CLAUDE.md` y `AGENTS.md`, la hoja de relevo y la obra;
- trabaja en su propia copia y en su propia rama, nacida de la que dice la hoja (`codex/…`, `antigravity/…`). No escribe en la rama del otro ni en `main`;
- hace solo el siguiente paso, pasa `node gobierno/jueces.mjs --rapido` y deja su propia hoja;
- si no puede escribir archivos, deja la propuesta en texto, con el trozo exacto que cambiaría.

**Al volver**, Claude mira esa rama, la prueba y la junta, o dice por qué no.

## Nunca
Finales ni giros de la historia, música de Suno, datos personales, claves ni nada de juegos comerciales. No se quita ni se afloja una prueba. Nada entra en el juego que el usuario ve sin su sí. No se gastan créditos de esculpir sin su sí al paso anterior.
