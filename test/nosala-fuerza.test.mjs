// La fluidez de Nosala: cada aparato acaba en un sitio en el que va suave, y no se pasa la partida subiendo y bajando.
import {talla,fuerza,RECIO} from '../nosala/fuerza.js';
let mal=0;const vale=(si,t)=>{console.log((si?'bien ':'MAL  ')+t);if(!si)mal++};
// un aparato de mentira: lo que tarda en dibujar crece con los puntos y con la hierba; la pantalla no pasa de 60
const juega=(ms540,T,det=.7)=>{const F=fuerza({...T,det}),L=[];let cambios=0,ult=0;for(let i=0;i<400;i++){const ms=ms540*((F.alto/540)**2*.7+.3*F.det/.7)*(1+.06*Math.sin(i*1.7)),m=Math.max(1/60,ms/1000);if(F.mira(m)){cambios++;ult=i}L.push(1/m)}return{F,cambios,ult,fps:L.slice(-50).reduce((a,b)=>a+b)/50}};
const G=talla('Mali-G720 MC8',true,1067),P=talla('Mali-G57 MC2',true,1067),O=talla('ANGLE (Intel, Intel(R) HD Graphics 620)',false,1080);
vale(RECIO.test('Mali-G720 MC8')&&!RECIO.test('Mali-G57 MC2')&&RECIO.test('Adreno (TM) 740')&&!RECIO.test('Adreno (TM) 619'),'distingue los móviles sobrados');
vale(G.calidad>.6&&G.base===720&&P.calidad===.5&&P.base===540,'al sobrado le da la isla entera; al justo, la ligera');
vale(talla('Mali-G720',true,600).techo===600,'nunca dibuja más puntos de los que tiene la pantalla');
{const r=juega(5,G);vale(r.F.alto===960&&r.fps>58,`un móvil sobrado sube hasta ${r.F.alto} líneas y va a ${r.fps|0}`)}
{const r=juega(9,G);vale(r.fps>=52&&r.cambios<14&&r.ult<150,`uno que casi llega se queda en ${r.F.alto} a ${r.fps|0}, y deja de cambiar (${r.cambios} cambios)`)}
{const r=juega(22,P);vale(r.fps>=36&&r.ult<200,`uno flojo baja a ${r.F.alto} líneas y va a ${r.fps|0} (${r.cambios} cambios)`)}
{const r=juega(12,O,.6);vale(r.fps>=36&&r.F.alto>=720&&r.ult<200,`el portátil se queda en ${r.F.alto} a ${r.fps|0}`)}
process.exit(mal?1:0);
