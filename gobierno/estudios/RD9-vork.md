# RD9 · ¿Nos sirve vork con Blender? (03/12)

**Veredicto: no nos sirve. No se instala.**

## Qué es
vork (Voyager / Nullframe, Inc., versión 0.7.0, commit del 02/12/2026) es un **motor de render por GPU para agentes**:
un agente escribe una escena en JSON, vork saca una **imagen o un vídeo**, el agente la mira y corrige.
Trae un puente con Blender (`integrations/blender/export.py`) que pasa una escena de Blender a vork para renderizarla.

## Por qué no nos sirve
1. **Hace fotos y vídeos, no modelos.** Nuestro juego pinta en el móvil con three.js; necesitamos modelos `.glb`
   ligeros (soldados, edificios, árboles de Politeia) y `tools/` los convierte. vork no crea, ni aligera, ni convierte
   modelos: solo renderiza escenas ya hechas. No toca nada de nuestro camino de arte.
2. **Licencia no libre.** «vork Preview License»: código visible, gratis *durante la vista previa*, «no es open source»;
   prohíbe repartir versiones cambiadas. Nuestro arte va con CC BY-SA y el juego se publica entero: no entra en el
   repositorio ni en el juego. (Lo que uno renderiza sí sería suyo, y el puente con Blender es GPL-3.0.)
3. **Pide GPU con trazado de rayos** (Vulkan con *ray queries*, NVIDIA/AMD o Mac M). Este entorno no tiene GPU
   (solo render por software); no arrancaría o iría muy lento.
4. **El puente pide Blender 5.2.1**; el taller tiene el módulo bpy 5.3.0.

## Seguridad (leído, no ejecutado)
- Se instala con un script que baja un binario de GitHub Releases, comprueba su suma y ejecuta `vork setup` (prueba la GPU).
  No pide `sudo` ni credenciales.
- Única llamada a la red vista en el programa: aviso de versión nueva (consulta a registry.npmjs.org).
- No se ve nada raro, pero da igual: al no servir, no se instala.

## Dónde podría valer algún día
Para **imágenes promocionales** (portada, tienda de apps) renderizadas en un ordenador con GPU. Hoy lo hace Blender
igual, sin licencia rara. No se recomienda.
