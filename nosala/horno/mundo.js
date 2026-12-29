async X=>{const T=THREE,e=X.e,out={},b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const prev=new Set();e.traverse(o=>prev.add(o));
const zona={};const marca=(z,f)=>{const a=new Set();e.traverse(o=>a.add(o));f();e.traverse(o=>{if(!a.has(o))zona[o.uuid]=z})};
marca('mar',()=>{const A=[5.0,-24.5],B=[10.2,-27.5];
 X.barco(A[0],X.alt(...A)-.25,A[1],.42,{s0:0,s1:.47,esc:.30,cab:.02});X.barco(B[0],X.alt(...B)-.30,B[1],-.10,{s0:.53,s1:1,esc:-.30,cab:.05});
 X.mastil(B[0]-1.6,X.alt(...B)+.2,B[1]+.1,.35,.40);
 X.rocas([[-9,-26,1.5,.5],[-11.5,-28,2.2,.45],[-7,-30.5,1.2,.5],[-1.5,-31,1.3,.5],[15.4,-24,1.6,.5],[17.5,-28,2.4,.5],[-15,-22,1.1,.5],[13.9,-19,.7,.5],[-20,-31,2.6,.5],[22,-24,1.5,.5]]);
 X.palos([[1.2,-15,2.6,.4,.02],[6.5,-14.5,1.9,-.5,.03],[8.4,-17,3.1,.2,.03,.24],[-2.6,-17,1.5,1.0],[3.6,-18.5,2.2,-.2,.05],[4.9,-7.6,1.7,.3,.0],[10.5,-13,1.3,.9],[3.0,-20,2.4,.9,.04],[7.4,-20.5,2.0,.1,.05]]);
 for(const[x,z,g]of[[3.4,-9.2,.6],[-1.0,-12.6,2.4],[6.6,-12.2,1.4],[A[0]+3.0,-20.4,.4],[A[0]+3.9,-20.9,2.0],[A[0]+3.3,-19.6,1.1],[B[0]-4.4,-23.6,.9]])X.anfora(x,z,1.42,g,.07)});
marca('casa',()=>{X.choza(3.5,8.6,Math.PI+.62);X.hoguera(.75,6.0,{},false);X.pescado(-.75,8.3,.15,7);X.lena(2.1,4.7,.5);X.anfora(2.2,6.9,.16,.3,.20);X.anfora(2.55,7.15,-.12,1.2,.22)});
e.updateMatrixWorld(true);const C={};const v=new T.Vector3(),N=new T.Matrix3();
e.traverse(o=>{if(prev.has(o)||!o.isMesh||!o.visible)return;const m=o.material,g=o.geometry;let k=(m.map&&m.map.image&&(m.map.image.src||'').split('/').pop().slice(0,3))||'lis';if(m.emissive&&m.emissive.r>.3)return;if(k==='lis'&&g.type==='IcosahedronGeometry')k='car';
 const zo=zona[o.uuid]||'?',id=zo+'_'+k;const c=C[id]=C[id]||{p:[],n:[],u:[],c:[],i:[],m:{color:m.color.toArray(),rough:m.roughness,metal:m.metalness,ns:m.normalScale&&m.normalScale.x,side:m.side,vc:m.vertexColors}};N.getNormalMatrix(o.matrixWorld);const P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv,K=g.attributes.color,o0=c.p.length/3;
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);c.p.push(v.x,v.y,v.z);v.fromBufferAttribute(Q,i).applyMatrix3(N).normalize();c.n.push(v.x,v.y,v.z);c.u.push(U?U.getX(i):0,U?U.getY(i):0);const q=m.vertexColors&&K?[K.getX(i),K.getY(i),K.getZ(i)]:[1,1,1];c.c.push(q[0]*m.color.r,q[1]*m.color.g,q[2]*m.color.b)}
 if(g.index)for(const x of g.index.array)c.i.push(x+o0);else for(let i=0;i<P.count;i++)c.i.push(i+o0)});
const info={};for(const[k,c]of Object.entries(C)){info[k]={v:c.p.length/3,t:c.i.length/3,m:c.m};out['geo_'+k+'.p']=b64(new Float32Array(c.p));out['geo_'+k+'.n']=b64(new Float32Array(c.n));out['geo_'+k+'.u']=b64(new Float32Array(c.u));out['geo_'+k+'.c']=b64(new Float32Array(c.c));out['geo_'+k+'.i']=b64(new Uint32Array(c.i))}
out['mundo.json']=btoa(JSON.stringify(info));
// cielo a panorama y textura de manchas de la arena
const r=X.r;r.toneMapping=0;const pinta=(fs,w,h,tipo)=>{const rt=new T.WebGLRenderTarget(w,h,{type:tipo||T.FloatType});const s=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,0,1);s.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:'varying vec2 uu;void main(){uu=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs})));r.setRenderTarget(rt);r.render(s,c);const a=new Float32Array(w*h*4);r.readRenderTargetPixels(rt,0,0,w,h,a);r.setRenderTarget(null);return a};
let ci;e.traverse(o=>{if(o.renderOrder===-1&&o.isMesh)ci=o});const f=ci.material.fragmentShader.replace('varying vec3 vD;','varying vec2 uu;\n#define vD (vec3(cos((uu.x*2.-1.)*3.14159265)*cos((uu.y*1.05-.05)*1.5707963),sin((uu.y*1.05-.05)*1.5707963),sin((uu.x*2.-1.)*3.14159265)*cos((uu.y*1.05-.05)*1.5707963)))\n');
out['cielo.f32']=b64(pinta(f,2048,512));
if(X.soloCielo)return{'cielo.f32':out['cielo.f32']};
const RU=`varying vec2 uu;float qh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float qn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(qh(i),qh(i+vec2(1,0)),f.x),mix(qh(i+vec2(0,1)),qh(i+vec2(1,1)),f.x),f.y);}
float qf(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*qn(p);p=p*2.03+1.7;a*=.5;}return s;}`;
out['mancha.f32']=b64(pinta(RU+`void main(){vec2 P=vec2(mix(-32.,32.,uu.x),mix(-52.,44.,uu.y));float n2=qf(P*vec2(.13,.37)+9.);gl_FragColor=vec4(qf(P*.8),qf(P*.31),n2+.05*(qf(P*1.7)-.5),qf(P*.22+3.));}`,1024,1536));
return out}
