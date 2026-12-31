// Lo que se ve mientras se espera: nunca negro mudo ni una barra. Agua negra con brillos, un fuego en la oscuridad, hierba contra el poniente o lluvia (el estilo está en nosala.html).
// Lo mueve el navegador por su cuenta, así que no se para aunque el juego esté ocupado. Aquí se pinta el ruido con el que se hacen, y se pone y se quita.
const {min,max,floor,abs,random}=Math,ahora=()=>performance.now();
/** loseta de ruido que casa por los bordes. filo=[r,g,b]: venas finas de ese color, como la luz en el agua, sobre nada; si no, manchas grises */
const losa=filo=>{const N=160,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),d=x.createImageData(N,N),s=t=>t*t*(3-2*t),R=[5,10,20].map(k=>({k,g:Float32Array.from({length:k*k},random)}));
 const ru=(i,j)=>{let n=0,p=.58;for(const{k,g}of R){const u=i/N*k,v=j/N*k,a=floor(u),b=floor(v),e=s(u-a),f=s(v-b),a1=(a+1)%k,b1=(b+1)%k;n+=p*((g[b*k+a]*(1-e)+g[b*k+a1]*e)*(1-f)+(g[b1*k+a]*(1-e)+g[b1*k+a1]*e)*f);p*=.5}return n};
 for(let j=0,q=0;j<N;j++)for(let i=0;i<N;i++,q+=4){const n=ru(i,j),/* las venas, rotas a trechos: si no, parece una red */v=filo?255*max(0,1-abs(n-.5)*6.5)**1.5*s(max(0,min(1,(ru(j,(i+70)%N)-.40)/.20))):255*s(max(0,min(1,(n-.24)/.50)));if(filo){d.data[q]=filo[0];d.data[q+1]=filo[1];d.data[q+2]=filo[2];d.data[q+3]=v}else{d.data[q]=d.data[q+1]=d.data[q+2]=v;d.data[q+3]=255}}x.putImageData(d,0,0);return`url(${c.toDataURL()})`};
/** hierba alta, en sombra, que casa por los lados */
const hierba=()=>{const W=720,H=360,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle=x.strokeStyle='#0c0806';for(let i=0;i<150;i++){const a=random()*W,h=H*(.34+.62*random()**1.7),d=(random()-.2)*h*.42,w=1.6+random()*2.6,es=random()<.22;for(const o of[-W,0,W]){const b=a+o,px=b+d*.25,py=H-h*.62,tx=b+d,ty=H-h;x.beginPath();x.moveTo(b-w,H);x.quadraticCurveTo(px-w*.6,py,tx,ty);x.quadraticCurveTo(px+w*.6,py,b+w,H);x.fill();if(es)for(let k=0;k<7;k++){const u=k/7*.2,ex=tx-d*u*1.2,ey=ty+h*u;x.beginPath();x.ellipse(ex+(k&1?3:-3),ey,1.9,5.6,(k&1?.5:-.5)+.3,0,7);x.fill()}}}return`url(${c.toDataURL()})`};
/** a qué suena cada una, para so.ambiente(…) */
const RUIDO={agua:{mar:.72,viento:.12,fuego:0},fuego:{fuego:.75,viento:.2,mar:.12},hojas:{viento:.42,mar:.12,fuego:0,dia:.8},mar:{viento:.8,mar:.6,fuego:0}};
export function tapadera(el,p){let t=0,an=null,puesta=false,son=null,suena=false,hecha=false,solo=false;const T={
 /** tipo: agua, agua alba, fuego, hojas o mar. tras: ms hasta que asoma; si antes se abre el sitio, no llega a verse. Si ya está puesta, no hace nada */
 pon(tipo,texto,tras=0,foto=false){if(puesta)return;puesta=true;suena=false;/* si lo que tapa es la foto de la portada, aquí solo se pone el sonido */solo=foto;if(foto){son=RUIDO[tipo.split(' ')[0]];t=ahora()+tras;return}if(!hecha){hecha=true;el.style.setProperty('--br',losa([176,214,232]));el.style.setProperty('--bc',losa([255,200,158]));el.style.setProperty('--ma',losa(false));el.style.setProperty('--hi',hierba())}
  p.textContent=texto||'';el.className=tipo;son=RUIDO[tipo.split(' ')[0]];t=ahora()+tras;an?.cancel();el.hidden=false;an=el.animate([{opacity:0},{opacity:1}],{duration:tras?700:350,delay:tras,fill:'both',easing:'ease-out'})},
 /** ms que lleva a la vista; negativo si aún no ha asomado */
 visto:()=>puesta?ahora()-t:-1e9,
 /** en cada vuelta de la espera: que se oiga lo que se ve */
 oye(so){if(!puesta||!son||!so||ahora()<t-150||document.hidden)return;if(!suena){suena=true;so.sigue?.()}so.ambiente?.(son)},
 /** se deshace sobre la imagen ya hecha. Devuelve cuánto llevaba a la vista */
 quita(ya){const v=T.visto();if(!puesta)return v;puesta=false;if(solo){solo=false;return 0}const o=+getComputedStyle(el).opacity;an?.cancel();an=null;if(ya||v<=0||o<.02){el.hidden=true;return v}const b=an=el.animate([{opacity:o},{opacity:0}],{duration:650,fill:'both',easing:'ease-in-out'});b.onfinish=()=>{if(an===b){el.hidden=true;b.cancel();an=null}};return v}};return T}
