// 7.º paso: junta la malla y los movimientos → datos/viejo.bin + datos/viejo.json, como los lee abre() de datos.js. Es el empaca.mjs del cíclope con otro nombre.
// Uso: node empaca.mjs <carpeta cruda>
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const AQ=path.dirname(fileURLToPath(import.meta.url)),C=path.join(AQ,'../ciclope'),t=fs.readFileSync(C+'/empaca.mjs','utf8').replaceAll('ciclope','viejo');
const tmp=path.join(AQ,'.empaca.mjs');fs.writeFileSync(tmp,t);try{await import(tmp)}finally{fs.unlinkSync(tmp)}
