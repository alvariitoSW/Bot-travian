import * as Q from './puesto.js';import {PLANTA,ENSERES} from './pob/planta.js';const M=Q.pie(Q.PUERTA,Q.PUERTA.ang),R=Q.pie(Q.ROTA,Q.ROTA.ang),B=Q.pie({x:408.578,z:34.668},1.0042);
export const PUESTAS=[{n:'sentado',en:Q.GIGANTE},{n:'cabeza',en:Q.TESTA},{n:'raices',en:Q.GIGANTE,tipo:1},{n:'mira',en:M},{n:'calla',en:R},{n:'viga',en:B},{n:'raiz',en:R,tipo:1},
 {n:'trapo_rojo',en:R,tipo:2,co:[.60,.52,.40]},{n:'trapo_rosa',en:R,tipo:2,co:[.40,.20,.17]},{n:'trapo_viejo',en:R,tipo:2,co:[.20,.085,.062]}];
import {IDEA} from './idea.js';if(IDEA){PUESTAS.length=0;for(const o of IDEA.PLANTA)PUESTAS.push({n:o.n,en:o.v?Q.vuelca(Q.pie(o),o.v):Q.pie(o),tipo:o.tipo||0,co:o.co})}
const hay=typeof location!=='undefined'?new URLSearchParams(location.search).get('pob'):null;if(hay&&!IDEA){PUESTAS.length=0;for(const o of PLANTA)PUESTAS.push({n:o.n,en:Q.pie(o)});for(const o of ENSERES)PUESTAS.push({n:o.n,en:o.v?Q.vuelca(Q.pie(o),o.v):Q.pie(o),tipo:o.t,...(o.t===2?{co:[.60,.52,.40]}:{})})}
