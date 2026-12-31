// El taller: la plaza con la fachada, el vestíbulo con una puerta por tema y tres salas, la caída (al norte), la isla (al este) y la lucha (al oeste). Medidas, por dónde se anda y dónde está cada mesa. La piedra y la luz las pinta la sala de la biblioteca (biblioteca/sala.js).
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {sala as pinta,rutas} from '../biblioteca/sala.js';
const X=5,Z0=-7.7,Z1=8,SA=-8.15,EZ=.1;export const alt=()=>0;/** a qué distancia deja de andar: el cuerpo aún da medio paso */export const frena=.45;
/** las salas laterales se dibujan como la del norte y se giran al este (isla) o al oeste (lucha) */const este=(x,z,g=0)=>({x:X+Z0-z,z:EZ+x,g:g-Math.PI/2}),oeste=(x,z,g=0)=>({x:-X-Z0+z,z:EZ-x,g:g+Math.PI/2}),mesas=(a,F,G=(x,z,g)=>({x,z,g}))=>F.flatMap(z=>[G(-a,z,Math.PI/2),G(a,z,-Math.PI/2)]);
/** x,z: centro de la mesa · g: hacia dónde mira quien se sienta · solo: pantalla grande, sin nadie */
/** salas que son la de la lucha repetida lejos, al norte, cada una a su distancia: misma malla y misma luz ya cocida. Se entra por su puerta del vestíbulo, que es de las cerradas. Para otra más, una línea aquí, otra en PUESTOS y otra en SALAS */export const LEJOS={historia:-60,monstruos:-120,pedidos:-180};const LN=Object.keys(LEJOS),lejosDe=z=>z<-30?LN[Math.min(LN.length,Math.round(-z/60))-1]:null,lejos=k=>(x,z,g=0)=>{const p=oeste(x,z,g);return{...p,z:p.z+LEJOS[k]}},enLejos=(k,m)=>({mesa:k,...m,mesas:mesas(3.75,[-10.1,-12.6,-18.4,-20.9],lejos(k)),entra:lejos(k)(0,-10.1,Math.PI),gira:0,sale:null,tema:'d-'+k});
export const PUESTOS={claude:{x:0,z:-18.6,g:0,peana:0,solo:true,l:'caida'},codex:{x:-4.3,z:15.2,g:.42,peana:-1,l:'fuera'},antigravity:{x:4.3,z:15.2,g:-.42,peana:1,l:'fuera'},isla:{...este(0,-21.9),peana:0,solo:true,l:'isla'},lucha:{...oeste(0,-21.9),peana:0,solo:true,l:'lucha'},...Object.fromEntries(LN.map(k=>[k,{...lejos(k)(0,-21.9),peana:0,solo:true,l:k}])),/* el barco, en la plaza, de espaldas al mar */barco:{x:-7.6,z:19.6,g:1.25,peana:0,solo:true,poste:true,l:'fuera'}};
/** la mesa de la maqueta, en medio de la sala de la isla, y el círculo de arena en medio de la lucha */export const MAQ={...este(0,-15.5),maq:true,l:'isla'};export const ARENA={...oeste(0,-15.5),l:'lucha'};
/** de la mesa al mundo: u, hacia un lado; d, hacia delante */
export const en=(p,u,d)=>[p.x+Math.cos(p.g)*u+Math.sin(p.g)*d,p.z-Math.sin(p.g)*u+Math.cos(p.g)*d];
/** las salas: mesas contra la pared (quien trabaja mira a su tabla), dónde te paras al entrar y al salir, y cuánto te vuelves hacia las mesas */
export const SALAS={caida:{mesa:'claude',nombre:'La sala de la caída',corto:'La caída',mesas:mesas(3,[-10.1,-12.6,-15.1,-17.6]),entra:{x:.8,z:-9.0,g:Math.PI},gira:.62,sale:[0,-4.6,0]},isla:{mesa:'isla',nombre:'La sala de la isla',corto:'La isla',mesas:mesas(3.75,[-10.1,-12.6,-18.4,-20.9],este),entra:este(0,-10.1,Math.PI),gira:0,sale:[1.6,EZ,-Math.PI/2]},lucha:{mesa:'lucha',nombre:'La sala de la lucha',corto:'La lucha',mesas:mesas(3.75,[-10.1,-12.6,-18.4,-20.9],oeste),entra:oeste(0,-10.1,Math.PI),gira:0,sale:[-1.6,EZ,Math.PI/2]},historia:enLejos('historia',{nombre:'La sala de la historia',corto:'La historia'}),monstruos:enLejos('monstruos',{nombre:'La sala de los monstruos',corto:'Los monstruos'}),pedidos:enLejos('pedidos',{nombre:'La sala de tus pedidos',corto:'Tus pedidos'})};
/** las puertas cerradas del vestíbulo: cuatro al oeste y cuatro al este */
export const PUERTAS=[[-1,-5.9],[1,-5.9],[-1,-2.9],[1,-2.9],[-1,3.1],[1,3.1],[-1,6.1],[1,6.1]].map(([l,z])=>({x:l*X,z,g:-l*Math.PI/2,puerta:true,l:'entrada'}));export const PUERTA_ISLA={x:X,z:EZ};export const PUERTA_LUCHA={x:-X,z:EZ};
/** los letreros de la fachada: a qué tema lleva cada uno */
export const LETREROS=[['d-mov','Movimientos',-10.9,4.64,8.2],['d-isla','La isla',10.9,4.64,8.2],['d-historia','Historia',-8.65,10.39,2.9],['d-sonido','Sonido',8.65,10.39,2.9],['d-lucha','La lucha',-7.85,15.84,-5.1],['d-monstruos','Monstruos',7.85,15.84,-5.1]];
export const donde=(x,z)=>lejosDe(z)||(x>X+.2?'isla':x<-X-.2?'lucha':z<Z0-.15?'caida':z>Z1+.2?'fuera':'entrada');
/** ¿se ve ese suelo desde aquí sin una pared en medio? de un sitio a otro solo se pasa por el hueco de la puerta */
export const seVe=(ax,az,bx,bz)=>{const a=donde(ax,az),b=donde(bx,bz);if(a===b)return true;const cz=(z,m)=>{if((az-z)*(bz-z)>=0)return true;const k=(z-az)/(bz-az);return Math.abs(ax+(bx-ax)*k)<m},cx=x=>{if((ax-x)*(bx-x)>=0)return true;const k=(x-ax)/(bx-ax);return Math.abs(az+(bz-az)*k-EZ)<.78};return cz(Z0-.15,1.45)&&cz(Z1+.2,1.8)&&cx(X+.2)&&cx(-X-.2)};
const PU=Object.values(PUESTOS).filter(p=>!p.solo),RED=[[-2.07,-7.32,.3],[2.07,-7.32,.3],[-2.35,7.35,.36],[2.35,7.35,.36],[-3.4,12.6,.5],[3.4,12.6,.5],...[-4.5,-2.35,2.35,4.5].map(x=>[x,11.3,.45]),...[-4.4,-1.4,1.6,4.6].flatMap(z=>[[-4.8,z,.24],[4.8,z,.24]]),...PU.map(p=>[...en(p,p.peana*1.62,.12),.3]),...[-1.5,-.75,0,.75,1.5].map(u=>[...en(PUESTOS.barco,u,-1.4),.35])];
const cerca=(x,z,r)=>{for(const[a,b,c]of RED)if((x-a)**2+(z-b)**2<(c+r)**2)return true;return false};
export const ocupa=(x,z,r=.22)=>{const lj=lejosDe(z);if(lj)return x>-X-.35-r||ocupa(x,z-LEJOS[lj],r);
 if(x>X-.1-r&&Math.abs(z-EZ)<.76-r&&x<X+1)return false;/* la puerta de la isla */
 if(x>X){const u=z-EZ,d=X+Z0-x;return d>SA-.12-r||d<-22.3+r||Math.abs(u)>2.05-r||Math.abs(u)<1.12+r&&Math.abs(d+15.5)<1.12+r}
 if(x<-X+.1+r&&Math.abs(z-EZ)<.76-r&&x>-X-1)return false;/* la puerta de la lucha */
 if(x<-X){const u=EZ-z,d=x+X+Z0;return d>SA-.12-r||d<-22.3+r||Math.abs(u)>2.05-r||Math.hypot(u,d+15.5)<1.15+r}
 if(z<Z0+.4+r&&Math.abs(x)<1.42-r&&z>SA-.4)return false;/* la de la caída */
 if(z<SA)return Math.abs(x)>1.3-r||z<-19+r||z>SA-.15-r&&Math.abs(x)>1.42-r;
 if(z>Z1-.35){if(z<Z1+.45+r&&Math.abs(x)>1.75-r||z<Z1+4&&Math.abs(x)>4.7-r||Math.abs(x)>9||z>26.4)return true}else if(Math.abs(x)>X-.1-r||z<Z0+.4+r)return true;
 for(const p of PU){const a=x-p.x,b=z-p.z,u=Math.cos(p.g)*a-Math.sin(p.g)*b,d=Math.sin(p.g)*a+Math.cos(p.g)*b;if(Math.abs(u)<(d>-.9?1.1:1.75)+r&&d>-1.65-r&&d<.5+r)return true}return cerca(x,z,r)};
export const LIBRE={ocupa:(x,z)=>ocupa(x,z,.12),fuera:(x,z)=>{const k=lejosDe(z),y=k?z-LEJOS[k]:z;return(k?y>20||y<-20:z<-20||z>27.5)||x>21||x<-21},alto:()=>0};
const cami=rutas(ocupa,21,-19.6,27),camH=rutas((x,z,r)=>ocupa(x,z+LEJOS.historia,r),21,-19.6,27);/** de la sala de la historia a las demás no se llega andando */export const camino=(a,b,c,d)=>{const h=lejosDe(b),k=LEJOS[h];if(h!==lejosDe(d))return[];return h?camH(a,b-k,c,d-k).map(([x,z])=>[x,z+k]):cami(a,b,c,d)};
/** repite la sala de la lucha en su sitio: los mismos puntos, con otra lista de caras */export const repite=M=>{const G=new T.Group(),v=new T.Vector3();M.e.updateMatrixWorld(true);M.e.traverse(o=>{if(!o.isMesh||!o.geometry.index||!/^(obra|cosas)/.test(o.name||o.parent?.name||''))return;const p=o.geometry.attributes.position,I=o.geometry.index,si=new Uint8Array(p.count),L=[];const W=new Float32Array(p.count);/* lo de la puerta para acá no; ni el escudo del centro, que es de la lucha */for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);W[i]=v.x;si[i]=v.x<-X+.7&&v.z>-9&&v.z<9&&!(v.y>.24&&v.y<2.6&&Math.hypot(v.x-ARENA.x,v.z-ARENA.z)<1.25)?1:0}for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2);if(si[a]&&si[b]&&si[c]&&W[a]+W[b]+W[c]<-3*(X+.05))L.push(a,b,c)}if(!L.length)return;const g=new T.BufferGeometry();for(const k in o.geometry.attributes)g.setAttribute(k,o.geometry.attributes[k]);g.setIndex(L);const m=new T.Mesh(g,o.material);m.matrixAutoUpdate=false;m.matrix.copy(o.matrixWorld);m.frustumCulled=false;G.add(m)});const d=new T.Mesh(new T.PlaneGeometry(2.6,3.4).rotateY(-Math.PI/2),new T.MeshBasicMaterial({color:'#4a2a17',side:2}));d.position.set(-X-.12,1.7,EZ);G.add(d);
 const F=new T.Group(),le=new T.MeshBasicMaterial({color:'#5a3219'}),ll=[];F.position.set(ARENA.x,.24,ARENA.z);for(let i=0;i<5;i++){const t=new T.Mesh(new T.CylinderGeometry(.06,.075,.95,7),le);t.rotation.set(1.12,i*Math.PI*.4,0,'YXZ');t.position.set(-Math.sin(i*Math.PI*.4)*.2,.2,-Math.cos(i*Math.PI*.4)*.2);F.add(t)}
 /* una hoguera: donde se cuentan las historias */for(const[c,w,h,x,z]of[['#ff7a2a',.24,.95,0,0],['#ffb347',.17,.68,.07,.05],['#ffe6a0',.10,.42,-.03,.03]]){const g=new T.LatheGeometry([[0,0],[w*.75,h*.08],[w,h*.24],[w*.72,h*.5],[w*.3,h*.78],[0,h]].map(q=>new T.Vector2(...q)),10),m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.86,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));m.position.set(x,.12,z);ll.push(m);F.add(m)}G.arde=t=>ll.forEach((m,i)=>{m.scale.set(1+.10*Math.sin(t*7+i*2),1+.16*Math.sin(t*9.3+i*1.7)+.06*Math.sin(t*23+i),1+.10*Math.cos(t*6.1+i));m.rotation.y=t*(1+i*.4)});G.add(F);M.e.add(G);return G};
const CLARO=1.22,FK=2.08;
export const sala=(piedra,obra)=>{const f=pinta(piedra,{obra,alto:alt,agua:false,claro:[0,-.8,1.7,4.4,4.7],dos:true,claridad:CLARO,colores:{ia1:'#b2563c',ia2:'#1d7566',ia3:'#36609f',ia4:'#7a4f86',cera:'#2a2622',papiro:'#d8bd86',arena:'#cfa874',bronce:'#8a5a2a'}});
 return Object.assign(async c=>{const tl=new T.TextureLoader(),tx=(u,r=1)=>tl.loadAsync(u).then(q=>{q.colorSpace=T.SRGBColorSpace;q.wrapS=q.wrapT=T.RepeatWrapping;q.repeat.set(r,r);q.anisotropy=c.aniso;return q});
  const[M,g,t,tMu,tSu,tMa,tMd]=await Promise.all([f(c),new GLTFLoader().loadAsync(obra+'fuera.glb'),tl.loadAsync(obra+'fuera.webp'),tx(piedra+'muro.webp'),tx(piedra+'suelo.webp'),tx(piedra+'marmol.webp'),tx(piedra+'madera.webp')]);
  t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=c.aniso;t.needsUpdate=true;M.tx={muro:tMu,suelo:tSu,marmol:tMa,madera:tMd};M.fuera={};
  const vFX=(m,esPlaza)=>{m.onBeforeCompile=s=>{s.uniforms.tMu={value:tMu};s.uniforms.tSu={value:tSu};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;').replace('#include <project_vertex>','#include <project_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;wN=mat3(modelMatrix)*normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;uniform sampler2D tMu,tSu;').replace('#include <map_fragment>',`#include <map_fragment>
     ${esPlaza?'':'if((abs(wP.x)<4.92&&wP.y<4.66&&wP.z>-2.5&&wP.z<3.95)||(cameraPosition.y<4.5&&abs(wP.x)<2.2&&wP.y<7.1&&wP.z>-5.6&&wP.z<3.95))discard;'}
     {vec3 N=normalize(wN),aN=abs(N);vec3 w=pow(aN,vec3(4.));w/=max(w.x+w.y+w.z,1e-4);
      vec3 gX=texture2D(tMu,wP.zy*.30).rgb,gY=texture2D(${esPlaza?'tSu':'tMu'},wP.xz*.28).rgb,gZ=texture2D(tMu,wP.xy*.30).rgb;
      vec3 gr=gX*w.x+gY*w.y+gZ*w.z;float gl=dot(gr,vec3(.333));
      float macro=.5+.5*sin(wP.x*.31+sin(wP.z*.23)*1.7)*cos(wP.z*.27+wP.y*.41);
      float sun=max(dot(N,normalize(vec3(.48,.78,.39))),0.);
      vec3 luz=mix(vec3(.78,.82,.90),vec3(1.07,.98,.84),.28+.72*sun);
      ${esPlaza
        ?`float mu=smoothstep(23.2,27.3,wP.z),pi=smoothstep(14.5,11.4,wP.z),so=1.-.20*mu-.16*pi;
          vec3 vd=normalize(wP-cameraPosition);float fr=pow(1.-abs(dot(vd,N)),3.);
          diffuseColor.rgb*=mix(.78,1.14,gl)*mix(.91,1.05,macro)*vec3(.95,.89,.79)*luz*so;
          diffuseColor.rgb+=vec3(.13,.15,.16)*fr*smoothstep(.5,.9,N.y);`
        :`float h_=mod(max(wP.y,0.),5.75),pie=smoothstep(0.,1.55,h_);
          float cor=smoothstep(.45,.95,abs(N.y));
          diffuseColor.rgb*=mix(.76,1.14,gl)*mix(.90,1.06,macro)*vec3(.95,.89,.79)*luz*mix(.83,1.,pie)*mix(1.,.94,cor);`}}`);
   };m.customProgramCacheKey=()=>esPlaza?'fuera_plaza':'fuera_alto'};
  const L=[];g.scene.traverse(o=>{if(o.isMesh)L.push(o)});
  for(const o of L){const v=o.geometry.attributes.color;o.material=new T.MeshBasicMaterial(v?{vertexColors:true,side:2}:{map:t,side:2});if(v)o.material.color.setRGB(3.75*CLARO,3.55*CLARO,3.22*CLARO);else{o.material.color.setScalar(FK*CLARO);vFX(o.material,o.name==='plaza')}M.fuera[o.name]=o}
  M.e.add(g.scene);return M},f)};
