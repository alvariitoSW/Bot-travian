// Cómo suena por dentro: el aire que entra por la raja, el mar detrás de la piedra, gotas, las sogas, y la voz del gigante cuando la losa se mueve. Todo bajo: acompaña, no manda.
const {hypot,max,min,abs,exp,random}=Math,cl=x=>max(0,min(1,x));
export async function suena(ctx,lee){const sal=ctx.createGain();sal.gain.value=.9;sal.connect(ctx.destination);const g=(v,a)=>{const n=ctx.createGain();n.gain.value=v;n.connect(a);return n},fi=(t,f,q,a)=>{const n=ctx.createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=q;n.connect(a);return n},sr=ctx.sampleRate;
 // la sala: un eco largo y oscuro
 const im=ctx.createBuffer(2,sr*2.8|0,sr);for(let c=0;c<2;c++){const d=im.getChannelData(c);let u=0;for(let i=0;i<d.length;i++){const t=i/sr;u+=((random()*2-1)-u)*(.55*exp(-t*1.2)+.06);d[i]=u*exp(-t*2.1)*(i<sr*.012?i/(sr*.012):1)}}const eco=ctx.createConvolver();eco.buffer=im;eco.connect(g(.55,sal));
 const rui=ctx.createBuffer(1,sr*6,sr);{const d=rui.getChannelData(0);let a=0;for(let i=0;i<d.length;i++){a=a*.985+(random()*2-1)*.12;d[i]=a}const n=sr*.4|0;for(let i=0;i<n;i++){const k=i/n;d[i]=d[i]*k+d[d.length-n+i]*(1-k)}}
 const bucle=(b,a,v=1,fin=b.duration)=>{const s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=fin;s.playbackRate.value=v;s.connect(a);s.start(0,random()*fin*.8);return s};
 const aire=g(0,sal),aF=fi('bandpass',330,1.1,aire);aire.connect(eco);bucle(rui,aF,1,5.6);
 const son={};for(const n of['mar-cueva','gotas-cueva','cuerda-tensa','cruje-grave'])try{son[n]=await ctx.decodeAudioData(await lee('s_'+n+'.ogg'))}catch(e){console.warn(n,e)}
 const mar=g(0,sal),mF=fi('lowpass',500,.4,mar),got=g(0,eco);if(son['mar-cueva'])bucle(son['mar-cueva'],mF);if(son['gotas-cueva'])bucle(son['gotas-cueva'],got);
 // la voz: aire que pasa por una boca de piedra. Dos notas graves, una quinta y el soplo, por tres formantes
 const voz=g(0,sal),vE=g(.8,voz);voz.connect(eco);const f1=fi('bandpass',290,5,vE),f2=fi('bandpass',620,7,g(.5,vE)),f3=fi('lowpass',190,.7,g(.6,vE)),os=[[55,.30],[55.4,.26],[82.6,.16],[110.3,.10]].map(([f,v])=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;const a=g(v,f1);a.connect(f2);a.connect(f3);o.connect(a);o.start();return o}),so=g(1.1,f1);so.connect(f2);bucle(rui,so,1.6,5.6);
 const va=(p,v,t)=>p.setTargetAtTime(v,ctx.currentTime,t),una=(n,v,t=1,a=sal)=>{const b=son[n];if(!b)return;const s=ctx.createBufferSource();s.buffer=b;s.playbackRate.value=t;const q=g(v,a);q.connect(eco);s.connect(q);s.start()};let can=0,dA=0,sg=0;
 const f=k=>{if(k==='tensa')una('cuerda-tensa',.5,.85+.1*random());else if(k==='suelta'){una('cuerda-tensa',.6,.7);una('cruje-grave',.6,.7)}else if(k==='secreto'){for(const[i,h]of[196,293.7,392].entries()){const o=ctx.createOscillator(),q=g(0,eco);o.type='sine';o.frequency.value=h;o.connect(q);const t=ctx.currentTime+.05+i*.16;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(.10,t+.05);q.gain.exponentialRampToValueAtTime(.0008,t+2.4);o.start(t);o.stop(t+2.5)}}};
 /** p = dónde oye; ra = la racha que entra, 0 a 1; E = la losa */
 f.paso=(dt,p,ra,E)=>{const s=hypot(p[0]-14.5,p[1]-19.5,p[2]+25.5),h=hypot(p[0]-12.5,p[1]-12.3,p[2]+25.5),b=hypot(p[0]+16,p[1]-4,p[2]+13),c=hypot(p[0]+2.9,p[1]-11.8,p[2]+24.5);
  va(mar.gain,.05+.50*cl(1.15-min(s*.13,h*.26)),.5);va(mF.frequency,340+3200*cl(1-s/6),.5);va(got.gain,.10*cl(1.3-hypot(p[0]-3,p[1]-11,p[2]+27)*.07),1);va(aire.gain,.10+.34*ra*cl(1.2-b*.03),.35);va(aF.frequency,260+260*ra,.4);
  const v=E.atada?0:cl(abs(E.d-dA)/max(dt,.001)/1.64);dA=E.d;can+=((E.atada?0:.35+.65*v)*(.55+.45*ra)-can)*(1-exp(-dt*1.6));va(voz.gain,can*.34*cl(1.35-c*.035),.12);const n=1+.03*v;os.forEach((o,i)=>va(o.frequency,[55,55.4,82.6,110.3][i]*n,.3));va(f1.frequency,240+150*v,.25);
  if(!E.atada){const q=Math.sign(E.d);if(q!==sg&&sg){}if(abs(E.d)>1.1&&sg!==q){sg=q;una('cruje-grave',.16*cl(1.4-hypot(p[0]-2.5,p[1]-17,p[2]+21.7)*.06),.8+.12*random())}}};
 return f}
