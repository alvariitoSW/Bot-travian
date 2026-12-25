// Archivo de la campaña romana del propio proyecto. Selección de datos de
// js/data.js (f0316029, v219). Sin motor, órdenes ni estado de esa campaña.
const analesRoma=[
  {"nombre":"La primera obra de teatro","fecha":240,"texto":"En 240 a.C. Livio Andrónico estrenó en Roma la primera obra en latín. Los romanos contaban desde ese año la historia de su literatura.","fuente":"Cicerón, Bruto 72–73","duda":false},
  {"nombre":"Cerdeña, sin dueño","fecha":238,"texto":"En 238 a.C. Roma se quedó con Cerdeña y exigió a Cartago 1.200 talentos más. Polibio lo llama una injusticia, y una de las causas de la guerra de Aníbal.","fuente":"Polibio 1.88, 3.10 y 3.28","duda":false},
  {"nombre":"Las puertas de Jano","fecha":235,"texto":"El cónsul Tito Manlio las cerró en 235 a.C. Varrón dice que se abrieron ese mismo año. No volvieron a cerrarse hasta Augusto, dos siglos después.","fuente":"Varrón, La lengua latina 5.165; Livio 1.19","duda":false},
  {"nombre":"Los piratas de la reina Teuta","fecha":230,"texto":"En 229 a.C. Roma mandó 200 barcos. Teuta se rindió al año siguiente y aceptó pagar tributo.","fuente":"Polibio 2.8 y 2.11–12","duda":false},
  {"nombre":"Un circo para la plebe","fecha":220,"texto":"Flaminio fue censor en 220 a.C. y dejó el circo y la vía Flaminia, que aún hoy sale de Roma hacia el norte. Hoy se cree que el circo era más una plaza que un estadio con gradas.","fuente":"Livio, Períocas 20; Varrón, La lengua latina 5.154; Wiseman, «The Circus Flaminius» (1974)","duda":false},
  {"nombre":"Los cautivos de Cannas","fecha":216,"texto":"El Senado se negó. Eran ocho mil, según Polibio, y pedían tres minas por cada uno. Quería que sus soldados supieran que solo quedaba vencer o morir.","fuente":"Polibio 6.58; Livio 22.58–61","duda":false},
  {"nombre":"La piedra negra de Asia","fecha":205,"texto":"La piedra llegó en 204 a.C. Escipión Nasica y las matronas fueron a Ostia a recibirla. El templo del Palatino se dedicó en 191.","fuente":"Livio 29.10–14 y 36.36; lo del color, Arnobio 7.49","duda":false},
  {"nombre":"Lo que Roma debe a los suyos","fecha":200,"texto":"En 200 a.C. el Senado les dio a elegir tierras públicas a menos de cincuenta millas de Roma, casi sin renta.","fuente":"Livio 31.13","duda":false},
  {"nombre":"La libertad de los griegos","fecha":196,"texto":"Flaminino hizo leer en 196 a.C. que los griegos eran libres. El grito fue tal, cuenta Plutarco, que cayeron unos cuervos que volaban por encima.","fuente":"Polibio 18.46; Livio 33.32–33; Plutarco, Flaminino 10","duda":false},
  {"nombre":"Un puerto a la medida de Roma","fecha":193,"texto":"Los ediles de 193 a.C. hicieron el pórtico y el muelle. En 174 los censores empedraron la explanada. Fue el puerto fluvial de Roma durante siglos.","fuente":"Livio 35.10 y 41.27","duda":false},
  {"nombre":"El oro de Asia","fecha":187,"texto":"En 187 a.C. el Senado mandó devolver el tributo con el dinero de ese triunfo. Livio cree que con aquel ejército entró el lujo en Roma.","fuente":"Livio 39.6–7","duda":false},
  {"nombre":"La censura de Catón","fecha":184,"texto":"Catón hizo las dos cosas en 184 a.C. También sacó a siete hombres del Senado, y levantó la basílica Porcia.","fuente":"Livio 39.42–44; Plutarco, Catón el Viejo 17–19","duda":false},
  {"nombre":"Un puente con pilares de piedra","fecha":179,"texto":"Los pilares son de 179 a.C.; los arcos llegaron en 142. De ese puente, rehecho muchas veces, queda un arco en medio del río. Los romanos lo llaman Ponte Rotto, el puente roto.","fuente":"Livio 40.51","duda":false},
  {"nombre":"La peste","fecha":174,"texto":"Livio cuenta que en 174 a.C. los cuerpos de los esclavos quedaban sin enterrar en las calles. A los cónsules les costó mucho completar la leva.","fuente":"Livio 41.21","duda":false},
  {"nombre":"Tres filósofos en Roma","fecha":155,"texto":"En 155 a.C. Catón pidió al Senado que resolviera su asunto cuanto antes, y que se volvieran a sus escuelas. Los dos discursos sobre la justicia los cuentan autores muy posteriores, y hoy se duda de ellos.","fuente":"Plutarco, Catón el Viejo 22; los discursos, Lactancio, Instituciones divinas 5.14–15","duda":false},
  {"nombre":"El teatro de piedra","fecha":154,"texto":"Se derribó casi acabado, hacia 151 a.C. Durante un tiempo los juegos se vieron de pie, y Roma no tuvo teatro de piedra hasta el de Pompeyo, en 55 a.C.","fuente":"Livio, Períocas 48","duda":false},
  {"nombre":"Nadie quiere ir a Hispania","fecha":151,"texto":"En 151 a.C. los tribunos encarcelaron a los dos cónsules. Entonces Escipión Emiliano, con unos 34 años, se ofreció a ir, y a otros les dio vergüenza quedarse.","fuente":"Livio, Períocas 48; Polibio 35.4","duda":false},
  {"nombre":"Circo Flaminio","fecha":220,"texto":"","fuente":"Livio, Períocas 20","duda":false},
  {"nombre":"Templo de la Gran Madre","fecha":204,"texto":"","fuente":"Livio 36.36: contratado en 204, dedicado en 191","duda":false},
  {"nombre":"Emporio del Tíber","fecha":193,"texto":"","fuente":"Livio 35.10","duda":false},
  {"nombre":"Cloacas nuevas","fecha":184,"texto":"","fuente":"Livio 39.44","duda":false},
  {"nombre":"Puente Emilio","fecha":179,"texto":"","fuente":"Livio 40.51: pilares en 179, arcos en 142","duda":false},
  {"nombre":"Teatro de piedra","fecha":154,"texto":"","fuente":"Livio, Períocas 48","duda":false},
  {"nombre":"Templo de Honor y Virtud","fecha":205,"texto":"","fuente":"Livio 27.25 y 29.11: Marcelo lo prometió en 222 y su hijo lo dedicó en 205","duda":false},
  {"nombre":"Vía Emilia","fecha":187,"texto":"","fuente":"Livio 39.2","duda":false},
  {"nombre":"Basílica Emilia","fecha":179,"texto":"","fuente":"Livio 40.51; el nombre, Varrón, La lengua latina 6.4","duda":false},
  {"nombre":"Pórtico de Octavio","fecha":167,"texto":"","fuente":"Plinio, Historia natural 34.13; Veleyo 2.1. Octavio celebró su triunfo naval en 167; el año exacto de la obra no se sabe","duda":true}
];
function archivoPolis(){
  const bloque=(titulo,filas)=>'<section class="cajaLonja"><h3>'+titulo+'</h3>'+filas.map(f=>'<details><summary>'+f.fecha+' a. C. · '+html(f.nombre)+'</summary>'+
    (f.texto?'<p>'+html(f.texto)+'</p>':'')+'<small>'+(f.duda?'Fecha probable · ':'')+html(f.fuente)+'</small></details>').join('')+'</section>';
  return '<p>Estos antecedentes pertenecen a la campaña romana de AQVILA. Sus fechas y referencias proceden de su archivo. Las decisiones de tu Calípolis son ficticias.</p><div class="dosLonja">'+bloque('Decisiones de Roma',analesRoma.filter(f=>f.texto))+bloque('Obras de Roma',analesRoma.filter(f=>!f.texto))+'</div>';
}
