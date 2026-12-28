/* AQVILA — tres aspectos completos para «Construir Roma», a elegir por el usuario (28/12/2026: «No me gusta estéticamente», «Todo»).
   Se miran con ciudad-pc.html?estilo=sol | noche | fresco. Sin el parámetro, ESTILO es null y el juego se ve como siempre.
   Aquí solo hay datos: colores en luz lineal salvo los que empiezan por #. Los usan city3d.js, ground.js, roma-siglo.js y css/estilos.css. */
const ID = typeof location === 'undefined' ? '' : (/[?&]estilo=(sol|noche|fresco)\b/.exec(location.search) || [])[1] || '';

const DATOS = {
  /* mediodía claro: cal, barro cocido de muchos tonos, jardines y calles de piedra */
  sol: {
    dir: [-0.62, 0.66, 0.42], sol: '#fff0d4', si: 3.5, hc: '#a9cdf2', hg: '#b59a6c', hi: 1.45, h: '#cfe3ee', fog: 0.00022, expo: 0.92,
    tono: [1.02, 1.0, 0.97], sat: 1.12, vig: 0.08, contraste: 1.1, ao: 0.75, tinta: 0, brillo: 0,
    teja: [[0.60, 0.235, 0.105], [0.68, 0.31, 0.15], [0.50, 0.20, 0.10], [0.66, 0.37, 0.21], [0.56, 0.28, 0.17]],
    muro: [[1.12, 1.06, 0.95], [1.12, 1.06, 0.95], [1.08, 0.93, 0.70], [1.10, 0.86, 0.68], [0.98, 0.95, 0.88]],
    hierba: [[0.165, 0.215, 0.06], [0.33, 0.31, 0.12]], tierra: [0.50, 0.40, 0.25], calle: [0.66, 0.56, 0.40], losa: [0.62, 0.57, 0.48], agua: '#2f9db0', arbol: [2.3, 2.5, 1.3], nubes: 0.9 },
  /* anochecer fijo de la pantalla Fama: cielo índigo, último sol naranja y ventanas encendidas */
  noche: {
    dir: [-0.80, 0.40, -0.45], sol: '#ffab6e', si: 3.0, hc: '#7f97d8', hg: '#4d5468', hi: 2.0, h: '#5d5390', fog: 0.0005, expo: 1.15,
    tono: [1.02, 1.0, 1.0], sat: 1.15, vig: 0.28, contraste: 1.12, ao: 0.7, tinta: 0, brillo: 1,
    teja: [[0.46, 0.17, 0.10], [0.52, 0.22, 0.13], [0.38, 0.15, 0.11], [0.50, 0.27, 0.18], [0.42, 0.19, 0.14]],
    muro: [[0.98, 0.90, 0.80], [0.94, 0.82, 0.66], [0.90, 0.76, 0.62], [1.0, 0.94, 0.86], [0.86, 0.78, 0.72]],
    hierba: [[0.10, 0.17, 0.085], [0.18, 0.20, 0.10]], tierra: [0.25, 0.22, 0.17], calle: [0.27, 0.27, 0.235], losa: [0.44, 0.40, 0.38], agua: '#2f5876', arbol: [1.5, 1.9, 1.3], nubes: 1 },
  /* fresco de Pompeya: colores planos de pigmento, línea de tinta y papel de cal */
  fresco: {
    dir: [-0.70, 0.60, 0.40], sol: '#fff2dc', si: 2.5, hc: '#f3e6cc', hg: '#d8b98c', hi: 2.1, h: '#ead9b4', fog: 0.0004, expo: 1.0,
    tono: [1.0, 0.99, 0.96], sat: 1.1, vig: 0, contraste: 1.0, ao: 0.35, tinta: 1, brillo: 0,
    teja: [[0.62, 0.13, 0.055], [0.66, 0.19, 0.07], [0.52, 0.10, 0.05], [0.70, 0.29, 0.10]],
    muro: [[1.12, 1.03, 0.85], [1.12, 1.03, 0.85], [1.10, 0.74, 0.34], [0.96, 0.50, 0.36], [0.62, 0.86, 0.80]],
    hierba: [[0.36, 0.42, 0.17], [0.46, 0.46, 0.20]], tierra: [0.74, 0.57, 0.34], calle: [0.86, 0.74, 0.52], losa: [0.84, 0.77, 0.62], agua: '#4fa39c', arbol: [3.2, 3.8, 2.2], nubes: 1 }
};
export const ESTILO = ID ? { id: ID, ...DATOS[ID] } : null;
/* elige de una lista con un azar fijo 0..1 */
export const elige = (l, h) => l[Math.floor(h * 0.9999 * l.length)];
export const v3 = a => 'vec3(' + a.map(x => x.toFixed(4)).join(', ') + ')';
if (ESTILO && typeof document !== 'undefined') {
  document.documentElement.classList.add('estilo', 'e-' + ID);
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/estilos.css'; document.head.appendChild(l);
}
