// Contacto vivo entre cuerpos y playa: cápsulas en el agua, ondas, estela, surco en la arena y mojado persistente en piel, túnica y capa.
import * as T from 'three';
import {J} from './cuerpo.js';
const {hypot,atan2,min,max,abs}=Math;

// añade mojado por vértice (aMoj) a la malla viva (visible) de la capa sin tocar capa.js ni motor.js
function enganchaCapa(cu){
 for(const o of cu.o.children){
  if(!o.isMesh||!o.visible||o.material?.customProgramCacheKey?.()!=='capa')continue;
  if(o.userData.conMoj)return o.userData.conMoj;
  const pos=o.geometry.attributes.position;if(!pos||pos.count<100)continue;
  const aMoj=new Float32Array(pos.count),att=new T.BufferAttribute(aMoj,1).setUsage(T.DynamicDrawUsage);
  o.geometry.setAttribute('aMoj',att);
  const m=o.material,f0=m.onBeforeCompile,k0=m.customProgramCacheKey?.()||'capa';
  m.onBeforeCompile=(s,r)=>{
   f0.call(m,s,r);
   s.vertexShader=s.vertexShader
    .replace('#include <common>','#include <common>\nattribute float aMoj;varying float vMojC;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvMojC=aMoj;');
   s.fragmentShader=s.fragmentShader
    .replace('#include <common>','#include <common>\nvarying float vMojC;')
    .replace('#include <color_fragment>','#include <color_fragment>\nif(vMojC>.001){float mC=smoothstep(.04,.90,vMojC+(lP(vH*4.)-.5)*.22);float borC=smoothstep(.02,.32,mC)*smoothstep(.86,.32,mC);diffuseColor.rgb*=mix(vec3(1.),vec3(.46,.30,.27),mC)*(1.-.10*borC);}')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vMojC>.001){roughnessFactor=mix(roughnessFactor,.68,smoothstep(.04,.90,vMojC));}')
    .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(vMojC>.001){float mC=smoothstep(.04,.90,vMojC);material.specularColor*=mix(1.,.86,mC);material.specularF90=mix(material.specularF90,.38,mC);}');
  };
  m.customProgramCacheKey=()=>k0+'-moj';
  m.needsUpdate=true;
  o.userData.conMoj={o,aMoj,att,pos};
  return o.userData.conMoj;
 }
 return null;
}

// centro en reposo de los 36 huesos del personaje a partir de cu.malla (sirve para el cuerpo viejo y el nuevo)
function centrosHuesos(cu){
 const S=Array.from({length:36},()=>[0,0,0,0]);
 const m=cu.malla;
 if(m&&m.p&&m.i&&m.w){
  const n=m.p.length/3;
  for(let v=0;v<n;v++){
   const px=m.p[v*3],py=m.p[v*3+1],pz=m.p[v*3+2];
   for(let k=0;k<4;k++){
    const w=m.w[v*4+k];if(w<.05)continue;
    let b=m.i[v*4+k]|0;
    if(b>=67)b=12;else if(b===66)b=6;else if(b>=51)b=31;else if(b>=36)b=24;
    if(b>=0&&b<36){S[b][0]+=px*w;S[b][1]+=py*w;S[b][2]+=pz*w;S[b][3]+=w}
   }
  }
 }
 // si algún hueso interno (p.ej. spine04/neck02) no tiene vértices directos, hereda su vecino
 const R=Array.from({length:36},(_,b)=>S[b][3]>1e-4?[S[b][0]/S[b][3],S[b][1]/S[b][3],S[b][2]/S[b][3]]:null);
 for(let b=0;b<36;b++)if(!R[b])R[b]=R[max(0,b-1)]||[0,.9,0];
 return R;
}

export function aguaContacto({M,b,s,cu,K,A}){
 const alt=M.alt,rest=centrosHuesos(cu),prev=Array.from({length:6},()=>[0,0,0,false]);
 const p0=new T.Vector3(),p1=new T.Vector3(),p2=new T.Vector3(),p3=new T.Vector3(),p4=new T.Vector3();
 let capaMoj=null,tEst=0,iEst=0,tSur=0,pH=[0,0],pC=[0,0],yaCae=false,tArr=0,yaSur=false;

 const jt=k=>{const c=s.c,i=J[k]*3;return[c.x+c.X[i],c.ys+c.X[i+1],c.z+c.X[i+2]]};

 const limpia=()=>{
  const mojH=M.vestuario?.piel?.un?.mojH?.value;
  if(mojH)mojH.fill(0);
  if(capaMoj){capaMoj.aMoj.fill(0);capaMoj.att.needsUpdate=true}
  const ac=K.aguaContacto;
  if(ac){
   for(const v of ac.uCapA.value)v.set(0,-99,0,0);
   for(const v of ac.uCapB.value)v.set(0,-99,0,0);
   for(const v of ac.uEst.value)v.set(0,0,-99,0);
   ac.uCapBB?.value.set(0,0,0,0);
  }
  for(const p of prev)p[3]=false;
  tEst=0;iEst=0;tSur=0;yaCae=false;tArr=0;yaSur=false;
 };

 const ponCap=(idx,ax,ay,az,bx,by,bz,r,dt)=>{
  const ac=K.aguaContacto;if(!ac||idx>=ac.uCapA.value.length)return 0;
  const mx=(ax+bx)*.5,my=(ay+by)*.5,mz=(az+bz)*.5,pr=prev[idx];
  let vel=0;
  if(pr[3]&&dt>1e-4)vel=min(1,hypot(mx-pr[0],my-pr[1],mz-pr[2])/(dt*2.2));
  pr[0]=mx;pr[1]=my;pr[2]=mz;pr[3]=true;
  ac.uCapA.value[idx].set(ax,ay,az,r);
  ac.uCapB.value[idx].set(bx,by,bz,vel);
  return vel;
 };

 const paso=(dt,Z)=>{
  if(dt<=0)return;
  const tv=M.U?.t?.value??0,c=s.c,Mz=cu.Mz,ox=cu.o.position.x,oy=cu.o.position.y,oz=cu.o.position.z;

  // 1) 6 cápsulas de contacto con el agua: tronco+piernas, brazo L, brazo R + cabeza, pecho-panza y cola del cocodrilo
  const root=jt('root'),neck=jt('neck01'),uAL=jt('upperarm01.L'),wL=jt('wrist.L'),uAR=jt('upperarm01.R'),wR=jt('wrist.R'),fL=jt('foot.L'),fR=jt('foot.R');
  const v0=ponCap(0,(fL[0]+fR[0])*.5,(fL[1]+fR[1])*.5,(fL[2]+fR[2])*.5,neck[0],neck[1],neck[2],.20,dt);
  ponCap(1,uAL[0],uAL[1],uAL[2],wL[0],wL[1],wL[2],.085,dt);
  ponCap(2,uAR[0],uAR[1],uAR[2],wR[0],wR[1],wR[2],.085,dt);

  b.donde('cabeza',[-.034,.56,1.88],p0);
  b.donde('cuello1',null,p1);
  b.donde('torax2',null,p2);
  b.donde('pelvis',null,p3);
  b.donde('cola4',null,p4);
  ponCap(3,p0.x,p0.y,p0.z,p1.x,p1.y,p1.z,.24,dt);
  const vC=ponCap(4,p2.x,p2.y,p2.z,p3.x,p3.y,p3.z,.36,dt);
  ponCap(5,p3.x,p3.y,p3.z,p4.x,p4.y,p4.z,.22,dt);

  // 2) Estela fina en el agua al moverse / arrastrar + caja envolvente uCapBB para no costar nada fuera de la zona
  const ac=K.aguaContacto;
  if(ac){
   if((tEst-=dt)<=0){
    tEst=.13;
    const echa=(x,z,y,rad,vel)=>{
     const wa=K.agua(x,z),su=alt(x,z);
     if(wa>su+.012&&y<wa+.28&&vel>.08){
      ac.uEst.value[(iEst++)%ac.uEst.value.length].set(x,z,tv,rad);
     }
    };
    echa((root[0]+neck[0])*.5,(root[2]+neck[2])*.5,(root[1]+neck[1])*.5,.34,max(v0,Z?.est==='tira'?.55:0));
    echa((p2.x+p3.x)*.5,(p2.z+p3.z)*.5,(p2.y+p3.y)*.5,.48,max(vC,Z?.est==='tira'?.55:0));
   }
   let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
   const inc=(x,z,r)=>{if(x-r<x0)x0=x-r;if(x+r>x1)x1=x+r;if(z-r<z0)z0=z-r;if(z+r>z1)z1=z+r};
   for(let k=0;k<ac.uCapA.value.length;k++){const a=ac.uCapA.value[k],cb=ac.uCapB.value[k];if(a.w>.005){inc(a.x,a.z,a.w+1.4);inc(cb.x,cb.z,a.w+1.4)}}
   for(let k=0;k<ac.uEst.value.length;k++){const st=ac.uEst.value[k],age=tv-st.z;if(st.w>.01&&age>=0&&age<=2.4)inc(st.x,st.z,st.w+age*.30+.7)}
   if(x0<x1){const cx=(x0+x1)*.5,cz=(z0+z1)*.5;ac.uCapBB?.value.set(cx,cz,hypot(x1-cx,z1-cz),1)}
   else ac.uCapBB?.value.set(0,0,0,0);
  }

  // 3) Mojado persistente por hueso en piel y túnica (se moja al tocar el agua; se seca muy despacio)
  const mojH=M.vestuario?.piel?.un?.mojH?.value;
  if(mojH&&Mz){
   const seca=dt*.008;
   for(let k=0;k<36;k++){
    const m=k*12,r=rest[k];
    const wx=ox+Mz[m]*r[0]+Mz[m+1]*r[1]+Mz[m+2]*r[2]+Mz[m+3];
    const wy=oy+Mz[m+4]*r[0]+Mz[m+5]*r[1]+Mz[m+6]*r[2]+Mz[m+7];
    const wz=oz+Mz[m+8]*r[0]+Mz[m+9]*r[1]+Mz[m+10]*r[2]+Mz[m+11];
    const wa=K.agua(wx,wz),su=alt(wx,wz),hayAgua=wa>su+.006;
    let v=max(0,mojH[k]-seca);
    if(hayAgua){
     const sum=wa-wy;
     if(sum>-.07)v=min(1,v+dt*(sum>0?6.5:3.4));
     else if(sum>-.22&&(v0>.2||Z?.cogido))v=min(1,max(v,v+dt*1.2));
    }
    mojH[k]=v;
   }
  }

  // 4) Mojado persistente por vértice en la capa viva (solo sobre la malla visible, sin tocar capa.js)
  if(!capaMoj||!capaMoj.o.visible)capaMoj=enganchaCapa(cu);
  if(capaMoj){
   const{aMoj,att,pos}=capaMoj,arr=pos.array,n=pos.count,seca=dt*.008;
   const wa0=K.agua(ox,oz),su0=alt(ox,oz);
   let dirty=false;
   for(let i=0;i<n;i++){
    const wx=ox+arr[i*3],wy=oy+arr[i*3+1],wz=oz+arr[i*3+2];
    const wa=(i&3)===0?K.agua(wx,wz):wa0;
    const su=(i&3)===0?alt(wx,wz):su0;
    let v=aMoj[i];
    if(v>0){v=max(0,v-seca);dirty=true}
    if(wa>su+.005&&wy<wa+.085){
     const nv=min(1,v+dt*(wy<wa?6.8:3.8));
     if(nv!==v){v=nv;dirty=true}
    }
    aMoj[i]=v;
   }
   if(dirty)att.needsUpdate=true;
  }

  // 5) Surco en la arena donde cae y arrastra el cuerpo o el cocodrilo (el agua lo va borrando en costa.js)
  if(K.surco&&(tSur-=dt)<=0){
   tSur=.05;
   const hx=(root[0]+neck[0])*.5,hz=(root[2]+neck[2])*.5,hy=(root[1]+neck[1])*.5;
   const dh=hypot(hx-pH[0],hz-pH[1]);
   if(hy-alt(hx,hz)<.36&&Z?.cogido){
    if(!yaSur){
     yaSur=true;
     K.surco(hx,hz,c.g,.48,.85,1.45);
     pH[0]=hx;pH[1]=hz;
    }else if(dh>.035){
     const g=atan2(hx-pH[0],hz-pH[1]);
     K.surco(hx,hz,g,.46,.78,1.35);
     pH[0]=hx;pH[1]=hz;
    }
   }else if(!Z?.cogido){yaSur=false;pH[0]=hx;pH[1]=hz}
   const cx=(p2.x+p3.x)*.5,cz=(p2.z+p3.z)*.5,cy=(p2.y+p3.y)*.5;
   const dc=hypot(cx-pC[0],cz-pC[1]);
   if(dc>.07&&cy-alt(cx,cz)<.48){
    const g=atan2(cx-pC[0],cz-pC[1]);
    K.surco(cx,cz,g,.60,.98,1.10);
    pC[0]=cx;pC[1]=cz;
   }
  }

  // 6) Salpicaduras vivas (láminas + gotas) cuando cae el cuerpo al agua y cuando lo arrastra por la orilla
  if(A&&Z){
   const hx=(root[0]+neck[0])*.5,hz=(root[2]+neck[2])*.5,hy=(root[1]+neck[1])*.5;
   const wa=K.agua(hx,hz),su=alt(hx,hz);
   if(Z.est==='cae'&&!yaCae&&hy<su+.24&&wa>su+.01){
    yaCae=true;
    A.rompe(hx,hz,{y:wa,fuerza:.68,ancho:.36,largo:.55,giro:c.g,n:140,bruma:.22});
   }
   if(Z.est!=='cae')yaCae=false;
   if(Z.est==='tira'&&wa>su+.015&&(tArr-=dt)<=0){
    tArr=.18;
    A.rompe(hx,hz,{y:wa,fuerza:.46,ancho:.32,largo:.45,giro:c.g,n:80,bruma:.18});
   }
  }
 };

 return{paso,limpia};
}
