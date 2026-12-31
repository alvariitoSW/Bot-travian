# Ministerios, departamentos y skills, iguales para las tres IA
Pedido por el usuario el 31/12/2026.

- **La fuente** está en `heraclea-privado` (rama `main`): `AGENTS.md`, `organizacion.json` y `.agents/skills/`. Aquí hay una copia, hecha con `node iguala.mjs <esta carpeta>`; no se edita aquí.
- Las leen: Codex y Antigravity, en `.agents/skills/`; Claude, en `.claude/skills/`. Son los mismos archivos.
- `departamentos.mjs` las da a HERACLEA, que contesta sin leer carpetas: `texto('sistemas')` es la ficha que recibe cualquiera de las tres.
- Las skills `nosala-…` son nuestras. Las de oficio son de arjun988/blender-skills y de Scenario, licencia MIT; su texto va al lado.

## Dentro de HERACLEA
```js
videos({obras, privado, pregunta, organizacion: '…/organizacion'}) // carpeta con organizacion.json y .agents/skills
```
Con `organizacion`, la página de vídeos enseña los ministerios, las skills de cada departamento y deja preguntar a una, dos o las tres. En la primera vuelta no se leen; al seguir hablando, cada una recibe lo que dijeron las demás. Sin `organizacion`, la página sigue como estaba.
