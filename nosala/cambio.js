// Cambiar de sitio sin cargar. El motor (motor.js) es uno y no se apaga. Mientras se juega en un sitio, el que viene se hace a raciones de pocos milésimos; se piden sus dibujantes de uno en uno,
// se estrena a escondidas en una esquina de cuatro puntos y, cuando toca, se pasa a él. El que se deja suelta lo suyo.
//   const F=K.prepara('cala',sitio,{atrezo}); en cada cuadro: K.antes(ms) · dibujar · K.marcha(ms) · y al llegar: const V=K.pasa(F); …; K.suelta(V)
// Lo que comparten todos los sitios (lo que lleva U, la exposición y el suelo que se pisa) se guarda y se repone en cada ración: hay dos sitios a medias y ninguno se entera del otro.
import * as T from 'three';import {usa,pisado} from './terreno.js';
const {min,max,floor,abs}=Math,ahora=()=>performance.now(),dib=o=>o.isMesh||o.isPoints||o.isSprite||o.isLine,mats=o=>[].concat(o.material||[]),ADIOS={},/* el aire de cada sitio va escrito dentro de los dibujantes: al hacerlos tiene que estar puesto el suyo */Ch=T.ShaderChunk,AIRE=['fog_pars_fragment','fog_fragment','tonemapping_fragment'],/* hay sitios que no se dibujan a la pantalla sino a un lienzo (la lente de la lucha), y para eso el dibujante es otro */lz=M=>M.ojo?.lienzo||null;
// ---- de quién es cada cosa que hay en la tarjeta: three.js pide que le avisen cuando se tire, y ahí se apunta ----
let de=null;{const P=T.EventDispatcher.prototype,f=P.addEventListener;P.addEventListener=function(t,g){if(t==='dispose'&&de)de.add(this);return f.call(this,t,g)}}
export const nunca=()=>Promise.resolve();nunca.ya=()=>false;nunca.a=p=>p;nunca.n=()=>{};nunca.no=true;
export function cambio(K){const{r,gl,U,fijos}=K,P=r.properties,hecho=new Map(),guardas=new Map(),visto=new Set(),conoce=new WeakSet();let actual=null,prox=null,sig=null,fin=0,fuera=null,den=null;
 // ---- lo que cambia de un sitio a otro ----
 const lleva=()=>{const u={};for(const k in U){if(k==='uRes')continue;const v=U[k].value;u[k]=v?.clone&&!v.isTexture?v.clone():v}return{u,ex:r.toneMappingExposure,su:pisado(),de,ai:AIRE.map(k=>Ch[k])}},
  pone=c=>{for(const k in c.u){const v=U[k].value,n=c.u[k];if(v?.copy&&n&&!v.isTexture)v.copy(n);else U[k].value=n}r.toneMappingExposure=c.ex;usa(c.su);de=c.de;AIRE.forEach((k,i)=>Ch[k]=c.ai[i])},base=lleva();
 const entra=F=>{den=F;fuera=lleva();pone(F.ctx);const t=ahora();F.t+=t-F.t1;F.t0=t},sale=()=>{if(!fuera)return;const F=den,t=ahora();F.t1=t;if(t-F.t0>12){F.picos.push([Math.round(t-F.t0),F.fase]);F.picos.sort((a,b)=>b[0]-a[0]).length=min(5,F.picos.length)}F.ctx=lleva();pone(fuera);fuera=den=null};
 const ficha=clave=>{const F={clave,de:new Set(),M:null,par:[],dibs:[],picos:[],vuelo:2,fase:'',t:ahora(),t0:0,t1:ahora(),listo:false,mal:null,fuera:false};F.ctx={...base,de:F.de};return F};
 /** lo que cuesta y no cambia con la hora (alturas, árbol, anillos) se hace una vez y lo usan los sitios que estén vivos a la vez: de la tarde a la noche solo cambia la luz. az: el dado, que sigue donde lo dejó */
 const una=F=>async(k,az,fn)=>{let h=hecho.get(k);if(!h){const v=await fn();hecho.set(k,h={v,s:az?.s,us:new Set()})}else if(az)az.s=h.s;h.us.add(F);return h.v};
 async function levanta(F,sitio,{cede=nunca,avisa=()=>{}}={}){await cede.a(K.trae(sitio.losas));cede.n('hojas');const s=K.escena(),M=F.M=await sitio({...K,...s,cede,una:una(F),avisa});
  // el armario del soldado (sus hojas y sus mallas) es de todos los sitios
  for(const n of['armario','vestuario'])Object.defineProperty(M,n,{configurable:true,enumerable:true,get:()=>K[n],set:v=>{K[n]=v}});M.movil=K.movil;M.motor=K;if(M.casa){M.piso=await pisos(M,cede);cede.n('suelo que se pisa')}return M}
 // ---- dibujantes ----
 const listo=m=>{const q=P.get(m).programs;if(!q)return false;for(const p of q.values())if(!p.isReady())return false;return true},
  nombre=m=>{const k=m.customProgramCacheKey?.()||'';return k&&k.length<30?k:'S'+(m.fragmentShader?.length||m.type)};
 const rtS=new T.WebGLRenderTarget(1,1);
 /** pide el dibujante de una cosa (y el de su sombra) sin esperarlo. Devuelve los nuevos */
 function compila(o,M){const solo=x=>({traverse:f=>f(x),traverseVisible(){}}),a=r.getRenderTarget(),z=lz(M);if(z)r.setRenderTarget(z);r.compile(solo(o),M.cam,M.e);if(z)r.setRenderTarget(a);if(o.castShadow&&o.customDepthMaterial){const d=o.customDepthMaterial,m=mats(o)[0];d.side=m.shadowSide??[1,0,2][m.side];r.setRenderTarget(rtS);r.compile(solo(Object.create(o,{material:{value:d}})),M.cam,{traverseVisible:f=>M.e.traverseVisible(f),fog:null,environment:null,background:null,isScene:true});r.setRenderTarget(a)}
  const n=[];for(const p of r.info.programs)if(!conoce.has(p)){conoce.add(p);n.push(p)}return n}
 async function dibujantes(F,cede){const M=F.M,L=[],visto=new Set(),aire=[],mira=()=>{for(let i=aire.length;i--;)if(aire[i].p.isReady()){const a=aire.splice(i,1)[0];F.dibs.push([a.n,Math.round(ahora()-a.t),a.kb])}};M.e.traverse(o=>{if(dib(o))L.push(o)});
  // primero lo que más tarda: así no se queda para el final
  L.sort((a,b)=>(mats(b)[0]?.fragmentShader?.length||0)-(mats(a)[0]?.fragmentShader?.length||0));
  for(const o of L){const k=mats(o).map(m=>m.uuid).join()+(o.isInstancedMesh?'i':'');if(visto.has(k))continue;visto.add(k);for(const p of compila(o,M))aire.push({p,n:nombre(mats(o)[0]),t:ahora(),kb:Math.round(p.cacheKey.length/1e3)});mira();while(aire.length>=F.vuelo){await cede();mira()}if(cede.ya())await cede()}
  while(aire.length){await cede();mira()}}
 // ---- el estreno: cada cosa se dibuja una vez, en una esquina de 4 × 4 puntos y antes que la imagen de verdad, que la tapa. Así sus mallas y sus hojas ya están en la tarjeta ----
 const vp=new T.Vector4();
 // de una en una, también lo que cuelga de otra cosa (de un resto de la playa cuelgan los demás: si no, venían 165 dibujos de golpe, con su sombra)
 function porEstrenar(M){const S=new Set(),L=[],h=new Set();alcanza(M.e,h);M.e.traverse(o=>{if(!dib(o))return;let n=0;for(const x of[o.geometry,...mats(o)])if(x&&!S.has(x)){S.add(x);n++}if(n)L.push(o)});for(const x of h)if(x.isTexture&&!x.isRenderTargetTexture&&!x.renderTarget&&x.image&&!P.get(x).__webglInit)L.push(x);return L}
 // no se echa otra ración hasta que la tarjeta haya acabado la de antes: si no, se amontonan y el parón llega luego, junto
 let valla=null;const cerca=()=>{if(!gl.isContextLost()&&!valla){valla=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}},libre=()=>{if(!valla||gl.isContextLost())return true;if(gl.getSyncParameter(valla,gl.SYNC_STATUS)!==gl.SIGNALED)return false;gl.deleteSync(valla);valla=null;return true};
 function estrena(F,ms){const otro=F!==actual,M=F.M,t=ahora()+ms,s2=M.W?.tS2,q2=s2?.value;if(otro)entra(F);if(s2&&otro)s2.value=null;/* la sombra del bicho aún no se ha hecho nunca */F.fase='estreno';const z=lz(M),rt0=r.getRenderTarget();if(z){z.viewport.set(0,0,4,4);z.scissor.set(0,0,4,4);z.scissorTest=true;r.setRenderTarget(z)}r.getViewport(vp);r.setViewport(0,0,4,4);r.setScissor(0,0,4,4);r.setScissorTest(true);const D=[];M.e.traverse(x=>{if(dib(x)){D.push([x,x.layers.mask]);x.layers.mask=0}});let pe=2,to=0,de_='';/* lo que más tarda de la ración, con su nombre: sale en los apuntes */const mira=()=>{const q=ahora()-to;if(de_&&q>pe){pe=q;F.fase='estreno '+de_}de_=''};do{mira();const o=F.pend.pop();if(!o)break;to=ahora();de_=o.isTexture?'hoja '+(o.image?.width||''):nombre(mats(o)[0])+(o.isInstancedMesh?' x'+o.count:'');if(o.isTexture){r.initTexture(o);continue}if(!otro&&!mats(o).every(listo))continue;
   const v=[],fc=o.frustumCulled;for(const c of M.e.children)if(!c.isLight){v.push([c,c.visible]);c.visible=false}for(let q=o;q&&q!==M.e;q=q.parent){v.push([q,q.visible]);q.visible=true}o.layers.mask=1;o.frustumCulled=false;try{r.render(M.e,M.cam)}catch(x){console.warn(x)}o.layers.mask=0;o.frustumCulled=fc;while(v.length){const[q,k]=v.pop();q.visible=k}}while(ahora()<t);mira();for(const[x,k]of D)x.layers.mask=k;
  r.setScissorTest(false);r.setViewport(vp);if(z){z.viewport.set(0,0,z.width,z.height);z.scissor.copy(z.viewport);z.scissorTest=false;r.setRenderTarget(rt0)}if(s2)s2.value=q2;if(!F.pend.length){F.pend=null;F.listo=true}if(otro)sale();cerca()}
 // ---- preparar ----
 function abandona(){const F=prox;if(!F)return;prox=null;F.fuera=true;if(sig){const s=sig;sig=null;entra(F);s()}F.pro.then(()=>suelta(F))}
 /** empieza a hacer un sitio. atrezo: [M=>cosa…], lo que pondrá el capítulo, para que sus dibujantes estén hechos. vuelo: cuántos dibujantes a la vez */
 function prepara(clave,sitio,{atrezo=[],vuelo=2}={}){if(prox?.clave===clave&&!prox.mal){prox.vuelo=max(prox.vuelo,vuelo);return prox}abandona();const F=prox=ficha(clave);F.vuelo=vuelo;
  const cede=()=>{sale();return new Promise((s,n)=>sig=()=>F.fuera?n(ADIOS):s())};cede.ya=()=>ahora()>fin;cede.a=async p=>{sale();const v=await p;/* si lo que se esperaba también ha ido a raciones, se deja la suya */if(den===F)sale();await new Promise((s,n)=>{if(F.fuera)return n(ADIOS);sig=()=>F.fuera?n(ADIOS):s()});return v};cede.n=n=>{const t=ahora();F.par.push([n,Math.round(t-F.t)]);F.t=t;F.fase=n};
  F.pro=(async()=>{try{await cede();F.t=ahora();const M=await levanta(F,sitio,{cede});await cede();const g=F.falso=new T.Group();for(const f of atrezo){if(f.n&&visto.has(f.n))continue;try{const o=await f(M,cede,K.lee);for(const x of[].concat(o||[]))if(x?.isObject3D)g.add(x)}catch(x){if(x===ADIOS)throw x;console.warn('atrezo',x)}await cede()}if(g.children.length)M.e.add(g);cede.n('atrezo');
    await dibujantes(F,cede);cede.n('pedir dibujantes');M.e.remove(g);g.clear();F.pend=porEstrenar(M);for(const f of atrezo)if(f.n)visto.add(f.n);F.hecho=true}catch(x){if(x!==ADIOS){F.mal=x;console.error(x)}}finally{if(den===F)sale()}})();return F}
 // ---- a quién llega lo que hay en una escena ----
 function alcanza(e,S){const v=x=>{if(x?.isTexture){S.add(x);if(x.renderTarget)S.add(x.renderTarget)}else if(Array.isArray(x))x.forEach(v)};e.traverse(o=>{if(o.geometry){S.add(o.geometry);for(const a of Object.values(o.geometry.attributes))S.add(a)}if(dib(o))S.add(o);if(o.shadow?.map)S.add(o.shadow.map);for(const m of[...mats(o),o.customDepthMaterial]){if(!m||S.has(m))continue;S.add(m);for(const k in m)if(m[k]?.isTexture)v(m[k]);for(const q of[m.uniforms,P.get(m).uniforms])for(const k in q||{})v(q[k]?.value)}})}
 /** suelta lo que solo usaba F: sus mallas, sus hojas y sus lienzos. Los dibujantes se quedan puestos: volver a hacerlos costaría segundos.
  Un material corriente se va solo, por olvido. A los de fórmulas three.js los recuerda hasta que se les dice adiós, y si es el último de su clase se lleva el dibujante: ese último se queda de guarda, vacío */
 function suelta(F){if(!F?.de.size)return;const S=new Set(fijos),S0=new Set(),vivas=new Set();for(const n in K.X)S.add(K.X[n]);for(const f of[actual,prox])if(f&&f!==F&&f.M)alcanza(f.M.e,S);if(F.M)alcanza(F.M.e,S0);for(const x of S)if(x.isMaterial){vivas.add(x.uniforms);vivas.add(P.get(x).uniforms)}
  const a=de,hereda=(actual&&actual!==F?actual:prox)?.de;de=null;
  for(const x of F.de){if(S.has(x)||x.isBufferGeometry&&Object.values(x.attributes).some(q=>S.has(q))){if(!fijos.has(x))hereda?.add(x);continue}
   if(x.isShaderMaterial){const q=P.get(x).programs,us=[x.uniforms,P.get(x).uniforms];let guarda=false;if(q)for(const p of q.values())if(p.usedTimes===1&&!guardas.has(p.cacheKey)){guardas.set(p.cacheKey,x);guarda=true}if(!guarda)x.dispose();if(S0.has(x))for(const u of us)if(u&&!vivas.has(u))for(const n in u)delete u[n]}
   else if(!x.isMaterial)x.dispose()}
  de=a===F.de?null:a;F.de.clear();for(const[k,h]of hecho){h.us.delete(F);if(!h.us.size)hecho.delete(k)}if(actual===F)actual=null;F.M=null;F.ctx=null;F.falso=null;F.pend=null}
 Object.defineProperties(K,{prox:{get:()=>prox},actual:{get:()=>actual}});return Object.assign(K,{prepara,abandona,suelta,compila,listo,
  /** una ración de lo que viene, después de dibujar. Que sea lo último del cuadro */
  marcha(ms){if(!sig||fuera||!prox)return false;const s=sig;sig=null;entra(prox);fin=ahora()+ms;s();return true},
  /** una ración del estreno, antes de dibujar la imagen de verdad: del sitio que viene o, si se entró con prisa, de lo que falte en este. Dice si ha hecho algo */
  antes(ms){const F=prox?.pend?prox:actual?.pend?actual:null;if(!F||fuera||!libre())return false;estrena(F,ms);return true},
  /** espera a que la tarjeta acabe lo que tiene pedido (como mucho, ms) */
  async acaba(ms=4000){const t=ahora();libre();cerca();while(!libre()&&ahora()-t<ms)await new Promise(s=>setTimeout(s,4))},
  /** se pasa al sitio F (hecho, aunque no esté estrenado). Devuelve el que se deja, para soltarlo cuando se quiera */
  pasa(F){const v=actual;if(prox===F)prox=null;actual=F;pone(F.ctx);return v},
  /** lo que aún no tiene dibujante no se dibuja: aparece en cuanto lo tiene. Así nadie espera por una cosa que falta */
  portero(M){const L=[];M.e.traverse(o=>{if(!dib(o)||!o.material||!o.layers.mask)return;if(!mats(o).every(m=>P.get(m).programs))compila(o,M);if(!mats(o).every(listo)){L.push([o,o.layers.mask]);o.layers.mask=0}});M.porVer=L.length?L:null;return L.length},
  abre(M){if(M?.porVer){M.porVer=M.porVer.filter(([o,k])=>{if(!mats(o).every(listo))return true;o.layers.mask=k;return false});if(!M.porVer.length)M.porVer=null}},
  /** cuántas de las que faltan se verían ya (una chispa apagada no cuenta: no hay que esperarla) */
  tapados:M=>(M.porVer||[]).filter(([o])=>{for(let q=o;q;q=q.parent)if(!q.visible)return false;return true}).length,
  async solo(sitio,avisa){const F=ficha('solo');actual=F;pone(F.ctx);return levanta(F,sitio,{avisa})},
  /** se queda el motor, sin sitio */
  vacia(){abandona();const F=actual;actual=null;suelta(F)},
  cuenta:()=>({hojas:r.info.memory.textures,mallas:r.info.memory.geometries,dibujantes:r.info.programs.length,compartido:[...hecho.keys()]})})}
/** Dónde está el suelo que se ve en un punto (x,z), sin lanzar rayos contra toda la isla: los triángulos, repartidos en casillas de un metro. Mismo resultado que objetos.js → piso */
async function pisos(M,cede){const L=[];for(const q of M.e.children)q.traverse(a=>{const g=a.geometry;if(a.isMesh&&!a.isInstancedMesh&&a.visible&&!a.material.transparent&&g.attributes.position?.count>300){g.boundingSphere||g.computeBoundingSphere();if(g.boundingSphere.radius>9&&g.boundingSphere.radius<2500&&!a.material.isMeshBasicMaterial)L.push(a)}});
 const X0=-110,Z0=-130,N=220,C=Array(N*N),alt=M.alt;for(const a of L){const g=a.geometry,p=g.attributes.position.array,I=g.index.array,dos=a.material.side===2;for(let i=0;i<I.length;i+=3){if(!(i%3072)&&cede.ya())await cede();const A=I[i]*3,B=I[i+1]*3,D=I[i+2]*3,ax=p[A],az=p[A+2],bx=p[B],bz=p[B+2],cx=p[D],cz=p[D+2],n=(bz-az)*(cx-ax)-(bx-ax)*(cz-az);if(dos?abs(n)<1e-9:n<1e-9)continue;
   const x0=max(0,floor(min(ax,bx,cx)-X0)),x1=min(N-1,floor(max(ax,bx,cx)-X0)),z0=max(0,floor(min(az,bz,cz)-Z0)),z1=min(N-1,floor(max(az,bz,cz)-Z0));for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)(C[z*N+x]??=[]).push(ax,p[A+1],az,bx,p[B+1],bz,cx,p[D+1],cz)}}
 for(let i=0;i<C.length;i++)if(C[i]){if(!(i&511)&&cede.ya())await cede();C[i]=Float32Array.from(C[i])}
 return(x,z)=>{const y=alt(x,z),t=C[floor(z-Z0)*N+floor(x-X0)];let m=null;if(t&&x>=X0&&x<X0+N)for(let i=0;i<t.length;i+=9){const ax=t[i],az=t[i+2],ux=t[i+3]-ax,uz=t[i+5]-az,vx=t[i+6]-ax,vz=t[i+8]-az,d=ux*vz-uz*vx,px=x-ax,pz=z-az,a=(px*vz-pz*vx)/d,b=(ux*pz-uz*px)/d;if(a<0||b<0||a+b>1)continue;const h=t[i+1]+a*(t[i+4]-t[i+1])+b*(t[i+7]-t[i+1]);if(abs(h-y)<.30&&(m===null||h>m))m=h}return m??y}}
