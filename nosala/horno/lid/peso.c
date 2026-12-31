/* El peso de un cuerpo que cae: catorce trozos rígidos unidos por sus articulaciones, con el escudo en el brazo y el hierro en la mano.
   Lo llama caida.py. Un actor (o el títere) dice por dónde quiere ir cada trozo; una fuerza que se va apagando lo sigue, y lo demás lo hacen el peso, el barro y los topes de cada articulación.
   Método: posiciones con holgura (XPBD), un paso por subpaso. Unidades: metros, kilos, segundos. y, arriba. */
#include <math.h>
#include <string.h>
#include <stdlib.h>
typedef double R;typedef struct{R x,y,z;}V;typedef struct{R x,y,z,w;}Q;
static V v_(R x,R y,R z){V a={x,y,z};return a;}static V su(V a,V b){return v_(a.x+b.x,a.y+b.y,a.z+b.z);}static V re(V a,V b){return v_(a.x-b.x,a.y-b.y,a.z-b.z);}static V po(V a,R k){return v_(a.x*k,a.y*k,a.z*k);}
static R pt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V cr(V a,V b){return v_(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static R la(V a){return sqrt(pt(a,a));}static V no(V a){R l=la(a);return l>1e-12?po(a,1/l):v_(0,0,0);}
static Q qm(Q a,Q b){Q r={a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z};return r;}static Q qi(Q a){Q r={-a.x,-a.y,-a.z,a.w};return r;}static Q qn(Q a){R l=1/sqrt(a.x*a.x+a.y*a.y+a.z*a.z+a.w*a.w);Q r={a.x*l,a.y*l,a.z*l,a.w*l};return r;}
static V qr(Q q,V v){V u=v_(q.x,q.y,q.z),t=po(cr(u,v),2);return su(su(v,po(t,q.w)),cr(u,t));}static V lo(Q q){if(q.w<0){q.x=-q.x;q.y=-q.y;q.z=-q.z;q.w=-q.w;}V u=v_(q.x,q.y,q.z);R l=la(u);return l<1e-9?po(u,2):po(u,2*atan2(l,q.w)/l);}
static Q ex(V p){R a=la(p);if(a<1e-12){Q r={p.x/2,p.y/2,p.z/2,1};return qn(r);}V u=po(p,sin(a/2)/a);Q r={u.x,u.y,u.z,cos(a/2)};return r;}
static Q ql(Q a,Q b,R t){R d=a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w,s=d<0?-t:t;Q r={a.x*(1-t)+b.x*s,a.y*(1-t)+b.y*s,a.z*(1-t)+b.z*s,a.w*(1-t)+b.w*s};return qn(r);}
#define NB 16
/* 0 cadera 1 vientre 2 pecho 3 cabeza · 4 brazo i 5 antebrazo i 6 brazo d 7 antebrazo d · 8 muslo i 9 pierna i 10 pie i · 11 muslo d 12 pierna d 13 pie d · 14 escudo 15 hierro */
typedef struct{V x,x0,v,w,c;Q q,q0;R m,im;V I,iI;Q ej;/* ejes en que la inercia es diagonal */}B;static B b[NB];
static V iner(B*o,V t){/* giro que produce un par t, en el mundo */Q e=qm(o->q,o->ej);V l=qr(qi(e),t);l=v_(l.x*o->iI.x,l.y*o->iI.y,l.z*o->iI.z);return qr(e,l);}
static void gira(B*o,V p){o->q=qn(qm(ex(p),o->q));}
static V mundo(B*o,V p){return su(o->x,qr(o->q,re(p,o->c)));}
/* corrige un punto: r desde el centro, en la dirección n (unitaria), c metros, con holgura al */
static R punto(B*p,V r1,B*q,V r2,V n,R c,R al){V a=cr(r1,n),d=cr(r2,n);R w1=p?p->im+pt(a,iner(p,a)):0,w2=q?q->im+pt(d,iner(q,d)):0;if(w1+w2<1e-12)return 0;R l=c/(w1+w2+al);if(p){p->x=su(p->x,po(n,l*p->im));gira(p,iner(p,po(a,l)));}if(q){q->x=re(q->x,po(n,l*q->im));gira(q,iner(q,po(d,-l)));}return l;}
static R angulo(B*p,B*q,V f,R al){/* lleva q hacia f (y p al revés) */R t=la(f);if(t<1e-9)return 0;V n=po(f,1/t);R w1=p?pt(n,iner(p,n)):0,w2=pt(n,iner(q,n)),l=t/(w1+w2+al);if(p)gira(p,iner(p,po(n,-l)));gira(q,iner(q,po(n,l)));return l;}
#define NS 128
typedef struct{int b,g;V p;R r;V u;/* sitio en el subpaso anterior */R lam,ult,lado_;/* con qué prisa baja */int toca;}S;static S s[NS];static int ns;
typedef struct{int p,c;V a;}J;static J j[13];
static R lado[NS];/* de qué lado del escudo está cada bola */
/* esf: ns × [trozo, grupo, x, y, z, r]; ref: F × NB × 4 (giros desde el reposo); rai: F × 3 (junta de la cadera); fu: F × (NB + NB + 1): fuerza hacia el giro pedido en el mundo, fuerza respecto al vecino, y la que lleva la cadera a su sitio
   ini: hasta qué segundo manda el actor del todo. sal: F × NB × 7. suc: golpes [t, grupo, x, z, v] */
int cae(int F,int nesf,const R*esf,const R*cen,const R*mas,const R*ine,const R*ejs,const R*jun,const R*ref,const R*rai,const R*fu,R ini,R suelta,R libra,const R*emp,int SUB,R*sal,R*suc,int maxs){
 int ne=0,hp15=0,abre=0;ns=nesf;for(int i=0;i<ns;i++){const R*e=esf+i*6;s[i].b=(int)e[0];s[i].g=(int)e[1];s[i].p=v_(e[2],e[3],e[4]);s[i].r=e[5];s[i].ult=-9;s[i].toca=0;lado[i]=0;}
 for(int i=0;i<NB;i++){memset(&b[i],0,sizeof(B));b[i].c=v_(cen[i*3],cen[i*3+1],cen[i*3+2]);b[i].m=mas[i];b[i].im=1/mas[i];b[i].I=v_(ine[i*3],ine[i*3+1],ine[i*3+2]);b[i].iI=v_(1/b[i].I.x,1/b[i].I.y,1/b[i].I.z);Q e={ejs[i*4],ejs[i*4+1],ejs[i*4+2],ejs[i*4+3]};b[i].ej=qn(e);}
 for(int i=0;i<13;i++){const R*e=jun+i*5;j[i].p=(int)e[0];j[i].c=(int)e[1];j[i].a=v_(e[2],e[3],e[4]);}
 V raiz0=v_(jun[13*5],jun[13*5+1],jun[13*5+2]);R h=1./30/SUB;V AS=v_(jun[13*5+3],jun[13*5+4],jun[13*5+5]),AH=v_(jun[13*5+6],jun[13*5+7],jun[13*5+8]);
 V Tm[2],Bm[2],HC[2],UF[2],UU[2];/* muslo y pierna, bisagra del codo, antebrazo y brazo, en reposo */
 for(int l=0;l<2;l++){V k=j[l?6:3].a,e=j[l?7:4].a,mu=v_(jun[13*5+9+l*3],jun[13*5+10+l*3],jun[13*5+11+l*3]);UU[l]=no(re(e,k));UF[l]=no(re(mu,e));HC[l]=no(cr(UU[l],UF[l]));Tm[l]=no(re(j[l?11:8].a,j[l?10:7].a));Bm[l]=no(re(j[l?12:9].a,j[l?11:8].a));}
 for(int f=0;f<F;f++){
  for(int n=0;n<(f?SUB:1);n++){R u=f?(R)(n+1)/SUB:0,t=(f?f-1:0)/30.+u/30;int a=f?f-1:0,z=f;Q G[NB];V ra;R W[NB*2+1];
   for(int i=0;i<NB;i++){Q x=*(Q*)(ref+(a*NB+i)*4),y=*(Q*)(ref+(z*NB+i)*4);G[i]=ql(x,y,u);}ra=su(po(*(V*)(rai+a*3),1-u),po(*(V*)(rai+z*3),u));for(int i=0;i<NB*2+1;i++)W[i]=fu[a*(NB*2+1)+i]*(1-u)+fu[z*(NB*2+1)+i]*u;
   if(t<=ini||!f){/* manda el actor: cada trozo donde lo lleva, y con la prisa que trae */V X[NB];X[0]=ra;V o[NB];o[0]=su(ra,qr(G[0],re(b[0].c,raiz0)));for(int k=0;k<13;k++){int p=j[k].p,c=j[k].c;V w=su(o[p],qr(G[p],re(j[k].a,b[p].c)));o[c]=su(w,qr(G[c],re(b[c].c,j[k].a)));}
     G[14]=G[5];o[14]=su(o[5],qr(G[5],re(b[14].c,b[5].c)));G[15]=G[7];o[15]=su(o[7],qr(G[7],re(b[15].c,b[7].c)));
     for(int i=0;i<NB;i++){if(f){b[i].v=po(re(o[i],b[i].x),1/h);b[i].w=po(lo(qm(G[i],qi(b[i].q))),1/h);}b[i].x=o[i];b[i].q=G[i];}for(int i=0;i<ns;i++)s[i].u=mundo(&b[s[i].b],s[i].p);continue;}
   if(emp[0]>0&&t>=emp[0]&&t-h<emp[0]){/* el empujón de la hoja */for(int i=0;i<4;i++){b[i].v=su(b[i].v,v_(emp[1]*(i==2?1:.6),0,emp[2]*(i==2?1:.6)));}}
   if(t>=libra&&!abre){abre=1;/* la mano se abre: el hierro sale hacia fuera. Con una marca y no comparando t-h: con libra=.20 el redondeo se saltaba el paso y el hierro no salía */b[15].v=su(po(b[15].v,.4),v_(emp[3],emp[4],emp[5]));b[15].w=su(po(b[15].w,.3),v_(emp[6],emp[7],emp[8]));}
   if(suelta>0&&t>=suelta&&t-h<suelta){b[14].v=su(po(b[14].v,.35),v_(emp[9],emp[10],emp[11]));b[14].w=su(po(b[14].w,.35),v_(emp[12],emp[13],emp[14]));}
   for(int i=0;i<NB;i++){B*o=&b[i];o->x0=o->x;o->q0=o->q;o->v.y-=9.81*h;R ca=1+(t>1.75?9*(t-1.75):0),r=exp(-h*ca*(i<14?.4:.1)),rw=exp(-h*ca*(i<14?2.2:.35));/* el barro lo va parando todo */o->v=po(o->v,r);o->w=po(o->w,rw);o->x=su(o->x,po(o->v,h));gira(o,po(o->w,h));}
   R ih=1/(h*h);
   /* los músculos: hacia el giro pedido, en el mundo y respecto al vecino */
   for(int i=0;i<14;i++)if(W[i]>.01){V d=lo(qm(G[i],qi(b[i].q)));angulo(0,&b[i],d,ih/W[i]);}
   for(int k=0;k<13;k++){int p=j[k].p,c=j[k].c;R w=W[NB+c];if(w>.01){Q q=qm(b[p].q,qm(qi(G[p]),G[c]));angulo(&b[p],&b[c],lo(qm(q,qi(b[c].q))),ih/w);}}
   if(W[NB*2]>.01){V p=mundo(&b[0],raiz0),d=re(ra,p);d.y*=.35;R l=la(d);if(l>1e-6)punto(&b[0],re(p,b[0].x),0,v_(0,0,0),po(d,1/l),l,ih/W[NB*2]);}
   /* las articulaciones no se sueltan */
   for(int k=0;k<13;k++){B*p=&b[j[k].p],*c=&b[j[k].c];V r1=qr(p->q,re(j[k].a,p->c)),r2=qr(c->q,re(j[k].a,c->c)),d=re(su(p->x,r1),su(c->x,r2));R l=la(d);if(l>1e-7)punto(c,r2,p,r1,po(d,1/l),l,0);}
   /* topes: rodillas y codos doblan por su bisagra; cadera, hombro, tobillo, espalda y cuello, hasta donde dan */
   for(int l=0;l<2;l++){int mu=l?11:8,pi=mu+1,pe=mu+2;R sg=l?-1:1;V X=v_(1,0,0);
    {V a1=qr(b[mu].q,no(re(X,po(Tm[l],pt(X,Tm[l]))))),a2=qr(b[pi].q,no(re(X,po(Bm[l],pt(X,Bm[l])))));V d=cr(a2,a1);angulo(&b[mu],&b[pi],d,1e-3*ih*.01);V t1=qr(b[mu].q,Tm[l]),t2=qr(b[pi].q,Bm[l]);R an=atan2(pt(cr(t1,t2),a1),pt(t1,t2)),li=an<.03?.03-an:an>2.35?2.35-an:0;if(li!=0)angulo(&b[mu],&b[pi],po(a1,li),0);}
    {V t1=qr(qi(b[0].q),qr(b[mu].q,Tm[l]));R fl=atan2(t1.z,-t1.y),ab=asin(fmax(-1,fmin(1,t1.x*sg)));if(t1.y>0&&t1.z<0)fl=-1;R f2=fmax(-.38,fmin(2.05,fl)),a2=fmax(-.38,fmin(.80,ab));if(f2!=fl||a2!=ab){V d=v_(sin(a2)*sg,-cos(a2)*cos(f2),cos(a2)*sin(f2)),o=qr(b[0].q,t1);d=qr(b[0].q,d);angulo(&b[0],&b[mu],po(cr(o,d),1),0);}
     /* el muslo gira poco sobre sí mismo */V k=qr(b[0].q,v_(1,0,0)),t=qr(b[mu].q,Tm[l]),kx=qr(b[mu].q,v_(1,0,0));k=no(re(k,po(t,pt(k,t))));kx=no(re(kx,po(t,pt(kx,t))));R tw=atan2(pt(cr(k,kx),t),pt(k,kx)),x=tw>.75?tw-.75:tw<-.75?tw+.75:0;if(x!=0)angulo(&b[0],&b[mu],po(t,-x),1e-3);}
    {V d=lo(qm(qi(b[pi].q),b[pe].q));R x=fmax(-.60,fmin(.75,d.x)),y=fmax(-.35,fmin(.35,d.y)),zz=fmax(-.35,fmin(.35,d.z));V e=v_(x-d.x,y-d.y,zz-d.z);if(la(e)>1e-6)angulo(&b[pi],&b[pe],qr(b[pi].q,e),0);}
    int br=l?6:4,an=br+1;{V f_=qr(b[an].q,UF[l]),hh=qr(b[br].q,HC[l]),uu=qr(b[br].q,UU[l]);R x=pt(f_,hh);x=x>.12?x-.12:x<-.12?x+.12:0;if(x!=0){V e=cr(hh,f_);angulo(&b[br],&b[an],po(no(e),x),0);}R a_=atan2(pt(cr(uu,f_),hh),pt(uu,f_)),li=a_<.10?(a_<-1.9?0:.10-a_):a_>2.40?2.40-a_:0;if(li!=0)angulo(&b[br],&b[an],po(hh,li),0);
     /* y el antebrazo tuerce lo que da */Q re_=qm(qi(b[br].q),b[an].q);R tw=2*atan2(re_.x*UF[l].x+re_.y*UF[l].y+re_.z*UF[l].z,re_.w);if(tw>M_PI)tw-=2*M_PI;if(tw<-M_PI)tw+=2*M_PI;R xx=tw>1.35?tw-1.35:tw<-1.35?tw+1.35:0;if(xx!=0)angulo(&b[br],&b[an],po(f_,-xx),1e-3);}
    {/* el hombro: dentro de un cono abierto hacia delante y afuera */V c=qr(b[2].q,no(v_(.62*sg,-.30,.62))),o=qr(b[br].q,UU[l]);R a_=acos(fmax(-1,fmin(1,pt(c,o))));if(a_>1.70)angulo(&b[2],&b[br],po(no(cr(o,c)),a_-1.70),0);}}
   {const int P[3][2]={{0,1},{1,2},{2,3}};const R M[3][3]={{.45,.30,.30},{.45,.35,.30},{.85,1.15,.60}};for(int k=0;k<3;k++){V d=lo(qm(qi(b[P[k][0]].q),b[P[k][1]].q));V e=v_(fmax(-M[k][0]*.7,fmin(M[k][0],d.x))-d.x,fmax(-M[k][1],fmin(M[k][1],d.y))-d.y,fmax(-M[k][2],fmin(M[k][2],d.z))-d.z);if(la(e)>1e-6)angulo(&b[P[k][0]],&b[P[k][1]],qr(b[P[k][0]].q,e),0);}}
   /* el escudo: embrazado, con la holgura de la abrazadera; al soltarlo, va por su cuenta */
   if(suelta<0||t<suelta){B*p=&b[5],*c=&b[14];V r1=qr(p->q,re(AS,p->c)),r2=qr(c->q,re(AS,c->c)),d=re(su(p->x,r1),su(c->x,r2));R l=la(d),ho=.012;if(l>ho)punto(c,r2,p,r1,po(d,1/l),l-ho,0);V e=lo(qm(p->q,qi(c->q)));R a_=la(e),mx=.06+(suelta>5?.10:.55)*fmax(0,fmin(1,(t-ini)/.5))/* si no lo suelta nunca, el brazo sigue en su abrazadera: con más juego la mano asomaba por la cara de fuera */;if(a_>mx)angulo(p,c,po(e,(a_-mx)/a_),0);}
   if(t<libra){B*p=&b[7],*c=&b[15];V r1=qr(p->q,re(AH,p->c)),r2=qr(c->q,re(AH,c->c)),d=re(su(p->x,r1),su(c->x,r2));R l=la(d);if(l>1e-7)punto(c,r2,p,r1,po(d,1/l),l,0);R fl=fmax(0,1-(libra-t)/.12);angulo(p,c,lo(qm(p->q,qi(c->q))),ih/(fl>0?60*(1-fl)+2:4000));}
   /* el barro: cede un dedo, agarra y no devuelve casi nada */
   for(int i=0;i<ns;i++){B*o=&b[s[i].b];V p=mundo(o,s[i].p);R c=s[i].r-p.y;s[i].lam=0;if(c>0){V r=re(v_(p.x,p.y-s[i].r,p.z),o->x);s[i].lam=punto(o,r,0,v_(0,0,0),v_(0,1,0),c,ih/(s[i].b==14?9e4:4.5e4));V q=su(o->x0,qr(o->q0,re(s[i].p,o->c)));p=mundo(o,s[i].p);V d=re(q,p);d.y=0;R l=la(d),mu=s[i].b==15?.5:s[i].b==14?.9:.95;if(l>1e-8){V a=cr(r,po(d,1/l));R w=o->im+pt(a,iner(o,a)),need=l/w,k=fmin(1,mu*s[i].lam/need);punto(o,r,0,v_(0,0,0),po(d,1/l),l*k,0);}}}
   /* los trozos no se atraviesan */
   for(int i=0;i<ns;i++)for(int k=i+1;k<ns;k++){int p=s[i].b,q=s[k].b;if(p==q||p>=14||q>=14||s[i].r<.03||s[k].r<.03)continue;int ve=0;for(int m=0;m<13;m++)if(j[m].p==p&&j[m].c==q||j[m].p==q&&j[m].c==p)ve=1;if(ve||(p<4&&q<4)||(p==1&&(q==8||q==11))||(p==2&&(q==4||q==6)))continue;V a=mundo(&b[p],s[i].p),c=mundo(&b[q],s[k].p),d=re(a,c);R l=la(d),x=(s[i].r+s[k].r)*.90-l;if(x>0&&l>1e-5){V n=po(d,1/l);punto(&b[p],re(re(a,po(n,s[i].r)),b[p].x),&b[q],re(su(c,po(n,s[k].r)),b[q].x),n,x,1e-5*ih*.001);}}
   if(!hp15)for(int i=0;i<ns;i++)if(s[i].b==15&&s[i].lam>0&&t>libra)hp15=1;/* el hierro, en cuanto da en el barro, ya no estorba al escudo */
   /* el escudo contra el cuerpo y contra el hierro: un cuenco de un dedo de grueso */
   for(int i=0;i<ns;i++){int p=s[i].b;if(p==14||((p==5||p==4)&&1)||p==7&&s[i].g==9)continue;B*o=&b[p],*e=&b[14];if(p==15&&(t<libra+.03||hp15))continue;V c=mundo(o,s[i].p),l=qr(qi(qm(e->q,e->ej)),re(c,e->x));R rr=hypot(l.x,l.y),ra_=s[i].r*(p==15?1:.92);if(rr>.40+ra_){lado[i]=0;continue;}R zs=rr<.318?.033-.0205*(rr/.318)*(rr/.318):.0125-.0885*(1-sqrt(fmax(0,1-pow(fmin(1,(rr-.318)/.076),2.2))));/* la cara de fuera */V n,pc;R x;if(rr<=.394){R d=l.z-(zs-.008);if(lado[i]==0)lado[i]=d>=0?1:-1;x=ra_+.010-lado[i]*d;n=v_(0,0,lado[i]);pc=v_(l.x,l.y,zs-.008);if(x>.12)x=.12;}else{V c0=v_(l.x/rr*.394,l.y/rr*.394,-.074),d=re(l,c0);R q=la(d);x=ra_+.010-q;n=q>1e-6?po(d,1/q):v_(0,0,1);pc=c0;lado[i]=0;}
     if(x>0){Q E=qm(e->q,e->ej);V nw=qr(E,n),pw=qr(E,pc);punto(o,re(re(c,po(nw,s[i].r)),o->x),e,pw,nw,fmin(x,.004+x*.25),2e-6*ih*.01);}}
   /* velocidades, y lo poco que rebota */
   int hp[NB]={0};for(int i=0;i<ns;i++)if(s[i].lam>0)hp[s[i].b]++;
   if(suelta<0&&hp[14]&&t>ini)suelta=t-suelta;/* negativo: se suelta tantos segundos después de dar en el barro */
   for(int i=0;i<NB;i++){B*o=&b[i];V va=o->v;o->v=po(re(o->x,o->x0),1/h);o->w=po(lo(qm(o->q,qi(o->q0))),1/h);(void)va;R mv=i<14?14:i<15?7:5.5;R l=la(o->v);if(l>mv)o->v=po(o->v,mv/l);l=la(o->w);if(l>(i<14?22:16))o->w=po(o->w,(i<14?22:16)/l);if(i==14&&t>ini+.25&&o->v.y>.9)o->v.y=.9;/* lo que ya está en el barro y apenas se mueve se queda quieto */if(i==15&&hp15){R k=exp(-h*(la(o->v)<1.5?14:3));o->v=po(o->v,k);o->w=po(o->w,k);if(o->x.y<.035&&la(o->v)<.05&&la(o->w)<.3){o->v=v_(0,0,0);o->w=v_(0,0,0);o->im=1e-6;o->iI=v_(1e-6,1e-6,1e-6);}}else if(i>13&&hp[i]&&la(o->v)<.5&&la(o->w)<2.){R k=exp(-h*9);o->v=po(o->v,k);o->w=po(o->w,k);}}
   for(int k=0;k<13;k++){/* las articulaciones gastan giro */B*p=&b[j[k].p],*c=&b[j[k].c];V d=re(c->w,p->w);R q=1-exp(-h*(k==2?30:k<3?9:6));/* el cuello, más: la cabeza se posa, no da un latigazo */p->w=su(p->w,po(d,q*.5*(k<3?.7:.3)));c->w=re(c->w,po(d,q*.8));}
   for(int i=0;i<ns;i++){if(s[i].lam>0){B*o=&b[s[i].b];V p=mundo(o,s[i].p),vp=po(re(p,s[i].u),1/h);R vn=(p.y-s[i].u.y)/h;(void)vp;/* la velocidad con que venía */R ve=s[i].toca?0:s[i].lado_;if(!s[i].toca&&ve<-.45){R e=s[i].b==14?.22:s[i].b==3?.28:s[i].b==15?.25:.10;V r=re(p,o->x),a=cr(r,v_(0,1,0));R w=o->im+pt(a,iner(o,a)),dv=(-e*ve-vn)/w;if(dv>0){o->v.y+=dv*o->im;o->w=su(o->w,iner(o,po(a,dv)));}if(t-s[i].ult>.16&&ne<maxs){suc[ne*5]=t;suc[ne*5+1]=s[i].g;suc[ne*5+2]=p.x;suc[ne*5+3]=p.z;suc[ne*5+4]=-ve;ne++;}s[i].ult=t;}s[i].toca=1;}else{s[i].toca=0;}}
   for(int i=0;i<ns;i++){B*o=&b[s[i].b];V p=mundo(o,s[i].p);s[i].lado_=o->v.y+cr(o->w,re(p,o->x)).y;s[i].u=p;}
  }
  for(int i=0;i<NB;i++){R*o=sal+(f*NB+i)*7;o[0]=b[i].x.x;o[1]=b[i].x.y;o[2]=b[i].x.z;o[3]=b[i].q.x;o[4]=b[i].q.y;o[5]=b[i].q.z;o[6]=b[i].q.w;}}
 return ne;}
