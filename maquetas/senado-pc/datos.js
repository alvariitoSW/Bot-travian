export default {
 "sb": {
  "bandos": [
   {
    "id": "ter",
    "n": "Terratenientes",
    "fam": "Fabios",
    "col": "#8FAE5A",
    "escanos": 14,
    "humor": 72,
    "pide": "Una granja",
    "activo": true,
    "falta": "",
    "gusta": "grano de sobra, granjas, pocas levas",
    "mania": "ver obras nuevas cada estaciÃ³n",
    "motivos": [
     {
      "t": "El grano sobra en tus graneros",
      "d": 2
     }
    ]
   },
   {
    "id": "mer",
    "n": "Mercaderes",
    "fam": "Emilios",
    "col": "#5AA6C4",
    "escanos": 9,
    "humor": 48,
    "pide": "Denarios por encima de 800",
    "activo": true,
    "falta": "",
    "gusta": "rutas, mercados y puertos",
    "mania": "los templos",
    "motivos": [
     {
      "t": "No hay rutas de comercio",
      "d": -2
     }
    ]
   },
   {
    "id": "mil",
    "n": "Militares",
    "fam": "Escipiones",
    "col": "#D0443A",
    "escanos": 4,
    "humor": 18,
    "pide": "GuarniciÃ³n de 300 hombres",
    "activo": true,
    "falta": "",
    "gusta": "victorias, cuarteles y levas",
    "mania": "que sobre el grano",
    "motivos": [
     {
      "t": "Pocos hombres en armas",
      "d": -2
     }
    ]
   },
   {
    "id": "sac",
    "n": "Sacerdotes",
    "fam": "Valerios",
    "col": "#C9A24A",
    "escanos": 0,
    "humor": null,
    "pide": "",
    "activo": false,
    "falta": "Entran con 2 niveles de templo entre tus ciudades",
    "gusta": "templos y paz",
    "mania": "",
    "motivos": []
   },
   {
    "id": "ita",
    "n": "ItÃ¡licos",
    "fam": "Fulvios",
    "col": "#9B7BC4",
    "escanos": 0,
    "humor": null,
    "pide": "",
    "activo": false,
    "falta": "Entran con 4 ciudades tuyas en Italia",
    "gusta": "ciudadanÃ­a y pocas levas en Italia",
    "mania": "",
    "motivos": []
   },
   {
    "id": "pro",
    "n": "Provinciales",
    "fam": "Claudios",
    "col": "#D98A3D",
    "escanos": 0,
    "humor": null,
    "pide": "",
    "activo": false,
    "falta": "Entran con tu primera ciudad fuera de Italia",
    "gusta": "conquistas fuera de Italia",
    "mania": "",
    "motivos": []
   },
   {
    "id": "pue",
    "n": "Pueblo",
    "fam": "Sempronios",
    "col": "#B5654E",
    "escanos": 0,
    "humor": null,
    "pide": "",
    "activo": false,
    "falta": "Entran con 1500 plebeyos entre tus ciudades",
    "gusta": "pan barato, impuestos bajos y juegos",
    "mania": "",
    "motivos": []
   }
  ],
  "total": 30,
  "mayoria": 16,
  "familia": 3,
  "gloria": 0,
  "victorias": 0,
  "poder": {
   "pct": 57,
   "id": "fuerte",
   "desde": 0.4,
   "n": "Casa fuerte",
   "saber": 1.03,
   "imp": 1.03,
   "mor": 1
  }
 },
 "fama": {
  "i": 1,
  "puntos": 2,
  "sig": 5,
  "n": "Ciudad del Lacio",
  "desde": 0,
  "trib": 0,
  "edictos": 2,
  "paga": 1,
  "humor": 0
 },
 "FAMA": [
  {
   "n": "Ciudad del Lacio",
   "desde": 0,
   "trib": 0,
   "edictos": 2,
   "paga": 1,
   "humor": 0
  },
  {
   "n": "Cabeza del Lacio",
   "desde": 5,
   "trib": 0,
   "edictos": 3,
   "paga": 1,
   "humor": 0
  },
  {
   "n": "SeÃ±ora de Italia",
   "desde": 9,
   "trib": 1,
   "edictos": 4,
   "paga": 1.06,
   "humor": -1
  },
  {
   "n": "Potencia del mar",
   "desde": 14,
   "trib": 1,
   "edictos": 5,
   "paga": 1.1,
   "humor": -1
  },
  {
   "n": "Rival de los reyes",
   "desde": 20,
   "trib": 2,
   "edictos": 7,
   "paga": 1.15,
   "humor": -2
  },
  {
   "n": "DueÃ±a del MediterrÃ¡neo",
   "desde": 27,
   "trib": 3,
   "edictos": 9,
   "paga": 1.2,
   "humor": -2
  }
 ],
 "EDICTOS": {
  "pan": {
   "n": "Pan para la plebe",
   "i": "ðŸž",
   "f": 5,
   "come": 1.15,
   "acto": "grano",
   "d": "La plebe come mÃ¡s barato: +5 de felicidad, pero la ciudad gasta un 15 % mÃ¡s de grano."
  },
  "diezmo": {
   "n": "Diezmo del grano",
   "i": "ðŸŒ¾",
   "f": -4,
   "grano": 1.12,
   "d": "Se cobra en grano: +12 % de cosecha, âˆ’4 de felicidad."
  },
  "feria": {
   "n": "Feria franca",
   "i": "âš–ï¸",
   "comercio": 1.25,
   "imp": 0.85,
   "d": "Mercado sin tasas: +25 % de comercio, âˆ’15 % de impuestos."
  },
  "concordia": {
   "n": "Concordia",
   "i": "ðŸ•Šï¸",
   "paga": 25,
   "humor": 3,
   "d": "Regalos y banquetes: cuesta 25 denarios al mes y cada estaciÃ³n calma al bando mÃ¡s enfadado del Senado (+3)."
  }
 },
 "CIVIL": {
  "fama": 4,
  "esc": 0.35,
  "humor": 30,
  "aviso": 12,
  "proteccion": 120,
  "secesion": [
   "pro",
   "ita"
  ],
  "ciudades": 2,
  "desercion": 0.3,
  "pactar": {
   "denarios": 300,
   "humor": 55
  },
  "aplastar": {
   "desercion": 0.15,
   "humor": 15,
   "otros": 4
  }
 },
 "aliado": 60,
 "civil": {
  "fase": "aviso",
  "bando": "mil",
  "fam": "Escipiones",
  "n": "Militares",
  "quedan": 12,
  "precio": 300,
  "secesion": false
 },
 "sala": {
  "ley": {
   "id": "levas-heraclea",
   "tipo": "obra",
   "n": "Nuevas levas tras Heraclea",
   "texto": "Pirro ha vencido en Heraclea. El Senado manda alistar nuevas legiones: reÃºne 300 hombres en armas.",
   "h": "Pirro ha vencido en Heraclea. El Senado manda alistar nuevas legiones: reÃºne 300 hombres en armas.",
   "fuente": "Plutarco, Pirro 17; Eutropio 2.11",
   "dictamen": "historico",
   "postura": {
    "ter": -1,
    "mer": 0,
    "mil": 2
   },
   "efecto": {
    "mision": "levas-heraclea"
   },
   "chips": {},
   "mision": true
  },
  "cambiada": false
 },
 "pide": {
  "ter": {
   "id": "granja",
   "turno": 1,
   "texto": "Una granja"
  },
  "mer": {
   "id": "denarios",
   "turno": 1,
   "n": 800,
   "texto": "Denarios por encima de 800"
  },
  "mil": {
   "id": "guarnicion",
   "turno": 1,
   "n": 300,
   "texto": "GuarniciÃ³n de 300 hombres"
  }
 }
};
