// LA PLANTA, EN DATOS. Metros, [x norte, z este]. Calles: [x, z, ancho]. Todo lo demás (casas, muros, luz) sale de aquí con haz.mjs
export const P={
 centro:[530,88], hacia:[362,-64],            // el monte, y hacia dónde se abre: entre la peña y el sol de la tarde
 // capas del corte: alto de cada suelo (m sobre el mar) y su color. Se desplazan y se hunden un poco a lo largo
 siglos:[{n:'I · ladrillo cocido',y:12.2,m:'barro'},{n:'II · ocre',y:19,m:'ocre'},{n:'III · añil',y:25,m:'azul'},{n:'IV · greda rosa',y:31.2,m:'greda'},{n:'V · cal',y:36.6,m:'cal'}], cima:42,
 // borde del derrumbe en ejes del monte: u hacia la peña, v a la izquierda del que mira desde ella hacia el norte
 corte:[[76,-32],[62,-28],[50,-35],[38,-31],[34,-20],[20,-24],[15,-13],[2,-17],[-8,-9],[-12,2],[-4,8],[1,19],[14,16],[20,30],[34,27],[40,39],[54,36],[66,46]],
 loma:{u:88,v:0,a:22,b:44,alto:0},           // la tarta caída, hoy un lomo con hierba que tapa la boca
 lenguas:[{n:'puerto',alto:[13,7,3.5],K:[[552,112,26],[576,132,25],[592,146,22]]},{n:'alfareros',alto:[12,6,3],K:[[512,118,25],[494,132,23],[482,142,19]]},{n:'tintoreros',alto:[13,7,4],K:[[556,62,25],[580,48,24],[596,36,20]]}],
 lomas:[[672,34,34,6.5],[700,92,30,5],[655,212,38,7],[566,236,42,6],[470,-22,26,4],[716,262,34,6],[640,-28,30,5]], // lomas de hierba de verdad, sin nada debajo: el monte no está solo en el llano
 calles:[
  {n:'Cuesta del Agua',por:'por aquí baja el agua de la cima al puerto',K:[[547,100,6],[556,112,4],[560,123,3.2],[571,130,4],[581,138,5],[590,147,7]]},
  {n:'La Herradura',por:'rodea el monte a media altura, siempre con un lado en sombra',uv:1,K:[[50,51,3],[32,49,3],[14,44,3.4],[-3,42,2.6],[-22,37,4],[-36,20,3],[-41,-1,3.6],[-35,-22,2.6],[-19,-38,4],[2,-41,2.6],[22,-39,3.2],[38,-45,2.6],[52,-47,3]]},
  {n:'Calle del Añil',por:'baja a las pilas donde se teñía',K:[[566,66,4],[577,55,2.8],[587,47,3.4],[598,34,6],[607,24,3]]},
  {n:'Calle de los Cascos',por:'busca el viento, para que el humo se vaya',K:[[519,129,4],[507,134,2.8],[495,131,3.2],[484,138,5],[473,149,3]]},
  {n:'El Foso',por:'la zanja que cercó el monte: honda, fresca y con huertas',K:[[590,147,5],[599,126,3.6],[606,104,5],[603,80,3.6],[606,58,3.2],[598,34,5]]},
  {n:'Fondo del Derrumbe',por:'lo que dejó libre la caída',uv:1,K:[[78,4,5],[62,5,6],[44,3,6],[26,5,5],[8,1,5],[-4,-2,4]]},
  {n:'Escalera de los Nietos',por:'acorta la herradura',K:[[547,100,4],[553,84,2.6],[561,72,3]]},{n:'Escalera de los Abuelos',por:'acorta por levante',K:[[547,100,4],[537,113,2.6],[524,125,3]]},
  {n:'Vuelta Alta',por:'el pretil de la cima',uv:1,K:[[10,34,2.2],[-4,30,2.4],[-15,21,2.4],[-25,6,2.6],[-27,-9,2.4],[-17,-27,2.6],[2,-31,2.4],[18,-34,2.4]]},
  {n:'Vuelta Baja',por:'el pie del monte, junto a las huertas',uv:1,K:[[46,62,2.6],[28,60,2.4],[8,58,3],[-18,56,2.6]]},{n:'Vuelta de Levante',por:'une hornos y puerto',uv:1,K:[[48,-60,2.6],[32,-56,2.4],[8,-58,3],[-18,-56,2.4],[-40,-42,3]]},
  {n:'Adarve de la Sal',por:'callejón ciego',K:[[606,104,2.4],[616,108,2.2],[619,117,2]]},{n:'Adarve de las Redes',por:'callejón ciego',K:[[588,149,2.6],[579,156,2.2],[577,166,2]]},{n:'Adarve de las Palomas',por:'callejón ciego',K:[[596,32,2.4],[587,27,2.2],[579,29,2]]},
  {n:'Cuesta de los Tejados',por:'se sube por el lado de poniente, de azotea en azotea',uv:1,K:[[36,61,2.4],[26,51,2],[23,42,2.4],[10,34,2]]},{n:'Cuesta del Barro',por:'por aquí subía el ladrillo',uv:1,K:[[34,-57,2.4],[25,-49,2],[27,-41,2.4],[16,-34,2]]},
  {n:'Paso del Viento',por:'recto al norte, para que corra el aire',uv:1,K:[[0,58,2.4],[-6,49,1.8],[-3,42,2],[-8,28,2]]},{n:'Paso Hondo',por:'desagüe viejo, siempre en sombra',uv:1,K:[[-8,-58,2.2],[-2,-49,1.8],[-6,-40,2],[-3,-31,2]]}],
 plazas:[{n:'La Cima',x:547,z:100,a:9,b:7,g:.6},{n:'El Mercado',x:588,z:145,a:11,b:8,g:.4},{n:'Las Pilas',x:600,z:32,a:11,b:8,g:-.5},{n:'Los Hornos',x:484,z:138,a:10,b:8,g:.9}],
 puerto:{x:612,z:168,a:23,b:13,g:.35,hondo:3.6},
 pozos:[{b:'Cima',x:550,z:103,r:1.3},{b:'Derrumbe',u:27,v:25.4,r:2.2,alto:22,m:'barro'},{b:'Puerto',x:594,z:140,r:1.3},{b:'Alfareros',x:480,z:142,r:1.3},{b:'Tintoreros',x:606,z:38,r:1.3}],
 chimeneas:[{u:10,v:-7,r:1.7,alto:2.2}],                 // el muñón
 tumbado:{r:1.6,a:[44,-32,22.5],b:[37,-5,14.2],corta:.6},   // el que se partió y cayó: hoy es un puente
};
