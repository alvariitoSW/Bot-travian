# IR1 · Qué hace distinta a cada tropa en Rome II, en cifras, y cuánto nos parecemos (ingeniería reversa, 1/12/2026)

Pedido del usuario (1/12): estudiar **partidas jugadas** de Rome II (no tráilers) y lo que haga falta de internet para saber
cómo hace las batallas con todas las tropas y sus diferencias «en armas, en movimiento, en todo», y aplicarlo a nuestra escala.
Con su método: versión **más profunda, no más grande**. Solo reglas, cifras aproximadas y sensaciones; nada de código ni arte.
Completa a R21, R22 (cómo lucha cada tropa, «de memoria») y BG1 (cómo se ve). Sirve a OBJETIVOS → Corazón.

## 1. Pregunta
¿Con qué pocas cifras diferencia Rome II a sus tropas, cómo se combinan, y predice nuestro simulador lo mismo que sus pruebas?

## 2. De dónde sale (y qué no se pudo)
- **Tablas por unidad** (totalwar.honga.net y enciclopedia oficial) y **notas oficiales** de parches (wiki.totalwar.com, blog de
  Creative Assembly sobre la actualización «Mars»): leídas **a través del buscador**; la red de esta sesión no abre esas páginas.
- **Guías y pruebas de jugadores** en steamcommunity.com (abiertas enteras): guía de multijugador de «Bobby», pruebas de falange.
- **Partida real medida**: «Quick Look» de Giant Bomb (archive.org/details/gb-2300-7974-ID5GPK3, 42 min, una persona jugando):
  batallas de Génova y del Nilo, fotograma a fotograma, leyendo los rótulos de hombres. Vídeo y fotogramas, borrados.
- **No se pudo**: velocidades (andar, correr, cargar), masas y tiempo de giro en cifras; vídeos de «tropa A contra B» (no hay en
  Internet Archive; YouTube no deja bajar). Se arregla si el usuario sube clips o se abre la red a honga.net.

## 3. Lo observado
**El modelo.** Cada unidad son unas 15 cifras: ataque, defensa, daño (normal + perforante), carga, armadura, escudo, vida, moral,
tres velocidades, masa, y si tira: alcance, munición y cadencia. Reglas (foros, coinciden): *golpe % = 40 + ataque − defensa*,
entre 15 y 75; la carga se suma al ataque y se apaga en 15–30 s; **el escudo solo cuenta por delante y por la izquierda**
(también contra proyectiles: scutum 50 %, de piquero 25 %); el daño perforante casi ignora la coraza; cansancio en cuatro
escalones (ataque al 80/70/60/50 %, velocidad al 95/90/85/80 %); bosque, velocidad al 70 %. Moral de 25 a 75, huye a 0: ataque
por la espalda −30, general muerto −30, cada impacto de proyectil −5.

**Proporciones (hastati = 1), Rome II frente a `js/tropas.js`.**
| Cifra | Rome II | AQVILA | ¿Casa? |
|---|---|---|---|
| Hombres: infantería / tiradores / caballería / elefantes | 160 / 120 / 80 / 12–24 | 120 / — / 60 / 12 | Sí |
| Ataque: hastati → príncipes → triarios | 35 → 47 → 60 | 9 → 11 → 10 | A medias: el triario pega poco |
| Defensa: hastati / hoplita / triario / pica **sin formar** | 48 / 57 / 80 / 25 | 9 / 12 / 15 / 17 | La pica suelta debería ser la peor |
| Carga: hastati / équites / tesalios / elefante | 12 / 29 / 67 / 44 | 4 / 14 / 16 / 28 | La caballería de choque, corta; el elefante, largo |
| Vida: hombre / jinete / elefante | 55 / 85 / 910 | 10 / 14 / 90 | Sí (elefante ×16 allí, ×9 aquí) |
| Moral: vélites / hastati / príncipes / triarios | 25 / 45 / 55 / 70 | 45 / 60 / 70 / 85 | Sí, mismo orden |
| Alcance: jabalina / honda / arco | 80 / 150 / 150 | 30 / 60 / 80 | Sí |
| **Munición: jabalina / honda / arco** | **7 / 25 / 15** | **40 / 40–20 / 24** | **No**: la jabalina son pocas y fuertes |
| Daño de jabalina frente a espada | 32 frente a 35 | 5 frente a 9 | No: la jabalina pega casi como la espada |

**Ritmo medido (Génova, 6 cohortes).** Avance 80 s, tiradores 30 s a la vez, salva de pila (gasta un tercio) y choque; melé 80 s;
huida y persecución 60 s: **unos 4 minutos**. En la melé frontal una cohorte pierde un 1 % por segundo al principio y luego casi
nada. La caballería noble huye con un 71 % de bajas; una guardia de élite aún «vacila» con un 70 %. Los bloques pierden la
forma en 10 s. El jugador manda desde arriba el 80 % del tiempo, da 2–4 órdenes por minuto y baja la cámara 2–4 s en el choque.

## 4. La prueba que no depende de nosotros
18 duelos en nuestro simulador (240 contra 240, o 120 jinetes, 10 semillas) frente a pruebas publicadas por jugadores:
| Duelo | Rome II (prueba publicada) | AQVILA | |
|---|---|---|---|
| Falange de frente contra legionarios | Gana la falange y conserva el 90 % | Gana 10/10 | ✔ |
| Hoplitas contra hastati | Ganan los hastati | 10/10 | ✔ |
| Caballería de frente contra picas, hoplitas o triarios | Pierde la caballería | Pierde (5/10 con hoplitas) | ✔ |
| Jabalinas contra elefantes | Una descarga los desboca | Pierden los elefantes | ✔ |
| Caballería de élite de frente contra infantería formada | Pierde 10 jinetes y mata 2 por carga | **Gana 10/10** | ✘ |
| Caballería contra honderos | Los barre (R22) | **Pierde 74 de 120 sin matar a nadie, en 35 s** | ✘ |
| Vélites contra hastati | Sin prueba; con 7 jabalinas no pueden ganar | **Ganan 10/10** | ✘ |
| Cuándo se huye | Con el 50–75 % de bajas | Con el 30–40 % | ✘ |
Aviso: nuestro simulador está afinado para ejércitos mixtos; un duelo de una sola tropa lo saca de su terreno.

## 5. Por qué funciona
Pocas cifras con un papel claro: cada tropa gana a una y pierde con otra, y el jugador lo aprende mirando, sin leer tablas.

## 6. Traducción a AQVILA (propuesta P189)
Ya tenemos el mismo modelo (12 datos por tropa, CG9). No hay que rehacer nada: hay que **ponerle una vara externa y corregir tres cifras**.
1. **Juez de duelos** (`test/duelos-referencia.mjs`): los duelos de §4 con el resultado de Rome II como respuesta correcta.
2. **Munición por arma** (`js/tropas.js`, `js/tiro.js`): jabalina 7 y fuerte; honda 25; arco 15. Arregla vélites contra hastati.
3. **Caballería** (`js/simulador.js`, `js/carga.js`): la carga se apaga en 20 s; de frente contra formados, pierde; alcanza a los honderos.
4. **Aguante por tropa** (decidido por el usuario el 1/12; lectura: hombres que quedan): la élite huye cuando queda el 15–20 %, la tropa
   media el 20–30 % y los mercenarios (aún no existen) el 35–40 %. Hoy huyen quedando el 60–70 %. Melés más largas.
5. **Después**: escudo que no cubre la derecha ni la espalda; cansancio en cuatro escalones; velocidades y masa cuando haya cifras.

## 7. Coste, riesgo y versión mínima
- 1 y 2: una sesión (0,8 M). 3: una sesión (1,0 M). 4: media, pero **cambia los precios de CG9** (hay que volver a pasar el bot).
- Riesgo: tocar munición y carga mueve el equilibrio de Escaramuzas y de la campaña; el usuario lo vería en batallas que antes ganaba.
- **Mínima**: el juez de duelos y la munición de la jabalina.

## 8. Fuentes
honga.net (fichas de unidad de Rome II) · totalwar.com/news/total-war-rome-ii-the-pantheon-updates-mars-first-beta ·
twcenter.net/threads/info-damage-and-hitrate-formula.820037 · wiki.totalwar.com (parches 2, 3, 4, 7, 9 y 15) ·
steamcommunity.com/sharedfiles/filedetails/?id=362053542 (falange y hoplitas) · …?id=347301037 (guía de Bobby: moral, escudos,
cansancio, elefantes) · steamcommunity.com/app/214950/discussions/0/616187204177400826 · …/626329821000386300 ·
…/2217311444336218633 · archive.org/details/gb-2300-7974-ID5GPK3.
