import {T,V,C,pi,turn,rand,clamp,lerp,scene,height,col,put,box,rod,orb,cord,cloth,obstacle,light,profile,block,batch} from './base.mjs';
const oak=0x77523e,dark=0x241d19,iron=0x46342d,stone=0xb3a38b,earth=0xb55435;
const sin=Math.sin,cos=Math.cos;
function ground(){
 // Bajo los adoquines hay una base continua que reproduce las alturas de los peldaños.
 let last=-13,h=0;
 for(const [a,n,w,r] of [...scene.stairs,[49,0,0,0]]){
  const mid=(last+a)*.5;
  box('Tierra',0x604e40,0,h-.121,mid,10,.19,a-last);
  let d=last;
  while(d<a-.005){
   const l=Math.min(a-d,rand(.37,.72)),D=d+l*.5;let x=-4.5;
   while(x<4.4){
    const b=rand(.41,1.14),y=h+rand(-.011,.013);
    const shade=rand(.45,.84)*clamp(1.25-Math.abs(x)*.12,.54,1);
    block('PiedraMojada',col(0x998e81,shade),x+b*.5,y-.08,D,b-.009,.152,l-.012,rand(-.017,.017),rand(.018,.048),.015);
    x+=b
   }
   d+=l
  }
  for(let i=0;i<n;i++){
   h+=r;
   const D=a+w*(i+.5);let x=-4.45;
   while(x<4.46){
    const b=rand(.84,1.83);block('PiedraMojada',col(0x988b7e,rand(.63,.98)),x+b/2,h-.128,D,b-.011,.25,w-.003,0,.03,.008);x+=b
   }
  }
  last=a+w*n
 }
 for(let i=0;i<165;i++){
  const x=rand(-3.3,3.2),d=rand(-8,42),s=rand(.17,.79);
  if(scene.stairs.some(([a,n,w])=>d>a-.7&&d<a+n*w+.7))continue;
  const g=new T.CircleGeometry(1,28),p=g.attributes.position;
  for(let j=1;j<=28;j++){const r=rand(.68,1.28);p.setXY(j,p.getX(j)*r,p.getY(j)*r)}
  p.setXYZ(29,p.getX(1),p.getY(1),0);
  g.rotateX(-pi/2).scale(s,1,s*.63).translate(x,height(d)+.004+rand(0,.001),-d);put(g,'Agua',0x554d47)
 }
 for(let j=0;j<1250;j++){
  const d=rand(-8,42),x=(j%2?1:-1)*rand(1.48,4.23),s=rand(.009,.058);
  const g=new T.IcosahedronGeometry(s);g.scale(1,.53,1.37).rotateY(rand()*6).translate(x,height(d)+.012,-d);
  put(g,'Roca',col(0x908679,rand(.4,1.14)),0,-1.7)
 }
 for(let j=0;j<206;j++){
  const a=rand()*turn,r=rand(.06,.79),x=2.27+r*cos(a),d=2.89+r*sin(a);
  orb('Teja',col(0xd49b54,rand(.56,1.4)),C(x,.017,d),[.019,.008,.01],0,5)
 }
}
function windowAt(s,x,y,d,w,hot,lower){
 const hh=lower?2.36:1.04;
 box('Negro',0x140e0c,x-s*.035,y,d,.07,hh,w);
 if(hot){
  box('Calido',0xff9839,x-s*.085,y,d,.02,hh*.88,w*.93);
  light(x-s*.38,y,d,5.75,4.9);
 }
 for(let i=0;i<2;i++){
  const k=i===0?-1:1;
  box('Madera',oak,x-s*.144,y,d+k*w/2,.2,hh+.14,.12);
  box('Madera',oak,x-s*.144,y+k*hh/2,d,.22,.141,w+.29)
 }
 const n=lower?7:10;
 for(let j=0;j<n;j++){
  const f=(j+.5)/n-.5;
  box('Madera',col(oak,rand(.39,.91)),x-s*.11,lower?y:y+hh*f,lower?d+w*f:d,.08,lower?hh:hh/n*.84,lower?w/n*.947:w,0,0,lower?[1.1,.22]:[.42,1])
 }
 if(!lower)box('Madera',0x483a26,x-s*.18,y,d,.064,hh,.066);
 else for(let j=0;j<3;j++)box('Madera',0x4a3626,x-s*.165,y+.75*(j-1),d,.092,.13,w)
}
function house(s,d,w,floors=2,x0=4.46){
 const x=s*x0,H=height(d-w*.5),high=2.96*floors+.25,b=high+H,center=x+s*2.65;
 box('Muro',col(0xe4cfaf,rand(.76,1.1)),center,H+high*.5-.34,d,5.31,high+.68,w);
 box('Roca',0x564f42,center,H-4.1,d,5.31,7.3,w);
 box('Muro',col(0x9b472f,rand(.65,1.08)),x-s*.013,H+.89,d,.052,1.39,w-.023);
 const rows=3;
 for(let j=0;j<rows;j++){
  let start=d-w*.5;
  while(start<d+w*.5-.06){
   let len=Math.min(d+w*.5-start,rand(.41,1));
   block('Roca',col(0x998d78,rand(.42,.93)),x-s*.058,H+.268*j-.075,start+len*.5,.21,.266,len-.016,0,.022,.006);
   start+=len
  }
 }
 for(let i=0;i<floors;i++){
  const y=H+i*2.96;
  if(i)box('Madera',iron,x-s*.07,y,d,.19,.15,w);
  if(i===0)windowAt(s,x,y+1.23,d-.18*w,1.21,false,true);
  for(let f of i?[-.255,.23]:[.265])windowAt(s,x,y+1.77,d+f*w,.84,rand()>.42||i===0&&d<16,false)
 }
 // Los marcos y las vigas se leen a corta distancia.
 for(let t of [-1,1])box('Madera',col(oak,.78),x-s*.033,b*.5+H*.5,d+w*t*.483,.14,high,.15);
 for(let t=-w*.5;t<w*.5;t+=.61)box('Madera',iron,x-s*.21,b-.116,d+t,.67,.2,.129);
 for(let t of [-1,1]){
  const dir=s*t;
  box('Teja',0x94492f,center+dir*1.52,b+.35,d,3.34,.14,w+.61,[0,0,-dir*.29]);
  for(let z=-w*.5-.19;z<w*.5+.31;z+=.22)rod('Teja',col(earth,rand(.56,1.16)),C(center+dir*3.13,b-.015,d+z),C(center,b+.91,d+z),.084,.078,6,0,[.4,2]);
 }
 if(floors>1&&rand()>.5){
  box('Madera',oak,x-s*.44,H+3.03,d,1,.17,w*.71);
  for(let z=-w*.34;z<w*.34;z+=.24)box('Madera',dark,x-s*.9,H+3.58,d+z,.047,1,.052);
  box('Madera',oak,x-s*.89,H+4.03,d,.085,.097,w*.74)
 }
}
function pot(x,y,d,s,kind=0,tilt=0){
 const c=col([0xb66940,0x985039,0xb67850,0x9d764d][kind%4],rand(.74,1.05));
 const coords=[[0,0],[.154,0],[.148,.06],[.213,.156],[.28,.47],[.259,.586],[.209,.64],[.134,.69],[.115,.783],[.137,.804],[.134,.845],[.099,.85],[.099,.8],[.082,.695],[.172,.591],[.142,.38],[0,.366]].map(p=>p.map(t=>t*s));
 profile('Teja',c,x,y,d,coords,22,0,tilt);
 for(let dir of [-1,1]){
  const handle=[[.128,.78],[.201,.826],[.282,.77],[.297,.678],[.248,.57]].map(([X,Y])=>C(x+dir*X*s,y+Y*s,d));
  if(!tilt)cord('Teja',c,handle,.029*s)
 }
 if(!tilt)for(const h of [.202,.571,.599]){
  const g=new T.TorusGeometry((h<.3?.224:h<.58?.266:.25)*s,.007*s,5,21);g.rotateX(pi/2);g.translate(x,y+h*s,-d);put(g,'Tierra',0x633622)
 }
}
function stall(s,d,w,shade){
 let y=height(d-w*.5),x=s*2.29;
 obstacle(s*3.42,d,2.01,w+.14);
 for(let f of [-1,1]){
  const dd=d+f*w*.5;
  rod('Madera',0x62412e,C(x,y-.05,dd),C(x+s*.12,y+2.64,dd),.058,.061,9,0,[.62,1.7]);
  rod('Madera',oak,C(x+s*.115,y+2.4,dd),C(s*4.4,y+3.19,dd),.049,.055);
  cord('Lana',0x996547,[C(x+s*.08,y+2.5,dd),C(x-s*.23,y+1.55,dd),C(x-s*.38,y+.055,dd)],.01)
 }
 for(let j=0;j<4;j++){
  const f=(u,v)=>{
   const a=(j+u)/4,b=sin(a*pi),k=sin(v*pi);
   return C(s*(4.44-2.065*v),y+3.24-.791*v-.355*b-.239*k+.045*sin(a*turn*10)*k,d+(a-.5)*w)
  };
  cloth('Lana',col(shade,j%2?.96:.81),14,16,f,0,[1,2]);
  cloth('Lana',shade,16,3,(u,v)=>{const a=f(u,1);a.y-=v*(.14+.025*sin(4*pi*u));a.x+=v*.037*sin(u*12);return a},0,[1,.27])
 }
 const z=s*3.15;
 box('Madera',oak,z,y+.91,d,1.18,.11,w*.88);
 for(let q of [-1,1])for(let f of [-1,1])box('Madera',iron,z+q*.5,y+.45,d+w*.38*f,.104,.93,.12);
 cloth('Lana',0xc8ad85,16,9,(u,v)=>C(z-s*(.58+.028*sin(44*u)+.04*v),y+.95-v*(.57+.025*sin(21*u)),d+(u-.5)*w*.37));
 for(let k=0;k<6;k++)pot(z+rand(-.21,.2),y+.974,d+(k-2.5)*w*.124,rand(.37,.73),k);
 for(let i=0;i<3;i++)pot(s*2.4,y+.01,d+w*.5-.36-i*.52,rand(.56,.92),i)
}
function well(){
 const [x,d]=scene.well;
 for(let j=0;j<5;j++){
  const n=j===4?13:15;
  for(let i=0;i<n;i++){
   const a=(i+(j%2)*.5)*turn/n,r=j===4?.997:.972;
   block('Roca',col(j<2&&i%3?0x807d55:0xb4a38c,rand(.45,1.11)),x+sin(a)*r,j*.211+.105,d-cos(a)*r,turn*r/n+.025,.222,j===4?.37:.316,a,.038,.023)
  }
 }
 profile('Negro',0x060b0b,x,-.1,d,[[.85,1.13],[.85,.22],[0,.22]],40);
 profile('Agua',0x40525b,x,.19,d,[[.84,.02],[0,.02]],36);
 for(const dir of [-1,1]){
  const X=x+dir*1.001;
  block('Madera',0x68472d,X,1.36,d,.176,2.735,.214,.02,.027,.014);
  for(let j=0;j<2;j++)box('Cobre',0x7d6142,X,1.17+j*1.15,d,.184,.073,.226);
  for(let j=0;j<6;j++){
   const g=new T.TorusGeometry(.144,.014,6,18);g.rotateY(pi*.5);g.translate(X+(j-2.5)*.026,2.418,-d);put(g,'Lana',0xb38a5b)
  }
 }
 rod('Madera',0x724d31,C(x-1.22,2.421,d),C(x+1.28,2.421,d),.118,.115,16,0,[.8,2]);
 for(let j=0;j<12;j++){
  const g=new T.TorusGeometry(.125,.016,5,21);g.rotateY(pi*.5);g.translate(x+(j-5.5)*.029,2.425,-d);put(g,'Lana',col(0xb18b5d,rand(.58,1)))
 }
 for(let i=0;i<3;i++){
  let p=[];for(let j=0;j<=96;j++)p.push(C(x+.015*sin(j*.91+i*2.095),2.436-j*.022,d-.115+.016*cos(j*.91+i*2.095)));
  cord('Lana',0x98734e,p,.013,0,4)
 }
 for(let [x0,d0,s,k] of [[3.19,3.17,1.27,0],[3.72,3.28,1.04,1],[2.67,2.98,.93,2],[3.87,2.7,.67,0],[1.04,5.18,.78,1],[3.67,5.15,.84,3]])pot(x0,.015,d0,s,k);
 pot(2.31,.286,2.64,1,1,pi*.49);
 obstacle(3.13,3.06,1.98,1.08);
 // Lienzo y cuerdas abandonadas.
 for(let i=0;i<5;i++){
  const g=new T.TorusGeometry(.29+.018*i,.021,5,28);g.rotateX(pi*.5);g.translate(1.136,.045+i*.026,-3.95);put(g,'Lana',0x886440)
 }
}
function tree(x,y,d,s){
 rod('Madera',0x302a1f,C(x,y,d),C(x,y+s*4,d),s*.17,s*.057,7);
 const g=new T.SphereGeometry(1,12,17),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const Y=p.getY(i),f=(.64-Y*.24)*rand(.72,1.22);
  p.setXYZ(i,x+p.getX(i)*s*f,y+(3.63+Y*3.21)*s,-d+p.getZ(i)*s*f)
 }
 g.computeVertexNormals();put(g,'Verde',col(0x2d4439,rand(.58,1.3)),0,[2,4])
}
function temple(){
 const x=17,d=63,y=13.95;
 for(let j=0;j<3;j++)box('Roca',0xc1b79f,x,y+j*.27,d,14.4-.54*j,.31,12-j*.52);
 for(let j=0;j<7;j++)for(let f of [-1,1]){
  const X=x+(j-3)*1.933,D=d+f*4.7;
  rod('Muro',0xddd4bc,C(X,y+.67,D),C(X,y+5.22,D),.419,.335,18,0,[2,3]);
  box('Roca',stone,X,y+5.28,D,1,.27,.99);
  box('Roca',stone,X,y+.8,D,.96,.29,.97)
 }
 box('Muro',0x635d56,x,y+3,d,9,4.4,7);
 box('Roca',0xede0c2,x,y+5.85,d,13.3,.96,10.69);
 box('Roca',0x908369,x,y+6.41,d,13.78,.23,11);
 for(let i=-9;i<=9;i++)box('Roca',0xb1a78d,x+i*.69,y+5.86,d-5.43,.2,.75,.19);
 for(let f of [-1,1])box('Roca',0xd3c3a9,x+f*3.44,y+7.26,d,7.26,.33,11.44,[0,0,-f*.22]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x-6.75,y+6.48,-d+5.38,x+6.75,y+6.48,-d+5.38,x,y+7.97,-d+5.38],3));
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));g.computeVertexNormals();put(g,'Muro',0xa69b85);
 for(const dir of [-1,1]){light(x+dir*4.3,y+1.51,d-4.9,19,7,0xffcb8d)}
 for(let j=0;j<67;j++){
  const a=j*2.399,r=Math.sqrt(j/67)*17.2,X=x+cos(a)*r,D=d+sin(a)*r;
  const top=15.1-Math.max(0,r-7)*.65+rand(-1,.11);
  const g=new T.DodecahedronGeometry(1,1);g.rotateY(rand()*turn);g.scale(rand(3.6,6),12,rand(3.6,5.1));g.translate(X,top-12,-D);
  put(g,'Roca',col(0x5e605b,rand(.55,.88)),0,-.17);
  if(r>10&&rand()>.28&&D>d)tree(X,top-.86,D,rand(.55,1.32))
 }
}
function masked(){
 const x=1.095,d=5.58;
 const point=(u,y,v)=>C(x+u,y*1.126,d+v);
 // Pliegues verticales irregulares en el manto.
 cloth('Lana',0x282e36,56,23,(u,v)=>{
  const a=u*turn,r=(.17+.176*Math.min(1,v*6)+.19*v)*(1+.079*sin(a*13+2*v)+.051*cos(a*7));
  return point(cos(a)*r,1.83*(1-v)+.027*sin(a*17),sin(a)*r*.77)
 },5,[3,2]);
 const hood=(u,v)=>{
  const a=(u-.5)*5.11,b=(v-.5)*pi*.97,w=(.25+.045*v)*cos(b)+.03;
  return point(sin(a)*w,1.79+.356*sin(b),cos(a)*w+.015)
 };
 cloth('Lana',0x1d2126,34,20,hood,5,[1.5,1.6]);
 for(let k=0;k<6;k++){
  const pts=Array.from({length:28},(_,i)=>{
   let a=(i/27-.5)*pi*1.12,r=.235+k*.018;
   return point(sin(a)*r,1.725-k*.027-(.14+k*.025)*cos(a)+.022*sin(4*a+k*.34),-cos(a)*r*.89-.042)
  });
  cord('Lana',k%2?0x373a40:0x282e34,pts,.024,5,7)
 }
 orb('Negro',0x100f10,point(0,1.797,-.064),[.23,.307,.214],5,22);
 orb('Mascara',0xc99956,point(0,1.797,-.195),[.157,.217,.127],5,32);
 for(let k of [-1,1]){
  orb('Negro',0x100c0b,point(k*.062,1.84,-.307),[.042,.022,.017],5);
  cord('Oro',0xb28e52,[point(k*.017,1.854,-.321),point(k*.069,1.884,-.309),point(k*.119,1.861,-.271)],.011,5);
  cord('Negro',0x251807,[point(k*.066,1.824,-.31),point(k*.069,1.772,-.307),point(k*.076,1.725,-.297)],.004,5);
 }
 rod('Mascara',0xe8c689,point(0,1.769,-.337),point(0,1.864,-.305),.021,.009,8,5);
 orb('Negro',0x100808,point(0,1.701,-.309),[.045,.038,.014],5);
 cord('Cobre',0xb99458,[point(-.052,1.665,-.293),point(-.039,1.733,-.314),point(.03,1.74,-.314),point(.052,1.667,-.293)],.008,5)
}
function skyline(){
 cloth('Cielo',0xffffff,120,56,(u,v)=>{
  const a=(u-.5)*turn,b=(.5-v)*pi;
  return C(156*sin(a)*cos(b),156*sin(b),156*cos(a)*cos(b))
 },6);
 box('Mar',0x355d7a,54,-3.15,31,104,.14,165,0,0,-.04);
 // La V del plano crece de abajo hacia arriba, la del PNG en sentido contrario.
 const sk=batch('Cielo',6);for(let i=1;i<sk.uv.length;i+=2)sk.uv[i]=1-sk.uv[i];
 for(let j=0;j<3;j++){
  const h=Array.from({length:121},(_,i)=>6+j*2+4*sin(i*.36+j)+rand(-2,3));
  cloth('Roca',0x455664,120,4,(u,v)=>{
   const a=u*turn,r=78+18*j+v*12;
   return C(sin(a)*r,h[Math.round(u*120)]*(1-v)-v*6,cos(a)*r)
  },0,[18,3])
 }
 for(let j=0;j<41;j++){
  const d=rand(45,76),x=rand(-43,6);tree(x,2.44,d,rand(.65,1.68))
 }
}
export function generate(){
 ground();well();masked();skyline();temple();
 for(const [dir,first,widths] of [[-1,-12,[6.8,6.3,6.8,5.9,7.03,7.7,5.32,7.3,7.8]],[1,-10,[7.1,3.91]]]){
  let s=first;
  for(let w of widths){house(dir,s+w*.5,w,rand()>.69?1:2,rand(4.21,4.53));s+=w+.18}
 }
 house(1,16.3,5.73,1,11.56);house(1,26.5,6.61,1,15.75);
 obstacle(4.64,-5.15,1.44,12.6);
 obstacle(4.23,9.23,2,4.55);
 light(.29,1.82,6.18,3.54,5.5,0xa0ccff);
 light(1.47,1.97,9.13,10.8,8,0x88baff);
 light(-.81,1.18,6.75,4.5,4,0xffac5d);
 light(1.11,1.65,3.28,1.63,4.75,0xffca90);
 light(.68,2.52,4.5,1.94,3.5,0xa4cdff);
 for(let [s,d,w,c] of [[-1,4.32,4.66,0xe5a34d],[-1,9.3,3.92,0xb47c39],[-1,16.8,3.25,0xbb6a3d],[-1,25,4.68,0xb59563],[1,15.93,2.92,0xc89049],[-1,34,4.69,0xb45e37]])stall(s,d,w,c);
 for(let d=-9;d<47;d+=.68){
  const y=height(d),x=d<7.4?5.25:4.238;
  for(let j=0;j<3;j++)block('Roca',col(0x80776b,rand(.65,1.13)),x,y+j*.235+.043,d,.54,.238,.68,.01,.025,.009);
  if(d>1&&d<45)box('Roca',0x736855,x+.03,y*.5-1.675,d,1,y+3.18,.695)
 }
 for(let d of [9.4,18.3,21.28,31,34.4,41,46]){
  tree(5.16,height(d)-.4,d,d<24?.53:rand(.79,1.21));tree(-4.83,height(d),d+2.3,rand(1.14,1.74))
 }
 for(let d of [1.71,7.24,11.71,17.4,23.21,31.8,41.72]){
  const x=-2.18,y=height(d)+2.11;
  rod('Madera',oak,C(x,y-2.21,d),C(x,y+.07,d),.052);
  obstacle(x,d,.28,.32);
  profile('Cobre',0x765030,x,y,d,[[.015,0],[.16,.11],[.16,.138],[0,.12]],12);
  orb('Calido',0xffb35b,C(x,y+.19,d),[.053,.116,.043]);light(x,y+.26,d,5.2,5.4)
 }
 for(let j=0;j<13;j++){
  const x=rand(-3.2,2.9);block('Roca',0x8a847b,x,height(46)+.34,46.6,1.13,rand(.68,1.46),.86,rand(0,6))
 }
 for(let i=0;i<5;i++)pot(-3.45,height(22),22+i*.68,rand(.72,1.25),i);
 // Extremo sur y plaza del puerto.
 for(let i=0;i<5;i++)tree(-4.4+i*2.1,0,-10,rand(.73,1.46));
 house(-1,-16.3,6.3);house(1,-15,8.5);
 box('Roca',0x736453,0,.465,-9.13,10,.97,.45);
 for(let i=0;i<4;i++){pot(-2.01-i*.46,.01,-5+rand(-.44,.32),rand(.67,1.05),i)}
 obstacle(4.46,7.89,1.33,1.92);
 obstacle(4.46,27.18,1.33,36.98);
 box('Roca',0x56493a,6.52,-2.16,4.31,4.4,4.1,10.72);
 box('Muro',0x94816b,14.2,-.74,16.3,5.46,2.25,5.69);
 box('Muro',0x94816b,18.4,.2,26.5,5.46,3.54,6.55);
 // Luz cálida al fondo del puerto y en el pórtico.
 for(let i=0;i<38;i++){
  const x=rand(19,46),d=rand(34,68),h=rand(-1.3,1.1);
  box('Muro',0x937658,x,h-2.1,d,rand(1.4,3.9),4.3,2.9);
  for(let j=0;j<3;j++)box('Calido',0xffac50,x-.59+.56*j,h-.49,d-1.48,.21,.38,.12)
 }
 for(let j of [-2,-1,1,2])box('Calido',0xffbc68,17+j*1.82,16,59.42,.34,2.36,.25);
 for(let i=0;i<45;i++){
  const d=rand(12.5,33),x=rand(6.7,18.1),y=height(d)-rand(1.12,2.8);
  const g=new T.DodecahedronGeometry(1,1);
  g.rotateY(rand()*turn);g.scale(rand(1.62,3.13),3.7,rand(1.9,3.1));g.translate(x,y-3.52,-d);
  put(g,'Roca',col(0x756851,rand(.52,.98)),0,-.34)
 }
 // Puertas y un pequeño balcón sobre las paredes que dan al puerto.
 for(const [x,d,y] of [[14.18,13.43,1.09],[18.39,23.18,1.93],[7.07,1.19,0]]){
  box('Muro',0x973b26,x,y+.55,d-.04,5.2,.96,.092);
  for(let f of [-1,1]){
   box('Calido',0xff9439,x+f*1.25,y+1.86,d-.092,.83,.94,.06);
   for(let j=0;j<9;j++)box('Madera',oak,x+f*1.25,y+1.43+j*.108,d-.14,.99,.084,.093);
   for(let j of [-1,1])box('Madera',iron,x+f*1.25+j*.45,y+1.86,d-.19,.091,1.11,.072)
  }
 }
 // Sombra de contacto horneada en los colores de la piedra.
 const paving=batch('PiedraMojada');
 for(let j=0;j<paving.pos.length;j+=3){
  const x=paving.pos[j],d=-paving.pos[j+2];
  const dark=clamp((Math.hypot(x-2.38,d-4.35)-.89)*1.48,.34,1)*clamp((Math.hypot(x-3,d-2.98)-.51)*1.37,.32,1);
  for(let c=0;c<3;c++)paving.col[j+c]*=dark
 }
}
