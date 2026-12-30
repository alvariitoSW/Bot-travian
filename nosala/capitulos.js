// Los capítulos de la primera parte, en orden. sitio(calidad) dice qué se carga; crea, qué se juega. «linea» se lee mientras carga.
import {loma} from './loma.js';import {tarde} from './cap-tarde.js';import {noche} from './cap-noche.js';
export const CAPS={
 tarde:{nombre:'La tarde',linea:'El camino sube a un árbol.',sitio:c=>loma({calidad:c,fuego:true}),crea:tarde},
 noche:{nombre:'La noche',linea:'',sitio:c=>loma({calidad:c,noche:true}),crea:noche}};
export const ORDEN=Object.keys(CAPS);
