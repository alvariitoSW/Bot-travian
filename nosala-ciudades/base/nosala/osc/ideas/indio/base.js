// Ladrillos de distancia rápidos (sin listas) y las formas que hacen India. Solo números. +z = fachada; y=0 suelo
const {abs,min,max,sqrt,hypot:H,sin,cos,atan2,PI,floor,round,exp,sign}=Math;
export {abs,min,max,sqrt,H,sin,cos,atan2,PI,floor,round,exp,sign};
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hs=(i,j,k)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,873281921);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
/** ruido −.5…5 */
export const ru=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z);let a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const p=lp(lp(hs(i,j,k),hs(i+1,j,k),a),lp(hs(i,j+1,k),hs(i+1,j+1,k),a),b),q=lp(lp(hs(i,j,k+1),hs(i+1,j,k+1),a),lp(hs(i,j+1,k+1),hs(i+1,j+1,k+1),a),b);return lp(p,q,c)-.5};
export const dado=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
export const une=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},quita=(a,b,k)=>-une(-a,b,k);
/** caja por sus topes, con el canto redondo r */
export const cj=(x,y,z,x0,x1,y0,y1,z0,z1,r=0)=>{const a=max(x0-x,x-x1)+r,b=max(y0-y,y-y1)+r,c=max(z0-z,z-z1)+r,m=max(a,b,c);if(m<=0)return m-r;const A=a>0?a:0,B=b>0?b:0,C=c>0?c:0;return sqrt(A*A+B*B+C*C)-r};
export const c2=(x,y,x0,x1,y0,y1)=>{const a=max(x0-x,x-x1),b=max(y0-y,y-y1),m=max(a,b);return m<=0?m:sqrt(max(a,0)**2+max(b,0)**2)};
export const cap=(x,y,z,a,b,r,s=r)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],h=cl((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz||1e-9)),u=px-dx*h,v=py-dy*h,w=pz-dz*h;return sqrt(u*u+v*v+w*w)-(r+(s-r)*h)};
export const el=(x,y,z,a,b,c)=>{const k=sqrt((x/a)**2+(y/b)**2+(z/c)**2),g=sqrt((x/a/a)**2+(y/b/b)**2+(z/c/c)**2);return k<1e-6?-min(a,b,c):k*(k-1)/g};
export const alm=(x,y,a,b)=>{const R=(a*a+b*b)/(2*b),k=R-b;return max(sqrt(x*x+(y-k)**2),sqrt(x*x+(y+k)**2))-R};
/** repite cada paso s entre a y b: el resto más cercano */
export const rep=(x,s,a,b)=>x-cl(round(x/s)*s,a,b);
/** arco de herradura: hueco de radio r centrado en 0,0; patas hasta −b; punta suave arriba */
export const herr=(x,y,r,b)=>{const k=abs(x),c=sqrt(k*k+y*y)-r,w=max(k*.64+(y-1.20*r)*.77,.45*r-y),p=c2(k,y,-1,.80*r,-b,.1*r);return max(une(une(c,w,.35*r),p,.12*r),-b-y)};
/** marco de la herradura: cinta de ancho g por fuera del hueco, con los pies vueltos en rizo */
export const marco=(x,y,r,b,g)=>{const d=herr(x,y,r,b+9),k=abs(x),v=max(abs(d-g/2)-g/2,-b-y),f=sqrt((k-.80*r-g*.95)**2+(y+b-g*.42)**2)-g*.52;const t=max(k*.9+(y-1.20*r-g*1.75)*.45,1.20*r-y);return min(une(v,f,.08),t)};
/** cabezas de viga en abanico por dentro del arco */
export const abanico=(x,y,r,n=13,an=1.95)=>{const l=sqrt(x*x+y*y),a=atan2(x,y),s=2*an/(n-1),q=rep(a,s,-an,an);const h=herr(x,y,r,9);return max(abs(l*sin(q))-.055,-h-r*.17,h-.08)};
/** pilar: cuadrado abajo y arriba, de ocho caras en medio, con botones de loto. Alto h, medio lado s. Centrado en 0,0 */
export const pilar=(x,y,z,h,s)=>{const X=abs(x),Z=abs(z),q=max(X,Z)-s,o=max(q,(X+Z)*.7071-s*1.10),t=y/h,oc=ss(.24,.27,t)*ss(.80,.77,t);let d=max(lp(q,o,oc),y-h,-y-.6);const m=y-h*.52;const b=(a,c)=>{const l=sqrt(a*a+m*m);return max(l-s*.86,abs(c)-s*1.14)};d=min(d,b(x,z),b(z,x));return max(d,-(abs(y-h*.24)-.025),-1)>-1?min(d,9):d};
export const tinaja=(x,y,z,e=1)=>{x/=e;y/=e;z/=e;const l=sqrt(x*x+z*z);let d=el(x,y-.42,z,.40,.42,.40);d=une(d,max(l-.17,abs(y-.86)-.10),.1);d=min(d,max(l-.25,abs(y-.96)-.045));return d*e};
export const HU=.42; // grueso de muro
/** cuerpo de casa. b: {q:[x0,x1,z0,z1],y,h, pre: pretil, roto:(x,z)=>alto|0, sin: sin techo} */
export const cuerpo=(b,x,y,z)=>{const[x0,x1,z0,z1]=b.q,t=.018*(y-b.y),p=b.pre??.5,top=b.y+b.h+p,o=cj(x,y,z,x0+t,x1-t,b.y-(b.y<.5?1.3:.1),top,z0+t,z1-t,.10);if(o>.7)return o;
 const i=cj(x,y,z,x0+HU,x1-HU,b.y+.08,b.sin?99:b.y+b.h-.26,z0+HU,z1-HU),u=b.sin?9:cj(x,y,z,x0+HU*.8,x1-HU*.8,b.y+b.h,99,z0+HU*.8,z1-HU*.8);let d=max(o,-i,-u);if(p>.1&&!b.sin)d=max(d,(y-(top-.10+.34*ru(x*.55+b.h,1,z*.55)+.12*ru(x*2.1,3,z*2.1)))*.8);if(b.roto)d=max(d,(y-b.roto(x,z))*.62);return d};
export const dq=(q,x,z)=>c2(x,z,q[0],q[1],q[2],q[3]);

/** barandilla de Sanchi: postes cada s, tres travesaños de lenteja casi juntos y remate redondo. alto h; largo: |x|<m */
export const barand=(x,y,z,h,s,m)=>{if(y<-1||y>h+1||abs(z)>1)return max(abs(z)-.4,y-h-.3,.25);const k=round(cl(x,-m,m)/s),px=x-k*s,e=h*.13;let d=c2(px,z,-e*.95,e*.95,-e*.72,e*.72);d=max(d,y-h*.82,-y-.5);{const l=sqrt(px*px+(y-h*.44)**2);d=min(d,max(l-e*1.45,abs(z)-e*.90),max(l-e*.55,abs(z)-e*1.15))}
 for(let i=0;i<3;i++){const v=(y-h*(.17+.262*i))/(h*.122),w=z/(e*.50);d=min(d,max((sqrt(v*v+w*w)-1)*e*.5,abs(x)-m))}return min(d,max(sqrt(z*z+max(0,y-h*.86)**2)-e*1.0,h*.82-y,abs(x)-m-e*1.4))};
