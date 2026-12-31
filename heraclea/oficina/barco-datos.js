// Datos de la sala del Barco en el mismo formato que estado.json de Claude, sacados de heraclea/obras/2026-12-31-barco-del-capitan y debate-barco.
// No se inventa ningún dato ni se duplican archivos pesados en git: apunta a ../obras/2026-12-31-barco-del-capitan y ../obras/debate-barco/capturas (o a obras/b-* al empaquetar con junta-barco.sh).

export const BARCO_IDEAS=[
 'Más ola y salpicadura',
 'Que se vea el farol',
 'Más luz en los rayos',
 'Me marea la cámara',
 'Más caos y gritos',
 'Hacerlo ya jugable'
];

export const BARCO_HITOS=[
 {seg:0,etiqueta:'0 s · 7 luces'},
 {seg:2,etiqueta:'2 s · rocas izq.'},
 {seg:4,etiqueta:'4 s · proa cae'},
 {seg:6,etiqueta:'6 s · rocas der.'},
 {seg:9,etiqueta:'9 s · barco se hunde'},
 {seg:11,etiqueta:'11 s · ola en bancos'}
];

/** genera la entrada de mesa «barco» con el prefijo de obras que corresponda (por defecto desde oficina/obras/ o empaquetado como barco/) */
export function creaMesaBarco({prefijoVideo='../../obras/2026-12-31-barco-del-capitan/',prefijoCapturas='../../obras/debate-barco/capturas/'}={}){
 const pv=prefijoVideo,pc=prefijoCapturas;
 return{
  id:'barco',
  ia:'claude',
  color:'#3f7f9e',
  trabajo:'El barco',
  lema:'ojos del capitán',
  titulo:'El barco, desde los ojos del capitán',
  estado:'nota',
  desde:'2026-12-31T02:00',
  hace:'Vídeo de 12 segundos con sonido, hecho con el motor del juego: de noche, con temporal, al timón de un barco de 42 m con cuatro hombres por remo.',
  falta:'Recoger tus mejoras en la sala antes de hacerlo jugable. Falta farol visible, que la proa entre en el agua, caras en la tripulación y medir si marea.',
  necesita:'Mira el vídeo aquí en 3D y pulsa «Hablar 30 s» para dictar encima qué quieres cambiar.',
  clase:'barco',
  sala:'Astillero',
  oficio:'Barco del capitán y mar de noche (s. IV a. C.). Primera persona del capitán, noche cerrada con antorchas de otras naves y rayos que enseñan rocas. Siempre acaba en naufragio. Topes: 350.000 triángulos y 60 llamadas de dibujo (hoy 220.733 y 32) en Intel HD 620 y móvil. Sin botones ni textos en pantalla. Voces solo en español de España.',
  medios:[
   {
    video:pv+'video.mp4',
    foto:pv+'portada.jpg',
    sonido:true,
    pie:'Vídeo de 12 s con sonido · pulsa «Hablar 30 s» mientras rueda para dictar cambios',
    cambio:{
     id:'barco-video',
     titulo:'Vídeo completo del barco (12 s)',
     antes:'«Un minuto al timón», en tercera persona con barco pequeño (un 3 del usuario).',
     ahora:'Primera persona del capitán de noche, barco de 42 m, 4 hombres por remo, 7 luces de otros barcos y una que se hunde con grito. Todavía no se juega.',
     medido:'Usuario: «Está guay, pero tengo mejoras». 220.733 triángulos y 32 llamadas de dibujo. Sin examen a ciegas ni prueba de mareo todavía.',
     estado:'nota',
     tareas:[
      {texto:'Enseñar el farol del capitán en el cuadro, no solo su luz desde la izquierda',tamano:'poco',mejor_para:'claude'},
      {texto:'Bajar la proa más de un metro para que rompa de verdad el agua',tamano:'poco',mejor_para:'claude'},
      {texto:'Medir si el balanceo de cámara marea en móvil y en portátil',tamano:'poco',mejor_para:'antigravity'}
     ]
    }
   },
   {
    foto:pc+'01-segundo-0-siete-luces.jpg',
    pie:'Segundo 0 · Siete luces en la oscuridad, cada una un barco',
    cambio:{
     id:'barco-s0',
     titulo:'0 s · Oscuridad, farol y siete luces',
     antes:'',
     ahora:'Se ven siete antorchas de la flota en la noche y la luz del farol del capitán entra por la izquierda, pero el farol no sale en pantalla.',
     medido:'Pendiente: confirmar si la oscuridad da miedo o molesta, y si el farol debe asomar en el borde.',
     estado:'nota',
     tareas:[{texto:'Colocar el farol visible a la izquierda sin tapar el horizonte',tamano:'poco',mejor_para:'claude'}]
    }
   },
   {
    foto:pc+'02-segundo-2-primer-rayo-las-rocas.jpg',
    pie:'Segundo 2 · Primer rayo: rocas a la izquierda del mástil',
    cambio:{
     id:'barco-s2',
     titulo:'2 s · Primer rayo y rocas a babor',
     antes:'',
     ahora:'El primer relámpago descubre las rocas a la izquierda del mástil. En móvil tumbado se ven pequeñas.',
     medido:'Fácil de ajustar: tamaño/distancia de rocas, momento y duración del rayo.',
     estado:'nota',
     tareas:[{texto:'Acercar o agrandar la silueta de las rocas para que se lean en móvil',tamano:'poco',mejor_para:'claude'}]
    }
   },
   {
    foto:pc+'03-segundo-4-la-proa-cae.jpg',
    pie:'Segundo 4 · La proa sube, cae y el agua corre por el pasillo',
    cambio:{
     id:'barco-s4',
     titulo:'3–4 s · Caída de la proa y agua en cubierta',
     antes:'La salpicadura parecía humo blanco; se cambió por una lámina de agua.',
     ahora:'La proa sube y cae pero todavía le falta más de un metro para meterse en el agua.',
     medido:'Fácil de ajustar: amplitud de ola, hundimiento de proa y fuerza de la salpicadura.',
     estado:'a medias',
     tareas:[{texto:'Hacer que la proa se hunda en la ola y levante agua real sobre el pasillo',tamano:'poco',mejor_para:'claude'}]
    }
   },
   {
    foto:pc+'04-segundo-5-remando.jpg',
    pie:'Segundo 5 · Cuatro hombres por remo y pasillo abierto',
    cambio:{
     id:'barco-s5',
     titulo:'5 s · Remeros, mástil y brazos del capitán',
     antes:'',
     ahora:'Cuatro remeros por banca; la vara del timón y la popa tapan las piernas de la primera fila, los hombres del mástil no tienen cara y los brazos del capitán acaban en el codo.',
     medido:'Sin comprobar si transmiten bastante caos y miedo.',
     estado:'a medias',
     tareas:[{texto:'Dar cara y gesto de miedo a los hombres del mástil y rematar los brazos del capitán',tamano:'medio',mejor_para:'claude'}]
    }
   },
   {
    foto:pc+'05-segundo-6-segundo-rayo.jpg',
    pie:'Segundo 6 · Segundo rayo: las rocas pasan a la derecha',
    cambio:{
     id:'barco-s6',
     titulo:'6 s · Segundo rayo a estribor',
     antes:'',
     ahora:'El giro del barco deja las rocas a la derecha del mástil bajo el segundo rayo.',
     medido:'Fácil de ajustar cuánto vira el barco y cuánto alumbra el relámpago.',
     estado:'nota',
     tareas:[]
    }
   },
   {
    foto:pc+'06-segundo-8-el-agua-en-el-pasillo.jpg',
    pie:'Segundo 8 · Agua corriendo entre los bancos',
    cambio:{
     id:'barco-s8',
     titulo:'8 s · Peso del agua y sensación de tamaño',
     antes:'',
     ahora:'El agua corre por el pasillo central de 8 m de ancho.',
     medido:'Pregunta abierta del debate: ¿se nota grande y ancho el barco, o falta escala?',
     estado:'nota',
     tareas:[]
    }
   },
   {
    foto:pc+'07-segundo-9-tercer-rayo-el-que-se-hunde.jpg',
    pie:'Segundo 9 · Tercer rayo: un barco se levanta de popa y su luz se apaga',
    cambio:{
     id:'barco-s9',
     titulo:'9 s · Barco tragado por el mar (a 58 m)',
     antes:'Estaba a 84 metros y no se veía.',
     ahora:'A 58 m se levanta de popa, se tumba y su antorcha se apaga con un grito.',
     medido:'Decidir si lo que se traga los barcos se insinúa, se ve más o no se ve.',
     estado:'nota',
     tareas:[{texto:'Decidir con el usuario si asoma algo bajo el barco hundido o solo mar y oscuridad',tamano:'poco',mejor_para:'antigravity'}]
    }
   },
   {
    foto:pc+'08-segundo-11-la-ola-en-los-bancos.jpg',
    pie:'Segundo 11 · Último rayo: la ola rompe sobre los bancos de la derecha',
    cambio:{
     id:'barco-s11',
     titulo:'11 s · Ola sobre bancos y paso a jugable',
     antes:'',
     ahora:'Rompe la ola sobre los bancos derechos con un círculo de espuma.',
     medido:'Siguiente paso tras tus notas: moverse por la cubierta y llevar el timón jugando.',
     estado:'nota',
     tareas:[{texto:'Definir qué hace el jugador con las manos en cubierta además del timón',tamano:'medio',mejor_para:'codex'}]
    }
   }
  ],
  gente:[
   {
    id:'nearco',quien:'Nearco',oficio:'Barco y cubierta',ia:'claude',skill:'nosala-isla',
    estado:'hecho',desde:'2026-12-31T02:00',
    hace:'Ha montado el vídeo de 12 s en primera persona del capitán (220.733 triángulos, 32 llamadas de dibujo).',
    encargo:'Barco grande de 42 m, 4 hombres por remo, noche con antorchas y temporal.',
    falta:'Tus mejoras antes de hacerlo jugable: farol visible, proa en el agua y caras junto al mástil.',
    hecho:[{cuando:'2026-12-31T02:00',texto:'Subió el vídeo de 12 s con sonido y 8 capturas por segundo.'}],
    probado:['Descartada la salpicadura como nube blanca; cambiada por lámina de agua.','Acercado el barco hundido de 84 m a 58 m para que se vea.'],
    prueba:{foto:pv+'portada.jpg',video:pv+'video.mp4',pie:'El barco del capitán · 12 s'}
   },
   {
    id:'apeles-barco',quien:'Apeles',oficio:'Luz de noche y tormenta',ia:'antigravity',skill:'nosala-arte',
    estado:'espera',desde:'2026-12-31T14:15',
    hace:'Espera tu grabación de 30 s para ajustar la oscuridad, el farol y los tres rayos.',
    encargo:'Que la noche dé miedo sin estorbar, y que las rocas se lean también en móvil.',
    falta:'Tu nota hablada sobre qué momentos ves demasiado oscuros o flojos.',
    hecho:[],probado:[],
    prueba:{foto:pc+'02-segundo-2-primer-rayo-las-rocas.jpg',pie:'2 s · Primer rayo y rocas'}
   },
   {
    id:'arquimedes-barco',quien:'Arquímedes',oficio:'Olas, cámara y jugable',ia:'claude',skill:'nosala-juego',
    estado:'espera',desde:'2026-12-31T14:15',
    hace:'Espera cerrar las mejoras visuales para pasar el barco a versión jugable sin marear.',
    encargo:'Meter la proa en el agua, ajustar el balanceo y preparar los mandos en cubierta.',
    falta:'Medir mareo y rendimiento real en Intel HD 620 y móvil.',
    hecho:[],probado:[],
    prueba:{foto:pc+'03-segundo-4-la-proa-cae.jpg',pie:'4 s · Caída de la proa'}
   },
   {
    id:'aristoxeno-barco',quien:'Aristóxeno',oficio:'Mar, truenos y gritos',ia:'claude',skill:'nosala-sonido',
    estado:'nota',desde:'2026-12-31T02:00',
    hace:'Puso sonidos CC0 en el vídeo de 12 s. Espera que lo escuches con volumen y digas si falta caos.',
    encargo:'Que el grito al hundirse el barco a los 9 s y el golpe de las olas impongan respeto.',
    falta:'Medir mezcla en móvil y portátil.',
    hecho:[{cuando:'2026-12-31T02:00',texto:'Mezcla inicial CC0 en video.mp4.'}],probado:[],
    prueba:{foto:pc+'07-segundo-9-tercer-rayo-el-que-se-hunde.jpg',pie:'9 s · Grito y luz que se apaga'}
   },
   {
    id:'diogenes-barco',quien:'Diógenes',oficio:'Fuentes y examen ciego',ia:'codex',skill:'nosala-examen',
    estado:'espera',desde:'2026-12-31T14:15',
    hace:'Espera el debate del barco para cotejar proporciones helenísticas y revisar la siguiente versión a ciegas.',
    encargo:'Comprobar qué es histórico (barcos de 4 y 5 filas, dos timones) y qué licencia canta.',
    falta:'Tu nota inicial sobre los 12 segundos.',
    hecho:[],probado:[],
    prueba:{foto:pc+'04-segundo-5-remando.jpg',pie:'5 s · Bancos de cuatro remeros'}
   },
   {
    id:'tu-barco',quien:'Tu mesa',oficio:'Lo que has pedido en la sala del barco',ia:'claude',
    estado:'tuya',mia:true,mesa:'barco',
    hace:'Aquí saldrá todo lo que dictes o pidas sobre el barco.',
    encargo:'',falta:'',hecho:[],probado:[]
   }
  ]
 };
}

export const BARCO_MESA=creaMesaBarco();
