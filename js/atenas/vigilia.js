/* Fogatas, tejidos y proyectiles del paso. Cada animación sigue el reloj de la simulación. */
import {THREE as T} from '../gfx/models.js';
import {ico} from './arte.js';

export function firmamento(scene){
  // La luna y las estrellas se dibujan en una única bóveda.
  const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;
    float hash(vec2 p){return fract(sin(dot(p,vec2(17.31,251.43)))*4971.36);}
    float noise(vec2 p){
      vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
    }
    void main(){
      vec3 v=normalize(dir);vec2 uv=vec2(atan(v.x,-v.z),asin(v.y));
      float m=length(v-normalize(vec3(-.84,.216,-.43)));
      float niebla=1.-smoothstep(.0,.43,v.y);
      vec3 c=mix(vec3(.006,.013,.046),vec3(.11,.23,.365),niebla);
      c+=vec3(.19,.043,.028)*exp(-abs(v.y)*11.);
      vec2 p=uv*vec2(4.,17.);
      float nube=.62*noise(p)+.28*noise(p*2.7)+.10*noise(p*6.3);
      c+=vec3(.18,.44,.74)*(.9*exp(-m*12.)+.16*exp(-m*3.));
      vec2 g=uv*90.;float est=hash(floor(g));
      c+=step(.932,est)*(1.-smoothstep(.0,.105,length(fract(g)-.5)))*smoothstep(.055,.24,v.y)*1.6;
      c=mix(c,vec3(2.5,2.95,3.8)*(.64+.36*noise(uv*95.)),1.-smoothstep(.061,.063,m));
      c=mix(c,vec3(.016,.039,.083)+vec3(.13,.12,.125)*niebla,smoothstep(.5,.82,nube)*.8);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  scene.add(new T.Mesh(new T.SphereGeometry(246,48,30),mat));
}

function halo(){
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);
  d.addColorStop(0,'#fffae5');d.addColorStop(.14,'#ffc156bb');d.addColorStop(.43,'#ff661045');d.addColorStop(1,'#ff3d0000');
  g.fillStyle=d;g.fillRect(0,0,64,64);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}

function braseros(scene,tex){
  const pos=[[-6,3],[9,3],[-6,-4],[9,-4],[-10,7],[10,7],[-14,-9],[14,-9],[-18,1],[-17,-14],[-9,-16],[9,-16],[-20,8],[20,8]];
  const postes=new T.InstancedMesh(new T.CylinderGeometry(.062,.095,1.65,7),new T.MeshStandardMaterial({color:'#50291b'}),pos.length);
  const copas=new T.InstancedMesh(new T.CylinderGeometry(.28,.11,.26,8),new T.MeshStandardMaterial({color:'#462115',emissive:'#78300b'}),pos.length);
  const fuego=new T.InstancedMesh(new T.ConeGeometry(.15,.83,7),new T.MeshBasicMaterial({color:'#ffad37',fog:false}),pos.length*4);
  const obj=new T.Object3D(),luces=[];
  const base=new T.SpriteMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false});
  pos.forEach(([x,z],i)=>{
    obj.position.set(x,.82,z);obj.updateMatrix();postes.setMatrixAt(i,obj.matrix);
    obj.position.y=1.61;obj.updateMatrix();copas.setMatrixAt(i,obj.matrix);
    const brillo=new T.Sprite(base);brillo.position.set(x,1.96,z);scene.add(brillo);luces.push(brillo);
    for(let j=0;j<4;j++)fuego.setColorAt(i*4+j,new T.Color(j===3?'#fffabc':'#ffb457').multiplyScalar(j===3?4:1.55));
  });
  const manchas=new T.InstancedMesh(new T.PlaneGeometry(7.5,7.5).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tex,color:'#ff802e',opacity:.67,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),pos.length);
  pos.forEach(([x,z],i)=>{obj.position.set(x,.025,z);obj.updateMatrix();manchas.setMatrixAt(i,obj.matrix);});
  scene.add(postes,copas,fuego,manchas);
  const chispas=new T.BufferGeometry(),pts=new Float32Array(pos.length*15*3);
  chispas.setAttribute('position',new T.BufferAttribute(pts,3));
  const ch=new T.Points(chispas,new T.PointsMaterial({color:'#ffbb40',size:.062,transparent:true,depthWrite:false,map:tex,blending:T.AdditiveBlending}));
  ch.frustumCulled=fuego.frustumCulled=false;scene.add(ch);
  return t=>{
    pos.forEach(([x,z],i)=>{
      const fase=t*8+i*41;
      luces[i].scale.setScalar(2.35+.27*Math.sin(fase)+.21*Math.sin(fase*2.38));
      for(let j=0;j<4;j++){
        const w=fase+j*4.2,k=w*1.41,h=(j===3?.57:.81)+Math.sin(k)*.26;
        obj.position.set(x+.117*Math.cos(j*2.1),1.69+.38*h,z+.092*Math.sin(j*2.1));
        obj.rotation.set(.16*Math.sin(k),w,.25*Math.cos(w)-.16);obj.scale.set(.77,h*.95,.77);
        obj.updateMatrix();fuego.setMatrixAt(i*4+j,obj.matrix);
      }
      for(let j=0;j<15;j++){
        const a=(t*(.45+(j%5)*.09)+j*.371+i*.419)%1,l=3*(i*15+j);
        pts[l]=x+.81*a*a+Math.sin(j*32+4*t)*a*.26;
        pts[l+1]=1.72+a*(1.16+j%4*.37);pts[l+2]=z+Math.cos(j*13+2*t)*a*.47;
      }
    });
    fuego.instanceMatrix.needsUpdate=true;chispas.attributes.position.needsUpdate=true;
  };
}

function insignia(scene,azul){
  const c=document.createElement('canvas');c.width=256;c.height=384;
  const g=c.getContext('2d');g.fillStyle=azul?'#194085':'#8c201e';g.fillRect(0,0,256,384);
  g.strokeStyle='#edbf66';g.lineWidth=7;g.strokeRect(9,8,238,367);
  g.lineWidth=3;g.strokeRect(20,19,216,345);g.beginPath();g.arc(128,191,83,0,Math.PI*2);g.stroke();
  g.translate(53,115);g.scale(6.2,6.2);g.lineWidth=1.4;g.lineJoin=g.lineCap='round';
  g.stroke(new Path2D(ico(azul?'buho':'lanzas').match(/ d="([^"]+)"/)[1]));
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xaaaaaa,side:T.DoubleSide});
  const geo=new T.PlaneGeometry(1.13,1.74,9,12),p=geo.attributes.position,orig=p.array.slice();
  const asta=new T.MeshStandardMaterial({color:'#b3854a',metalness:.5,roughness:.48});
  const grupo=new T.Group();
  const barra=new T.Mesh(new T.CylinderGeometry(.037,.049,4.35,8),asta);
  barra.position.y=2.175;grupo.add(barra);
  const cruz=new T.Mesh(new T.CylinderGeometry(.032,.032,1.36,8),asta);
  cruz.position.y=4.14;cruz.rotation.z=Math.PI/2;grupo.add(cruz);
  const punta=new T.Mesh(new T.OctahedronGeometry(.15),asta);
  punta.position.y=4.48;punta.scale.y=1.88;grupo.add(punta);
  const tela=new T.Mesh(geo,mat);tela.position.set(0,3.26,.051);grupo.add(tela);
  grupo.rotation.y=azul?.97:.84;scene.add(grupo);
  return (t,z)=>{
    grupo.position.set(azul?-4.42:4.42,0,z+(azul?2.45:-2.75));grupo.rotation.z=.022*Math.sin(t*2.43);
    for(let i=0;i<p.count;i++){
      const x=orig[3*i],y=orig[3*i+1],b=.5-y/1.74;
      const ola=Math.sin(x*5+b*7-t*5.2+(azul?2:0));
      p.setXYZ(i,x+.21*b*b,y+.1*b*ola,(.27+.11*ola+.08*Math.sin(10*x-t*8))*b);
    }
    p.needsUpdate=true;geo.computeVertexNormals();
  };
}

function flechas(scene,tex,e){
  const n=28,obj=new T.Object3D(),dir=new T.Vector3(),eje=new T.Vector3(0,1,0);
  const fuego=new T.InstancedMesh(new T.CylinderGeometry(.036,.004,1,5),new T.MeshBasicMaterial({color:'#ffad50',transparent:true,opacity:.81,depthWrite:false,blending:T.AdditiveBlending}),n);
  const puntas=new T.InstancedMesh(new T.SphereGeometry(.055,5,4),new T.MeshBasicMaterial({color:'#fff4bc'}),n);
  const resplandor=new T.InstancedMesh(new T.PlaneGeometry(.91,.91),new T.MeshBasicMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),n);
  const objetos=[fuego,puntas,resplandor];
  for(const m of objetos){m.frustumCulled=false;scene.add(m);}
  return cam=>{
    let k=0;
    if(e.tramo>3&&e.tramo<5.4)for(let i=0;i<n;i++){
      const u=(e.tramo-3.15-(i%7)*.053)/1.67;
      if(u<0||u>1)continue;
      const x0=-12+24*((i*.738)%1),x1=({izq:-2.4,centro:0,der:2.4})[e.sector]+2.7*((i*.301)%1-.5);
      const z0=-28,z1=e.a.z+.14+(i%4)*.89;
      const x=x0+(x1-x0)*u,z=z0+(z1-z0)*u,y=1.45+24*u*(1-u)-.3*u;
      dir.set(x1-x0,24*(1-2*u)-.3,z1-z0).normalize();
      obj.position.set(x,y,z);obj.quaternion.identity();obj.scale.set(1,1,1);obj.updateMatrix();puntas.setMatrixAt(k,obj.matrix);
      obj.quaternion.copy(cam.quaternion);obj.updateMatrix();resplandor.setMatrixAt(k,obj.matrix);
      obj.quaternion.setFromUnitVectors(eje,dir);obj.position.addScaledVector(dir,-1.03);obj.scale.y=2.06;obj.updateMatrix();fuego.setMatrixAt(k,obj.matrix);k++;
    }
    for(const m of objetos){m.count=k;if(k)m.instanceMatrix.needsUpdate=true;}
  };
}

export function vigilia(scene,e){
  const azul=insignia(scene,true),rojo=insignia(scene,false);
  const tex=e.noche?halo():null;
  const antorchas=tex&&braseros(scene,tex),lluvia=tex&&flechas(scene,tex,e);
  const farol=new T.PointLight(0xff842d,37,11,1.52),luz=new T.PointLight(0xff932d,27,11,1.6);
  if(e.noche)scene.add(farol,luz);
  const anillo=new T.Mesh(new T.RingGeometry(1.52,1.57,60).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ff9333',transparent:true,depthWrite:false}));
  scene.add(anillo);
  return (t,cam,vista)=>{
    azul(t,e.a.z);rojo(t,e.b.z);
    const x={izq:-2.38,centro:0,der:2.38}[e.sector];
    anillo.visible=!!e.aviso&&vista!==1&&vista!==3;
    anillo.position.set(x,.045,e.a.z+1);anillo.material.opacity=.67+.31*Math.cos(t*10);
    anillo.material.color.set(e.ala===e.sector?'#79f5db':'#ff8541');
    if(!tex)return;
    antorchas(t);lluvia(cam);
    farol.position.set(-5.4,2.9,1.3);farol.intensity=48+5*Math.sin(t*8);
    luz.position.set(5.35,2.6,-1);luz.intensity=42+23*Math.exp(-Math.abs(e.tramo-5)*4)+5*Math.cos(t*7);
  };
}
