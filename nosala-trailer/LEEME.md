# Tráiler de Nosala

Fuentes del tráiler de concepto. No toca el juego: `escena/parchea.mjs` copia sus módulos a una carpeta aparte y los adapta.

1. `escena/`: isla, luces (`horas.js`), hierba, flores y árbol taray (`natura.js`), óptica de cine (`plato.js`) y las 29 tomas (`tomas.js`). `rueda.cjs "toma…" 1600 680 4` las rueda. `loma.cjs` rueda dos tomas en la loma del juego (`nosala/rincon.html`).
2. `vasija/`: el cuento del cíclope en figuras rojas (`ciclope.js`).
3. `voces/`: narración sintética con Qwen3-TTS (Apache 2.0). `oye.py` comprueba con Whisper que se entiende.
4. `montaje/`: `edl.py` es el orden y la duración de cada toma; `son.py` hace la música y la mezcla; `monta.py salida.mp4` lo une todo.
5. `titulos/`: el título que se lleva el viento y los créditos.

Las rutas apuntan a `/home/user/t`, la carpeta de trabajo donde se hizo. Vídeos, voces y tipografías: carpeta del proyecto, `nosala/trailer/`.
