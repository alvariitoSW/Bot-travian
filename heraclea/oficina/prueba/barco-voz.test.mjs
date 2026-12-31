// Pruebas automáticas en Node (sin dependencias externas) para la sala del Barco y el botón de voz.
// Uso: node heraclea/oficina/prueba/barco-voz.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {fmtSeg,formateaNotaVoz,detectaModoVoz,conectaVoz} from '../voz.js';
import {creaMesaBarco,BARCO_MESA,BARCO_IDEAS,BARCO_HITOS} from '../barco-datos.js';

const DIR=path.dirname(fileURLToPath(import.meta.url));
const OFI=path.resolve(DIR,'..');
let ok=0;
async function test(nombre,fn){
 try{await fn();ok++;console.log('OK ·',nombre)}
 catch(e){console.error('FALLO ·',nombre,e);process.exitCode=1}
}

const hazBoton=()=>({
 hidden:true,textContent:'',title:'',attrs:{},clases:new Set(),
 setAttribute(k,v){this.attrs[k]=String(v)},
 classList:{toggle(c,on){if(on)this._s.add(c);else this._s.delete(c)},_s:null}
});
const botonLimpio=()=>{const b=hazBoton();b.classList._s=b.clases;return b};

// 1. Formato de tiempo y marcas sobre el vídeo
await test('fmtSeg formatea segundos en m:ss y protege negativos/NaN',()=>{
 assert.equal(fmtSeg(0),'0:00');
 assert.equal(fmtSeg(4.8),'0:04');
 assert.equal(fmtSeg(12),'0:12');
 assert.equal(fmtSeg(65),'1:05');
 assert.equal(fmtSeg(-3),'0:00');
 assert.equal(fmtSeg(NaN),'0:00');
});

await test('formateaNotaVoz añade marcas de segundo y evita ruido vacío',()=>{
 assert.equal(formateaNotaVoz({texto:''}),'');
 assert.equal(formateaNotaVoz({texto:'Más ola',segundoInicio:4}),'[0:04] Más ola');
 assert.equal(formateaNotaVoz({texto:'Me marea la cámara',segundoInicio:2,segundoFin:9}),'[0:02–0:09] Me marea la cámara');
 assert.equal(
  formateaNotaVoz({marcas:[{seg:2.3,texto:'acerca las rocas'},{seg:9.1,texto:'que griten más fuerte'}]}),
  '[0:02] acerca las rocas [0:09] que griten más fuerte'
 );
 assert.equal(formateaNotaVoz({marcas:[{seg:null,texto:'sin vídeo'}]}),'sin vídeo');
});

// 2. Prioridad de respaldo de micrófono
await test('detectaModoVoz respeta orden claude -> speech -> audio -> ninguno',()=>{
 assert.equal(detectaModoVoz({claudeDictation:{},SpeechRecognition:function(){},MediaRecorder:function(){},navigator:{mediaDevices:{getUserMedia(){}}}}),'claude');
 assert.equal(detectaModoVoz({SpeechRecognition:function(){},MediaRecorder:function(){},navigator:{mediaDevices:{getUserMedia(){}}}}),'speech');
 assert.equal(detectaModoVoz({webkitSpeechRecognition:function(){}}),'speech');
 assert.equal(detectaModoVoz({MediaRecorder:function(){},navigator:{mediaDevices:{getUserMedia(){}}}}),'audio');
 assert.equal(detectaModoVoz({}),'ninguno');
});

// 3. Flujo de voz con SpeechRecognition simulado + marcas del vídeo + sin duplicar base
await test('conectaVoz (modo speech) graba frases con el segundo del vídeo y no duplica texto previo',async()=>{
 const boton=botonLimpio(),campo={value:'Nota previa.'},indicador={hidden:true,textContent:''};
 const video={readyState:3,currentTime:2.2,paused:true,play(){this.paused=false;return Promise.resolve()}};
 let instancia=null,terminado=null,cambios=0;
 class FakeSR{
  constructor(){instancia=this}
  start(){this.iniciado=true}
  stop(){this.detenido=true;this.onend?.()}
 }
 const voz=conectaVoz({
  boton,campo,indicador,getVideo:()=>video,maxSeg:30,
  alCambio:()=>cambios++,alTerminar:r=>terminado=r,
  env:{SpeechRecognition:FakeSR}
 });
 await voz.prepara();
 assert.equal(voz.modo,'speech');
 assert.equal(boton.hidden,false);

 await voz.empieza();
 assert.equal(voz.activo,true);
 assert.equal(video.paused,false);
 assert.equal(instancia.lang,'es-ES');

 // frase final en el segundo 2
 instancia.onresult({resultIndex:0,results:[Object.assign([{transcript:'sube el farol'}],{isFinal:true})]});
 // avanza vídeo al segundo 9 y llega un parcial sin cerrar
 video.currentTime=9.4;
 instancia.onresult({resultIndex:1,results:[
  Object.assign([{transcript:'sube el farol'}],{isFinal:true}),
  Object.assign([{transcript:'y acerca el barco que se hunde'}],{isFinal:false})
 ]});
 voz.para();
 assert.equal(voz.activo,false);
 assert.equal(campo.value,'Nota previa. [0:02] sube el farol [0:09] y acerca el barco que se hunde');
 assert.equal(terminado.marcas.length,2);
 assert.equal(terminado.segundoInicio,2.2);
 assert.equal(terminado.segundoFin,9.4);
 assert.ok(cambios>=2);

 // segunda pasada sin decir nada: NO debe duplicar campo.value
 const antes=campo.value;
 await voz.empieza();
 voz.para();
 assert.equal(campo.value,antes);
 voz.destruye();
});

// 4. Flujo de voz con dictado de Claude simulado
await test('conectaVoz (modo claude) combina parciales, finales y tope de 30 s',async()=>{
 const boton=botonLimpio(),campo={value:''};
 const video={readyState:3,currentTime:4.1,paused:false};
 const ev={};
 const fakeClaude={
  onPartial:f=>ev.p=f,onFinal:f=>ev.f=f,onState:f=>ev.s=f,
  async start(){this.started=true},stop(){this.stopped=true}
 };
 let res=null;
 const voz=conectaVoz({
  boton,campo,getVideo:()=>video,usaClaude:async()=>fakeClaude,
  alTerminar:r=>res=r,env:{}
 });
 await voz.prepara();
 assert.equal(voz.modo,'claude');
 await voz.empieza();
 ev.f({text:'la proa no entra bastante'});
 video.currentTime=11.0;
 ev.p({text:'más espuma en los bancos'});
 assert.equal(campo.value,'[0:04] la proa no entra bastante más espuma en los bancos');
 voz.para();
 assert.equal(campo.value,'[0:04] la proa no entra bastante [0:11] más espuma en los bancos');
 assert.equal(res.modo,'claude');
 voz.destruye();
});

// 5. Respaldo de audio (MediaRecorder) y aviso limpio sin micrófono
await test('conectaVoz (modo audio) graba blob y libera pistas de micrófono al parar',async()=>{
 const boton=botonLimpio(),campo={value:''};
 let pistaParada=false,res=null;
 class FakeMR{
  constructor(st){this.st=st;this.state='inactive';this.mimeType='audio/webm'}
  static isTypeSupported(m){return m==='audio/webm'}
  start(){this.state='recording';this.ondataavailable?.({data:new Uint8Array([1,2,3])})}
  stop(){this.state='inactive';this.onstop?.()}
 }
 const voz=conectaVoz({
  boton,campo,alTerminar:r=>res=r,
  env:{
   MediaRecorder:FakeMR,
   URL:{createObjectURL:()=>'blob:prueba',revokeObjectURL:()=>{}},
   navigator:{mediaDevices:{async getUserMedia(){return{getTracks:()=>[{stop(){pistaParada=true}}]}}}}
  }
 });
 await voz.prepara();
 assert.equal(voz.modo,'audio');
 assert.equal(boton.textContent,'Grabar 30 s');
 await voz.empieza();
 voz.para();
 assert.equal(pistaParada,true);
 assert.equal(res.audioUrl,'blob:prueba');
 assert.ok(res.audioBlob);
 voz.destruye();
});

await test('conectaVoz sin soporte avisa limpio y no lanza error',async()=>{
 const boton=botonLimpio(),avisos=[];
 const voz=conectaVoz({boton,campo:{value:''},alAviso:t=>avisos.push(t),env:{}});
 await voz.prepara();
 assert.equal(voz.modo,'ninguno');
 await voz.empieza();
 assert.equal(voz.activo,false);
 assert.equal(avisos.length,1);
});

// 6. Integridad de datos del barco y archivos reales en disco
await test('BARCO_MESA cumple el esquema de oficina.js/mesa.js/cuaderno.js y sus archivos existen',()=>{
 for(const k of['id','ia','color','trabajo','lema','titulo','estado','desde','hace','falta','necesita','clase','oficio','medios','gente']){
  assert.ok(k in BARCO_MESA,`Falta clave ${k} en BARCO_MESA`);
 }
 assert.equal(BARCO_MESA.id,'barco');
 assert.equal(BARCO_MESA.medios.length,9);
 assert.equal(BARCO_MESA.gente.length,6);
 assert.equal(BARCO_MESA.gente.filter(g=>g.mia).length,1);
 assert.ok(BARCO_IDEAS.length>=4);
 for(const h of BARCO_HITOS){assert.ok(h.seg>=0&&h.seg<=12,`Hito fuera de 0..12 s: ${h.seg}`)}

 // Comprueba que todos los medios y pruebas existen físicamente en el repositorio
 const baseObras=path.join(OFI,'obras');
 for(const m of BARCO_MESA.medios){
  assert.ok(fs.existsSync(path.resolve(baseObras,m.foto)),`No existe foto: ${m.foto}`);
  if(m.video)assert.ok(fs.existsSync(path.resolve(baseObras,m.video)),`No existe vídeo: ${m.video}`);
 }
 for(const g of BARCO_MESA.gente){
  if(g.prueba?.foto)assert.ok(fs.existsSync(path.resolve(baseObras,g.prueba.foto)),`No existe prueba de ${g.quien}: ${g.prueba.foto}`);
 }
 // También valida prefijo empaquetado para junta-barco.sh
 const emp=creaMesaBarco({prefijoVideo:'barco/',prefijoCapturas:'barco/'});
 assert.equal(emp.medios[0].video,'barco/video.mp4');
 assert.equal(emp.medios[1].foto,'barco/01-segundo-0-siete-luces.jpg');
});

// 7. Contrato DOM entre barco.html, mesa.js, cuaderno.js y barco-sala.js
await test('barco.html contiene todos los IDs que necesitan mesa.js y barco-sala.js, y separa #voz-btn de #mi',()=>{
 const html=fs.readFileSync(path.join(OFI,'barco.html'),'utf8');
 const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 assert.ok(ids.has('mi'),'Debe mantener #mi oculto para mesa.js');
 assert.ok(ids.has('voz-btn'),'Debe tener #voz-btn dedicado para voz.js');
 for(const f of['mesa.js','barco-sala.js']){
  const src=fs.readFileSync(path.join(OFI,f),'utf8');
  for(const m of src.matchAll(/\$\('([^']+)'\)/g)){
   assert.ok(ids.has(m[1]),`Falta #${m[1]} en barco.html (usado por ${f})`);
  }
 }
});

console.log(`\nTodas las pruebas ejecutadas: ${ok} OK.`);
