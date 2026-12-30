# Tráiler «Más mundo» (30/12)
Guion elegido por el usuario: lo cuenta Aristóteles. Orden: vasija (el alumno) → tormenta → playa → días → noche y pelea → gigante → islas (vasija) → hoguera y rey → mar vacío → título.
- `rodaje/`: `cine.cjs` rueda dentro del juego (carpeta `nosala/`) con cámara propia; cada toma es un guion pequeño (`tar1.js`, `gig.js`…). `hog.cjs` rueda la hoguera de Orión. Voces: `lista.py` (textos y direcciones de actor), `vox.py`, `mira.py` (palabras y emoción).
- `vasijas/`: dibujo animado (`mundo.js`), foto y vídeo con `vm.cjs`.
- `montaje/`: `edl6.py` (tomas y tiempos), `hazson6.py` (música y efectos), `monta6.py` (une todo).
- `titulo/`: título y créditos.
El hambriento y el rey todavía no salen en el juego: son escenas preparadas con su motor. Voces sintéticas (VoxCPM2 con ajuste castellano de Z3NN001, Apache 2.0).

Regla del usuario (30/12, 16:24): los vídeos no siguen un guion cerrado; se improvisa sobre un guion base. Las improvisaciones están en `rodaje/impro.py` y las tomas elegidas en `montaje/voces6.py`.
Trampa: al rodar el alba a saltos, la partida lanza los créditos y se queda en negro; `alba2.js` los apaga.
