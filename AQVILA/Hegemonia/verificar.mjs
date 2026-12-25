// Comprueba las reglas en memoria. No modifica la edición portátil ni los guardados.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
const dir=fileURLToPath(new URL('.',import.meta.url));
const archivos=['pruebas.mjs','pruebas-ejercito.mjs','pruebas-mundo.mjs','pruebas-campal.mjs','pruebas-gobierno.mjs','pruebas-mercado.mjs','pruebas-ciudad.mjs'];
for(const prueba of archivos){
  console.log('\nHegemonía · '+prueba);
  const r=spawnSync(process.execPath,[prueba],{cwd:dir,stdio:'inherit'});
  if(r.error)throw r.error;
  if(r.status!==0){
    console.error('Falló '+prueba+'. Revisa el error anterior.');
    process.exit(r.status||1);
  }
}
console.log('\nHegemonía · Siete grupos de pruebas de reglas superados.');
console.log(existsSync(new URL('../AQVILA-Hegemonia.html',import.meta.url))
  ?'La edición portátil está presente. Para probar su interfaz ejecuta las pruebas de navegador.'
  :'Para crear la edición portátil ejecuta node compilar.mjs desde Hegemonia.');
