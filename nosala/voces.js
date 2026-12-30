// Las voces grabadas: datos/voz_<archivo>.mp3. Se leen una vez, se pasan al mando de sonido y se dicen por su nombre. Si falta una, el juego sigue con lo que haya.
/** ¿Se oyen las voces? Apagadas (30/12/2026): ninguna de las que hay suena a español de España. Todo lo dicho sale escrito. Se encienden aquí cuando haya otras aprobadas; el crédito vuelve solo. */
export const HABLAN=false;
const hay=new Map();
/** L = {nombre:[archivo,[dB,ref,cae,fina,variación,importancia]]}. Devuelve {nombre: segundos} de las que hay */
export async function voces(so,lee,L){const o={};if(!so||!HABLAN)return o;await Promise.all(Object.keys(L).map(async n=>{const[f,N]=L[n];try{if(!hay.has(f))hay.set(f,await so.ctx.decodeAudioData((await lee('voz_'+f+'.mp3')).slice(0)));const a=hay.get(f);so.suma({[n]:{m:[a.getChannelData(0)],n:N}},a.sampleRate);o[n]=a.duration}catch{}}));return o}
