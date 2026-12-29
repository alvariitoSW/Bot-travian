async X=>{const T=THREE,{G,P,brazos,izq}=X,out={},b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const F=(k,a)=>out[k]=b64(new Float32Array(a)),U32=(k,a)=>out[k]=b64(new Uint32Array(a)),nm=G.h74,iH=n=>nm.indexOf(n);
const inv=m=>{const M=new T.Matrix4().set(...m,0,0,0,1).invert().elements;return[M[0],M[4],M[8],M[12],M[1],M[5],M[9],M[13],M[2],M[6],M[10],M[14]]};
// 1. cuerpo en reposo (con el puño ya estrechado y la greba rígida)
F('c.p',G.pos);{const N=new Float32Array(G.pos.length);const j=await(await fetch('/assets/soldados/falangita.json')).json(),b=await(await fetch('/assets/soldados/falangita.bin')).arrayBuffer();const n=new Int8Array(b,j.off.nor,G.pos.length);for(let i=0;i<n.length;i++)N[i]=n[i]/127;F('c.n',N)}
F('c.u',G.g.attributes.uv.array);out['c.si']=b64(G.si);out['c.sw']=b64(G.sw);U32('c.i',[...G.g.index.array]);
// 2. manos cerradas
const M=G.mano;F('m.p',M.X0.flat());U32('m.i',M.tri.flat());F('m.u',M.g.attributes.uv.array);{const si=[],sw=[];for(const m of M.W0){const o=new Map();for(const[h,w]of m){const f=/^(finger\d-\d|metacarpal\d)\.([LR])$/.exec(nm[h]);const q=f?iH('wrist.'+f[2]):h;o.set(q,(o.get(q)||0)+w)}const l=[...o].sort((a,b)=>b[1]-a[1]).slice(0,4);while(l.length<4)l.push([0,0]);const t=l.reduce((a,b)=>a+b[1],0);for(const[h,w]of l){si.push(h);sw.push(w/t)}}U32('m.si',si);F('m.sw',sw)}
// 3. piezas rígidas: espada, escudo, correas, muñequeras y broches, ya en su hueso
const R={p:[],n:[],u:[],c:[],q:[],h:[],i:[]},S={p:[],n:[],u:[],h:[],i:[]};const v=new T.Vector3(),NM=new T.Matrix3();
const mete=(D,g,MM,h,m,hoja)=>{NM.getNormalMatrix(MM);const P_=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,o=D.p.length/3;for(let i=0;i<P_.count;i++){v.fromBufferAttribute(P_,i).applyMatrix4(MM);D.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(NM).normalize();D.n.push(v.x,v.y,v.z);D.u.push(U?U.getX(i):0,U?U.getY(i):0);D.h.push(h);if(D.c){D.c.push(m.color.r,m.color.g,m.color.b);D.q.push(m.metalness*(m.metalnessMap&&!hoja?1:1),hoja?.34:m.roughness,hoja?1:0)}}const I=g.index?g.index.array:[...Array(P_.count).keys()];for(const x of I)D.i.push(x+o)};
X.arma('espada');X.esp.updateMatrixWorld(true);const iw=iH('wrist.R'),ie=iH('lowerarm02.L');
const H0=G.cierra(P('escudo','quieto',0));X.pon(P('escudo','quieto',0),0,0,0);
const loc=(o,raiz)=>{const m=new T.Matrix4();let x=o;while(x&&x!==raiz){x.updateMatrix();m.premultiply(x.matrix);x=x.parent}return m};
for(const o of X.esp.children){if(!o.isMesh||!o.visible)continue;const hoja=!!(o.material.map&&o.material.metalnessMap);mete(R,o.geometry,X.Mrep.clone().multiply(loc(o,X.esp)),iw,o.material,hoja)}
const m4=m=>new T.Matrix4().set(...m,0,0,0,1);const MrepE=m4(H0[ie]).invert().multiply(X.esc.matrix);
for(const o of X.esc.children){if(!o.isMesh)continue;const f=!!(o.material.map&&o.material.metalnessMap);mete(f?S:R,o.geometry,MrepE.clone().multiply(loc(o,X.esc)),ie,o.material)}
for(const u of X.mun)mete(R,u.m.geometry,u.rep,u.h,u.m.material);
// broches de la capa: cogidos al pecho
X.tela.visible=true;X.capaNueva();X.pintaCapa();const gi=X.gr.matrixWorld.clone().invert(),is=iH('spine01'),Bi=m4(H0[is]).invert();
for(const[i,m]of X.broche){m.updateMatrixWorld(true);m.updateMatrix();mete(R,m.geometry,Bi.clone().multiply(gi).multiply(m.matrix),is,m.material)}
F('r.p',R.p);F('r.n',R.n);F('r.u',R.u);F('r.c',R.c);F('r.q',R.q);U32('r.h',R.h);U32('r.i',R.i);F('e.p',S.p);F('e.n',S.n);F('e.u',S.u);U32('e.h',S.h);U32('e.i',S.i);
// 4. movimientos: matrices por cuadro, altura del pie y capa en bucle
const Z=t=>P('escudo','quieto',t),gu=t=>izq(P('escudo','guardia',t),Z(t));
const nq=(s,c,k)=>{const C=G.sets[s].clips[c];return k*(C.n-1)/C.fps};
const clips={quieto:{n:75,fps:30,f:k=>Z(k*2.5),v:0},
 andar:{n:44,fps:30,f:k=>brazos(P('cmu','marchaA',nq('cmu','marchaA',k)),gu(k*nq('escudo','guardia',1))),v:1.551/(44/30)},
 correr:{n:18,fps:30,f:k=>brazos(P('cmu','huirA',nq('cmu','huirA',k)),izq(P('escudo','correr',nq('escudo','correr',k)),Z(0))),v:1.436/(18/30)},
 correr2:{n:28,fps:30,f:k=>P('escudo','correr',nq('escudo','correr',k)),v:2.4,sin:1},
 correr3:{n:18,fps:30,f:k=>brazos(P('cmu','huirA',nq('cmu','huirA',k)),gu(k)),v:2.4,sin:1},
 ronda:{n:44,fps:30,f:k=>{const b=P('cmu','marchaA',nq('cmu','marchaA',k)),z=Z(k*2.5),a=brazos(b,z);return b.map((m,h)=>/^(clavicle|shoulder|upperarm|lowerarm|wrist|finger|metacarpal).*\.R$/.test(nm[h])?a[h]:m)},v:1.551/(44/30)},
 vela:{n:75,fps:30,f:k=>P('sarisa','quieto',nq('sarisa','quieto',k)),v:0,sin:1}};
const CW=41,FR=22,meta={};const q=X.soloClips;
for(const[k,c]of Object.entries(clips)){if(q&&!q.includes(k))continue;const A=[],Y=[];for(let f=0;f<c.n;f++){const H=c.f(f/c.n);X.pon(H,0,0,0);const Hc=G.cierra(H);for(let h=0;h<nm.length;h++)A.push(...Hc[h]);Y.push(X.gr.position.y)}F('k.'+k,A);F('y.'+k,Y);meta[k]={n:c.n,fps:c.fps,v:c.v};
 // posición de los tobillos, para comprobar que no patinan
 const pies=[];for(let f=0;f<c.n;f++){const Hc=G.cierra(c.f(f/c.n));for(const s of['L','R']){const p=X.ap(Hc[iH('foot.'+s)],G.junta[iH('foot.'+s)]);pies.push(p[0],p[1]+Y[f],p[2])}}F('pie.'+k,pies);
 if(c.sin||X.sinCapa)continue;const rec=[],col=[],cal=k==='quieto'?50:c.n*2,tot=cal+c.n*2;let z=0;for(let f=0;f<=tot;f++){const fr=((f-cal)%c.n+c.n)%c.n;X.pon(c.f(fr/c.n),0,0,0);X.gr.position.z=z;X.gr.updateMatrixWorld(true);if(!f)X.capaNueva();X.capaPaso(1/c.fps,4);z+=c.v/c.fps;if(f>=cal){X.pintaCapa();const p=X.tela.geometry.attributes.position,co=X.tela.geometry.attributes.color,g=X.gr.matrixWorld.clone().invert(),a=[],b=[];for(let j=0;j<FR;j++)for(let i=0;i<CW;i++){const x=Math.round(j*82/(FR-1))*81+i*2;v.fromBufferAttribute(p,x).applyMatrix4(g);a.push(v.x,v.y+X.gr.position.y,v.z);b.push(co.getX(x))}rec.push(a);col.push(b)}}
 const mz=(r,f)=>{const w=f/c.n;return r[c.n+f].map((x,i)=>x*(1-w)+r[f][i]*w)};const O=[],OC=[];for(let f=0;f<c.n;f++){O.push(...mz(rec,f));OC.push(...mz(col,f))}F('t.'+k,O);F('tc.'+k,OC);console.log('>> capa',k,c.n)}
// 5. pelo de los que miran, en el hueso de la cabeza
{const e=X.e,antes=new Set(e.children);const H=P('sarisa','quieto',0),ob=X.pelo(G.cierra(H),0,0,0,0,{l:.5,n:X.nPelo||210});ob.updateMatrixWorld(true);const ih=iH('head');const g=ob.geometry.clone();const D={p:[],n:[],u:[],h:[],i:[]};mete(D,g,m4(G.cierra(H)[ih]).invert(),ih,null);F('p.p',D.p);F('p.n',D.n);U32('p.i',D.i);F('p.c',g.attributes.color.array)}
out['meta.json']=btoa(JSON.stringify({meta,huesos:nm,junta:G.junta,CW,FR,Mrep:X.Mrep.elements}));return out}
