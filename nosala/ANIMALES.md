# Animales y criaturas con pelo

Se cargan igual que siempre: `await bicho(M, lee, 'ibice', {ancho:1.6, alto:1.7, pelaje:true, sombra:'plana'})`. Sin `pelaje`, `bicho` hace lo de antes.

| Archivo | Qué hace |
|---|---|
| `pelaje.js` | Piel, hueso, ojos y pelo que cogen el sol, la luna y la hoguera. Una fila por animal en `PELOS` |
| `vivo.js` | Lo que se mueve encima del gesto: mirada, orejas, respiración, cola, y el cuerpo que se pega a la cuesta |
| `crin.js` | Crin, flequillo y cola de pelo suelto con peso, viento y choque con el cuello. Sale sola si el animal trae `crin` en su `.json` (hoy, Janto) |
| `salpica.js` | Agua que salta: `const A=salpica(M); A.rompe(x,z,{giro,largo,fuerza}); A.pon(dt)`. Con `salpica(M,{polvo:true})`, polvo de tierra (hay que darle `y`, la altura del suelo) |
| `ave.js` | El camino por el aire del cuervo: posado, despegar, dar vueltas y volver a posarse |
| `criatura-prueba.html` | Banco de pruebas dentro del juego: `?n=hambriento,ibice&hora=ocaso&lugar=loma` (`&antes=1`, sin pelo) |
| `horno/fauna/pasa.mjs` | Pasa un animal de Fur Loop (GLB) a este formato |
| `horno/fauna/vuela.py` | Al cuervo de `pasa.mjs` le pone alas, cola en abanico y vuelo, y saca `cuervo_lejos` |

- **`b.vi.mira = Vector3 | null`**: a dónde mira. **`b.vi.ansia = 0…1`**: miedo. **`b.pj.u.moj.value = 0…1`**: mojado.
- **Sombra**: el mapa de sombra propio solo sirve para **una** criatura a la vez. Todas las demás, con `sombra:'plana'`.
- **Capas de pelo**: 13 de cerca, menos según se alejan y ninguna a más de 16 m; 6 como mucho si `M.movil`. Falta medirlo en un ordenador y en un móvil de verdad: el máximo por noche manda.
- **Nombres**: `viejo` ya es el remero. Los de la familia de El que llama son `llama_viejo` y `llama_joven`.

| Animal | Gestos | Talla |
|---|---|---|
| `hambriento`, `llama_joven`, `llama_viejo`, `rompehuesos` | quieta anda corre huye huele muerde roba teme_fuego herida cae frena; y `avisa` (joven), `se_sienta sentado habla se_levanta` (viejo), `embiste` (rompehuesos) | 1 · 0,78 · 1,15 · 1,1 |
| `ibice`, `gacela`, `jabali_monte`, `lobo`, `vaca`, `oveja`, `cuervo` | anda corre quieta mira come (el cuervo, sin corre ni mira, pero vuela: ver abajo) | ya aplicada |
| `jabali` (el de Calidón, monstruo) | quieta anda corre huye huele muerde (cornada) roba teme_fuego herida cae frena `embiste` | 1,3 |
| `cocodrilo` | anda corre quieta echado (al sol, boca abierta) muerde herida cae; en el agua, nada flota embosca (salta) gira | 4,5 m |
| `janto` (el caballo) | anda 1,35 m/s · trota 3,1 · galopa 4,7 · corre 9,6 · frena quieta pasta relincha sacude asusta encabrita `lapida` (llora con la crin en la arena) `frente` (apoya la frente en tu pecho) | 1,5 m a la cruz |

**Janto**: `bicho(M,lee,'janto',{ancho:2.3,alto:3.4,pelaje:true})`. La sombra propia hace falta para que la crin se dé sombra. `b.cr.ra` = fuerza del viento en la crin (1,2 si no se dice). Para pararse, igual que los demás: `anda.frena` y `sale`; `asusta` lo deja 62 cm atrás. `encabrita` dura 3,3 s y las manos tocan el suelo a los 2,38: ahí va el polvo (0,55 m por delante). La crin son 216 cuerdas de 9 nudos calculadas en el procesador. **Triángulos:** a la distancia de ir montado (4,4 a 8 m), 75.000 (cuerpo 14.540, crin 60.700) más unos 20.000 de su sombra propia; pegado a la cámara, hasta 300.000; de lejos, 40.000. **Sin medir en un ordenador ni en un móvil de verdad.**

**Sombra del cocodrilo**: es largo; `ancho:2.7, alto:3.2`, o sale cortada en recto. El jabalí, `alto:2`.

**El cocodrilo en el agua**: `y` = nivel del mar − 0,64, y los ojos y el lomo quedan fuera. `embosca` lo adelanta 1,9 m (`sale`); al acabar, mover el grupo esa distancia. Vive en el río (el Hingol, donde aún quedan), no en el mar abierto ni en la isla.

De esa costa constan la cabra salvaje, la gacela y el lobo. **Del jabalí no hay constancia**: guardarlo para otra isla o para el mito.

## Créditos
- La familia de El que llama y el jabalí de Calidón: «Model created with Meshy (https://www.meshy.ai/) – CC BY 4.0 License». Huesos y movimientos, hechos aquí.
- El cocodrilo y Janto: esculpidos con Meshy (cuenta de pago); huesos, movimientos y piel, hechos aquí.
- Los demás animales: Fur Loop (github.com/offbyone1/fur-loop), CC0, sobre mallas de Quaternius, CC0. Cuernos de la gacela, pelo y ojos, hechos aquí.

## Manadas de lejos
`bicho(M,lee,'oveja',{pelaje:true,ligera:700})`: sin capas de pelo, malla resumida y sombra plana. Contando la sombra: gacela 1.076, íbice 1.068, oveja 1.320, jabalí de monte 1.210. Desde unos 8 m no se nota. Con pelo, en cambio: de 52.000 a 59.000 a 3 m, unos 38.000 a 7 m, unos 23.000 a 12 m y 7.600 a 25 m (el cuervo, siempre 7.303).

Movimientos: `quieta`, `mira` (levanta la cabeza y vigila), `come` (pasta), `anda`, `corre` (huir). El cuervo, `quieta`, `come`, `anda` y el vuelo: `despega`, `aletea`, `planea`, `posa`.

## El cuervo que vuela (`ave.js`)
```js
const c = await bicho(M,lee,'cuervo',{pelaje:true,ligera:6000}), l = await bicho(M,lee,'cuervo_lejos',{pelaje:true,ligera:6000,sombra:'ninguna'});
const a = ave(c,{lejos:l, x,y,z,g, semilla:1});   // empieza posado: mira y picotea solo
a.vuela({x,z,r:9,base:altura_del_suelo,h:12,lado:1});   // despega y da vueltas a ese centro; lado:-1, al revés; se puede llamar otra vez para mudarlo
a.posa(x,y,z,g);                                  // baja y se posa ahí (g, hacia dónde mira; si falta, como llegue)
a.paso(dt, M.cam.position);                       // cada cuadro. a.o = dónde va; a.estado = posado, despega, vuela, llega, posa
```
- Solo planeando a lo lejos: `ave(l,{…})` no sirve (la silueta no despega); se usa `l.pon(dt,'planea',{x,y,z,g,v})` y se ladea solo al girar. `aletea` también está.
- Triángulos: el de cerca, 7.303 con su sombra; la silueta, 77 (cambia sola a 26 m, `desde`). Mide 1,1 m de punta a punta: a más de 200 m son un par de píxeles. Para que se vean como buitres, `l.o.scale.setScalar(2.2)`.
- Vuela a 7,5 m/s y bate 3,3 veces por segundo. Radio de giro mínimo, unos 7 m. No mira obstáculos: el centro, el alto y el sitio donde se posa los elige quien lo usa.
- `despega` y `posa` no se mueven del sitio: su camino va en `via` (alto y avance por cuadro) y lo aplica `ave.js`.

## Montar a Janto (`monta.js`)
`const J=crea({M,b,s,cu,cam,so,mirado})`. `J.pon(x,z,g)` lo deja suelto. Cada cuadro: `if(!J.paso(dt,mando,niv)){ s.paso(…); J.remata(dt); cu.viste(…); cam.pon(…) }`. `mando` es lo que da `manos.js` (`{ox,oz,mueve,corre:0|1|2}`). Si `paso` devuelve `true`, el soldado **y la cámara** los lleva él: no se llama a nadie más.
- `J.toque()` subirse (a menos de 2,1 m) · `J.baja()` · `J.silba()` · `J.puede` = `'sube'` si está a mano · `J.yo` = pie, acerca, sube, monta, baja.
- Velocidades: paso 1,35 · trote 3,1 · galope de 4,7 a 7,4 · carrera 9,6 m/s. Pedir lo contrario frena. Rodea lo que ocupa `ob`, no baja cortados ni entra en más de 75 cm de agua.
- A pie: estorba como un cuerpo (envuelve `ob.ocupa`), pasta, te mira, y viene si silbas; de lejos, primero relincha.
- `s.encima(x,z)` es la altura de su grupa: `andar.js` se la da a la capa para que caiga encima.
- Ejemplo completo y jugable: `monta-prueba.html` (`monta-prueba.js`).

**Para cambiar la subida por una persona grabada:** el caballo está siempre quieto (`quieta`). Al empezar, el soldado está a 0,62 m del eje del caballo, mirando adonde él; pies a 0,74 y 0,51 m, separados 22 cm. Asiento a 1,478 m del suelo (`LOMO`), cadera 12,5 cm por encima. La mano de la crin sigue en cada cuadro al hueso `cuello1`, punto `[.05,1.69,.35]` (por la derecha, x negativa). Dura 1,15 s; bajar, 0,95 s. La tabla es `SUBE`.

## El trato con Janto (`trato.js`)
Encima de `monta.js`; el caballo lo sigue moviendo él. Todo funciona en `monta-prueba.html`.

```js
const Tr = trato({M, b, s, cu, cam, J, so, agua: salpica(M), polvo: salpica(M, {polvo: true}), dice, mirado});
// el soldado se crea con {retoca: (P, c, dt) => Tr?.retoca(P, c, dt)}
// cada cuadro: if (Tr.paso(dt, m)) { Tr.dibuja(dt); return }   …si no, J.paso como siempre, y al final Tr.dibuja(dt)
```

- `Tr.puede` dice qué botones enseñar: `mano` (`acaricia`, `tapa`, `deja`), `come`, `cuerda` (`coge`, `suelta`). Se hacen con `Tr.mano()`, `Tr.come()` y `Tr.cuerda()`.
- `Tr.conf`, de 0 a 4, es cuánto se fía. No se enseña con números. Repetir lo mismo suma cada vez menos.
- Las manos van a puntos de su piel (`Tr.piel(vértice)`), que se mueven con él.
- `Tr.D.entra([x, z])` hace que entre un dios: se queda quieto, para el viento, la crin señala el sitio, y allí da **tres** golpes de casco (nunca dos) y brota agua. Mientras está dentro se apaga la tarde, suben motas y le arden la crin y los ojos (`aura`); donde señala cae un rayo de luz. Si le tapas los ojos (de cara a él, con las dos manos), el dios se va, no te enteras de nada y te apoya la frente en el pecho. `trato` baja la exposición de `M.r` mientras dura y la deja como estaba.
- `b.cr.tira = [x, z, fuerza]` lleva la crin hacia un lado aunque no sople.
- En `andar.js`, `s.atras = true` da pasos cortos hacia atrás sin darse la vuelta.
- La capa (`capa.js`): `c.sinEscudo = true` quita el disco del escudo, que la lanzaba al levantar el brazo izquierdo; `c.echado = 1`, de bruces, la deja quieta en la espalda.
- Subir y bajar: `sube.js`, sacado de personas grabadas con `horno/cuerpo/sube.py`.
- Ruidos nuevos, calculados: `ruidosTrato(sr)` (`resopla`, `masca`, `roza`).

## El cuerpo de Janto (`cuatro.js`)
Ya no se mueve a base de grabaciones encadenadas. Cada pata decide dónde pisa, el casco se queda clavado en el suelo hasta que le toca, y el cuerpo, el cuello y la cola van detrás del peso.
- Se pone solo cuando los datos del animal traen `par` (`janto.json`). `b.cuatro` es ese cuerpo; `bicho.pon(...)` se usa igual que antes.
- Aires encadenados por velocidad, sin saltos: paso, trote, galope corto y carrera (`AI`). Los gestos (encabritarse, asustarse, reverencia, sacudirse…) son números, 71 por fotograma, y se funden encima.
- Quieto nunca es igual: cambia el peso, descansa una pata de atrás, mira lejos, orejas sueltas, piel que tiembla, respiración según el cansancio.
- `b.pisan` = los cascos que han tocado suelo en este paso, con sitio y fuerza: para el sonido, el polvo y la huella.
- `b.cuatro.empuja(k)` y `.alerta(k)`: un empujón y un susto pequeños.
- Vale para otros de cuatro patas si su taller exporta lo mismo (`guarda_par` en `anima.py`; taller en bestiario/janto3d/).

## El genio de Janto (`genio.js`)
Lo que hace porque quiere. Va por debajo del trato y de la monta: si nadie le pide nada, manda esto.
```js
const Ge = genio({J, s, b, so, conf: () => Tr.conf, al: alt});
J.h.trato = () => Ge.trato(); J.h.llega = () => Ge.llama();
```
- `Ge.hace`: `libre`, `mira`, `acude` (viene a olerte si te quedas quieto), `sigue` (al hombro, sin cuerda), `juega` (si echas a correr), `aparta` (si te le echas encima), `reclama` (te da con el morro), `pasea`.
- `conf()` va de 0 a 4: cuanto más se fía, más se acerca. `Ge.casa(x, z)` = no se aleja de ahí.
- `hierba: (x, z) => bool` (opción): solo pasta donde la hay.
- Jugando, `s.ve = [ángulo, alto]` dice adónde mira la persona cuando se para; quien lleve la cámara lo respeta antes que lo suyo.
- Del cuerpo: `b.cuatro.brio(k)` = botes y cola alta; `b.cuatro.peso(k, lado)` = el lomo cede al montar (con k > 1,2, además abre las patas de ese lado y cabecea); `m.lento` en la monta = se queda al paso.
- Montado se niega a saltar por un borde: `J.h.nego_ > 0` acaba de pasar.

## El cuerpo del cocodrilo, en vivo (`reptil.js`)
`bicho.js` lo pone solo cuando el esqueleto es de reptil. No reproduce los clips: el pecho va donde se le manda (x, z, g) y el resto lo sigue. Los nombres de los clips son ahora gestos que se suman (tabla `GE`): quieta, echado, anda, corre, nada, flota, muerde, prende, tira, zarandea, aguanta, recibe, abre, gira, herida, cae.
- `b.pon(dt,gesto,{x,z,y,g,v,t,funde,flota,baja})`: `flota` = altura a la que lo sostiene el agua (nivel del mar − 0,64, y menos cuanto más hundido); `baja` = metros que se agacha donde hace pie (0,14 para acechar en poca agua).
- Moverlo despacio de rumbo (hasta 2,2 rad/s) y siempre avanzando: la grupa y la cola dibujan la curva solas. Girarlo parado lo convierte en una peonza.
- `b.pisan`: las patas que han pisado en ese cuadro, para salpicar o dejar huella.
- `embosca` ya no adelanta el cuerpo: quien lo use mueve él la raíz.
- Los ángulos de rumbo se comparan siempre con `ang()`: mezclarlos a pelo cruzaba las manos por dentro del pecho al pasar de 180°.

## Los agarres (`agarre.js`): el cocodrilo
`const Z = await agarre({M, b, s, cu, cam, lee, agua, sangre, so, dice})`; ejemplo completo en `agarre-prueba.html`.
- `Z.est`: ronda, acecha, sale, muerde, cae, tira, zarandea, aguanta, clava, recibe, abre, recula, alza, hondo. Se clava con `Z.clava()` solo en `aguanta`; a la segunda cuchillada suelta y huye.
- Después, `s.cojo` segundos de cojera y `s.brio` para lo que corre. Si no te zafas, `Z.hondo` llega a 1: ahí decide el juego.
- El soldado va sin escudo: `s.c.sinEscudo = true`.

## Fluidez y capítulos sueltos
- `cap-janto.js` y `cap-coco.js` son capítulos `prueba:true, muda:true`: se eligen en el menú y no tocan la partida. Las páginas sueltas (`monta-prueba`, `agarre-prueba`) usan esos mismos capítulos con `suelta.js` por cáscara.
- `suelta.js` lleva el mismo regulador que el juego (`fuerza.js`). `?mide` recorre la escena sola y deja las cifras en `window.MEDIDA`.
- `crin.js` daba tirones en aparatos lentos: hacía más pasos de cálculo cuanto más lento iba el cuadro. Ahora, tres como mucho. **En lo que corre por cuadro, ni `Math.hypot` (cuesta varias veces más que `sqrt`) ni crear objetos, y siempre un tope de pasos.**
- La cámara no se gira a mano: `cam.lleva(rumbo, inclinación, dt, {top, ac})`, que se para si el jugador la toca; para un corte, asignar y `cam.deja()`.
