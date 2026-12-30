// Nosala sin cargas: el motor se enciende una vez, lo que viene se hace mientras se juega y lo horneado es lo calculado.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const D=new URL('../nosala/',import.meta.url),lee=async f=>{const b=fs.readFileSync(new URL('datos/'+f,D));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},txt=f=>fs.readFileSync(new URL(f,D),'utf8');
const{mapas,crudoA,hierbaC,crudoF,PASO,PASO_F,HONDO,FN}=await import('../nosala/mapas.js'),{LOMA}=await import('../nosala/isla.js'),{CALA}=await import('../nosala/cala.js');
for(const[nombre,S]of[['loma',LOMA],['cala',CALA]])test(`${nombre}: lo horneado es lo mismo que se calculaba (si falla: node nosala/horno/sitios/hornea.mjs)`,async()=>{
 const m=await mapas(lee,nombre);assert.equal(m.A.length,S.QN*S.QN);let a=0,g=0,c=0,f=0,cruza=0;
 for(let j=0;j<S.QN;j+=7)for(let i=0;i<S.QN;i+=5){const k=j*S.QN+i,[h,q]=hierbaC(S,i,j);a=Math.max(a,Math.abs(m.A[k]-crudoA(S,i,j)));g=Math.max(g,Math.abs(m.G[k]-Math.max(-2,Math.min(1,h))));c=Math.max(c,Math.abs(m.C[k]-q));if((h>-.3)!==(m.G[k]>-.3)&&Math.abs(h+.3)>.01)cruza++}
 for(let j=0;j<FN;j+=11)for(let i=0;i<FN;i+=9)f=Math.max(f,Math.abs(m.F[j*FN+i]-Math.max(HONDO,Math.min(1,crudoF(S,i,j)))));
 assert.ok(a<=PASO,`alturas a menos de ${PASO} m (${a})`);assert.ok(g<.01&&c<.01,`hierba ${g} y camino ${c}`);assert.ok(f<=PASO_F,`el fondo de lejos (${f})`);assert.equal(cruza,0,'hay hierba justo donde la había')});
test('lo horneado pesa menos de 500 KB',()=>assert.ok(['loma.bin','cala.bin'].reduce((s,f)=>s+fs.statSync(new URL('datos/'+f,D)).size,0)<5e5));
test('leer los mapas cede el paso: no se come una imagen entera',async()=>{let n=0;const cede=async()=>{n++};cede.ya=()=>true;await mapas(lee,'cala',cede);assert.ok(n>60,'cede '+n+' veces')});
test('un capítulo no vuelve a crear el motor ni pierde la imagen',()=>{const s=txt('nosala.js'),m=s.slice(s.indexOf('async function monta('),s.indexOf('let fuera=false'));
 assert.equal((s.match(/\bmotor\(\{/g)||[]).length,1,'el motor se crea en un solo sitio');assert.match(s,/enciende=\(\)=>KP\?\?=/,'y una sola vez');assert.doesNotMatch(m,/forceContextLoss|createElement\('canvas'\)|\br\.dispose\(/,'cambiar de capítulo no apaga nada');assert.match(m,/if\(!K\)await enciende\(\)/);assert.match(m,/K\.pasa\(F\)/);assert.match(m,/K\.suelta\(V\)/,'el sitio que se deja se suelta');
 assert.equal((s.match(/forceContextLoss\(\)/g)||[]).length,1,'solo se apaga si se pierde la imagen')});
test('no hay barra de carga',()=>{const h=txt('nosala.html');assert.doesNotMatch(h,/id="ll"/);assert.doesNotMatch(txt('nosala.js'),/\$\('ll'\)/)});
test('cada capítulo dice qué sitio es y qué viene después, y lo que viene existe',()=>{const s=txt('capitulos.js'),n=[...s.matchAll(/^ (\w+):\{nombre:/gm)].map(x=>x[1]);assert.deepEqual(n,['tormenta','orilla','tarde','noche','temporal','alba','vivir']);
 for(const k of n){const l=s.split('\n').find(x=>x.startsWith(' '+k+':{'));assert.match(l,/donde:/,k);const v=l.match(/luego:\(\)=>(?:'(\w+)'|null)/);assert.ok(v,k+' dice qué viene después');if(v[1])assert.ok(n.includes(v[1]))}
 const de=k=>s.split('\n').find(x=>x.startsWith(' '+k+':{')).match(/donde:\(\)=>'([^']+)'/)[1];assert.equal(de('noche'),de('temporal'),'la noche y la de tormenta son el mismo sitio')});
test('la despensa pide cada archivo una vez y da copias; el sonido no lo guarda',async()=>{
 // (datos.js usa three.js, que aquí no está: se prueba solo esa función)
 const s=txt('datos.js'),f=s.match(/export const despensa=(lee=>\{[\s\S]*?\}\});\n|export const despensa=(.*);\n/),desp=new Function('return '+(f[1]||f[2]))();const v=[];const L=desp(async n=>{v.push(n);return new Uint8Array([1,2,3]).buffer});
 const a=await L('x.bin'),b=await L('x.bin');new Uint8Array(a)[0]=9;assert.equal(new Uint8Array(b)[0],1);assert.equal(new Uint8Array(await L('x.bin'))[0],1);await L('v.mp3');await L('v.mp3');assert.deepEqual(v,['x.bin','v.mp3','v.mp3'])});
test('ninguna espera es negro mudo: cada capítulo tiene su tapa, con dibujo, sonido y frase',()=>{const s=txt('capitulos.js'),h=txt('nosala.html'),t=txt('tapa.js'),L=[...s.matchAll(/\{nombre:'([^']+)',([^\n]*?)donde:/g)];assert.ok(L.length>=7);
 for(const[,n,r]of L){const k=r.match(/tapa:'([^']+)'/)?.[1];assert.ok(k,n+' no dice qué se ve mientras se espera');const c=k.split(' ')[0];assert.ok(h.includes('#paso.'+c)||h.includes('.'+c+' .es'),'falta el dibujo de '+c);assert.match(t,new RegExp('\\b'+c+':\\{'),'falta el sonido de '+c);
  if(!/prueba/.test(r))assert.ok(/(linea|mientras):'[^']+'/.test(r),n+' no tiene frase para la espera')}
 const m=txt('nosala.js'),i=m.indexOf('async function monta(');assert.ok(m.indexOf('tapa(n,o,',i)<m.indexOf('K.prepara(',i),'la tapa se pone antes de ponerse a trabajar')});
test('si un archivo falla un momento, se vuelve a pedir; si falta de verdad, se dice',async()=>{const f=txt('datos.js').match(/export const insiste=(.*);\n/)[1],insiste=new Function('return '+f)();let n=0;assert.equal(await insiste(async()=>{if(++n<3)throw new Error('corte');return 7},1)('x'),7);assert.equal(n,3);n=0;await assert.rejects(insiste(async()=>{n++;throw new Error('no está')},1)('x'));assert.equal(n,4)});
test('los ruidos calculados salen los mismos de golpe que de uno en uno',async()=>{const m=await import(new URL('ruidos-mar.js',D)),d=await import(new URL('ruidos-dia.js',D)),r=await import(new URL('ruidos.js',D));
 const so={suma:(R)=>Object.fromEntries(Object.keys(R).filter(k=>R[k].lazo).map(k=>[k,()=>{}]))};let n=0;const V=await m.sumaMarPoco(so,async()=>{n++});assert.ok(n>10);assert.deepEqual(Object.keys(V).sort(),Object.entries(m.ruidosMar(8000)).filter(([,q])=>q.lazo).map(([k])=>k).sort());assert.equal(m.sumaMar(so),V);
 for(const[a,b]of[[d.ruidosDia,d.cueceDia],[r.ruidos,r.cueceNoche]]){const x=Object.keys(a(8000));let k=0;await b(async()=>{k++});assert.ok(k>8);assert.deepEqual(Object.keys(a(24000)),x)}});
