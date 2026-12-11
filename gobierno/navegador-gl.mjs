/* JZ-WIN — con qué dibuja el 3D el Chromium de las pruebas.
   En la nube (Linux, sin tarjeta): SwiftShader, render por software, como siempre.
   En el portátil Windows del usuario: SwiftShader es tan lento que las capturas pasan de 30 s y el recorrido falla; ahí se usa la
   tarjeta de verdad (Direct3D 11, la Radeon 520), que Chromium sin ventana sí acepta. Lo que se comprueba no cambia.
   AQVILA_GL=swiftshader fuerza el render por software también en Windows. */
const SOFTWARE = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const TARJETA = ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--force_high_performance_gpu'];
export const ARGS_GL = process.platform === 'win32' && process.env.AQVILA_GL !== 'swiftshader' ? TARJETA : SOFTWARE;
