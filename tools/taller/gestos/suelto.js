// Lo que hace falta para que el soldado trepe, cuelgue o nade con el banco de siempre (mov.js), sin tocarlo: el cuerpo donde diga el gesto, sin buscar suelo.
import {qmul} from '/nosala/cuerpo.js';
/** en vez de c.asienta(): coloca el cuerpo c a la altura y (la del suelo, el borde o el agua a la que se refiere el gesto) */
export function suelto(c,y,retoca){c.ys=c.y=y;if(retoca)retoca(c.L,c);const L=c.L,g=L.slice(0,4),s=Math.sin(c.g),k=Math.cos(c.g);qmul(L,0,[0,Math.sin(c.g/2),0,Math.cos(c.g/2)],0,L,0);c.E.fk(L,c.ox*k+c.oz*s,c.oy,-c.ox*s+c.oz*k,c.G,c.X);for(let i=0;i<4;i++)L[i]=g[i];for(const p of c.pies){p.on=-1;p.ult=null}return c}
/** lo que ha subido la figura desde que empezó a trepar: q = ficha del gesto (ges.g.trepa), t = segundos desde el principio */
export function altura(q,t){const T=q.n/30,n=Math.floor(t/T),f=(t-n*T)*30,i=Math.floor(f),a=q.y[i]??0,b=i+1<q.n?q.y[i+1]:q.sube;return n*q.sube+a+(b-a)*(f-i)}
