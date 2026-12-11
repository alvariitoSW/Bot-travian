# Parte · UNA-1 combate + unión con UNA-3 · relevo (10/12/2026)

**Rama**: `claude/una-1-combate` (sale de `ob-p1-muro-hoplitas`, daec175a). **Sirve a**: OBJETIVOS → Corazón («hay una sola batalla»), spec `specs/UNA-BATALLA.md`.
**Pedido del usuario (10/12)**: «unificarlo en un motor de juego nuestro propio […] y tenerlo ya de base»; «Ya y lanza los carriles necesarios»; antes, sobre el combate: «parece que se empujan, no que luchen».
Plan aprobado: 1 combate de verdad · 2 soldado fino del muro · 3 mandar como en la colina · 4 bajar al hombro sin cambiar de página · 5 quitar copias.

## Hecho
1. **Combate de verdad en la primera fila** (`js/gfx/lucha.js`, nuevo; enganches en `js/ui-mando.js`): cada luchador tiene un rival
   (el enemigo más cercano que también lucha, cada 0,4 s), se acercan a 1,5 m y se miran; fases arma → golpe (alto o bajo, con paso) →
   recupera; el rival para con el escudo, encaja (paso atrás, se inclina) o se tambalea si le empujan con el escudo (14 % de los ataques).
   Cuando el simulador mata a uno, su rival le acaba de dar (`LUCHA.muere`). Solo aspecto: las bajas siguen siendo del simulador.
   `?lucha=0` lo apaga. Gancho de prueba: `__mn.duelos()` (cuántos en cada fase y dónde está un par).
2. **Cámara**: `D_MIN` 40 → 14 m para ver el duelo desde cerca. **Polvo** (`js/gfx/campo-mando.js`): de cerca (10–34 m) se aclara.
3. **Carril B (UNA-3, nube)** unido aquí: merge 8bce7ec8. `test/una3-mando.test.mjs` 13 bien. `node --check` limpio. Captura en GPU real: duelos en todas las fases, 0 errores.

## Cómo verlo en el PC del usuario
Servidor de pruebas (no va en el repo): `servir.mjs` del scratchpad con `SIN_SW=1` en `127.0.0.1:8770`; `/combate` abre directo romanos contra griegos en vivo.

## Falta (siguiente sesión)
- **Lo que diga el usuario** de la primera tanda del combate (no ha contestado aún).
- **UNA-2 (paso 2)**: yelmo corintio (`muro/yelmo.js` crearYelmos), capa (`muro/capa.js` crearCapa) y manos (`muro/manos.js` agarres/cierraMalla)
  en `js/gfx/soldado.js` para hoplitas y falangitas. Ojo: el muro los monta sobre su propia tabla de huesos (`hazTabla`, movimientos_ob) y
  atributos (`aMez`, `aFila`, `aViejo`; 16 atributos es el tope). `soldado.js` usa `movimientos_escudo_*`/`movimientos_sarisa_*`: hay que
  medir la cabeza y la espalda en esos esqueletos. Ver `muro/soldados.js` 248–294.
- Mejoras del combate para otra tanda: chispas o golpe de cámara al dar, sonido de los sucesos nuevos de UNA-3, examen ajeno (CA30).
- Jueces completos sin pasar en esta rama.

## Gasto
No medido con `gasto.mjs` (sesión larga en el PC del usuario, con comparativa de rendimiento antes).
