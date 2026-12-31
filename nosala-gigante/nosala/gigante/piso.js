// LO QUE SE PISA en el gigante: varias alturas sobre el mismo punto. Sale de las mismas mallas que se dibujan (el horno está en el taller: ideas/gigante_uno/escribe.js). Sin pantalla.
//   const P=await abrePiso(lee,{suelo:(x,z)=>altura del terreno});  P.alt(x,z,y)  P.choca(x,z,y,r)  P.techo(x,z,y)
// La regla es una sola: donde no hay suelo a tu altura, no se pasa. Vale igual para una pared, una barandilla o el vacío, así que nadie se cae de sesenta metros por un mal paso.
import {infla} from '../trozo.js';
const {floor,min,max,hypot}=Math;
export const SUBE=.45,BAJA=.62; // lo que se sube de un paso · hasta dónde se busca suelo por debajo al chocar
export async function abrePiso(lee,{suelo=null,abre=infla,archivo='gigante-piso.bin'}={}){
 const t=await abre(new Uint8Array(await lee(archivo))),dv=new DataView(t.buffer,t.byteOffset),l=dv.getUint32(0,true),I=JSON.parse(new TextDecoder().decode(t.subarray(4,4+l))),{x0,z0,nx,nz,e,n}=I;
 let o=4+l;const C=t.subarray(o,o+=nx*nz),B=t.subarray(o,o+=nx*nz),lo=t.subarray(o,o+=n),hi=t.subarray(o,o+=n),K=t.subarray(o,o+=n),D=new Uint32Array(nx*nz+1),H=new Float32Array(n);
 for(let i=0;i<nx*nz;i++)D[i+1]=D[i]+C[i];for(let i=0;i<n;i++)H[i]=(lo[i]|hi[i]<<8)*.005-5;
 /** el tramo de suelo más alto de una casilla por debajo de tope, y no más hondo que fondo; −1 si no hay */
 const busca=(i,j,tope,fondo)=>{if(i<0||j<0||i>=nx||j>=nz)return-1;const c=j*nx+i;let b=-1;for(let k=D[c];k<D[c+1];k++)if(H[k]<=tope&&H[k]>=fondo&&(b<0||H[k]>H[b]))b=k;return b};
 const P={info:I,caja:[x0,z0,x0+nx*e,z0+nz*e],
  /** ¿hay algo de la obra en esta columna? Para no preguntar lejos de ella */dentro:(x,z,m=0)=>x>x0-m&&z>z0-m&&x<x0+nx*e+m&&z<z0+nz*e+m,
  /** altura pisable más alta por debajo de y + 0,45; sin obra ahí, la del terreno si se dio, o null */
  alt(x,z,y){const a=(x-x0)/e-.5,b=(z-z0)/e-.5,i=floor(a),j=floor(b),f=a-i,g=b-j;let s=0,w=0,m=-1;const k0=busca(floor(a+.5),floor(b+.5),y+SUBE,-9);if(k0>=0)m=H[k0];
   if(m>-1e8&&k0>=0){for(let q=0;q<4;q++){const u=q&1,v=q>>1,k=busca(i+u,j+v,min(y+SUBE,m)+.4,m-.4),p=(u?f:1-f)*(v?g:1-g);if(k>=0){s+=H[k]*p;w+=p}}m=w>.01?s/w:m}
   const h=suelo?suelo(x,z):null;if(k0<0)return h!=null&&h<=y+SUBE?h:h;return h!=null&&h>m&&h<=y+SUBE?h:m},
  /** solo la obra, sin terreno: null si aquí no hay */obra(x,z,y){const k=busca(floor((x-x0)/e),floor((z-z0)/e),y+SUBE,-9);return k<0?null:H[k]},
  /** metros libres sobre los pies (6 = cielo abierto) */techo(x,z,y){const k=busca(floor((x-x0)/e),floor((z-z0)/e),y+SUBE,y-BAJA);return k<0?6:K[k]*.05},
  /** ¿se puede estar en esta casilla con los pies a la altura y? */libre(i,j,y){if(busca(i,j,y+SUBE,y-BAJA)>=0)return true;const x=x0+(i+.5)*e,z=z0+(j+.5)*e,h=suelo?suelo(x,z):-99;if(h<y-BAJA||h>y+SUBE*1.6)return false;return i<0||j<0||i>=nx||j>=nz||!B[j*nx+i]},
  /** saca un cuerpo de radio r de paredes, barandas y vacío. Devuelve {x,z,toca} */
  choca(x,z,y,r=.28){let toca=false;if(!P.dentro(x,z,1))return{x,z,toca};for(let v=0;v<4;v++){let mx=0,mz=0,p=0;const a=floor((x-r-x0)/e),b=floor((x+r-x0)/e),c=floor((z-r-z0)/e),d=floor((z+r-z0)/e);
    for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){if(P.libre(i,j,y))continue;const cx=x0+i*e,cz=z0+j*e,qx=max(cx,min(cx+e,x)),qz=max(cz,min(cz+e,z));let dx=x-qx,dz=z-qz,l=hypot(dx,dz);
     if(l>=r)continue;if(l<1e-5){dx=x-(cx+e/2);dz=z-(cz+e/2);l=hypot(dx,dz)||1;dx/=l;dz/=l;l=-e/2}else{dx/=l;dz/=l}const q=r-l;if(q>p){p=q;mx=dx*q;mz=dz*q}}
    if(p<1e-4)break;toca=true;x+=mx;z+=mz}return{x,z,toca}}};
 return P}
