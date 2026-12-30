# Tráiler de Nosala

Fuentes del tráiler de concepto. No toca el juego: `escena/parchea.mjs` copia sus módulos a una carpeta aparte y los adapta.

1. `escena/`: isla, luces (`horas.js`), hierba, flores y árbol taray (`natura.js`), óptica de cine (`plato.js`) y las 29 tomas (`tomas.js`). `rueda.cjs "toma…" 1600 680 4` las rueda. `loma.cjs` rueda dos tomas en la loma del juego (`nosala/rincon.html`).
2. `vasija/`: el cuento del cíclope en figuras rojas (`ciclope.js`).
3. `voces/`: narración sintética con Qwen3-TTS (Apache 2.0). `oye.py` comprueba con Whisper que se entiende.
4. `montaje/`: `edl.py` es el orden y la duración de cada toma; `son.py` hace la música y la mezcla; `monta.py salida.mp4` lo une todo.
5. `titulos/`: el título que se lleva el viento y los créditos.

Las rutas apuntan a `/home/user/t`, la carpeta de trabajo donde se hizo. Vídeos, voces y tipografías: carpeta del proyecto, `nosala/trailer/`.

## babilonia/ — segundo vídeo, «No fue así»
Epímenes guarda la puerta del rey en Babilonia; cada golpe mueve el agua de una vasija y entra un recuerdo.
Usa el mismo escenario que el tráiler. `babel.js` es el palacio, `tomas2.js` los planos, `palamedes.js` la vasija,
`atras.py` el recuerdo que vuelve atrás, `son2.py` la música y la mezcla, `edl.py` el orden de montaje.
Historia: los nombres de los pajes son de Arriano (Anábasis 4.13); que Anticles no supiera nada es invención nuestra.
Los remos de Palamedes vienen del «Palamedes» perdido de Eurípides; que lo escrito fuera el nombre es licencia nuestra.

## voces-espana/ — las voces que valen (30/12)
Regla de Ale para todo Nosala: español de España con acento griego; latino, prohibido. Las de `voces/` ya no se usan.
Truco: el modelo griego de Chatterbox Multilingual V3 (MIT) lee español escrito en letras griegas (θ para la z, χ para la j).
`gr.py` lo traduce, `fabrica.py lista.json` saca varias tomas y se queda con la mejor según un reconocedor de fonemas (`ipa.py`).
`montaje/son3.py` y `babilonia/son23.py` mezclan con ellas (`voces3.json`); la música y los efectos no cambian.

## voces-actuadas/ — las que se prueban ahora (30/12, mediodía)
Ale suspendió las de `voces-espana/` (sonaban a latino). Estas parten de España: VoxCPM2 con el ajuste castellano de Z3NN001 (Apache 2.0).
Protagonista: voz de davefx (CC0). Los demás se crean describiendo a la persona en inglés entre paréntesis.
Cada frase lleva su dirección («susurro aterrado», «voz rota») y una referencia que ya actúa: la emoción se contagia de la referencia.
Listas y direcciones en `tomas_trailer.json`; cuatro tomas por frase; quitar el chasquido suelto del final. Mezcla: `montaje/son4.py`.

### Drama (30/12, tarde)
Las frases sueltas y cortas salen planas: se graba la escena entera (`escenas.json`) y se corta (`montaje/hazson5.py`).
`emo.py` mide activación y valencia (modelo de audeering, solo para medir, CC BY-NC-SA: no va en el juego); `mira.py` lo da trozo a trozo.
Se elige la toma por emoción. La misma semilla repite la toma exacta: se repite en 48 kHz con `ALTA=1`.
La mezcla iguala el volumen por escena, no por frase: el susurro sigue siendo susurro.
