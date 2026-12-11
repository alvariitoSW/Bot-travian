# CT1 · «Casa Tropical»: una foto rehecha con fórmulas (estudio, 02/12/2026)

Pedido por el usuario. Exteriores (skill `ingenieria-reversa`). Fuente: gist de shridharathi
(`gist.github.com/shridharathi/2b7d035f0c1a571496a0fbee896f3a7d`), un solo archivo `gistfile1.txt`.
**Sin licencia** (ni archivo ni aviso en el código): de él tomamos **solo ideas**. Nada de su código ni de sus números
está en el repositorio; se clonó y se miró fuera (`/tmp`).

## 1. Qué es, en llano
Un programa de 1.875 líneas para la tarjeta gráfica (GLSL, formato Shadertoy) que pinta un salón soleado tropical
«copiado» de una sola foto, **sin ninguna imagen dentro**. Todo son cuentas:
- **Muebles y paredes**: figuras matemáticas (cajas, cilindros, perfiles girados). El programa lanza un rayo por cada
  píxel y avanza hasta tocar una (*raymarching*). Con eso salen sombras, reflejos en el suelo y sol entre hojas.
- **Plantas y sillas**: dibujos planos hechos de curvas (hojas con nervio, paneles), puestos de pie en la escena.
- **Jardín tras el cristal y el cuadro**: **12.000 y 1.600 «manchas»** de color (elipses difuminadas) cuyas posiciones,
  tamaños y colores se ajustaron a la foto. Van como listas de números dentro del archivo (~51 KB solo el jardín).
- **El «revelado» de la foto**: su curva de tono (cálida, negros aplastados), viñeteado, halo y grano.
- Una película de 20 s que se repite: plano general y cinco planos cortos, con viento en las hojas.

## 2. El método (lo que de verdad interesa)
1. **Resolver la cámara** de la foto (puntos de fuga → posición, distancia focal, horizonte).
2. Poner **piezas con parámetros** (formas 3D, curvas 2D, manchas).
3. **Ajustar los números contra la foto**: un programa en Python prueba valores, pinta, compara píxel a píxel y se queda
   con lo que más se parece (puntúa con píxeles que no usó para ajustar, para no hacer trampa). Sus herramientas
   (`tools/*.py`) no vienen en el gist: solo los resultados.
4. Encima, **ruido procedural** para el detalle fino (vetas, poros, piel), que no hay que ajustar.

**Lo bueno**: pesa poco (357 KB de texto, comprimido mucho menos), es «infinitamente» nítido, y como es una escena y
no una foto, **se puede mover**: viento, luz que cambia, cámara que se acerca. **Lo malo**: solo existe dentro del
encuadre de la foto. En horizontal, la franja que la foto no veía sale rota (se ve en las capturas de la página privada; no se guardan aquí por no tener licencia).
Y montarla es trabajo de semanas con herramientas que no tenemos.

## 3. Cuánto pesa en un móvil (medido aquí, render por software)
| | Original (raymarching) | Nuestra prueba (manchas) |
|---|---|---|
| Compilar | **≈ 350 s** (casi 6 min) | instantáneo |
| Un cuadro a 390×844 | **3,4–4,0 s** (0,3 cuadros/s) | **24–32 cuadros/s** |
| A 844×390 | 2,9–3,3 s | ≈ 60 cuadros/s (la lámina es vertical: ocupa el centro) |
| Peso | 357 KB de texto | ≈ 50 KB de números por lámina (~950 manchas) |

Estimación para un Android de gama media (GPU 10–30 veces más rápida que este render por software, pero con 4–9 veces
más píxeles reales): el original iría a **1–5 cuadros/s** a pantalla completa y su compilación puede tardar decenas de
segundos o fallar (listas de 12.000 números dentro del programa). **No sirve tal cual en móvil.** No está medido en un
teléfono real.

Alternativas baratas, de más a menos fiel:
- **Hornear a imagen**: se pinta una vez (en nuestra máquina o al cargar) y se usa como lámina. Cero coste, pero se
  pierde el movimiento.
- **Hornear + capas vivas**: imagen fija y, encima, solo lo que se mueve (fuego, humo, agua, luz). Es lo que ya hacemos
  en Politeia con CSS (PL6).
- **Versión reducida en manchas** (nuestra prueba): toda la lámina son ~1.500–3.000 elipses dibujadas como cuadraditos
  de la GPU; barato y animable entero (farolillos que titilan, luna, primer plano que se mueve más que el fondo).

## 4. Prueba propia (`gobierno/estudios/ct1/`)
Escrita desde cero por nosotros (CC BY-SA 3.0); no copia el gist. Partimos de **nuestras** láminas de Politeia
(`assets/politeia/escena-casa.webp` y `escena-puerto.webp`; las del usuario en `referencias/politeia/` no están en el
repositorio). `ajusta.py` pone manchas una a una donde más error queda, les busca el color óptimo y las afina (≈1 min por
lámina). `prueba.html` las dibuja con WebGL2 y les da vida. Resultado (capturas `CT1-prueba-*.jpg`): **se reconoce la
luz y el ambiente, no el detalle** (caras, columnas finas). Con ~950 manchas es un cuadro impresionista; quedan algunas pinceladas oscuras sueltas (se limpian con más ajuste).

## 5. ¿Nos sirve para AQVILA?
- **Politeia nueva (PL9)**: como **fondo vivo** de un lugar (la casa del gobernador de noche, el puerto al atardecer)
  sí; como escena donde andar, **no**: no hay 3D detrás, solo lo que mira la lámina. Para andar hace falta el 3D de verdad
  (city builder, three.js), que ya tenemos.
- **Portada / pantalla de carga**: buen uso. Una lámina «respirando» pesa menos que un vídeo y va offline.
- **Lo que más vale es el método** (ajustar números contra una imagen objetivo y puntuar píxeles): sirve para calibrar
  la luz y el color de nuestras escenas 3D contra una lámina de referencia (la curva de tono, la niebla, el color del
  sol). Eso cabe en las herramientas del juez de aspecto, sin tocar el juego.
- Riesgo: si se quiere fidelidad de foto, el coste se dispara (semanas, y no va en móvil). Mejor dirección de arte
  propia que copiar fotos.

## Propuesta (para «Después de la 1.0»; el usuario decide)
**P-CT1**: «Láminas vivas» de Politeia en manchas (≈1 sesión: herramienta de ajuste + un dibujador de 80 líneas en
`js/politeia-arte.js` o similar, sin dependencias). Versión mínima: la lámina de la casa del gobernador con farolillos y
luna vivos en la intro de PL9. Alternativa: «Calibrar con lámina» para el juez de aspecto (≈1 sesión).
