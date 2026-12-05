import {
  AspectBalanceStatus,
  ConditionalNote,
  ConditionRule,
  HouseCusp,
  InterceptedAxisData,
  MatchedConditionalNote,
  PlanetAspectBalance,
  RawChartData,
} from "../types/astrology";

const SIGN_INDEX_MAP: Record<string, number> = {
  aries: 0,
  taurus: 1,
  gemini: 2,
  cancer: 3,
  leo: 4,
  virgo: 5,
  libra: 6,
  scorpio: 7,
  sagittarius: 8,
  capricorn: 9,
  aquarius: 10,
  pisces: 11,
};

const SIGN_NAMES_ES: Record<string, string> = {
  aries: "Aries",
  taurus: "Tauro",
  gemini: "Géminis",
  cancer: "Cáncer",
  leo: "Leo",
  virgo: "Virgo",
  libra: "Libra",
  scorpio: "Escorpio",
  sagittarius: "Sagitario",
  capricorn: "Capricornio",
  aquarius: "Acuario",
  pisces: "Piscis",
};

const SIGN_GLYPHS: Record<string, string> = {
  aries: "♈",
  taurus: "♉",
  gemini: "♊",
  cancer: "♋",
  leo: "♌",
  virgo: "♍",
  libra: "♎",
  scorpio: "♏",
  sagittarius: "♐",
  capricorn: "♑",
  aquarius: "♒",
  pisces: "♓",
};

const AXIS_KEYS: [string, string, string][] = [
  ["aries", "libra", "aries_libra"],
  ["taurus", "scorpio", "taurus_scorpio"],
  ["gemini", "sagittarius", "gemini_sagittarius"],
  ["cancer", "capricorn", "cancer_capricorn"],
  ["leo", "aquarius", "leo_aquarius"],
  ["virgo", "pisces", "virgo_pisces"],
];

const norm360 = (deg: number): number => ((deg % 360) + 360) % 360;

/**
 * Comprueba si un signo zodiacal aparece en la cúspide de la casa o está contenido
 * (parcial o totalmente interceptado) dentro del arco angular [cusp(house), cusp(house+1)).
 */
export function isSignInHouse(signKey: string, houseNum: number, houses: HouseCusp[]): boolean {
  if (houses.length !== 12 || houseNum < 1 || houseNum > 12) return false;
  const hCur = houses[houseNum - 1];
  const hNext = houses[houseNum % 12];
  if (hCur.signKey === signKey) return true;

  const signIdx = SIGN_INDEX_MAP[signKey];
  if (signIdx === undefined) return false;
  const signStart = signIdx * 30;
  const signMid = signStart + 15;

  const start = norm360(hCur.longitude);
  const span = norm360(hNext.longitude - start);
  const offStart = norm360(signStart - start);
  const offMid = norm360(signMid - start);

  // El signo entra en la casa si su inicio o su centro caen estrictamente dentro del arco de la casa
  return (offStart > 0 && offStart < span) || (offMid > 0 && offMid < span);
}

/**
 * Detecta automáticamente ejes de signos interceptados en cartas Placidus.
 * Un signo está interceptado cuando sus 30° completos quedan contenidos dentro de una sola casa
 * sin tocar ninguna de las 12 cúspides.
 */
export function detectInterceptedAxes(houses: HouseCusp[]): InterceptedAxisData[] {
  if (houses.length !== 12) return [];
  const interceptedBySign: Record<string, number> = {};

  for (let i = 0; i < 12; i++) {
    const start = norm360(houses[i].longitude);
    const end = norm360(houses[(i + 1) % 12].longitude);
    const span = norm360(end - start);
    if (span <= 30.001) continue;

    for (const [sKey, sIdx] of Object.entries(SIGN_INDEX_MAP)) {
      const sStart = sIdx * 30;
      const offStart = norm360(sStart - start);
      // Los 30° completos del signo caben dentro del arco (0, span)
      if (offStart > 0.001 && offStart + 30 < span - 0.001) {
        interceptedBySign[sKey] = i + 1;
      }
    }
  }

  const axes: InterceptedAxisData[] = [];
  for (const [s1, s2, axisKey] of AXIS_KEYS) {
    if (interceptedBySign[s1] && interceptedBySign[s2]) {
      axes.push({
        axisKey,
        sign1Key: s1,
        sign1Es: SIGN_NAMES_ES[s1],
        sign1Glyph: SIGN_GLYPHS[s1],
        house1: interceptedBySign[s1],
        sign2Key: s2,
        sign2Es: SIGN_NAMES_ES[s2],
        sign2Glyph: SIGN_GLYPHS[s2],
        house2: interceptedBySign[s2],
      });
    }
  }
  return axes;
}

/**
 * Evalúa de forma determinista y 100% offline si una regla bibliográfica condicional
 * aplica realmente a la carta natal calculada del usuario.
 */
export function evaluateCondition(
  rule: ConditionRule,
  rawChart: RawChartData
): { matched: boolean; reason: string } {
  const planetsByKey = new Map(rawChart.planets.map((p) => [p.key, p]));

  switch (rule.type) {
    case "sign_in_house": {
      if (rawChart.metadata.unknownTime || rawChart.houses.length !== 12) {
        return { matched: false, reason: "" };
      }
      const ok = isSignInHouse(rule.sign, rule.house, rawChart.houses);
      return {
        matched: ok,
        reason: ok ? `${SIGN_NAMES_ES[rule.sign] || rule.sign} presente en Casa ${rule.house}` : "",
      };
    }

    case "sign_on_cusp": {
      if (rawChart.metadata.unknownTime || rawChart.houses.length !== 12) {
        return { matched: false, reason: "" };
      }
      const cusp = rawChart.houses[rule.house - 1];
      const ok = Boolean(cusp && cusp.signKey === rule.sign);
      return {
        matched: ok,
        reason: ok ? `${SIGN_NAMES_ES[rule.sign] || rule.sign} en cúspide de Casa ${rule.house}` : "",
      };
    }

    case "planet_in_sign": {
      const p = planetsByKey.get(rule.planet);
      const ok = Boolean(p && p.signKey === rule.sign);
      return {
        matched: ok,
        reason: ok && p ? `${p.nameEs} en ${p.signEs}` : "",
      };
    }

    case "planet_in_element": {
      const p = planetsByKey.get(rule.planet);
      const ok = Boolean(p && p.element === rule.element);
      const elMap = { fire: "Fuego", earth: "Tierra", air: "Aire", water: "Agua" };
      return {
        matched: ok,
        reason: ok && p ? `${p.nameEs} en signo de ${elMap[rule.element]}` : "",
      };
    }

    case "planet_in_house": {
      const p = planetsByKey.get(rule.planet);
      const ok = Boolean(p && p.mathematicalHouse === rule.house);
      return {
        matched: ok,
        reason: ok && p ? `${p.nameEs} en Casa ${rule.house}` : "",
      };
    }

    case "planet_retrograde": {
      const p = planetsByKey.get(rule.planet);
      const ok = Boolean(p && p.displayRetrograde);
      return {
        matched: ok,
        reason: ok && p ? `${p.nameEs} retrógrado` : "",
      };
    }

    case "sun_same_sign_as_ac": {
      if (rawChart.metadata.unknownTime || rawChart.houses.length !== 12) {
        return { matched: false, reason: "" };
      }
      const sun = planetsByKey.get("sun");
      const ok = Boolean(sun && sun.signKey === rawChart.houses[0].signKey);
      return {
        matched: ok,
        reason: ok && sun ? `Sol y Ascendente en ${sun.signEs}` : "",
      };
    }

    case "planet_aspect_nature": {
      const match = rawChart.aspects.find(
        (a) =>
          a.major &&
          a.nature === rule.nature &&
          (a.point1Key === rule.planet || a.point2Key === rule.planet)
      );
      const natEs =
        rule.nature === "tense"
          ? "aspectos tensos"
          : rule.nature === "harmonious"
          ? "aspectos armónicos"
          : "conjunciones";
      return {
        matched: Boolean(match),
        reason: match ? `Presenta ${natEs} (${match.point1Glyph}${match.glyph}${match.point2Glyph})` : "",
      };
    }

    case "has_aspect_between": {
      const match = rawChart.aspects.find((a) => {
        const pairMatch =
          (a.point1Key === rule.planet1 && a.point2Key === rule.planet2) ||
          (a.point1Key === rule.planet2 && a.point2Key === rule.planet1);
        if (!pairMatch || !a.major) return false;
        if (!rule.nature || rule.nature === "any") return true;
        return a.nature === rule.nature;
      });
      return {
        matched: Boolean(match),
        reason: match ? `${match.point1Es} ${match.aspectEs} ${match.point2Es}` : "",
      };
    }

    default:
      return { matched: false, reason: "" };
  }
}

export function filterConditionalNotes(
  notes: ConditionalNote[] | undefined,
  rawChart: RawChartData
): { matched: MatchedConditionalNote[]; filteredOutCount: number } {
  if (!notes || notes.length === 0) {
    return { matched: [], filteredOutCount: 0 };
  }
  const matched: MatchedConditionalNote[] = [];
  let filteredOutCount = 0;

  for (const n of notes) {
    const res = evaluateCondition(n.condition, rawChart);
    if (res.matched) {
      matched.push({
        label: n.label,
        text: n.text,
        matchReason: res.reason,
      });
    } else {
      filteredOutCount += 1;
    }
  }
  return { matched, filteredOutCount };
}

const BENEFIC_CONJ_BODIES = new Set(["jupiter", "venus", "sun", "moon", "mercury", "ac", "mc"]);
const DEMANDING_CONJ_BODIES = new Set(["saturn", "pluto", "mars", "uranus", "neptune", "chiron"]);

/**
 * Evalúa el balance REAL de aspectos mayores de un planeta dentro de su carta
 * (y en Revolución Solar también incluye contactos estrechos RS → Carta Natal).
 */
export function evaluatePlanetAspectBalance(
  planetKey: string,
  rawChart: RawChartData
): PlanetAspectBalance {
  const harmoniousLabels: string[] = [];
  const tenseLabels: string[] = [];
  const conjunctionLabels: string[] = [];

  let harmScore = 0;
  let tenseScore = 0;
  let partileCount = 0;

  for (const asp of rawChart.aspects) {
    if (!asp.major) continue;
    if (asp.point1Key !== planetKey && asp.point2Key !== planetKey) continue;
    const otherKey = asp.point1Key === planetKey ? asp.point2Key : asp.point1Key;
    const otherEs = asp.point1Key === planetKey ? asp.point2Es : asp.point1Es;
    if (asp.isPartile) partileCount += 1;
    const lbl = `${asp.aspectEs} ${otherEs} (${asp.orb.toFixed(1)}°${asp.isPartile ? " · Partil" : ""})`;

    if (asp.nature === "harmonious") {
      harmoniousLabels.push(lbl);
      harmScore += 1;
    } else if (asp.nature === "tense") {
      tenseLabels.push(lbl);
      tenseScore += 1;
    } else if (asp.nature === "conjunction") {
      conjunctionLabels.push(lbl);
      if (DEMANDING_CONJ_BODIES.has(otherKey)) {
        tenseLabels.push(lbl);
        tenseScore += 1;
      } else if (BENEFIC_CONJ_BODIES.has(otherKey)) {
        harmoniousLabels.push(lbl);
        harmScore += 1;
      }
    }
  }

  // En Revolución Solar, considerar también contactos directos del planeta RS a planetas natales
  if (rawChart.chartType === "solar_return" && rawChart.solarReturn?.crossAspects?.length) {
    for (const ca of rawChart.solarReturn.crossAspects) {
      if (ca.srPointKey !== planetKey) continue;
      if (ca.isPartile) partileCount += 1;
      const lbl = `${ca.aspectEs} ${ca.natalPointEs} (${ca.orb.toFixed(1)}°${ca.isPartile ? " · Partil" : ""})`;
      if (ca.nature === "harmonious") {
        harmoniousLabels.push(lbl);
        harmScore += 1;
      } else if (ca.nature === "tense") {
        tenseLabels.push(lbl);
        tenseScore += 1;
      } else if (ca.nature === "conjunction") {
        conjunctionLabels.push(lbl);
        if (DEMANDING_CONJ_BODIES.has(ca.natalPointKey)) {
          tenseLabels.push(lbl);
          tenseScore += 1;
        } else {
          harmoniousLabels.push(lbl);
          harmScore += 1;
        }
      }
    }
  }

  let status: AspectBalanceStatus = "unaspected";
  let summaryText =
    "En tu carta no recibe aspectos mayores estrechos, por lo que actúa de forma autónoma y directa según su signo y casa.";

  if (harmScore > 0 && tenseScore === 0) {
    status = "harmonious";
    summaryText = `Recibe aspectos armónicos (${harmoniousLabels.slice(0, 4).join(", ")}), lo que favorece que esta energía fluya con naturalidad.`;
  } else if (tenseScore > 0 && harmScore === 0) {
    status = "tense";
    summaryText = `Recibe aspectos tensos (${tenseLabels.slice(0, 4).join(", ")}), lo que activa retos concretos que piden conciencia y trabajo activo.`;
  } else if (harmScore > 0 && tenseScore > 0) {
    status = "mixed";
    summaryText = `Combina apoyos armónicos (${harmoniousLabels.slice(0, 3).join(", ")}) con tensiones activas (${tenseLabels.slice(0, 3).join(", ")}), alternando facilidad y desafío.`;
  }

  if (partileCount > 0) {
    summaryText +=
      partileCount === 1
        ? " Incluye un aspecto partil (orbe < 1°), cuya manifestación resulta especialmente directa, intensa y visible en la vida cotidiana."
        : ` Incluye ${partileCount} aspectos partiles (orbe < 1°), cuya manifestación resulta especialmente directa, intensa y visible en la vida cotidiana.`;
  }

  return {
    status,
    harmoniousCount: harmScore,
    tenseCount: tenseScore,
    conjunctionCount: conjunctionLabels.length,
    harmoniousLabels,
    tenseLabels,
    conjunctionLabels,
    summaryText,
  };
}

/**
 * Evalúa el balance real de aspectos de una Casa según su regente y los planetas que la ocupan.
 */
export function evaluateHouseAspectBalance(
  houseNum: number,
  rawChart: RawChartData
): PlanetAspectBalance {
  const cusp = rawChart.houses[houseNum - 1];
  if (!cusp) {
    return {
      status: "unaspected",
      harmoniousCount: 0,
      tenseCount: 0,
      conjunctionCount: 0,
      harmoniousLabels: [],
      tenseLabels: [],
      conjunctionLabels: [],
      summaryText: "",
    };
  }

  const keysToCheck = new Set<string>([cusp.rulerKey]);
  for (const p of rawChart.planets) {
    if (p.mathematicalHouse === houseNum) keysToCheck.add(p.key);
  }

  const harmoniousLabels: string[] = [];
  const tenseLabels: string[] = [];
  const conjunctionLabels: string[] = [];
  let harmScore = 0;
  let tenseScore = 0;

  for (const pk of keysToCheck) {
    const b = evaluatePlanetAspectBalance(pk, rawChart);
    harmScore += b.harmoniousCount;
    tenseScore += b.tenseCount;
    const pName = rawChart.planets.find((x) => x.key === pk)?.nameEs || pk;
    for (const h of b.harmoniousLabels.slice(0, 2)) harmoniousLabels.push(`${pName}: ${h}`);
    for (const t of b.tenseLabels.slice(0, 2)) tenseLabels.push(`${pName}: ${t}`);
    for (const c of b.conjunctionLabels.slice(0, 2)) conjunctionLabels.push(`${pName}: ${c}`);
  }

  let status: AspectBalanceStatus = "unaspected";
  let summaryText = `El regente de esta casa (${cusp.rulerEs}) no presenta aspectos mayores estrechos, dando una expresión directa a esta área.`;
  if (harmScore > 0 && tenseScore === 0) {
    status = "harmonious";
    summaryText = `Esta casa cuenta con aspectos predominantemente armónicos (${harmoniousLabels.slice(0, 3).join(" · ")}), facilitando el despliegue de sus temas.`;
  } else if (tenseScore > 0 && harmScore === 0) {
    status = "tense";
    summaryText = `Esta casa presenta aspectos predominantemente tensos (${tenseLabels.slice(0, 3).join(" · ")}), exigiendo decisiones firmes y madurez en sus asuntos.`;
  } else if (harmScore > 0 && tenseScore > 0) {
    status = "mixed";
    summaryText = `Esta casa combina apoyos (${harmoniousLabels.slice(0, 2).join(" · ")}) y tensiones (${tenseLabels.slice(0, 2).join(" · ")}), integrando recursos y aprendizajes activos.`;
  }

  return {
    status,
    harmoniousCount: harmScore,
    tenseCount: tenseScore,
    conjunctionCount: conjunctionLabels.length,
    harmoniousLabels,
    tenseLabels,
    conjunctionLabels,
    summaryText,
  };
}

/**
 * Selecciona estrictamente qué polaridades (Luz vs Sombra) corresponden mostrar
 * según el balance real de aspectos del planeta o la casa.
 */
export function selectPolaritiesByBalance(
  light: string[],
  shadow: string[],
  balance: PlanetAspectBalance
): { light: string[]; shadow: string[] } {
  if (balance.status === "harmonious") {
    return { light, shadow: [] };
  }
  if (balance.status === "tense") {
    return { light: [], shadow };
  }
  if (balance.status === "unaspected") {
    return { light, shadow: [] };
  }
  return { light, shadow };
}
