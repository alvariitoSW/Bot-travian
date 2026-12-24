import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const base='Content/TarentoDatos/';
const db=JSON.parse(fs.readFileSync(base+'Calle.json','utf8'));
for(const [name,tex] of db.materials){
 if(tex&&!fs.existsSync(base+tex+'.png'))throw Error('Falta la textura de '+name)
}
const data=[...db.limits,...db.well,db.boxes.length,db.stairs.length,db.frames,db.materials.length,...db.boxes.flat(),...db.stairs.flat()].join(' ');
process.stdout.write(execFileSync('Intermediate/Pruebas/comprobar.exe',[],{input:data,windowsHide:true}));
