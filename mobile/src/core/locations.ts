import { OfflineCity } from "../types/astrology";

/**
 * Tupla compacta: [id, name, region, country, latitude, longitude, timezone, aliases?]
 * Se hidrata en OFFLINE_CITIES manteniendo compatibilidad estricta con OfflineCity.
 */
type RawCityTuple = [
  id: string,
  name: string,
  region: string,
  country: string,
  latitude: number,
  longitude: number,
  timezone: string,
  aliases?: string[]
];

const AR_BA = "America/Argentina/Buenos_Aires";
const AR_CBA = "America/Argentina/Cordoba";
const AR_SL = "America/Argentina/San_Luis";
const AR_MZA = "America/Argentina/Mendoza";
const AR_SLA = "America/Argentina/Salta";
const AR_JUJ = "America/Argentina/Jujuy";
const AR_TUC = "America/Argentina/Tucuman";
const AR_CAT = "America/Argentina/Catamarca";
const AR_LRJ = "America/Argentina/La_Rioja";
const AR_SJN = "America/Argentina/San_Juan";
const AR_RGL = "America/Argentina/Rio_Gallegos";
const AR_USH = "America/Argentina/Ushuaia";

const RAW_CITIES: RawCityTuple[] = [
  // =========================================================================
  // ARGENTINA — PROVINCIA DE SANTA FE (Foco prioritario: Ciudad de Santa Fe)
  // =========================================================================
  [
    "ar-sf-capital",
    "Ciudad de Santa Fe",
    "Santa Fe",
    "Argentina",
    -31.6333,
    -60.7,
    AR_CBA,
    ["santa fe", "santa fe capital", "santa fe de la vera cruz", "ciudad de santa fe", "santafe"],
  ],
  ["ar-sf-rosario", "Rosario", "Santa Fe", "Argentina", -32.9442, -60.6505, AR_CBA, ["rosario", "gran rosario"]],
  ["ar-sf-santotome", "Santo Tomé", "Santa Fe", "Argentina", -31.6627, -60.7653, AR_CBA, ["santo tome santa fe"]],
  ["ar-sf-rafaela", "Rafaela", "Santa Fe", "Argentina", -31.2503, -61.4867, AR_CBA, ["rafaela"]],
  ["ar-sf-venadotuerto", "Venado Tuerto", "Santa Fe", "Argentina", -33.7456, -61.9688, AR_CBA, ["venado tuerto"]],
  ["ar-sf-reconquista", "Reconquista", "Santa Fe", "Argentina", -29.15, -59.65, AR_CBA, ["reconquista"]],
  [
    "ar-sf-vgg",
    "Villa Gobernador Gálvez",
    "Santa Fe",
    "Argentina",
    -33.025,
    -60.6336,
    AR_CBA,
    ["villa gobernador galvez", "vgg"],
  ],
  [
    "ar-sf-villaconstitucion",
    "Villa Constitución",
    "Santa Fe",
    "Argentina",
    -33.2281,
    -60.3289,
    AR_CBA,
    ["villa constitucion"],
  ],
  ["ar-sf-sanlorenzo", "San Lorenzo", "Santa Fe", "Argentina", -32.7486, -60.7336, AR_CBA, ["san lorenzo santa fe"]],
  ["ar-sf-esperanza", "Esperanza", "Santa Fe", "Argentina", -31.4488, -60.9317, AR_CBA, ["esperanza santa fe"]],
  ["ar-sf-casilda", "Casilda", "Santa Fe", "Argentina", -33.0442, -61.1681, AR_CBA, ["casilda"]],
  [
    "ar-sf-canadadegomez",
    "Cañada de Gómez",
    "Santa Fe",
    "Argentina",
    -32.8164,
    -61.3949,
    AR_CBA,
    ["canada de gomez"],
  ],
  [
    "ar-sf-capitanbermudez",
    "Capitán Bermúdez",
    "Santa Fe",
    "Argentina",
    -32.8256,
    -60.7208,
    AR_CBA,
    ["capitan bermudez"],
  ],
  [
    "ar-sf-granaderobaigorria",
    "Granadero Baigorria",
    "Santa Fe",
    "Argentina",
    -32.8586,
    -60.7069,
    AR_CBA,
    ["granadero baigorria"],
  ],
  ["ar-sf-funes", "Funes", "Santa Fe", "Argentina", -32.9158, -60.8119, AR_CBA, ["funes"]],
  ["ar-sf-roldan", "Roldán", "Santa Fe", "Argentina", -32.9006, -60.9078, AR_CBA, ["roldan"]],
  ["ar-sf-perez", "Pérez", "Santa Fe", "Argentina", -32.9994, -60.7681, AR_CBA, ["perez santa fe"]],
  ["ar-sf-arroyoseco", "Arroyo Seco", "Santa Fe", "Argentina", -33.1547, -60.5086, AR_CBA, ["arroyo seco"]],
  ["ar-sf-sunchales", "Sunchales", "Santa Fe", "Argentina", -30.9444, -61.5614, AR_CBA, ["sunchales"]],
  ["ar-sf-avellaneda", "Avellaneda", "Santa Fe", "Argentina", -29.1176, -59.6583, AR_CBA, ["avellaneda santa fe"]],
  ["ar-sf-sanjusto", "San Justo", "Santa Fe", "Argentina", -30.7891, -60.5919, AR_CBA, ["san justo santa fe"]],
  ["ar-sf-vera", "Vera", "Santa Fe", "Argentina", -29.4593, -60.2126, AR_CBA, ["vera santa fe"]],
  ["ar-sf-galvez", "Gálvez", "Santa Fe", "Argentina", -32.0293, -61.221, AR_CBA, ["galvez"]],
  ["ar-sf-firmat", "Firmat", "Santa Fe", "Argentina", -33.4578, -61.4831, AR_CBA, ["firmat"]],
  ["ar-sf-rufino", "Rufino", "Santa Fe", "Argentina", -34.2683, -62.7126, AR_CBA, ["rufino"]],
  ["ar-sf-sanjorge", "San Jorge", "Santa Fe", "Argentina", -31.8962, -61.8598, AR_CBA, ["san jorge santa fe"]],
  ["ar-sf-coronda", "Coronda", "Santa Fe", "Argentina", -31.9722, -60.9197, AR_CBA, ["coronda"]],
  ["ar-sf-sancristobal", "San Cristóbal", "Santa Fe", "Argentina", -30.3105, -61.2372, AR_CBA, ["san cristobal"]],
  ["ar-sf-tostado", "Tostado", "Santa Fe", "Argentina", -29.232, -61.7691, AR_CBA, ["tostado"]],
  ["ar-sf-ceres", "Ceres", "Santa Fe", "Argentina", -29.881, -61.945, AR_CBA, ["ceres"]],
  ["ar-sf-lagunapaiva", "Laguna Paiva", "Santa Fe", "Argentina", -31.307, -60.6606, AR_CBA, ["laguna paiva"]],
  ["ar-sf-recreo", "Recreo", "Santa Fe", "Argentina", -31.491, -60.7332, AR_CBA, ["recreo santa fe"]],
  [
    "ar-sf-sanjosedelrincon",
    "San José del Rincón",
    "Santa Fe",
    "Argentina",
    -31.602,
    -60.578,
    AR_CBA,
    ["san jose del rincon", "rincon santa fe"],
  ],
  ["ar-sf-sauceviejo", "Sauce Viejo", "Santa Fe", "Argentina", -31.7677, -60.8351, AR_CBA, ["sauce viejo"]],
  ["ar-sf-eltrbol", "El Trébol", "Santa Fe", "Argentina", -32.2008, -61.7014, AR_CBA, ["el trebol"]],
  ["ar-sf-lasparejas", "Las Parejas", "Santa Fe", "Argentina", -32.6836, -61.5194, AR_CBA, ["las parejas"]],
  ["ar-sf-lasrosas", "Las Rosas", "Santa Fe", "Argentina", -32.4767, -61.5803, AR_CBA, ["las rosas"]],
  ["ar-sf-carcarana", "Carcarañá", "Santa Fe", "Argentina", -32.855, -61.1506, AR_CBA, ["carcarana"]],
  ["ar-sf-sanjavier", "San Javier", "Santa Fe", "Argentina", -30.5833, -59.9333, AR_CBA, ["san javier santa fe"]],
  ["ar-sf-villacanas", "Villa Cañás", "Santa Fe", "Argentina", -34.0067, -61.6094, AR_CBA, ["villa canas"]],
  ["ar-sf-villaocampo", "Villa Ocampo", "Santa Fe", "Argentina", -28.4875, -59.3551, AR_CBA, ["villa ocampo"]],

  // =========================================================================
  // ARGENTINA — CABA Y PROVINCIA DE BUENOS AIRES (AMBA + Interior)
  // =========================================================================
  [
    "ar-caba",
    "Ciudad Autónoma de Buenos Aires",
    "CABA",
    "Argentina",
    -34.6037,
    -58.3816,
    AR_BA,
    ["caba", "capital federal", "buenos aires", "palermo", "belgrano", "caballito", "recoleta", "flores", "almagro"],
  ],
  // Zona Oeste GBA
  [
    "ar-haedo",
    "Haedo",
    "Buenos Aires",
    "Argentina",
    -(34 + 39 / 60),
    -(58 + 36 / 60),
    AR_BA,
    ["haedo", "mariano j haedo", "haedo moron"],
  ],
  ["ar-moron", "Morón", "Buenos Aires", "Argentina", -34.6534, -58.6198, AR_BA, ["moron"]],
  ["ar-ba-castelar", "Castelar", "Buenos Aires", "Argentina", -34.6552, -58.6416, AR_BA, ["castelar"]],
  ["ar-ba-elpalomar", "El Palomar", "Buenos Aires", "Argentina", -34.6119, -58.5944, AR_BA, ["el palomar", "palomar"]],
  ["ar-ramos", "Ramos Mejía", "Buenos Aires", "Argentina", -34.6406, -58.5644, AR_BA, ["ramos mejia", "ramos"]],
  ["ar-ba-sanjusto", "San Justo", "Buenos Aires", "Argentina", -34.6766, -58.5606, AR_BA, ["san justo buenos aires", "la matanza"]],
  ["ar-ba-isidrocasanova", "Isidro Casanova", "Buenos Aires", "Argentina", -34.7003, -58.5836, AR_BA, ["isidro casanova"]],
  ["ar-ba-laferrere", "Gregorio de Laferrere", "Buenos Aires", "Argentina", -34.7495, -58.5861, AR_BA, ["laferrere", "gregorio de laferrere"]],
  ["ar-ba-gonzalezcatan", "González Catán", "Buenos Aires", "Argentina", -34.7703, -58.6442, AR_BA, ["gonzalez catan"]],
  ["ar-ba-ciudadevita", "Ciudad Evita", "Buenos Aires", "Argentina", -34.7186, -58.5347, AR_BA, ["ciudad evita"]],
  ["ar-ba-villaluzuriaga", "Villa Luzuriaga", "Buenos Aires", "Argentina", -34.6667, -58.5889, AR_BA, ["villa luzuriaga"]],
  ["ar-ituzaingo", "Ituzaingó", "Buenos Aires", "Argentina", -34.6582, -58.6672, AR_BA, ["ituzaingo"]],
  ["ar-ba-padua", "San Antonio de Padua", "Buenos Aires", "Argentina", -34.6667, -58.7, AR_BA, ["padua", "san antonio de padua"]],
  ["ar-ba-merlo", "Merlo", "Buenos Aires", "Argentina", -34.6653, -58.7278, AR_BA, ["merlo buenos aires"]],
  ["ar-ba-moreno", "Moreno", "Buenos Aires", "Argentina", -34.6502, -58.7913, AR_BA, ["moreno", "paso del rey"]],
  ["ar-ba-caseros", "Caseros", "Buenos Aires", "Argentina", -34.6061, -58.5633, AR_BA, ["caseros", "tres de febrero"]],
  ["ar-ba-ciudadela", "Ciudadela", "Buenos Aires", "Argentina", -34.6367, -58.5403, AR_BA, ["ciudadela", "santos lugares"]],
  ["ar-ba-hurlingham", "Hurlingham", "Buenos Aires", "Argentina", -34.5883, -58.6392, AR_BA, ["hurlingham", "villa tesei", "william morris"]],
  ["ar-ba-generalrodriguez", "General Rodríguez", "Buenos Aires", "Argentina", -34.608, -58.953, AR_BA, ["general rodriguez"]],
  ["ar-ba-lujan", "Luján", "Buenos Aires", "Argentina", -34.5703, -59.105, AR_BA, ["lujan buenos aires"]],
  ["ar-ba-marcospaz", "Marcos Paz", "Buenos Aires", "Argentina", -34.7778, -58.8369, AR_BA, ["marcos paz"]],

  // Zona Norte GBA
  ["ar-ba-vicentelopez", "Vicente López", "Buenos Aires", "Argentina", -34.5256, -58.4744, AR_BA, ["vicente lopez", "olivos", "florida", "munro"]],
  ["ar-sanisidro", "San Isidro", "Buenos Aires", "Argentina", -34.4708, -58.5286, AR_BA, ["san isidro", "acassuso", "beccar", "boulogne"]],
  ["ar-ba-martinez", "Martínez", "Buenos Aires", "Argentina", -34.489, -58.5015, AR_BA, ["martinez"]],
  ["ar-ba-sanfernando", "San Fernando", "Buenos Aires", "Argentina", -34.4417, -58.5583, AR_BA, ["san fernando", "victoria buenos aires"]],
  ["ar-ba-tigre", "Tigre", "Buenos Aires", "Argentina", -34.426, -58.5796, AR_BA, ["tigre", "nordelta", "don torcuato", "general pacheco"]],
  ["ar-ba-escobar", "Belén de Escobar", "Buenos Aires", "Argentina", -34.3483, -58.7927, AR_BA, ["escobar", "belen de escobar", "garin", "ingeniero maschwitz"]],
  ["ar-ba-pilar", "Pilar", "Buenos Aires", "Argentina", -34.4587, -58.9142, AR_BA, ["pilar", "del viso", "derqui"]],
  ["ar-ba-sanmiguel", "San Miguel", "Buenos Aires", "Argentina", -34.5427, -58.712, AR_BA, ["san miguel", "bella vista buenos aires", "muniz"]],
  ["ar-ba-josecpaz", "José C. Paz", "Buenos Aires", "Argentina", -34.515, -58.765, AR_BA, ["jose c paz"]],
  ["ar-ba-malvinasargentinas", "Los Polvorines", "Buenos Aires", "Argentina", -34.5028, -58.6939, AR_BA, ["los polvorines", "malvinas argentinas", "grand bourg"]],
  ["ar-ba-sanmartin", "General San Martín", "Buenos Aires", "Argentina", -34.5764, -58.5364, AR_BA, ["san martin buenos aires", "villa ballester", "villa lynch"]],
  ["ar-ba-zarate", "Zárate", "Buenos Aires", "Argentina", -34.0981, -59.0286, AR_BA, ["zarate"]],
  ["ar-ba-campana", "Campana", "Buenos Aires", "Argentina", -34.1687, -58.9591, AR_BA, ["campana"]],

  // Zona Sur GBA y Gran La Plata
  ["ar-ba-avellaneda", "Avellaneda", "Buenos Aires", "Argentina", -34.6625, -58.3674, AR_BA, ["avellaneda buenos aires", "wilde", "sarandi"]],
  ["ar-ba-lanus", "Lanús", "Buenos Aires", "Argentina", -34.7073, -58.3905, AR_BA, ["lanus", "remedios de escalada"]],
  ["ar-ba-lomasdezamora", "Lomas de Zamora", "Buenos Aires", "Argentina", -34.7609, -58.4063, AR_BA, ["lomas de zamora", "temperley"]],
  ["ar-ba-banfield", "Banfield", "Buenos Aires", "Argentina", -34.7429, -58.3963, AR_BA, ["banfield"]],
  ["ar-ba-adrogue", "Adrogué", "Buenos Aires", "Argentina", -34.7975, -58.3924, AR_BA, ["adrogue", "almirante brown", "burzaco", "longchamps"]],
  ["ar-quilmes", "Quilmes", "Buenos Aires", "Argentina", -34.7206, -58.2546, AR_BA, ["quilmes", "bernal", "ezpeleta"]],
  ["ar-ba-berazategui", "Berazategui", "Buenos Aires", "Argentina", -34.7631, -58.2117, AR_BA, ["berazategui", "hudson"]],
  ["ar-ba-florenciovarela", "Florencio Varela", "Buenos Aires", "Argentina", -34.8087, -58.2764, AR_BA, ["florencio varela", "varela"]],
  ["ar-ba-montegrande", "Monte Grande", "Buenos Aires", "Argentina", -34.8153, -58.4644, AR_BA, ["monte grande", "esteban echeverria", "luis guillon"]],
  ["ar-ba-ezeiza", "Ezeiza", "Buenos Aires", "Argentina", -34.854, -58.5236, AR_BA, ["ezeiza", "canning"]],
  ["ar-ba-sanvicente", "San Vicente", "Buenos Aires", "Argentina", -35.025, -58.4228, AR_BA, ["san vicente buenos aires", "alejandro korn"]],
  ["ar-laplata", "La Plata", "Buenos Aires", "Argentina", -34.9205, -57.9536, AR_BA, ["la plata", "city bell", "gonnet", "tolosa"]],
  ["ar-ba-berisso", "Berisso", "Buenos Aires", "Argentina", -34.8728, -57.8858, AR_BA, ["berisso"]],
  ["ar-ba-ensenada", "Ensenada", "Buenos Aires", "Argentina", -34.8667, -57.9167, AR_BA, ["ensenada"]],

  // Interior de la Provincia de Buenos Aires
  ["ar-mdp", "Mar del Plata", "Buenos Aires", "Argentina", -38.0055, -57.5426, AR_BA, ["mar del plata", "mdq"]],
  ["ar-bahiablanca", "Bahía Blanca", "Buenos Aires", "Argentina", -38.7183, -62.2663, AR_BA, ["bahia blanca"]],
  ["ar-ba-tandil", "Tandil", "Buenos Aires", "Argentina", -37.3217, -59.1332, AR_BA, ["tandil"]],
  ["ar-ba-olavarria", "Olavarría", "Buenos Aires", "Argentina", -36.8927, -60.3225, AR_BA, ["olavarria"]],
  ["ar-ba-azul", "Azul", "Buenos Aires", "Argentina", -36.777, -59.8585, AR_BA, ["azul"]],
  ["ar-ba-necochea", "Necochea", "Buenos Aires", "Argentina", -38.5545, -58.7396, AR_BA, ["necochea", "quequen"]],
  ["ar-ba-miramar", "Miramar", "Buenos Aires", "Argentina", -38.2703, -57.8397, AR_BA, ["miramar"]],
  ["ar-ba-pinamar", "Pinamar", "Buenos Aires", "Argentina", -37.1079, -56.8615, AR_BA, ["pinamar", "carilo", "ostende"]],
  ["ar-ba-villagesell", "Villa Gesell", "Buenos Aires", "Argentina", -37.2639, -56.973, AR_BA, ["villa gesell", "mar de las pampas"]],
  ["ar-ba-sanbernardo", "San Bernardo", "Buenos Aires", "Argentina", -36.6889, -56.6819, AR_BA, ["san bernardo", "mar de ajo", "santa teresita", "partido de la costa"]],
  ["ar-ba-balcarce", "Balcarce", "Buenos Aires", "Argentina", -37.8462, -58.2552, AR_BA, ["balcarce"]],
  ["ar-ba-tresarroyos", "Tres Arroyos", "Buenos Aires", "Argentina", -38.3767, -60.2798, AR_BA, ["tres arroyos"]],
  ["ar-ba-puntaalta", "Punta Alta", "Buenos Aires", "Argentina", -38.88, -62.0736, AR_BA, ["punta alta"]],
  ["ar-ba-coronelsuarez", "Coronel Suárez", "Buenos Aires", "Argentina", -37.4547, -61.9334, AR_BA, ["coronel suarez"]],
  ["ar-ba-pigue", "Pigüé", "Buenos Aires", "Argentina", -37.605, -62.4044, AR_BA, ["pigue"]],
  ["ar-ba-patagones", "Carmen de Patagones", "Buenos Aires", "Argentina", -40.8, -62.9833, AR_BA, ["carmen de patagones", "patagones"]],
  ["ar-ba-pergamino", "Pergamino", "Buenos Aires", "Argentina", -33.89, -60.5736, AR_BA, ["pergamino"]],
  ["ar-ba-sannicolas", "San Nicolás de los Arroyos", "Buenos Aires", "Argentina", -33.3358, -60.2252, AR_BA, ["san nicolas", "san nicolas de los arroyos"]],
  ["ar-ba-sanpedro", "San Pedro", "Buenos Aires", "Argentina", -33.6795, -59.667, AR_BA, ["san pedro buenos aires"]],
  ["ar-ba-junin", "Junín", "Buenos Aires", "Argentina", -34.5838, -60.9433, AR_BA, ["junin"]],
  ["ar-ba-chivilcoy", "Chivilcoy", "Buenos Aires", "Argentina", -34.8957, -60.0167, AR_BA, ["chivilcoy"]],
  ["ar-ba-mercedes", "Mercedes", "Buenos Aires", "Argentina", -34.6515, -59.4307, AR_BA, ["mercedes buenos aires"]],
  ["ar-ba-chacabuco", "Chacabuco", "Buenos Aires", "Argentina", -34.6417, -60.4739, AR_BA, ["chacabuco"]],
  ["ar-ba-bragado", "Bragado", "Buenos Aires", "Argentina", -35.1194, -60.4894, AR_BA, ["bragado"]],
  ["ar-ba-9dejulio", "Nueve de Julio", "Buenos Aires", "Argentina", -35.4444, -60.8831, AR_BA, ["9 de julio", "nueve de julio"]],
  ["ar-ba-pehuajo", "Pehuajó", "Buenos Aires", "Argentina", -35.8123, -61.8982, AR_BA, ["pehuajo"]],
  ["ar-ba-trenquelauquen", "Trenque Lauquen", "Buenos Aires", "Argentina", -35.9703, -62.7306, AR_BA, ["trenque lauquen"]],
  ["ar-ba-bolivar", "San Carlos de Bolívar", "Buenos Aires", "Argentina", -36.2286, -61.1128, AR_BA, ["bolivar", "san carlos de bolivar"]],
  ["ar-ba-chascomus", "Chascomús", "Buenos Aires", "Argentina", -35.575, -58.0089, AR_BA, ["chascomus"]],
  ["ar-ba-dolores", "Dolores", "Buenos Aires", "Argentina", -36.3132, -57.6792, AR_BA, ["dolores"]],
  ["ar-ba-canuelas", "Cañuelas", "Buenos Aires", "Argentina", -35.0519, -58.7606, AR_BA, ["canuelas"]],
  ["ar-ba-lobos", "Lobos", "Buenos Aires", "Argentina", -35.1864, -59.0961, AR_BA, ["lobos"]],
  ["ar-ba-saladillo", "Saladillo", "Buenos Aires", "Argentina", -35.6371, -59.7779, AR_BA, ["saladillo"]],
  ["ar-ba-lasflores", "Las Flores", "Buenos Aires", "Argentina", -36.0139, -59.0989, AR_BA, ["las flores"]],
  ["ar-ba-brandsen", "Brandsen", "Buenos Aires", "Argentina", -35.1667, -58.2333, AR_BA, ["brandsen"]],
  ["ar-ba-areco", "San Antonio de Areco", "Buenos Aires", "Argentina", -34.25, -59.4667, AR_BA, ["san antonio de areco", "areco"]],
  ["ar-ba-baradero", "Baradero", "Buenos Aires", "Argentina", -33.8097, -59.5067, AR_BA, ["baradero"]],
  ["ar-ba-arrecifes", "Arrecifes", "Buenos Aires", "Argentina", -34.0631, -60.1036, AR_BA, ["arrecifes"]],
  ["ar-ba-rojas", "Rojas", "Buenos Aires", "Argentina", -34.1972, -60.735, AR_BA, ["rojas"]],
  ["ar-ba-salto", "Salto", "Buenos Aires", "Argentina", -34.2925, -60.2547, AR_BA, ["salto buenos aires"]],
  ["ar-ba-ayacucho", "Ayacucho", "Buenos Aires", "Argentina", -37.1528, -58.4883, AR_BA, ["ayacucho"]],
  ["ar-ba-rauch", "Rauch", "Buenos Aires", "Argentina", -36.775, -59.0861, AR_BA, ["rauch"]],

  // =========================================================================
  // ARGENTINA — PROVINCIA DE SAN LUIS (Foco prioritario · IANA San_Luis)
  // =========================================================================
  [
    "ar-sl-capital",
    "San Luis",
    "San Luis",
    "Argentina",
    -33.3017,
    -66.3378,
    AR_SL,
    ["san luis", "ciudad de san luis", "san luis capital"],
  ],
  ["ar-sl-villamercedes", "Villa Mercedes", "San Luis", "Argentina", -33.6757, -65.4578, AR_SL, ["villa mercedes"]],
  ["ar-sl-merlo", "Villa de Merlo", "San Luis", "Argentina", -32.3429, -65.014, AR_SL, ["merlo san luis", "villa de merlo"]],
  ["ar-sl-juanakoslay", "Juana Koslay", "San Luis", "Argentina", -33.2742, -66.2414, AR_SL, ["juana koslay"]],
  ["ar-sl-lapunta", "La Punta", "San Luis", "Argentina", -33.1836, -66.3127, AR_SL, ["la punta", "ciudad de la punta"]],
  [
    "ar-sl-potrerodelosfunes",
    "Potrero de los Funes",
    "San Luis",
    "Argentina",
    -33.2225,
    -66.2308,
    AR_SL,
    ["potrero de los funes"],
  ],
  ["ar-sl-eltrapiche", "El Trapiche", "San Luis", "Argentina", -33.1067, -66.0608, AR_SL, ["el trapiche", "trapiche"]],
  ["ar-sl-justodaract", "Justo Daract", "San Luis", "Argentina", -33.8606, -65.1828, AR_SL, ["justo daract"]],
  ["ar-sl-tilisarao", "Tilisarao", "San Luis", "Argentina", -32.7333, -65.2833, AR_SL, ["tilisarao"]],
  [
    "ar-sl-santarosaconlara",
    "Santa Rosa del Conlara",
    "San Luis",
    "Argentina",
    -32.3425,
    -65.2036,
    AR_SL,
    ["santa rosa del conlara", "santa rosa san luis"],
  ],
  ["ar-sl-concaran", "Concarán", "San Luis", "Argentina", -32.56, -65.2428, AR_SL, ["concaran"]],
  ["ar-sl-quines", "Quines", "San Luis", "Argentina", -32.2314, -65.8031, AR_SL, ["quines"]],
  [
    "ar-sl-sanfrancisco",
    "San Francisco del Monte de Oro",
    "San Luis",
    "Argentina",
    -32.5989,
    -66.1258,
    AR_SL,
    ["san francisco del monte de oro", "san francisco san luis"],
  ],
  ["ar-sl-latoma", "La Toma", "San Luis", "Argentina", -33.0522, -65.6231, AR_SL, ["la toma"]],
  ["ar-sl-naschel", "Naschel", "San Luis", "Argentina", -32.9167, -65.3667, AR_SL, ["naschel"]],
  ["ar-sl-buenaesperanza", "Buena Esperanza", "San Luis", "Argentina", -34.7569, -65.2528, AR_SL, ["buena esperanza"]],
  ["ar-sl-carpinteria", "Carpintería", "San Luis", "Argentina", -32.4056, -65.0089, AR_SL, ["carpinteria san luis"]],
  ["ar-sl-cortaderas", "Cortaderas", "San Luis", "Argentina", -32.4956, -64.9917, AR_SL, ["cortaderas"]],
  ["ar-sl-lujan", "Luján", "San Luis", "Argentina", -32.3667, -65.9333, AR_SL, ["lujan san luis"]],
  ["ar-sl-candelaria", "Candelaria", "San Luis", "Argentina", -32.0606, -65.8264, AR_SL, ["candelaria san luis"]],

  // =========================================================================
  // ARGENTINA — RESTO DE LAS PROVINCIAS (Todas las capitales + ciudades clave)
  // =========================================================================
  // Córdoba
  ["ar-cordoba", "Córdoba", "Córdoba", "Argentina", -31.4201, -64.1888, AR_CBA, ["cordoba", "cordoba capital"]],
  ["ar-cba-carlospaz", "Villa Carlos Paz", "Córdoba", "Argentina", -31.4241, -64.4978, AR_CBA, ["carlos paz", "villa carlos paz"]],
  ["ar-cba-riocuarto", "Río Cuarto", "Córdoba", "Argentina", -33.1232, -64.3493, AR_CBA, ["rio cuarto"]],
  ["ar-cba-villamaria", "Villa María", "Córdoba", "Argentina", -32.4075, -63.2402, AR_CBA, ["villa maria"]],
  ["ar-cba-sanfrancisco", "San Francisco", "Córdoba", "Argentina", -31.428, -62.0827, AR_CBA, ["san francisco cordoba"]],
  ["ar-cba-altagracia", "Alta Gracia", "Córdoba", "Argentina", -31.6529, -64.4283, AR_CBA, ["alta gracia"]],
  ["ar-cba-riotercero", "Río Tercero", "Córdoba", "Argentina", -32.173, -64.1141, AR_CBA, ["rio tercero"]],
  ["ar-cba-jesusmaria", "Jesús María", "Córdoba", "Argentina", -30.9815, -64.0942, AR_CBA, ["jesus maria"]],
  ["ar-cba-bellville", "Bell Ville", "Córdoba", "Argentina", -32.6259, -62.6887, AR_CBA, ["bell ville"]],
  ["ar-cba-cosquin", "Cosquín", "Córdoba", "Argentina", -31.245, -64.4653, AR_CBA, ["cosquin"]],
  ["ar-cba-lafalda", "La Falda", "Córdoba", "Argentina", -31.0886, -64.4894, AR_CBA, ["la falda"]],
  ["ar-cba-villadolores", "Villa Dolores", "Córdoba", "Argentina", -31.9459, -65.1896, AR_CBA, ["villa dolores"]],
  ["ar-cba-vgb", "Villa General Belgrano", "Córdoba", "Argentina", -31.9775, -64.5597, AR_CBA, ["villa general belgrano"]],
  ["ar-cba-minaclavero", "Mina Clavero", "Córdoba", "Argentina", -31.7222, -65.0044, AR_CBA, ["mina clavero"]],
  ["ar-cba-marcosjuarez", "Marcos Juárez", "Córdoba", "Argentina", -32.6978, -62.1067, AR_CBA, ["marcos juarez"]],

  // Mendoza
  ["ar-mendoza", "Mendoza", "Mendoza", "Argentina", -32.8895, -68.8458, AR_MZA, ["mendoza", "mendoza capital"]],
  ["ar-mza-godoycruz", "Godoy Cruz", "Mendoza", "Argentina", -32.9287, -68.8463, AR_MZA, ["godoy cruz"]],
  ["ar-mza-guaymallen", "Guaymallén", "Mendoza", "Argentina", -32.8936, -68.7955, AR_MZA, ["guaymallen"]],
  ["ar-mza-lasheras", "Las Heras", "Mendoza", "Argentina", -32.8527, -68.8286, AR_MZA, ["las heras mendoza"]],
  ["ar-mza-lujandecuyo", "Luján de Cuyo", "Mendoza", "Argentina", -33.0355, -68.8778, AR_MZA, ["lujan de cuyo"]],
  ["ar-mza-maipu", "Maipú", "Mendoza", "Argentina", -32.9833, -68.7833, AR_MZA, ["maipu mendoza"]],
  ["ar-mza-sanrafael", "San Rafael", "Mendoza", "Argentina", -34.6177, -68.3301, AR_MZA, ["san rafael"]],
  ["ar-mza-sanmartin", "San Martín", "Mendoza", "Argentina", -33.081, -68.4681, AR_MZA, ["san martin mendoza"]],
  ["ar-mza-tunuyan", "Tunuyán", "Mendoza", "Argentina", -33.5778, -69.0189, AR_MZA, ["tunuyan"]],
  ["ar-mza-malargue", "Malargüe", "Mendoza", "Argentina", -35.4752, -69.5844, AR_MZA, ["malargue"]],
  ["ar-mza-generalalvear", "General Alvear", "Mendoza", "Argentina", -34.9767, -67.6908, AR_MZA, ["general alvear mendoza"]],

  // Entre Ríos
  ["ar-er-parana", "Paraná", "Entre Ríos", "Argentina", -31.732, -60.5238, AR_CBA, ["parana", "entre rios"]],
  ["ar-er-concordia", "Concordia", "Entre Ríos", "Argentina", -31.3929, -58.0209, AR_CBA, ["concordia"]],
  ["ar-er-gualeguaychu", "Gualeguaychú", "Entre Ríos", "Argentina", -33.0094, -58.5172, AR_CBA, ["gualeguaychu"]],
  ["ar-er-concepcion", "Concepción del Uruguay", "Entre Ríos", "Argentina", -32.4825, -58.2372, AR_CBA, ["concepcion del uruguay"]],
  ["ar-er-gualeguay", "Gualeguay", "Entre Ríos", "Argentina", -33.1416, -59.3097, AR_CBA, ["gualeguay"]],
  ["ar-er-colon", "Colón", "Entre Ríos", "Argentina", -32.2233, -58.1411, AR_CBA, ["colon entre rios"]],
  ["ar-er-victoria", "Victoria", "Entre Ríos", "Argentina", -32.6184, -60.1548, AR_CBA, ["victoria entre rios"]],
  ["ar-er-villaguay", "Villaguay", "Entre Ríos", "Argentina", -31.8653, -59.0269, AR_CBA, ["villaguay"]],
  ["ar-er-chajari", "Chajarí", "Entre Ríos", "Argentina", -30.7519, -57.9844, AR_CBA, ["chajari"]],

  // Tucumán, Salta, Jujuy, Catamarca, La Rioja, Santiago del Estero, San Juan
  ["ar-tucuman", "San Miguel de Tucumán", "Tucumán", "Argentina", -26.8083, -65.2176, AR_TUC, ["tucuman", "san miguel de tucuman"]],
  ["ar-tuc-yerbabuena", "Yerba Buena", "Tucumán", "Argentina", -26.8167, -65.3167, AR_TUC, ["yerba buena"]],
  ["ar-tuc-tafiviejo", "Tafí Viejo", "Tucumán", "Argentina", -26.7333, -65.2667, AR_TUC, ["tafi viejo"]],
  ["ar-tuc-concepcion", "Concepción", "Tucumán", "Argentina", -27.3456, -65.5917, AR_TUC, ["concepcion tucuman"]],
  ["ar-salta", "Salta", "Salta", "Argentina", -24.7821, -65.4232, AR_SLA, ["salta", "salta capital"]],
  ["ar-sal-oran", "San Ramón de la Nueva Orán", "Salta", "Argentina", -23.1369, -64.3243, AR_SLA, ["oran", "nueva oran"]],
  ["ar-sal-tartagal", "Tartagal", "Salta", "Argentina", -22.5164, -63.8013, AR_SLA, ["tartagal"]],
  ["ar-sal-cafayate", "Cafayate", "Salta", "Argentina", -26.0731, -65.9761, AR_SLA, ["cafayate"]],
  ["ar-juj-capital", "San Salvador de Jujuy", "Jujuy", "Argentina", -24.1858, -65.2995, AR_JUJ, ["jujuy", "san salvador de jujuy"]],
  ["ar-juj-sanpedro", "San Pedro de Jujuy", "Jujuy", "Argentina", -24.2313, -64.8661, AR_JUJ, ["san pedro jujuy"]],
  ["ar-juj-palpala", "Palpalá", "Jujuy", "Argentina", -24.2565, -65.2116, AR_JUJ, ["palpala"]],
  ["ar-sde-capital", "Santiago del Estero", "Santiago del Estero", "Argentina", -27.7951, -64.2615, AR_CBA, ["santiago del estero"]],
  ["ar-sde-labanda", "La Banda", "Santiago del Estero", "Argentina", -27.7333, -64.2428, AR_CBA, ["la banda"]],
  ["ar-sde-termas", "Termas de Río Hondo", "Santiago del Estero", "Argentina", -27.4936, -64.8597, AR_CBA, ["termas de rio hondo"]],
  ["ar-cat-capital", "San Fernando del Valle de Catamarca", "Catamarca", "Argentina", -28.4696, -65.7795, AR_CAT, ["catamarca", "san fernando del valle de catamarca"]],
  ["ar-lrj-capital", "La Rioja", "La Rioja", "Argentina", -29.4131, -66.8558, AR_LRJ, ["la rioja", "la rioja capital"]],
  ["ar-lrj-chilecito", "Chilecito", "La Rioja", "Argentina", -29.1619, -67.4974, AR_LRJ, ["chilecito"]],
  ["ar-sjn-capital", "San Juan", "San Juan", "Argentina", -31.5375, -68.5364, AR_SJN, ["san juan", "san juan capital", "rawson san juan"]],
  ["ar-sjn-caucete", "Caucete", "San Juan", "Argentina", -31.6518, -68.2811, AR_SJN, ["caucete"]],

  // NEA: Corrientes, Chaco, Misiones, Formosa
  ["ar-cor-capital", "Corrientes", "Corrientes", "Argentina", -27.4692, -58.8306, AR_CBA, ["corrientes", "corrientes capital"]],
  ["ar-cor-goya", "Goya", "Corrientes", "Argentina", -29.14, -59.2626, AR_CBA, ["goya"]],
  ["ar-cor-pasodeloslibres", "Paso de los Libres", "Corrientes", "Argentina", -29.7125, -57.0877, AR_CBA, ["paso de los libres"]],
  ["ar-cor-curuzu", "Curuzú Cuatiá", "Corrientes", "Argentina", -29.7917, -58.0546, AR_CBA, ["curuzu cuatia"]],
  ["ar-cha-resistencia", "Resistencia", "Chaco", "Argentina", -27.4514, -58.9867, AR_CBA, ["resistencia", "chaco"]],
  ["ar-cha-saenzpena", "Presidencia Roque Sáenz Peña", "Chaco", "Argentina", -26.7852, -60.4388, AR_CBA, ["saenz pena", "roque saenz pena"]],
  ["ar-cha-villaangela", "Villa Ángela", "Chaco", "Argentina", -27.5738, -60.7153, AR_CBA, ["villa angela"]],
  ["ar-posadas", "Posadas", "Misiones", "Argentina", -27.3671, -55.8961, AR_CBA, ["posadas", "misiones"]],
  ["ar-mis-obera", "Oberá", "Misiones", "Argentina", -27.4871, -55.1199, AR_CBA, ["obera"]],
  ["ar-mis-eldorado", "Eldorado", "Misiones", "Argentina", -26.4084, -54.6246, AR_CBA, ["eldorado"]],
  ["ar-mis-iguazu", "Puerto Iguazú", "Misiones", "Argentina", -25.5991, -54.5735, AR_CBA, ["iguazu", "puerto iguazu"]],
  ["ar-for-capital", "Formosa", "Formosa", "Argentina", -26.1849, -58.1731, AR_CBA, ["formosa"]],
  ["ar-for-clorinda", "Clorinda", "Formosa", "Argentina", -25.2848, -57.7185, AR_CBA, ["clorinda"]],

  // La Pampa y Patagonia (Neuquén, Río Negro, Chubut, Santa Cruz, Tierra del Fuego)
  ["ar-lp-santarosa", "Santa Rosa", "La Pampa", "Argentina", -36.6167, -64.2833, AR_SLA, ["santa rosa la pampa", "la pampa"]],
  ["ar-lp-generalpico", "General Pico", "La Pampa", "Argentina", -35.6566, -63.7568, AR_SLA, ["general pico"]],
  ["ar-neuquen", "Neuquén", "Neuquén", "Argentina", -38.9516, -68.0591, AR_SLA, ["neuquen", "neuquen capital", "plottier"]],
  ["ar-nqn-sma", "San Martín de los Andes", "Neuquén", "Argentina", -40.1579, -71.3534, AR_SLA, ["san martin de los andes"]],
  ["ar-nqn-vla", "Villa La Angostura", "Neuquén", "Argentina", -40.7617, -71.6463, AR_SLA, ["villa la angostura"]],
  ["ar-nqn-zapala", "Zapala", "Neuquén", "Argentina", -38.8992, -70.0544, AR_SLA, ["zapala"]],
  ["ar-nqn-cutralco", "Cutral Có", "Neuquén", "Argentina", -38.9342, -69.2305, AR_SLA, ["cutral co", "plaza huincul"]],
  ["ar-rn-bariloche", "San Carlos de Bariloche", "Río Negro", "Argentina", -41.1335, -71.3103, AR_SLA, ["bariloche", "san carlos de bariloche"]],
  ["ar-rn-viedma", "Viedma", "Río Negro", "Argentina", -40.8135, -62.9967, AR_SLA, ["viedma", "rio negro"]],
  ["ar-rn-generalroca", "General Roca", "Río Negro", "Argentina", -39.0333, -67.5833, AR_SLA, ["general roca"]],
  ["ar-rn-cipolletti", "Cipolletti", "Río Negro", "Argentina", -38.9339, -67.9903, AR_SLA, ["cipolletti"]],
  ["ar-rn-elbolson", "El Bolsón", "Río Negro", "Argentina", -41.9645, -71.5333, AR_SLA, ["el bolson"]],
  ["ar-rn-lasgrutas", "Las Grutas", "Río Negro", "Argentina", -40.8069, -65.0897, AR_SLA, ["las grutas", "san antonio oeste"]],
  ["ar-chu-comodoro", "Comodoro Rivadavia", "Chubut", "Argentina", -45.8641, -67.4966, AR_CAT, ["comodoro rivadavia", "rada tilly"]],
  ["ar-chu-madryn", "Puerto Madryn", "Chubut", "Argentina", -42.7692, -65.0385, AR_CAT, ["puerto madryn", "madryn"]],
  ["ar-chu-trelew", "Trelew", "Chubut", "Argentina", -43.2489, -65.3051, AR_CAT, ["trelew"]],
  ["ar-chu-rawson", "Rawson", "Chubut", "Argentina", -43.3002, -65.1023, AR_CAT, ["rawson chubut", "chubut"]],
  ["ar-chu-esquel", "Esquel", "Chubut", "Argentina", -42.9115, -71.3195, AR_CAT, ["esquel"]],
  ["ar-sc-riogallegos", "Río Gallegos", "Santa Cruz", "Argentina", -51.6226, -69.2181, AR_RGL, ["rio gallegos", "santa cruz argentina"]],
  ["ar-sc-caletaolivia", "Caleta Olivia", "Santa Cruz", "Argentina", -46.4393, -67.5281, AR_RGL, ["caleta olivia"]],
  ["ar-sc-elcalafate", "El Calafate", "Santa Cruz", "Argentina", -50.3379, -72.2648, AR_RGL, ["el calafate", "calafate"]],
  ["ar-sc-elchalten", "El Chaltén", "Santa Cruz", "Argentina", -49.3315, -72.8863, AR_RGL, ["el chalten", "chalten"]],
  ["ar-ushu", "Ushuaia", "Tierra del Fuego", "Argentina", -54.8019, -68.303, AR_USH, ["ushuaia", "tierra del fuego"]],
  ["ar-tdf-riogrande", "Río Grande", "Tierra del Fuego", "Argentina", -53.7877, -67.7095, AR_USH, ["rio grande"]],

  // =========================================================================
  // AMÉRICA LATINA Y CARIBE (Ampliado)
  // =========================================================================
  ["uy-mvd", "Montevideo", "Montevideo", "Uruguay", -34.9011, -56.1645, "America/Montevideo", ["montevideo", "uruguay"]],
  ["uy-pde", "Punta del Este", "Maldonado", "Uruguay", -34.9667, -54.95, "America/Montevideo", ["punta del este", "maldonado"]],
  ["uy-col", "Colonia del Sacramento", "Colonia", "Uruguay", -34.4626, -57.84, "America/Montevideo", ["colonia", "colonia del sacramento"]],
  ["uy-salto", "Salto", "Salto", "Uruguay", -31.3833, -57.9667, "America/Montevideo", ["salto uruguay"]],
  ["uy-paysandu", "Paysandú", "Paysandú", "Uruguay", -32.3214, -58.0756, "America/Montevideo", ["paysandu"]],

  ["cl-scl", "Santiago", "Región Metropolitana", "Chile", -33.4489, -70.6693, "America/Santiago", ["santiago de chile", "chile"]],
  ["cl-valpo", "Valparaíso", "Valparaíso", "Chile", -33.0472, -71.6127, "America/Santiago", ["valparaiso", "vina del mar"]],
  ["cl-ccp", "Concepción", "Biobío", "Chile", -36.8201, -73.0444, "America/Santiago", ["concepcion chile"]],
  ["cl-laserena", "La Serena", "Coquimbo", "Chile", -29.9027, -71.2519, "America/Santiago", ["la serena", "coquimbo"]],
  ["cl-antof", "Antofagasta", "Antofagasta", "Chile", -23.6509, -70.3975, "America/Santiago", ["antofagasta"]],
  ["cl-temuco", "Temuco", "La Araucanía", "Chile", -38.7359, -72.5904, "America/Santiago", ["temuco"]],
  ["cl-pmt", "Puerto Montt", "Los Lagos", "Chile", -41.4693, -72.9424, "America/Santiago", ["puerto montt", "puerto varas"]],
  ["cl-puq", "Punta Arenas", "Magallanes", "Chile", -53.1638, -70.9171, "America/Punta_Arenas", ["punta arenas"]],

  ["br-sao", "São Paulo", "SP", "Brasil", -23.5505, -46.6333, "America/Sao_Paulo", ["sao paulo", "san pablo", "brasil"]],
  ["br-rio", "Río de Janeiro", "RJ", "Brasil", -22.9068, -43.1729, "America/Sao_Paulo", ["rio de janeiro", "rio"]],
  ["br-poa", "Porto Alegre", "RS", "Brasil", -30.0346, -51.2177, "America/Sao_Paulo", ["porto alegre"]],
  ["br-fln", "Florianópolis", "SC", "Brasil", -27.5954, -48.548, "America/Sao_Paulo", ["florianopolis", "floripa"]],
  ["br-cwb", "Curitiba", "PR", "Brasil", -25.4284, -49.2733, "America/Sao_Paulo", ["curitiba"]],
  ["br-bhz", "Belo Horizonte", "MG", "Brasil", -19.9167, -43.9345, "America/Sao_Paulo", ["belo horizonte"]],
  ["br-bsb", "Brasilia", "DF", "Brasil", -15.7939, -47.8828, "America/Sao_Paulo", ["brasilia"]],
  ["br-ssa", "Salvador de Bahía", "BA", "Brasil", -12.9714, -38.5014, "America/Bahia", ["salvador", "salvador de bahia"]],

  ["py-asu", "Asunción", "Capital", "Paraguay", -25.2637, -57.5759, "America/Asuncion", ["asuncion", "paraguay"]],
  ["py-cde", "Ciudad del Este", "Alto Paraná", "Paraguay", -25.5097, -54.6111, "America/Asuncion", ["ciudad del este"]],
  ["py-enc", "Encarnación", "Itapúa", "Paraguay", -27.3306, -55.8667, "America/Asuncion", ["encarnacion"]],

  ["bo-lpz", "La Paz", "La Paz", "Bolivia", -16.4897, -68.1193, "America/La_Paz", ["la paz", "bolivia"]],
  ["bo-scz", "Santa Cruz de la Sierra", "Santa Cruz", "Bolivia", -17.7833, -63.1821, "America/La_Paz", ["santa cruz de la sierra", "santa cruz bolivia"]],
  ["bo-cbb", "Cochabamba", "Cochabamba", "Bolivia", -17.3895, -66.1568, "America/La_Paz", ["cochabamba"]],

  ["pe-lim", "Lima", "Lima", "Perú", -12.0464, -77.0428, "America/Lima", ["lima", "peru"]],
  ["pe-cuz", "Cusco", "Cusco", "Perú", -13.5319, -71.9675, "America/Lima", ["cusco", "cuzco"]],
  ["pe-aqp", "Arequipa", "Arequipa", "Perú", -16.409, -71.5375, "America/Lima", ["arequipa"]],

  ["ec-uio", "Quito", "Pichincha", "Ecuador", -0.1807, -78.4678, "America/Guayaquil", ["quito", "ecuador"]],
  ["ec-gye", "Guayaquil", "Guayas", "Ecuador", -2.171, -79.9224, "America/Guayaquil", ["guayaquil"]],

  ["co-bog", "Bogotá", "Cundinamarca", "Colombia", 4.711, -74.0721, "America/Bogota", ["bogota", "colombia"]],
  ["co-mde", "Medellín", "Antioquia", "Colombia", 6.2442, -75.5812, "America/Bogota", ["medellin"]],
  ["co-clo", "Cali", "Valle del Cauca", "Colombia", 3.4516, -76.532, "America/Bogota", ["cali"]],
  ["co-ctg", "Cartagena", "Bolívar", "Colombia", 10.391, -75.4794, "America/Bogota", ["cartagena", "barranquilla"]],

  ["ve-ccs", "Caracas", "Distrito Capital", "Venezuela", 10.4806, -66.9036, "America/Caracas", ["caracas", "venezuela"]],
  ["ve-mar", "Maracaibo", "Zulia", "Venezuela", 10.6427, -71.6125, "America/Caracas", ["maracaibo"]],

  ["mx-cdmx", "Ciudad de México", "CDMX", "México", 19.4326, -99.1332, "America/Mexico_City", ["cdmx", "mexico df", "ciudad de mexico", "mexico"]],
  ["mx-gdl", "Guadalajara", "Jalisco", "México", 20.6597, -103.3496, "America/Mexico_City", ["guadalajara"]],
  ["mx-mty", "Monterrey", "Nuevo León", "México", 25.6866, -100.3161, "America/Monterrey", ["monterrey"]],
  ["mx-pue", "Puebla", "Puebla", "México", 19.0414, -98.2063, "America/Mexico_City", ["puebla"]],
  ["mx-cun", "Cancún", "Quintana Roo", "México", 21.1619, -86.8515, "America/Cancun", ["cancun", "playa del carmen"]],
  ["mx-mid", "Mérida", "Yucatán", "México", 20.9674, -89.5926, "America/Merida", ["merida mexico"]],
  ["mx-tij", "Tijuana", "Baja California", "México", 32.5149, -117.0382, "America/Tijuana", ["tijuana"]],

  ["cr-sjo", "San José", "San José", "Costa Rica", 9.9281, -84.0907, "America/Costa_Rica", ["san jose costa rica", "costa rica"]],
  ["pa-pty", "Ciudad de Panamá", "Panamá", "Panamá", 8.9824, -79.5199, "America/Panama", ["panama", "ciudad de panama"]],
  ["gt-gua", "Ciudad de Guatemala", "Guatemala", "Guatemala", 14.6349, -90.5069, "America/Guatemala", ["guatemala"]],
  ["do-sdq", "Santo Domingo", "Distrito Nacional", "República Dominicana", 18.4861, -69.9312, "America/Santo_Domingo", ["santo domingo", "republica dominicana"]],
  ["cu-hav", "La Habana", "La Habana", "Cuba", 23.1136, -82.3666, "America/Havana", ["la habana", "cuba"]],
  ["pr-sju", "San Juan", "Puerto Rico", "Puerto Rico", 18.4655, -66.1057, "America/Puerto_Rico", ["san juan puerto rico", "puerto rico"]],

  // =========================================================================
  // ESPAÑA Y EUROPA
  // =========================================================================
  ["es-mad", "Madrid", "Comunidad de Madrid", "España", 40.4168, -3.7038, "Europe/Madrid", ["madrid", "espana"]],
  ["es-bcn", "Barcelona", "Cataluña", "España", 41.3874, 2.1686, "Europe/Madrid", ["barcelona"]],
  ["es-vlc", "Valencia", "Comunidad Valenciana", "España", 39.4699, -0.3763, "Europe/Madrid", ["valencia espana"]],
  ["es-svq", "Sevilla", "Andalucía", "España", 37.3891, -5.9845, "Europe/Madrid", ["sevilla"]],
  ["es-agp", "Málaga", "Andalucía", "España", 36.7213, -4.4214, "Europe/Madrid", ["malaga", "marbella"]],
  ["es-bio", "Bilbao", "País Vasco", "España", 43.263, -2.935, "Europe/Madrid", ["bilbao", "san sebastian"]],
  ["es-zaz", "Zaragoza", "Aragón", "España", 41.6488, -0.8891, "Europe/Madrid", ["zaragoza"]],
  ["es-pmi", "Palma de Mallorca", "Islas Baleares", "España", 39.5696, 2.6502, "Europe/Madrid", ["palma", "mallorca", "ibiza"]],
  ["es-grx", "Granada", "Andalucía", "España", 37.1773, -3.5986, "Europe/Madrid", ["granada"]],
  ["es-alc", "Alicante", "Comunidad Valenciana", "España", 38.3452, -0.481, "Europe/Madrid", ["alicante"]],
  ["es-vgo", "Vigo", "Galicia", "España", 42.2406, -8.7207, "Europe/Madrid", ["vigo", "a coruna", "santiago de compostela"]],
  ["es-lpa", "Las Palmas de Gran Canaria", "Canarias", "España", 28.1235, -15.4363, "Atlantic/Canary", ["canarias", "las palmas", "tenerife"]],

  ["gb-lon", "Londres", "Inglaterra", "Reino Unido", 51.5074, -0.1278, "Europe/London", ["londres", "london", "reino unido"]],
  ["fr-par", "París", "Île-de-France", "Francia", 48.8566, 2.3522, "Europe/Paris", ["paris", "francia"]],
  ["it-rom", "Roma", "Lacio", "Italia", 41.9028, 12.4964, "Europe/Rome", ["roma", "italia"]],
  ["it-mil", "Milán", "Lombardía", "Italia", 45.4642, 9.19, "Europe/Rome", ["milan", "milano"]],
  ["it-nap", "Nápoles", "Campania", "Italia", 40.8518, 14.2681, "Europe/Rome", ["napoles", "napoli"]],
  ["pt-lis", "Lisboa", "Lisboa", "Portugal", 38.7223, -9.1393, "Europe/Lisbon", ["lisboa", "portugal"]],
  ["pt-opo", "Oporto", "Norte", "Portugal", 41.1579, -8.6291, "Europe/Lisbon", ["oporto", "porto"]],
  ["de-ber", "Berlín", "Berlín", "Alemania", 52.52, 13.405, "Europe/Berlin", ["berlin", "alemania"]],
  ["de-muc", "Múnich", "Baviera", "Alemania", 48.1351, 11.582, "Europe/Berlin", ["munich", "munchen"]],
  ["nl-ams", "Ámsterdam", "Holanda Septentrional", "Países Bajos", 52.3676, 4.9041, "Europe/Amsterdam", ["amsterdam", "holanda", "paises bajos"]],
  ["be-bru", "Bruselas", "Bruselas", "Bélgica", 50.8503, 4.3517, "Europe/Brussels", ["bruselas", "belgica"]],
  ["ch-zrh", "Zúrich", "Zúrich", "Suiza", 47.3769, 8.5417, "Europe/Zurich", ["zurich", "suiza", "ginebra"]],
  ["at-vie", "Viena", "Viena", "Austria", 48.2082, 16.3738, "Europe/Vienna", ["viena", "austria"]],
  ["ie-dub", "Dublín", "Leinster", "Irlanda", 53.3498, -6.2603, "Europe/Dublin", ["dublin", "irlanda"]],
  ["cz-prg", "Praga", "Bohemia", "República Checa", 50.0755, 14.4378, "Europe/Prague", ["praga"]],
  ["gr-ath", "Atenas", "Ática", "Grecia", 37.9838, 23.7275, "Europe/Athens", ["atenas", "grecia"]],
  ["se-sto", "Estocolmo", "Estocolmo", "Suecia", 59.3293, 18.0686, "Europe/Stockholm", ["estocolmo", "suecia"]],

  // =========================================================================
  // ESTADOS UNIDOS, CANADÁ Y OTROS DESTINOS GLOBALES
  // =========================================================================
  ["us-nyc", "Nueva York", "NY", "Estados Unidos", 40.7128, -74.006, "America/New_York", ["new york", "nueva york", "eeuu"]],
  ["us-mia", "Miami", "FL", "Estados Unidos", 25.7617, -80.1918, "America/New_York", ["miami", "orlando", "florida"]],
  ["us-lax", "Los Ángeles", "CA", "Estados Unidos", 34.0522, -118.2437, "America/Los_Angeles", ["los angeles", "california"]],
  ["us-sfo", "San Francisco", "CA", "Estados Unidos", 37.7749, -122.4194, "America/Los_Angeles", ["san francisco california"]],
  ["us-chi", "Chicago", "IL", "Estados Unidos", 41.8781, -87.6298, "America/Chicago", ["chicago"]],
  ["us-hou", "Houston", "TX", "Estados Unidos", 29.7604, -95.3698, "America/Chicago", ["houston", "texas", "austin", "dallas"]],
  ["us-bos", "Boston", "MA", "Estados Unidos", 42.3601, -71.0589, "America/New_York", ["boston"]],
  ["us-dc", "Washington D. C.", "DC", "Estados Unidos", 38.9072, -77.0369, "America/New_York", ["washington"]],
  ["us-sea", "Seattle", "WA", "Estados Unidos", 47.6062, -122.3321, "America/Los_Angeles", ["seattle"]],

  ["ca-yyz", "Toronto", "Ontario", "Canadá", 43.6532, -79.3832, "America/Toronto", ["toronto", "canada"]],
  ["ca-yul", "Montreal", "Quebec", "Canadá", 45.5017, -73.5673, "America/Toronto", ["montreal"]],
  ["ca-yvr", "Vancouver", "Columbia Británica", "Canadá", 49.2827, -123.1207, "America/Vancouver", ["vancouver"]],

  ["au-syd", "Sídney", "Nueva Gales del Sur", "Australia", -33.8688, 151.2093, "Australia/Sydney", ["sidney", "sydney", "australia"]],
  ["au-mel", "Melbourne", "Victoria", "Australia", -37.8136, 144.9631, "Australia/Melbourne", ["melbourne"]],
  ["nz-akl", "Auckland", "Auckland", "Nueva Zelanda", -36.8485, 174.7633, "Pacific/Auckland", ["auckland", "nueva zelanda"]],
  ["jp-tyo", "Tokio", "Kanto", "Japón", 35.6762, 139.6503, "Asia/Tokyo", ["tokio", "tokyo", "japon"]],
  ["il-tlv", "Tel Aviv", "Tel Aviv", "Israel", 32.0853, 34.7818, "Asia/Jerusalem", ["tel aviv", "jerusalen", "israel"]],
];

export const OFFLINE_CITIES: OfflineCity[] = RAW_CITIES.map(
  ([id, name, region, country, latitude, longitude, timezone, aliases]) => {
    const showRegion = region && region.toLowerCase() !== name.toLowerCase() && region !== "CABA";
    const displayName = showRegion ? `${name}, ${region}, ${country}` : `${name}, ${country}`;
    return {
      id,
      name,
      region,
      country,
      displayName,
      aliases: aliases || [name.toLowerCase()],
      latitude,
      longitude,
      timezone,
    };
  }
);

export const COMMON_TIMEZONES = [
  "America/Argentina/Buenos_Aires",
  "America/Argentina/Cordoba",
  "America/Argentina/San_Luis",
  "America/Argentina/Mendoza",
  "America/Argentina/Salta",
  "America/Argentina/Jujuy",
  "America/Argentina/Tucuman",
  "America/Argentina/Catamarca",
  "America/Argentina/La_Rioja",
  "America/Argentina/San_Juan",
  "America/Argentina/Rio_Gallegos",
  "America/Argentina/Ushuaia",
  "America/Montevideo",
  "America/Santiago",
  "America/Sao_Paulo",
  "America/Asuncion",
  "America/La_Paz",
  "America/Lima",
  "America/Bogota",
  "America/Caracas",
  "America/Mexico_City",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Europe/Madrid",
  "Europe/London",
  "Europe/Paris",
  "Europe/Rome",
  "UTC",
];

function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[,().\-/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchOfflineCities(query: string, limit = 10): OfflineCity[] {
  const q = normalizeText(query);
  if (!q) return OFFLINE_CITIES.slice(0, limit);

  const tokens = q.split(" ").filter(Boolean);
  const scored: { city: OfflineCity; score: number }[] = [];

  for (const city of OFFLINE_CITIES) {
    const cityNorm = normalizeText(city.name);
    const regionNorm = normalizeText(city.region);
    const fullNorm = normalizeText(city.displayName);
    const aliasNorms = city.aliases.map(normalizeText);
    const haystack = `${fullNorm} ${aliasNorms.join(" ")}`;

    let best = 0;
    if (cityNorm === q) best = 400;
    else if (aliasNorms.some((a) => a === q)) best = 360;
    else if (cityNorm.startsWith(q)) best = 290;
    else if (aliasNorms.some((a) => a.startsWith(q))) best = 240;
    else if (cityNorm.includes(q)) best = 200;
    else if (regionNorm === q) best = 185;
    else if (fullNorm.includes(q)) best = 150;
    else if (aliasNorms.some((a) => a.includes(q))) best = 130;
    else if (tokens.length > 1 && tokens.every((t) => haystack.includes(t))) {
      best = 140 + (cityNorm.includes(tokens[0]) ? 50 : 0);
    }

    if (best > 0) scored.push({ city, score: best });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.city);
}

export function formatCoordDms(val: number, isLat: boolean): string {
  const hemi = isLat ? (val >= 0 ? "N" : "S") : val >= 0 ? "E" : "W";
  const totalMin = Math.round(Math.abs(val) * 60);
  const deg = Math.floor(totalMin / 60);
  const min = String(totalMin % 60).padStart(2, "0");
  return `${deg}°${min}'${hemi}`;
}
