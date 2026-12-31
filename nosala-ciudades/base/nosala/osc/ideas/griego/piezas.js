// EL JUEGO DE PIEZAS GRIEGAS (siglo IV a.C., en ruina). Cada pieza en local: x a lo ancho, y arriba, frente a +z, suelo en y=0. Metros.
import * as M from './mallas.js';
const {semilla,rn,az,pr,elige,ru,cl,lp,ss,CO,D,saco,nada,pon,bloque,piedra,sillares,masa,poligonal,torno,tambor,teja,palo,monton,cascote,cu,rompe,rotura,derrumbe,fronton,PIE,MAM,ADO,EST}=M,{hypot:H,abs,min,max,PI,floor,ceil,round,sin,cos}=Math;
export const HOLLIN=[.16,.14,.135];
// ── muro de casa ── zócalo de mampostería, adobe encima y restos de estuco. x de 0 a L, centrado en z=0. hu: huecos {a,b,y0,y1,p(uerta)}
const pared=(G,T,L,{top,g=.5,soc=.9,hu=[],enl=.35,enlB,co=CO.ado,coS=CO.gris,e=.5,obra=0,q='',liso=0,fr=0,cae=1}={})=>{const X=[0,L,...hu.flatMap(h=>[h.a,h.b])].sort((a,b)=>a-b),eB=enlB??enl,sM=rn(),val=(f,x,y)=>typeof f==='function'?f(x,y):f,sH=obra===1?max(soc,1.55):obra===2?max(soc,1.42):min(soc,.74),kEn=obra===0?.62:obra===1?.78:.82;
 const tro=(a,b,y0,t,q)=>{if(b-a<.05)return;const alto=max(...[0,.25,.5,.75,1].map(k=>t(lp(a,b,k))));if(alto<y0+.1)return;const so=x=>min(t(x),sH+.03*ru(x*2,3)),hay=alto>sH+.12,yBase=min(y0,-.55);
  // zócalo anclado hasta el suelo (sin flotar en cuesta) y con respaldo macizo para no abrir huecos negros sobre el poligonal
  if(y0<sH){if(obra===1)sillares(G,T,a,b,yBase,so,0,g+.04,{hil:.46,largo:1.15,co:CO.calc,bis:.018});
   else if(obra===2){poligonal(G,T,a,b,yBase,so,0,g+.04,{t:.62,co:CO.cal});masa(G,T,a,b,yBase,x=>so(x)+.04,0,g-.02,{m:MAM,co:CO.cal,e:3.2,ab:.01,q})}
   else rompe(G,T,a,b,yBase,x=>t(x)<sH?t(x):sH,0,g+.05,{m:MAM,co:coS,pa:.42,hi:.14,q,ab:.045,suelta:0,enl:(x,y)=>val(enl,x,y)*.55*ss(yBase+.2,sH+.1,y),enlB:(x,y)=>val(eB,x,y)*.7})}
  // adobe encima: enlucido con borde inferior roto (nunca corte horizontal a regla sobre la piedra)
  if(hay){const pe=(x,y)=>ss(sH-.08,sH+.34+.26*ru(x*1.7+sM*11,2.3),y);rompe(G,T,a,b,max(y0,sH-.05),t,0,g-.04,{m:ADO,co,q,ab:.05,s:sM,enl:(x,y)=>val(enl,x,y)*kEn*pe(x,y),enlB:(x,y)=>val(eB,x,y)*kEn*pe(x,y),liso})}};
 for(let i=0;i<X.length-1;i++){const a=X[i],b=X[i+1],c=(a+b)/2,h=hu.find(h=>c>h.a&&c<h.b),en_=h=>h&&min(top(h.a-.15),top(h.b+.15))>h.y1+.05;if(!h){tro(a,b,-.5,top,(en_(hu.find(h=>h.b===a))?'i':'')+(en_(hu.find(h=>h.a===b))?'d':''));continue}
  if(h.y0>0)tro(a,b,-.5,x=>min(top(x),h.y0),'id');const vivo=min(top(a-.15),top(b+.15))>h.y1+.05;if(vivo)tro(a,b,h.y1+.24,top,'id');
  // umbral, jambas y dintel de piedra
  if(h.p){bloque(G,T,c,.05,.02,(b-a)/2+.28,.13,g/2+.10,{co:CO.calc,s:.6,bis:.03,mella:.2});if(!D.lejos)for(const s of[-1,1])bloque(G,T,c+s*((b-a)/2-.12),.185,-.06,.05,.006,.05,{co:CO.neg,bis:.01,jit:0,q:'s'})}
  for(const s of[-1,1]){const x=s<0?a:b,al=h.fr?h.y1:min(h.y1,top(x+s*.2)*az(.8,1)+.1);if(al-h.y0>.3){let y=h.p?.18:h.y0;while(y<al-.12){const k=min(al-y,h.p?az(.55,1.05):.7);bloque(G,T,x+s*.06,y+k/2,0,h.fr?.17:.12,k/2-.004,g/2+(h.fr?.10:.05),{co:h.fr?CO.mar:CO.cal,bis:.018,q:'s'});y+=k}}}
  if(vivo||h.fr)bloque(G,T,c,h.y1+.12,0,(b-a)/2+.30,.125,g/2+(h.fr?.11:.045),{co:h.fr?CO.mar:CO.cal,bis:.025,mella:.25});
  // puerta principal: cornisa y frontón pequeño
  if(h.fr){bloque(G,T,c,h.y1+.31,.05,(b-a)/2+.42,.06,g/2+.18,{co:CO.mar,bis:.02});fronton(G,pon(T,c,0,.10),b-a+.84,h.y1+.37,{pen:.28,g:g+.12,roto:h.fr===2?1:0,palma:0})}}
 // donde más falta, más barro derretido tapa el pie del muro (fichas 5 y 6)
 if(cae&&!liso){let xm=0,m=1e9,M_=0;for(let i=1;i<12;i++){const x=L*i/12,y=top(x);if(hu.some(h=>h.p&&x>h.a-.6&&x<h.b+.6))continue;if(y<m){m=y;xm=x}M_=max(M_,y)}const f=M_-m;if(f>.35)for(const sg of[1,-1])derrumbe(G,sg>0?T:pon(T,2*xm,0,0,PI),xm,.50,min(L*.46,1.15+f*.52),.95+f*.22,.32+f*.24,4+f*2.5)}};
/** tejado a un agua que baja hacia +z desde la cumbrera (origen). hay(i,j) dice qué tejas quedan */
const tejado=(G,T,w,l,pen,hay=()=>1,{vigas=1,corta=0}={})=>{const n=round(w/.5),m=round(l/.8),R=pon(T,0,0,0,0,pen,0);for(let j=0;j<m;j++)for(let i=0;i<n;i++){if(!hay(i/n,j/m,i,j))continue;const s=pr(.12);teja(G,pon(R,-w/2+.25+i*.5+az(-.012,.012),.10+j*.006,.4+j*.8+az(-.03,.03)+(s?az(.1,.25):0),az(-.025,.025)+(s?az(-.12,.12):0),.035),.5,.9)}
 if(vigas)for(let x=-w/2+.25;x<w/2;x+=.95)if(pr(.92)){let c=pr(.75)?l+.25:l*az(.4,.8);if(corta&&x>w/2-1)c=l*.12;palo(G,R,[x,.0,-.1],[x+az(-.05,.05),-.03,c],.075,.07,CO.mad,D.lejos?4:5)}if(vigas)for(const z of[l*.05,l*.5,l*.95])palo(G,R,[-w/2,-.10,z],[w/2,-.12,z],.07,.07,CO.mad,4)};
const antefijas=(G,T,w,l,pen,hay)=>{if(D.lejos)return;const R=pon(T,0,0,0,0,pen,0);for(let i=0;i<=w/.5-1;i++)if(hay(i/(w/.5),.99,i,0)&&pr(.8))bloque(G,R,-w/2+.5+i*.5,.20,l+.06,.085,.11,.022,{m:EST,co:CO.teja,bis:.03,ta:[.05,0],q:'b',enl:.001})};
// ── capitel, fuste, arquitrabe ── orden de la estoa: diámetro .63, alto 3,9
const RB=.315,RT=.25,HC=3.9;
const capitel=(G,T,rt=RT,k=1,co=CO.mar)=>{const s=rn();torno(G,T,[[rt*.98,0],[rt*1.02,.05*k],[rt*1.05,.055*k],[rt*1.28,.12*k],[rt*1.46,.17*k],[rt*1.42,.185*k]],20,{co,s});bloque(G,T,0,.235*k,0,rt*1.56,.05*k,rt*1.56,{co,s,bis:.014})};
const fuste=(G,T,h,{rb=RB,rt=RT,n=4,H=HC-.29,roto=0,co=CO.mar,estr=20}={})=>{const a=H/n;let y=0;for(let i=0;y<h-.02;i++){const y1=min(y+a,h),r=t=>lp(rb,rt,t/H)+.012*sin(PI*t/H),R=pon(T,az(-.012,.012),y,az(-.012,.012),az(6.3));const ult=y1>=h-.02;tambor(G,R,r(y),r(y1),y1-y-.006,{n:estr,co,roto:ult?roto:0,t:ult||roto?1:0});y=y1}};
const col=(G,T,h=99,o={})=>{const H_=o.H||HC-.29;if(h>=H_){fuste(G,T,H_,o);capitel(G,pon(T,0,H_-.004,0,az(-.04,.04)),o.rt||RT,o.k||1,o.co)}else fuste(G,T,h,{...o,roto:o.roto??.35})};
/** entablamento dórico de una luz: arquitrabe, friso con triglifos y cornisa. x0..x1 */
const entabla=(G,T,x0,x1,y,{fr=1,co_=1,g=.52,co=CO.mar}={})=>{bloque(G,T,(x0+x1)/2,y+.21,0,(x1-x0)/2-.004,.21,g/2,{co,bis:.016});bloque(G,T,(x0+x1)/2,y+.445,.02,(x1-x0)/2-.003,.026,g/2+.015,{co,bis:.008,q:'s'});if(!fr)return;bloque(G,T,(x0+x1)/2,y+.70,-.03,(x1-x0)/2-.004,.23,g/2-.03,{co,bis:.01,q:'s',enl:.0});
 if(!D.lejos){const n=max(1,round((x1-x0)/.8));for(let i=0;i<=n;i++){const x=lp(x0+.16,x1-.16,i/n);for(const o of[-.105,0,.105])bloque(G,T,x+o,y+.70,g/2-.045,.040,.225,.045,{co,bis:.016,jit:.002,q:'bs',mella:.02});bloque(G,T,x,y+.40,g/2+.01,.15,.022,.03,{co,bis:.006,q:'b',jit:.001})}}
 if(co_)bloque(G,T,(x0+x1)/2,y+1.03,.10,(x1-x0)/2+az(-.02,.0),.10,g/2+.13,{co,bis:.02,mella:.3})};
const P={};const pieza=(n,f,o={})=>P[n]={f,...o};
// ═══ 1 · muros ═══
pieza('sillar_alto',G=>{sillares(G,nada,-3,3,-.3,x=>3.3-2.5*ss(-.2,2.9,x)+.25*ru(x*1.7),0,.62,{mella:.16});cascote(G,nada,9,.4,3.6,.5,1.9,()=>0,{sill:.6,tejas:.1});monton(G,nada,1.8,.6,1.6,1.0,.32)});
pieza('sillar_bajo',G=>{sillares(G,nada,-3,3,-.3,x=>1.15+.5*ru(x*.9+4),0,.62,{mella:.2});cascote(G,nada,5,-2.8,2.8,.5,1.5,()=>0,{sill:.5,tejas:.2})});
pieza('esquina_rota',G=>{const t=x=>4.2-3.1*ss(.4,3.9,x);sillares(G,nada,-.33,3.8,-.3,t,0,.62,{mella:.15});sillares(G,pon(nada,0,0,0,-PI/2),.33,3.6,-.3,x=>t(x)*.92,0,.62,{mella:.15});cascote(G,nada,12,.6,3.8,.6,3.4,()=>.0,{sill:.55,tejas:.1});monton(G,nada,2,1.7,1.7,1.4,.38)});
pieza('poligonal',G=>{poligonal(G,nada,-3,3,-.4,x=>2.75+.35*ru(x*.8+2),0,.7,{t:.82});if(!D.lejos)cascote(G,nada,5,-2.8,2.8,.5,1.3,()=>0,{tejas:.1,sill:.1})});
pieza('murete',G=>{for(let y=0,f=0;y<.95;f++){const h=az(.13,.2);for(let x=-1.5-(f%2)*.15;x<1.5;){const l=az(.24,.55);if(y+h<1.0-.12*ru(x*2,f)*2||pr(.5))piedra(G,nada,x+l/2,y+h/2-.05,az(-.03,.03),l*1.02,h*1.12,.5-.10*y,{q:'s'});x+=l}y+=h*.94}});
pieza('murete_roto',G=>{for(let y=0,f=0;y<.95;f++){const h=az(.13,.2);for(let x=-1.5-(f%2)*.15;x<1.5;){const l=az(.24,.55);if(y+h<1.02*ss(.15,1.15,abs(x+l/2+.2))+.16)piedra(G,nada,x+l/2,y+h/2-.05,az(-.03,.03),l*1.02,h*1.12,.5-.10*y,{q:'s'});x+=l}y+=h*.94}for(let i=0;i<22;i++){const r=az()**.7*1.7,a=az(-1.1,1.1);piedra(G,pon(nada,-.2+sin(a)*r*.8,.05+.25*(1-r/1.7),cos(a)*r+.1,az(6.3),az(-.4,.4),az(-.4,.4)),0,0,0,az(.2,.42),az(.12,.22),az(.18,.32))}});
const terr=(G,roto)=>{const L=6,A=1.75;for(let y=0,f=0;y<A;f++){const h=az(.19,.30);for(let x=-L/2-(f%2)*.2;x<L/2;){const l=az(.35,.85),c=x+l/2,hu=roto?A*ss(.5,1.7,abs(c-.4)):A;if(y+h<hu+.12){const pan=.16*sin(PI*cl(y/A))*(1+ru(c*.7+3,1)*1.5);piedra(G,nada,c,y+h/2-.1,-.12*y+pan+az(-.04,.04),l*1.03,h*1.1,.55,{q:'bs'+(pr(.6)?'':'')})}x+=l}y+=h*.95}
 if(roto){monton(G,nada,.4,.75,1.7,1.5,.75,{co:[.30,.275,.215]});for(let i=0;i<30;i++){const r=az()**.6*2.1,a=az(-1.2,1.2);piedra(G,pon(nada,.4+sin(a)*r,.12+.62*(1-r/2.1),.1+cos(a)*r,az(6.3),az(-.5,.5),az(-.5,.5)),0,0,0,az(.25,.6),az(.16,.3),az(.2,.42))}}};
pieza('terraza',G=>terr(G,0));pieza('terraza_rota',G=>terr(G,1));
// ═══ 2 · columnas ═══
const plinto=(G,T=nada)=>bloque(G,T,0,.02,0,.46,.16,.46,{co:CO.calc,bis:.025});
pieza('columna',G=>{plinto(G);col(G,pon(nada,0,.18,0))});
pieza('columna_media',G=>{plinto(G);col(G,pon(nada,0,.18,0),2.35,{roto:.42})});
pieza('columna_corta',G=>{plinto(G);col(G,pon(nada,0,.18,0,1),1.05,{roto:.25})});
pieza('columna_caida',G=>{plinto(G);let x=.55;const a=.9;for(let i=0;i<4;i++){const r=lp(RB,RT,i/4),r2=lp(RB,RT,(i+1)/4);tambor(G,pon(nada,x,r*.86,az(-.06,.06)+i*.05,az(-.05,.05),az(-.06,.06),-PI/2+.32+az(-.08,.05)),r,r2,a-.03,{t:2,b:2});x+=a*.93+.05}capitel(G,pon(nada,x+.35,.28,.4,.5,.5,-PI/2-.5))});
pieza('tambor_suelto',G=>{tambor(G,pon(nada,0,-.05,0,.4,.06,.05),RB,RB*.97,.9,{t:2})});
// orden grande: para el templo de la plaza. Mismas piezas, más tambores
const GR={rb:.52,rt:.41,H:5.5,n:6,k:1.45};
pieza('gran_columna',G=>{bloque(G,nada,0,-.02,0,.75,.18,.75,{co:CO.calc,bis:.03});col(G,pon(nada,0,.16,0),99,GR)});
pieza('gran_columna_rota',G=>{bloque(G,nada,0,-.02,0,.75,.18,.75,{co:CO.calc,bis:.03});col(G,pon(nada,0,.16,0),3.35,{...GR,roto:.7})});
pieza('gran_columna_caida',G=>{let x=.2;const a=GR.H/6;for(let i=0;i<6;i++){const r=lp(GR.rb,GR.rt,i/6),r2=lp(GR.rb,GR.rt,(i+1)/6);tambor(G,pon(nada,x,r*.80,az(-.10,.10)+i*.09,az(-.08,.08),az(-.05,.05),-PI/2+.40+az(-.09,.06)),r,r2,a-.03,{t:2,b:2});x+=a*.90+.06}capitel(G,pon(nada,x+.55,.44,.75,.8,.6,-PI/2-.55),GR.rt,1.45);monton(G,nada,2.6,.1,3.3,1.0,.22)});
// ═══ 3 · estoa ═══ cinco luces de 2,4; fondo 6. Frente a +z
const estoa=(G,ro)=>{const L=12,F=5.6,n=5,xs=i=>-L/2+i*2.4;
 for(const[y,z,s]of[[-.12,F+.85,0],[.12,F+.50,1]])for(let x=-L/2-.5;x<L/2+.45;){const l=min(az(1,1.6),L/2+.5-x);if(!(ro&&pr(.12)))bloque(G,nada,x+l/2,y,z-.45,l/2-.005,.125,.5,{co:CO.calc,bis:.03,mella:.25});x+=l}
 for(let x=-L/2-.5;x<L/2+.4;x+=1.1)for(let z=.4;z<F;z+=.9)if(pr(ro?.55:.85))bloque(G,nada,x+.55,.12+az(-.03,.02),z+.45,.54,.11,.44,{co:CO.cal,bis:.03,q:'s',mella:.2});
 const tb=ro?x=>1.1+1.1*ss(1,-5,x)+.5*ru(x*.7):x=>3.9-1.9*ss(1.5,5.8,x)+.4*ru(x*.8+3);sillares(G,nada,-L/2-.4,L/2+.4,-.2,x=>min(1.25,tb(x)),0,.62,{});rompe(G,nada,-L/2-.4,L/2+.4,1.2,x=>tb(x)>3.6?3.85:tb(x),0,.52,{m:MAM,co:CO.gris,enl:.15,enlB:.1,pa:.4,hi:.16});
 // el fondo de la estoa conserva la pintura: aquí sí hay estuco
 rompe(G,nada,-L/2-.3,ro?-1:3.4,.95,x=>min(tb(x)-.12,3.7),.265,.05,{m:MAM,co:CO.tinte,enl:(x,y)=>.86-.3*ss(2.4,3.9,y),q:'b',ab:.02});
 const pie=ro?[3.0,.9,99,99,.8,1.7]:[99,99,99,99,2.2,.9];for(let i=0;i<=n;i++)col(G,pon(nada,xs(i),.245,F),pie[i],{roto:.4});
 const Y=.245+HC-.01;const en=ro?[[2,3]]:[[0,1],[1,2],[2,3]];for(const[a,b]of en)entabla(G,pon(nada,0,0,F),xs(a)-(a===(ro?2:0)?.3:0),xs(b)+(b===3?.32:0),Y,{fr:!(b===3&&!ro),co_:!(b>=2&&!ro)&&!ro});
 if(!ro){const pe=.30;tejado(G,pon(nada,-2.6,4.55+F*.31*.5+.45,.5),6.2,5.6,pe,(u,v,i,j)=>v>.2+.5*u*u+.35*ru(u*5,v*4)&&!(u>.75&&v<.8));antefijas(G,pon(nada,-2.6,4.55+F*.31*.5+.45,.5),6.2,5.6,pe,(u)=>u<.8);for(const x of[-5.4,-3,-.6,1.8])palo(G,nada,[x,3.95,.1],[x,4.28,F-.1],.11,.10);monton(G,nada,2.6,2.2,2.6,2,.55);cascote(G,nada,34,.4,5.6,.8,4.6,()=>.3,{tejas:.8,sill:.05})}
 else{monton(G,nada,-2.8,2.4,2.8,2.2,.45);cascote(G,nada,30,-5.5,1,.7,5,()=>.22,{tejas:.65,sill:.1});tambor(G,pon(nada,-3.4,.30,F+1.9,.5,0,-PI/2+.05),RB,RB*.95,.9,{t:2,b:2});tambor(G,pon(nada,-2.3,.27,F+2.4,.9,0,-PI/2+.12),RB*.95,RB*.88,.9,{t:2,b:2});capitel(G,pon(nada,-1,.3,F+2.0,.3,.9,PI+.3));bloque(G,pon(nada,1.5,.12,F+2.2,.35,.1,.25),0,.12,0,1.15,.21,.26,{co:CO.mar,mella:.4})}
};pieza('estoa_en_pie',G=>estoa(G,0));pieza('estoa_caida',G=>estoa(G,1));
// ═══ 4 · casas ═══ frente a +z. estado 1: a la rodilla · 2: a 2–3 m · 3: piñón y medio tejado · 4: casi entera
const casa=(G,w,d,es,s,{h=2.9,obra=0,ro=[0,1,2,3],alt,col_=0,fr=0}={})=>{semilla(s);const g=.48,f=s*3.7,pu=col_?0:az(-w*.18,w*.1),PUE={a:w/2+pu-.55,b:w/2+pu+.55,y0:0,y1:2.05,p:1,fr};
 // las cuatro esquinas, en el orden de los muros: frente-izq, frente-der, fondo-der, fondo-izq (una esquina alta, centro casi al suelo)
 const E=alt||(es===1?[.55,1.25,.42,.92]:[h,1.25,h*.65,h*.92]),baja=es===1?.32:.55,R=[[w,0,1],[d,1,2],[w,2,3],[d,3,0]].map(([L,a,b],k)=>rotura(L,E[a],E[b],ro[k],s+k*2.7,baja));
 const tope=k=>es<3?R[k]:es===3?x=>k===0?h-2.1*ss(w*.52,w*.94,x)-.24*ru(x+f):h-(k===1?1.6*ss(d*.55,0,x):k===2?1.8*ss(w*.45,.08,x):0):x=>h;
 const gab=k=>x=>{const b=tope(k)(x);if(es<3)return b;const lom=h+(d/2-abs(x-d/2))*.33+.02;return k===3||es===4?lom:min(lom,h*.38+2.2*ss(0,d*.78,x)+.32*ru(x*1.4+f))};
 const ven=(L,k)=>es>1&&L>3.6&&pr(.75)?[{a:L*.62+az(-.3,.3),b:L*.62+.62,y0:1.45,y1:2.1}]:[];const enl=es===1?.42:(x,y)=>.50+.20*ss(1.6,h,y)*(es>2?1.2:.5)+.12*ss(1.5,1.3,y)+.16*ru(x*.6+f,y*.6),v0=ven(w,0),v1=ven(d,1),v3=ven(d,3);
 const zf=col_?d/2-1.7:d/2;
 pared(G,pon(nada,-w/2,0,zf),w,{top:tope(0),hu:[PUE,...(pu<w*.05&&w>5?v0:[])],enl:col_?.7:enl,obra,enlB:.55,liso:es===4});
 pared(G,pon(nada,w/2,0,d/2,PI/2),d,{top:gab(1),hu:v1,enl,obra,enlB:.55,liso:es===4});
 pared(G,pon(nada,w/2,0,-d/2,PI),w,{top:es<3?tope(2):x=>tope(2)(w-x),enl,obra,enlB:.6,liso:es===4});
 pared(G,pon(nada,-w/2,0,-d/2,-PI/2),d,{top:es<3?tope(3):gab(3),hu:es===4?v3:[],enl,obra,enlB:.6,liso:es>=3});
 // portal de dos columnas entre los dos muros
 if(col_){const xs=[-w*.19,w*.19];bloque(G,nada,0,.03,d/2-.65,w/2-.1,.13,.95,{co:CO.calc,bis:.03,mella:.2});for(const[i,x]of xs.entries()){bloque(G,nada,x,.20,d/2-.1,.30,.07,.30,{co:CO.calc});col(G,pon(nada,x,.26,d/2-.1),es===3||!i?99:1.2,{rb:.22,rt:.18,H:h-.45,n:3,k:.8,estr:16})}bloque(G,nada,es===3?0:-w*.18,h-.0,d/2-.1,es===3?w/2+.05:w*.32,.15,.25,{co:CO.mar,bis:.02,mella:.3});for(const sg of[-1,1]){let y=0;for(let i=0;y<h-.3;i++){bloque(G,nada,sg*(w/2-.05),y+.3,d/2-.05,.30,.295,.31,{co:CO.cal,bis:.02});y+=.6;if(sg>0&&es<3&&y>1.2)break}}}
 if(w>6.4&&es<4)pared(G,pon(nada,w*.08,0,-d/2+.2,-PI/2),d*.62,{top:rotura(d*.62,es===1?1:2.2,.5,1,s+9,.45),g:.36,soc:.5,enl:.5,cae:0});
 if(es>=3){const pe=Math.atan(.33),dl=(d/2+.35)/cos(pe),Y=h+d/2*.33+.05,hay=es===4?(u,v)=>!(ru(u*4+f,v*4)>.27):(u,v)=>u<.52+.35*ru(v*5+f,2)&&!(ru(u*5+f,v*4)>.30),hay2=es===4?hay:(u,v)=>u>.62+.4*ru(v*4+f,9)&&v>.12;tejado(G,pon(nada,0,Y,0),w+.5,dl,pe,hay,{corta:es===3});tejado(G,pon(nada,0,Y,0,PI),w+.5,dl,pe,hay2);palo(G,nada,[-w/2-.2,Y-.06,0],[es===4?w/2+.2:w*.2,Y-.10,0],.12,.11);antefijas(G,pon(nada,0,Y,0),w+.5,dl,pe,hay);if(!D.lejos)for(let i=0;i<(w+.5)/.5;i++)if(hay(i/((w+.5)/.5),0)||es===4)teja(G,pon(nada,-w/2-.1+i*.5,Y+.13,0,PI/2),.01,.52,{canal:0})}
 // el suelo de dentro: barro del tejado con sus tejas
 const F1=monton(G,nada,-w*.12,0,w*.42,d*.40,es===1?.45:es===2?.58:.35);cascote(G,nada,es===1?16:es===2?22:14,-w*.4,w*.4,-d*.38,d*.38,F1,{tejas:.62,sill:.05});
 for(const[x,z,a,b]of[[w/2+.2,-d*.1,.7,d*.40],[-w/2-.25,d*.12,.7,d*.38],[-w*.28,-d/2-.25,w*.3,.7]]){monton(G,nada,x,z,a,b,es===4?.2:.30);cascote(G,nada,es===4?2:4,x-a*.8,x+a*.8,z-b*.8,z+b*.8,()=>.1,{tejas:.45,t:.4})}};
pieza('casa_rasa_a',G=>casa(G,7.4,6.2,1,11,{ro:[2,0,1,3],alt:[1.55,.58,.46,1.15]}));pieza('casa_rasa_b',G=>casa(G,5.6,5.2,1,12,{obra:2,ro:[0,3,2,1],alt:[.72,1.65,.55,.85]}));pieza('casa_rasa_c',G=>casa(G,6.6,5.4,1,17,{obra:1,ro:[3,2,0,4],alt:[.88,1.95,.65,.48]}));
pieza('casa_media_a',G=>casa(G,7.2,6,2,21,{ro:[2,0,1,4],alt:[2.95,1.45,.82,2.60]}));pieza('casa_media_b',G=>casa(G,5.4,5.4,2,23,{obra:1,ro:[0,3,2,1],alt:[2.35,.95,2.75,1.65]}));
pieza('casa_media_c',G=>casa(G,6.8,5.8,2,27,{obra:2,ro:[3,1,2,0],alt:[1.35,2.85,2.40,.92],fr:1}));pieza('casa_media_d',G=>casa(G,6.2,6.4,2,29,{ro:[1,2,0,3],alt:[2.15,3.05,1.35,.85],h:3.1}));
pieza('casa_tejada',G=>casa(G,7.6,6.2,3,34,{h:3.1,obra:0,fr:1}));
pieza('casa_columnas',G=>casa(G,7.4,6.6,3,37,{h:3.1,obra:1,col_:1,fr:0}));
pieza('casa_portal',G=>casa(G,7.0,6.4,2,39,{h:3.0,obra:2,col_:1,ro:[2,0,1,3],alt:[3.05,1.65,.95,2.75]}));
pieza('casa_entera',G=>casa(G,5.6,5.2,4,41,{h:3.0,obra:1,fr:1}));
pieza('torre_casa',G=>{casa(G,4.8,4.8,4,44,{h:6.2,obra:1})});
/** casa de patio de Olinto, a escala de la isla: 13 × 12, patio, pórtico al norte, cuartos y fuente de lluvia */
const patio=(G,es)=>{semilla(60+es);const w=13,d=12,h=2.9,f=es*5.3,Al=es===1?[.8,1.3,.6,1.1]:es===2?[2.9,1.4,2.9,2.2]:[2.9,2.0,2.9,2.9],Ro=es===1?[4,2,3,1]:es===2?[4,3,0,2]:[4,1,4,4],Rt=[[w,0,1],[d,1,2],[w,2,3],[d,3,0]].map(([L,a,b],k)=>rotura(L,Al[a],Al[b],Ro[k],es*9+k*3.1,es===1?.4:1.0)),T=k=>k<4?Rt[k]:x=>es===1?.55+.5*cl(.5+1.4*ru(x*.4+f,k)):es===2?.9+1.9*cl(.42+1.7*ru(x*.22+f,k*2.3),.05,1):h-.5*max(0,ru(x*.5+f,k)),enl=es===1?.42:(x,y)=>.54+.12*ss(1.5,1.3,y)+.16*ru(x*.5+f,y*.5);
 pared(G,pon(nada,-w/2,0,d/2),w,{top:T(0),hu:[{a:4.6,b:6.1,y0:0,y1:2.15,p:1,fr:es===1?0:es===2?2:1}],enl,obra:2});pared(G,pon(nada,w/2,0,d/2,PI/2),d,{top:T(1),enl,obra:2});pared(G,pon(nada,w/2,0,-d/2,PI),w,{top:T(2),enl});pared(G,pon(nada,-w/2,0,-d/2,-PI/2),d,{top:T(3),enl});
 // dos columnas ante la puerta de la calle
 if(es>1)for(const s of[-1,1]){const x=-w/2+5.35+s*1.25;bloque(G,nada,x,.03,d/2+1.0,.32,.12,.32,{co:CO.calc,bis:.025});col(G,pon(nada,x,.14,d/2+1.0),es===2&&s>0?1.5:99,{rb:.21,rt:.175,H:2.6,n:3,k:.8,estr:16,roto:.3})}
 if(es===3){const x=-w/2+5.35;bloque(G,nada,x,2.86,d/2+1.0,1.62,.13,.21,{co:CO.mar,bis:.02});for(const s of[-1,1])bloque(G,nada,x+s*1.4,2.86,d/2+.5,.17,.12,.42,{co:CO.mar,bis:.02});bloque(G,nada,x,3.05,d/2+1.02,1.75,.065,.32,{co:CO.mar,bis:.02,mella:.3});fronton(G,pon(nada,x,0,d/2+1.02),3.4,3.11,{pen:.26,g:.42})}
 const D_=(a,b)=>({a,b,y0:0,y1:2.05,p:1}),ti=(k)=>x=>min(T(k)(x),h-.1)*(es===3?1:.85);pared(G,pon(nada,-w/2+.2,0,-1.8),w-.4,{top:ti(5),hu:[D_(2,3.1),D_(8.6,9.7)],enl:es===1?.2:.62,g:.42});pared(G,pon(nada,0,0,-d/2+.2,-PI/2),4,{top:ti(6),enl:.5,g:.4,soc:.6});pared(G,pon(nada,-2.9,0,-1.8,-PI/2),7.5,{top:x=>ti(7)(x)*.8,hu:[D_(3,4)],enl:.45,g:.4});
 // pórtico del patio
 for(let i=0;i<4;i++){const x=-1.7+i*2.35;bloque(G,nada,x,.04,1.1,.27,.12,.27,{co:CO.calc});if(es===3||i%2)col(G,pon(nada,x,.15,1.1),es===3?99:es===2?1.5:.5,{rb:.2,rt:.165,H:2.45,n:3,k:.7,estr:14})}if(es===3)bloque(G,nada,1.85,2.95,1.1,3.8,.13,.15,{co:CO.mad,m:EST,enl:.002,mella:.3});
 for(let i=0;i<6;i++)for(let j=0;j<4;j++)if(pr(.72))bloque(G,nada,-2.2+i*1.35+.6,-.02+az(-.02,.03),1.8+j*.95+.4,.64,.08,.45,{co:CO.cal,bis:.03,q:'s',mella:.2});torno(G,pon(nada,3.6,0,3.8),[[.62,-.2],[.62,.55],[.5,.57],[.46,-.1],[0,-.1]],14,{co:CO.calc});
 if(es===3){const pe=Math.atan(.32),hay=(u,v)=>!(u>.3&&u<.62+.3*ru(v*4,3))&&ru(u*7+2,v*5)<.3;tejado(G,pon(nada,0,h+1.05,-3.9),w+.4,2.35,pe,hay);tejado(G,pon(nada,0,h+1.05,-3.9,PI),w+.4,2.5,pe,(u,v)=>hay(1-u,v));palo(G,nada,[-w/2,h+.95,-3.9],[w/2,h+.92,-3.9],.13);antefijas(G,pon(nada,0,h+1.05,-3.9),w+.4,2.35,pe,hay)}
 for(const[x,z,a,b,k]of[[-3.6,-4,2.6,1.7,.5],[3,-4,2.8,1.6,.45],[-4.8,2.4,1.5,2.8,.55],[w/2+.3,0,1,4.5,.5],[-w/2-.3,1,1,4,.5],[0,-d/2-.3,5,1,.5]]){const F1=monton(G,nada,x,z,a,b,es===3?k*.6:k);cascote(G,nada,10,x-a*.8,x+a*.8,z-b*.8,z+b*.8,F1,{tejas:.6})}};
pieza('patio_raso',G=>patio(G,1));pieza('patio_medio',G=>patio(G,2));pieza('patio_en_pie',G=>patio(G,3));
// ═══ 5 · lo de la calle y la plaza ═══
pieza('puerta',G=>{for(const s of[-1,1]){sillares(G,nada,s<0?-3:.95,s<0?-.95:3,-.3,x=>3.5-1.9*ss(1.5,3,abs(x)),0,.7,{});let y=.18;for(const k of[1.1,1.25]){bloque(G,nada,s*.82,y+k/2,.02,.17,k/2-.004,.42,{co:CO.calc,bis:.02});y+=k}}bloque(G,nada,0,.05,0,1.15,.13,.48,{co:CO.calc,bis:.04,mella:.3});bloque(G,nada,0,2.73,.02,1.45,.20,.43,{co:CO.calc,bis:.025,mella:.2});bloque(G,nada,.1,3.02,.10,1.35,.085,.55,{co:CO.calc,bis:.03,mella:.4});cascote(G,nada,8,-3,3,.6,1.6,()=>0,{sill:.6})});
pieza('escalera',G=>{for(let i=0;i<9;i++)for(let x=-1.6;x<1.55;){const l=min(az(.8,1.4),1.6-x);if(!(i>5&&pr(.15)))bloque(G,nada,x+l/2,i*.27+.135-.14,-i*.36-.3,l/2-.004,.14,.34,{co:CO.calc,bis:.03,mella:.3,q:'b'});x+=l}for(const s of[-1,1])for(let i=0;i<5;i++)bloque(G,nada,s*1.82,i*.52-.05,-i*.72-.45,.2,.30+.05,.42,{co:CO.cal,mella:.2})});
pieza('pozo',G=>{for(const[r,y]of[[1.9,-.1]])for(let i=0;i<11;i++){const a=i/11*2*PI;bloque(G,pon(nada,cos(a)*1.35,y,sin(a)*1.35,-a),0,.06,0,.5,.12,.44,{co:CO.cal,bis:.03,ta:[0,.0],mella:.2})}torno(G,nada,[[.86,0],[.84,.12],[.76,.18],[.74,.62],[.82,.70],[.84,.84],[.80,.88],[.58,.88],[.55,.80],[.54,-.8]],22,{co:CO.mar});torno(G,nada,[[.54,-.5],[0,-.5]],12,{co:CO.neg,duro:1});for(let i=0;i<7;i++){const a=az(6.3);bloque(G,pon(nada,cos(a)*.57,.86,sin(a)*.57,-a),0,0,0,.05,.05,.018,{co:CO.neg,bis:.006,jit:0})}});
pieza('altar',G=>{bloque(G,nada,0,.0,0,1.25,.15,.85,{co:CO.calc,bis:.03});bloque(G,nada,0,.24,0,1.0,.10,.64,{co:CO.mar,bis:.035});bloque(G,nada,0,.70,0,.88,.37,.53,{co:CO.mar,bis:.018});bloque(G,nada,0,1.12,0,.97,.055,.61,{co:CO.mar,bis:.03});bloque(G,nada,0,1.22,0,1.05,.05,.68,{co:CO.mar,bis:.016,mella:.3});for(const s of[-1,1])for(let k=0;k<1;k++){tambor(G,pon(nada,s*.93,1.36,-.62,0,PI/2),.10,.10,1.24,{n:12,liso:1,t:1,b:1})}});
const estela=(G,h,roto)=>{bloque(G,nada,0,-.02,0,.46,.17,.32,{co:CO.calc});const T=pon(nada,0,.14,0,0,0,0);bloque(G,T,0,h/2,0,.27,h/2,.10,{co:CO.mar,ta:[.035,.012],bis:.014,mella:roto?.4:.1});if(!roto){bloque(G,T,0,h+.045,.0,.275,.045,.12,{co:CO.mar,bis:.012});for(let i=-3;i<=3;i++){const a=i*.40,l=.36-.035*abs(i);bloque(G,pon(T,0,h+.10,0,0,0,-a),0,l/2+.03,0,.036,l/2,.05,{co:CO.mar,bis:.02,jit:.003})}}
 // relieve: signos nuestros, vacíos los últimos
 if(!D.lejos){for(let i=0;i<4;i++)for(let j=0;j<3-(i===3);j++)bloque(G,T,-.13+j*.13,h*.62-i*.13,.098,az(.02,.045),.012,.008,{co:[.42,.38,.31],bis:.004,jit:.004,q:'b'});for(const y of[h*.74,h*.80])bloque(G,T,0,y,.10,.23,.012,.012,{co:CO.mar,bis:.005,q:'b'})}};
pieza('estela',G=>estela(G,1.75,0));pieza('estela_rota',G=>{estela(G,1.0,1);bloque(G,pon(nada,.5,.09,.9,.6,-PI/2+.12,0),0,0,0,.24,.42,.09,{co:CO.mar,mella:.5})});
pieza('losas',G=>{let z=-2;while(z<2){const h=az(.7,1.05);let x=-2+az(-.3,0);while(x<2){const l=az(.8,1.5);if(pr(.86))bloque(G,pon(nada,x+l/2,-.035+az(-.025,.03),z+h/2,az(-.02,.02),az(-.03,.03),az(-.03,.03)),0,0,0,l/2-.012,.07,h/2-.012,{co:CO.cal,bis:.03,q:'s',mella:.22,k:.2});x+=l}z+=h}});
pieza('escombro',G=>{const f=monton(G,nada,0,0,3,2.4,1.0);cascote(G,nada,60,-2.6,2.6,-2,2,f,{tejas:.4,sill:.2,t:.7})});
pieza('escombro_chico',G=>{const f=monton(G,nada,0,0,1.5,1.2,.4);cascote(G,nada,26,-1.5,1.5,-1.2,1.2,f,{tejas:.5,sill:.12})});
pieza('sillares_caidos',G=>{for(let i=0;i<9;i++)bloque(G,pon(nada,az(-1.9,1.9),.14+(i>6?.42:0),az(-1.3,1.3)*(i>6?.4:1),az(6.3),az(-.28,.28),az(-.28,.28)),0,0,0,az(.42,.7),az(.22,.26),az(.28,.36),{co:i%3?CO.cal:CO.mar,mella:.35,bis:.03});tambor(G,pon(nada,1.2,.24,1.5,.8,0,-PI/2+.1),RB,RB*.96,.85,{t:2,b:2});monton(G,nada,0,0,2.1,1.5,.16)});
pieza('pedestal',G=>{bloque(G,nada,0,.02,0,1.0,.17,1.0,{co:CO.calc,bis:.03});bloque(G,nada,0,.30,0,.78,.11,.78,{co:CO.mar,bis:.04});bloque(G,nada,0,.98,0,.66,.57,.66,{co:CO.mar,bis:.02});bloque(G,nada,0,1.63,0,.80,.09,.80,{co:CO.mar,bis:.03,mella:.3});/* lo que queda de la estatua: dos pies y el arranque de una pierna */for(const[x,z,k]of[[-.2,.05,.62],[.2,.22,.0]]){bloque(G,pon(nada,x,1.77,z,.1*Math.sign(x)),0,0,.06,.095,.075,.24,{co:CO.mar,bis:.05,ta:[.02,.08]});if(k)torno(G,pon(nada,x,1.80,z-.08,0,-.06),[[.10,0],[.095,.12],[.135,k*.7],[.13,k],[0,k-.1]],12,{co:CO.mar})}});
pieza('banco',G=>{for(const x of[-.75,.75])bloque(G,nada,x,.17,0,.13,.24,.22,{co:CO.mar,ta:[0,.03]});bloque(G,nada,0,.46,0,1.05,.065,.29,{co:CO.mar,bis:.03,mella:.2})});
const pitos=[[.12,0],[.30,.12],[.46,.42],[.50,.72],[.42,1.02],[.26,1.2],[.30,1.28],[.34,1.33],[.27,1.34],[.22,1.18]];
pieza('tinaja',G=>torno(G,nada,pitos,16,{m:EST,co:CO.teja,enl:.001}));
pieza('tinaja_rota',G=>{torno(G,pon(nada,0,.34,0,.3,0,1.35),pitos.slice(0,6),16,{m:EST,co:CO.teja,enl:.001,arco:4.4});cascote(G,nada,9,-.9,.9,-.7,.8,()=>-.03,{tejas:1})});
// ═══ 6 · el campo ═══
pieza('torre_labranza',G=>{const R=3,nB=17,top=a=>7.2-3.6*ss(-.2,1,cos(a-1))+.5*ru(a*2);let y=-.4,f=0;while(y<7.6){const h=az(.42,.52);for(let i=0;i<nB;i++){const a=(i+(f%2)*.5+.5)/nB*2*PI,r=R-.012*y;if(y+h*.6>top(a))continue;const da=abs(((a-PI/2+PI)%(2*PI))-PI);if(da<.19&&y<2.0&&y>-.1)continue;bloque(G,pon(nada,cos(a)*(r-.32),y+h/2,sin(a)*(r-.32),PI/2-a),0,0,0,PI*r/nB-.012,h/2-.004,.34,{co:CO.cal,bis:.035,mella:.18,q:y+h*1.7<top(a)?'s':'',ta:[0,0]})}y+=h;f++}bloque(G,nada,0,2.22,R-.3,.95,.22,.40,{co:CO.calc,bis:.03});bloque(G,nada,0,.02,R-.3,.75,.12,.45,{co:CO.calc});const F=monton(G,nada,-1.4,-1.2,1.6,1.5,.7);cascote(G,nada,14,-2,.8,-2,.6,F,{sill:.3,tejas:.3});monton(G,nada,1.9,2.9,1.9,1.3,.55);cascote(G,nada,16,.4,4,2.4,4.4,()=>.25,{sill:.55,tejas:.15})});
pieza('era',G=>{const R=5.6;for(let r=0;r<6;r++){const rr=.5+r*.95,n=max(5,round(2*PI*rr/1.0));for(let i=0;i<n;i++){if(pr(.14))continue;const a=(i+az(-.1,.1))/n*2*PI;bloque(G,pon(nada,cos(a)*rr,-.05+az(-.02,.02),sin(a)*rr,PI/2-a),0,0,0,PI*rr/n-.02,.07,.45,{co:CO.cal,bis:.04,q:'s',mella:.3})}}const n=34;for(let i=0;i<n;i++){if(pr(.12))continue;const a=i/n*2*PI;bloque(G,pon(nada,cos(a)*R,.1,sin(a)*R,PI/2-a+az(-.06,.06),az(-.12,.12)),0,0,0,.48,az(.22,.34),.09,{co:CO.gris,bis:.04,mella:.3})}});
pieza('lagar',G=>{bloque(G,nada,0,.05,0,1.5,.2,1.4,{co:CO.cal,bis:.05});for(const[x,z,a,b]of[[0,-1.18,1.5,.2],[-1.32,0,.2,1.4],[1.32,0,.2,1.4],[-.75,1.18,.72,.2],[.82,1.18,.66,.2]])bloque(G,nada,x,.42,z,a,.2,b,{co:CO.cal,bis:.04,mella:.3});bloque(G,nada,.03,.30,1.55,.13,.06,.32,{co:CO.calc,bis:.03});torno(G,pon(nada,.03,-.75,2.2),pitos.map(([a,b])=>[a*1.05,b*.92]),16,{m:EST,co:CO.teja,enl:.001});for(const x of[-1.9]){bloque(G,nada,x,.8,-.6,.22,1.0,.3,{co:CO.cal,mella:.2})}palo(G,nada,[-1.9,1.35,-.6],[2.6,.55,-.2],.14,.11);piedra(G,nada,2.7,.25,-.2,.8,.7,.7,{})});
pieza('colmenas',G=>{for(let y=0,f=0;y<.5;f++){const h=az(.14,.2);for(let x=-1.8;x<1.8;){const l=az(.3,.6);piedra(G,nada,x+l/2,y+h/2-.05,0,l,h*1.1,.7,{q:'s'});x+=l}y+=h}for(let r=0;r<2;r++)for(let i=0;i<6-r;i++){if(r&&i===3)continue;const T=pon(nada,-1.4+i*.55+r*.27,.70+r*.36,.34,az(-.05,.05),PI/2);torno(G,T,[[.0,.0],[.19,.0],[.20,.04],[.17,.06],[.18,.64]],12,{m:EST,co:pr(.3)?CO.teja2:CO.teja,enl:.001});torno(G,pon(nada,-1.4+i*.55+r*.27,.70+r*.36,.345,0,PI/2),[[.045,-.004],[0,-.004]],8,{co:CO.neg,duro:1})}});
pieza('hoyo_vina',G=>{for(let i=0;i<11;i++){const a=PI*.95+i/11*PI*1.15;piedra(G,nada,cos(a)*.95,.12+.14*(i%2),sin(a)*.95,az(.3,.5),az(.22,.34),az(.24,.36))}});
pieza('mojon',G=>piedra(G,pon(nada,0,.3,0,.3,.05,.06),0,0,0,.34,1.0,.28,{bis:.07}));
// ═══ 7 · el tajo ═══ frentes de 6 m de ancho y 6,2 de alto: un siglo cortado. El color lo pone cada copia
const techo=(G,h=6.2,d=1.2)=>{};
const relleno=(G,x0,x1,y0,y1,z=0)=>{masa(G,nada,x0,x1,y0,()=>y1,z-.45,.9,{m:MAM,co:[.33,.285,.235],e:.55,ab:.13,q:'b',enl:.0});if(!D.lejos){const n=round((x1-x0)*(y1-y0)*1.1);for(let i=0;i<n;i++){const x=az(x0+.2,x1-.2),y=az(y0+.1,y1-.1),r=rn();if(r<.45)piedra(G,pon(nada,x,y,z-.02,az(-.4,.4),az(-.3,.3),az(-.2,.2)),0,0,0,az(.3,.7),az(.18,.32),az(.3,.5),{q:'b'});else if(r<.75)teja(G,pon(nada,x,y,z+.02,az(-.5,.5),az(-.2,.4),az(-.15,.15)),az(.35,.5),.35,{canal:1,cubre:pr(.5)?1:0});else torno(G,pon(nada,x,y-.2,z-.12,az(6)),pitos.map(([a,b])=>[a*.55,b*.5]),9,{m:EST,co:CO.teja,enl:.001})}}};
const cuarto=(G,x0,x1,y0,y1,p,{puerta=1,nicho=1,vig=1,enl=.9}={})=>{const w=x1-x0,s=rn();
 masa(G,nada,x0,x1,y0-.15,()=>y1+.1,-p-.1,.2,{m:ADO,co:CO.tinte,e:.7,q:'bt',ab:.03,enl:(x,y)=>enl-.35*ss(y1-1,y1,y)-.25*ss(y0+.5,y0,y)});
 for(const[x,sg]of[[x0,1],[x1,-1]]){const T=pon(nada,x,0,-p,sg>0?-PI/2:PI/2);masa(G,pon(nada,x,0,0,sg*PI/2),sg>0?0:-p,sg>0?p:0,y0-.15,()=>y1+.1,.02,.1,{m:ADO,co:CO.tinte,e:.7,q:'b',ab:.02,enl:(X,y)=>enl-.1-.3*ss(y1-1,y1,y)})}
 // suelo de losas y arranque de vigas del techo
 bloque(G,nada,(x0+x1)/2,y0-.09,-p/2+.05,w/2,.09,p/2+.12,{co:CO.cal,bis:.03,q:'bsid'});if(vig)for(let x=x0+.35;x<x1-.2;x+=az(.6,.8)){const l=pr(.5)?az(.15,.5):az(.8,p*.9);palo(G,nada,[x,y1-.16,-p+.02],[x+az(-.05,.05),y1-.17-(l>1?az(.0,.12):0),-p+l],.095,.085)}
 if(puerta){const x=lp(x0+1,x1-1,rn());bloque(G,nada,x,y0+1.0,-p+.06,.46,1.0,.03,{co:CO.neg,bis:.01,jit:0,q:'bs'});for(const q of[-1,1])bloque(G,nada,x+q*.55,y0+1.05,-p+.09,.10,1.08,.08,{co:CO.cal,q:'b'});bloque(G,nada,x,y0+2.2,-p+.10,.72,.12,.10,{co:CO.cal,q:'b'})}
 if(nicho&&w>2.4){const x=lp(x0+.5,x1-.5,rn());bloque(G,nada,x,y0+1.5,-p+.04,.26,.30,.02,{co:CO.neg,bis:.01,jit:0,q:'b'});bloque(G,nada,x,y0+1.17,-p+.09,.36,.04,.09,{co:CO.cal,q:'b'})}
 for(let i=0;i<2;i++)if(pr(.6))torno(G,pon(nada,az(x0+.6,x1-.6),y0,-p+az(.5,.9),az(6)),pitos.map(([a,b])=>[a*.9,b*.9]),14,{m:EST,co:pr(.5)?CO.teja:CO.teja2,enl:.001});
 const f=monton(G,nada,lp(x0,x1,az(.2,.8)),-p*.55,w*.38,p*.45,.45,{y:y0-.02});if(!D.lejos)cascote(G,nada,7,x0+.4,x1-.4,-p+.5,-.3,(a,b)=>max(y0,f(a,b)),{tejas:.6,t:.4})};
/** machón: el canto del muro partido, sillar sí y sillar no, en rampa */
const machon=(G,x,y0,y1,z,g=.6)=>{let y=y0,f=0;while(y<y1-.1){const h=az(.42,.52);bloque(G,nada,x+az(-.03,.03),y+h/2,z-.3+(f%2?.12:-.05)+az(-.04,.08),g/2,h/2-.004,.42,{co:CO.cal,bis:.03,mella:.3,q:'b'});y+=h;f++}};
pieza('tajo_cuarto',G=>{const p=2.7;cuarto(G,-2.65,2.65,.25,4.7,p);machon(G,-3,-.1,5,0);machon(G,3,-.1,3.6,0);relleno(G,-3,3,4.8,6.3);relleno(G,-3,3,-.3,.12,-.05)});
pieza('tajo_doble',G=>{cuarto(G,-2.7,.1,.25,2.85,2.2,{puerta:0});cuarto(G,.6,2.75,.25,4.6,2.8,{nicho:0});cuarto(G,-2.7,.1,3.2,5.4,1.8,{nicho:0});machon(G,.35,-.1,5.4,.15);machon(G,-3,-.1,5.6,0);machon(G,3,-.1,4.8,0);relleno(G,-3,3,5.5,6.3);relleno(G,.6,3,4.7,5.6)});
pieza('tajo_fachada',G=>{const T=pon(nada,-3,0,-.3);pared(G,T,6,{top:()=>5.3,g:.5,soc:1.5,obra:1,hu:[{a:1.3,b:2.45,y0:0,y1:2.2,p:1},{a:3.7,b:4.45,y0:2.9,y1:3.75}],enl:(x,y)=>.62+.1*ru(x*.7,y*.7),co:CO.ado,e:.6,come:0});for(const o of[[-1.7,.55,1.1,2.1],[1.05,.38,3.3,.8]])bloque(G,nada,-3+(o[0]===-1.7?1.875:4.07),o[0]===-1.7?1.1:3.32,-.52,o[1]+.05,o[0]===-1.7?1.1:.42,.02,{co:CO.neg,bis:.01,jit:0,q:'b'});if(!D.lejos){for(let x=-2.6;x<2.9;x+=.8)palo(G,nada,[x,4.7,-.4],[x+az(-.04,.04),4.68,az(.0,.5)],.09,.08)}relleno(G,-3,3,5.2,6.3,-.05)},{tinteMuro:1});
pieza('tajo_lleno',G=>{poligonal(G,nada,-3,3,-.3,x=>2.2+1.1*ru(x*.6+3),-.3,.7,{t:.75});relleno(G,-3,3,1.6,6.3,-.12)});
pieza('tajo_portico',G=>{const p=2.1;masa(G,nada,-3,3,-.2,()=>5.1,-p,.2,{m:ADO,co:CO.tinte,e:.7,q:'bt',ab:.03,enl:(x,y)=>.85-.25*ss(3.5,5,y)});bloque(G,nada,0,.0,-p/2+.2,3,.14,p/2+.15,{co:CO.calc,bis:.03,q:'bs'});for(const x of[-2.1,0,2.1])col(G,pon(nada,x,.14,-.35),x===2.1?2.6:99,{roto:.5});entabla(G,pon(nada,0,0,-.35),-2.98,.35,4.03,{co_:0,fr:1});relleno(G,-3,3,4.95,6.3,-.05);relleno(G,.3,3,4.2,5.1,-.35);const f=monton(G,nada,1.2,-.9,1.9,1.1,1.1);cascote(G,nada,14,-.4,2.8,-1.7,.1,f,{tejas:.4,sill:.2});machon(G,3,-.1,3,-.1);machon(G,-3,-.1,4,-.1)});
pieza('tajo_quemado',G=>{masa(G,nada,-3.05,3.05,0,x=>1.55+.2*ru(x*.9),-.5,1.05,{m:MAM,co:CO.qem,e:.45,ab:.13,q:'b'});if(!D.lejos)for(let i=0;i<11;i++){const x=az(-2.8,2.8),y=az(.2,1.35);palo(G,nada,[x,y,-.4],[x+az(-.5,.5),y+az(-.12,.12),az(.12,.5)],.09,.07,CO.qem)}});
pieza('tajo_cornisa',G=>{for(let x=-3.05;x<3;){const l=min(az(.8,1.5),3.05-x);if(!pr(.07))bloque(G,nada,x+l/2,.0,-.35+az(-.05,.09),l/2-.006,.12,.62,{co:CO.calc,bis:.035,mella:.35,q:'b'});x+=l}});
pieza('tabique_roto',G=>{sillares(G,pon(nada,0,0,0,-PI/2),0,3.6,-.3,x=>5-4.4*ss(.1,3.4,x)+.4*ru(x*2),0,.55,{mella:.25,hunde:.04});cascote(G,nada,6,-.9,.9,1.5,4,()=>0,{sill:.6})});
// ── el pozo alto: anillo de 1,5 m, doce dovelas por hilada ──
const anillo=(G,ro,h=3)=>{const R=2.15,n=12;for(let f=0;f<h;f++)for(let i=0;i<n;i++){if(ro&&pr(f===h-1?.5:.12))continue;const a=(i+(f%2)*.5)/n*2*PI;bloque(G,pon(nada,cos(a)*(R-.24),f*.5+.25,sin(a)*(R-.24),PI/2-a),0,0,az(-.03,.03),PI*R/n-.012,.246,.26,{co:CO.cal,bis:.035,mella:.2,k:.2,q:ro?'':'st'})}};
pieza('anillo',G=>{anillo(G,0);torno(G,nada,[[1.66,0],[1.66,1.5]],14,{co:[.2,.18,.17]})});pieza('anillo_roto',G=>{anillo(G,1);torno(G,nada,[[1.66,0],[1.66,.9]],14,{co:[.2,.18,.17]})});pieza('anillo_caido',G=>{anillo(G,0,2);torno(G,nada,[[1.66,0],[1.66,1]],14,{co:[.13,.12,.125]})});
// ── la casa del ojo ── muro de sillares de 23 × 11 con la almendra (16,4 × 5,6) y su cornisa rota
pieza('ojo',G=>{const a=8.2,b=2.8,yc=5.9,W=11.6,g=1.6,R=(a*a+b*b)/2/b,k0=R-b,al=(x,y)=>max(H(x,y-yc-k0),H(x,y-yc+k0))-R,top=x=>9.6;
 sillares(G,nada,-W,W,-2,top,0,g,{hil:.55,largo:1.35,vale:(x,y,l,h)=>al(x,y)>.72,bis:.03,co:CO.calc,mella:.14});
 const n=25;for(const s of[1,-1])for(let i=0;i<n;i++){const t0=Math.asin((a-.02)/R),t=lp(-t0,t0,(i+.5)/n),dt=2*t0/n;const c=[0,yc-s*k0],x=sin(t)*(R+.55),y=c[1]+s*cos(t)*(R+.55);bloque(G,pon(nada,x,y,0,0,0,s>0?-t:PI+t),0,0,0,(R+.55)*dt/2*1.02,.60,g/2+.16+(i%2?.03:0),{co:CO.mar,bis:.035,mella:.14})}
 for(const s of[-1,1])bloque(G,nada,s*(a+.85),yc,0,.75,.62,g/2+.18,{co:CO.mar,bis:.05});
 for(const s of[-1,1]){for(let y=-1.6,f=0;y<8.6;y+=.68,f++)bloque(G,nada,s*(W-.55),y+.34,.12,.78+(f%2?.12:0),.336,g/2+.14,{co:CO.mar,bis:.03});bloque(G,nada,s*(W-.55),8.85,.12,1.02,.17,g/2+.34,{co:CO.mar,bis:.03})}
 for(let x=-W-.4;x<W+.3;){const l=min(az(1.6,2.6),W+.4-x);if(x<7)bloque(G,nada,x+l/2,9.45,.05,l/2-.006,.36,g/2+.12,{co:CO.mar,bis:.03,mella:.2});x+=l}
 for(let x=-W-.5;x<4;){const l=az(1.1,1.9);bloque(G,nada,x+l/2,9.98,.12,l/2-.01,.16,g/2+.42,{co:CO.mar,bis:.04,mella:.35});x+=l}
 // arranque del frontón, solo por un lado
 for(let i=0;i<7;i++){const x=-W-.2+i*1.35,h=.25+i*.30;sillares(G,nada,x,x+1.35,10.14,()=>10.14+h,-.1,g*.7,{hil:.5,largo:1.3,co:CO.calc});bloque(G,pon(nada,x+.68,10.24+h+.12,.1,0,0,.22),0,0,0,.70,.12,g/2+.3,{co:CO.mar,bis:.035,mella:.3})}
 for(let i=0;i<3;i++)bloque(G,nada,0,-.3-i*.32+.3,.0,W+.5+i*.45,.17,g/2+.45+i*.45,{co:CO.calc,bis:.04})});
export const PIEZAS=P;
export const hace=(n,lejos=0,s)=>{D.lejos=lejos;semilla(s??[...n].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0xffff);const G=saco();P[n].f(G);D.lejos=0;return G};
// ═══ 8 · añadidos ═══
const banc=(G,h)=>{const w=8.6,d=7.6;for(const[x,z,g,l]of[[0,d/2,0,w],[w/2,0,PI/2,d],[-w/2,0,-PI/2,d],[0,-d/2,PI,w]])poligonal(G,pon(nada,x,-h,z,g),-l/2,l/2,0,()=>h,-.35,.7,{t:D.lejos?1.3:.95});masa(G,pon(nada,0,-.05,0,0,-PI/2),-w/2+.2,w/2-.2,-d/2+.2,()=>d/2-.2,-.05,.1,{m:ADO,co:CO.ado,q:'btid',e:1.2})};P.bancal={f:G=>banc(G,2.6)};P.bancal_alto={f:G=>banc(G,5.6)};
P.templo={f:G=>{for(let s=0;s<3;s++){const W=6.4-s*.42,Z=2.6-s*.42;for(const[x,z,g,l]of[[0,Z,0,W],[0,-Z,PI,W],[W,0,PI/2,Z],[-W,0,-PI/2,Z]])for(let a=-l;a<l-.05;){const k=min(az(1.1,1.7),l-a);if(!pr(.06))bloque(G,pon(nada,x,s*.34+.03,z,g),a+k/2,0,-.45,k/2-.005,.168,.46,{co:CO.calc,bis:.035,mella:.3});a+=k}}
 for(let x=-5.2;x<5.1;x+=1.3)for(let z=-1.5;z<1.4;z+=1)if(pr(.8))bloque(G,nada,x+.65,.78+az(-.02,.03),z+.5,.64,.09,.49,{co:CO.cal,bis:.03,q:'s',mella:.25});
 const Y=.88,xs=[-4.6,-1.55,1.5,4.55];col(G,pon(nada,xs[0],Y,1.05),99,GR);col(G,pon(nada,xs[1],Y,1.05),99,GR);col(G,pon(nada,xs[2],Y,1.05),3.7,{...GR,roto:.8});col(G,pon(nada,xs[3],Y,1.05),1.0,{...GR,roto:.3});col(G,pon(nada,xs[0],Y,-1.2),99,GR);
 const y=Y+GR.H+.40,T=pon(nada,0,0,1.05);bloque(G,T,-3.1,y+.35,0,2.05,.35,.46,{co:CO.mar,bis:.022});bloque(G,T,-3.1,y+.74,.02,2.08,.045,.49,{co:CO.mar,bis:.012,q:'s'});bloque(G,T,-3.3,y+1.12,-.05,1.8,.34,.40,{co:CO.mar,bis:.016,q:'s'});if(!D.lejos)for(let i=0;i<4;i++)for(const o of[-.17,0,.17])bloque(G,T,-4.85+i*1.0+o,y+1.12,.36,.065,.33,.07,{co:CO.mar,bis:.025,jit:.003,q:'b'});bloque(G,T,-3.5,y+1.56,.16,1.75,.13,.66,{co:CO.mar,bis:.03,mella:.4});
 bloque(G,pon(nada,-4.6,y+.35,-.1,PI/2),0,0,0,1.15,.35,.44,{co:CO.mar,bis:.022});for(let i=0;i<3;i++)bloque(G,pon(T,-4.4+i*1.15,y+1.95+i*.30,0,0,0,.26),0,0,0,.6,.26,.36,{co:CO.mar,bis:.03,mella:.4});
 const a=GR.H/6;for(let i=0;i<4;i++){const r=lp(GR.rb,GR.rt,(i+1)/6),r2=lp(GR.rb,GR.rt,(i+2)/6);tambor(G,pon(nada,4.4+i*.22,.36,3.6+i*.98,az(-.1,.1)-.22,PI/2-.30+az(-.08,.08)),r,r2,a-.03,{t:2,b:2})}capitel(G,pon(nada,5.7,.42,8.1,.8,1.9,.3),GR.rt,1.45);
 monton(G,nada,1.6,3.6,2.4,1.1,.35);cascote(G,nada,14,-4,6,3,5.2,()=>.05,{sill:.6,tejas:.1})}};
// cepa vieja en vaso: tronco corto y gordo, brazos abiertos, racimos olvidados y, a veces, su estaca (o tumbada)
const vid=(G,{est=0,uva=1,seca=0,caida=0}={})=>{const g=az(6);let p=[0,-.1,0];for(let i=0;i<3;i++){const q=[p[0]+az(-.07,.07),p[1]+az(.15,.20),p[2]+az(-.07,.07)];palo(G,nada,p,q,.085-i*.012,.075-i*.012,[.21,.155,.11],6);p=q}const n=5;for(let i=0;i<n;i++){const a=g+i*6.283/n+az(-.2,.2),l=az(.20,.32),q=[p[0]+cos(a)*l,p[1]+az(.08,.18),p[2]+sin(a)*l],q2=[q[0]+cos(a+.3)*l*.7,q[1]+az(.14,.28),q[2]+sin(a+.3)*l*.7];palo(G,nada,p,q,.042,.03,[.21,.155,.11],5);palo(G,nada,q,q2,.026,.012,[.23,.165,.11],4);if(seca)palo(G,nada,q2,[q2[0]+az(-.1,.1),q2[1]+az(.1,.25),q2[2]+az(-.1,.1)],.012,.004,[.25,.19,.13],3);if(uva&&!D.lejos&&i%2===0){const X=q[0]+az(-.05,.05),Z=q[2]+az(-.05,.05),b=az(6);for(let k=0;k<9;k++){const f=k<1?0:k<4?1:2,w=[0,.028,.045][f],t=b+k*2.2,r=.027;torno(G,pon(nada,X+cos(t)*w,q[1]-.20+f*.045,Z+sin(t)*w),[[0,-r],[r*.95,-r*.3],[r*.95,r*.35],[0,r]],5,{m:EST,co:[.095,.065,.17],enl:.001})}}}
 if(est)palo(G,nada,[.13,-.2,.05],[.13+az(-.12,.12),1.45,.05+az(-.12,.12)],.030,.022,[.30,.25,.19],5);
 if(caida){const a=az(6.283),tu=pr(.72);if(tu){palo(G,nada,[.12,-.16,.05],[.12+cos(a)*.07,az(.16,.34),.05+sin(a)*.07],.034,.028,[.28,.23,.17],4);palo(G,nada,[.14+cos(a)*.12,.06,.05+sin(a)*.12],[.14+cos(a)*1.46,az(.05,.20),.05+sin(a)*1.46],.034,.024,[.32,.27,.20],4)}else{palo(G,nada,[.13,-.18,.05],[.13+cos(a)*az(.75,1.18),az(.48,.88),.05+sin(a)*az(.75,1.18)],.033,.024,[.31,.26,.19],4)}}};
P.vid_a={f:G=>vid(G,{est:1})};P.vid_b={f:G=>vid(G)};P.vid_seca={f:G=>vid(G,{est:1,uva:0,seca:1})};P.vid_caida={f:G=>vid(G,{caida:1})};P.vid_seca_caida={f:G=>vid(G,{uva:0,seca:1,caida:1})};
// ═══ 9 · la fuente, el tubo del pozo y el relleno del monte ═══
P.fuente={f:G=>{const w=5.0,d=2.9;for(let s=0;s<2;s++)for(let x=-w/2-.3+s*.15;x<w/2+.25-s*.15;){const l=min(az(.9,1.4),w/2+.3-s*.15-x);bloque(G,nada,x+l/2,s*.24-.03,d/2+.45-s*.32,l/2-.004,.12,.36,{co:CO.calc,bis:.03,mella:.25});x+=l}
 sillares(G,pon(nada,0,0,-d/2),-w/2,w/2,-.65,()=>3.35,0,.5,{hil:.46,co:CO.cal});for(const s of[-1,1])sillares(G,pon(nada,s*(w/2-.22),0,0,PI/2),-d/2,d/2-.1,-.65,s<0?()=>3.35:x=>3.35-2.2*ss(-.3,1.2,-x),0,.44,{hil:.46,co:CO.cal});
 // enlucido del fondo: apoya desde la pila (0,88 m) y se pela de modo irregular por abajo y por arriba
 rompe(G,pon(nada,0,0,-d/2+.27),-w/2+.44,w/2-.44,.88,x=>3.2-.5*ss(.6,1.7,x),0,.05,{m:MAM,co:CO.tinte,enl:(x,y)=>(.90-.30*ss(2.4,3.2,y))*ss(.92,1.38+.22*ru(x*2.1,3),y),q:'b',ab:.012});
 // pila, con el filo claro y gastado por los cántaros
 bloque(G,nada,0,.46,.35,w/2-.46,.42,.14,{co:CO.mar,bis:.03,mella:.2});bloque(G,nada,0,.905,.35,w/2-.44,.055,.20,{co:[.68,.63,.54],bis:.028});bloque(G,nada,0,.30,-.45,w/2-.5,.05,.7,{co:CO.neg,q:'bsid'});
 for(const x of[-1.25,0,1.25]){bloque(G,nada,x,1.62,-d/2+.33,.21,.21,.07,{co:CO.mar,bis:.05});bloque(G,nada,x,1.60,-d/2+.41,.055,.055,.02,{co:CO.neg,bis:.02,jit:0,q:'b'});bloque(G,nada,x,1.50,-d/2+.46,.075,.02,.11,{co:CO.mar,bis:.012,q:'b'})}
 for(const x of[-.85,.85]){bloque(G,nada,x,.27,d/2-.05,.30,.08,.30,{co:CO.calc});col(G,pon(nada,x,.34,d/2-.05),99,{rb:.225,rt:.185,H:2.75,n:4,k:.85,estr:16})}
 for(const s of[-1,1])for(let y=.2,f=0;y<3.05;f++){const k=min(3.08-y,.58);bloque(G,nada,s*(w/2-.20),y+k/2,d/2-.05,.25+(f%2)*.02,k/2-.004,.25,{co:CO.cal,bis:.025,mella:.2});y+=k}
 const E=pon(nada,0,3.09,d/2-.05,0,0,0,.72);entabla(G,E,-w/2/.72-.05,0,0,{});entabla(G,E,0,w/2/.72+.05,0,{});fronton(G,pon(nada,0,0,d/2+.0),w+.35,3.09+.82,{pen:.25,g:.5,roto:1});cascote(G,nada,9,.6,2.9,d/2+.5,d/2+1.7,()=>0,{sill:.6,tejas:.2});torno(G,pon(nada,-1.9,.20,d/2+.15),pitos.map(([a,b])=>[a*.55,b*.55]),12,{m:EST,co:CO.teja,enl:.001})}};
// el pozo alto, tumbado: sillares con juntas finas, grosor de muro (0,46 m) a la vista, labio roto y un lado hundido en tierra (sin escamas ni aspecto de tubería)
const tubo=(G,L,hol)=>{const R=2.14,Ri=1.68,n=14,H0=.54,N=round(L/H0),Y=R-.58;
 // núcleo interior oscuro retranqueado respecto a las bocas: cero rendijas de luz, pero deja visto el grosor real de los sillares en el labio
 const segs=hol?[[-L/2+.22,hol[0],2*PI,0],[hol[0],hol[1],PI*1.32,PI*.34],[hol[1],L/2-.22,2*PI,0]]:[[-L/2+.22,L/2-.22,2*PI,0]];
 for(const[a,b,arc,g0]of segs){if(b-a<.08)continue;const T_=pon(nada,0,Y,a,0,PI/2,g0);torno(G,T_,[[Ri+.02,0],[R-.24,0],[R-.24,b-a],[Ri+.02,b-a]],20,{co:CO.cal,arco:arc,duro:0});torno(G,T_,[[Ri+.01,b-a],[Ri+.01,0]],18,{co:[.095,.090,.095],arco:arc,duro:0})}
 // hiladas de sillares curvos con juntas finas, grosor entero (0,46 m) y labio frontal roto de forma irregular
 for(let f=0;f<N;f++){const z=-L/2+(f+.5)*H0,bo=min(f,N-1-f),frente=f===N-1||f===0;
  for(let i=0;i<n;i++){const a=(i+(f%2)*.5)/n*2*PI,al=sin(a),ar=cos(a);
   // brecha irregular en el labio de la boca: faltan 3 dovelas arriba-derecha en la primera hilada y 1 en la segunda
   if(frente&&al>.18&&ar>-.15&&a<1.55)continue;
   if(bo===1&&al>.52&&ar>.05&&a<1.20)continue;
   if(hol&&al>.50&&z>hol[0]-.15&&z<hol[1]+.15)continue;
   const gr=(R-Ri)/2,rc=Ri+gr;
   bloque(G,pon(nada,cos(a)*rc,Y+sin(a)*rc,z,0,0,a-PI/2),0,0,0,PI*R/n-.012,gr,H0/2-.014,{co:CO.cal,bis:.022,jit:.008,mella:frente?.28:.12,pan:.010,k:.22,q:''})}}
 // un lado claramente hundido en tierra y derrubio, más sillares sueltos junto al labio roto
 monton(G,nada,1.76,0,1.65,L*.52,.96,{co:CO.ado});monton(G,nada,-1.95,.2,1.25,L*.44,.44,{co:CO.ado});
 cascote(G,nada,14,1.1,2.9,-L/2-.6,L/2+.6,()=>.22,{sill:.72,tejas:.08});
 cascote(G,nada,6,-1.4,1.4,L/2+.1,L/2+1.4,()=>.04,{sill:.8,tejas:0});
 if(hol){const c=(hol[0]+hol[1])/2;monton(G,nada,0,c,1.45,1.65,1.15);cascote(G,nada,14,-1.2,1.2,hol[0],hol[1],()=>.75,{sill:.65,tejas:0})}};
P.tubo_a={f:G=>tubo(G,9)};P.tubo_b={f:G=>tubo(G,8,[-.6,1.7])};P.tubo_c={f:G=>tubo(G,3.5)};
P.roca={f:G=>{for(let i=0;i<7;i++){const k=az(.5,1.25);piedra(G,pon(nada,az(-1.6,1.6),k*.12,az(-.9,.9),az(6.3),az(-.4,.4),az(-.4,.4)),0,0,0,k*az(1,1.5),k*az(.6,.9),k,{co:CO.cal})}}};
