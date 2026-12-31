// El cuento de Nadie y el Cíclope, pintado en una vasija. t en segundos.
const FD=13.2;function prepara(){prep()}
const llama_=(x,h,w,col,t,s)=>{const m=Math.sin(t*9+s)*.10+Math.sin(t*14+s*2)*.06,d=Math.sin(t*6+s)*w*.35;h*=1+m;forma([[x-w,4],[x-w*1.1,h*.35],[x-w*.2+d*.4,h*.62],[x-w*.35+d*.7,h*.8],[x+w*.1+d,h],[x+w*.35+d*.6,h*.7],[x+w*.9,h*.42],[x+w,4]],col,{w:1})};
function hoguera(x,t,k=1){c.save();c.translate(x,0);c.scale(k,k);for(const[a,b]of[[[-26,0],[22,13]],[[26,0],[-20,13]],[[-30,3],[30,3]]]){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineCap='round';c.strokeStyle=BA;c.lineWidth=7;c.stroke();c.strokeStyle='#8e4a28';c.lineWidth=4.6;c.stroke()}llama_(0,80,19,RO,t,0);llama_(-7,56,12,BA,t,2);llama_(8,48,10,OR,t,4);llama_(0,32,7,BL,t,5);c.restore()}
function cueva(x0,x1){const r=rng(31),P=[],Q=[];const n=26;for(let i=0;i<=n;i++){const u=i/n,x=lerp(x0,x1,u);const y=232-34*Math.pow(Math.abs(u*2-1),4)*4-r()*9;P.push([x,Math.max(0,y)])}forma([[x0-6,0],...P,[x1+6,0],[x1+60,0],[x1+60,238],[x0-60,238],[x0-60,0]],'#5a2f1c',{st:BA,w:2.4});for(let i=0;i<90;i++){const u=r(),x=lerp(x0-52,x1+52,u);const lim=x<x0||x>x1?0:P[Math.round(cl((x-x0)/(x1-x0))*n)][1]+5;const y=lerp(lim,234,r());c.beginPath();c.arc(x,y,1.5+r()*1.3,0,7);c.fillStyle=BA;c.globalAlpha=.55;c.fill();c.globalAlpha=1}}
function oveja(x,t,d=1){c.save();c.translate(x,0);c.scale(d,1);for(const k of[-15,-9,11,17])forma([[k-1.8,0],[k+1.8,0],[k+2.4,18],[k-2.4,18]],BL,{recto:1,w:1});forma([[-24,16],[-26,30],[-14,39],[8,38],[22,34],[22,20],[10,14],[-10,13]],BL,{w:1.5});for(let i=0;i<13;i++){c.beginPath();c.arc(-19+(i%7)*6,20+(i/7|0)*9+(i%2)*3,3,0,4.5);c.strokeStyle=LN;c.lineWidth=.8;c.stroke()}const y=Math.sin(t*1.3+x)*2;forma([[20,26+y],[22,38+y],[30,40+y],[40,32+y],[39,28+y],[30,27+y]],BL,{w:1.4});raya([[24,38+y],[17,40+y],[16,33+y],[21,32+y]],2,OR);c.beginPath();c.arc(31,35+y,1.1,0,7);c.fillStyle=LN;c.fill();c.restore()}
const X2=640,CL={piel:'#c4632f',cara:{barba:2,riz:1,melena:1,pelo:NG,contorno:BA}};
function escena(t){
 cueva(-215,215);oveja(-168,t,1);hoguera(4,t,.72);
 // el gigante pregunta: se inclina sobre el pequeño
 const inc=ss(.6,2.2,t)*17+Math.sin(t*1.2)*1.2,sen=ss(.9,1.9,t)*(1-ss(4.4,5.4,t));
 figura({...CL,x:112,dir:-1,e:1.23,cad:90,pie:[22,7,0,-20,7,0],inc,cab:-inc*.4,ropa:'corta',tela:'#3b2a20',borde:OR,q:t*2,cara:{...CL.cara,ciclope:1-.9*(ss(2.95,3.05,t)-ss(3.08,3.2,t)),ceja:ss(1,2,t)*2.4,boca:Math.sin(t*13)*.9*(t>.7&&t<2.6)},bF:[lerp(16,62,sen),lerp(30,24,sen),'abierta'],bB:[-26,42,'puno'],enB:G=>forma([[-3,-64],[3.4,-64],[7,30],[4,44],[-5,44],[-6,30]].map(p=>ad(G,p)),'#8e4a28',{st:BA,w:1.6})});
 // Odiseo, pequeño, con el odre de vino; se lleva la mano al pecho y contesta
 const re=ss(5.6,6.8,t),ha=(t>3.9&&t<8.9)?1:0;
 figura({x:-84,dir:1,e:.64,cad:94,pie:[13,7,0,-12,7,0],inc:-lerp(9,3,re),cab:lerp(20,10,re),ropa:'corta',tela:BL,capa:RO,vuelo:3+Math.sin(t*2)*2,q:t*1.6,cara:{barba:1,riz:1,gorro:OR,ceja:-1+re,boca:Math.sin(t*12)*.7*ha*(1-ss(6.4,6.6,t)+ss(7.6,7.7,t))},bF:[lerp(66,38,re),lerp(18,104,re),'abierta'],bB:[-14,30,'puno'],enB:G=>{forma([[-9,-26],[-13,-14],[-5,-3],[4,-3],[11,-15],[7,-27]].map(p=>ad(G,p)),'#8e4a28',{st:BA,w:1.4});raya([ad(G,[-3,-4]),ad(G,[0,2])],3,BA)}});
 // --- la estaca ---
 c.save();c.translate(X2,0);cueva(-250,215);hoguera(-168,t,.8);
 const emb=ss(10.55,10.95,t),v=t<10.55?Math.max(0,(t-9.0)):1.55,av=v*64+emb*46,gr=ss(10.98,11.3,t);
 // dormido contra la roca
 const re2=Math.sin(t*1.7)*.02;forma([[70,0],[84,40],[120,62],[170,96],[206,150],[230,150],[230,0]],'#5a2f1c',{st:BA,w:2});
 figura({...CL,x:84,y:14,dir:-1,e:1.2,cad:26,hx:0,pie:[62,-6,.1,54,-6,.15],lar:-14,inc:-26+gr*20,cab:-10-gr*28,ropa:'nada',q:1,giro:re2,cara:{...CL.cara,ciclope:gr>0?.05:.10,boca:gr*-4,ceja:gr*3},bF:[lerp(24,158,gr),lerp(40,30,gr),'abierta'],bB:[lerp(-20,-120,gr),lerp(30,-50,gr),'abierta']});
 // el ojo del dormido, en el mundo
 const E=[56,139],P0=[-232+av,92+emb*0],d=[E[0]-P0[0],E[1]-P0[1]];
 const L=Math.hypot(...d),u=[d[0]/L,d[1]/L],lar=lerp(150,L+4,emb),fin=[P0[0]+u[0]*lar*1,P0[1]+u[1]*lar];
 const n=[-u[1],u[0]],pt=(s,h)=>[P0[0]+u[0]*s+n[0]*h,P0[1]+u[1]*s+n[1]*h];
 const hom=(s,k,o)=>{const p=paso(av*1.4+k*21,40,9),G=pt(s,0);figura({x:G[0]-20,dir:1,e:.64,...(t<10.55?p:{pie:[30,7,0,-26,8,-.2],cad:84}),inc:15+emb*8,cab:-16,ropa:'corta',tela:k?BA:BL,capa:k?0:RO,vuelo:16,q:t*7+k,cara:k?{barba:k%2,ceja:2,boca:-1}:{barba:1,riz:1,gorro:OR,ceja:2.4},bF:[lerp(108,116,emb),36,'puno'],bB:[lerp(92,100,emb),46,'puno'],...o})};
 hom(4,1);hom(52,2);
 forma([pt(-14,-4),pt(lar-26,-4.6),pt(lar,0),pt(lar-26,4.6),pt(-14,4)],'#8e4a28',{recto:1,st:BA,w:1.6});forma([pt(lar-24,-4),pt(lar,0),pt(lar-24,4)],gr>0?RO:OR,{recto:1,w:1});
 hom(100,0);
 if(gr>0){grietas(E[0],E[1],gr*1.3,ss(11.05,12,t)*1.3);for(let i=0;i<16;i++){const a=i/16*6.283+.2,r0=16,r1=16+gr*(26+((i*7)%5)*6);raya([ad(E,[Math.cos(a)*r0,Math.sin(a)*r0]),ad(E,[Math.cos(a)*r1,Math.sin(a)*r1])],2.4,i%2?RO:OR)}}
 c.restore()}
// cámara: t, x, y, píxeles por unidad (a 680 de alto)
const CM=[[0,40,112,2.3],[2.6,18,122,2.75],[4.6,-50,96,3.9],[6.6,-66,84,5.6],[8.55,-68,86,6.3],[8.56,X2-110,104,2.7],[10.4,X2-34,110,3.0],[11.0,X2+10,122,3.7],[13.2,X2+26,126,4.2]];
function plano(t){let i=1;while(i<CM.length-1&&t>CM[i][0])i++;const A=CM[i-1],B=CM[i],k=ss(0,1,(t-A[0])/(B[0]-A[0]));return[1,2,3].map(j=>j==3?Math.exp(lerp(Math.log(A[j]),Math.log(B[j]),k)):lerp(A[j],B[j],k))}
function cuadroC(g,W,H,t){let[X,Y,s]=plano(t);s*=H/680;const gol=t-10.95;let sx=0,sy=0;if(gol>0&&gol<.6){const a=(1-gol/.6)*16;sx=Math.sin(gol*95)*a;sy=Math.cos(gol*80)*a*.7}
 c=g;g.setTransform(1,0,0,1,0,0);g.fillStyle=NG;g.fillRect(0,0,W,H);g.setTransform(s,0,0,-s,W/2-X*s+sx,H/2+Y*s+sy);const a=X-W/2/s-20,b=X+W/2/s+20;escena(t);
 g.fillStyle=NG;g.fillRect(a,238,b-a,140);g.fillRect(a,-150,b-a,149);cenefas(a,b);
 g.save();g.scale(1,-1);const T=300;for(let x=Math.floor(a/T)*T;x<b;x+=T){g.drawImage(tex,x,-335,T,T);g.drawImage(tex,x,-35,T,T)}g.restore();
 g.setTransform(1,0,0,1,0,0);
 // la lumbre alumbra el barniz
 const f=.80+.10*Math.sin(t*7.3)+.07*Math.sin(t*12.1+1)+.05*Math.sin(t*19);let l=g.createRadialGradient(W*.46,H*1.05,H*.1,W*.5,H*.62,W*.66);l.addColorStop(0,`rgba(255,196,120,${.20*f})`);l.addColorStop(.45,'rgba(60,20,8,.10)');l.addColorStop(1,`rgba(4,2,2,${.90-.12*f})`);g.fillStyle=l;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='screen';l=g.createLinearGradient(W*.20,0,W*.42,0);l.addColorStop(0,'rgba(255,200,150,0)');l.addColorStop(.5,`rgba(255,205,160,${.10*f})`);l.addColorStop(1,'rgba(255,200,150,0)');g.fillStyle=l;g.fillRect(0,0,W,H);g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(capa,'repeat');g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
 if(gol>0&&gol<.2){g.fillStyle=`rgba(240,226,198,${.85*(1-gol/.2)})`;g.fillRect(0,0,W,H)}
 const ne=Math.max(1-ss(0,.5,t),ss(12.5,13.1,t));if(ne>0){g.fillStyle=`rgba(0,0,0,${ne})`;g.fillRect(0,0,W,H)}}
