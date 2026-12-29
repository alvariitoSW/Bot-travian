// juega cada final de verdad en el navegador, acelerando solo los paseos
const{chromium}=require('playwright');
const PL={
 duda:{v:'lin',k:{afrenta:1},do:[['veterano','que','izq']],x:'Gritar',ac:'solo',pr:'humill'},
 nada:{v:'lin',k:{},do:[],x:null,ac:'nada'},
 dorado:{v:'lin',k:{afrenta:1,cita:1,caballos:1},hef:'pausanias',do:[['pausanias','atalo','jura','rompe']],ac:'lin',pr:'Que hable'},
 verdad:{v:'persia',k:{caballos:1,vino:1},hefp:[-29,24.5],do:[['veterano','que','izq','tira']],x:'Gritar',ac:'persia',pr:'Que hable'},
 regente:{v:'solo',k:{medico:1,caballos:1},do:[['critobulo','ven2'],['perdicas','pasa']],x:'Gritar',ac:'solo',pr:'No tengo'},
 escudo:{v:'lin',k:{medico:1,caballos:1},do:[['critobulo','ven2'],['perdicas','pasa']],x:'medio',ac:'atalo',pr:'.'},
 heredero:{v:'solo',k:{padre:1,afrenta:1,caballos:1},espera:80,do:[['filipo','quero','pau']],ac:'solo',pr:'humill'},
 muerte:{v:'lin',k:{},do:[],x:'medio'},
 parra:{v:'solo',k:{},do:[['veterano','que','izq']],x:'Cortarle',ac:'solo',pr:'Que hable'},
};
(async()=>{const b=await chromium.launch();const S=process.argv.slice(2);await Promise.all((S.length?S:Object.keys(PL)).map(async(n,ix)=>{const q=PL[n],mov=ix%2,p=await b.newPage({viewport:mov?{width:412,height:860}:{width:1366,height:768}});p.setDefaultTimeout(60000);p.on('pageerror',e=>console.log(n,'ERR',e.stack.slice(0,500)));let L=[];const foto=async s=>{await p.evaluate(()=>{for(let i=0;i<2;i++)MUNDO.pinta(.05)});return p.screenshot({path:`/tmp/f-${n}-${s}.png`})};
 try{await p.addInitScript(()=>{window.SINDIBUJO=1});await p.goto('file:///tmp/egas.html');await p.evaluate(v=>JUEGO.nueva(v),q.v);await p.waitForSelector('#hoja:not([hidden]) #db button');await p.evaluate(q=>{Object.assign(JUEGO.P.K,q.k)},q);await p.click('#db button');await p.waitForTimeout(200);
 if(q.hef)await p.evaluate(k=>{JUEGO.manda('hef');JUEGO.tocaGente(JUEGO.A[k])},q.hef);if(q.hefp)await p.evaluate(k=>{JUEGO.manda('hef');JUEGO.tocaSuelo(...k)},q.hefp);
 await p.click('#bv');if(q.hef||q.hefp)0;
 const corre=async T=>{await p.evaluate(T=>{while(JUEGO.fase=='dia'&&JUEGO.D.T<T)JUEGO.paso_(.1)},T)};
 if(q.espera)await corre(q.espera);
 for(const[k,...ops]of q.do){await p.evaluate(k=>JUEGO.tocaGente(JUEGO.A[k]),k);await p.waitForSelector('#hoja:not([hidden])');for(const o of ops){const t=await p.evaluate(([k,o])=>{const z=GENTE[k].op.find(x=>x.id==o);return typeof z.t=='function'?z.t(JUEGO.P,JUEGO.D):z.t},[k,o]);await p.locator('#db button',{hasText:t}).first().click();await p.waitForTimeout(60);L.push(await p.textContent('#dt'))}await foto('charla-'+k);await p.locator('#db button').last().click();await p.waitForTimeout(80)}
 await corre(90);const yo=await p.evaluate(()=>{const a=JUEGO.A.ale;a.x=7;a.y=7;a.cam=[];return JUEGO.D.T.toFixed(0)});await corre(120);
 if(q.x){await p.waitForSelector('#hoja.grave:not([hidden])');await p.waitForTimeout(300);await foto('grave');await p.locator('#db button',{hasText:new RegExp(q.x)}).click();await p.waitForTimeout(2500);await foto('golpe')}
 else if(n=='nada'){await p.waitForSelector('#hoja.grave:not([hidden])');await p.locator('#db button').first().click()}
 if(q.ac){await p.waitForSelector('#hoja:not(.grave):not([hidden])',{timeout:70000});await p.waitForTimeout(300);await foto('asamblea');const t=await p.evaluate(a=>R.ACUSA.find(x=>x.id==a).t,q.ac);await p.locator('#db button',{hasText:t}).click();if(q.pr){await p.waitForTimeout(100);console.log(n,'pruebas:',(await p.locator('#db button').allTextContents()).join(' / '));await p.locator('#db button',{hasText:new RegExp(q.pr)}).first().click();if(/Que hable|^\.$/.test(q.pr)){await p.waitForTimeout(200);await p.locator('#db button',{hasText:'Seguir'}).click()}}}
 await p.waitForSelector('#fin:not([hidden])');await p.waitForTimeout(900);await foto('fin');console.log(n,'->',await p.textContent('#fn'),'| W',await p.evaluate(()=>JSON.stringify([JUEGO.D.W,JUEGO.D.H,JUEGO.D.rey,JUEGO.D.pau])));}catch(e){console.log(n,'FALLO',e.message.slice(0,250),await p.evaluate(()=>[JUEGO.fase,JUEGO.D?.T,document.getElementById('dt').textContent]).catch(()=>0));await foto('fallo')}}));await b.close()})()
