// Lo que se toca, contesta; y lo que quema, se respeta. Lo usan los capítulos que se andan (dia.js, partida.js, cap-alba.js).
import {ss} from './terreno.js';
const {hypot}=Math;
/** el fuego encendido no se pisa: su sitio, igual de día que de noche (x, z, radio, alto) */
export const HOGAR=(x,z)=>[x,z,.52,.9];
/** …y quien se le arrima andando va con tiento: por cuánto se multiplica su paso (1, el suyo). ox,oz: hacia dónde va */
export const tiento=(s,x,z,ox,oz)=>{const X=x-s.x,Z=z-s.z,d=hypot(X,Z)||1,l=hypot(ox,oz);return l<.05?1:1-.40*ss(1.95,1.2,d)*ss(.35,.8,(X*ox+Z*oz)/(d*l))};
