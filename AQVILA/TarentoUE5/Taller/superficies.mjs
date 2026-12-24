import {png,clamp,lerp,rand,pi,turn,out,repo} from './base.mjs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
const grid=Float32Array.from({length:65536},()=>rand());
const smooth=t=>t*t*(3-2*t);
function noise(x,y,n,m=n){
 x*=n;y*=m;let i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j);
 const at=(u,v)=>grid[((u+n*32)%n+((v+m*32)%m)*257)&65535];
 return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b)
}
function fb(x,y,n,m=n){
 return noise(x,y,n,m)*.44+noise(x,y,n*2,m*2)*.24+noise(x,y,n*4,m*4)*.16+noise(x,y,n*8,m*8)*.1+noise(x,y,n*16,m*16)*.06
}
for(const [id,power] of Object.entries({caliza:1.75,cal:.89,madera:1.27,metal:.38,tela:1.02,hojas:1.63,mar:.72,charco:.29})){
 const n=512,values=new Float32Array(n*n);
 png(id,n,n,(i,j)=>{
  const x=i/n,y=j/n,f=fb(x,y,6),w=fb(x,y,24),fine=rand(),r=noise(x,y,135),vein=Math.abs(fb(x+f*.08,y,11,19)-.5);
  let t,v;
  if(id==='caliza'||id==='cal'){
   let chip=Math.max(0,.35-f)*2.8+Math.max(0,.36-w)*1.98;
   let cracks=Math.max(0,1-vein*104)*Math.max(0,.53-w)*2.7;
   t=147+f*72+w*70+r*30+fine*29-chip*118-cracks*73;
   v=f*.27+w*.23+r*.065+fine*.036-chip*.16-cracks*.12
  }else if(id==='madera'){
   let bend=noise(x,y,4,3);
   let g=fb(x+.018*bend+.006*w,y,67,5);
   t=92+g*188+r*26+fine*23;v=g*.42+fine*.034
  }else if(id==='metal'){
   let scratch=noise(x+w*.01,y,103,7)>.8?.65:0;
   t=104+f*92+w*83+fine*36+scratch*70;v=f*.25+w*.24+fine*.038+scratch*.11
  }else if(id==='tela'){
   let u=Math.cos(i*pi*.5)*Math.sin(j*pi*.5);
   t=122+f*121+u*26+fine*48;v=.075*u+w*.12+fine*.08
  }else if(id==='hojas'){t=44+f*110+fine*80+w*111;v=f*.22+w*.37+fine*.14}
  else if(id==='mar'){const h=fb(x,y,12,126);t=86+h*142;v=h*.49+f*.1}
  else{t=178+w*82;v=f*.34+w*.066+r*.017}
  values[i+j*n]=v;
  return [t*1.013,t,t*.97]
 });
 const at=(x,y)=>values[(x&511)+(y&511)*512];
 png(id+'_N',n,n,(i,j)=>{
  const x=(at(i-1,j)-at(i+1,j))*power*2.7,y=(at(i,j-1)-at(i,j+1))*power*2.7,l=127/Math.hypot(x,y,1);
  return [128+x*l,128+y*l,128+l]
 })
}
const sw=3072,sh=1536;
png('cielo',sw,sh,(i,j)=>{
 const angle=(i/sw-.5)*turn,lat=(.5-j/sh)*pi,h=Math.max(0,Math.sin(lat));
 const u=i/sw,v=j/sh;
 const a=fb(u,v,16,19),b=fb(u+a*.019,v+a*.033,75,92),c=fb(u+b*.013,v,165,182);
 const cloud=clamp((a*.58+b*.31+c*.11-.34)*4.9,0,1);
 const d=Math.hypot(angle-.434,lat-.282),disc=clamp((.032-d)*430,0,1);
 const glow=(.52*Math.exp(-d*6)+.47*Math.exp(-d*22))*(1-cloud*.83),t=.5+.5*cloud;
 const fog=clamp(1-h*4.8,0,1);
 const lum=(1.03-t)*.59+glow*1.5+disc*(.93-.42*c)+fog*.22;
 const star=rand()>.998&&h>.19&&cloud<.2?rand(0,57):0;
 return [9+lum*114+disc*88+star,18+lum*159+disc*55+star,32+lum*198+disc*33+star]
});
for(const key of ['color','normal'])execFileSync('ffmpeg',['-v','error','-y','-i',resolve(repo,'assets/soldados/hondero_'+key+'.webp'),'-frames:v','1',resolve(out,key==='color'?'piel.png':'piel_N.png')],{windowsHide:true});
console.log('Texturas generadas en '+out)
