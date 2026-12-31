// EL DESPIECE pintado en la piedra: hiladas, poligonal, tosco y ladrillo, sin gastar triángulos. Se cuela en el sombreador de piedra2.js (TIPO 0).
// Cada punto trae R = (u, −v, −k): u, v metros sobre la pared (v hacia arriba) y k el despiece: 1 sillar · 2 poligonal · 3 tosco · 4 ladrillo · 5 una sola pieza (u = su número: cambia el tono)
export const PINTA=`
 if(R.z<-.5){float k=floor(-R.z+.5),ma=step(6.5,k);k=k==8.?1.:k==7.?5.:k;if(ma>.5){/* mármol viejo: gris arriba, miel donde no llueve, sin vetas de madera */c=mix(vec3(.300,.300,.302),vec3(.455,.442,.412),to)*(.72+.42*a2.z)*(.82+.28*a3.z);c*=mix(vec3(1.),vec3(.60,.62,.66),smoothstep(.46,.66,CAE(.13,.030,g1*.2).g)*ab*.45);c=mix(c,vec3(.41,.335,.235)*(.7+.5*a2.z),smoothstep(.54,.74,g2*.6+g3*.4)*.38*ab);}vec2 p=vec2(R.x,-R.y);float fw=max(length(dFdx(p)),length(dFdy(p)))+1e-4;float d=1.,he=0.,ja=.016;vec2 id=vec2(floor(R.x*1.7+.5),3.);vec2 b2=vec2(textureLod(tL,p*.05,0.).r,textureLod(tL,p*.05+.4,0.).g)-.5,b1=vec2(textureLod(tL,p*.21,0.).r,textureLod(tL,p*.23+.4,0.).g)-.5;
#define HS(a) fract(sin(dot(a,vec2(12.9898,78.233)))*43758.5453)
  if(k==1.||k==3.||k==4.){float hh=k==1.?.5:k==3.?.40:.095,ll=k==1.?1.24:k==3.?.82:.41;vec2 q=p+(k==3.?b1*.16+b2*.10:b1*.012);float fi=floor(q.y/hh),r=HS(vec2(fi,7.));ll*=k==4.?1.:.86+.32*r;float a=q.x/ll+.5*mod(fi,2.)+(k==4.?0.:.22*(r-.5)),co=floor(a);id=vec2(co,fi);vec2 f=vec2((a-co)*ll,q.y-fi*hh);d=min(min(f.x,ll-f.x),min(f.y,hh-f.y));he=k==3.?1.:.55;ja=k==3.?.015:k==4.?.006:.0065;d-=(k==3.?.03:.012)*smoothstep(.45,.75,g4)*HS(id+3.);}
  else if(k==2.){vec2 q=p/.92+b1*.10;vec2 n=floor(q),f=fract(q);float m1=9.;vec2 mr=vec2(0.),mg=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=.5+.42*(vec2(HS(n+g),HS(n+g+17.))-.5)*2.;vec2 r=g+o-f;float e=dot(r,r);if(e<m1){m1=e;mr=r;mg=g;id=n+g;}}
   m1=9.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(float(i),float(j)),o=.5+.42*(vec2(HS(n+g),HS(n+g+17.))-.5)*2.;vec2 r=g+o-f;if(dot(mr-r,mr-r)>1e-5)m1=min(m1,dot(.5*(mr+r),normalize(r-mr)));}d=m1*.92;he=.9;ja=.016;}
  else{he=0.;}
  float ta=HS(id+.37),tb=HS(id+5.1),an=max(ja,fw*.62),ve=min(1.,ja*2.2/fw+.16);
  // cada pieza, su tono: del gris al miel; alguna, recién rota
  vec3 tono=mix(vec3(.86,.90,.96),vec3(1.10,1.0,.86),tb)*(.74+.46*ta);if(ma>.5)tono=mix(vec3(.90,.94,1.0),vec3(1.08,1.01,.90),tb)*(.86+.24*ta);if(k==4.)tono=mix(vec3(.80,.86,.92),vec3(1.16,1.,.88),tb)*(.74+.46*ta);c*=mix(vec3(1.),tono,k==5.?.85:min(1.,.45+.25/fw));
  if(he>0.){float j=smoothstep(an*1.25,an*.35,d)*ve;c=mix(c,c*vec3(.42,.41,.43),j*(.55+.35*g3));c*=1.+.20*smoothstep(an*3.2,an*1.2,d)*smoothstep(an*.8,an*1.4,d)*ve; // canto lavado junto a la junta
   float hi=(smoothstep(0.,.055,d)*.030+HS(id+9.)*.022+(g4-.5)*.012)*he*smoothstep(70.,12.,ds);vec3 p1=dFdx(w),p2=dFdy(w),r1=cross(p2,N0),r2=cross(N0,p1);float D=dot(p1,r1);vec3 gr=sign(D)*(dFdx(hi)*r1+dFdy(hi)*r2);N=normalize(abs(D)*N-gr*1.1);
   N=normalize(N+(vec3(HS(id+1.),HS(id+2.),HS(id+4.))-.5)*.13*he);}
  // hierba seca y musgo en la junta, poca, en la mitad que mira al cielo
  c=mix(c,vec3(.16,.17,.085),smoothstep(.62,.80,g2*.6+g3*.4)*smoothstep(an*2.6,0.,d)*he*.55);
 }
`;
export const cuela=(quita='')=>{const C=WebGL2RenderingContext.prototype,f=C.shaderSource;C.shaderSource=function(s,t){if(t.includes('#define TIPO 0')&&t.includes('float s=R.z*smoothstep')){t=t.replace('float s=R.z*smoothstep','float s=max(R.z,0.)*smoothstep').replace('c*=uCo;float li=',PINTA+'\n c*=uCo;float li=').replace('*ab*.90);c=mix','*ab*.50);c=mix').replace('G*ab*.62','G*ab*.50')}for(const[a,b]of quita)t=t.replaceAll(a,b);return f.call(this,s,t)}};
