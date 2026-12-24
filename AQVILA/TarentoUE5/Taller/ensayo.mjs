// Ensayo de la escena y sus controles sin GPU, ventana, audio ni procesos de navegador.
import fs from 'node:fs';
import {resolve} from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {T,root,out} from './base.mjs';
const read=n=>fs.readFileSync(resolve(root,'Taller',n),'utf8');
const nodos={},events={};
function element(id){
 return nodos[id]??={hidden:['vela','velo','credits'].includes(id),classList:{toggle(){}},style:{},textContent:'',getContext(){return {drawImage(){},fillRect(){},createRadialGradient(){return {addColorStop(){}}}}}}
}
const sceneFile=fs.readFileSync(resolve(out,'Calle.bin'));
const data=sceneFile.buffer.slice(sceneFile.byteOffset,sceneFile.byteOffset+sceneFile.length);
const context=vm.createContext({
 T:{...T,WebGLRenderer:class{shadowMap={};setPixelRatio(){}setSize(){}render(){}},PMREMGenerator:class{fromEquirectangular(){return {texture:new T.Texture()}}dispose(){}},TextureLoader:class{async loadAsync(){return new T.Texture()}}},
 db:JSON.parse(fs.readFileSync(resolve(out,'Calle.json'))),images:{cielo:''},sound:{},licenses:'',binary:'',
 document:{getElementById:element,createElement:n=>element('tmp'+n),hidden:false,addEventListener(){}},
 addEventListener:(k,f)=>events[k]=f,window:{},setTimeout(){},requestAnimationFrame(){},console,
 innerWidth:960,innerHeight:540,devicePixelRatio:1,data,
 Audio:class{play(){return Promise.resolve()}pause(){}}
});
const run=s=>vm.runInContext(s,context);
const source=read('vista.js').replace(/ let str=atob[\s\S]*?(?= for\(const name of Object.keys\(images\)\))/,' const decompressed=Promise.resolve(data);\n').split('function iniciarPartida()')[0]+'\ninitialize()';
await run(read('noche.js')+'\n'+read('mision.js')+'\n'+source);
assert.equal(context.window.ready,true);
const key=(code,held=false)=>{events.keydown({code,target:{tagName:'BODY'}});if(!held)events.keyup({code})};
const tick=seconds=>run('for(let i=0;i<'+Math.round(seconds*20)+'&&!noche.pausa;i++){t+=.05;update(.05)}');
const walk=(keycode,seconds)=>{key(keycode,true);tick(seconds);events.keyup({code:keycode})};
for(const end of [1,2]){
 key('KeyR');key('KeyV');tick(.1);assert.ok(run('state.primera&&!groups[1].visible'));key('KeyV');
 key('KeyJ');assert.equal(run('noche.pausa'),'diario');key('KeyJ');
 walk('KeyW',1.9);key('KeyE');tick(4.4);assert.ok(run('noche.fase===1&&!groups[5].visible'));
 walk('KeyW',2.55);walk('KeyA',.55);key('KeyE');assert.equal(run('noche.pausa'),'carta');
 key('KeyE');walk('KeyD',.55);key('ShiftLeft',true);walk('KeyW',10.7);events.keyup({code:'ShiftLeft'});
 assert.equal(run('noche.fase'),2);assert.equal(run('noche.pausa'),'');
 while(run('state.d<42.4&&!noche.pausa&&t<100'))walk('KeyW',.1);
 if(run('state.d>44.6'))walk('KeyS',.65);
 assert.ok(run('noche.cerca(state)'),'Posición al llegar '+run('JSON.stringify(state)'));
 key('KeyE');assert.equal(run('noche.pausa'),'decision');key('Digit'+end);tick(7.5);
 assert.equal(run('noche.pausa'),'epilogo');assert.equal(run('noche.final'),end);
 console.log('Escena 3D, teclas y desenlace',end,'OK',run('state.d.toFixed(2)'),'m');
}
