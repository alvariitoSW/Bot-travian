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
 sube:{T:.68,k:[[0,{}],[.16,{y:-.09,z:.06,cur:.13,cy:.30,x:-.03}],[.40,{s:.30,x:-.09,y:-.01,z:-.03,rol:-.14,gir:.32,tor:.28,lad:-.16,cx:.18,cy:.36,ha:.44,ka:.28}],[.56,{s:.58,x:-.05,y:.03,z:-.06,rol:-.08,gir:.22,tor:.10,lad:-.10,cy:.22,ha:.30}],[.78,{s:.98,x:.05,y:.06,z:-.04,rol:.08,gir:-.16,tor:-.14,lad:.08,cx:-.10,cy:.20,hb:.32}],[.90,{s:1.03,x:.01,y:-.05,z:.03,cur:.08}],[1,{s:1}]],manos:[['a',.16,.40,.11],['b',.54,.78,.13]],pies:[['a',.34,.56],['b',.62,.88]]},
 // de lado: el cuerpo se va como un péndulo y la mano de atrás llega cruzando por delante del pecho
 lado:{T:.60,k:[[0,{}],[.16,{x:-.06,y:-.04,cx:.58,gir:.12}],[.42,{s:.36,x:.03,y:-.06,z:-.02,rol:.12,gir:.22,tor:.20,lad:.12,cx:.62,ha:.24}],[.64,{s:.82,y:-.09,z:.04,rol:-.12,gir:-.06,lad:-.10,cx:.35}],[.82,{s:1.08,y:-.04,rol:-.14,lad:-.06,cx:.12}],[1,{s:1}]],manos:[['a',.10,.36,.10],['b',.48,.74,.11]],pies:[['a',.28,.50],['b',.58,.82]]},
 // hacia abajo: primero los pies, luego una mano, y el cuerpo se deja caer frenando
 baja:{T:.68,k:[[0,{}],[.20,{s:.18,z:.10,cy:-.78,cx:.35,cur:.20,x:.03}],[.46,{s:.55,z:.07,x:.05,rol:.09,gir:.14,cy:-.62,cx:.30,lad:.10}],[.70,{s:.94,y:-.07,z:.03,rol:-.09,cy:-.20,gir:-.08}],[.86,{s:1.05,y:-.05}],[1,{s:1}]],manos:[['a',.24,.48,.09],['b',.56,.78,.10]],pies:[['a',.04,.28],['b',.32,.54]]},
 // salto hacia arriba: se agacha contra la pared, empuja con piernas, vuela y absorbe el tirón con peso real
 salto:{T:.88,k:[[0,{}],[.14,{y:-.12,z:.12,cur:.20,cy:.52}],[.27,{y:-.28,z:.19,pit:.08,cur:.30,cy:.66,ka:.40,kb:.34}],[.36,{s:.24,y:-.04,z:.05,pit:-.03,cur:-.06,cy:.62,ha:.22,hb:.22}],[.47,{s:.74,y:.08,z:.04,pit:-.09,cur:-.12,cy:.46,ha:.44,hb:.44}],[.58,{s:1.02,y:.11,z:.06,cy:.30,ha:.44,hb:.44}],[.71,{s:1,y:-.22,z:.16,pit:-.12,cur:.18,cy:.12,rol:-.07}],[.85,{s:1,y:-.05,z:-.01,cur:.12,cy:.05}],[1,{s:1}]],manos:[['a',.33,.55,.17],['b',.36,.60,.18]],pies:[['a',.39],['b',.36],['b',.66,.75],['a',.73,.85]],ga:[.07,-.72,-.06],pa:.78,gb:[.10,-.82,-.22],pb:.98,suelto:[.37,.68]},
 // salto de lado: se columpia al revés, se lanza, las piernas van por detrás y al llegar absorbe el péndulo
 saltolado:{T:.94,k:[[0,{}],[.13,{x:-.12,y:-.07,cx:.84,rol:.08}],[.26,{x:-.28,y:-.15,z:.09,rol:.28,gir:.24,lad:.16,cx:.98,cur:.15}],[.36,{s:.22,x:-.05,y:-.03,z:.06,rol:.36,gir:.32,tor:.14,cx:.82}],[.48,{s:.66,y:.12,z:.08,rol:.45,gir:.22,cx:.60,ha:.28}],[.59,{s:.94,x:.02,y:.06,z:.07,rol:.28,cx:.30,ha:.32,hb:.22}],[.72,{s:1,x:.21,y:-.17,z:.12,rol:-.28,gir:-.18,lad:-.15,cur:.14}],[.85,{s:1,x:-.06,y:-.04,z:.02,rol:.10}],[1,{s:1}]],manos:[['a',.32,.54,.17],['b',.36,.63,.17]],pies:[['a',.37],['b',.34],['a',.70,.80],['b',.76,.90]],ga:[-.10,-.72,-.02],pa:.72,gb:[.28,-.74,-.12],pb:.82,suelto:[.35,.70]},
 // de una pared a la de enfrente: se recoge mirando atrás, empuja, gira en el aire y amortigua con piernas y pecho
 enfrente:{T:.94,gira:[.25,.60],k:[[0,{}],[.13,{y:-.09,z:.09,cx:1.05,gir:.32,tor:.28,cy:-.05}],[.27,{y:-.19,z:.18,cx:1.18,gir:.66,tor:.54,cur:.22,rol:.12}],[.37,{s:.20,y:-.02,z:.10,cx:.82,gir:.42,tor:.30,rol:.14}],[.49,{s:.60,y:.24,cx:.15,cy:.10,rol:.09,cur:.06}],[.60,{s:.97,y:.10,z:.13,cy:.20,ha:.34,hb:.34}],[.72,{s:1,y:-.23,z:.16,cur:.30,pit:.06,cy:.04}],[.86,{s:1,y:-.04,z:-.02,cur:.09}],[1,{s:1}]],manos:[['a',.22,.57,.21],['b',.33,.59,.15]],pies:[['a',.39],['b',.37],['a',.61,.68],['b',.63,.72]],ga:[.10,-.52,.32],pa:-.15,gb:[.10,-.64,.18],pb:.1,suelto:[.37,.60]},
 // llega volando y se agarra: fuerte tirón de peso y rebote elástico
 llega:{T:.72,k:[[0,{s:1,y:.12,z:.12,cy:.26,ha:.34,hb:.34}],[.21,{s:1,y:-.23,z:.13,cur:.32,cy:.08,pit:.07}],[.44,{s:1,y:-.03,z:-.04,cur:.06,cy:-.10}],[.68,{s:1,y:-.04,z:.03}],[1,{s:1}]],manos:[],pies:[['a',.10,.20],['b',.06,.14]],ga:[.10,-.60,.26],pa:0,gb:[.10,-.72,.12],pb:.2},
 // casi no llega: una sola mano, el cuerpo gira como una puerta, mira abajo, y por fin la otra
 llegauna:{T:1.58,una:true,k:[[0,{s:1,y:.10,z:.12,cy:.3,ha:.45,hb:-.1}],[.13,{s:1,x:-.02,y:-.15,z:.14,gir:-.38,tor:-.32,rol:-.18,lad:-.18,ha:.64,cy:.1}],[.30,{s:1,x:.05,y:-.09,z:.22,gir:-.88,tor:-.52,rol:-.22,lad:-.20,cx:-.55,cy:-.55,ha:.64}],[.46,{s:1,x:.02,y:-.10,z:.12,gir:-.45,tor:-.25,rol:-.12,lad:-.12,cx:-.2,cy:-.2,ha:.60}],[.60,{s:1,y:-.10,z:.10,gir:.05,tor:.0,cy:.45,ha:.50}],[.72,{s:1,y:.0,z:.02,gir:.12,tor:.12,cy:.40,ha:.35,hb:.2}],[.86,{s:1,y:-.03,cy:.05}],[1,{s:1}]],manos:[['b',0],['b',.56,.72,.12]],pies:[['a',0],['b',0],['a',.62,.72],['b',.70,.82]],ga:[.03,-.78,-.04],pa:.7,gb:[.18,-.70,.06],pb:.6,mb:[.38,-.18,.02],suelto:[0,.62]},
 // subirse al borde: ágil y con peso de brazos
 alza:{T:1.22,encima:true,k:[[0,{}],[.10,{y:-.08,z:.06,cur:.12,cy:.35}],[.28,{y:.36,z:.02,pit:-.02,cur:.05,cy:.10,ha:.1,hb:.1}],[.42,{y:.72,z:-.06,pit:.42,cur:.22,cy:-.15,ha:.35,hb:.35}],[.56,{y:1.08,z:-.20,pit:.72,cur:.18,gir:-.14,rol:-.06,cy:.10,ha:.15,hb:.15}],[.68,{y:1.24,z:-.48,pit:.80,cur:.26,gir:-.16,rol:-.10,cy:.35}],[.80,{y:1.36,z:-.76,pit:.66,cur:.30,gir:-.06,cy:.40}],[.91,{y:1.70,z:-.92,pit:.26,cur:.14,cy:.15}],[1,{y:1.86,z:-.96,pit:.04,cur:-.04,cy:-.10,ka:-.5,kb:-.4,ha:-.3,hb:-.3}]]},
 // descolgarse
 descuelga:{T:1.12,encima:true},
 // sacudir un brazo mientras se descansa
 sacude:{T:2.4,k:[[0,{}],[.14,{x:-.08,y:-.02,rol:-.08,gir:-.10,lad:-.08}],[.30,{x:-.10,y:-.03,z:.06,rol:-.10,gir:-.26,tor:-.12,cx:.5,cy:-.55}],[.55,{x:-.10,y:-.04,z:.05,rol:-.10,gir:-.20,tor:-.10,cx:.7,cy:-.7}],[.74,{x:-.07,cx:.15,cy:.30,gir:-.05}],[.90,{y:-.02}],[1,{}]],manos:[['a',.12],['a',.72,.88,.09]],pies:[],ma:[.16,-.48,-.06]},
 // no llega: estira la mano y vuelve
 estira:{T:.62,k:[[0,{}],[.40,{y:.18,z:-.06,rol:-.11,gir:.28,tor:.32,cy:.52,ha:.54}],[.60,{y:.14,z:-.04,rol:-.10,gir:.24,tor:.26,cy:.45,ha:.5}],[1,{}]],manos:[['a',.10],['a',.66,.92,.06]],pies:[],ma:[.02,.55,.14]},
 // se le va una mano
 resbala:{T:.90,k:[[0,{}],[.12,{y:-.15,z:.12,gir:-.48,tor:-.36,rol:-.20,cy:-.3,ha:.62}],[.40,{y:-.12,z:.14,gir:-.62,tor:-.42,rol:-.18,cx:-.4,cy:-.5,ha:.62}],[.70,{y:.0,gir:.05,cy:.4}],[1,{}]],manos:[['b',.02],['b',.62,.84,.12]],pies:[['b',.02],['b',.70,.92]],mb:[.36,-.10,.04],gb:[.20,-.66,.05],pb:.5},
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
