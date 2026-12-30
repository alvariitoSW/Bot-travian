// Hojas, plumas y flores pintadas a mano con el lienzo del navegador: ni una foto. Rojo = luz, verde = cuánto tapa.
import * as T from 'three';
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const dado=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
const tex=(c,o={})=>{const t=new T.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;Object.assign(t,o);return t};
// hoja de baniano: ancha, con punta; una mitad más clara que la otra
const hoja=(x,X,Y,L,A,g,l)=>{for(const k of[-1,1]){x.fillStyle=`rgb(${Math.round(255*Math.min(1,l*(k<0?1:.72)))},255,0)`;x.save();x.translate(X,Y);x.rotate(g);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(L*.18,k*A*.62,L*.66,k*A*.58,L,0);x.closePath();x.fill();x.restore()}};
/** cuatro ramilletes distintos en una lámina */
export function hojas(){const S=1024,[c,x]=lienzo(S,S),r=dado(77);x.fillStyle='#000';x.fillRect(0,0,S,S);for(let q=0;q<4;q++){const cx=(q%2+.5)*S/2,cy=((q>>1)+.5)*S/2;x.save();x.beginPath();x.rect((q%2)*S/2+3,(q>>1)*S/2+3,S/2-6,S/2-6);x.clip();const n=[74,62,84,54][q];
  for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r())*S*.185*(i<n*.25?1.12:1),L=S*(.052+.030*r());hoja(x,cx+Math.cos(a)*d*1.08,cy+Math.sin(a)*d*.86,L,L*.62,a+(r()-.5)*1.7+.35*Math.cos(a),.30+.70*(i/n)*(.55+.45*r()))}x.restore()}return tex(c)}
/** la pluma de plata: un huso de pelos que caen hacia un lado */
export function penacho(){const W=128,H=512,[c,x]=lienzo(W,H),r=dado(41);x.fillStyle='#000';x.fillRect(0,0,W,H);x.lineCap='round';
 for(let i=0;i<700;i++){const v=r()**.85,y=H*(1-.02-v*.94),an=W*.44*Math.sin(Math.PI*Math.min(1,.10+v*.93))**.75*(1-.25*v),k=r()<.5?-1:1,L=an*(.55+.5*r()),l=.45+.55*r();x.strokeStyle=`rgba(${Math.round(255*l)},255,0,${(.35+.4*r()).toFixed(2)})`;x.lineWidth=1.1+1.7*r();x.beginPath();x.moveTo(W/2,y);{const d=.5+1.3*r();x.quadraticCurveTo(W/2+k*L*(.25+.4*r()),y-L*d,W/2+k*L*(.7+.4*r()),y-L*(d+.2+.9*r()))};x.stroke()}
 x.strokeStyle='rgb(200,255,0)';x.lineWidth=3;x.beginPath();x.moveTo(W/2,H);x.lineTo(W/2,H*.12);x.stroke();return tex(c)}
/** Gloriosa superba: pétalos rizados hacia arriba, rojos con el borde amarillo; hojas finas */
export function lirio(){const W=512,H=512,[c,x]=lienzo(W,H),r=dado(9);x.lineCap='round';const mata=(X,fl)=>{const tallo=(a,b,e,f,w)=>{x.strokeStyle='#4d6426';x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+(e-a)*.15,b+(f-b)*.6,e,f);x.stroke()};
 for(const[a,b]of fl)tallo(X+(a-128)*.12,H,X+a-128,b,3.4);
 for(let i=0;i<46;i++){const y=H*(.98-.68*r()),k=r()<.5?-1:1,L=38+44*r(),a=-(.15+.95*r());x.fillStyle=['#5b7729','#43602a','#6d8433','#38521f'][(r()*4)|0];x.save();x.translate(X+k*3+(r()-.5)*26*(1-y/H+.3),y);x.scale(k,1);x.rotate(a);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(L*.4,-7,L,3);x.quadraticCurveTo(L*.4,7,0,0);x.fill();x.restore()}
 for(const[a0,b,s,t]of fl){const a=X+a0-128,pet=(g,L,w,at)=>{x.save();x.translate(a,b);x.rotate(g+t);const q=x.createLinearGradient(0,0,0,-L);q.addColorStop(0,'#f0a028');q.addColorStop(.20,at?'#a51f10':'#d8381a');q.addColorStop(.85,at?'#8e100c':'#c71c10');q.addColorStop(1,'#e0641e');const f=k=>{x.beginPath();x.moveTo(0,3);x.bezierCurveTo(w*k,-L*.12,w*1.2*k,-L*.45,w*.35*k,-L*.66);x.quadraticCurveTo(-w*.2*k,-L*.86,w*.3*k,-L);x.bezierCurveTo(-w*.9*k,-L*.8,-w*1.1*k,-L*.35,0,3);x.fill()};x.fillStyle='#e8942a';f(1.10);x.fillStyle=q;f(.96);x.restore()};
  for(const g of[-1.0,.95,-.12])pet(g+(r()-.5)*.3,62*s,12*s,1);for(const g of[-.55,.6,.15])pet(g+(r()-.5)*.3,70*s,11*s,0);x.strokeStyle='#8a9e3a';x.lineWidth=1.8;for(const g of[-1.9,-1.4,1.5,2.1]){x.beginPath();x.moveTo(a,b+2);x.lineTo(a+Math.sin(g)*30*s,b-Math.cos(g)*22*s+8);x.stroke()}}};
 mata(128,[[128,96,1,.1],[66,170,.85,-.35],[196,196,.8,.4],[92,262,.6,-.2]]);mata(384,[[150,120,.95,.3],[88,208,.9,-.3],[186,286,.55,.5]]);return tex(c,{premultiplyAlpha:true})}
/** la sombra larga del soldado: pies abajo, casco arriba */
export function silueta(){const W=64,H=128,[c,x]=lienzo(W,H);x.fillStyle='#000';x.fillRect(0,0,W,H);x.fillStyle='#f00';const el=(a,b,p,q,g=0)=>{x.beginPath();x.ellipse(a,b,p,q,g,0,7);x.fill()};el(27,106,3.6,22,.04);el(37,106,3.6,22,-.05);el(32,70,9,20);el(20,68,3.2,17,.22);el(44,68,3.2,17,-.22);x.beginPath();x.moveTo(25,42);x.lineTo(39,42);x.lineTo(45,104);x.lineTo(20,102);x.fill();el(32,28,5.4,8);el(32,21,2.4,8);return tex(c)}
