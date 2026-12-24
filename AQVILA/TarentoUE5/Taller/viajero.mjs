import {T,V,C,pi,turn,rand,clamp,lerp,scene,col,put,box,rod,orb,cord,cloth,profile,block,batch} from './base.mjs';
import {transformed,point,m,n,indices,uv,I,W} from './cuerpo.mjs';
const {cos,sin}=Math;
export function traveler(){
 const b=batch('Piel',1),keep=new Map();let start=0;
 for(const [name,count] of Object.entries(m.piezas)){
  if(!name.startsWith('honda')&&name!=='zurron')for(let i=start;i<start+count*3;i++){
   const j=indices[i];
   if(!keep.has(j)){
    keep.set(j,keep.size);b.uv.push(uv[2*j],uv[2*j+1]);
    const v=name==='melena'?[.085,.06,.05]:name==='piel'?[.76,.61,.53]:[1,.89,.76];b.col.push(...v)
   }
   b.tri.push(keep.get(j))
  }
  start+=count*3
 }
 const clips=[],frames=[];
 for(const k of ['quieto','andar','correr']){
  const clip=m.clips[k],count=Math.ceil(clip.n/2);
  clips.push([frames.length,count,clip.n/clip.fps]);
  for(let i=0;i<count;i++){
   const a=transformed(clip.ini+Math.floor(i*clip.n/count)),verts=new Int16Array(keep.size*6);
   // Mano elevada. Los dedos y el asa de la lucerna se desplazan juntos.
   for(let j=0;j<n;j++){
    // Solo modificamos la cadena del brazo derecho. El peso de cada hueso
    // reparte la flexión del codo y evita estirar la túnica o los muslos.
    const p=j*6;
    for(let k=j*4;k<j*4+4;k++){
     const id=I[k],w=W[k]/255;
     if(!w||id<47||id>=70)continue;
     const [dx,dy,dz]=id===47?[.052,-.066,-.017]:id===48?[.058,-.064,-.037]:id===49?[.043,.044,.014]:[.064,.113,.082];
     const thickness=(id===48||id===49)?.014:0;
     a[p]+=(-dx+a[p+3]*thickness)*w;a[p+1]+=(dy+a[p+4]*thickness)*w;a[p+2]+=(dz+a[p+5]*thickness)*w
    }
   }
   const back=point(a,17),hand=point(a,59),head=point(a,73);
   for(let [j,z] of keep){
    for(let k=0;k<6;k++){
     const v=a[j*6+k]*(k%3===1?1:-1);
     if(!frames.length)(k<3?b.pos:b.norm).push(v);
     verts[z*6+k]=Math.round(v*(k<3?10000:30000))
    }
   }
   frames.push({verts,anchors:[...back.toArray(),...hand.toArray(),...head.toArray()]})
  }
 }
 scene.clips=clips;scene.frames=frames.length;
 // Clámide roja con pliegues, ribete doble y correa de cuero.
 const shape=(u,v)=>{
  const a=(u-.5)*3.54-v*.35,w=.256+.063*Math.sin(v*pi*.6),fold=(.016+.022*v)*sin(11*a+.52*cos(v*5));
  return V(sin(a)*(w+fold),.092-.904*v+.031*cos(a*3+v)+.03*sin(a*8)*v,.056+(.143+.104*v+fold)*cos(a)+.045*v*v)
 };
 cloth('Lana',0x81201c,72,23,shape,2,[2,3],(x,y,z)=>clamp(1.09+y*.54,.5,1.2));
 for(let edge of [.94,.976])cloth('Lana',0xd39148,72,2,(u,v)=>shape(u,edge+v*.011).add(V(0,0,.003)),2,[2,.07]);
 for(let j=0;j<3;j++){
  const p=[];for(let i=0;i<=22;i++){let a=turn*i/22;p.push(V(.223*cos(a),.089-j*.027+.023*sin(3*a),.134*sin(a)-.039))}cord('Lana',col(0x80201c,.8+rand()*.28),p,.043,2,8)
 }
 for(let i=0;i<5;i++){
  const line=Array.from({length:28},(_,j)=>shape(1-i*.012,j/27).add(V(.003,.002,.004)));
  cord('Lana',i===1?0xb3552e:0x872622,line,.006,2)
 }
 cloth('Madera',0x774425,6,16,(u,v)=>V(.168+u*.059-.45*v,.131-.698*v,.153+sin(pi*v)*.19),2);
 for(let j=0;j<4;j++)orb('Oro',0xc19150,V(.194-.025*j,.124-.039*j,.159+.0328*j),[.005,.006,.003],2,7);
 const shield=V(-.103,-.211,.363),rad=.38;
 const p=(a,r)=>V(shield.x+sin(a)*r,shield.y+cos(a)*r,shield.z+.058*(1-(r/rad)**2));
 cloth('Cobre',0xa87743,76,15,(u,v)=>p(turn*u,(.0005+v)*rad),2,[2,1.5]);
 for(let r of [.372,.342,.286,.07]){
  const g=new T.TorusGeometry(r,r>.36?.014:.006,7,66);g.translate(shield.x,shield.y,p(0,r).z);put(g,'Oro',0xc6924f,2)
 }
 for(let i=0;i<32;i++)orb('Oro',0xca9041,p(i*turn/32,.321),[.008,.008,.009],2,6);
 for(let side of [-1,1]){
  const stem=t=>shield.clone().add(V(side*(.119*sin(t*1.83)-.012),-.202+.39*t,.067-.013*(2*t-1)**2));
  cord('Oro',0xe8b868,Array.from({length:14},(_,i)=>stem(i/13)),.006,2);
  for(let j=0;j<7;j++)for(let dir of [-1,1]){
   const g=new T.SphereGeometry(1,8,6);g.scale(.011,.037,.008).rotateZ(-dir*.59);const v=stem(.24+j*.106).add(V(.019*dir,.019,.002));g.translate(...v.toArray());put(g,'Oro',0xdfb05c,2)
  }
 }
 // Mechones de pelo y barba sobre la cabeza animada.
 for(let i=0;i<445;i++){
  const a=rand()*turn,b=rand(-.58,1.49);
  if(sin(a)<-.54&&b<.73)continue;
  const r=rand(.104,.139),wave=rand(-.062,.062),phase=rand(0,turn),len=rand(.006,.015);
  const pts=Array.from({length:8},(_,j)=>V(cos(a+j*wave)*r*cos(b)+.01*sin(j*1.3+phase),.074+sin(b)*.14-j*len+.005*sin(j+phase),sin(a+j*wave)*r*cos(b)+.012*cos(j*1.39+phase)));
  cord('Lana',col(0x302320,rand(.38,1.29)),pts,rand(.0035,.011),7,5)
 }
 for(let j=0;j<41;j++){
  const a=rand(-1.16,1.16);
  orb('Lana',0x362622,V(.082*sin(a),-.014+.061*Math.abs(sin(a)),.026-.125*cos(a)),[.024,.029,.026],7,6)
 }
 // El cuerpo de la lámpara y la llama usan el anclaje de la mano.
 profile('Cobre',0xb0682e,.047,.012,.062,[[.001,0],[.057,.01],[.101,.042],[.107,.06],[.093,.065],[.081,.058],[.032,.036],[.001,.036]],28,3);
 rod('Cobre',0x754429,V(0,-.025,0),V(.019,.039,-.049),.013,.018,10,3);
 orb('Tierra',0xc38560,V(.003,.002,.027),[.047,.055,.043],3,16);
 for(let i=0;i<4;i++){
  const y=.032-.021*i;
  cord('Tierra',0xbd805c,[V(-.017,y,.036),V(.019,y,.041),V(.047,y,.015),V(.042,y,-.009)],.011,3,7)
 }
 cord('Tierra',0xcc8863,[V(-.031,.003,.027),V(-.044,.045,.02),V(-.029,.065,.016),V(-.014,.066,.002)],.014,3,8);
 cord('Cobre',0xba8243,[V(-.019,.051,-.028),V(-.067,.106,.011),V(-.045,.025,.035),V(.026,.043,.005)],.01,3);
 orb('Calido',0xffb637,V(.125,.096,-.071),[.015,.046,.017],4);
 return frames
}
