// Las posturas de trepar, escritas a mano como quien dibuja una animación: cada jugada, sus momentos, y en cada momento qué hace el cuerpo. Solo datos.
// Todo va visto para la mano IZQUIERDA delante; con la derecha se le da la vuelta. «a» = el lado que manda, «b» = el otro.
// s: cuánto del camino lleva la cadera (0 a 1, y puede pasarse). x: hacia el lado que manda, y: arriba, z: separarse de la pared (metros).
// pit: echarse hacia la pared; rol: ladear la cabeza hacia el lado que manda; gir: volver la cadera hacia él; cur: encorvarse; lad: doblar el costado; tor: volver el pecho (radianes)
// cx, cy: mirar hacia el lado que manda y arriba. ka, kb: abrir la rodilla. ha, hb: subir el hombro.
// ga: [x hacia fuera, y, z] del pie que va suelto, desde la cadera, y pa su punta; gb, pb el otro. ma, mb: la mano suelta, desde el hombro.
// manos y pies: [lado, cuándo se suelta, cuándo llega, arco]. En pies, sin llegada = al aire
export const CANAL=['s','x','y','z','pit','rol','gir','cur','lad','tor','cx','cy','ka','kb','ha','hb','gi'];
/** quieto en cada sitio: el cero de lo demás */
export const BASE={
 canto:{y:-.93,z:.34,pit:-.02,cur:.10,cy:.22,ha:.34,hb:.34,ka:.62,kb:.50},
 libre:{y:-.99,z:.12,pit:-.03,cur:.02,cy:.10,ha:.44,hb:.44,ka:.05,kb:.10},
 cuerda:{y:-.62,z:.20,pit:.10,cur:.26,cy:.35,ha:.30,hb:.10,ka:.60,kb:.52},
 barra:{y:-1.0,z:.02,pit:-.04,cur:.06,cy:.25,ha:.46,hb:.46,ka:.05,kb:.10},
 rendija:{y:.90,z:0,pit:.02,cur:.06,cy:.02,cx:.9,ka:.10,kb:.10},
 gatera:{y:.47,z:0,pit:1.36,cur:-.05,cy:.75,ka:.12,kb:.12},
 chimenea:{y:-.02,z:0,pit:-.12,cur:.30,cy:.25,ka:.25,kb:.20}};
export const JUGADA={
 // de un canto al de arriba: baja, mira, estira la mano que manda, sube el pie, y la otra mano llega cuando el cuerpo ya está subiendo
 sube:{T:.82,k:[[0,{}],[.16,{y:-.07,z:.05,cur:.10,cy:.28,x:-.03}],[.40,{s:.30,x:-.09,y:-.01,z:-.03,rol:-.13,gir:.30,tor:.26,lad:-.16,cx:.18,cy:.34,ha:.42,ka:.25}],[.56,{s:.58,x:-.05,y:.02,z:-.06,rol:-.08,gir:.22,tor:.10,lad:-.10,cy:.22,ha:.30}],[.78,{s:.98,x:.05,y:.05,z:-.04,rol:.07,gir:-.16,tor:-.14,lad:.08,cx:-.10,cy:.20,hb:.30}],[.90,{s:1.02,x:.01,y:-.03,z:.02,cur:.05}],[1,{s:1}]],manos:[['a',.18,.42,.10],['b',.56,.80,.12]],pies:[['a',.36,.58],['b',.64,.90]]},
 // de lado: el cuerpo se va como un péndulo y la mano de atrás llega cruzando por delante del pecho
 lado:{T:.72,k:[[0,{}],[.16,{x:-.05,y:-.03,cx:.55,gir:.10}],[.42,{s:.36,x:.03,y:-.05,z:-.02,rol:.10,gir:.20,tor:.20,lad:.12,cx:.60,ha:.22}],[.64,{s:.82,y:-.07,z:.03,rol:-.10,gir:-.06,lad:-.10,cx:.35}],[.82,{s:1.07,y:-.02,rol:-.12,lad:-.06,cx:.12}],[1,{s:1}]],manos:[['a',.10,.38,.09],['b',.50,.76,.10]],pies:[['a',.30,.52],['b',.60,.84]]},
 // hacia abajo: primero los pies, luego una mano, y el cuerpo se deja caer frenando
 baja:{T:.80,k:[[0,{}],[.20,{s:.18,z:.09,cy:-.75,cx:.35,cur:.18,x:.03}],[.46,{s:.55,z:.06,x:.05,rol:.08,gir:.14,cy:-.60,cx:.30,lad:.10}],[.70,{s:.94,y:-.05,z:.02,rol:-.08,cy:-.20,gir:-.08}],[.86,{s:1.04,y:-.03}],[1,{s:1}]],manos:[['a',.26,.50,.08],['b',.58,.80,.09]],pies:[['a',.04,.28],['b',.32,.54]]},
 // salto hacia arriba: se agacha contra la pared con los brazos rectos, empuja con las piernas, vuela y cuelga
 salto:{T:1.02,k:[[0,{}],[.14,{y:-.10,z:.10,cur:.16,cy:.50}],[.27,{y:-.24,z:.17,pit:.06,cur:.26,cy:.62,ka:.35,kb:.30}],[.36,{s:.24,y:-.05,z:.05,pit:-.02,cur:-.05,cy:.60,ha:.2,hb:.2}],[.47,{s:.74,y:.06,z:.04,pit:-.08,cur:-.10,cy:.45,ha:.40,hb:.40}],[.58,{s:1.02,y:.10,z:.06,cy:.30,ha:.40,hb:.40}],[.70,{s:1,y:-.15,z:.13,pit:-.10,cur:.12,cy:.15,rol:-.05}],[.84,{s:1,y:-.04,z:-.01,cur:.12,cy:.05}],[1,{s:1}]],manos:[['a',.34,.56,.16],['b',.36,.61,.17]],pies:[['a',.40],['b',.37],['b',.66,.74],['a',.72,.84]],ga:[.07,-.70,-.06],pa:.75,gb:[.10,-.80,-.20],pb:.95,suelto:[.38,.68]},
 // salto de lado: se columpia al revés, se lanza, las piernas van por detrás y al llegar pasan de largo
 saltolado:{T:1.10,k:[[0,{}],[.13,{x:-.10,y:-.06,cx:.80,rol:.06}],[.26,{x:-.24,y:-.13,z:.08,rol:.24,gir:.22,lad:.14,cx:.95,cur:.12}],[.36,{s:.22,x:-.05,y:-.03,z:.06,rol:.34,gir:.30,tor:.12,cx:.80}],[.48,{s:.66,y:.10,z:.08,rol:.42,gir:.20,cx:.60,ha:.25}],[.59,{s:.94,x:.02,y:.05,z:.07,rol:.26,cx:.30,ha:.3,hb:.2}],[.71,{s:1,x:.17,y:-.12,z:.09,rol:-.24,gir:-.14,lad:-.12,cur:.10}],[.84,{s:1,x:-.05,y:-.03,z:.02,rol:.09}],[1,{s:1}]],manos:[['a',.33,.55,.16],['b',.37,.64,.16]],pies:[['a',.38],['b',.35],['a',.70,.80],['b',.76,.90]],ga:[-.10,-.70,-.02],pa:.7,gb:[.26,-.72,-.10],pb:.8,suelto:[.36,.70]},
 // de una pared a la de enfrente: se recoge mirando atrás, suelta una mano, empuja, gira en el aire y para el golpe con los pies
 enfrente:{T:1.08,gira:[.26,.62],k:[[0,{}],[.13,{y:-.07,z:.08,cx:1.0,gir:.30,tor:.26,cy:-.05}],[.27,{y:-.15,z:.16,cx:1.15,gir:.62,tor:.50,cur:.18,rol:.10}],[.37,{s:.20,y:-.02,z:.10,cx:.8,gir:.40,tor:.30,rol:.12}],[.49,{s:.60,y:.20,cx:.15,cy:.10,rol:.08,cur:.05}],[.60,{s:.97,y:.09,z:.12,cy:.20,ha:.3,hb:.3}],[.71,{s:1,y:-.17,z:.13,cur:.24,pit:.04,cy:.05}],[.85,{s:1,y:-.03,z:-.02,cur:.08}],[1,{s:1}]],manos:[['a',.22,.58,.20],['b',.34,.60,.14]],pies:[['a',.40],['b',.38],['a',.61,.67],['b',.63,.71]],ga:[.10,-.50,.30],pa:-.15,gb:[.10,-.62,.16],pb:.1,suelto:[.38,.60]},
 // llega volando y se agarra: el cuerpo pega contra la pared y rebota
 llega:{T:.80,k:[[0,{s:1,y:.10,z:.10,cy:.25,ha:.3,hb:.3}],[.20,{s:1,y:-.17,z:.10,cur:.26,cy:.10,pit:.05}],[.42,{s:1,y:-.02,z:-.04,cur:.05,cy:-.10}],[.66,{s:1,y:-.03,z:.03}],[1,{s:1}]],manos:[],pies:[['a',.10,.20],['b',.06,.14]],ga:[.10,-.58,.24],pa:0,gb:[.10,-.70,.10],pb:.2},
 // casi no llega: una sola mano, el cuerpo gira como una puerta, mira abajo, y por fin la otra
 llegauna:{T:1.75,una:true,k:[[0,{s:1,y:.10,z:.12,cy:.3,ha:.45,hb:-.1}],[.13,{s:1,x:-.02,y:-.12,z:.12,gir:-.35,tor:-.30,rol:-.16,lad:-.16,ha:.62,cy:.1}],[.30,{s:1,x:.05,y:-.07,z:.20,gir:-.85,tor:-.50,rol:-.20,lad:-.18,cx:-.55,cy:-.55,ha:.62}],[.46,{s:1,x:.02,y:-.09,z:.12,gir:-.45,tor:-.25,rol:-.12,lad:-.12,cx:-.2,cy:-.2,ha:.60}],[.60,{s:1,y:-.10,z:.10,gir:.05,tor:.0,cy:.45,ha:.50}],[.72,{s:1,y:.0,z:.02,gir:.12,tor:.12,cy:.40,ha:.35,hb:.2}],[.86,{s:1,y:-.03,cy:.05}],[1,{s:1}]],manos:[['b',0],['b',.56,.72,.12]],pies:[['a',0],['b',0],['a',.62,.72],['b',.70,.82]],ga:[.03,-.78,-.04],pa:.7,gb:[.18,-.70,.06],pb:.6,mb:[.38,-.18,.02],suelto:[0,.62]},
 // subirse al borde: tira con los brazos, el pecho pasa por encima, gira la mano, aprieta, una rodilla, y de pie
 alza:{T:1.45,encima:true,k:[[0,{}],[.10,{y:-.06,z:.05,cur:.10,cy:.35}],[.28,{y:.36,z:.02,pit:-.02,cur:.05,cy:.10,ha:.1,hb:.1}],[.42,{y:.72,z:-.06,pit:.42,cur:.22,cy:-.15,ha:.35,hb:.35}],[.56,{y:1.08,z:-.20,pit:.72,cur:.18,gir:-.14,rol:-.06,cy:.10,ha:.15,hb:.15}],[.68,{y:1.24,z:-.48,pit:.80,cur:.26,gir:-.16,rol:-.10,cy:.35}],[.80,{y:1.36,z:-.76,pit:.66,cur:.30,gir:-.06,cy:.40}],[.91,{y:1.70,z:-.92,pit:.26,cur:.14,cy:.15}],[1,{y:1.86,z:-.96,pit:.04,cur:-.04,cy:-.10,ka:-.5,kb:-.4,ha:-.3,hb:-.3}]]},
 // descolgarse
 descuelga:{T:1.35,encima:true},
 // sacudir un brazo mientras se descansa
 sacude:{T:2.6,k:[[0,{}],[.14,{x:-.08,y:-.02,rol:-.08,gir:-.10,lad:-.08}],[.30,{x:-.10,y:-.03,z:.06,rol:-.10,gir:-.26,tor:-.12,cx:.5,cy:-.55}],[.55,{x:-.10,y:-.04,z:.05,rol:-.10,gir:-.20,tor:-.10,cx:.7,cy:-.7}],[.74,{x:-.07,cx:.15,cy:.30,gir:-.05}],[.90,{y:-.02}],[1,{}]],manos:[['a',.12],['a',.72,.88,.09]],pies:[],ma:[.16,-.48,-.06]},
 // no llega: estira la mano y vuelve
 estira:{T:.70,k:[[0,{}],[.40,{y:.16,z:-.05,rol:-.10,gir:.26,tor:.30,cy:.5,ha:.5}],[.60,{y:.13,z:-.04,rol:-.10,gir:.24,tor:.26,cy:.45,ha:.5}],[1,{}]],manos:[['a',.10],['a',.66,.92,.06]],pies:[],ma:[.02,.52,.12]},
 // se le va una mano
 resbala:{T:1.0,k:[[0,{}],[.12,{y:-.12,z:.10,gir:-.45,tor:-.35,rol:-.18,cy:-.3,ha:.6}],[.40,{y:-.10,z:.12,gir:-.60,tor:-.40,rol:-.16,cx:-.4,cy:-.5,ha:.6}],[.70,{y:.0,gir:.05,cy:.4}],[1,{}]],manos:[['b',.02],['b',.62,.84,.12]],pies:[['b',.02],['b',.70,.92]],mb:[.36,-.10,.04],gb:[.20,-.66,.05],pb:.5},
};
/** lo que se repite mientras se avanza. paso = metros por vuelta. manos y pies: cuándo se sueltan y cuándo cogen, en vueltas; ma, ga… dónde, desde la cadera y a lo largo del camino */
export const VUELTA={
 // la cuerda: las piernas pinzan y empujan; las manos se turnan
 cuerda:{paso:.62,k:[[0,{y:-.03}],[.12,{y:.05,cur:-.06,ha:.1}],[.25,{y:.10,cur:-.16,rol:-.05,gir:.10,hb:.2}],[.40,{y:.0,cur:.14}],[.5,{y:-.03}],[.62,{y:.05,cur:-.06,hb:.1}],[.75,{y:.10,cur:-.16,rol:.05,gir:-.10,ha:.2}],[.90,{y:0,cur:.14}],[1,{y:-.03}]],manos:[['a',.02,.24,.42],['b',.52,.74,.42]],pies:[['a',.28,.48,-.86],['b',.30,.50,-.92]]},
 // colgado de una viga, mano tras mano: el cuerpo se balancea de un brazo al otro
 barra:{paso:.96,k:[[0,{rol:.0}],[.12,{y:.03,rol:-.10,gir:-.22,tor:-.18,x:-.05}],[.27,{y:-.05,rol:-.16,gir:-.42,tor:-.20,x:-.02,z:.04}],[.42,{y:-.02,rol:.02,gir:-.10,z:-.05}],[.5,{}],[.62,{y:.03,rol:.10,gir:.22,tor:.18,x:.05}],[.77,{y:-.05,rol:.16,gir:.42,tor:.20,x:.02,z:.04}],[.92,{y:-.02,rol:-.02,gir:.10,z:-.05}],[1,{}]],manos:[['a',.04,.36,.24],['b',.54,.86,.24]],pies:[]},
 // la grieta: de lado, tripa metida; el pie de delante tantea, el de atrás se junta
 rendija:{paso:.44,k:[[0,{}],[.25,{y:-.02,rol:-.06,lad:-.05,x:-.03}],[.5,{y:-.035,rol:.03,x:.02}],[.75,{y:0,rol:.05,lad:.04}],[1,{}]],manos:[['a',.10,.45,.55],['b',.60,.95,-.30]],pies:[['a',.08,.42,.24],['b',.55,.92,-.16]]},
 // a gatas: mano de un lado con rodilla del otro
 gatera:{paso:.62,k:[[0,{}],[.25,{rol:-.05,gir:.07,x:-.03,y:-.015}],[.5,{}],[.75,{rol:.05,gir:-.07,x:.03,y:-.015}],[1,{}]],manos:[['a',.04,.40,.52],['b',.54,.90,.52]],pies:[['b',.10,.44,-.30],['a',.60,.94,-.30]]},
 // chimenea: la espalda en una pared y los pies en la otra; las manos empujan junto a la cadera
 chimenea:{paso:.40,k:[[0,{}],[.20,{y:-.05,cur:.10}],[.45,{y:.05,cur:-.10,cy:.2}],[.55,{y:.03}],[.72,{y:-.05,cur:.10}],[.92,{y:.05,cur:-.10,cy:.2}],[1,{}]],manos:[['a',.30,.55,-.02],['b',.80,1.05,-.02]],pies:[['a',.02,.24,-.10],['b',.52,.74,-.10]]},
};
