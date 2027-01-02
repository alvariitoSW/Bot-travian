/* ARTE · Embellecer (usuario, 11/12: «mods de embellecimiento»). Un retoque de la imagen ya dibujada, como los mods de luz de otros juegos:
   color de película de atardecer (más contraste, oro en los tonos medios) y viñeta suave en los bordes.
   Va por CSS sobre el lienzo: no añade pasadas de dibujo ni toca la luz ni la gradación de js/gfx/campo-mando.js.
   APAGADO por defecto (acuerdo con Batallas: la Radeon 520 ya va al límite). Se enciende con Embellecer.poner(true) o desde el Taller (F2):
   el lienzo lleva data-taller="embellecer". Se recuerda en localStorage («aqvila-embellecer»). */
const CLAVE = 'aqvila-embellecer';
const FILTRO = 'contrast(1.16) saturate(1.24) sepia(0.22) brightness(1.03)';   /* 2b: más fuerte (la 2a casi no se notaba; cuesta ~1 fps) */
let lienzo = null, velo = null, encendido = false;
const leer = () => { try { return localStorage.getItem(CLAVE) === '1'; } catch (e) { return false; } };
const guardar = v => { try { localStorage.setItem(CLAVE, v ? '1' : '0'); } catch (e) { /* sin almacenamiento */ } };
function aplicar() {
  if (!lienzo) return;
  lienzo.style.filter = encendido ? FILTRO : '';
  if (velo) velo.hidden = !encendido;
}
export function montar(c) {
  lienzo = c; c.dataset.taller = 'embellecer';
  const padre = c.parentElement;
  if (padre && !velo) {
    velo = document.createElement('div'); velo.className = 'embellecer-velo'; velo.setAttribute('aria-hidden', 'true');
    velo.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse at 78% -5%,rgba(255,178,92,.20),transparent 55%),radial-gradient(ellipse at 50% 50%,transparent 42%,rgba(30,12,4,.62) 100%)';
    if (getComputedStyle(padre).position === 'static') padre.style.position = 'relative';
    c.insertAdjacentElement('afterend', velo);
  }
  encendido = leer(); aplicar();
  return api;
}
export function poner(v) { encendido = !!v; guardar(encendido); aplicar(); return encendido; }
export const esta = () => encendido;
const api = { montar, poner, esta };
if (typeof window !== 'undefined') window.Embellecer = api;
export default api;
