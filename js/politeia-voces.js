/* AQVILA · Politeia PN4: las voces de la ciudad. Datos puros, sin lógica (corre en Node y en el navegador).
   Un interlocutor por lugar de Atenas, 594 a.C.: nombre, papel, etiqueta (histórico | probable | licencia de juego), fuente y frases cortas (≤ 12 palabras).
   `saludo`: lo que dice al llegar Solón, según el estado de la polis. `reaccion`: lo que dice tras decidir.
   Sin Partenón ni moneda en 594. Ver gobierno/historia/PN4-personajes.md. */
(function (root) {
  'use strict';
  const LJ = 'licencia de juego';
  const LUGARES = {
    asamblea: { nombre: 'Heraldo de la asamblea', papel: 'pregonero que abre la asamblea', etiqueta: LJ, real: false,
      fuente: 'Invención del juego (nombre inventado); la asamblea reunida en el ágora antes de 508 es licencia de juego (PL9-diseno §2.3)',
      saludo: {
        defecto: ['El pueblo espera tu palabra, arconte.', 'La asamblea está reunida. ¿Qué propones?'],
        hambre: ['El pueblo tiene hambre y no calla.', 'Piden pan, arconte, antes que discursos.'],
        deudas: ['Los deudores llenan la colina. Quieren oírte.', 'Hay campesinos que ya no tienen tierra.'],
        contento: ['La asamblea está en paz. Aprovéchala.', 'Hoy se te escucha con buen ánimo.'],
        invierno: ['Hace frío, pero la asamblea no se vacía.'],
        frio: ['Los de la Costa murmuran. Cuidado, arconte.'],
        fin: ['Tu tiempo ha pasado, arconte. Que Atenas te recuerde.']
      },
      reaccion: { aprobado: ['¡Aprobado! Que el pregón la proclame.', 'La ley pasa. El pueblo aplaude.'], rechazado: ['No ha pasado. Faltan votos.', 'La asamblea la rechaza, arconte.'],
        gracias: ['Así se hará, arconte.', 'Se pregonará hoy mismo.'], ahoraNo: ['Cuando quieras, arconte.'], cerrar: ['Hasta la próxima asamblea.'] } },
    consejo: { nombre: 'Consejero de los Cuatrocientos', papel: 'miembro del Consejo que prepara los asuntos', etiqueta: LJ, real: false,
      fuente: 'Aristóteles, Const. Aten. 8.4 (el Consejo de los Cuatrocientos, atribuido a Solón); el consejero es inventado',
      saludo: {
        defecto: ['El Consejo ha estudiado los asuntos de hoy.', 'Tenemos asuntos que decidir, arconte.'],
        hambre: ['Los graneros bajan. El Consejo está inquieto.', 'Sin grano no hay orden, arconte.'],
        deudas: ['Las deudas amenazan a media ciudad.', 'Los acreedores presionan al Consejo cada día.'],
        contento: ['La ciudad está tranquila. El Consejo, también.'],
        invierno: ['El invierno frena todo, menos las deudas.'],
        frio: ['Hay consejeros que ya no te apoyan.'],
        fin: ['El Consejo agradece tus servicios, arconte.']
      },
      reaccion: { aprobado: ['Queda decidido.', 'El Consejo lo anotará.'], rechazado: ['No hay mayoría, arconte.'], gracias: ['Lo ejecutaremos, arconte.', 'Así consta en el acta.'], ahoraNo: ['El Consejo espera.'], cerrar: ['Descansa, arconte.'] } },
    agora: { nombre: 'Mercader del ágora', papel: 'comerciante de un puesto', etiqueta: LJ, real: false,
      fuente: 'Invención del juego (nombre inventado); el mercado del ágora es tipo de época',
      saludo: {
        defecto: ['Buen día, arconte. Hoy se vende bien.', 'Pasa, mira. El género es de primera.'],
        hambre: ['No queda grano. Los puestos están vacíos.', 'Sin pan no hay mercado, arconte.'],
        deudas: ['Nadie compra: todos deben a alguien.'],
        contento: ['El ágora bulle, arconte. Da gusto.'],
        invierno: ['Con el puerto cerrado, todo sube de precio.'],
        frio: ['Los mercaderes de la Costa están descontentos.'],
        fin: ['Atenas te recordará, arconte.']
      },
      reaccion: { aprobado: ['Bien visto, arconte.'], rechazado: ['Una pena, arconte.'], gracias: ['Trato hecho, arconte.', 'El mercado te lo agradece.'], ahoraNo: ['Aquí estaré, arconte.'], cerrar: ['Buenas noches, arconte.'] } },
    nobles: { nombre: 'Megacles', papel: 'alcmeónida, cabeza de las casas de la Costa', etiqueta: 'probable', real: true,
      fuente: 'Heródoto 1.59–61 (los alcmeónidas y la Costa); en 594 su presencia es probable, no segura',
      saludo: {
        defecto: ['Hace tiempo que nadie nos invita a cenar.', 'Los nobles te observamos, Solón.'],
        hambre: ['Mis graneros no son los de la ciudad, Solón.', 'El hambre te cuesta apoyos entre nosotros.'],
        deudas: ['Nuestros deudores deben a Atenas, no a ti.', 'Cancelar deudas nos cuesta caro, Solón.'],
        contento: ['La ciudad prospera. Quizá sigas teniendo amigos.'],
        invierno: ['Nada llega por mar en invierno. Paciencia.'],
        frio: ['Ya no eres bienvenido en esta casa.', 'Habla con otros, Solón. Aquí no.'],
        fin: ['Los alcmeónidas recordarán lo que hiciste.']
      },
      reaccion: { aprobado: ['Los del Caballo lo recordarán.'], rechazado: ['No esperes mucho de nosotros.'], gracias: ['Los alcmeónidas no olvidan favores.', 'Está bien. Te debemos una.'], frio: ['Lo tomaremos en cuenta. Quizá.'], ahoraNo: ['Como quieras, Solón.'], cerrar: ['Vuelve cuando quieras.'] } },
    santuario: { nombre: 'Sacerdote de Atenea', papel: 'sacerdote del santuario de la colina', etiqueta: LJ, real: false,
      fuente: 'Invención del juego (nombre inventado); el culto a Atenea en la colina es probable (Heródoto 5.77)',
      saludo: {
        defecto: ['Que la diosa te guarde, Solón.', 'Atenea vela por la ciudad, arconte.'],
        hambre: ['Los dioses ven el hambre. Ofréceles algo.'],
        deudas: ['La diosa no ampara a quien arruina a otros.'],
        contento: ['La diosa sonríe a Atenas hoy.'],
        invierno: ['El invierno es tiempo de rezar y esperar.'],
        frio: ['Hasta los dioses oyen quejas contra ti.'],
        fin: ['Que Atenea te acompañe en el último camino.']
      },
      reaccion: { aprobado: ['La diosa lo ha visto.'], rechazado: ['Los dioses callan, arconte.'], gracias: ['Se hará la ofrenda, arconte.', 'Que Atenea te lo premie.'], ahoraNo: ['Que los dioses te acompañen.'], cerrar: ['Que descanses bajo su mirada.'] } },
    casa: { nombre: 'Tu esposa', papel: 'la mujer de tu casa', etiqueta: LJ, real: false,
      fuente: 'Invención del juego: la esposa de Solón no consta en las fuentes; sin nombre propio',
      saludo: {
        defecto: ['Estás cansado. ¿Cerramos el día?', 'Bienvenido a casa, Solón.'],
        hambre: ['En la despensa queda poco. Piensa en ello.'],
        deudas: ['Hasta aquí llegan las quejas de los deudores.'],
        contento: ['Me alegra verte tranquilo, Solón.'],
        invierno: ['Hace frío. Siéntate junto al fuego.'],
        frio: ['Hay familias que ya no nos saludan.'],
        fin: ['Siempre estaré a tu lado, Solón.']
      },
      reaccion: { aprobado: ['Bien hecho, Solón.'], rechazado: ['Otra vez será, Solón.'], gracias: ['Confío en ti, Solón.', 'Haz lo que creas justo.'], ahoraNo: ['Aquí te espero.'], cerrar: ['Descansa. Mañana será otro día.'] } },
    puerto: { nombre: 'Armador del Falero', papel: 'dueño de naves del puerto antiguo', etiqueta: LJ, real: false,
      fuente: 'Invención del juego (nombre inventado); el Falero como puerto de Atenas antes del Pireo: Heródoto 6.116',
      saludo: {
        defecto: ['Las naves esperan órdenes, arconte.', 'El mar da y quita, arconte.'],
        hambre: ['Hay grano en el Ponto, si hay plata.', 'Traeré pan si me das naves.'],
        deudas: ['Hasta los marineros deben al prestamista.'],
        contento: ['Buen viento y buen comercio, arconte.'],
        invierno: ['Con el mar cerrado, las naves duermen.'],
        frio: ['La Costa ya no te tiene por amigo.'],
        fin: ['Buen viento, arconte. Siempre.']
      },
      reaccion: { aprobado: ['Zarparemos en cuanto amaine.'], rechazado: ['Sin esa ley, nada cambia.'], gracias: ['Trato hecho, arconte.', 'Las naves estarán listas.'], ahoraNo: ['Aquí estaremos.'], cerrar: ['Buen descanso, arconte.'] } },
    puerta: { nombre: 'Campesino endeudado', papel: 'hectémoro, que paga la sexta parte de su cosecha', etiqueta: LJ, real: false,
      fuente: 'Aristóteles, Const. Aten. 2 (los hectémoros y las deudas); el campesino es inventado',
      saludo: {
        defecto: ['Arconte, mi tierra tiene piedras de deuda.', 'Pago la sexta parte y aún debo.'],
        hambre: ['Mis hijos llevan días sin pan.', 'La cosecha fue mala. Ayúdanos, arconte.'],
        deudas: ['Me han quitado el campo. Ayúdame, Solón.', 'Los acreedores pueden hacerme esclavo, arconte.'],
        contento: ['Algo ha mejorado, arconte. Gracias.'],
        invierno: ['El campo duerme. Nosotros, no.'],
        frio: ['Se dice que ya no mandas, arconte.'],
        fin: ['Que los dioses te paguen, Solón.']
      },
      reaccion: { aprobado: ['Que los dioses te bendigan.'], rechazado: ['Seguiremos esperando, arconte.'], gracias: ['Gracias, arconte.'], ahoraNo: ['Que los dioses te acompañen.'], cerrar: ['Vuelve pronto.'] } }
  };
  /* Qué lugar de la ciudad atiende cada `lugar` del motor (los demás coinciden). */
  const LUGAR_MOTOR = { 'ágora': 'agora', casas: 'nobles' };
  const VOCES = { LUGARES, LUGAR_MOTOR };
  if (typeof module !== 'undefined' && module.exports) module.exports = VOCES; else root.POLITEIA_VOCES = VOCES;
})(typeof self !== 'undefined' ? self : this);
