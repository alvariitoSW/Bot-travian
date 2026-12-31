// Articulaciones de verdad para cualquier cuerpo con huesos: el hueso no se dobla, dobla la juntura. Entre dos huesos va una pieza de más que gira la mitad, así la carne no se aplasta ni se estira como goma.
// No sabe de quién es el cuerpo: le bastan los nombres y el sitio de los huesos. Sin dibujar: vale en Node.
//   const Y=coyunturas(huesos, juntas, base)   → {n, reparte(P,I,W), paso(Z)}.  base = primer sitio libre de la tabla de matrices (3 filas de 4 por hueso)
//   reparte: una vez, cambia los pesos I,W (4 por punto).  paso: en cada cuadro, escribe en Z las matrices de las piezas de más
const ss=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
/** [juntura, hueso de antes, hueso de después, grupo de antes, grupo de después, dónde empieza y acaba de doblar (metros a lo largo del hueso; null = el reparto que ya traía)] */
const DE=l=>[
 ['wrist.'+l,'lowerarm02.'+l,'wrist.'+l,/^lowerarm/,/^(wrist|finger)/,[-.014,.024]],
 ['lowerarm01.'+l,'upperarm02.'+l,'lowerarm01.'+l,/^upperarm/,/^lowerarm/,null],
 ['upperarm01.'+l,'clavicle.'+l,'upperarm01.'+l,/^(clavicle|shoulder|spine)/,/^upperarm/,null],
 ['lowerleg01.'+l,'upperleg02.'+l,'lowerleg01.'+l,/^upperleg/,/^lowerleg/,null]];
const aQ=(Z,m,q)=>{const n=k=>Math.hypot(Z[m+k],Z[m+4+k],Z[m+8+k])||1,x=n(0),y=n(1),z=n(2),a=Z[m]/x,b=Z[m+1]/y,c=Z[m+2]/z,d=Z[m+4]/x,e=Z[m+5]/y,f=Z[m+6]/z,g=Z[m+8]/x,h=Z[m+9]/y,i=Z[m+10]/z,t=a+e+i;let s;
 if(t>0){s=Math.sqrt(t+1)*2;q[3]=s/4;q[0]=(h-f)/s;q[1]=(c-g)/s;q[2]=(d-b)/s}else if(a>e&&a>i){s=Math.sqrt(1+a-e-i)*2;q[3]=(h-f)/s;q[0]=s/4;q[1]=(b+d)/s;q[2]=(c+g)/s}else if(e>i){s=Math.sqrt(1+e-a-i)*2;q[3]=(c-g)/s;q[0]=(b+d)/s;q[1]=s/4;q[2]=(f+h)/s}else{s=Math.sqrt(1+i-a-e)*2;q[3]=(d-b)/s;q[0]=(c+g)/s;q[1]=(f+h)/s;q[2]=s/4}q[4]=x;q[5]=y;q[6]=z};
export function coyunturas(huesos,juntas,base){const L=[];for(const l of'LR')for(const[j,a,b,ga,gb,tr]of DE(l)){const A=huesos.indexOf(a),B=huesos.indexOf(b);if(A<0||B<0||!juntas[j])continue;const de=g=>huesos.map((h,i)=>g.test(h)&&(h.endsWith('.'+l)||!/\.[LR]$/.test(h)||/^finger/.test(h)&&h.endsWith(l))?i:-1).filter(i=>i>=0);L.push({j,A,B,c:juntas[j],ga:new Set(de(ga)),gb:new Set(de(gb)),tr,eje:juntas[j+'>'],k:base+L.length})}
 const qa=new Float64Array(7),qb=new Float64Array(7);
 return{n:L.length,L,reparte(P,I,W){const N=I.length/4,m=new Map();for(let i=0;i<N;i++){let toca=false;m.clear();for(let c=0;c<4;c++)if(W[i*4+c])m.set(I[i*4+c],(m.get(I[i*4+c])||0)+W[i*4+c]/255);
   for(const y of L){let a=0,b=0;for(const[h,w]of m){if(y.ga.has(h))a+=w;else if(y.gb.has(h))b+=w}const t=a+b;let f=t>0?b/t:0;
    if(y.tr){/* la juntura manda por su sitio, no por lo que traía */const s=(P[i*3]-y.c[0])*y.eje[0]+(P[i*3+1]-y.c[1])*y.eje[1]+(P[i*3+2]-y.c[2])*y.eje[2];if(t<.5||s<-.10||s>.06&&f>.98)continue;f=ss((s-y.tr[0])/(y.tr[1]-y.tr[0]))}
    if(f<.004&&b<.004||f>.996&&a<.004)continue;toca=true;const me=2*Math.min(f,1-f),na=f<.5?1-2*f:0,nb=f<.5?0:2*f-1;for(const[h,w]of m){if(y.ga.has(h))m.set(h,a>0?w/a*na*t:0);else if(y.gb.has(h))m.set(h,b>0?w/b*nb*t:0)}if(a<=0&&na)m.set(y.A,na*t);if(b<=0&&nb)m.set(y.B,nb*t);if(me)m.set(y.k,me*t);}
   if(!toca)continue;const o=[...m].filter(x=>x[1]>.002).sort((p,q)=>q[1]-p[1]).slice(0,4),su=o.reduce((s,x)=>s+x[1],0);let r=255;for(let c=3;c>0;c--){const x=o[c],w=x?Math.round(x[1]/su*255):0;I[i*4+c]=x?x[0]:0;W[i*4+c]=w;r-=w}I[i*4]=o[0][0];W[i*4]=r}},
  paso(Z){for(const y of L){const a=y.A*12,b=y.B*12,o=y.k*12;aQ(Z,a,qa);aQ(Z,b,qb);let d=0;for(let i=0;i<4;i++)d+=qa[i]*qb[i];const s=d<0?-1:1;let x=qa[0]+qb[0]*s,u=qa[1]+qb[1]*s,z=qa[2]+qb[2]*s,w=qa[3]+qb[3]*s;const n=Math.hypot(x,u,z,w)||1;x/=n;u/=n;z/=n;w/=n;const e0=(qa[4]+qb[4])/2,e1=(qa[5]+qb[5])/2,e2=(qa[6]+qb[6])/2;
    Z[o]=(1-2*(u*u+z*z))*e0;Z[o+1]=2*(x*u-z*w)*e1;Z[o+2]=2*(x*z+u*w)*e2;Z[o+4]=2*(x*u+z*w)*e0;Z[o+5]=(1-2*(x*x+z*z))*e1;Z[o+6]=2*(u*z-x*w)*e2;Z[o+8]=2*(x*z-u*w)*e0;Z[o+9]=2*(u*z+x*w)*e1;Z[o+10]=(1-2*(x*x+u*u))*e2;
    const[c0,c1,c2]=y.c;for(let r=0;r<3;r++){const q=o+r*4,pa=Z[a+r*4]*c0+Z[a+r*4+1]*c1+Z[a+r*4+2]*c2+Z[a+r*4+3],pb=Z[b+r*4]*c0+Z[b+r*4+1]*c1+Z[b+r*4+2]*c2+Z[b+r*4+3];Z[q+3]=(pa+pb)/2-(Z[q]*c0+Z[q+1]*c1+Z[q+2]*c2)}}}}}
/** dónde está cada juntura, y hacia dónde sigue la muñeca. juntas = las 21 de mov.json, J = su orden, manos = las de piel.json o las del propio cuerpo */
export function sitios(juntas,J){const o={},p=n=>juntas[J[n]];for(const l of'LR'){for(const n of['wrist','lowerarm01','upperarm01','lowerleg01'])o[n+'.'+l]=p(n+'.'+l);const a=p('lowerarm01.'+l),b=p('wrist.'+l),d=[0,1,2].map(i=>b[i]-a[i]),k=Math.hypot(...d);o['wrist.'+l+'>']=d.map(x=>x/k);}return o}
