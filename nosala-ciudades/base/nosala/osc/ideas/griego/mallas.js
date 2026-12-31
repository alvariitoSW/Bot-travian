// Las manos del cantero griego: sillares biselados, muros que se deshacen, piedra seca, tejas y tambores estriados. Solo números, corre en Node.
// Una malla G = {P,N,K,C,I}: K = material, semilla, canto, enlucido · C = color (rojo<0: lo pone cada copia)
const {hypot:H,abs,min,max,PI,floor,ceil,round,sin,cos,sqrt}=Math;
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let sem=7;export const semilla=s=>{sem=(s*7919+13)%2147483647},rn=()=>{sem=(sem*16807)%2147483647;return sem/2147483647},az=(a=1,b)=>b===undefined?rn()*a:a+(b-a)*rn(),pr=q=>rn()<q,elige=a=>a[floor(rn()*a.length)];
const h3=(i,j,k)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1103515245);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
export const ru=(x,y=0,z=0)=>{const i=floor(x),j=floor(y),k=floor(z);let a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const q=(o,r)=>lp(h3(i,j+o,k+r),h3(i+1,j+o,k+r),a);return lp(lp(q(0,0),q(1,0),b),lp(q(0,1),q(1,1),b),c)-.5};
export const PIE=0,MAM=1,ADO=2,EST=3;
// colores de la hoja de historia (lineales)
export const CO={cal:[.42,.345,.265],calc:[.50,.425,.335],mar:[.60,.55,.46],gris:[.37,.345,.31],ado:[.36,.25,.17],adoc:[.44,.325,.225],teja:[.36,.205,.13],teja2:[.31,.20,.14],mad:[.17,.125,.092],neg:[.075,.072,.085],qem:[.115,.105,.11],tinte:[-1,-1,-1]};
export const D={lejos:0}; // 1: la talla de lejos
export const saco=()=>({P:[],N:[],K:[],C:[],I:[]});
// ── marcos: T(p)→p y T.v(n)→n ──
export const nada=Object.assign(p=>p,{v:n=>n});
export const pon=(T,x=0,y=0,z=0,g=0,vx=0,vz=0,e=1)=>{const cg=cos(g),sg=sin(g),cx=cos(vx),sx=sin(vx),cz=cos(vz),sz=sin(vz),r=([X,Y,Z])=>{let a=X*cz-Y*sz,b=X*sz+Y*cz,c=Z;let b2=b*cx-c*sx,c2=b*sx+c*cx;return[a*cg+c2*sg,b2,-a*sg+c2*cg]};return Object.assign(p=>{const q=r(p);return T([q[0]*e+x,q[1]*e+y,q[2]*e+z])},{v:n=>T.v(r(n))})};
const pt=(G,T,p,n,k,c)=>{const q=T(p),m=T.v(n),l=H(...m)||1;G.P.push(q[0],q[1],q[2]);G.N.push(m[0]/l,m[1]/l,m[2]/l);G.K.push(k[0],k[1],k[2],k[3]);G.C.push(c[0],c[1],c[2]);return G.P.length/3-1};
const tr=(G,a,b,c)=>{const P=G.P,N=G.N,u=[0,1,2].map(i=>P[b*3+i]-P[a*3+i]),v=[0,1,2].map(i=>P[c*3+i]-P[a*3+i]),w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(H(...w)<1e-7)return;let s=0;for(const q of[a,b,c])for(let i=0;i<3;i++)s+=N[q*3+i]*w[i];s<0?G.I.push(a,c,b):G.I.push(a,b,c)};
export const cu=(G,a,b,c,d)=>{tr(G,a,b,c);tr(G,a,c,d)};
const tono=(c,s,k=.16)=>{const a=1+(s-.5)*2*k,b=((s*7.13)%1-.5)*.10;return[c[0]*a*(1+b),c[1]*a,c[2]*a*(1-b*1.3)]};
/** un sillar: caja con canto biselado, esquinas comidas y la cara un poco abombada. hx,hy,hz: medias medidas. q: caras que no se ven ('f' +z, 'b' −z, 'd' +x, 'i' −x, 't' arriba, 's' abajo) */
export const bloque=(G,T,x,y,z,hx,hy,hz,{bis=.022,jit=.012,mella=.10,m=PIE,co=CO.cal,q='',s=rn(),ta=[0,0],pan=.012,enl=0,k=.16}={})=>{const h=[hx,hy,hz],C=[],B=[],c=tono(co,s,k),K=e=>[m,s,e,enl];
 for(let i=0;i<8;i++){const g=[i&1?1:-1,i&2?1:-1,i&4?1:-1];C.push([x+g[0]*(hx-(i&2?ta[0]:0))+az(-jit,jit),y+g[1]*hy+az(-jit,jit),z+g[2]*(hz-(i&2?ta[1]:0))+az(-jit,jit)]);B.push(min(min(hx,hy,hz)*.8,bis*az(.6,1.5)*(pr(mella)?az(3,8):1)))}
 const no={f:[2,1],b:[2,-1],d:[0,1],i:[0,-1],t:[1,1],s:[1,-1]},fuera=new Set([...q].map(v=>no[v].join()));
 if(D.lejos){for(const a of[0,1,2])for(const g of[-1,1]){if(fuera.has(a+','+g))continue;const n=[0,0,0];n[a]=g;const[b,d]=[(a+1)%3,(a+2)%3],V=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const w=[0,0,0];w[a]=g;w[b]=u;w[d]=v;return pt(G,T,C[(w[0]>0)+2*(w[1]>0)+4*(w[2]>0)],n,K(.55),c)});cu(G,...V)}return}
 const V={},id=(i,a)=>{const w=i*3+a;if(w in V)return V[w];const g=[i&1?1:-1,i&2?1:-1,i&4?1:-1],p=[...C[i]];for(let k=0;k<3;k++)if(k!==a)p[k]-=g[k]*B[i];const n=[0,0,0];n[a]=g[a];return V[w]=pt(G,T,p,n,K(1),c)};
 for(const a of[0,1,2])for(const g of[-1,1]){if(fuera.has(a+','+g))continue;const b=(a+1)%3,d=(a+2)%3,E=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const w=[0,0,0];w[a]=g;w[b]=u;w[d]=v;return(w[0]>0)+2*(w[1]>0)+4*(w[2]>0)}),V4=E.map(i=>id(i,a));
  if(a===1||min(h[b],h[d])<.14){cu(G,...V4);continue}
  const n=[0,0,0];n[a]=g;const cen=[0,1,2].map(k=>E.reduce((s,i)=>s+C[i][k],0)/4),W=E.map(i=>{const p=[...C[i]];for(const k of[b,d])p[k]+=(cen[k]-p[k])*min(.45,.11/h[k])*1;p[a]+=g*pan*az(-.6,1.2);return pt(G,T,p,n,K(0),c)});cu(G,...W);for(let i=0;i<4;i++)cu(G,V4[i],V4[(i+1)%4],W[(i+1)%4],W[i])}
 for(let a=0;a<3;a++){const b=(a+1)%3,d=(a+2)%3;for(const u of[-1,1])for(const v of[-1,1]){if(fuera.has(b+','+u)||fuera.has(d+','+v))continue;const w=[0,0,0];w[b]=u;w[d]=v;const J=[-1,1].map(g=>{w[a]=g;return(w[0]>0)+2*(w[1]>0)+4*(w[2]>0)});cu(G,id(J[0],b),id(J[1],b),id(J[1],d),id(J[0],d))}}
 for(let i=0;i<8;i++){const g=[i&1?1:-1,i&2?1:-1,i&4?1:-1];if([0,1,2].some(a=>fuera.has(a+','+g[a])))continue;tr(G,id(i,0),id(i,1),id(i,2))}};
/** piedra sin labrar: un bloque muy torcido */
export const piedra=(G,T,x,y,z,a,b,c,o={})=>bloque(G,T,x,y,z,a/2,b/2,c/2,{bis:min(a,b,c)*.17,jit:min(a,b,c)*.13,mella:.3,co:CO.gris,pan:.02,k:.22,...o});
/** muro de sillares a soga: hiladas de alto `hil`, juntas al tercio; sube hasta top(x) */
export const sillares=(G,T,x0,x1,y0,top,z,g,{hil=.48,largo=1.2,q='',co=CO.cal,jit=.012,bis=.022,vale,hol=.004,hunde=.02,sale=0,enl=0,pan=.012,mella=.1}={})=>{let y=y0,f=0;const T1=max(...Array.from({length:13},(_,i)=>top(lp(x0,x1,i/12))));for(;y<T1-.1;f++){const h=hil*az(.94,1.06);let x=x0-(f%2?largo*.5:0);while(x<x1-.02){let l=largo*az(.8,1.22),a=max(x,x0),b=min(x+l,x1);if(x1-b<largo*.3)b=x1;const c=(a+b)/2;x=b;if(b-a<.06)continue;if(y+h*.55>top(c))continue;if(vale&&!vale(c,y+h/2,(b-a)/2,h/2))continue;const alto=y+h*1.6>top(c),d=alto?az(-.06,.06):az(-hunde,hunde)*.5;bloque(G,alto?pon(T,c,y,z,az(-.05,.05)):pon(T,c,y,z),0,h/2,d+sale,(b-a)/2-hol,h/2-hol*.6,g/2,{q:q+(alto||pr(.1)?'':'s'),co,jit,bis,enl,pan,mella})}y+=h}};
/** muro de masa: mampostería o adobe con las caras algo hinchadas y el tope comido. top(x) alto; en: cuánto enlucido */
export const masa=(G,T,x0,x1,y0,top,z,g,{m=MAM,co=CO.gris,enl=0,e=.5,ab=.035,q='',come=.0,s=rn(),aplana=0,enlB,z2}={})=>{if(D.lejos)e*=2.6;const c=tono(co,s,.07),nx=max(1,ceil((x1-x0)/e)),X=Array.from({length:nx+1},(_,i)=>lp(x0,x1,i/nx)),Y=X.map(x=>max(y0+.02,top(x))),ny=max(1,ceil((max(...Y)-y0)/e)),dz=(x,y)=>(ru(x*1.1,y*1.1,z+7)*1.1+ru(x*2.9,y*2.9,z+3)*.8)*ab;
 const cara=(sg,en)=>{const L=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const t=j/ny,y=lp(y0,Y[i],t),k=come?1-come*ss(1.1,0,Y[i]-y):1;const d=dz(X[i],y),zz=z+sg*(g/2*k)+d*sg;const nxx=-(dz(X[i]+.2,y)-dz(X[i]-.2,y))*2.5,nyy=-(dz(X[i],y+.2)-dz(X[i],y-.2))*2.5+(come?.7*ss(.7,0,Y[i]-y)*come:0);L.push(pt(G,T,[X[i],y,zz],[nxx,nyy,sg],[m,s,j===ny?1:0,typeof en==='function'?en(X[i],y):en],c))}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;cu(G,L[a],L[a+1],L[a+nx+2],L[a+nx+1])}};
 if(!q.includes('f'))cara(1,enl);if(!q.includes('b'))cara(-1,enlB??enl);
 if(!q.includes('t')){const k=1-come,L=[];for(let i=0;i<=nx;i++)for(const sg of[-1,0,1]){const d=dz(X[i],Y[i]);L.push(pt(G,T,[X[i],Y[i]+(sg?0:.05+.1*come),z+sg*(g/2*k+d)],[0,1,sg*.5],[m,s,.6,0],c))}for(let i=0;i<nx;i++)for(const b of[0,1]){const a=i*3+b;cu(G,L[a],L[a+1],L[a+4],L[a+3])}}
 for(const[x,sg,w,ch]of[[x0,-1,0,'i'],[x1,1,nx,'d']]){if(q.includes(ch))continue;const n=ny,L=[];for(let j=0;j<=n;j++){const y=lp(y0,Y[w],j/n),k=come?1-come*ss(1.1,0,Y[w]-y):1;for(const v of[-1,1])L.push(pt(G,T,[x,y,z+v*(g/2*k+dz(x,y))],[sg,0,v*.15],[m,s,.3,0],c))}for(let j=0;j<n;j++)cu(G,L[j*2],L[j*2+1],L[j*2+3],L[j*2+2])}};
/** aparejo poligonal: piedras de 5–7 lados encajadas, en el plano z, desde y0 hasta top(x) */
export const poligonal=(G,T,x0,x1,y0,top,z,g,{t=.8,co=CO.cal,hol=.012,bis=.05,sale=.03}={})=>{const S=[],T1=max(...Array.from({length:13},(_,i)=>top(lp(x0,x1,i/12)))),ny=max(1,round((T1-y0)/(t*.8)));for(let j=-1;j<=ny;j++)for(let i=-1;i<=ceil((x1-x0)/t);i++)S.push([x0+(i+.5+(j&1?.5:0))*t+az(-.30,.30)*t,y0+(j+.5)*(T1-y0)/ny+az(-.30,.30)*t*.8]);
 for(const p of S){if(p[0]<x0-t*.2||p[0]>x1+t*.2||p[1]<y0-t*.2)continue;const to=top(cl(p[0],x0,x1));if(p[1]>to)continue;let V=[[x0,y0],[x1,y0],[x1,T1+.3],[x0,T1+.3]];const corta=(a,b,c)=>{const o=[];for(let i=0;i<V.length;i++){const u=V[i],v=V[(i+1)%V.length],du=a*u[0]+b*u[1]-c,dv=a*v[0]+b*v[1]-c;if(du<=0)o.push(u);if(du<0!==dv<0){const k=du/(du-dv);o.push([lp(u[0],v[0],k),lp(u[1],v[1],k)])}}V=o};
  for(const r of S){if(r===p)continue;const dx=r[0]-p[0],dy=r[1]-p[1],l=H(dx,dy);if(l>t*2.6)continue;corta(dx/l,dy/l,(dx*(r[0]+p[0])+dy*(r[1]+p[1]))/2/l-hol)}if(V.length<3)continue;
  const lim=V.filter((v,i)=>H(v[0]-V[(i+1)%V.length][0],v[1]-V[(i+1)%V.length][1])>.05);if(lim.length<3)continue;V=lim;const n=V.length,s=rn(),c=tono(co,s,.17),cx=V.reduce((a,v)=>a+v[0],0)/n,cy=V.reduce((a,v)=>a+v[1],0)/n,zf=z+g/2+az(-sale,sale),K=e=>[PIE,s,e,0],
  A=V.map(v=>pt(G,T,[v[0],v[1],zf-bis*1.1],[(v[0]-cx),(v[1]-cy),.35],K(1),c)),B=V.map(v=>{const d=H(v[0]-cx,v[1]-cy),k=max(.3,1-bis*(D.lejos?1:1.5)/d);return pt(G,T,[lp(cx,v[0],k),lp(cy,v[1],k),zf],[(v[0]-cx)*.25,(v[1]-cy)*.25,1],K(.35),c)}),O=pt(G,T,[cx,cy,zf+.03],[0,0,1],K(0),c);
  for(let i=0;i<n;i++){const j=(i+1)%n;tr(G,B[i],B[j],O);cu(G,A[i],A[j],B[j],B[i])}
  const alto=max(...V.map(v=>v[1]));if(alto>to-.15){const M=V.map(v=>pt(G,T,[v[0],v[1],zf-bis*1.1],[0,1,0],K(.5),c)),N=V.map(v=>pt(G,T,[v[0],v[1],z-g/2],[0,1,0],K(.5),c));for(let i=0;i<n;i++){const j=(i+1)%n;if((V[i][1]+V[j][1])/2>cy)cu(G,M[i],M[j],N[j],N[i])}}}};
/** revolución: perfil [[r,y]…] suave */
export const torno=(G,T,pe,n=14,{m=PIE,co=CO.cal,s=rn(),enl=0,duro=0,arco=2*PI}={})=>{if(D.lejos)n=max(6,round(n*.55));const c=tono(co,s,.1),K=[m,s,.2,enl],no=pe.map((_,i)=>{const a=pe[max(0,i-1)],b=pe[min(pe.length-1,i+1)];return[(b[1]-a[1]),-(b[0]-a[0])]});for(let i=0;i<pe.length-1;i++){const L=[];for(const j of[i,i+1])for(let k=0;k<=n;k++){const t=k/n*arco,q=duro?[pe[i+1][1]-pe[i][1],-(pe[i+1][0]-pe[i][0])]:no[j];L.push(pt(G,T,[cos(t)*pe[j][0],pe[j][1],sin(t)*pe[j][0]],[cos(t)*q[0],q[1],sin(t)*q[0]],K,c))}for(let k=0;k<n;k++){const a=k,b=k+1,d=n+1+k,e=d+1;cu(G,L[a],L[b],L[e],L[d])}}};
/** tambor de columna dórica: n estrías de arista viva. rb,rt radios; top(x,z) recorta; tapas si se piden */
export const tambor=(G,T,rb,rt,h,{n=20,co=CO.mar,s=rn(),t=0,b=0,roto=0,hundeN=.055,liso=0,arr=1}={})=>{if(D.lejos)n=round(n*.5);const c=tono(co,s,.11),K=e=>[PIE,s,e,0],f=(r,a)=>[cos(a)*r,sin(a)*r],Y=a=>roto?h-roto*(.5+.5*cos(a-s*6))-roto*.35*ru(a*1.7+s*30):h,filas=roto?[0,.5,1]:[0,1],pr_=[];
 for(const v of filas){const r0=lp(rb,rt,v),L=[];for(let k=0;k<n;k++){const a=k/n*2*PI,w=2*PI/n,B=(a,r,nn,e)=>{const[x,z]=f(r,a);L.push(pt(G,T,[x,Y(a)*v,z],nn,K(e),c))},N=(a,o)=>[cos(a+o),0,sin(a+o)];const co_=liso?0:.62;B(a+.0,r0,N(a,co_),1);B(a+w*.5,liso?r0:r0*(1-hundeN*(20/n)),N(a+w*.5,0),0);B(a+w,r0,N(a+w,-co_),1)}pr_.push(L)}
 for(let v=0;v<filas.length-1;v++)for(let k=0;k<n*3;k++){if(k%3===2)continue;cu(G,pr_[v][k],pr_[v][k+1],pr_[v+1][k+1],pr_[v+1][k])}
 for(const[si,ve,r,yy]of[[1,t,rt,h],[-1,b,rb,0]]){if(!ve)continue;const o=pt(G,T,[0,si>0?(roto?h-roto*.5:h):0,0],[0,si,0],K(.3),c),L=[];for(let k=0;k<n*2;k++){const a=k/n/2*2*PI,q=k%2&&!liso?r*(1-hundeN*(20/n)):r;L.push(pt(G,T,[cos(a)*q,si>0?Y(a):0,sin(a)*q],[0,si,0],K(.8),c))}for(let k=0;k<n*2;k++)tr(G,o,L[k],L[(k+1)%(n*2)]);if(ve===2){const w=.055;for(const q of[1])bloque(G,T,0,si>0?h+.001:-.001,0,w,.004,w,{co:CO.neg,bis:.004,jit:0,q:si>0?'s':'t'})}}};
/** una teja: canal ancha y su cubrejunta. El plano va en x (ancho) y z (cuesta abajo hacia +z) */
export const teja=(G,T,w,l,{canal=1,cubre=1,co=pr(.3)?CO.teja2:CO.teja}={})=>{const s=rn(),c=tono(co,s,.24),K=e=>[EST,s,e,.001];if(canal){const a=[-w/2,0,w/2].map((x,i)=>pt(G,T,[x,i===1?-.02:.028,-l/2],[(i-1)*-.35,1,0],K(.4),c)),b=[-w/2,0,w/2].map((x,i)=>pt(G,T,[x,i===1?-.02:.028,l/2],[(i-1)*-.35,1,0],K(1),c)),d=[-w/2,0,w/2].map((x,i)=>pt(G,T,[x,i===1?-.045:0,l/2],[0,0,1],K(1),c)),b2=[-w/2,0,w/2].map((x,i)=>pt(G,T,[x,i===1?-.02:.028,l/2],[0,0,1],K(1),c));for(const i of[0,1]){cu(G,a[i],a[i+1],b[i+1],b[i]);if(!D.lejos)cu(G,b2[i],b2[i+1],d[i+1],d[i])}}
 if(cubre){const r=.095,n=D.lejos?2:4,A=[],B=[],E=[];for(let k=0;k<=n;k++){const t=k/n*PI,x=w/2-cos(t)*r*1.05,y=.02+sin(t)*r*.95,N=[-cos(t),sin(t),0];A.push(pt(G,T,[x,y-.012,-l/2-.03],N,K(.3),c));B.push(pt(G,T,[x,y+.008,l/2],N,K(1),c));E.push(pt(G,T,[x,y+.008,l/2],[0,0,1],K(1),c))}for(let k=0;k<n;k++)cu(G,A[k],A[k+1],B[k+1],B[k]);if(!D.lejos)for(let k=1;k<n;k++)tr(G,E[0],E[k],E[k+1])}};
export const palo=(G,T,a,b,r,r2=r*.85,co=CO.mad,n=5)=>{const d=[0,1,2].map(i=>b[i]-a[i]),l=H(...d),u=d.map(v=>v/l),h=abs(u[1])>.9?[1,0,0]:[0,1,0];let x=[h[1]*u[2]-h[2]*u[1],h[2]*u[0]-h[0]*u[2],h[0]*u[1]-h[1]*u[0]];const xl=H(...x);x=x.map(v=>v/xl);const y=[u[1]*x[2]-u[2]*x[1],u[2]*x[0]-u[0]*x[2],u[0]*x[1]-u[1]*x[0]],s=rn(),c=tono(co,s,.2),K=[EST,s,.2,.002],A=[],B=[],E=[];for(let k=0;k<=n;k++){const t=k/n*2*PI,N=[0,1,2].map(i=>x[i]*cos(t)+y[i]*sin(t));A.push(pt(G,T,a.map((v,i)=>v+N[i]*r),N,K,c));B.push(pt(G,T,b.map((v,i)=>v+N[i]*r2),N,K,c));E.push(pt(G,T,b.map((v,i)=>v+N[i]*r2),u,[EST,s,.9,.002],c))}for(let k=0;k<n;k++)cu(G,A[k],A[k+1],B[k+1],B[k]);for(let k=1;k<n-1;k++)tr(G,E[0],E[k],E[k+1])};
/** montón de tierra y cascote contra el muro: loma irregular de barro derretido que tapa el pie */
export const monton=(G,T,x,z,rx,rz,h,{co=CO.ado,s=az(99),m=ADO,e=.42,y=-.12}={})=>{const n=max(6,ceil(2*PI*max(rx,rz)/e/(D.lejos?2.4:1.5))),k=max(2,ceil(max(rx,rz)/e/(D.lejos?3:1.6))),f=(X,Z)=>{const q=H(X/rx,Z/rz),n1=ru(X*.85+s,Z*.85),n2=ru(X*2.1+s+3,Z*2.1-2);return h*Math.pow(ss(1.06,.0,q),1.25)*(.82+.72*n1+.28*n2)+n2*.08*ss(1,.6,q)},c=tono(co,.5,.06),L=[];for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const t=i/n*2*PI,r=j/k,X=cos(t)*rx*r*(1+.26*ru(cos(t)*2.1+s,sin(t)*2.1)*r),Z=sin(t)*rz*r*(1+.26*ru(cos(t)*2.1+s+4,sin(t)*2.1)*r),d=.18;L.push(pt(G,T,[x+X,f(X,Z)+y,z+Z],[f(X-d,Z)-f(X+d,Z),2*d,f(X,Z-d)-f(X,Z+d)],[m,.3,.2,0],c))}for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;cu(G,L[a],L[a+1],L[a+n+2],L[a+n+1])}return(X,Z)=>f(X-x,Z-z)+y};
/** cascote suelto por encima: piedras, trozos de teja y sillares caídos */
export const cascote=(G,T,n,x0,x1,z0,z1,alt=()=>0,{t=.5,tejas=.35,co=CO.gris,sill=.12}={})=>{if(D.lejos)n=round(n*.4);for(let i=0;i<n;i++){const x=az(x0,x1),z=az(z0,z1),y=alt(x,z),r=rn();if(r<tejas){teja(G,pon(T,x,y+.05,z,az(6.3),az(-.5,.5),az(-.5,.5)),az(.25,.45),az(.25,.6),{canal:pr(.6)?1:0,cubre:pr(.5)?1:0});continue}if(r<tejas+sill){bloque(G,pon(T,x,y+.10,z,az(6.3),az(-.45,.45),az(-.45,.45)),0,0,0,az(.35,.6),az(.2,.25),az(.22,.3),{co:CO.cal,mella:.4,bis:.03});continue}const k=t*az(.35,1)**1.4;piedra(G,pon(T,x,y+k*.12,z,az(6.3),az(-.4,.4),az(-.4,.4)),0,0,0,k*az(.8,1.3),k*az(.5,.8),k*az(.7,1),{co})}};
/** muro roto por hiladas reales: el adobe rompe por ladrillos de 45×9 cm en dientes pequeños y desiguales, nunca dos iguales seguidos ni curvas lisas de plástico */
export const rompe=(G,T,x0,x1,y0,top,z,g,{m=ADO,co=CO.ado,enl=0,enlB,q='',s=rn(),ab=.042,pa=.45,hi=.09,suelta=.34,liso=0,cap=1}={})=>{if(x1-x0<.04)return;if(m===ADO){pa=.45;hi=.09}if(D.lejos){pa*=2.1;hi*=2}const c=tono(co,s,.08),S7=floor(s*9973),eB=enlB??enl,val=(e,x,y)=>typeof e==='function'?e(x,y):e,dz=(x,y)=>(ru(x*1.1,y*1.1,z+7)*1.1+ru(x*2.9,y*2.9,z+3)*.8)*ab;
 // trozos de ancho desigual alrededor del ladrillo de 45 cm (0,26–0,62 m)
 const X=[x0];{let x=x0,k=0;while(x<x1-.06){const w=liso?(x1-x0)/max(1,round((x1-x0)/pa)):pa*(.62+.72*h3(k++,S7,1));if(x1-(x+w)<pa*.45){X.push(x1);break}x+=w;X.push(x)}if(X.at(-1)<x1-.001)X.push(x1)}
 const n=X.length-1;
 let C=[];
 if(liso){
  for(let i=0;i<n;i++){const a=X[i],b=X[i+1],ya=max(y0+.03,top(cl(a,x0+.001,x1-.001))),yb=max(y0+.03,top(cl(b,x0+.001,x1-.001)));C.push([a,b,ya,yb,0])}
 }else{
  // cada tramo se parte por hiladas de 9 cm (adobe) o 14 cm (mampostería), rompiendo cualquier escalera pareja
  let prevY=null,prevDy=99;
  for(let i=0;i<n;i++){
   const a=X[i],b=X[i+1],xm=(a+b)/2,tM=max(y0+.04,top(cl(xm,x0+.001,x1-.001)));
   let yc=y0+max(hi,round((tM-y0)/hi)*hi);
   if(!D.lejos){
    const r0=h3(i,S7,3),r1=h3(i,S7,4);
    if(r0<.22)yc-=hi;else if(r0>.78)yc+=hi;
    if(prevY!==null){
     let dy=round((yc-prevY)/hi);
     // nunca dos saltos iguales seguidos (evita escaleras regulares)
     if(dy!==0&&dy===prevDy){yc+=(r1<.5?1:-1)*hi;dy=round((yc-prevY)/hi)}
     // si viene plano varios ladrillos en zona rota, muerde un ladrillo
     if(dy===0&&prevDy===0&&abs(top(cl(b,x0+.001,x1-.001))-top(cl(a,x0+.001,x1-.001)))>.03){yc+=(r1<.5?-1:1)*hi;dy=round((yc-prevY)/hi)}
     prevDy=dy;
    }
   }
   yc=max(y0+.05,yc);prevY=yc;
   // canto ligeramente gastado por la lluvia (±1,2 cm), nunca rampa diagonal lisa
   const ya=yc+(h3(i,S7,11)-.5)*.024,yb=yc+(h3(i,S7,12)-.5)*.024;
   C.push([a,b,ya,yb,1]);
  }
  // fundir solo tramos casi a la misma hilada para contener triángulos
  const o=[];for(const k of C){const u=o.at(-1);if(u&&k[1]-u[0]<(D.lejos?3.4:1.35)&&abs(u[3]-k[2])<.028&&abs(k[3]-k[2])<.032&&u[4]===k[4]){u[1]=k[1];u[3]=k[3]}else o.push([...k])}C=o;
 }
 const paso=D.lejos?9:.58,niv=(a,b)=>{const L=[a];for(let y=(floor(a/paso)+1)*paso;y<b-.03;y+=paso)if(y>a+.03)L.push(y);L.push(b);return L};
 C.forEach(([a,b,ya,yb,rot],i)=>{const yMin=min(ya,yb),L=niv(y0,max(y0+.02,yMin));L.push(99);
  for(const sg of[1,-1]){if(q.includes(sg>0?'f':'b'))continue;let ant=null;for(let j=0;j<L.length;j++){const lv=L[j],f=[[a,ya],[b,yb]].map(([x,Y_])=>{const y=lv===99?Y_:min(lv,Y_),d=dz(x,y),nx=-(dz(x+.2,y)-dz(x-.2,y))*2.5,ny=-(dz(x,y+.2)-dz(x,y-.2))*2.5;return pt(G,T,[x,y,z+sg*(g/2+d)],[nx,ny,sg],[m,s,lv===99&&rot?1:0,cl(val(sg>0?enl:eB,x,y)*(rot?.15+.85*ss(.08,.75,Y_-y):1))],c)});if(ant)cu(G,ant[0],ant[1],f[1],f[0]);ant=f}}
  if(!q.includes('t')){const p=[[a,ya],[b,yb]].flatMap(([x,Y_])=>[-1,1].map(v=>pt(G,T,[x,Y_,z+v*(g/2+dz(x,Y_))],[0,1,0],[m,s,.85,0],c)));cu(G,p[0],p[1],p[3],p[2])}
  // ladrillos de adobe de 45×9 cm que asoman rotos o medio sueltos en la cresta
  if(rot&&!D.lejos&&m===ADO&&h3(i,S7,9)<suelta&&cap){const w=(b-a)/2,ym=(ya+yb)/2;bloque(G,pon(T,lp(a,b,.5)+(h3(i,S7,13)-.5)*.08,ym+.044,z+(h3(i,S7,5)-.5)*.06,(h3(i,S7,6)-.5)*.22),0,0,0,min(.225,max(.11,w*(.55+.35*h3(i,S7,7)))),.044,g/2*.86,{m:ADO,co,bis:.014,jit:.008,q:'s',mella:.30,s:h3(i,S7,8)})}
  const lado=(x,lo,hi_,sg)=>{if(hi_-lo<.022)return;const N=niv(lo,hi_);let ant=null;for(const y of N){const p=[-1,1].map(v=>pt(G,T,[x,y,z+v*(g/2+dz(x,y))],[sg,0,0],[m,s,.80,0],c));if(ant)cu(G,ant[0],ant[1],p[1],p[0]);ant=p}};
  const sig=C[i+1];if(sig){if(yb>sig[2]+.022)lado(b,sig[2],yb,1);else if(sig[2]>yb+.022)lado(b,yb,sig[2],-1)}else if(!q.includes('d'))lado(b,y0,yb,1);if(!i&&!q.includes('i'))lado(a,y0,ya,-1)})};
/** cinco maneras asimétricas de romperse un muro (fichas 5 y 6: una esquina alta, el centro casi al suelo) */
export const rotura=(L,a,b,tipo,f,lo=.55)=>{const h=k=>h3(floor(f*31),k,5),c=L*(.30+.40*h(1)),w=max(.70,L*(.18+.14*h(2))),v=x=>ss(0,.16+.12*h(3),x/L)*ss(1,.82-.12*h(4),x/L);return x=>{x=cl(x,0,L);const r=lp(a,b,x/L);let y=r;
 if(tipo===0)y=lp(min(lo*.72,r),r,ss(w*.45,w*1.25,abs(x-c)));         // brecha profunda hasta cerca del suelo
 else if(tipo===1){const k=ss(.10+.15*h(5),.76+.12*h(6),x/L);y=lp(a,min(b,lo+h(7)*.45),k)-.25*ss(.15,.55,k)*ss(.95,.55,k)} // esquina alta que cae asimétrica
 else if(tipo===2){const b2=b*(.48+.28*h(7));y=lp(lp(a,b2,x/L),min(lo*.65,r),v(x))} // una esquina alta, centro casi al suelo, la otra más baja
 else if(tipo===3)y=max(lp(r,min(lo*.7,r),v(x)),lp(0,max(a,b)*(.72+.25*h(6)),ss(w*1.05,w*.42,abs(x-c)))); // un paño roto descentrado
 else y=r-(.85+.65*h(7))*ss(w*1.1,w*.32,abs(x-c))-.38*ss(w*.6,w*.18,abs(x-c-w*1.35)); // mordisco doble irregular
 return y+(tipo===4?.08*ru(x*1.8+f*5,f):.24*ru(x*1.35+f*3,f))}};
/** lo que faltaba arriba, al pie: loma irregular de barro derretido con ladrillos de 45×9 cm y tejas */
export const derrumbe=(G,T,x,z,rx,rz,h,n=8)=>{const f=monton(G,T,x,z,rx,rz,h);if(D.lejos)return f;for(let i=0;i<n;i++){const X=x+az(-.9,.9)*rx,Z=z+az(-.8,1)*rz;bloque(G,pon(T,X,max(.03,f(X,Z)+.03),Z,az(6.3),az(-.35,.35),az(-.35,.35)),0,0,0,pr(.4)?az(.11,.17):.225,.045,.21,{m:ADO,co:CO.adoc,bis:.015,jit:.010,mella:.35})}return f};
/** frontón: tímpano y dos cornisas en cuesta. w: ancho total, y: arranque. roto: 0 entero · 1 falta el lado derecho */
export const fronton=(G,T,w,y,{pen=.24,g=.4,co=CO.mar,roto=0,palma=1}={})=>{const h=w/2*pen,n=max(3,round(w/.7)),A=Math.atan(pen);for(let i=0;i<n;i++){const a=-w/2+w*i/n,b=a+w/n,c=(a+b)/2,k=h*(1-abs(c)/(w/2));if(roto&&c>w*.12)continue;bloque(G,T,c,y+k/2,0,w/n/2-.003,max(.04,k/2),g/2-.05,{co,bis:.012,q:'s'})}
 for(const sg of[-1,1]){const L=w/2/cos(A),m=max(2,round(L/.8));for(let i=0;i<m;i++){const t=(i+.5)/m;if(roto&&sg>0&&t<.72)continue;bloque(G,pon(T,sg*w/2*(1-t),y+h*t+.075,.05,0,0,-sg*A),0,0,0,L/m/2-.003,.07,g/2+.10,{co,bis:.018,mella:.25})}}
 if(palma&&!D.lejos)for(let i=-2;i<=2;i++)bloque(G,pon(T,0,y+h+.14,.04,0,0,-i*.42),0,.14,0,.032,.12-.012*abs(i),.045,{co,bis:.015,jit:.003})};
