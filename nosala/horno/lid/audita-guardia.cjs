// Auditoría completa de los 13 movimientos de El muerto de guardia (30 Hz):
// - Cruces > 5 mm de mano derecha, antebrazo derecho y espada contra cara, tronco, muslos y escudo
// - Falda atravesando la cara delantera del escudo
// - Ángulos de muñeca derecha (extensión/flexión y lado) y triángulos totales
// - Fotos exactas de los 5 segundos señalados + falda/escudo (--fotos <dir>) y cuadros de vídeo (--video <dir>)
// Uso: NODE_PATH=/tmp/pw-node/node_modules node nosala/horno/lid/audita-guardia.cjs [--fotos dir] [--video dir] [--strict]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../../..');
const NPM=process.env.NOSALA_NPM||'/tmp/nosala-v231/_g/npm';
const args=process.argv.slice(2);
const argVal=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:null};
const FOTOS=argVal('--fotos'),VIDEO=argVal('--video'),STRICT=args.includes('--strict');

const MIME={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',bin:'application/octet-stream',webp:'image/webp',jpg:'image/jpeg',png:'image/png',mp4:'video/mp4'};

(async()=>{
 const srv=http.createServer((q,r)=>{
  const u=decodeURIComponent(q.url.split('?')[0]);
  let f;
  if(u.startsWith('/_g/npm/'))f=path.join(NPM,u.slice('/_g/npm/'.length));
  else f=path.join(ROOT,u==='/'?'nosala/sala-guardia.html':u.replace(/^\/+/,''));
  if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('404 '+u)}
  const ext=path.extname(f).slice(1).toLowerCase();
  r.writeHead(200,{'content-type':MIME[ext]||'application/octet-stream'});
  fs.createReadStream(f).pipe(r);
 }).listen(0,'127.0.0.1');
 await new Promise(ok=>srv.once('listening',ok));
 const port=srv.address().port;
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const page=await browser.newPage({viewport:{width:640,height:720}});
 const errs=[];
 page.on('pageerror',e=>errs.push(e.message));
 await page.goto(`http://127.0.0.1:${port}/nosala/sala-guardia.html`,{waitUntil:'domcontentloaded'});
 await page.waitForFunction('window.SALA?.listo',null,{timeout:90000});

 const res=await page.evaluate(async()=>{
  const S=window.SALA,R=S.R,M=S.M,Kt=R.talla,J=R.J_;
  const MOVS=[...document.querySelectorAll('#mo button')].map(b=>b.dataset.k);
  const {min,max,abs,sqrt,hypot,sin,cos,atan2,asin,PI}=Math;
  const GR=180/PI;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=v=>{const l=hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
  const qinv=q=>[-q[0],-q[1],-q[2],q[3]];
  const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
  const qrot=(q,v)=>{const tx=2*(q[1]*v[2]-q[2]*v[1]),ty=2*(q[2]*v[0]-q[0]*v[2]),tz=2*(q[0]*v[1]-q[1]*v[0]);return[v[0]+q[3]*tx+q[1]*tz-q[2]*ty,v[1]+q[3]*ty+q[2]*tx-q[0]*tz,v[2]+q[3]*tz+q[0]*ty-q[1]*tx]};
  const tor=(q,e)=>{let a=2*atan2(q[0]*e[0]+q[1]*e[1]+q[2]*e[2],q[3]);if(a>PI)a-=2*PI;if(a<-PI)a+=2*PI;return a};
  const sinV=(v,e)=>{const k=dot(v,e);return norm([v[0]-e[0]*k,v[1]-e[1]*k,v[2]-e[2]*k])};

  // Ejes anatómicos de muñeca derecha (desde R.D.BR.R)
  const bR=R.D.BR.R;
  // Verificar signo de bR.P: agarre está en la palma; palma = flexión (-) o (+)
  const pPalmSign=dot(bR.P,bR.gp)>=0?1:-1; // +1 si bR.P apunta hacia la palma (flexión), -1 si apunta al dorso (extensión)

  // Distancias punto -> cápsula (segmento AB, radio rA..rB) -> penetración (>0 si entra)
  const penCap=(p,A,B,rA,rB,rP)=>{
   const ab=sub(B,A),ab2=dot(ab,ab)||1e-8,u=max(0,min(1,dot(sub(p,A),ab)/ab2));
   const c=add(A,ab,u),d=hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2]);
   const rad=rA+(rB-rA)*u+rP;
   return rad-d;
  };
  // Penetración punto -> elipsoide local en hueso j con centro cLoc y radios [rx,ry,rz]
  const penEll=(p,pos,q,cLoc,rads,rP)=>{
   const d=qrot(qinv(q),sub(p,pos));
   const dx=(d[0]-cLoc[0])/(rads[0]+rP),dy=(d[1]-cLoc[1])/(rads[1]+rP),dz=(d[2]-cLoc[2])/(rads[2]+rP);
   const e=hypot(dx,dy,dz);
   if(e>=1)return 0;
   const mR=min(rads[0],rads[1],rads[2])+rP;
   return (1-e)*mR;
  };

  // Puntos de la falda en reposo (para medir si la falda atraviesa el escudo en el GPU)
  const gRopa=R.so.ropa.geometry;
  const rPos=gRopa.attributes.position,rI=gRopa.attributes.aI,rW=gRopa.attributes.aW;
  const faldaPts=[];
  for(let i=0;i<rPos.count;i+=3){
   const y=rPos.getY(i);
   if(y<.61||y>.96)continue;
   faldaPts.push([rPos.getX(i),y,rPos.getZ(i),[rI.getX(i),rI.getY(i),rI.getZ(i),rI.getW(i)],[rW.getX(i),rW.getY(i),rW.getZ(i),rW.getW(i)]]);
  }

  // Inspección rápida de la manga de iso[2] (para diagnosticar foto 4)
  const iso2=R.so.iso?.[2];
  let mangaInfo=null;
  if(iso2){
   const p=iso2.geometry.attributes.position,aI=iso2.geometry.attributes.aI,aW=iso2.geometry.attributes.aW;
   let minX=9,maxX=-9,minY=9,maxY=-9,nR=0,maxRadR=0;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(x<-.20&&y>1.05&&y<1.45){
     nR++;minX=min(minX,x);maxX=max(maxX,x);minY=min(minY,y);maxY=max(maxY,y);
     // distancia al eje del brazo derecho en reposo: hombro [-0.168,1.378,-0.012], dir [-0.6263,-0.7734,0.0981]
     const qx=x+.168,qy=y-1.378,qz=z+.012,t=qx*-.6263+qy*-.7734+qz*.0981;
     const rx=qx-(-.6263*t),ry=qy-(-.7734*t),rz=qz-(.0981*t);
     maxRadR=max(maxRadR,hypot(rx,ry,rz));
    }
   }
   mangaInfo={verts:p.count,nRightArm:nR,minX:+minX.toFixed(3),maxX:+maxX.toFixed(3),minY:+minY.toFixed(3),maxY:+maxY.toFixed(3),maxRadR:+maxRadR.toFixed(3)};
  }

  const out={triangulos:Math.round(R.tr),pPalmSign,mangaInfo,totalCruces5mm:0,peorPenMm:0,peorCaso:'',porMov:{}};
  const V3=R.es.o.position.constructor;
  const vA=new V3(),vB=new V3(),vC=new V3();

  for(const mov of MOVS){
   await S.entra(mov,0);
   S.para(true);
   const dura=S.Q.dura,nPasos=Math.floor(dura*30)+1;
   let cruces=0,peor=0,peorPar='',peorT=0;
   let maxExt=0,maxFlex=0,maxLado=0,faldaCruces=0,peorFaldaMm=0,peorFaldaT=0;
   const desglose={};

   for(let k=0;k<nPasos;k++){
    const ts=min(dura,k/30);
    const k60=min(S.Q.de.K.n()-1,ts*60);
    S.Q.de.K.pon(k60);
    const q_=S.Q.L[min(S.Q.L.length-1,Math.round(k60))];
    Object.assign(R.s,{x:q_.x,z:q_.z,ys:q_.ys,g:q_.g});
    R.so.o.updateMatrixWorld(true);
    R.es.o.updateMatrixWorld(true);
    R.xi.o.updateMatrixWorld(true);

    const s=R.s;
    const bonePos=j=>[s.x+s.X[j*3]*Kt,s.ys+s.X[j*3+1]*Kt,s.z+s.X[j*3+2]*Kt];
    const boneQ=j=>[s.G[j*4],s.G[j*4+1],s.G[j*4+2],s.G[j*4+3]];

    // Huesos del cuerpo
    const pPel=bonePos(0),pSp1=bonePos(1),pSp2=bonePos(2),pSp3=bonePos(3),qSp3=boneQ(3);
    const pHead=bonePos(6),qHead=boneQ(6);
    const pUL=bonePos(J['upperleg01.L']),pLL=bonePos(J['lowerleg01.L']);
    const pUR=bonePos(J['upperleg01.R']),pLR=bonePos(J['lowerleg01.R']);
    const pElbR=bonePos(J['lowerarm01.R']),pWriR=bonePos(J['wrist.R']),qElbR=boneQ(J['lowerarm01.R']),qWriR=boneQ(J['wrist.R']);

    // Medir muñeca derecha
    const qw=qmul(qinv(qElbR),qWriR);
    const tw=tor(qw,bR.F);
    const qs=qmul([bR.F[0]*sin(-tw/2),bR.F[1]*sin(-tw/2),bR.F[2]*sin(-tw/2),cos(-tw/2)],qw);
    const df=qrot(qs,bR.F);
    const angP=asin(max(-1,min(1,dot(df,bR.P))))*GR;
    const angT=asin(max(-1,min(1,dot(df,bR.T))))*GR;
    // Según signo de palma: flexión = hacia palma, extensión = hacia dorso
    const flex=pPalmSign>0?max(0,angP):max(0,-angP);
    const ext=pPalmSign>0?max(0,-angP):max(0,angP);
    maxFlex=max(maxFlex,flex);maxExt=max(maxExt,ext);maxLado=max(maxLado,abs(angT));

    // Puntos de espada en mundo
    vA.fromArray(R.xi.guarda).applyMatrix4(R.xi.o.matrixWorld);
    vB.fromArray(R.xi.punta).applyMatrix4(R.xi.o.matrixWorld);
    const sG=[vA.x,vA.y,vA.z],sP=[vB.x,vB.y,vB.z];
    R.so.puño('R',vC);
    const pMano=[vC.x,vC.y,vC.z];

    // Escudo en mundo (si visible)
    const escVis=R.es.o.visible;
    const invEsc=escVis?R.es.o.matrixWorld.clone().invert():null;
    const penEscudo=(p,rP)=>{
     if(!escVis)return 0;
     vC.set(p[0],p[1],p[2]).applyMatrix4(invEsc);
     const r=hypot(vC.x,vC.y);
     if(r>0.40+rP)return 0;
     const zSurf=r<.318?.033-.0205*(r/.318)**2:.0125-.0885*(1-sqrt(max(0,1-((r-.318)/.076)**2.2)));
     // Disco sólido entre zSurf-0.014 y zSurf+0.010
     const dz=abs(vC.z-(zSurf-0.002));
     return (0.012+rP)-dz;
    };
    const cruzaEscudoSeg=(a,b)=>{
     if(!escVis)return 0;
     vA.set(a[0],a[1],a[2]).applyMatrix4(invEsc);
     vB.set(b[0],b[1],b[2]).applyMatrix4(invEsc);
     const zA=vA.z-0.01,zB=vB.z-0.01;
     if(zA*zB>=0)return 0;
     const f=zA/(zA-zB);
     const ix=vA.x+(vB.x-vA.x)*f,iy=vA.y+(vB.y-vA.y)*f;
     const r=hypot(ix,iy);
     if(r>=0.39)return 0;
     return min(0.39-r,min(abs(zA),abs(zB)));
    };

    const midePunto=(nomP,p,rP)=>{
     const tests=[
      ['cara',penEll(p,pHead,qHead,[0,0.065*Kt,0.025*Kt],[0.085*Kt,0.108*Kt,0.098*Kt],rP)],
      ['tronco',max(penCap(p,pPel,pSp2,0.135*Kt,0.145*Kt,rP),penEll(p,pSp3,qSp3,[0,0.02*Kt,0.02*Kt],[0.155*Kt,0.175*Kt,0.125*Kt],rP))],
      ['muslos',max(penCap(p,pUL,pLL,0.088*Kt,0.062*Kt,rP),penCap(p,pUR,pLR,0.088*Kt,0.062*Kt,rP))],
      ['escudo',penEscudo(p,rP)]
     ];
     for(const[obj,pen]of tests){
      if(pen>0.005){
       const par=`${nomP}->${obj}`;
       if(!desglose[par]||pen>desglose[par].max)desglose[par]={n:(desglose[par]?.n||0)+1,max:pen,t:ts};
       else desglose[par].n++;
       if(pen>peor){peor=pen;peorPar=par;peorT=ts}
       return true;
      }
     }
     return false;
    };

    let hayCruceFrame=false;
    // Mano derecha (muñeca + palma)
    if(midePunto('mano',pMano,0.032*Kt))hayCruceFrame=true;
    // Antebrazo derecho (del 35% al 90% hacia muñeca para no contar la axila/codo con torso)
    for(const u of [0.35,0.55,0.75,0.92]){
     const pa=add(pElbR,sub(pWriR,pElbR),u);
     if(midePunto('antebrazo',pa,(0.034-0.008*u)*Kt))hayCruceFrame=true;
    }
    // Espada (10 muestras desde la guarda hasta la punta + cruce de segmento con escudo)
    if(R.xi.o.visible){
     for(let j=1;j<=10;j++){
      const u=j/10,ps=add(sG,sub(sP,sG),u);
      if(midePunto('espada',ps,0.010))hayCruceFrame=true;
     }
     const cs=cruzaEscudoSeg(sG,sP);
     if(cs>0.005){
      const par='espada->escudo(cruce)';
      desglose[par]={n:(desglose[par]?.n||0)+1,max:max(desglose[par]?.max||0,cs),t:ts};
      if(cs>peor){peor=cs;peorPar=par;peorT=ts}
      hayCruceFrame=true;
     }
    }
    if(hayCruceFrame)cruces++;

    // Falda vs cara delantera del escudo (en poses de pie con escudo)
    if(escVis&&!/^cae/.test(mov)){
     const tH=R.so.tex2.image.data,vu=R.un.vu_.value;
     let maxF=0;
     for(let fi=0;fi<faldaPts.length;fi++){
      const[px,py,pz,bi,bw]=faldaPts[fi];
      // Aplica VUELO_V igual que lid-vivo.js
      let k_=max(0,min(1,(0.985-py)/(0.985-0.60)));k_=k_*k_*(3-2*k_);
      k_=k_*k_*(0.75+0.25*sin(px*37+pz*29));
      const a_=vu.z*k_,c_=cos(a_),s_=sin(a_),qx=px-0.018,qz=pz-0.02;
      const vx=0.018+(qx*c_+qz*s_)+vu.x*k_;
      const vz=0.02+(-qx*s_+qz*c_)+vu.y*k_;
      const vy=py+(vu.x*vu.x+vu.y*vu.y)*2.2*k_-0.010*k_;
      // Skinning con matrices de R.so.tex2
      let wx=0,wy=0,wz=0;
      for(let c=0;c<4;c++){
       const w=bw[c];if(w<=0)continue;
       const o=bi[c]*12;
       wx+=w*(tH[o]*vx+tH[o+1]*vy+tH[o+2]*vz+tH[o+3]);
       wy+=w*(tH[o+4]*vx+tH[o+5]*vy+tH[o+6]*vz+tH[o+7]);
       wz+=w*(tH[o+8]*vx+tH[o+9]*vy+tH[o+10]*vz+tH[o+11]);
      }
      // Aplica ESC_F igual que lid-rival.js (en espacio local de so.o)
      const escC=R.un.escC_?.value,escN=R.un.escN_?.value;
      if(escC&&escC.w>0.01&&py<0.98){
       const dx=wx-escC.x,dy=wy-escC.y,dz=wz-escC.z;
       const zE=dx*escN.x+dy*escN.y+dz*escN.z;
       const rE=hypot(dx-escN.x*zE,dy-escN.y*zE,dz-escN.z*zE);
       const s1=max(0,min(1,(rE-0.22)/(0.39-0.22))),zL=-0.015-0.095*s1*s1*(3-2*s1);
       if(rE<escC.w&&zE>zL&&zE<0.26){
        const s2=max(0,min(1,(escC.w-rE)/0.05)),wE=s2*s2*(3-2*s2);
        wx-=escN.x*(zE-zL)*wE;wy-=escN.y*(zE-zL)*wE;wz-=escN.z*(zE-zL)*wE;
       }
      }
      // A mundo: R.so.o.matrixWorld
      vC.set(wx,wy,wz).applyMatrix4(R.so.o.matrixWorld).applyMatrix4(invEsc);
      const r=hypot(vC.x,vC.y);
      if(r<0.385){
       const zSurf=r<.318?.033-.0205*(r/.318)**2:.0125-.0885*(1-sqrt(max(0,1-((r-.318)/.076)**2.2)));
       const poke=vC.z-(zSurf-0.012);
       if(poke>maxF)maxF=poke;
      }
     }
     if(maxF>0.005){faldaCruces++;if(maxF*1000>peorFaldaMm){peorFaldaMm=maxF*1000;peorFaldaT=ts}}
    }
   }

   out.totalCruces5mm+=cruces;
   if(peor*1000>out.peorPenMm){out.peorPenMm=+(peor*1000).toFixed(1);out.peorCaso=`${mov} @${peorT.toFixed(2)}s ${peorPar}`}
   out.porMov[mov]={
    cuadros:nPasos,cruces5mm:cruces,peorMm:+(peor*1000).toFixed(1),peorPar,peorT:+peorT.toFixed(2),
    muneca:{ext:+maxExt.toFixed(1),flex:+maxFlex.toFixed(1),lado:+maxLado.toFixed(1)},
    faldaEscudo:{cuadros:faldaCruces,peorMm:+peorFaldaMm.toFixed(1),peorT:+peorFaldaT.toFixed(2)},
    desglose:Object.fromEntries(Object.entries(desglose).map(([k,v])=>[k,{n:v.n,maxMm:+(v.max*1000).toFixed(1),t:+v.t.toFixed(2)}]))
   };
  }
  return out;
 });

 console.log(JSON.stringify(res,null,2));

 if(FOTOS){
  fs.mkdirSync(FOTOS,{recursive:true});
  const tomas=[
   ['foto1_en_guardia_2.64','en_guardia',2.64,{g:Math.PI-0.5,a:0.08,d:2.9}],
   ['foto2_en_guardia_3.43_cara','en_guardia',3.43,{g:Math.PI-0.35,a:0.14,d:1.15,foco:'head'}],
   ['foto3_en_guardia_3.43_mano','en_guardia',3.43,{g:Math.PI-0.65,a:0.08,d:1.45,foco:'wrist.R'}],
   ['foto4_anda_2.75_codo','anda',2.75,{g:Math.PI-1.15,a:0.12,d:1.75,foco:'lowerarm01.R'}],
   ['foto5_te_pincha_3.03','te_pincha',3.03,{g:Math.PI-1.35,a:0.12,d:2.45}],
   ['foto6_falda_escudo_1.71','en_guardia',1.71,{g:Math.PI+0.05,a:0.06,d:2.55}],
   ['foto7_falda_escudo_2.29','en_guardia',2.29,{g:Math.PI+0.05,a:0.06,d:2.55}],
   ['foto8_te_pincha_carga','te_pincha',1.15,{g:Math.PI-1.35,a:0.10,d:2.6}],
   ['foto9_te_pincha_clava','te_pincha',1.46,{g:Math.PI-1.35,a:0.10,d:2.6}],
   ['foto10_cara_golpea','te_pega',1.35,{g:Math.PI-0.35,a:0.12,d:1.15,foco:'head'}],
   ['foto11_cara_encaja','le_das',0.68,{g:Math.PI-0.35,a:0.12,d:1.15,foco:'head'}]
  ];
  for(const[nom,mov,seg,cam]of tomas){
   const b64=await page.evaluate(async({mov,seg,cam})=>{
    const S=window.SALA,R=S.R,cv=document.getElementById('c');
    await S.entra(mov,seg);
    S.para(true);
    const k60=Math.min(S.Q.de.K.n()-1,seg*60);
    S.Q.de.K.pon(k60);
    const q_=S.Q.L[Math.min(S.Q.L.length-1,Math.round(k60))];
    Object.assign(R.s,{x:q_.x,z:q_.z,ys:q_.ys,g:q_.g});
    S.C.g=cam.g;S.C.a=cam.a;S.C.d=cam.d;S.C.li=false;
    const s=R.s,Kt=R.talla;
    if(cam.foco){
     const j=R.J_[cam.foco]*3;
     const fx=s.x+s.X[j]*Kt,fy=s.ys+s.X[j+1]*Kt+(cam.foco==='head'?0.06:0),fz=s.z+s.X[j+2]*Kt;
     S.C.f.set(fx,fy,fz);
    }else{
     let b=9,a=-9;for(let j=1;j<q_.X.length;j+=3){b=Math.min(b,q_.X[j]);a=Math.max(a,q_.X[j])}
     S.C.f.set(q_.x+q_.X[0],Math.max(.55,q_.ys+(a+b)/2+.04),q_.z+q_.X[2]);
    }
    const D=cam.d;
    S.M.cam.position.set(S.C.f.x-Math.sin(cam.g)*Math.cos(cam.a)*D,Math.max(.07,S.C.f.y+Math.sin(cam.a)*D),S.C.f.z-Math.cos(cam.g)*Math.cos(cam.a)*D);
    S.M.cam.lookAt(S.C.f);
    S.M.dibuja(1e-4,S.C.f);
    return cv.toDataURL('image/jpeg',0.86).split(',')[1];
   },{mov,seg,cam});
   fs.writeFileSync(path.join(FOTOS,nom+'.jpg'),Buffer.from(b64,'base64'));
  }
  console.log('FOTOS guardadas en',FOTOS);
 }

 if(VIDEO){
  fs.mkdirSync(VIDEO,{recursive:true});
  const clipMovs=[['en_guardia',3.8,Math.PI-0.45],['anda',3.5,Math.PI-0.95],['te_pincha',2.7,Math.PI-1.15]];
  let idx=0;
  for(const[mov,maxT,gCam]of clipMovs){
   const n=Math.floor(maxT*12);
   await page.evaluate(async({mov})=>{await window.SALA.entra(mov,0);window.SALA.para(true)},{mov});
   for(let i=0;i<n;i++){
    const ts=i/12;
    const b64=await page.evaluate(({ts,gCam})=>{
     const S=window.SALA,R=S.R,cv=document.getElementById('c');
     const k60=Math.min(S.Q.de.K.n()-1,ts*60);
     S.Q.de.K.pon(k60);
     const q_=S.Q.L[Math.min(S.Q.L.length-1,Math.round(k60))];
     Object.assign(R.s,{x:q_.x,z:q_.z,ys:q_.ys,g:q_.g});
     let b=9,a=-9;for(let j=1;j<q_.X.length;j+=3){b=Math.min(b,q_.X[j]);a=Math.max(a,q_.X[j])}
     S.C.f.set(q_.x+q_.X[0],Math.max(.55,q_.ys+(a+b)/2+.04),q_.z+q_.X[2]);
     const D=2.85,ca=0.08;
     S.M.cam.position.set(S.C.f.x-Math.sin(gCam)*Math.cos(ca)*D,Math.max(.07,S.C.f.y+Math.sin(ca)*D),S.C.f.z-Math.cos(gCam)*Math.cos(ca)*D);
     S.M.cam.lookAt(S.C.f);
     S.M.dibuja(1/12,S.C.f);
     return cv.toDataURL('image/jpeg',0.82).split(',')[1];
    },{ts,gCam});
    fs.writeFileSync(path.join(VIDEO,String(idx++).padStart(4,'0')+'.jpg'),Buffer.from(b64,'base64'));
   }
  }
  console.log('VIDEO cuadros guardados en',VIDEO,idx);
 }

 await browser.close();srv.close();
 if(errs.length){console.error('PAGEERRORS:',errs);process.exit(1)}
 if(STRICT){
  const badMov=Object.entries(res.porMov).filter(([,v])=>v.cruces5mm>0||v.faldaEscudo.cuadros>0||v.muneca.ext>66.5||v.muneca.flex>52.5||v.muneca.lado>20.5);
  if(res.triangulos>350000||badMov.length){console.error('STRICT FAIL:',badMov.map(([k])=>k));process.exit(1)}
 }
})();
