# Tarento · Tres golpes en el pozo

El punto de partida está frente al pozo. El mercado queda a la izquierda y el mar a la derecha. Acércate a la figura enmascarada y pulsa **E** cuando aparezca el aviso. Puedes rodear el pozo por el lado de las ánforas, subir cuatro tramos de escaleras hasta el mirador y mirar hacia atrás. Usa **R** para volver al encuadre inicial y repetir el encuentro.

## Jugar ahora en PC

Abre [Tarento-El-Pozo.html](../Tarento-El-Pozo.html) en Chrome o Edge con WebGL 2. Pulsa **Jugar** o **Entrar** para cargar el 3D. Si ya tenías la página abierta, recárgala. El juego incluye los datos, el sonido y Three.js en el propio archivo y funciona sin conexión.

Esta versión de navegador incorpora la misión **Tres golpes en el pozo**. Sigue la aguja hasta el pozo. Luego busca el frasco bajo el segundo toldo de la izquierda. Al leer la carta tendrás que subir hasta el brasero y tomar una decisión. Hay dos finales. Si la sombra te atrapa, pulsa **E** para volver al mercado. El punto de control dura lo que dura la partida.

Para un PC con poca memoria conviene abrir una sola copia. El modo ligero viene activo. Limita la imagen 3D a 520 000 píxeles y reduce el ritmo de dibujo en reposo. El diario, los diálogos y las pestañas ocultas detienen la simulación. Si quieres pausar, usa **J**.

| Acción | Tecla o gesto |
| --- | --- |
| Andar | W A S D |
| Correr | Mantener Mayús mientras caminas |
| Mirar alrededor | Arrastrar con el ratón en la vista previa, moverlo en Unreal o usar las flechas |
| Acercar o alejar la cámara | Rueda del ratón |
| Encender o apagar la lámpara | F |
| Escuchar el pozo, examinar el puesto o acercarte al brasero | E a corta distancia |
| Elegir en el mirador | 1 o 2, también puedes pulsar los botones |
| Abrir el diario y pausar | J o Esc |
| Alternar primera y tercera persona | V |
| Volver al inicio y repetir el encuentro | R |
| Mostrar u ocultar controles | H |
| Alternar resolución alta y reducida | Q en el navegador |
| Pantalla completa, silenciar, créditos | P, M, L respectivamente, solo en el navegador |

La cámara se aleja al caminar y vuelve al hombro cuando te paras. Si un muro deja muy poco espacio para la cámara, el personaje se oculta hasta que vuelves a tener espacio.

## Arrancar el proyecto de Unreal Engine 5

### Prueba preparada para este PC

El proyecto está compilado con Unreal Engine 5.6.1 y los materiales y sonidos ya están importados. La prueba gráfica queda pendiente. No hay ninguna tarea programada. Usa [Comprobar-PC.cmd](Comprobar-PC.cmd) para consultar el margen sin arrancar el motor. Cuando tengas el equipo libre, deja cerrado el editor y haz doble clic en [Probar-Tarento.cmd](Probar-Tarento.cmd).

1. El lanzador comprueba que haya al menos 3200 MiB de RAM disponible, 3500 MiB de margen de memoria comprometida, 8000 MiB de espacio libre en disco y la CPU por debajo del 75 % durante cinco lecturas consecutivas. Descarta arranques simultáneos y comprueba si el editor o sus procesos de compilación de sombreadores siguen abiertos. Si hay menos de 820 MiB de RAM libre o 1500 MiB de margen de memoria comprometida, cancela la espera en esa lectura. En los demás casos espera hasta siete minutos y medio por fase. Puedes cancelar la espera con **Ctrl + C**.
2. Primero recorre la calle sin renderizado. Solo tras verificar que se llega al mirador vuelve a comprobar los recursos y ejecuta la prueba gráfica fuera de pantalla. El modo mínimo usa DirectX 11, 800 × 450, resolución interna al 60 %, sombras y reflejos desactivados y un máximo de 20 FPS.
3. Si finaliza, encontrarás **Tarento-Inicio.png**, **Tarento-Pozo.png**, **Tarento-Escaleras.png** y **Tarento-Mirador.png** en la carpeta `Saved`. El registro de cada fase se guarda en `Saved/Logs/pc-*.txt`. Si la prueba se detiene por falta de recursos, espera a disponer de más memoria antes de intentarlo de nuevo.
4. Para recorrer la calle tú mismo, usa [Jugar-Tarento.cmd](Jugar-Tarento.cmd). Abre la partida en una ventana y mantiene la vigilancia de memoria. El límite de CPU de la partida es del 35 %. Estas precauciones reducen el riesgo de bloqueo, pero no pueden garantizar la fluidez del PC.

### Solo para reconstruir el proyecto

1. En Epic Games Launcher, entra en tu cuenta y abre **Unreal Engine → Biblioteca**. Si falta el motor, añade una versión con **+** y elige **5.6.x**. Revisa las condiciones que te presente Epic. Deja terminar la instalación. [Guía de instalación de Epic](https://dev.epicgames.com/documentation/unreal-engine/install-unreal-engine?lang=es-ES).
2. Con el editor cerrado, haz doble clic en [Preparar-Tarento.cmd](Preparar-Tarento.cmd). Requiere Visual Studio 2022 Build Tools con C++ para x64, SDK de Windows, SDK de .NET Framework 4.8 y Python 3 para el control de recursos. La primera compilación y la preparación de sombreadores pueden tardar varios minutos.
3. El script compila TarentoEditor, importa texturas y sonido, crea los materiales en el proyecto y abre la ventana de juego con el perfil mínimo. En las partidas siguientes usa [Jugar-Tarento.cmd](Jugar-Tarento.cmd) para saltarte la compilación y la importación.
4. Si el motor está en otra carpeta, pasa la ruta de su raíz como primer argumento. Para entrar en el editor, añade `editor` como segundo argumento. Para compilar e importar sin abrir el juego, usa `preparar`. Ejemplo en PowerShell desde esta carpeta

```powershell
.\Preparar-Tarento.cmd "D:\Epic Games\UE_5.6" editor
```

El mapa de partida es `/Engine/Maps/Entry`. Se verá vacío antes de pulsar **Play** en el editor. El modo de juego crea la calle y el personaje al iniciar la partida a partir de [Calle.bin](Content/TarentoDatos/Calle.bin) y [Calle.json](Content/TarentoDatos/Calle.json). Los materiales se generan con el complemento de Python del propio editor. No se distribuye una compilación empaquetada de Unreal. Si falla el arranque, consulta la consola y `Saved/Logs`.

## Alcance de esta primera calle

Hay unos 54 metros de calle, 29 peldaños y casi cuatro metros de desnivel. El templo es parte del paisaje. El proyecto en C++ permite explorar la calle y activar el encuentro del pozo. La persecución, el brasero, la primera persona y las decisiones de la misión se han implementado en la edición de navegador. La historia completa, los interiores, el combate y la agricultura quedan para etapas posteriores.

La vista de navegador y el código de Unreal leen las mismas mallas, colores, texturas, poses, posiciones de las luces y obstáculos. Cada motor calcula su propia luz, sombras, reflejos, lluvia y sonido. Las capturas [Inicio](Tarento.jpg), [Pozo](Pozo.jpg), [Subida](Subida.jpg) y [Regreso](Regreso.jpg) proceden de la vista de navegador. [La ilustración de referencia](../SangreYCebada/Vision-PC.png) sirve para comparar el encuadre. No se proyecta en la escena.

## Construcción y pruebas

El recorrido ya contiene sus propios datos. Solo para regenerarlos a partir del material de autoría se necesita el repositorio hermano `bot-travian`, Node.js con `node:zlib.crc32` y FFmpeg. Desde esta carpeta se pueden ejecutar estos pasos en PowerShell

```powershell
node .\Taller\superficies.mjs
node .\Taller\construir.mjs
.\Taller\Comprobar.cmd
node .\Taller\probar-noche.cjs
node .\Taller\ensayo.mjs
node .\Taller\probar.mjs
```

- El generador escribe la geometría y los clips en `Content/TarentoDatos`. Con `--vista` solo reconstruye el HTML a partir de los datos existentes. Los dos WAV de Unreal ya se incluyen.
- `Comprobar.cmd` usa MSVC y el SDK de Windows. Compila la prueba de las funciones C++ de desplazamiento y altura de `Source/Tarento/TarentoRoute.h`. Lee el manifiesto y valida las secciones, los índices y las poses del binario.
- `probar-noche.cjs` comprueba la gestión del aceite, la resistencia, la captura y los finales con varios pasos de tiempo. `ensayo.mjs` carga la geometría y simula las teclas en ambos recorridos sin usar la GPU. Estas dos pruebas no miden el rendimiento gráfico.
- `probar.mjs` usa Playwright y Chrome. Prueba los controles del navegador, la interacción, el perímetro del pozo, los obstáculos y el acceso al mirador. Actualiza las cuatro capturas. La portada del navegador usa la captura inicial.
- La verificación de la integración con Unreal requiere compilar el módulo, ejecutar el importador y entrar en partida con el motor instalado.

## Procedencia

El modelo base del hondero, su ropa y las animaciones vienen de los recursos de AQVILA. El cuerpo es de MakeHuman y los movimientos de Quaternius, ambos CC0. El primer plano añade el manto, la lámpara, el escudo y el pelo. El escenario, la máscara y los materiales del entorno se generan en `Taller`. Los pasos son de Kenney, los golpes de rubberduck y el viento de Globofonia. Los avisos completos del repositorio de origen se conservan en [Personaje](Creditos/Personaje.txt), [Sonidos](Creditos/Sonidos.txt) y [Three.js](Creditos/Three.txt).
