/* ARTE · Embellecer (usuario, 11/12: «mods de embellecimiento»). Un retoque de la imagen ya dibujada, como los mods de luz de otros juegos:
   color de película de atardecer (más contraste, oro en los tonos medios) y viñeta suave en los bordes.
   Va por CSS sobre el lienzo: no añade pasadas de dibujo ni toca la luz ni la gradación de js/gfx/campo-mando.js.
   APAGADO por defecto (acuerdo con Batallas: la Radeon 520 ya va al límite). Se enciende con Embellecer.poner(true) o desde el Taller (F2):
   el lienzo lleva data-taller="embellecer". Se recuerda en localStorage («aqvila-embellecer»). */
const CLAVE = 'aqvila-embellecer';
const FILTRO = 'contrast(1.08) saturate(1.12) sepia(0.12) brightness(1.02)';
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
    velo.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(40,18,6,.38) 100%)';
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
