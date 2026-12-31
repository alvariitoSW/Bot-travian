// El cuerpo, sin barras ni números: sed, hambre, frío, sueño y ropa mojada, de 0 (bien) a 1 (no puede más). Solo cuentas: no dibuja, no suena y corre en Node.
//   const V=cuerpo(E)                 E.vida con lo que falte por defecto (una partida vieja se abre igual)
//   vive(V,dt,A)                      un rato despierto. A = {anda 0…1, corre, fuego 0…1, techo 0…1, viento 0…1, agua 0…1, noche, sol 0…1}  → 'cae' si no puede más
//   parte(V)                          empieza otra parte del día (la mañana o la noche)
//   come(V,k,grande) · bebe(V)        lo que se lleva a la boca
//   duerme(V,{techo,fuego,viento})    la noche entera → {bien 0…1, frio}
//   desploma(V)                       se le nubla la vista; despierta al amanecer, peor. Nunca muere
//   signos(V) → {aliento,paso,tirita,tiembla,vista,tripas,jadeo}   lo que se le nota, y nada más que eso
//   abrigo({firme,abre,mar}) → {techo,viento}     lo que tapa un refugio: abre y mar, hacia dónde mira la boca y de dónde viene el viento (rumbos)
//   firmeza(vu,ti) → 0…1              lo que aguanta una unión del refugio · noche(at,viento) → lo que afloja en una noche
// Lento y perdonando: lo que pide una parte del día tiene tope, así que entretenerse no mata; lo que cuenta es cuántos días pasan sin beber, sin comer o al raso.
const {min,max,exp,cos,abs}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const DE={sed:.10,hambre:.14,frio:0,sueno:.08,mojado:0,flojo:0,dias:0,caidas:0,g:0,c:0,grande:0};
/** lo más que se gasta en una parte del día, y lo que tarda en gastarse (segundos) */
export const GASTO={dia:{sed:.150,hambre:.105,T:620},noche:{sed:.045,hambre:.045,T:300},duerme:{sed:.105,hambre:.075}};
/** sin haber bebido, el aliento dura cinco de cada siete: la misma regla de día (dia.js) que de noche (cap-noche.js) */
export const SECO=5/7;
/** lo que quita cada bocado */
export const COME={pez:.30,asado:.62,datiles:.34,erizo:.20};
export const cuerpo=E=>{const V=E.vida??={};for(const k in DE)if(typeof V[k]!=='number'||!isFinite(V[k]))V[k]=DE[k];return V};
export const parte=V=>{V.g=0;V.c=0};
const sube=(V,k,d)=>{V[k]=cl(V[k]+d)};
export function vive(V,dt,{anda=0,corre=false,fuego=0,techo=0,viento=.3,agua=0,noche=false,sol=noche?0:1}={}){const G=noche?GASTO.noche:GASTO.dia,g0=V.g;V.g+=(1-V.g)*(1-exp(-dt/G.T));const d=V.g-g0;sube(V,'sed',G.sed*d);sube(V,'hambre',G.hambre*d);
 // correr cansa y da sed, también con tope
 if(corre&&V.c<1){const q=min(1-V.c,dt/150);V.c+=q;sube(V,'sed',.05*q);sube(V,'hambre',.03*q)}
 sube(V,'sueno',dt*(noche?.00055:.00022)*(1-.7*V.sueno));
 // la ropa: el agua la cala enseguida; la secan el fuego, el sol y el viento
 if(agua>.02)V.mojado=max(V.mojado,min(1,V.mojado+dt*.5*agua+.02),cl(agua*1.3));else V.mojado=max(0,V.mojado-dt*(.0035*sol+.022*fuego*fuego+.0015*viento+.0006));
 // el frío va hacia donde lo lleva el sitio en que está. Al lado del fuego se pasa pronto; coger frío es más lento
 const m=helada({fuego,techo,viento,noche,sol,mojado:V.mojado,anda});V.frio+=(m-V.frio)*(1-exp(-dt/(m<V.frio?(fuego>.3?26:75):95)));V.frio=cl(V.frio);
 V.flojo=max(0,V.flojo-dt/900);
 return V.sed>=1||V.hambre>=1||V.frio>=.995?'cae':null}
/** el frío que hace en un sitio, 0…1 */
export const helada=({fuego=0,techo=0,viento=.3,noche=false,sol=1,mojado=0,anda=0}={})=>cl((noche?.58:.10*(1-sol))+.26*viento*(1-techo)*(noche?1:.35)+mojado*(noche?.42:.22)*(.6+.4*viento*(1-techo))-.10*anda-.16*techo*(noche?1:0)-.95*fuego);
export const come=(V,k,grande=false)=>{const q=(COME[k]??.15)*(grande?1.7:1);V.hambre=max(0,V.hambre-q);if(k==='datiles'||k==='erizo')V.sed=max(0,V.sed-.05);return q};
export const bebe=V=>{V.sed=0};
/** la noche entera. bien = lo que se descansa: a cubierto y con fuego, todo; al raso y helado, la mitad y se levanta tiritando */
export function duerme(V,{techo=0,fuego=0,viento=.4}={}){const h=helada({fuego:fuego*(.45+.35*techo),/* al raso el fuego se lo come el viento */techo,viento:viento*1.15,noche:true,mojado:V.mojado*.6}),bien=cl(1.12-h*.95-.25*max(V.sed,V.hambre));sube(V,'sed',GASTO.duerme.sed);sube(V,'hambre',GASTO.duerme.hambre*(1+.35*h));V.sueno=max(0,V.sueno-.35-.75*bien);V.frio=cl(lp_(V.frio,h,.85));V.mojado*=fuego>.3?.1:.45;V.flojo=max(V.flojo*.4,cl(.75-bien));V.dias++;parte(V);return{bien,frio:h}}
const lp_=(a,b,t)=>a+(b-a)*t;
export const desploma=V=>{V.sed=min(V.sed,.62);V.hambre=min(V.hambre,.66);V.frio=.48;V.sueno=.35;V.mojado*=.5;V.flojo=1;V.caidas++;V.dias++;parte(V);return V};
/** lo mal que está, 0…1: lo peor de lo suyo, y algo de lo demás */
export const mal=V=>{const L=[V.sed,V.hambre,V.frio,V.sueno*.8].sort((a,b)=>b-a);return cl(L[0]*.8+L[1]*.25+L[2]*.1)};
/** lo que se le nota. Hasta la mitad, casi nada */
export function signos(V){const se=ss(.45,.95,V.sed),ha=ss(.50,.95,V.hambre),fr=ss(.38,.85,V.frio),su=ss(.60,1,V.sueno);return{
 /** el aliento se oye y mueve los hombros */aliento:cl(.55*se+.30*ha+.35*fr+.45*V.flojo),/** lo que anda, de 1 a 0,74 */paso:1-.26*cl(.45*se+.40*ha+.35*su+.30*fr+.55*V.flojo),/** puede esprintar */fuelle:cl(1-.8*max(se,ha,V.flojo)),
 tirita:fr,/** las manos, al atar */tiembla:cl(ss(.30,.85,V.frio)*.85+.30*ha),/** se le cierra la vista por los bordes */vista:cl(.75*ss(.62,1,max(V.sed,V.hambre))+.55*ss(.70,1,V.frio)+.45*su),/** cada cuántos segundos suenan las tripas, o nada */tripas:V.hambre>.48?75-50*ss(.48,.95,V.hambre):0}}
// ---------- el refugio, en cuentas ----------
/** una unión: vueltas y tirón. Con tres vueltas flojas se tiene en pie; con ocho bien apretadas no la mueve nada */
export const firmeza=(vu,ti)=>cl(ss(.8,8.5,vu)*(.45+.55*ti)+.05*min(vu,2));
export function abrigo({firme=1,abre=0,mar=0}={}){const cara=ss(-.25,.95,cos(abre-mar));return{techo:cl((.92-.30*cara)*(.55+.45*firme)),viento:cl(.10+.62*cara+.22*(1-firme)),cara}}
/** una noche de viento: lo flojo se afloja más. Devuelve la unión como amanece; si vu baja de 1, se ha soltado */
export const noche=(at,viento=.5)=>{const f=firmeza(at.vu,at.ti),q=viento*(1-f)**1.6;return{vu:max(0,at.vu-2.2*q),ti:cl(at.ti-.5*q)}};
