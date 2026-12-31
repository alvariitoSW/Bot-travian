// Escribir o dictar con el teclado del móvil sin perder de vista lo que se quiere cambiar.
// Al tocar el campo se esconde el menú y quedan dos cosas, arriba del todo: la imagen y la caja con «Enviar». El alto es el que deja libre el teclado.
// Unos navegadores encogen la página al abrirlo y otros lo ponen encima sin avisar: si a los 700 ms nada ha encogido, se da por hecho que tapa la mitad.
const $=i=>document.getElementById(i);
/** imagen(): dirección de la foto o fotograma de lo que se comenta · alSalir() */
export function teclado({imagen,alSalir=()=>{}}){const R=document.documentElement,B=document.body,t=$('tx'),dedo=()=>matchMedia('(pointer:coarse)').matches;let lleno=0,encogio=false,reloj=0,fuera=0;
 const alto=()=>Math.min(innerHeight,window.visualViewport?.height||1e5),dentro=()=>B.classList.contains('escribe'),pon=h=>R.style.setProperty('--libre',Math.round(h)+'px');
 const mide=()=>{if(!dentro()){lleno=Math.max(alto(),lleno&&innerWidth===ancho?lleno:0);ancho=innerWidth;return}const h=alto();if(h<lleno-110){encogio=true;pon(h)}else if(encogio)t.blur()};let ancho=innerWidth;
 const entra=()=>{clearTimeout(fuera);if(!dedo()||dentro())return;const h=alto();lleno=Math.max(lleno,h);encogio=h<lleno-110;const u=imagen(),i=$('mira');i.hidden=!u;if(u)i.querySelector('img').src=u;pon(encogio?h:lleno*.52);B.classList.add('escribe');scrollTo(0,0);clearTimeout(reloj);reloj=setTimeout(mide,700)};
 const sale=()=>{clearTimeout(fuera);fuera=setTimeout(()=>{if(document.activeElement===t)return;B.classList.remove('escribe');encogio=false;alSalir()},120)};
 t.addEventListener('focus',entra);t.addEventListener('blur',sale);addEventListener('resize',mide);window.visualViewport?.addEventListener('resize',mide);
 /* corrigiendo un punto: la hoja se queda en lo que deja libre el teclado, y lo que escribe, a la vista */const co=e=>e.target?.matches?.('.ptos textarea');document.addEventListener('focusin',e=>{if(!co(e)||!dedo())return;clearTimeout(fuera2);const m=()=>{const h=alto();pon(h<Math.max(lleno,innerHeight)-110?h:Math.max(lleno,h)*.55);e.target.scrollIntoView({block:'center'})};B.classList.add('corrige');m();for(const n of[350,800])setTimeout(()=>document.activeElement===e.target&&m(),n)});let fuera2=0;document.addEventListener('focusout',e=>{if(co(e))fuera2=setTimeout(()=>{B.classList.remove('corrige');alSalir()},120)});
 // tocar «Enviar» o «Hablar» no debe cerrar el teclado antes de que cuente el toque
 for(const b of['en','mi'])$(b).addEventListener('pointerdown',e=>e.preventDefault());$('mirax').onclick=()=>t.blur()}
