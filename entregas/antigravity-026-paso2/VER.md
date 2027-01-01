# Paso 2 · Combate en primera persona contra el muerto de guardia (jefe en dos fases)

**Rama:** `antigravity/guardia-muerto-3` (sobre el Paso 1, `028`, `029` y `037`).  
**Archivos tocados:** `nosala/filo.js`, `nosala/lid-muerto.js`, `nosala/cap-guardia.js`, `nosala/cap-lid.js`, `nosala/lid-rival.js` y `nosala/lid-brazos.js`.

## Qué cambia para el jugador
El muerto de guardia deja de caer con cuatro toques sin responder y pasa a ser un **duelo real a espadazos en primera persona**, con un solo rival pero en **dos fases**, peso en cada choque, cansancio y salud sin barras en pantalla y un **remate desde los ojos**:

1. **Mini-jefe en dos fases (`vida: 8`, `jefe: true`):**
   - **Fase 1 (8 a 5 heridas):** combate medido de espada y escudo; mezcla tajos, golpes altos, estocadas y cargas ocasionales; bloquea el aporreo frontal y contesta si te descuidas.
   - **Cambio a Fase 2 (al bajar de la mitad de vida):** encaja el golpe, recula medio paso, levanta la espada hacia la luna con un bramido sordo y se agacha más agresivo.
   - **Fase 2 (4 a 0 heridas):** desbloquea **dobles golpes encadenados** (tajo + revés) y **cargas con escudo** frecuentes, manteniendo siempre avisos claros de cuerpo (`>= 0,68 s`).
2. **Intercambio real de acero y escudo:**
   - Parar a tiempo soltando el escudo (`justo`) lanza chispas, abre su guardia y te devuelve un respiro de aire y brazo.
   - Los combos de 3 golpes rematan con más peso, mayor pausa de impacto (`hit-stop`), sacudida de cámara y sangre.
   - Aporrear sin parar se paga: pierde el 100 % de las peleas simuladas (`0/100`), mientras que parar, abrir guardia y contraatacar gana el 100 % (`100/100`).
3. **Remate en primera persona desde los ojos (sin cortes de cámara):**
   - Cuando está quebrado (`vida <= 2` y con la guardia abierta tras un escudazo/parada justa o de rodillas), tocar el ataque de cerca encadena el **remate directo desde tus ojos**: tu escudo barre el suyo hacia fuera y tu xifos entra recto al pecho con pausa de impacto, sangre y caída al barro.
4. **Salud y cansancio 100 % en el cuerpo (cero barras ni números):**
   - Al agotarte (`aire < 0,32`): bajan y tiemblan sutilmente espada y escudo, se ahoga el aliento y se apaga un punto el borde de la vista.
   - Al límite de vida (`vida <= 1`): entra el latido del corazón, el pulso rojo en los bordes y el peso en los párpados.

## Vídeo completo de la pelea en primera persona
- **Ver / descargar vídeo (`2,6 MB`, playa de noche, desde los ojos):** [combate-jefe-paso2.mp4](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/guardia-muerto-3/entregas/antigravity-026-paso2/combate-jefe-paso2.mp4)

## Capturas de los momentos clave (en tiempo real desde los ojos)

### 1. Choque de hierro contra el escudo de bronce
![Choque con chispas en el borde del escudo](./01-choque-escudo.jpg)

### 2. Tajo y combo tras abrirle la guardia
![Tajo entrando en el pecho con guardia abierta](./02-tajo-combo.jpg)

### 3. Cambio a Fase 2 (bramido y espada en alto)
![Bramido de entrada en Fase 2](./03-fase2-bramido.jpg)

### 4. Defensa y chispas frente al asalto de Fase 2
![Chispas parando el asalto de Fase 2](./04-fase2-ataque.jpg)

### 5. Remate en primera persona (escudo barrido y estocada al pecho)
![Remate en primera persona clavando el xifos en el pecho](./05-remate-ojos.jpg)

### 6. Caída en el barro bajo la luna
![El muerto de guardia caído en el barro junto a su escudo](./06-caida-barro.jpg)

## Comprobaciones pasadas (sin modificar ninguna prueba)
- **Simulación de 100 duelos contra el jefe (`nosala/filo.js` + `REGLAS`):** `100/100` victorias jugando con paradas/combos, `0/100` victorias aporreando, `100/100` cambios a Fase 2, `100/100` remates en primera persona, `200` dobles golpes, `288` cargas, aviso mínimo `0,885 s` (`>= 0,68 s`).
- `test/nosala-guardia.test.mjs`: **todo bien** (`36..59 s` en las 10 semillas; salto máximo de cámara desde los ojos `0,09 m < 0,13 m`; con cámara de fuera `0,26 m < 0,30 m`; tirones `dt=0,12/0,25`: `63/54 s`; `0` errores).
- `test/nosala-filo.test.mjs`: **50 bien, 0 mal**.
- `test/nosala-lid.test.mjs`, `nosala-coyunturas.test.mjs`, `nosala-atraviesa.test.mjs`, `nosala-manos.test.mjs`, `nosala-fuerza.test.mjs`: **todas en verde**.
- `audita-guardia.cjs --strict`: **0 cruces > 5 mm**, **0 rozaduras de falda/escudo**, muñeca en tope (`<= 18,0°` lado), `58.952` triángulos.
