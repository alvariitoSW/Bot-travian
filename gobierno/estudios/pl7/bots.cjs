const path=require('path').resolve(__dirname,'../../../js')+'/';
global.window=global; require(path+'politeia-datos.js'); const R=require(path+'politeia.js'); const PO=R.nueva?R:global.POLITEIA;
const GUSTOS={
 demagogo:['discurso','hablar','ofrenda','convencer','rumor','dar_cuentas','negar','ostracismo','enviado'],
 aristocrata:['banquete','favor','boda','pagar','comprar','pagar_jueces','contraatacar','huesped','orador','negar','dar_cuentas'],
 mercader:['enviado','huesped','pagar','banquete','comprar','pagar_jueces','convencer','dar_cuentas','negar'],
 pasivo:[]};
function juega(estilo,sem){const P=PO.nueva({polis:'atenas',semilla:sem});const usos={};let g=0;
 while(!P.fin&&g++<200){const A=PO.acciones(P);let a=null;
  if(P.duelo){a=A[0];} else for(const id of GUSTOS[estilo]){a=A.find(x=>x.id===id);if(a)break;}
  if(!a||estilo==='pasivo'&&!P.duelo){PO.pasar(P);usos.pasar=(usos.pasar||0)+1;continue;}
  const o=a.objetivos?a.objetivos[(sem+g)%a.objetivos.length]:undefined;PO.jugar(P,a.id,o);usos[a.id]=(usos[a.id]||0)+1;}
 return {fin:P.fin&&P.fin.resultado,plata:P.casas.tuya.plata,fama:P.casas.tuya.fama,disc:P.discordia,usos,firma:PO.firma(P)};}
for(const e of Object.keys(GUSTOS)){const res=[];for(let s=1;s<=50;s++)res.push(juega(e,s));
 const fin={};res.forEach(r=>fin[r.fin]=(fin[r.fin]||0)+1);const u={};let tot=0;res.forEach(r=>{for(const k in r.usos){if(k==='responder'||k.startsWith('preg'))continue;u[k]=(u[k]||0)+r.usos[k];tot+=r.usos[k];}});
 const top=Object.entries(u).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>k+' '+Math.round(100*v/tot)+'%').join(', ');
 const m=f=>Math.round(res.reduce((s,r)=>s+r[f],0)/res.length*10)/10;
 console.log(e.padEnd(12),JSON.stringify(fin),'plata',m('plata'),'fama',m('fama'),'disc',m('disc'),'| distintas',new Set(res.map(r=>r.firma)).size,'/50 | más usadas:',top);}
