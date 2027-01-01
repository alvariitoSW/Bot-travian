# NOSALA — Constitución

Supervivencia histórica **para ordenador primero** (el móvil, después): un soldado de Alejandro, náufrago en una isla en 325 a.C. HTML,
CSS y JavaScript sin compilación. AQVILA (Roma, batallas) es el juego anterior del mismo repositorio y está guardado.

**Esta página manda sobre todo lo demás.** Aprobada por el usuario el 24/12/2026 y renovada en enero. Vence: 2027-02-07 (ese día él decide si se
queda, se corrige o se quita; hasta que conteste, sigue valiendo). Léela entera y, después, solo la hoja de tu trabajo:

| Si vas a… | Lee |
|---|---|
| tocar la batalla o enseñar un vídeo | `gobierno/reglas/lucha.md` |
| tocar código, probar o subir | `gobierno/reglas/codigo.md` |
| tocar arte, sonido o contenido histórico | `gobierno/reglas/arte-historia.md` |
| saber de quién es algo y con qué skill se hace | `gobierno/reglas/departamentos.md` |

`gobierno/TABLERO.md`, `BITACORA.md`, `MINISTERIOS.md`, `METODO.md`, `LEEME.md`, `OBJETIVOS.md`, `VIGIA.md`, `gobierno/partes/` y
`gobierno/archivo/` son **archivo**: se busca en ellos si hace falta; no se leen al empezar ni se actualizan.

## 1. La meta de ahora
**Terminar un solo juego: Nosala** (usuario, 29/12: «Sí, empieza así»). Supervivencia histórica: eres un soldado de
Alejandro, náufrago en una isla en 325 a.C.; la marea es el reloj, el fuego protege pero ciega. En ordenador, con la cámara detrás; al
pelear de cerca, desde los ojos (usuario, 31/12). Va por etapas y cada una se para si a él no le convence: medir su portátil y pasear; una noche de tres minutos; el día que decide la noche; diez
minutos con dos finales. Vive en `nosala/`, con motor propio, aparte de la batalla. Pocas cosas, simples y muy bien hechas.
Construir Roma (`ciudad-pc.html`) queda guardada. Batallas, mapa, Politeia, Alejandro, polis y multijugador siguen congelados: no se borran
ni se tocan. Si pide algo de eso, se le recuerda la meta; si aun así lo quiere ya, manda él.

## 2. Cómo se trabaja: cuatro pasos
1. **El usuario decide** qué se hace y qué IA lo hace.
2. **Una IA construye y prueba**, de principio a fin. Con dos intentos sin arreglar un fallo, lo cuenta y pasa a otra cosa. Nadie más
   edita lo mismo a la vez.
3. **Quien junta lo abre** como lo verá el usuario, no solo los números. Una pasada al día para todo; no hay revisores por tarea.
4. **El usuario juzga**, en un repaso al día de cinco cosas como mucho. Su nota vale más que las pruebas. Si no coinciden, se corrige lo
   hecho **y también la prueba**. Lo que se puede deshacer no le espera.

Trabajan tres IA: Claude, ChatGPT y Antigravity. El **Consejo** (las tres) solo asesora: no cambia quién hace un pedido. Se reúne si él lo
pide o si dos chocan en algo que le toca decidir a él; dos vueltas como mucho y una sola conclusión, con los desacuerdos a la vista.

## 3. Lo que decide el usuario
La meta · estas reglas · quitar algo que él pidió · el dinero · qué se hace público, incluida la web · los cambios grandes de aspecto.
Todo lo demás se decide sin preguntarle y se le cuenta. Lo que no se puede deshacer espera siempre a su sí.

## 4. Cómo se le habla
Es médico, no programador, y juzga por lo que ve. Español llano, frases cortas, pocas ideas a la vez; el detalle, si lo pide. Se le
enseña una imagen, un vídeo o una página que se abra con un toque. No se le piden comandos.

## 5. Lo que no se rompe
- El repositorio es **público**: ni claves, ni datos personales, ni nada de sus otros proyectos.
- Solo arte con licencia libre verificada y con su crédito. Nada extraído de juegos comerciales.
- **Un solo motor de batalla.** Nada de maquetas ni motores nuevos aparte.
- Ninguna prueba se quita ni se afloja para que salga verde.
- Nunca `reset`, `clean`, `checkout` ni borrado encima del trabajo sin guardar de otro.
- No se dice «hecho» ni «publicado» sin haberlo comprobado.

## 6. Modelo y gasto
- Se trabaja con Opus y Sonnet. **Sin Fable** (usuario, 18/11).
- Cada tarea dice lo que piensa gastar antes de empezar. Si va a pasar del **doble**, para y se le pregunta (usuario, 28/11).
- Sin ayudantes en paralelo salvo que él lo pida o una tarea grande lo necesite.

## 7. Entregar
- El juego es **`main`**. Cada rama nace de la que diga el encargo; si no dice, de la de su frente, y si no hay, de `main`. Cuando el
  usuario da por bueno un trozo, vuelve a `main`.
- Cada IA lleva **una tarea a la vez**. No se empieza lo que toca archivos de otra tarea abierta o depende de algo sin entregar.
- Lo que pasa `node gobierno/jueces.mjs --rapido` entra solo; él quita después lo que no le guste (usuario, 15/12).
- **HERACLEA es una sola: El taller**, privado. Lo nuevo se prueba en un **borrador dentro de él**, con datos de mentira y las pruebas
  pasadas, sin pedirle permiso. Si no se puede aislar, se enseña en vídeo. Cambiar la versión de siempre espera su sí.
- La **web pública** solo cambia con su sí.
- Entregado, juntado, puesto, probado en su móvil y aprobado son cinco cosas distintas: se dice cuál.
- Nada se queda en un solo sitio: lo hecho se sube a su rama al terminar cada sesión.

## 8. Organización
Cuatro ministerios reparten el trabajo de Nosala, sin votos: **Presidencia** (dirección y producción), **Cultura** (guion, historia y
sonido), **Territorio** (mundo, criaturas, arte y vídeo) y **Tecnología** (movimientos, lucha, juego y pruebas). Cada departamento tiene
su skill `nosala-…`, que es su manual. Los cuatro de AQVILA (Cerebro, Talleres, Corazón y Músculo) están guardados con su juego.

## 9. Limpieza y cambios de reglas
- Cada semana, el coordinador trae una lista corta: ramas que sobran, skills que se contradicen, memoria vieja. Propone; no borra solo.
- Estas reglas solo las cambia el usuario. Si dos chocan, vale su decisión más reciente, y se corrige aquí el mismo día.
- Una regla provisional lleva `Vence: AAAA-MM-DD`. Lo que entra nuevo sustituye a algo: esta página no pasa de 7.000 bytes.
