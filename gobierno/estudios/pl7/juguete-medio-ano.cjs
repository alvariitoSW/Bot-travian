// PL7 (añadido 01/12): medio año, 5 años, con derrotas. Prototipo de papel en código: 6 años, crisis o paz cada año. Números de juguete: mide la forma, no el ajuste.
function rng(s){return()=>{s=(s+0x6D2B79F5)|0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const CASAS=['caballo','delfin','carnero','gallo'],TIERRAS=['corinto','egina','megara','egipto'];
const SUCESOS=['paz','paz','hambre','peste','guerra','deudas'];
// Acciones: coste lo paga 'tu' (plata), 'ricos' (una casa rica: liturgia) o 'pueblo' (impuesto). Efecto sobre la crisis, la bonanza o los lazos.
const ACC={grano:{c:2,crisis:{hambre:3,peste:1,deudas:1}},obras:{c:3,bon:2,crisis:{deudas:1}},fiesta:{c:1,calma:1,crisis:{peste:1}},
 tratado:{c:1,lazo:2,crisis:{guerra:2,hambre:1}},leva:{c:2,crisis:{guerra:3}},arbitraje:{c:0,casa:2,crisis:{deudas:2}},
 cuarentena:{c:1,crisis:{peste:3},calma:-1}};
const ESTILOS={demagogo:['fiesta','grano','arbitraje','obras'],aristocrata:['arbitraje','leva','obras','tratado'],mercader:['tratado','obras','grano','fiesta'],pasivo:[]};
function partida(estilo,sem,soloTu){const r=rng(sem);const S={estab:6,bon:0,plata:6,pueblo:5,trato:{},lazos:{},rotos:0};CASAS.forEach(c=>S.trato[c]=Math.floor(r()*3)-1);TIERRAS.forEach(t=>S.lazos[t]=0);
 const uso={};let aguanta=0,crisisN=0,bonPaz=0;
 for(let y=0;y<5;y++){const suc=SUCESOS[Math.floor(r()*SUCESOS.length)];let fuerza=suc==='paz'?0:3+Math.floor(r()*2);const enCrisis=fuerza>0;if(enCrisis)crisisN++;let roto=false;
  for(let est=0;est<2;est++){S.plata+=2;
   for(let p=0;p<3;p++){ if(estilo==='pasivo'){uso.pasar=(uso.pasar||0)+1;continue;}
    // elige: si hay crisis, la acción de su gusto que más la ataja; si no, su gusto que da bonanza o lazos; nunca repite la misma acción en la estación
    let lista=ESTILOS[estilo].concat(Object.keys(ACC)); let best=null,bv=-Infinity;
    for(const id of lista){const a=ACC[id];let v=(enCrisis&&fuerza>0?(a.crisis&&a.crisis[suc]||0)*3:0)+(a.bon||0)+(a.lazo||0)*0.8+(a.calma||0)+(ESTILOS[estilo].indexOf(id)>=0?1.5-0.3*ESTILOS[estilo].indexOf(id):0)-(uso['_'+est+id]?9:0)-(uso[id]||0)*0.15;if(v>bv){bv=v;best=id;}}
    const a=ACC[best];uso[best]=(uso[best]||0)+1;uso['_'+est+best]=1;
    // quién paga
    let paga='tu'; if(!soloTu){ if(S.plata<a.c) paga= S.pueblo>4?'pueblo':'ricos'; else if(estilo==='demagogo') paga='ricos'; else if(estilo==='aristocrata') paga= S.pueblo>3?'pueblo':'tu'; else paga='tu'; }
    if(paga==='tu'){ if(S.plata<a.c){uso.pasar=(uso.pasar||0)+1;continue;} S.plata-=a.c; }
    else if(paga==='ricos'){ const c=CASAS.reduce((m,x)=>S.trato[x]>S.trato[m]?x:m,'caballo'); S.trato[c]-=a.c>1?1:0; }
    else { S.pueblo-=a.c>1?1:0; }
    if(enCrisis&&a.crisis&&a.crisis[suc]) fuerza=Math.max(0,fuerza-a.crisis[suc]);
    if(a.bon) S.bon+=a.bon*(enCrisis?0.5:1); if(a.lazo){const t=TIERRAS[Math.floor(r()*4)];S.lazos[t]+=a.lazo; if(t==='egipto'&&suc==='hambre') fuerza=Math.max(0,fuerza-1);} if(a.calma) S.pueblo+=a.calma; if(a.casa){const c=CASAS.reduce((m,x)=>S.trato[x]<S.trato[m]?x:m,'caballo');S.trato[c]+=a.casa;}
   }
   // la tensión sube: la crisis sin atajar quita estabilidad cada estación; casas y pueblo descontentos, también
   S.estab-= (fuerza>0?fuerza:0) + (S.pueblo<3?1:0) + CASAS.filter(c=>S.trato[c]<=-2).length*0.5;
   if(fuerza===0&&enCrisis) S.estab=Math.min(10,S.estab+0.5); if(!enCrisis) S.estab=Math.min(10,S.estab+0.5);
   if(S.estab<=0){roto=true;S.estab=3;S.bon=Math.max(0,S.bon-3);if(S.rotos>=1)S.fin='guerra civil';break;}
   if(S.pueblo<=0&&!S.fin)S.fin='ostracismo';
  }
  if(enCrisis&&!roto) aguanta++; if(!enCrisis&&!roto) bonPaz+=S.bon; if(roto)S.rotos++; if(S.fin)break;
  CASAS.forEach(c=>S.trato[c]+= S.trato[c]<0?0.5:0); S.pueblo=Math.min(8,S.pueblo+1);
 }
 const lazos=Object.values(S.lazos).reduce((a,b)=>a+b,0);
 return {crisisN,aguanta,bon:S.bon,lazos,rotos:S.rotos,uso,fin:S.fin||'acaba el periodo'};}
for(const soloTu of [false,true]){console.log(soloTu?'\n(B) pagas tú siempre':'(A) eliges quién paga');
 for(const e of Object.keys(ESTILOS)){let cr=0,ag=0,bon=0,laz=0,rot=0;const u={};let tot=0;const firmas=new Set();
  for(let s=1;s<=50;s++){const R=partida(e,s,soloTu);cr+=R.crisisN;ag+=R.aguanta;bon+=R.bon;laz+=R.lazos;rot+=R.rotos;firmas.add(R.bon+'|'+R.lazos+'|'+R.aguanta);for(const k in R.uso)if(k[0]!=='_'){u[k]=(u[k]||0)+R.uso[k];tot+=R.uso[k];}}
  const fins={};for(let s=1;s<=50;s++){const f=partida(e,s,soloTu).fin;fins[f]=(fins[f]||0)+1;}
  const top=Object.entries(u).sort((a,b)=>b[1]-a[1])[0];
  console.log(' ',e.padEnd(12),'crisis aguantadas',Math.round(100*ag/cr)+'%','| bonanza media',(bon/50).toFixed(1),'| lazos',(laz/50).toFixed(1),'| acción más usada',top[0],Math.round(100*top[1]/tot)+'%','| finales distintos',firmas.size+'/50','|',JSON.stringify(fins));}}
