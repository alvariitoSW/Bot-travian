// LO QUE SE APOYA EN LA ARENA: tinajas, tablas, cascotes y pies de palo del gigante. El taller los dejó sobre su propio terreno, y en el del juego algunos quedaban a un palmo del suelo.
// Aquí se busca cada pieza suelta en la malla ya cargada, se asienta un poco hundida y se le pinta en la arena la mancha de sombra de lo que pesa. No añade ni un dibujo.
//   asienta(g,{alt,obra,mancha}) → {piezas,bajadas}      g: lo que devuelve gigante(). Una sola vez, antes de As.tiende()
const {min,max,abs,hypot}=Math,ALTO=3.2,HOLGURA=.03;
/** trozos de malla que se tocan, solo de lo que hay a ras de playa. P(i) → [x,y,z]; I, los índices. → [{v:[puntos],a:[x0,y0,z0],b:[x1,y1,z1]}] */
export function piezas(P,n,I,vale){const pa=new Int32Array(n).fill(-1),K=new Map(),de=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i},Q=[];
 for(let i=0;i<n;i++){const p=P(i);if(!vale(p))continue;const k=p.map(v=>Math.round(v*80)).join();const o=K.get(k);pa[i]=o??i;if(o===undefined)K.set(k,i);Q.push(i)}
 for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i],I[i+1],I[i+2]];if(pa[a]<0||pa[b]<0||pa[c]<0)continue;const r=de(a);pa[de(b)]=r;pa[de(c)]=de(r)}
 const M=new Map();for(const i of Q){const r=de(i),p=P(i);let m=M.get(r);if(!m)M.set(r,m={v:[],a:[...p],b:[...p]});m.v.push(i);for(let k=0;k<3;k++){m.a[k]=min(m.a[k],p[k]);m.b[k]=max(m.b[k],p[k])}}
 /* las que se tocan son una sola: la boca de la tinaja no se queda arriba cuando baja la panza */let L=[...M.values()];for(let h=true;h;){h=false;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const s=L[i],t=L[j];if([0,1,2].every(k=>s.a[k]-HOLGURA<t.b[k]&&t.a[k]-HOLGURA<s.b[k])){s.v.push(...t.v);for(let k=0;k<3;k++){s.a[k]=min(s.a[k],t.a[k]);s.b[k]=max(s.b[k],t.b[k])}L.splice(j--,1);h=true}}}return L}
export function asienta(g,{alt,obra,mancha}){const O=g.un.uO.value,D=g.un.uD.value;let n=0,bajadas=0;const vistas=[];
 for(const c of g.cosas){if(c.t>1)continue;const A=c.g.attributes.aP,p=A.array,q=A.itemSize,P=i=>[O.x+p[i*q]/65535*D.x,O.y+p[i*q+1]/65535*D.y,O.z+p[i*q+2]/65535*D.z];
  for(const m of piezas(P,A.count,c.g.index.array,([x,y,z])=>y<4.4&&x>88&&x<150&&z>232&&z<284)){let hu=9,bx=0,bz=0,k=0,r=0;const y0=m.a[1];
   for(const i of m.v){const[x,y,z]=P(i);if(y>y0+.22)continue;hu=min(hu,y-alt(x,z));bx+=x;bz+=z;k++}bx/=k;bz/=k;if(hu>.6||hu<-1.2||alt(bx,bz)<-.5||obra(bx,bz)!=null)continue;for(const i of m.v){const[x,y,z]=P(i);if(y<y0+.35)r=max(r,hypot(x-bx,z-bz))}n++;
   const suelta=m.b[1]-m.a[1]<1.7;if(suelta&&hu>-.05){const d=hu+min(.10,(m.b[1]-m.a[1])*.22),e=Math.round(d/D.y*65535);for(const i of m.v)p[i*q+1]=max(0,p[i*q+1]-e);A.needsUpdate=true;bajadas++}
   /* cada talla repite las mismas piezas: una mancha por sitio */if(!vistas.some(v=>hypot(v[0]-bx,v[1]-bz)<.35)){vistas.push([bx,bz]);mancha(bx,bz,min(2.4,r*1.25+.55),suelta?.55:.62)}}}
 return{piezas:n,bajadas}}
