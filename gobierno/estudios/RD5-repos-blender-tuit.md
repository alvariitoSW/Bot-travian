# RD5 · Ocho repositorios de Blender e IA (01/12/2026)
Pedido del usuario: «Revisa los repositorios de este tuit» (8 repos para conectar Claude con Blender). Tres ya estaban estudiados
(RD4 y `repositorios.md`); los otros cinco se leyeron (README y LICENSE, clon sin ejecutar nada; nada entra en el proyecto).

| Repo | Qué es | Licencia | Veredicto |
|---|---|---|---|
| ahujasid/blender-mcp | Conecta Claude con Blender abierto | MIT | Ya estudiado (RD4, en pausa hasta después de la 1.0) |
| arjun988/blender-skills | 94 skills de Blender (texto) | MIT | **Ya instaladas** en `.claude/skills/` |
| EL4CTEO/blender-skills | Skills de optimización y exportación | MIT | Ya aprobada como RD3 (después de la 1.0) |
| Nyxera0x/blueprint (318 ★) | Casa en Blender desde un boceto, pieza a pieza, con bucle de render y corrección | MIT; texturas Poly Haven CC0 | **Solo ideas**: el método vale para una domus o una stoa, pero pide GPU NVIDIA (Cycles/OptiX) y su salida es para cine, no para glb de móvil |
| viettranx/3dviz-pro-max (1.587 ★) | Skill idea→escena Three.js/Blender; 223 recetas, kits JS (árboles, rocas, puente, torre, mercado, LOD, luz) | MIT (salvo mallas de anatomía CC BY-SA 2.1 JP, fuentes OFL) | **Después de la 1.0**: kits MIT reutilizables sin compilar; apuntan a three 0.180 (nosotros 0.170), sin probar |
| princeton-vl/infinigen (7.502 ★) | Mundos naturales e interiores procedurales en Blender | BSD-3; la salida es libre | **Después de la 1.0**: funciona en CPU, pero no exporta glb, pide 16 GB de RAM y no tiene flora mediterránea; solo relieve o rocas sueltas, reducidas después |
| achimala/dream-loop (2.620 ★) | IA imagina → construye → IA crítica corrige | MIT | **No**: necesita generador de imágenes y fal.ai (de pago); el bucle de crítica ya lo hace nuestro juez de aspecto |
| agmmnn/awesome-blender (7.808 ★) | Lista de ~474 recursos | CC0 la lista; cada enlace, la suya | **Solo ideas**: buscar con la skill `arte` (Sapling Tree Gen, Modular Tree, BlenderGIS para relieve real). Prohibido «Maps Models Importer» (Google Maps) |

Recordatorio: arte nuevo solo con licencia libre verificada y ficha en `js/registro.js`; Carril V (la 1.0) cerrado a lo nuevo.
