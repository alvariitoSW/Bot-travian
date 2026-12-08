# Relevo del vigía 4 → vigía 5 (30/11, ~22:40)

El vigía 4 (`session_01QiKC39TGQxxbr2tqcszWcR`) se cierra por la norma del usuario del 30/11: ninguna conversación pasa del 45–50 % de contexto (iba al 75 %). **No archivar** las sesiones del usuario, la del vigía 4, la del predecesor (`session_01QiKC36sd3X3Rq3yApUZxjB`) ni la de la ciudad (`session_01QiKC36ADB24uvg47K3icWr`).

## Reglas vivas del usuario (además de CLAUDE.md y VIGIA.md)
- Español llano (es médico). Decisiones como preguntas numeradas (A)/(B), la recomendada marcada, una línea «Por qué», y «Dime los números y las letras, por ejemplo «1A»».
- **Toda pregunta de aspecto con capturas (SendUserFile) o enlace** en el mismo mensaje.
- No relajar varas («5B»). Nunca force-push. Sin PR. Subir a main solo con su «sí» en ese turno (método §6, `git merge -s ours` + `read-tree`).
- Gasto: tope = doble del presupuesto, avisar antes. Excepción: OB-P1 «sin tope, medido» (pero la vuelta 6 lleva tope 10 M por su «1A»).
- **Contexto ≤ 45–50 %** en toda conversación (también el vigía).
- No hay más dinero este mes: nada de pago (Meshy con límite en la clave → 402; Scenario sin cuenta).
- GitHub Pages publica aún desde la rama del juego: **unir a la rama del juego = publicar en su móvil**.

## Estado de lo abierto
| Tarea | Sesión | Rama | Estado |
|---|---|---|---|
| PL6 escenas pintadas de Politeia (Fable, modelo libre FLUX local, gratis) | `session_01QiKC36bTwxSMjgBpPyzRuv` | `pl6-escenas-politeia` | Generando las 8 escenas (~23:15); 1,96 M de 4 (tope 8). Al acabar: página con antes/después → enseñar al usuario. Mezcla de planos (abiertos: ciudad, Puerto, Ágora; cerca: Consejo, Asamblea, Tribunal, Santuario, Tu casa), movimiento ligero, misma ciudad, templo grande (2B), lechuza solo Atenas (3A). |
| OB-P1 muro de hoplitas | `session_01QiKC3A7UaV7tZj5mQ5a5Un` | `ob-p1-muro-hoplitas` | Vuelta 5 examinada (7,5 / duelo 7,0); usuario nota **6**, «1A». Se le pidió parte de relevo y cerrar; **falta: archivarla cuando avise y abrir OB-P1v6** (sesión nueva, Fable diseña y construye, tope 10 M): manos, lanzas que se atraviesan, filas de atrás con caras/bronce, luz de tarde (pase Gráficos), quién cede desde arriba. Página: https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um |
| CV1b suelo desde arriba (Músculo) | `session_01QiKC3AfokqPF3uEg1Ln9bN` | `cv1b-suelo` | Abierta 22:36, 0,5 M (tope 1). |
| CV1c naves con vela cuadrada (Arte) | `session_01QiKC3AjrMJP62MFn6V6w2q` | `cv1c-velas` | Abierta 22:36, 0,5 M (tope 1). |
| OB1 objetivo de batallas | `session_01QiKC36eML5WLXFaNFm8UxU` | `objetivo-batallas` | Aprobado; conversación del usuario (no archivar sin su permiso). |
| EB1 estado de batallas | `session_01QiKC38ppBoFUVBbxUVzf9u` | `estado-batallas` | Conversación del usuario. |

## Ramas hechas y sin unir (lo que irá en la próxima subida)
- `pl5-arte-griego` (eb72acc, v180, Politeia con arte griego, 8,6, SB28 APTO) ← base de PL6 y CV1.
- `cv1-ciudad-viva` (1069b15, ciudad 3D con atardecer, 8,3; usuario «2A» la acepta).
- Cuando PL6, CV1b y CV1c terminen: unir todo en una rama, **SB** completa, enseñar y pedir el «sí» para subir la v180.

## Preguntas abiertas al usuario
- Templo grande de la ciudad 3D: (A) desde el principio como decorado [recomendado] (así está) o (B) al construirlo. Sin respuesta.
- Muro de hoplitas: contestada («1A»).

## Tablero y bitácora
Al día hasta `d55488f0`. Sesiones activas en ArtifactData `sesiones` (cuadro https://claude.ai/artifact/4MJcdCj3qAN5T76kixaw6W): faltan altas de CV1b, CV1c, OB-P1v6 y bajas de OB-P1/CV1 cuando toque. Cuadro sin republicar desde el 28/11 (`node gobierno/cuadro.mjs` + método de VIGIA.md).
