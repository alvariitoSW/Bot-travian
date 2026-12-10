# ING · Cómo funcionan las batallas de Rome II, leído de sus datos (10/12/2026)
**Pregunta**: ¿qué hace que en Rome II un muro de hoplitas aguante, empuje, se canse y se rompa, y qué nos sirve para el nuestro?
**Decisión del usuario (10/12)**: «Yo te doy el acceso 100 % […] siempre y cuando hagamos una cosa que sea limpia […] quiero hacer un juego parecido a este,
simplemente míralo». Levanta, **solo para leer**, la prohibición de abrir archivos de un juego comercial (skill `ingenieria-reversa`). Lo limpio se mantiene:
nada de su arte, sonido, animación, código, textos ni cifras exactas entra en AQVILA; aquí van ideas y proporciones con nuestras palabras.

**Fuente**: su copia de *Total War: Rome II Emperor Edition* (disco externo `F:\rome\`). Lectura sin tocar nada del juego: índice de los `.pack` (PFH4) y
las **611 tablas de reglas** (`db`) decodificadas con el plano abierto de la comunidad de mods (`schema_rom2.ron` del proyecto RPFM), más
**116.568 textos en español** (`local_sp.pack`). Sin leer: 16 tablas de geometría de modelos (son arte). Todo lo leído está **en su disco, fuera del repositorio**:
`C:\Referencias\rome2\` (`db\*.tsv`, `textos\textos_es.tsv`, `informe.txt`). Cualquier sesión en su ordenador puede consultarlo ahí.
Tablas usadas aquí: `_kv_morale`, `_kv_fatigue`, `_kv_rules`, `land_units`, `melee_weapons`, `battle_entities`, `unit_shield_types`, `unit_fatigue_effects`,
`unit_special_abilities`, `special_ability_phase_stat_effects`, `special_ability_phases`. Ficha corta de la primera lectura: `REF-batallas-referencias.md` («PC-REF»).

## Observación (qué hace el juego)
1. **El hoplita es un muro, no un espadachín.** Entre las infanterías, el hoplita tiene la defensa cuerpo a cuerpo **más alta** (bastante por encima de su ataque),
   buena carga y moral alta. Su lanza hace **menos daño que una espada** pero atraviesa algo más la armadura y tiene bonus contra caballería. El escudo de bronce
   protege poco por delante, pero **para mucho golpe** (tabla de escudos). Fuente: `land_units`, `melee_weapons`, `unit_shield_types`.
2. **El hombre hoplita es el más pesado del campo.** Su cuerpo tiene más masa que el de cualquier otra infantería, anda igual de despacio y corre y carga algo más
   lento. Pesar más es ganar el empuje. Fuente: `battle_entities` (`rome_infantry_hoplite`).
3. **«Muro hoplita» es un estado que se pone y se quita.** Su texto en español dice que la unidad va en formación cerrada y gana masa, defensa y fuerza de escudo a
   cambio de aceleración y velocidad. En datos: resistencia al empuje multiplicada varias veces, defensa y escudo un cuarto más y un poco más contra infantería.
   Al ponerlo, **el capitán lo grita** (tiene sus voces). Fuente: `unit_special_abilities` (`form_hoplite_phalanx`), `special_ability_phase_stat_effects`, textos.
4. **No todos luchan a la vez.** Cuando chocan dos bloques formados, solo una parte de los hombres está en un duelo emparejado a la vez; si la formación va suelta,
   más. Cada golpe tiene su intervalo, y el golpe puede hacer **retroceder, empujar o derribar** según su fuerza contra la del que lo encaja. El derribado tarda unos
   segundos en levantarse, y más si lleva más armadura. Fuente: `_kv_rules`.
5. **La moral es una suma de motivos con nombre** (ganar o perder el cuerpo a cuerpo, bajas por tramos, flanco o espalda, general caído, amigos que huyen,
   cansancio, colina, sorpresa, ánimo). Ver huir a los tuyos pesa más que ver huir al enemigo, y la espalda resta mucho más que el flanco. Fuente: `_kv_morale`.
6. **El cansancio es una cuenta por actividad**: correr, cargar, luchar e ir en formación cerrada suman; estar quieto resta. Por tramos va quitando ataque y velocidad,
   hasta la mitad del ataque cuando está agotado. Fuente: `_kv_fatigue`, `unit_fatigue_effects`.

## Por qué funciona
El jugador **entiende sin leer**: el muro aguanta porque pesa y se cubre, y paga con lentitud y cansancio. Cada cosa que pasa en la línea (un flanco abierto, los de
al lado que huyen, el cansancio) tiene un **motivo que se ve**, y por eso la derrota se siente merecida («fue culpa mía», nuestra E11).

## Traducción a AQVILA (batalla viva)
- **«¡Hombro con hombro!» como estado del muro** (`js/batalla/motor.js`, `js/batalla/viva.js`): cerrar filas da peso y defensa y quita paso. Hoy «¡Aguantad!» ya
  apunta a eso. Debe **notarse en el cuerpo**: el muro cierra, se agacha tras el escudo y avanza más corto (Animación).
- **Peso que decide el empuje**: en cada oleada gana el lado con más «masa en pie» (hombres vivos, filas llenas, estado cerrado, cansancio). Es la base de CA8 y CA19.
- **Moral por motivos visibles** (`viva.js`): lista corta (cae el de al lado, flanco pillado, los tuyos huyen cerca, cansado, tu capitán grita). Cada motivo con su
  sonido o gesto, para que la crisis (E8) tenga causa.
- **Golpe con tres respuestas** (recula, se tambalea, cae y se levanta): encaja con CA12 y CA35; tiempo de levantarse mayor cuanto más pesado.
- **Cansancio por actividad**: empujar cansa, aguantar descansa. Es el precio de «¡Empujad!» (CA19), con jadeo.
Móvil a 390 px, sin red y con dos sistemas separados: nada de esto toca economía ni campaña.

## Coste y riesgo
2–3 sesiones de Motor y Batallas (≈ 4–6 M). Riesgo: que el empuje por peso deje el combate siempre igual (CA11) o que la moral por motivos rompa el ritmo que
ya pasa sus pruebas (`viva-ritmo`). Se vería en `test/viva-batalla.test.mjs` y en el examen.

## Versión mínima
**Moral por motivos con su sonido** en `viva.js`: tres motivos (cae el de al lado, flanco pillado, los tuyos huyen cerca) que restan y suenan. Ya se nota al jugar:
la crisis llega por algo que has visto.

## Propuesta para el vigía (no entra en el tablero sin el usuario)
**P-ING1 · El muro pesa y la moral tiene motivos** (de Rome II, solo ideas): «¡Hombro con hombro!» como estado con peso y lentitud, empuje decidido por la masa en pie,
moral por motivos visibles y cansancio por actividad. Primero la versión mínima.
**Aprobada por el usuario (10/12, «Sí, o sea, me vale»)**: el vigía la pasa al tablero; la próxima sesión de batallas empieza por la versión mínima. Sirve a OBJETIVOS → Corazón y a los pilares P3 y P4 de BATALLA-VIVA.
