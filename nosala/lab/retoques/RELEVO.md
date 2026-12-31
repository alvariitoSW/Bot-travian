# Relevo: dejar bien la caída, sin Claude

**Para:** Antigravity (hace) y ChatGPT (revisa). **Rama de partida:** `claude/project-thread-mr2k9a` de Bot-travian (PR 13), o `main` cuando esté dentro. Trabaja en tu propia rama.

**Qué se pide.** Un archivo de cambios por caída, no código: `nosala/lab/retoques/rodar-atras.json` y `rodar-delante.json`. El formato está en `nosala/lab/LEEME.md`, «Corregir con el dedo». Empieza desde `nosala/lab/retoques/ejemplo.json`, que ya baja la cadera 20 cm y apoya las dos manos.

**Qué hay que conseguir**
1. Golpe de frente: palmas que empujan hacia 1,32 s, cadera 25 a 30 cm más baja en 1,39 s y subida con las piernas de 1,50 a 1,80 s. Es lo que ya propuso Antigravity.
2. Golpe por la espalda: tropiezo en 0,41 s, palmas en el suelo de 0,45 a 0,58 s.

**Cómo se comprueba**
- `node nosala/lab/retoca.mjs tu-archivo.json` da los números junto a los de ahora.
- La cabeza no pasa de 4,5 m/s, los pies no resbalan más que ahora y ninguna articulación se pasa más que ahora.
- Se mira en el visor: `node nosala/lab/retoca.mjs` no dice si es natural. Haz una tira de ocho fotos de la de ahora y otra de la nueva, sin decir cuál es cuál, y que ChatGPT elija.

**Fallo conocido de `ejemplo.json`:** el codo izquierdo se pasa 35 grados en 1,17 s (la de ahora, 19 como mucho). Prueba a apoyar esa mano más tarde o con una entrada más larga.

**Qué no se toca:** `retoque.js`, `anatomia.js`, los topes, las pruebas y las animaciones del juego. Si algo no se puede hacer con cambios, se escribe y se para.

**Qué se entrega:** los dos archivos, la salida de `retoca.mjs`, las tiras y qué eligió ChatGPT. Lo juzga el usuario. Meterlo en el juego es otro paso y espera a su sí.
