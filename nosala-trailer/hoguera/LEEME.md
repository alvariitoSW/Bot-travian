# Historias de la hoguera: base para hacer otra
«La hoguera de Orión»: buscas una figura en el cielo real de la época, se dibuja sobre sus estrellas y un narrador cuenta el mito. Al usuario le encantó. Esta carpeta sirve para que **ChatGPT y Antigravity hagan la siguiente** y Claude solo ponga la voz y compruebe.

## Verla
```
npm i three@0.188.0 esbuild      # en una carpeta aparte
bash taller/monta.sh <esa carpeta> <salida>
node taller/prueba-hoguera.cjs <salida> <carpeta de fotos>   # la juega sola y saca fotos (Playwright)
```
## Qué es cada cosa
| Archivo | Qué hace |
|---|---|
| `taller/hoguera.js` | La escena. El guion es `CU`: frase, postura y segundos de silencio |
| `cielo-orion.js` | Orión, sus ocho posturas y el paso de una a otra. **Es el modelo para otra figura** |
| `cielo-figuras.js` | Las cinco figuras quietas: Orión, Perseo, Argo, el Arrodillado y el Serpentario |
| `cielo-datos.js`, `cielo-estrellas.js` | El cielo del 15 de noviembre de 325 a. C. No se tocan; `node --test prueba-cielo.mjs` en verde |
| `voz/01–13.mp3` | La primera es la llamada; las otras doce, las frases de `CU`, en orden |

## Quién hace qué, y en este orden
1. **ChatGPT, el guion** (`<figura>/GUION.md`). De 8 a 12 frases, de menos de 15 palabras, en español de España. Una sola idea. Cada una con postura, silencio e intención para quien la dice. Dos sitios marcados donde el narrador improvisa. Al lado, la fuente antigua con enlace y qué es licencia. *Está bien si* alguien lo lee en voz alta en menos de dos minutos y cuenta de qué va en una frase.
2. **Antigravity, la figura y el montaje** (`cielo-<figura>.js` y su escena). Una postura por momento del guion, sin mover las estrellas principales. Sin voz, el tiempo sale de lo larga que es la frase: se puede ver entera antes de grabar. *Está bien si* se entiende sin leer el texto, a 390 × 780 y a 1280 × 720, sin avisos en la consola.
3. **ChatGPT, examen:** mira las fotos sin leer el guion y cuenta qué pasa. Lo que no entienda se corrige.
4. **Claude, la voz:** varias tomas improvisadas sobre el guion, se elige la más viva y se comprueba todo. Nadie más pone voces.

## No se toca
- La hoguera de Orión: se copia, no se cambia.
- Voces: español de España, nunca latino. Nada de voces provisionales.
- Nada de finales ni giros del juego, música de Suno ni material de juegos comerciales: el repositorio es público.
- La historia la elige el usuario. Sin eso no se empieza.

## Falta
- El ruido del fuego no está aquí, porque no he comprobado su licencia. Si hay `fuego.mp3` en esta carpeta, suena.
- Música: Orión no lleva. La próxima la pide el usuario con música de fondo.

## Créditos
Estrellas: Yale Bright Star Catalogue, 5.ª ed. (Hoffleit y Warren), en la versión JSON de Bretton Wade (MIT). Cálculo: Astronomy Engine, Don Cross (MIT). three.js (MIT). Voz sintética: VoxCPM2 con ajuste castellano de Z3NN001 (Apache 2.0). El mito: Apolodoro 1.4.3.
