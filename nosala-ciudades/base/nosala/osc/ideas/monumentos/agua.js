// Los hilos de agua de la puerta: varias láminas finas cruzadas que se abren y se deshacen al caer. Las pinta el mismo sombreador que el agua de la ciudad india (caida, en ind.js).
/** H: [{p:[x,y,z] boca, w medio ancho, y1 agua de abajo, k semilla, sal:[x,z] hacia dónde sale}] → añade a PU.cae (11 números por punto) */
export const hilos=(HI,PU)=>{const C=PU.cae,I=PU.caeI,az=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5;return s-Math.floor(s)};
 const pan=(nx,ny,P,A)=>{const b=C.length/11;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)C.push(...P(i/nx,j/ny),...A(i/nx,j/ny));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=b+j*(nx+1)+i;I.push(q,q+1,q+nx+2,q,q+nx+2,q+nx+1)}};
 for(const o of HI){const[x,y,z]=o.p,h=y-o.y1,[sx,sz]=o.sal,W=o.w*2;
  for(let c=0;c<5;c++){const g=(c-2)*.55+az(o.k,c)*.3,ex=Math.cos(g),ez=Math.sin(g),dx=ex*sz+ez*sx,dz=-ex*sx+ez*sz,w=W*(c===2?1:.62),s=az(o.k,c+9),of=(az(o.k,c+20)-.5)*W*.7,al=.55+.35*az(o.k,c+30),fin=c%2?.72+.2*az(o.k,c+40):1;
   pan(4,22,(a,k)=>{const f=k*fin,u=(a-.5)*w*(1.25+.9*f)+of*(.5+f)+.09*Math.sin(f*9+s*20+a*2)*f;return[x+dx*u+sx*al*f,y-h*f*f,z+dz*u+sz*al*f]},(a,k)=>[a*w*(.42+.25*(c%2)),a,k*.90,1,w,h*.16,s,0])}
  const R=.9+W,cx=x+sx*.7,cz=z+sz*.7;for(const e of[1,1.7])pan(1,2,(a,k)=>[cx+sz*(a-.5)*R*2*e+sx*(k*2-1)*R*e,o.y1+.03+e*.005,cz-sx*(a-.5)*R*2*e+sz*(k*2-1)*R*e],(a,k)=>[a*R,a,k*2-1,2,R,3,az(o.k,50+e),0]);
  for(let c=0;c<3;c++){const g=c*1.05,ex=Math.cos(g),ez=Math.sin(g);pan(1,1,(a,k)=>[cx+ex*(a-.5)*(W+2.4),o.y1+k*(2.2+W*1.6),cz+ez*(a-.5)*(W+2.4)],(a,k)=>[a*2,a,k,3,W,3,az(o.k,60+c),0])}}};
