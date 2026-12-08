// 1. Howard Sasportas — Las doce casas (Planetas, Quirón y Nodos en Casas, purificado con conditional_notes)
import sunHouseKb from "../knowledge/sasportas/planets_in_houses/sun.json";
import moonHouseKb from "../knowledge/sasportas/planets_in_houses/moon.json";
import mercuryHouseKb from "../knowledge/sasportas/planets_in_houses/mercury.json";
import venusHouseKb from "../knowledge/sasportas/planets_in_houses/venus.json";
import marsHouseKb from "../knowledge/sasportas/planets_in_houses/mars.json";
import jupiterHouseKb from "../knowledge/sasportas/planets_in_houses/jupiter.json";
import saturnHouseKb from "../knowledge/sasportas/planets_in_houses/saturn.json";
import uranusHouseKb from "../knowledge/sasportas/planets_in_houses/uranus.json";
import neptuneHouseKb from "../knowledge/sasportas/planets_in_houses/neptune.json";
import plutoHouseKb from "../knowledge/sasportas/planets_in_houses/pluto.json";
import chironHouseKb from "../knowledge/sasportas/planets_in_houses/chiron.json";
import nodesHouseKb from "../knowledge/sasportas/planets_in_houses/nodes.json";

// 2. Stephen Arroyo — Manual de Interpretación de la Carta Natal (Planetas en Signos)
import sunSignKb from "../knowledge/arroyo/planets_in_signs/sun.json";
import moonSignKb from "../knowledge/arroyo/planets_in_signs/moon.json";
import mercurySignKb from "../knowledge/arroyo/planets_in_signs/mercury.json";
import venusSignKb from "../knowledge/arroyo/planets_in_signs/venus.json";
import marsSignKb from "../knowledge/arroyo/planets_in_signs/mars.json";
import jupiterSignKb from "../knowledge/arroyo/planets_in_signs/jupiter.json";
import saturnSignKb from "../knowledge/arroyo/planets_in_signs/saturn.json";
import outerSignKb from "../knowledge/arroyo/planets_in_signs/outer.json";

// 3. Eugenio Carutti — Ascendentes en Astrología
import caruttiAscKb from "../knowledge/carutti/ascendants.json";

// 4. Sue Tompkins — Los Aspectos en Astrología
import sunAspKb from "../knowledge/tompkins/aspects/sun.json";
import moonAspKb from "../knowledge/tompkins/aspects/moon.json";
import mercuryAspKb from "../knowledge/tompkins/aspects/mercury.json";
import venusAspKb from "../knowledge/tompkins/aspects/venus.json";
import marsAspKb from "../knowledge/tompkins/aspects/mars.json";
import jupiterAspKb from "../knowledge/tompkins/aspects/jupiter.json";
import saturnAspKb from "../knowledge/tompkins/aspects/saturn.json";
import outerAspKb from "../knowledge/tompkins/aspects/outer.json";

// 5. Alejandra Vidal — Signos Interceptados
import vidalInterceptKb from "../knowledge/vidal/intercepted_axes.json";

// 6. Revolución Solar — Volguine · Marie Shea · Curso Revolución Solar (Módulos 2–8) · Fernando Roverano
import srAscSignsKb from "../knowledge/solar_return/ascendant_signs.json";
import srAscNatalHousesKb from "../knowledge/solar_return/asc_in_natal_houses.json";
import srSunHousesKb from "../knowledge/solar_return/sun_in_houses.json";
import srMoonKb from "../knowledge/solar_return/moon_in_sr.json";
import srPlanetsHousesKb from "../knowledge/solar_return/planets_in_houses.json";
import srPatternsKb from "../knowledge/solar_return/annual_patterns.json";

// 7. Sinastría de Parejas — Stephen Arroyo (Person-to-Person Astrology) · Liz Greene (Relationships and How to Survive Them)
import synElementsKb from "../knowledge/synastry/elements_compatibility.json";
import synMoonKb from "../knowledge/synastry/moon_relationship.json";
import synVenusKb from "../knowledge/synastry/venus_relationship.json";
import synMarsKb from "../knowledge/synastry/mars_relationship.json";
import synAspectsKb from "../knowledge/synastry/synastry_aspects.json";
import synCompositeOverlaysKb from "../knowledge/synastry/composite_and_overlays.json";

// 8. Tránsitos y Retrógrados / Temas de Casas — Módulo Tránsitos (Clases 1–9 + Cuadernillo) + Sasportas
import transitHousesKb from "../knowledge/transits/transit_planets_in_houses.json";
import transitAspectsKb from "../knowledge/transits/transit_aspects.json";
import retroHousesKb from "../knowledge/retrogrades_and_houses.json";

import {
  BibliographicBlock,
  ChartAnalysisData,
  CompositeSolarReturnAnalysisData,
  ConditionalNote,
  CuratedAscendantCard,
  CuratedAspectCard,
  CuratedHouseCuspCard,
  CuratedInterceptedCard,
  CuratedPlacementCard,
  CuratedSignCard,
  CuspRuleMode,
  ElementKey,
  PlanetAspectBalance,
  PlanetPosition,
  RawChartData,
  SolarReturnAnalysisData,
  SolarReturnCard,
  SynastryAnalysisData,
  TransitsAnalysisData,
} from "../types/astrology";
import {
  evaluateHouseAspectBalance,
  evaluatePlanetAspectBalance,
  filterConditionalNotes,
  selectPolaritiesByBalance,
} from "./relevance";

export const DEFAULT_CUSP_ORB_DEG = 3.0;

export const ROMAN_HOUSES: Record<number, string> = {
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
  5: "V",
  6: "VI",
  7: "VII",
  8: "VIII",
  9: "IX",
  10: "X",
  11: "XI",
  12: "XII",
};

interface RawHouseEntry {
  title?: string;
  summary?: string;
  keywords?: string[];
  light?: string[];
  shadow?: string[];
  growth_advice?: string;
  aspect_notes?: string | null;
  conditional_notes?: ConditionalNote[];
  pdf_page?: number | null;
}

interface RawPlanetHouseKb {
  planet: string;
  planet_es: string;
  source: { author: string; title: string; chapter: string };
  houses: Record<string, RawHouseEntry>;
}

interface RawSignEntry {
  title?: string;
  summary?: string;
  keywords?: string[];
  light?: string[];
  shadow?: string[];
  pdf_page?: number | null;
}

interface RawPlanetSignKb {
  planet: string;
  planet_es: string;
  source: { author: string; title: string; chapter: string };
  signs: Record<string, RawSignEntry>;
}

interface RawAspectPairEntry {
  title?: string;
  core?: string;
  conjunction?: string | null;
  harmonious?: string | null;
  tense?: string | null;
  keywords?: string[];
  light?: string[];
  shadow?: string[];
  pdf_page?: number | null;
}

interface RawAspectChapterKb {
  primary_planet: string;
  source: { author: string; title: string; chapter: string };
  pairs: Record<string, RawAspectPairEntry>;
}

const HOUSE_KB: Record<string, RawPlanetHouseKb> = {
  sun: sunHouseKb as RawPlanetHouseKb,
  moon: moonHouseKb as RawPlanetHouseKb,
  mercury: mercuryHouseKb as RawPlanetHouseKb,
  venus: venusHouseKb as RawPlanetHouseKb,
  mars: marsHouseKb as RawPlanetHouseKb,
  jupiter: jupiterHouseKb as RawPlanetHouseKb,
  saturn: saturnHouseKb as RawPlanetHouseKb,
  uranus: uranusHouseKb as RawPlanetHouseKb,
  neptune: neptuneHouseKb as RawPlanetHouseKb,
  pluto: plutoHouseKb as RawPlanetHouseKb,
  chiron: chironHouseKb as RawPlanetHouseKb,
  true_node: nodesHouseKb as RawPlanetHouseKb,
};

const SIGN_KB: Record<string, RawPlanetSignKb> = {
  sun: sunSignKb as RawPlanetSignKb,
  moon: moonSignKb as RawPlanetSignKb,
  mercury: mercurySignKb as RawPlanetSignKb,
  venus: venusSignKb as RawPlanetSignKb,
  mars: marsSignKb as RawPlanetSignKb,
  jupiter: jupiterSignKb as RawPlanetSignKb,
  saturn: saturnSignKb as RawPlanetSignKb,
};

const ASPECT_CHAPTERS: RawAspectChapterKb[] = [
  sunAspKb as RawAspectChapterKb,
  moonAspKb as RawAspectChapterKb,
  mercuryAspKb as RawAspectChapterKb,
  venusAspKb as RawAspectChapterKb,
  marsAspKb as RawAspectChapterKb,
  jupiterAspKb as RawAspectChapterKb,
  saturnAspKb as RawAspectChapterKb,
  outerAspKb as RawAspectChapterKb,
];

// Índice plano rápido de pares de Sue Tompkins ("sun_moon" -> { entry, source })
const ASPECT_PAIR_INDEX: Record<string, { entry: RawAspectPairEntry; source: RawAspectChapterKb["source"] }> = {};
for (const chap of ASPECT_CHAPTERS) {
  if (!chap?.pairs) continue;
  for (const [pairKey, entry] of Object.entries(chap.pairs)) {
    ASPECT_PAIR_INDEX[pairKey] = { entry, source: chap.source };
  }
}

const RETRO_HOUSES_DATA = retroHousesKb as {
  natalRetrogrades: Record<string, { badge: string; summary: string }>;
  transitRetrogrades: Record<string, string>;
  houseThemes: Record<string, { shortName: string; areaDescription: string; synastryOverlay: string }>;
};

const TRANSIT_HOUSES_DATA = transitHousesKb as {
  planets: Record<
    string,
    {
      tier: "personal" | "social" | "transpersonal";
      nameEs: string;
      role: string;
      retrogradeNote: string;
      houses: Record<string, { summary: string; keywords: string[]; opportunity: string; challenge: string }>;
    }
  >;
};

const TRANSIT_ASPECTS_DATA = transitAspectsKb as {
  aspectNatures: Record<string, string>;
  transits: Record<
    string,
    Record<string, { core: string; conjunction: string; harmonious: string; tense: string; keywords: string[] }>
  >;
};

const PARTILE_EXPLANATION =
  "Al formarse en el mismo grado exacto (orbe menor a 1°), este aspecto es partil: constituye la manifestación más directa, intensa y visible de esta energía, reflejándose con mucha fuerza en la vida real.";

const PARTILE_TRANSIT_EXPLANATION =
  "Al encontrarse en orbe partil (menor a 1°), este tránsito está en su punto exacto de máxima intensidad: es el momento en que su impacto se percibe con mayor claridad y fuerza en la vida real.";

function getHouseShort(houseNum: number): string {
  return RETRO_HOUSES_DATA.houseThemes?.[String(houseNum)]?.shortName || `área de Casa ${ROMAN_HOUSES[houseNum]}`;
}

function getHouseAreaDesc(houseNum: number): string {
  return RETRO_HOUSES_DATA.houseThemes?.[String(houseNum)]?.areaDescription || `los asuntos de la Casa ${ROMAN_HOUSES[houseNum]}`;
}

function getNatalRetrogradeNote(planetKey: string, isRetro: boolean): string | null {
  if (!isRetro) return null;
  return RETRO_HOUSES_DATA.natalRetrogrades?.[planetKey]?.summary || null;
}

function lookupTompkinsPair(
  k1: string,
  k2: string
): { entry: RawAspectPairEntry; source: RawAspectChapterKb["source"] } | null {
  return ASPECT_PAIR_INDEX[`${k1}_${k2}`] || ASPECT_PAIR_INDEX[`${k2}_${k1}`] || null;
}

/**
 * Explica en concreto el significado de un aspecto específico (conjunción / armónico / tenso)
 * entre dos cuerpos usando la bibliografía de aspectos o tránsitos.
 */
function explainConcreteAspect(
  k1: string,
  k2: string,
  nature: "conjunction" | "harmonious" | "tense"
): string | null {
  const trEntry = TRANSIT_ASPECTS_DATA.transits?.[k1]?.[k2] || TRANSIT_ASPECTS_DATA.transits?.[k2]?.[k1];
  if (trEntry) {
    const specific =
      nature === "conjunction"
        ? trEntry.conjunction
        : nature === "harmonious"
        ? trEntry.harmonious
        : trEntry.tense;
    return specific || trEntry.core;
  }
  const tomp = lookupTompkinsPair(k1, k2);
  if (tomp) {
    const e = tomp.entry;
    if (nature === "conjunction" && e.conjunction) return e.conjunction;
    if (nature === "harmonious" && e.harmonious) return e.harmonious;
    if (nature === "tense" && e.tense) return e.tense;
    return e.core || null;
  }
  return null;
}

function extractFilteredHouseBlock(
  kbKey: string,
  houseNum: number,
  rawChart: RawChartData,
  aspectBalance?: PlanetAspectBalance,
  retrogradeNote?: string | null
): BibliographicBlock {
  const kb = HOUSE_KB[kbKey];
  const entry = kb?.houses?.[String(houseNum)] || {};
  const { matched, filteredOutCount } = filterConditionalNotes(entry.conditional_notes, rawChart);
  const bal = aspectBalance || evaluatePlanetAspectBalance(kbKey, rawChart);
  const { light, shadow } = selectPolaritiesByBalance(entry.light || [], entry.shadow || [], bal);

  return {
    house: houseNum,
    houseRoman: ROMAN_HOUSES[houseNum] || String(houseNum),
    title: entry.title || `Casa ${ROMAN_HOUSES[houseNum]}`,
    summary: entry.summary || "En espera de bibliografía.",
    keywords: entry.keywords || [],
    light,
    shadow,
    growthAdvice: entry.growth_advice || "",
    aspectNotes: entry.aspect_notes ?? null,
    aspectBalanceNote: bal.summaryText || null,
    retrogradeNote: retrogradeNote ?? null,
    aspectStatus: bal.status,
    matchedConditionals: matched,
    filteredOutConditionalsCount: filteredOutCount,
    citation: {
      author: kb?.source?.author || "Howard Sasportas",
      title: kb?.source?.title || "Las doce casas",
      chapter: kb?.source?.chapter || "",
      pdfPage: entry.pdf_page ?? null,
    },
  };
}

function buildPlacementHeading(planetKey: string, planetEs: string, retro: boolean, houseNum: number): string {
  const rom = ROMAN_HOUSES[houseNum];
  if (planetKey === "true_node") {
    const opp = ((houseNum + 5) % 12) + 1;
    return `Nodo Norte en Casa ${rom} · Nodo Sur en Casa ${ROMAN_HOUSES[opp]}`;
  }
  return `${planetEs}${retro ? " Retrógrado" : ""} en Casa ${rom}`;
}

function buildPlanetsInSigns(rawChart: RawChartData): CuratedSignCard[] {
  const cards: CuratedSignCard[] = [];
  const outerData = outerSignKb as {
    source: { author: string; title: string };
    general_note: string;
    planets: Record<string, { summary: string; keywords: string[] }>;
  };

  for (const p of rawChart.planets) {
    const moonNote =
      rawChart.metadata.unknownTime && p.key === "moon"
        ? `Hora desconocida: la Luna se desplaza ±${p.moonUncertaintyDeg ?? 6.5}° durante el día; verifica si cambia de signo en las horas extremas.`
        : null;

    const pBalance = evaluatePlanetAspectBalance(p.key, rawChart);
    const pRetroNote = getNatalRetrogradeNote(p.key, p.displayRetrograde);

    if (SIGN_KB[p.key]) {
      const kb = SIGN_KB[p.key];
      const sEntry = kb.signs?.[p.signKey];
      if (!sEntry) continue;
      const { light, shadow } = selectPolaritiesByBalance(sEntry.light || [], sEntry.shadow || [], pBalance);
      cards.push({
        planetKey: p.key,
        planetEs: p.nameEs,
        planetGlyph: p.glyph,
        signKey: p.signKey,
        signEs: p.signEs,
        signGlyph: p.signGlyph,
        formattedPosition: p.formatted,
        title: `${sEntry.title || `${p.nameEs} en ${p.signEs}`}${p.displayRetrograde ? " (Retrógrado)" : ""}`,
        summary: sEntry.summary || "",
        keywords: sEntry.keywords || [],
        light,
        shadow,
        isGenerationalNote: false,
        retrograde: p.displayRetrograde,
        retrogradeNote: pRetroNote,
        aspectBalanceNote: pBalance.summaryText,
        aspectStatus: pBalance.status,
        moonUncertaintyNote: moonNote,
        citation: {
          author: kb.source.author,
          title: kb.source.title,
          chapter: kb.source.chapter,
          pdfPage: sEntry.pdf_page ?? null,
        },
      });
    } else if (outerData.planets?.[p.key]) {
      const oInfo = outerData.planets[p.key];
      cards.push({
        planetKey: p.key,
        planetEs: p.nameEs,
        planetGlyph: p.glyph,
        signKey: p.signKey,
        signEs: p.signEs,
        signGlyph: p.signGlyph,
        formattedPosition: p.formatted,
        title: `${p.nameEs} en ${p.signEs}${p.displayRetrograde ? " (Retrógrado)" : ""}`,
        summary: `${oInfo.summary}\n\n${outerData.general_note}`,
        keywords: oInfo.keywords || [],
        light: [],
        shadow: [],
        isGenerationalNote: true,
        retrograde: p.displayRetrograde,
        retrogradeNote: pRetroNote,
        aspectBalanceNote: pBalance.summaryText,
        aspectStatus: pBalance.status,
        moonUncertaintyNote: null,
        citation: {
          author: outerData.source.author,
          title: outerData.source.title,
          chapter: "Urano, Neptuno y Plutón en los signos",
          pdfPage: 49,
        },
      });
    }
  }
  return cards;
}

function buildAscendantCard(rawChart: RawChartData): CuratedAscendantCard | null {
  if (rawChart.metadata.unknownTime || rawChart.houses.length === 0) return null;
  const ac = rawChart.houses[0];
  const ascMap = (caruttiAscKb as {
    source: { author: string; title: string };
    ascendants: Record<
      string,
      {
        title: string;
        summary: string;
        keywords: string[];
        light: string[];
        shadow: string[];
        growth_advice: string;
        pdf_page?: number | null;
      }
    >;
  });
  const entry = ascMap.ascendants?.[ac.signKey];
  if (!entry) return null;

  return {
    signKey: ac.signKey,
    signEs: ac.signEs,
    signGlyph: ac.signGlyph,
    formattedAc: ac.formatted,
    title: entry.title,
    summary: entry.summary,
    keywords: entry.keywords || [],
    light: entry.light || [],
    shadow: entry.shadow || [],
    growthAdvice: entry.growth_advice || "",
    citation: {
      author: ascMap.source.author,
      title: ascMap.source.title,
      chapter: entry.title,
      pdfPage: entry.pdf_page ?? null,
    },
  };
}

function buildAspectsAnalysis(rawChart: RawChartData): {
  cards: CuratedAspectCard[];
  matchedSpecificCount: number;
  filteredOutSpecificCount: number;
} {
  const cards: CuratedAspectCard[] = [];
  let matchedSpecificCount = 0;
  let filteredOutSpecificCount = 0;

  // Evaluamos aspectos mayores ordenados por orbe más cerrado (más potentes primero)
  const majorAspects = rawChart.aspects
    .filter((a) => a.major)
    .slice()
    .sort((a, b) => a.orb - b.orb);

  for (const asp of majorAspects) {
    const found = lookupTompkinsPair(asp.point1Key, asp.point2Key);
    if (!found) continue;
    const { entry, source } = found;

    // Filtrado estricto por tipo de aspecto real de la carta del usuario:
    // solo se conserva la nota de conjunción/armónico/tenso que coincide con el aspecto efectivo
    let specificLabel: string | null = null;
    let specificText: string | null = null;

    const availableVariants = [
      entry.conjunction ? "conjunction" : null,
      entry.harmonious ? "harmonious" : null,
      entry.tense ? "tense" : null,
    ].filter(Boolean) as ("conjunction" | "harmonious" | "tense")[];

    if (asp.nature === "conjunction" && entry.conjunction) {
      specificLabel = "Matiz de Conjunción (aplica a tu carta)";
      specificText = entry.conjunction;
      matchedSpecificCount += 1;
      filteredOutSpecificCount += availableVariants.filter((v) => v !== "conjunction").length;
    } else if (asp.nature === "harmonious" && entry.harmonious) {
      specificLabel = `Matiz Armónico — ${asp.aspectEs} (aplica a tu carta)`;
      specificText = entry.harmonious;
      matchedSpecificCount += 1;
      filteredOutSpecificCount += availableVariants.filter((v) => v !== "harmonious").length;
    } else if (asp.nature === "tense" && entry.tense) {
      specificLabel = `Matiz Tenso — ${asp.aspectEs} (aplica a tu carta)`;
      specificText = entry.tense;
      matchedSpecificCount += 1;
      filteredOutSpecificCount += availableVariants.filter((v) => v !== "tense").length;
    } else {
      filteredOutSpecificCount += availableVariants.length;
    }

    const aspLight = asp.nature === "tense" ? [] : entry.light || [];
    const aspShadow = asp.nature === "harmonious" ? [] : entry.shadow || [];

    cards.push({
      id: `${asp.point1Key}_${asp.aspectKey}_${asp.point2Key}`,
      point1Key: asp.point1Key,
      point1Es: asp.point1Es,
      point1Glyph: asp.point1Glyph,
      point2Key: asp.point2Key,
      point2Es: asp.point2Es,
      point2Glyph: asp.point2Glyph,
      aspectKey: asp.aspectKey,
      aspectEs: asp.aspectEs,
      aspectGlyph: asp.glyph,
      orb: asp.orb,
      isPartile: asp.isPartile,
      partileNote: asp.isPartile ? PARTILE_EXPLANATION : null,
      movement: asp.movement,
      nature: asp.nature,
      timeSensitive: asp.timeSensitive,
      title: `${asp.point1Es} ${asp.aspectEs} ${asp.point2Es}`,
      coreSummary: entry.core || "",
      specificNatureLabel: specificLabel,
      specificNatureText: specificText,
      keywords: asp.isPartile ? ["Partil", ...(entry.keywords || [])] : entry.keywords || [],
      light: aspLight,
      shadow: aspShadow,
      citation: {
        author: source.author,
        title: source.title,
        chapter: source.chapter,
        pdfPage: entry.pdf_page ?? null,
      },
    });
  }

  return { cards, matchedSpecificCount, filteredOutSpecificCount };
}

function buildInterceptedCards(rawChart: RawChartData): { cards: CuratedInterceptedCard[]; notice: string } {
  if (rawChart.metadata.unknownTime || rawChart.houses.length === 0) {
    return {
      cards: [],
      notice: "Sin hora de nacimiento no se calculan cúspides de casas ni signos interceptados.",
    };
  }
  if (!rawChart.interceptedAxes.length) {
    return {
      cards: [],
      notice:
        "Tu carta natal no presenta signos interceptados en este sistema de casas. Por relevancia, no se muestran lecturas de intercepción.",
    };
  }

  const vidal = vidalInterceptKb as {
    source: { author: string; title: string };
    axes: Record<string, { title: string; summary: string; keywords: string[]; growth_advice: string }>;
  };

  const cards: CuratedInterceptedCard[] = [];
  for (const ax of rawChart.interceptedAxes) {
    const entry = vidal.axes?.[ax.axisKey];
    if (!entry) continue;
    cards.push({
      axisKey: ax.axisKey,
      title: entry.title,
      housesLabel: `${ax.sign1Glyph} ${ax.sign1Es} en Casa ${ROMAN_HOUSES[ax.house1]} · ${ax.sign2Glyph} ${ax.sign2Es} en Casa ${ROMAN_HOUSES[ax.house2]}`,
      summary: entry.summary,
      keywords: entry.keywords || [],
      growthAdvice: entry.growth_advice || "",
      citation: {
        author: vidal.source.author,
        title: vidal.source.title,
        chapter: entry.title,
        pdfPage: null,
      },
    });
  }

  return {
    cards,
    notice: `Se detectó ${cards.length} eje de signos interceptados en tu carta natal.`,
  };
}

/**
 * Motor Integral de Devolución Curada 100% Offline con Filtrado Condicional por Carta:
 * - Planetas en Signos (Stephen Arroyo)
 * - Ascendente (Eugenio Carutti)
 * - Planetas en Casas + Cúspides (Howard Sasportas, purificado + Regla de 3° Dual/Puente)
 * - Aspectos Planetarios (Sue Tompkins, filtrado por tipo exacto de aspecto)
 * - Signos Interceptados (Alejandra Vidal, solo si existen en la carta)
 */
export function buildOfflineCuratedAnalysis(
  rawChart: RawChartData,
  cuspRuleMode: CuspRuleMode = "bridge_3",
  cuspOrbDeg: number = DEFAULT_CUSP_ORB_DEG
): ChartAnalysisData {
  if (rawChart.chartType === "synastry" && rawChart.synastry) {
    return {
      chartType: "synastry",
      housesAvailable: true,
      unknownTimeNotice: null,
      cuspOrbDeg,
      cuspRuleMode,
      relevanceStats: { evaluatedRules: 0, matchedCount: 0, filteredOutCount: 0 },
      ascendantCard: null,
      planetsInHouses: [],
      planetsInSigns: [],
      aspectsAnalysis: [],
      housesBySignAnalogy: [],
      interceptedAxesCards: [],
      interceptedNotice: "",
      solarReturnAnalysis: null,
      synastryAnalysis: buildOfflineSynastryAnalysis(rawChart),
      transitsAnalysis: null,
      compositeSolarReturnAnalysis: null,
    };
  }

  if (rawChart.chartType === "transits" && rawChart.transits) {
    return {
      chartType: "transits",
      housesAvailable: !rawChart.metadata.unknownTime && rawChart.houses.length === 12,
      unknownTimeNotice: rawChart.metadata.unknownTime
        ? "Sin hora de nacimiento exacta se calculan todos los tránsitos planetarios sobre tus planetas natales, omitiendo las casas natales y los ángulos."
        : null,
      cuspOrbDeg,
      cuspRuleMode,
      relevanceStats: { evaluatedRules: 0, matchedCount: 0, filteredOutCount: 0 },
      ascendantCard: null,
      planetsInHouses: [],
      planetsInSigns: [],
      aspectsAnalysis: [],
      housesBySignAnalogy: [],
      interceptedAxesCards: [],
      interceptedNotice: "",
      solarReturnAnalysis: null,
      synastryAnalysis: null,
      transitsAnalysis: buildOfflineTransitsAnalysis(rawChart),
      compositeSolarReturnAnalysis: null,
    };
  }

  if (rawChart.chartType === "solar_return_composite" && rawChart.compositeSolarReturn) {
    return {
      chartType: "solar_return_composite",
      housesAvailable: true,
      unknownTimeNotice: null,
      cuspOrbDeg,
      cuspRuleMode,
      relevanceStats: { evaluatedRules: 0, matchedCount: 0, filteredOutCount: 0 },
      ascendantCard: null,
      planetsInHouses: [],
      planetsInSigns: [],
      aspectsAnalysis: [],
      housesBySignAnalogy: [],
      interceptedAxesCards: [],
      interceptedNotice: "",
      solarReturnAnalysis: null,
      synastryAnalysis: null,
      transitsAnalysis: null,
      compositeSolarReturnAnalysis: buildOfflineCompositeSolarReturnAnalysis(rawChart),
    };
  }

  const planetsInSigns = buildPlanetsInSigns(rawChart);
  const ascendantCard = buildAscendantCard(rawChart);
  const aspectsBundle = buildAspectsAnalysis(rawChart);
  const interceptedBundle = buildInterceptedCards(rawChart);

  let matchedCount = aspectsBundle.matchedSpecificCount;
  let filteredOutCount = aspectsBundle.filteredOutSpecificCount;

  if (rawChart.metadata.unknownTime || rawChart.houses.length === 0) {
    return {
      chartType: rawChart.chartType || "natal",
      housesAvailable: false,
      unknownTimeNotice:
        "Hora de nacimiento desconocida: se omiten Ascendente, Casas e Interceptados para preservar la fidelidad de la lectura. Puedes consultar Planetas en Signos y Aspectos.",
      cuspOrbDeg,
      cuspRuleMode,
      relevanceStats: {
        evaluatedRules: matchedCount + filteredOutCount,
        matchedCount,
        filteredOutCount,
      },
      ascendantCard: null,
      planetsInHouses: [],
      planetsInSigns,
      aspectsAnalysis: aspectsBundle.cards,
      housesBySignAnalogy: [],
      interceptedAxesCards: [],
      interceptedNotice: interceptedBundle.notice,
      solarReturnAnalysis:
        rawChart.chartType === "solar_return"
          ? buildOfflineSolarReturnAnalysis(rawChart, cuspRuleMode, cuspOrbDeg)
          : null,
    };
  }

  const planetsInHouses: CuratedPlacementCard[] = rawChart.planets.map((p) => {
    const mathHouse = p.mathematicalHouse ?? 1;
    const nextHouse = p.nextHouse ?? ((mathHouse % 12) + 1);
    const dist = p.distanceToNextCusp ?? 30;
    const withinOrb = dist <= cuspOrbDeg;
    const pBalance = evaluatePlanetAspectBalance(p.key, rawChart);
    const pRetroNote = getNatalRetrogradeNote(p.key, p.displayRetrograde);

    let effectiveHouse = mathHouse;
    let primaryBlock = extractFilteredHouseBlock(p.key, mathHouse, rawChart, pBalance, pRetroNote);
    let bridgeBlock: BibliographicBlock | null = null;
    let cuspBanner: string | null = null;

    if (withinOrb) {
      if (cuspRuleMode === "bridge_3") {
        effectiveHouse = mathHouse;
        primaryBlock = extractFilteredHouseBlock(p.key, mathHouse, rawChart, pBalance, pRetroNote);
        bridgeBlock = extractFilteredHouseBlock(p.key, nextHouse, rawChart, pBalance, null);
        cuspBanner =
          `${p.nameEs} está a solo ${dist.toFixed(1)}° de la cúspide de Casa ${ROMAN_HOUSES[nextHouse]} (regla ≤ ${cuspOrbDeg}°). ` +
          `Modo Dual/Puente activo: revisa tanto su base en Casa ${ROMAN_HOUSES[mathHouse]} como su proyección hacia Casa ${ROMAN_HOUSES[nextHouse]}.`;
      } else if (cuspRuleMode === "shift_3") {
        effectiveHouse = nextHouse;
        primaryBlock = extractFilteredHouseBlock(p.key, nextHouse, rawChart, pBalance, pRetroNote);
        bridgeBlock = extractFilteredHouseBlock(p.key, mathHouse, rawChart, pBalance, null);
        cuspBanner =
          `Regla de ${cuspOrbDeg}° aplicada: al ubicarse a ${dist.toFixed(1)}° de la cúspide, ${p.nameEs} se interpreta en Casa ${ROMAN_HOUSES[nextHouse]} ` +
          `(posición matemática: fin de Casa ${ROMAN_HOUSES[mathHouse]}).`;
      } else {
        effectiveHouse = mathHouse;
        primaryBlock = extractFilteredHouseBlock(p.key, mathHouse, rawChart, pBalance, pRetroNote);
        cuspBanner =
          `${p.nameEs} se encuentra a ${dist.toFixed(1)}° de la Casa ${ROMAN_HOUSES[nextHouse]} (modo matemático estricto).`;
      }
    }

    matchedCount += primaryBlock.matchedConditionals.length;
    filteredOutCount += primaryBlock.filteredOutConditionalsCount;
    if (bridgeBlock) {
      matchedCount += bridgeBlock.matchedConditionals.length;
      filteredOutCount += bridgeBlock.filteredOutConditionalsCount;
    }

    return {
      planetKey: p.key,
      planetEs: p.nameEs,
      planetGlyph: p.glyph,
      signEs: p.signEs,
      formattedPosition: p.formatted,
      retrograde: p.displayRetrograde,
      mathematicalHouse: mathHouse,
      effectiveHouse,
      distanceToNextCusp: dist,
      inCuspOrb3Deg: withinOrb,
      cuspModeApplied: cuspRuleMode,
      heading: buildPlacementHeading(p.key, p.nameEs, p.displayRetrograde, effectiveHouse),
      cuspBanner,
      primaryBlock,
      bridgeBlock,
    };
  });

  const housesBySignAnalogy: CuratedHouseCuspCard[] = rawChart.houses.map((h) => {
    const isAngle = h.house === 1 || h.house === 4 || h.house === 7 || h.house === 10;
    const houseLabel = `Casa ${ROMAN_HOUSES[h.house]}${isAngle ? ` (${h.label})` : ""}`;
    const houseBalance = evaluateHouseAspectBalance(h.house, rawChart);
    const block = extractFilteredHouseBlock(h.rulerKey, h.house, rawChart, houseBalance, null);
    matchedCount += block.matchedConditionals.length;
    filteredOutCount += block.filteredOutConditionalsCount;
    return {
      house: h.house,
      houseLabel,
      signEs: h.signEs,
      signGlyph: h.signGlyph,
      formattedCusp: h.formatted,
      rulerEs: h.rulerEs,
      block,
    };
  });

  const solarReturnAnalysis =
    rawChart.chartType === "solar_return"
      ? buildOfflineSolarReturnAnalysis(rawChart, cuspRuleMode, cuspOrbDeg)
      : null;

  return {
    chartType: rawChart.chartType || "natal",
    housesAvailable: true,
    unknownTimeNotice: null,
    cuspOrbDeg,
    cuspRuleMode,
    relevanceStats: {
      evaluatedRules: matchedCount + filteredOutCount,
      matchedCount,
      filteredOutCount,
    },
    ascendantCard,
    planetsInHouses,
    planetsInSigns,
    aspectsAnalysis: aspectsBundle.cards,
    housesBySignAnalogy,
    interceptedAxesCards: interceptedBundle.cards,
    interceptedNotice: interceptedBundle.notice,
    solarReturnAnalysis,
  };
}

function fmtSlashDateSimple(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function cleanSrText(text: string): string {
  if (!text) return "";
  return text
    .replace(/\bde\s+Revolución\s+Solar\b/gi, "")
    .replace(/\bAscendente\s+Solar\b/gi, "Ascendente")
    .replace(/\bSol\s+Solar\b/gi, "Sol")
    .replace(/\bLuna\s+Solar\b/gi, "Luna")
    .replace(/\bMedio\s+Cielo\s+Solar\b/gi, "Medio Cielo")
    .replace(/\b(Casa\s+(?:XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I|\d+))\s+Solar\b/gi, "$1")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:])/g, "$1")
    .trim();
}

export function buildOfflineSolarReturnAnalysis(
  srChart: RawChartData,
  cuspRuleMode: CuspRuleMode = "bridge_3",
  cuspOrbDeg = 3.0
): SolarReturnAnalysisData {
  const ov = srChart.solarReturn;
  const meta = srChart.metadata;
  const housesAvailable = !meta.unknownTime && srChart.houses.length === 12;
  const targetYear = ov?.targetYear ?? Number(meta.birthDate.slice(0, 4));
  const exactMomentLabel = ov
    ? `${fmtSlashDateSimple(ov.exactLocalDate)} · ${ov.exactLocalTime} hs (${ov.utcOffset})`
    : `${fmtSlashDateSimple(meta.birthDate)} · ${meta.effectiveLocalTime} hs (${meta.utcOffset})`;

  const overviewCards: SolarReturnCard[] = [];
  const planetsCards: SolarReturnCard[] = [];
  const comparisonCards: SolarReturnCard[] = [];

  const ascSignsData = srAscSignsKb as {
    modalities: Record<string, string>;
    elements: Record<string, string>;
    signs: Record<
      string,
      { title: string; mood: string; themes: string; typicalEvents: string; growthAdvice: string; keywords: string[] }
    >;
  };
  const ascNatalData = srAscNatalHousesKb as {
    ascInNatalHouse: Record<string, { title: string; summary: string; keywords: string[] }>;
    mcInNatalHouseNote: string;
    ascMcModalityCombos: Record<string, string>;
  };
  const sunHousesData = srSunHousesKb as {
    leoCuspNote: string;
    houses: Record<
      string,
      { title: string; summary: string; previousBackpack: string; nextChallenge: string; keywords: string[] }
    >;
  };
  const moonData = srMoonKb as {
    signs: Record<string, { title: string; summary: string; keywords: string[] }>;
    houses: Record<string, string>;
    phases: Record<string, { title: string; summary: string }>;
  };
  const planetsHousesData = srPlanetsHousesKb as {
    planets: Record<
      string,
      Record<
        string,
        {
          summary: string;
          harmoniousOutcome?: string;
          tenseOutcome?: string;
          keywords: string[];
          light: string[];
          shadow: string[];
        }
      >
    >;
  };
  const patternsData = srPatternsKb as {
    angularPlanets: { title: string; summary: string; emptySummary: string };
    degree29: { title: string; summary: string };
    degree0: { title: string; summary: string };
    retrogradePersonal: Record<string, string>;
    mercuryRelationToSun: Record<string, string>;
    repetitions: Record<string, string>;
    superpositionRules: Record<string, string>;
  };
  const outerSignData = outerSignKb as {
    general_note: string;
    planets: Record<string, { summary: string; keywords: string[] }>;
  };

  const formatRuledListExplained = (houses: number[]): string => {
    if (!houses.length) return "";
    return houses
      .map((h) => `la Casa ${ROMAN_HOUSES[h]} (${getHouseShort(h)})`)
      .join(" y ");
  };

  const getPlanetSignSummary = (pk: string, signKey: string): string | null => {
    const arroyo = SIGN_KB[pk]?.signs?.[signKey];
    if (arroyo?.summary) return arroyo.summary;
    const outer = outerSignData.planets?.[pk];
    if (outer?.summary) return outer.summary;
    return null;
  };

  const describeOwnChartAspects = (planetKey: string): string | null => {
    const hits = srChart.aspects
      .filter((a) => a.major && (a.point1Key === planetKey || a.point2Key === planetKey))
      .sort((a, b) => a.orb - b.orb)
      .slice(0, 4);
    if (!hits.length) return null;
    return hits
      .map((a) => {
        const otherKey = a.point1Key === planetKey ? a.point2Key : a.point1Key;
        const otherEs = a.point1Key === planetKey ? a.point2Es : a.point1Es;
        const natureForExplain: "conjunction" | "harmonious" | "tense" =
          a.nature === "tense" ? "tense" : a.nature === "harmonious" ? "harmonious" : "conjunction";
        const meaning = explainConcreteAspect(planetKey, otherKey, natureForExplain);
        const partilTag = a.isPartile ? " · ★ PARTIL" : "";
        const partilNote = a.isPartile
          ? "\n  [Aspecto Partil (< 1°): manifestación directa, intensa y muy visible durante el año.]"
          : "";
        return `• ${a.aspectEs} ${otherEs} (${a.orb.toFixed(1)}°${partilTag}).${meaning ? `\n  ${meaning}` : ""}${partilNote}`;
      })
      .join("\n\n");
  };

  const buildIntegratedHouseReading = (
    p: PlanetPosition,
    houseNum: number,
    entry: {
      summary: string;
      harmoniousOutcome?: string;
      tenseOutcome?: string;
      keywords: string[];
      light: string[];
      shadow: string[];
    },
    pBalance: PlanetAspectBalance,
    signSummary: string | null
  ): string => {
    const rom = ROMAN_HOUSES[houseNum];
    const cleanCore = cleanSrText(entry.summary);
    const cleanHarm = cleanSrText(entry.harmoniousOutcome || "");
    const cleanTense = cleanSrText(entry.tenseOutcome || "");
    const retroPrefix = p.displayRetrograde
      ? `Al estar retrógrado en ${p.signEs}, ${p.nameEs} lleva esta energía hacia adentro para revisarla y madurarla antes de exteriorizarla. `
      : "";
    const parts: string[] = [];

    if (pBalance.status === "tense") {
      const aspTxt = pBalance.tenseLabels.slice(0, 3).join(", ");
      const lead =
        `${retroPrefix}En ${p.signEs} y Casa ${rom} (${getHouseShort(houseNum)}), ${p.nameEs} recibe tensión predominante (${aspTxt}), ` +
        `lo que modifica la vivencia de esta casa y la vuelve un terreno de exigencia y ajuste consciente.`;
      parts.push(lead);
      if (cleanTense) parts.push(cleanTense);
      parts.push(cleanCore);
    } else if (pBalance.status === "harmonious") {
      const aspTxt = pBalance.harmoniousLabels.slice(0, 3).join(", ");
      const lead =
        `${retroPrefix}En ${p.signEs} y Casa ${rom} (${getHouseShort(houseNum)}), ${p.nameEs} recibe aspectos armónicos predominantes (${aspTxt}), ` +
        `favoreciendo que los temas de esta casa fluyan con respaldo y apertura.`;
      parts.push(lead);
      if (cleanHarm) parts.push(cleanHarm);
      parts.push(cleanCore);
    } else if (pBalance.status === "mixed") {
      const hTxt = pBalance.harmoniousLabels.slice(0, 2).join(", ");
      const tTxt = pBalance.tenseLabels.slice(0, 2).join(", ");
      const lead =
        `${retroPrefix}En ${p.signEs} y Casa ${rom} (${getHouseShort(houseNum)}), ${p.nameEs} combina apoyos (${hTxt}) con tensiones activas (${tTxt}), ` +
        `alternando oportunidades concretas y retos de ajuste.`;
      parts.push(lead);
      parts.push(cleanCore);
      if (cleanHarm) parts.push(`En su faceta armónica: ${cleanHarm}`);
      if (cleanTense) parts.push(`En su faceta de tensión: ${cleanTense}`);
    } else {
      parts.push(`${retroPrefix}${cleanCore}`);
    }

    if (signSummary) {
      parts.push(`Expresión en ${p.signEs}: ${signSummary}`);
    }
    return parts.filter(Boolean).join("\n\n");
  };

  const describeNatalRoot = (planetKey: string, srHouseNum: number | null, nextBridgeHouse?: number | null): string | null => {
    const link = ov?.planetNatalLinks?.find((l) => l.planetKey === planetKey);
    if (!link) return null;
    const parts: string[] = [];
    if (link.natalHouse) {
      parts.push(
        `ocupa tu Casa ${ROMAN_HOUSES[link.natalHouse]} natal (${getHouseShort(link.natalHouse)}) en ${link.natalSignEs}`
      );
    } else {
      parts.push(`nace en ${link.natalSignEs}`);
    }
    if (link.natalRuledHouses.length) {
      parts.push(`rige ${formatRuledListExplained(link.natalRuledHouses)}`);
    }
    const targetHouseStr = srHouseNum
      ? nextBridgeHouse
        ? `la Casa ${ROMAN_HOUSES[srHouseNum]} (${getHouseShort(srHouseNum)}) con proyección directa hacia la Casa ${ROMAN_HOUSES[nextBridgeHouse]} (${getHouseShort(nextBridgeHouse)})`
        : `la Casa ${ROMAN_HOUSES[srHouseNum]} (${getHouseShort(srHouseNum)})`
      : null;
    const targetTxt = targetHouseStr
      ? `Durante este año, traslada los asuntos vinculados a ${
          link.natalHouse ? getHouseShort(link.natalHouse) : "su naturaleza natal"
        } hacia ${targetHouseStr}, haciendo que ambos planos se influyan mutuamente.`
      : "Durante este año, reactiva esa base natal de forma directa.";
    return `En tu Carta Natal, ${link.planetEs} ${parts.join(" y ")}. ${targetTxt}`;
  };

  const describeDirectNatalActivations = (srPointKey: string): string | null => {
    if (!ov?.crossAspects?.length) return null;
    const hits = ov.crossAspects.filter((c) => c.srPointKey === srPointKey);
    if (!hits.length) return null;
    return hits
      .slice(0, 4)
      .map((c) => {
        const natLink = ov.planetNatalLinks?.find((l) => l.planetKey === c.natalPointKey);
        const natArea = natLink?.natalHouse
          ? ` — activa tu Casa ${ROMAN_HOUSES[natLink.natalHouse]} natal (${getHouseShort(natLink.natalHouse)})`
          : "";
        const meaning = explainConcreteAspect(c.srPointKey, c.natalPointKey, c.nature);
        const partilTag = c.isPartile ? " · ★ PARTIL" : "";
        const partilTail = c.isPartile
          ? "\n  [Aspecto Partil: al darse con orbe menor a 1°, esta activación anual se manifiesta de forma directa, intensa y muy visible en la vida real.]"
          : "";
        const explained = meaning ? `\n  ${meaning}` : "";
        return `• ${c.srPointEs} ${c.aspectEs} ${c.natalPointEs} (${c.orb.toFixed(1)}°${partilTag})${natArea}.${explained}${partilTail}`;
      })
      .join("\n\n");
  };

  // 1. ASCENDENTE DEL AÑO (Escenario Natal activado + Signo + Regente del Año + MC + Modalidad/Elemento)
  if (housesAvailable) {
    const ac = srChart.houses[0];
    const mc = srChart.houses[9];
    const ascSignInfo = ascSignsData.signs[ac.signKey];
    const ascNatInfo = ov?.ascInNatalHouse ? ascNatalData.ascInNatalHouse[String(ov.ascInNatalHouse)] : null;
    if (ascSignInfo) {
      const extraNotes: { badge: string; text: string; tone?: "default" | "gold" | "amethyst" }[] = [];
      if (ascNatInfo) {
        const matizNatal = ov?.natalAscSignEs
          ? `Este año tu Ascendente natal (${ov.natalAscSignEs}) se matiza con la energía de ${ac.signEs}, activando el escenario de tu Casa ${ROMAN_HOUSES[ov.ascInNatalHouse!]} natal.\n\n`
          : "";
        extraNotes.push({
          badge: `✦ Escenario natal activado · ${cleanSrText(ascNatInfo.title)}`,
          text: `${matizNatal}${cleanSrText(ascNatInfo.summary)}`,
        });
      }
      if (ov?.yearRulerEs && ov?.yearRulerSrHouse) {
        const rulerPlanet = srChart.planets.find((x) => x.key === ov.yearRulerKey);
        const rulerBridgeHouse =
          rulerPlanet &&
          rulerPlanet.distanceToNextCusp !== null &&
          rulerPlanet.distanceToNextCusp <= cuspOrbDeg &&
          cuspRuleMode !== "strict" &&
          rulerPlanet.nextHouse
            ? rulerPlanet.nextHouse
            : null;
        const rulerHouseTxt = rulerBridgeHouse
          ? `la Casa ${ROMAN_HOUSES[ov.yearRulerSrHouse]} (${getHouseShort(ov.yearRulerSrHouse)}) en puente de cúspide hacia la Casa ${ROMAN_HOUSES[rulerBridgeHouse]} (${getHouseShort(rulerBridgeHouse)})`
          : `la Casa ${ROMAN_HOUSES[ov.yearRulerSrHouse]} (${getHouseShort(ov.yearRulerSrHouse)})`;
        const natRootRuler = ov.yearRulerNatalHouse
          ? ` En tu Carta Natal ocupa la Casa ${ROMAN_HOUSES[ov.yearRulerNatalHouse]} (${getHouseShort(ov.yearRulerNatalHouse)})${
              ov.yearRulerNatalRuledHouses.length
                ? ` y rige ${formatRuledListExplained(ov.yearRulerNatalRuledHouses)}`
                : ""
            }, haciendo que esos temas natales cobren protagonismo directo a través de ${getHouseShort(
              rulerBridgeHouse || ov.yearRulerSrHouse
            )}.`
          : "";
        extraNotes.push({
          badge: `✦ Regente del Año: ${ov.yearRulerEs}`,
          text: `${ov.yearRulerEs} actúa como director de orquesta de tu año desde ${ov.yearRulerSrSignEs} en ${rulerHouseTxt}.${natRootRuler}`,
        });
      }
      const ascNatalHits = describeDirectNatalActivations("ac");
      if (ascNatalHits) {
        extraNotes.push({
          badge: "✦ Planetas natales tocados por el Ascendente",
          text: `El Ascendente del año activa directamente posiciones clave de tu Carta Natal:\n${ascNatalHits}`,
        });
      }
      if (ov?.ascModality && ascSignsData.modalities[ov.ascModality]) {
        extraNotes.push({
          badge: "✦ Ritmo y modalidad anual",
          text: cleanSrText(ascSignsData.modalities[ov.ascModality]),
        });
      }
      if (ov?.ascElement && ascSignsData.elements[ov.ascElement]) {
        extraNotes.push({
          badge: "✦ Motivación elemental",
          text: cleanSrText(ascSignsData.elements[ov.ascElement]),
        });
      }
      if (ov?.ascModality && ov?.mcModality && ov.ascModality !== ov.mcModality) {
        const comboKey = `${ov.ascModality}_${ov.mcModality}`;
        if (ascNatalData.ascMcModalityCombos[comboKey]) {
          extraNotes.push({
            badge: "✦ Combinación Ascendente / Medio Cielo",
            text: cleanSrText(ascNatalData.ascMcModalityCombos[comboKey]),
          });
        }
      }
      if (ov?.mcInNatalHouse) {
        extraNotes.push({
          badge: `✦ Medio Cielo en ${mc.signEs} (Casa ${ROMAN_HOUSES[ov.mcInNatalHouse]} Natal)`,
          text: cleanSrText(ascNatalData.mcInNatalHouseNote),
        });
      }

      overviewCards.push({
        id: "sr_asc",
        iconKey: ac.signKey,
        title: `Ascendente en ${ac.signEs}`,
        subtitle: `${ac.formatted}${ov?.ascInNatalHouse ? ` · Activa Casa ${ROMAN_HOUSES[ov.ascInNatalHouse]} Natal` : ""} · Regente: ${ac.rulerEs}`,
        summary: `Estado de ánimo: ${cleanSrText(ascSignInfo.mood)}\n\nTemáticas del año: ${cleanSrText(ascSignInfo.themes)}\n\nHechos típicos: ${cleanSrText(ascSignInfo.typicalEvents)}`,
        extraNotes,
        keywords: ascSignInfo.keywords,
        light: [],
        shadow: [],
        growthAdvice: cleanSrText(ascSignInfo.growthAdvice),
      });
    }
  }

  // 2. SOL EN CASA (con Regla de Cúspide 3°, Signo, Aspectos reales y Raíz Natal)
  const srSun = srChart.planets.find((p) => p.key === "sun");
  if (srSun && housesAvailable && srSun.mathematicalHouse) {
    const sunMathH = srSun.mathematicalHouse;
    const sunDist = srSun.distanceToNextCusp ?? 30;
    const sunInCusp = sunDist <= cuspOrbDeg && Boolean(srSun.nextHouse) && cuspRuleMode !== "strict";
    const sunPrimaryH = sunInCusp && cuspRuleMode === "shift_3" ? srSun.nextHouse! : sunMathH;
    const sunBridgeH = sunInCusp ? (cuspRuleMode === "shift_3" ? sunMathH : srSun.nextHouse!) : null;

    const sh = sunHousesData.houses[String(sunPrimaryH)];
    if (sh) {
      const sunBalance = evaluatePlanetAspectBalance("sun", srChart);
      const sunOwnAspects = describeOwnChartAspects("sun");
      const extraNotes: { badge: string; text: string; tone?: "default" | "gold" | "amethyst" }[] = [];

      if (sunBridgeH) {
        const shBridge = sunHousesData.houses[String(sunBridgeH)];
        extraNotes.push({
          badge: `✦ Regla de cúspide (≤ ${cuspOrbDeg}°) · Puente hacia Casa ${ROMAN_HOUSES[sunBridgeH]}`,
          tone: "gold",
          text:
            `El Sol se encuentra a solo ${sunDist.toFixed(1)}° de la cúspide de Casa ${ROMAN_HOUSES[sunBridgeH]} (${getHouseShort(sunBridgeH)}). ` +
            `Por regla de cúspide de ${cuspOrbDeg}°, su foco vital también se proyecta sobre esta casa:` +
            (shBridge ? `\n\n${cleanSrText(shBridge.summary)}` : ""),
        });
      }
      if (sunBalance.summaryText) {
        extraNotes.push({
          badge:
            sunBalance.status === "harmonious"
              ? "✦ Aspectos armónicos del Sol"
              : sunBalance.status === "tense"
              ? "✦ Aspectos tensos del Sol"
              : sunBalance.status === "mixed"
              ? "✦ Balance de aspectos del Sol"
              : "✦ Aspectos del Sol",
          text: sunBalance.summaryText + (sunOwnAspects ? `\n\n${sunOwnAspects}` : ""),
        });
      }
      const sunNatalRoot = describeNatalRoot("sun", sunPrimaryH, sunBridgeH);
      if (sunNatalRoot) {
        extraNotes.push({ badge: "✦ Base natal que activa el Sol", text: sunNatalRoot });
      }
      extraNotes.push(
        { badge: "✦ Mochila del año anterior", text: cleanSrText(sh.previousBackpack) },
        { badge: "✦ Desafío hacia el año próximo", text: cleanSrText(sh.nextChallenge) }
      );
      if (ov?.leoCuspHouse) {
        extraNotes.push({
          badge: `✦ Cúspide de Casa ${ROMAN_HOUSES[ov.leoCuspHouse]} en Leo`,
          text: cleanSrText(sunHousesData.leoCuspNote),
        });
      }
      overviewCards.push({
        id: "sr_sun",
        iconKey: "sun",
        title: `Sol en ${srSun.signEs} en Casa ${ROMAN_HOUSES[sunPrimaryH]}${
          sunBridgeH ? ` → ${ROMAN_HOUSES[sunBridgeH]}` : ""
        }`,
        subtitle: sunBridgeH
          ? `${srSun.formatted} · A ${sunDist.toFixed(1)}° de Casa ${ROMAN_HOUSES[sunBridgeH]} (Puente ${cuspOrbDeg}°)`
          : `${srSun.formatted} · Foco vital del año`,
        summary: cleanSrText(sh.summary),
        extraNotes,
        keywords: sh.keywords,
        light: [],
        shadow: [],
      });
    }
  }

  // 3. LUNA EN SIGNO Y CASA (con Regla de Cúspide 3°, Aspectos reales, Fase Lunar y Cruce Natal)
  const srMoon = srChart.planets.find((p) => p.key === "moon");
  if (srMoon) {
    const mSign = moonData.signs[srMoon.signKey];
    const moonMathH = housesAvailable ? srMoon.mathematicalHouse : null;
    const moonDist = srMoon.distanceToNextCusp ?? 30;
    const moonInCusp =
      Boolean(moonMathH && srMoon.nextHouse) && moonDist <= cuspOrbDeg && cuspRuleMode !== "strict";
    const moonPrimaryH = moonMathH
      ? moonInCusp && cuspRuleMode === "shift_3"
        ? srMoon.nextHouse!
        : moonMathH
      : null;
    const moonBridgeH =
      moonMathH && moonInCusp ? (cuspRuleMode === "shift_3" ? moonMathH : srMoon.nextHouse!) : null;

    const mHouseTxt = moonPrimaryH ? moonData.houses[String(moonPrimaryH)] : null;
    const phaseInfo = ov ? moonData.phases[ov.lunarPhase] : null;
    if (mSign) {
      const moonBalance = evaluatePlanetAspectBalance("moon", srChart);
      const moonOwnAspects = describeOwnChartAspects("moon");
      const extraNotes: { badge: string; text: string; tone?: "default" | "gold" | "amethyst" }[] = [];

      if (moonBridgeH) {
        const mBridgeTxt = moonData.houses[String(moonBridgeH)];
        extraNotes.push({
          badge: `✦ Regla de cúspide (≤ ${cuspOrbDeg}°) · Puente hacia Casa ${ROMAN_HOUSES[moonBridgeH]}`,
          tone: "gold",
          text:
            `La Luna está a solo ${moonDist.toFixed(1)}° de la cúspide de Casa ${ROMAN_HOUSES[moonBridgeH]} (${getHouseShort(moonBridgeH)}), ` +
            `proyectando también su tono emocional hacia esa área:` +
            (mBridgeTxt ? `\n\n${cleanSrText(mBridgeTxt)}` : ""),
        });
      }
      if (mHouseTxt && moonPrimaryH) {
        extraNotes.push({
          badge: `✦ Luna en Casa ${ROMAN_HOUSES[moonPrimaryH]}`,
          text: cleanSrText(mHouseTxt),
        });
      }
      if (moonBalance.summaryText) {
        extraNotes.push({
          badge:
            moonBalance.status === "harmonious"
              ? "✦ Aspectos armónicos de la Luna"
              : moonBalance.status === "tense"
              ? "✦ Aspectos tensos de la Luna"
              : moonBalance.status === "mixed"
              ? "✦ Balance de aspectos de la Luna"
              : "✦ Aspectos de la Luna",
          text: moonBalance.summaryText + (moonOwnAspects ? `\n\n${moonOwnAspects}` : ""),
        });
      }
      const moonNatalRoot = describeNatalRoot("moon", moonPrimaryH, moonBridgeH);
      if (moonNatalRoot) {
        extraNotes.push({ badge: "✦ Raíz natal de tu Luna", text: moonNatalRoot });
      }
      const moonHits = describeDirectNatalActivations("moon");
      if (moonHits) {
        extraNotes.push({ badge: "✦ Activaciones sobre tu Carta Natal", text: moonHits });
      }
      if (phaseInfo) {
        extraNotes.push({
          badge: `✦ ${cleanSrText(phaseInfo.title)}`,
          text: cleanSrText(phaseInfo.summary),
        });
      }
      overviewCards.push({
        id: "sr_moon",
        iconKey: "moon",
        title: `Luna en ${srMoon.signEs}${
          moonPrimaryH
            ? ` en Casa ${ROMAN_HOUSES[moonPrimaryH]}${moonBridgeH ? ` → ${ROMAN_HOUSES[moonBridgeH]}` : ""}`
            : ""
        }`,
        subtitle: moonBridgeH
          ? `${srMoon.formatted} · A ${moonDist.toFixed(1)}° de Casa ${ROMAN_HOUSES[moonBridgeH]} (Puente ${cuspOrbDeg}°)`
          : srMoon.formatted,
        summary: cleanSrText(mSign.summary),
        extraNotes,
        keywords: mSign.keywords,
        light: [],
        shadow: [],
      });
    }
  }

  // 4. PLANETAS EN SIGNO Y CASA (Mercurio a Plutón · Planeta + Signo + Casa + Aspectos reales + Regla Cúspide 3° + Retrógrados)
  if (housesAvailable) {
    const srPlanetOrder = ["mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
    for (const pk of srPlanetOrder) {
      const p = srChart.planets.find((x) => x.key === pk);
      if (!p || !p.mathematicalHouse) continue;

      const mathH = p.mathematicalHouse;
      const dist = p.distanceToNextCusp ?? 30;
      const inCusp = dist <= cuspOrbDeg && Boolean(p.nextHouse) && cuspRuleMode !== "strict";
      const primaryH = inCusp && cuspRuleMode === "shift_3" ? p.nextHouse! : mathH;
      const bridgeH = inCusp ? (cuspRuleMode === "shift_3" ? mathH : p.nextHouse!) : null;

      const entry = planetsHousesData.planets[pk]?.[String(primaryH)];
      if (!entry) continue;

      const pBalance = evaluatePlanetAspectBalance(pk, srChart);
      const { light, shadow } = selectPolaritiesByBalance(entry.light || [], entry.shadow || [], pBalance);
      const signSummary = getPlanetSignSummary(pk, p.signKey);
      const integratedSummary = buildIntegratedHouseReading(p, primaryH, entry, pBalance, signSummary);

      const extraNotes: { badge: string; text: string; tone?: "default" | "gold" | "amethyst" }[] = [];

      // Regla de Cúspide 3° (Dual / Puente hacia la casa siguiente, idéntica a Carta Natal)
      if (bridgeH) {
        const bridgeEntry = planetsHousesData.planets[pk]?.[String(bridgeH)];
        const bridgeText = bridgeEntry
          ? buildIntegratedHouseReading(p, bridgeH, bridgeEntry, pBalance, null)
          : `Se proyecta sobre los temas de ${getHouseShort(bridgeH)}.`;
        extraNotes.push({
          badge: `✦ Regla de cúspide (≤ ${cuspOrbDeg}°) · Puente hacia Casa ${ROMAN_HOUSES[bridgeH]}`,
          tone: "gold",
          text:
            `${p.nameEs} está a solo ${dist.toFixed(1)}° de la cúspide de Casa ${ROMAN_HOUSES[bridgeH]} (${getHouseShort(bridgeH)}). ` +
            `Por la regla de cúspide de ${cuspOrbDeg}°, también actúa directamente sobre esta casa:\n\n${bridgeText}`,
        });
      }

      const ownAspectsTxt = describeOwnChartAspects(pk);
      if (pBalance.summaryText || ownAspectsTxt) {
        extraNotes.push({
          badge:
            pBalance.status === "harmonious"
              ? "✦ Aspectos armónicos que sostienen esta posición"
              : pBalance.status === "tense"
              ? "✦ Aspectos tensos que condicionan esta posición"
              : pBalance.status === "mixed"
              ? "✦ Aspectos activos (apoyos y tensiones)"
              : "✦ Estado de aspectos",
          text: [pBalance.summaryText, ownAspectsTxt].filter(Boolean).join("\n\n"),
        });
      }

      const natalRoot = describeNatalRoot(pk, primaryH, bridgeH);
      if (natalRoot) {
        extraNotes.push({ badge: "✦ Qué arrastra de tu Carta Natal", text: natalRoot });
      }
      const natalHits = describeDirectNatalActivations(pk);
      if (natalHits) {
        extraNotes.push({
          badge: "✦ Cómo activa tu Carta Natal",
          text: natalHits,
        });
      }
      if (pk === "mercury" && ov?.mercurySunRelation && patternsData.mercuryRelationToSun[ov.mercurySunRelation]) {
        extraNotes.push({
          badge: "✦ Relación Mercurio–Sol anual",
          text: cleanSrText(patternsData.mercuryRelationToSun[ov.mercurySunRelation]),
        });
      }
      if (p.displayRetrograde) {
        const retroTxt =
          patternsData.retrogradePersonal[pk] || RETRO_HOUSES_DATA.natalRetrogrades?.[pk]?.summary || "";
        if (retroTxt) {
          extraNotes.push({
            badge: `✦ ${p.nameEs} retrógrado`,
            text: cleanSrText(retroTxt),
          });
        }
      }

      const aspectTag =
        pBalance.status === "tense"
          ? "Tensión predominante"
          : pBalance.status === "harmonious"
          ? "Armonía predominante"
          : pBalance.status === "mixed"
          ? "Aspectos mixtos"
          : "Sin aspectos mayores";

      planetsCards.push({
        id: `sr_planet_${pk}`,
        iconKey: pk,
        title: `${p.nameEs}${p.displayRetrograde ? " Retrógrado" : ""} en ${p.signEs} en Casa ${
          ROMAN_HOUSES[primaryH]
        }${bridgeH ? ` → ${ROMAN_HOUSES[bridgeH]}` : ""}`,
        subtitle: bridgeH
          ? `${p.formatted} · A ${dist.toFixed(1)}° de Casa ${ROMAN_HOUSES[bridgeH]} (Puente ${cuspOrbDeg}°) · ${aspectTag}`
          : `${p.formatted} · ${aspectTag}`,
        summary: integratedSummary,
        extraNotes: extraNotes.length ? extraNotes : undefined,
        keywords: entry.keywords || [],
        light,
        shadow,
      });
    }
  }

  // 5. COMPARACIÓN CON LA CARTA NATAL Y PATRONES ANUALES (Condicional estricto)
  if (ov) {
    // 5a. Planetas Angulares
    if (housesAvailable) {
      const angText = ov.angularPlanets.length
        ? `${patternsData.angularPlanets.summary}\n\nProtagonistas en tu retorno:\n${ov.angularPlanets
            .map(
              (a) =>
                `• ${a.planetEs} en ${a.angleLabel}${a.orbToAngle !== null ? ` (orbe ${a.orbToAngle}°)` : ""}`
            )
            .join("\n")}`
        : patternsData.angularPlanets.emptySummary;
      comparisonCards.push({
        id: "sr_angular",
        iconKey: "sun",
        title: patternsData.angularPlanets.title,
        subtitle: ov.angularPlanets.length
          ? `${ov.angularPlanets.length} planeta${ov.angularPlanets.length > 1 ? "s" : ""} destacado${ov.angularPlanets.length > 1 ? "s" : ""}`
          : "Sin planetas en ángulos",
        summary: angText,
        keywords: ov.angularPlanets.length ? ov.angularPlanets.map((a) => a.planetEs) : ["Ritmo interno"],
        light: [],
        shadow: [],
      });
    }

    // 5b. Repeticiones con la Carta Natal (solo si existen)
    const repNotes: { badge: string; text: string }[] = [];
    if (ov.ascSignRepeated) {
      repNotes.push({
        badge: `✦ Repetición de Ascendente (${srChart.houses[0]?.signEs})`,
        text: patternsData.repetitions.ascendantSign,
      });
    }
    if (ov.moonSignRepeated) {
      repNotes.push({
        badge: `✦ Repetición de Luna (${srMoon?.signEs})`,
        text: patternsData.repetitions.moonSign,
      });
    }
    for (const r of ov.planetRepetitions) {
      if (r.sameSign) {
        repNotes.push({
          badge: `✦ ${r.planetEs} repite signo natal (${r.signEs})`,
          text: patternsData.repetitions.planetSign,
        });
      }
      if (r.sameHouse && r.house) {
        repNotes.push({
          badge: `✦ ${r.planetEs} repite Casa ${r.house} natal`,
          text: patternsData.repetitions.planetHouse,
        });
      }
    }
    if (ov.repeatedNatalAspects && ov.repeatedNatalAspects.length) {
      for (const ra of ov.repeatedNatalAspects.slice(0, 6)) {
        repNotes.push({
          badge: `✦ ${ra.point1Es} – ${ra.point2Es} (${ra.exactSameType ? `repite ${ra.srAspectEs}` : `${ra.natalAspectEs} natal → ${ra.srAspectEs} RS`})`,
          text: ra.exactSameType
            ? "Este aspecto natal se repite exactamente en la Revolución Solar, señalando un año en que se experimenta de manera concreta lo prometido en tu Carta Natal."
            : "El diálogo natal entre estos planetas se reactiva este año bajo una nueva dinámica angular, ofreciendo una oportunidad para transformarlo.",
        });
      }
    }
    if (repNotes.length) {
      comparisonCards.push({
        id: "sr_repetitions",
        iconKey: "moon",
        title: "Promesas Natales Activadas este Año",
        subtitle: `${repNotes.length} activación${repNotes.length > 1 ? "es" : ""} directa${repNotes.length > 1 ? "s" : ""}`,
        summary:
          "La Revolución Solar solo puede manifestar aquello que ya está contenido en tu Carta Natal. Cuando un signo, una casa o un aspecto natal se repite en el retorno, esa promesa natal pasa a primer plano.",
        extraNotes: repNotes,
        keywords: ["Promesa natal", "Activación anual"],
        light: [],
        shadow: [],
      });
    }

    // 5c. Grado 0° o Grado 29° (solo si existen)
    if (ov.degree0Points.length) {
      comparisonCards.push({
        id: "sr_deg0",
        iconKey: "aries",
        title: patternsData.degree0.title,
        subtitle: ov.degree0Points.map((d) => `${d.label} (0° ${d.signEs})`).join(" · "),
        summary: patternsData.degree0.summary,
        keywords: ["Grado 0°", "Inicio de ciclo"],
        light: [],
        shadow: [],
      });
    }
    if (ov.degree29Points.length) {
      comparisonCards.push({
        id: "sr_deg29",
        iconKey: "pisces",
        title: patternsData.degree29.title,
        subtitle: ov.degree29Points.map((d) => `${d.label} (29° ${d.signEs})`).join(" · "),
        summary: patternsData.degree29.summary,
        keywords: ["Grado 29°", "Culminación"],
        light: [],
        shadow: [],
      });
    }

    // 5d. Contactos Estrechos RS -> Carta Natal (EXPLICADOS con significado concreto y casas natales)
    if (ov.crossAspects.length) {
      const formatContactLine = (c: (typeof ov.crossAspects)[number]) => {
        const natLink = ov.planetNatalLinks?.find((l) => l.planetKey === c.natalPointKey);
        const natCtx = natLink?.natalHouse
          ? ` (activa tu Casa ${ROMAN_HOUSES[natLink.natalHouse]} natal: ${getHouseShort(natLink.natalHouse)})`
          : "";
        const meaning = explainConcreteAspect(c.srPointKey, c.natalPointKey, c.nature);
        const partilTag = c.isPartile ? " · ★ PARTIL" : "";
        const partilTail = c.isPartile
          ? "\n  [Aspecto Partil: orbe menor a 1°, manifestación más directa e intensa de este contacto en el año.]"
          : "";
        const explained = meaning ? `\n  ${meaning}` : "";
        return `• ${c.srPointEs} ${c.aspectEs} ${c.natalPointEs} (${c.orb.toFixed(1)}°${partilTag})${natCtx}.${explained}${partilTail}`;
      };
      const cuspContacts = ov.crossAspects.filter((c) => c.isCuspContact);
      const planetContacts = ov.crossAspects.filter((c) => !c.isCuspContact);
      const notes: { badge: string; text: string }[] = [];
      if (cuspContacts.length) {
        notes.push({
          badge: "✦ Ángulos y Puntos Clave activando tu Carta Natal",
          text: cuspContacts.slice(0, 6).map(formatContactLine).join("\n\n"),
        });
      }
      if (planetContacts.length) {
        notes.push({
          badge: "✦ Planetas Solares despertando Planetas Natales",
          text: planetContacts.slice(0, 8).map(formatContactLine).join("\n\n"),
        });
      }
      comparisonCards.push({
        id: "sr_cross_aspects",
        iconKey: "jupiter",
        title: "Cruce con tu Carta Natal (Contactos Explicados)",
        subtitle: `${ov.crossAspects.length} contacto${ov.crossAspects.length > 1 ? "s" : ""} dentro de orbe`,
        summary:
          "Cuando un planeta o ángulo de la Revolución Solar toca una posición de tu Carta Natal, despierta ese potencial durante el año y lo vuelve concreto:",
        extraNotes: notes,
        keywords: ["Cruce Natal–RS", "Activación anual"],
        light: [],
        shadow: [],
      });
    }

    // 5e. Superposición de Casas Solares sobre Casas Natales (EXPLICANDO los 4 ejes angulares + mapa completo)
    if (housesAvailable && ov.houseOverlays.length === 12) {
      const keyAngularOverlays = [1, 4, 7, 10]
        .map((hNum) => ov.houseOverlays.find((ho) => ho.srHouse === hNum))
        .filter((ho): ho is NonNullable<typeof ho> => Boolean(ho))
        .map(
          (ho) =>
            `• Casa ${ROMAN_HOUSES[ho.srHouse]} Solar (${getHouseShort(ho.srHouse)}) cae sobre tu Casa ${ROMAN_HOUSES[ho.natalHouse]} Natal (${getHouseShort(ho.natalHouse)}): este año canalizas ${getHouseAreaDesc(ho.srHouse)} a través de ${getHouseAreaDesc(ho.natalHouse)}.`
        )
        .join("\n\n");

      comparisonCards.push({
        id: "sr_house_overlays",
        iconKey: srChart.houses[0].signKey,
        title: "Superposición de Casas Solares sobre Natales",
        subtitle: `Ascendente Solar en Casa ${ov.ascInNatalHouse} Natal · MC en Casa ${ov.mcInNatalHouse} Natal`,
        summary: `${patternsData.superpositionRules.houseOverlay}\n\n${keyAngularOverlays}`,
        extraNotes: [
          {
            badge: "✦ Mapa completo de las 12 casas",
            text: ov.houseOverlays
              .map(
                (ho) =>
                  `• Casa ${ROMAN_HOUSES[ho.srHouse]} Solar (${ho.srSignEs}) → Casa ${ROMAN_HOUSES[ho.natalHouse]} Natal (${getHouseShort(ho.natalHouse)})`
              )
              .join("\n"),
          },
        ],
        keywords: ["Casas Solares", "Casas Natales"],
        light: [],
        shadow: [],
      });
    }
  }

  return {
    targetYear,
    exactMomentLabel,
    locationName: meta.locationName,
    housesAvailable,
    unknownTimeNotice: !housesAvailable
      ? "Para calcular el Ascendente y las 12 Casas exactas de la Revolución Solar es necesario conocer tu hora de nacimiento exacta. Se muestran el signo lunar, la fase lunar y los contactos planetarios del año."
      : null,
    overviewCards,
    planetsCards,
    comparisonCards,
  };
}

function elementPairKey(e1: ElementKey, e2: ElementKey): string {
  const order: ElementKey[] = ["fire", "earth", "air", "water"];
  const i1 = order.indexOf(e1);
  const i2 = order.indexOf(e2);
  return i1 <= i2 ? `${e1}_${e2}` : `${e2}_${e1}`;
}

function resolveSynastryPairKey(k1: string, k2: string): string {
  if (k1 === "ac" || k2 === "ac" || k1 === "mc" || k2 === "mc") return "ascendant_any";
  const pair = [k1, k2].sort().join("_");
  if (pair === "moon_sun") return "sun_moon";
  if (pair === "sun_sun") return "sun_sun";
  if (pair === "moon_moon") return "moon_moon";
  if (pair === "mars_venus") return "venus_mars";
  if (pair === "venus_venus") return "venus_venus";
  if (pair === "sun_venus") return "sun_venus";
  if (pair === "moon_venus") return "moon_venus";
  if (pair === "mars_sun") return "sun_mars";
  if (pair === "mars_moon") return "moon_mars";
  if (pair === "mars_mars") return "mars_mars";
  if (k1 === "pluto" || k2 === "pluto") return "pluto_any";
  if (k1 === "saturn" || k2 === "saturn") return "saturn_any";
  if (k1 === "neptune" || k2 === "neptune") return "neptune_any";
  if (k1 === "uranus" || k2 === "uranus") return "uranus_any";
  if (k1 === "chiron" || k2 === "chiron") return "chiron_any";
  if (k1 === "jupiter" || k2 === "jupiter") return "jupiter_any";
  return "mercury_any";
}

function filterPairPolarities(
  pair: { harmony: string; light: string[]; shadow: string[] }
): { light: string[]; shadow: string[] } {
  if (pair.harmony === "natural") return { light: pair.light, shadow: [] };
  if (pair.harmony === "challenging") return { light: [], shadow: pair.shadow };
  return { light: pair.light, shadow: pair.shadow };
}

export function buildOfflineSynastryAnalysis(rawChart: RawChartData): SynastryAnalysisData {
  const syn = rawChart.synastry!;
  const pA = syn.personA;
  const pB = syn.personB;
  const nameA = pA.metadata.fullName;
  const nameB = pB.metadata.fullName;

  const elemNames: Record<ElementKey, string> = {
    fire: "Fuego",
    earth: "Tierra",
    air: "Aire",
    water: "Agua",
  };
  const harmonyLabels: Record<string, string> = {
    natural: "Afinidad natural",
    complementary: "Complementariedad",
    challenging: "Contraste y ajuste consciente",
  };
  const tierLabels: Record<string, string> = {
    luminaries_angles: "Nivel 1 · Luminarias y Ángulos",
    venus_mars: "Nivel 2 · Química Afectiva y Sexual",
    saturn_jupiter: "Nivel 3 · Estructura y Expansión",
    transpersonal: "Nivel 4 · Transpersonal Exacto (≤ 2°)",
    mercury: "Diálogo y Entendimiento",
    nodes_chiron: "Nodos Lunares y Quirón",
  };

  const elemData = synElementsKb as {
    ascendantSynastryNote: string;
    missingElementNote: string;
    pairs: Record<
      string,
      { title: string; harmony: string; summary: string; light: string[]; shadow: string[] }
    >;
  };
  const moonData = synMoonKb as {
    signs: Record<string, { summary: string; needs: string; keywords: string[]; light: string[]; shadow: string[] }>;
  };
  const venusData = synVenusKb as {
    signs: Record<string, { summary: string; needs: string; keywords: string[]; light: string[]; shadow: string[] }>;
  };
  const marsData = synMarsKb as {
    signs: Record<string, { summary: string; needs: string; keywords: string[]; light: string[]; shadow: string[] }>;
  };
  const aspData = synAspectsKb as {
    aspectNatures: Record<string, string>;
    pairDynamics: Record<
      string,
      { title: string; core: string; conjunction: string; harmonious: string; tense: string; keywords: string[] }
    >;
    bondThemes: Record<string, string>;
  };
  const coData = synCompositeOverlaysKb as {
    houseOverlays: Record<
      string,
      {
        category: "angular" | "intimate" | "routine" | "complementary";
        categoryLabel: string;
        shortArea: string;
        overview: string;
        luminaryRole: string;
        venusMarsRole: string;
        saturnJupiterRole: string;
      }
    >;
    nodesAndChiron: {
      northNode: { overview: string; conjunction: string; harmonious: string; tense: string };
      southNode: { overview: string; conjunction: string; harmonious: string; tense: string };
      chiron: { overview: string; conjunction: string; harmonious: string; tense: string };
      chironPlanetNuances: Record<string, string>;
    };
    goldenRule: {
      sparkOnlySoft: string;
      sparkBalanced: string;
      sparkHighTension: string;
      saturnAbsent: string;
      saturnBalanced: string;
      saturnHeavyTense: string;
    };
    repeatedPatternThemes: Record<string, { title: string; summary: string }>;
  };

  const affinityCards: SolarReturnCard[] = [];
  const aspectCards: SolarReturnCard[] = [];
  const housesCards: SolarReturnCard[] = [];
  const nodesCards: SolarReturnCard[] = [];
  const chironCards: SolarReturnCard[] = [];

  type ExtraNote = { badge: string; text: string; tone?: "default" | "gold" | "amethyst" };

  // Helpers internos para sintetizar aspectos y casas de cada pilar de Afinidad
  const formatExplainedInterAspects = (list: typeof syn.interAspects, maxItems = 5): string =>
    list
      .slice(0, maxItems)
      .map((a) => {
        const pk = resolveSynastryPairKey(a.person1PointKey, a.person2PointKey);
        const dyn = aspData.pairDynamics[pk];
        const detail = dyn
          ? a.nature === "conjunction"
            ? dyn.conjunction
            : a.nature === "harmonious"
            ? dyn.harmonious
            : dyn.tense
          : "";
        return `• ${a.person1PointEs} (${nameA}) ${a.aspectEs} ${a.person2PointEs} (${nameB}) · ${a.orb.toFixed(1)}°${
          a.isPartile ? " · ★ PARTIL (manifestación directa e intensa)" : ""
        }${detail ? `\n  ${detail}` : ""}`;
      })
      .join("\n\n");

  const buildOverlayNotesForHouses = (targetHouses: number[], planetFilter?: Set<string>): ExtraNote[] => {
    const out: ExtraNote[] = [];
    const filterFn = (o: (typeof syn.houseOverlaysAInB)[number]) =>
      targetHouses.includes(o.targetHouse) &&
      o.planetKey !== "true_node" &&
      o.planetKey !== "chiron" &&
      (!planetFilter || planetFilter.has(o.planetKey));

    const fmtSide = (items: typeof syn.houseOverlaysAInB, ownerName: string, hostName: string): string => {
      const byHouse = new Map<number, typeof items>();
      for (const it of items) {
        const arr = byHouse.get(it.targetHouse) || [];
        arr.push(it);
        byHouse.set(it.targetHouse, arr);
      }
      return Array.from(byHouse.entries())
        .sort((x, y) => x[0] - y[0])
        .map(([h, list]) => {
          const hInfo = coData.houseOverlays?.[String(h)];
          const pNames = list.map((x) => `${x.planetEs} (${x.signEs})`).join(", ");
          const keys = list.map((x) => x.planetKey);
          const roleBits: string[] = [];
          if (keys.some((k) => k === "sun" || k === "moon") && hInfo?.luminaryRole) roleBits.push(hInfo.luminaryRole);
          if (keys.some((k) => k === "venus" || k === "mars") && hInfo?.venusMarsRole) roleBits.push(hInfo.venusMarsRole);
          if (keys.some((k) => k === "saturn" || k === "jupiter") && hInfo?.saturnJupiterRole) roleBits.push(hInfo.saturnJupiterRole);
          return `• ${pNames} de ${ownerName} → Casa ${ROMAN_HOUSES[h]} de ${hostName} (${hInfo?.shortArea || getHouseShort(h)}):\n  ${
            hInfo?.overview || ""
          }${roleBits.length ? ` ${roleBits.join(" ")}` : ""}`;
        })
        .join("\n\n");
    };

    const aHits = syn.houseOverlaysAInB.filter(filterFn);
    const bHits = syn.houseOverlaysBInA.filter(filterFn);
    if (aHits.length) {
      out.push({
        badge: `✦ ${nameA} en las casas de ${nameB}`,
        text: fmtSide(aHits, nameA, nameB),
        tone: "gold",
      });
    }
    if (bHits.length) {
      out.push({
        badge: `✦ ${nameB} en las casas de ${nameA}`,
        text: fmtSide(bHits, nameB, nameA),
        tone: "amethyst",
      });
    }
    return out;
  };

  const evaluatePillarPolarity = (
    aspects: typeof syn.interAspects,
    fallbackHarmony: string,
    lightPool: string[],
    shadowPool: string[]
  ): { light: string[]; shadow: string[] } => {
    const harm = aspects.filter((a) => a.nature === "harmonious").length;
    const tense = aspects.filter((a) => a.nature === "tense").length;
    const conj = aspects.filter((a) => a.nature === "conjunction").length;
    if (aspects.length === 0) {
      if (fallbackHarmony === "natural") return { light: lightPool, shadow: [] };
      if (fallbackHarmony === "challenging") return { light: [], shadow: shadowPool };
      return { light: lightPool, shadow: shadowPool };
    }
    if (harm + conj > 0 && tense === 0) return { light: lightPool, shadow: [] };
    if (tense > 0 && harm === 0 && conj === 0) return { light: [], shadow: shadowPool };
    return { light: lightPool, shadow: shadowPool };
  };

  const sunA = pA.planets[0];
  const moonA = pA.planets[1];
  const mercA = pA.planets[2];
  const venusA = pA.planets.find((p) => p.key === "venus")!;
  const marsA = pA.planets.find((p) => p.key === "mars")!;

  const sunB = pB.planets[0];
  const moonB = pB.planets[1];
  const mercB = pB.planets[2];
  const venusB = pB.planets.find((p) => p.key === "venus")!;
  const marsB = pB.planets.find((p) => p.key === "mars")!;

  const nodeAspects = syn.nodesAndChironAspects.filter(
    (a) =>
      a.person1PointKey === "north_node" ||
      a.person2PointKey === "north_node" ||
      a.person1PointKey === "south_node" ||
      a.person2PointKey === "south_node"
  );
  const chironAspects = syn.nodesAndChironAspects.filter(
    (a) => a.person1PointKey === "chiron" || a.person2PointKey === "chiron"
  );

  // =========================================================================
  // PESTAÑA 1: AFINIDAD — SÍNTESIS COMPLETA Y PROFUNDA DE LA SINASTRÍA (6 PILARES)
  // =========================================================================

  // PILAR 1: Vínculo afectivo y química sexual (Venus, Marte, Luna, Sol + Casas V, VII y VIII)
  {
    const loveAspects = syn.interAspects.filter((a) => {
      const s = new Set([a.person1PointKey, a.person2PointKey]);
      const hasVM = s.has("venus") || s.has("mars");
      const allInCore =
        ["venus", "mars", "moon", "sun", "ac"].includes(a.person1PointKey) &&
        ["venus", "mars", "moon", "sun", "ac"].includes(a.person2PointKey);
      return hasVM && allInCore;
    });
    const vm1 = elemData.pairs[elementPairKey(venusA.element, marsB.element)];
    const vm2 = elemData.pairs[elementPairKey(venusB.element, marsA.element)];
    const vvPair = elemData.pairs[elementPairKey(venusA.element, venusB.element)];
    const houseNotes = buildOverlayNotesForHouses([5, 7, 8]);

    const harmC = loveAspects.filter((a) => a.nature === "harmonious").length;
    const conjC = loveAspects.filter((a) => a.nature === "conjunction").length;
    const tenseC = loveAspects.filter((a) => a.nature === "tense").length;

    let lead = `Entre ${nameA} y ${nameB}, la química afectiva y el deseo se apoyan en el encuentro entre Venus en ${venusA.signEs} / Marte en ${marsA.signEs} y Venus en ${venusB.signEs} / Marte en ${marsB.signEs}. `;
    if (loveAspects.length > 0) {
      if (tenseC > 0 && harmC + conjC > 0) {
        lead += `Sus ${loveAspects.length} aspectos afectivo-eróticos combinan magnetismo y fricción (${tenseC} tenso${tenseC > 1 ? "s" : ""}) con fluidez y ternura (${harmC + conjC} armónico${harmC + conjC > 1 ? "s" : ""}/conjunción), manteniendo viva la atracción con momentos de intensidad.`;
      } else if (tenseC > 0) {
        lead += `Sus ${loveAspects.length} aspectos en tensión activan una chispa intensa y pasional que enciende el deseo, pero pide cuidar los ritmos y evitar luchas de orgullo.`;
      } else {
        lead += `Sus ${loveAspects.length} aspectos fluidos y de conjunción generan un enamoramiento cálido, receptividad natural y disfrute compartido sin esfuerzo excesivo.`;
      }
    } else {
      lead += `Al no existir aspectos cerrados directos entre Venus y Marte, la atracción se expresa principalmente a través de la química elemental (${vm1.title} / ${vm2.title}) y de las casas románticas e íntimas activadas.`;
    }

    const vNeedA = venusData.signs[venusA.signKey]?.needs || "";
    const vNeedB = venusData.signs[venusB.signKey]?.needs || "";
    const notes: ExtraNote[] = [];
    if (loveAspects.length) {
      notes.push({
        badge: `✦ Aspectos clave de afecto y deseo (${loveAspects.length})`,
        text: formatExplainedInterAspects(loveAspects, 6),
      });
    }
    notes.push({
      badge: "✦ Química cruzada Venus ↔ Marte y valores afectivos",
      text: `• Afecto de ${nameA} (Venus ${venusA.signEs}) ↔ Deseo de ${nameB} (Marte ${marsB.signEs}) — ${vm1.title}: ${vm1.summary}\n\n• Afecto de ${nameB} (Venus ${venusB.signEs}) ↔ Deseo de ${nameA} (Marte ${marsA.signEs}) — ${vm2.title}: ${vm2.summary}\n\n• Cómo se dan afecto mutuamente: ${nameA} valora ${vNeedA.charAt(0).toLowerCase() + vNeedA.slice(1)} mientras ${nameB} busca ${vNeedB.charAt(0).toLowerCase() + vNeedB.slice(1)}`,
    });
    notes.push(...houseNotes);

    const pol = evaluatePillarPolarity(
      loveAspects,
      vvPair.harmony,
      [...vm1.light.slice(0, 1), ...vm2.light.slice(0, 1), ...vvPair.light.slice(0, 1)],
      [...vm1.shadow.slice(0, 1), ...vm2.shadow.slice(0, 1), ...vvPair.shadow.slice(0, 1)]
    );

    affinityCards.push({
      id: "syn_aff_love_chemistry",
      iconKey: "venus",
      title: "1. Vínculo Afectivo y Química Sexual",
      subtitle: `${loveAspects.length} aspecto${loveAspects.length !== 1 ? "s" : ""} Venus/Marte/Luminarias · Casas V, VII y VIII`,
      summary: lead,
      extraNotes: notes,
      keywords: ["Atracción", "Romance", "Deseo", vvPair.title],
      light: pol.light,
      shadow: pol.shadow,
      growthAdvice:
        "Sostener la chispa requiere alternar gestos concretos de ternura con espacios de juego, seducción y franqueza sobre lo que cada uno desea.",
    });
  }

  // PILAR 2: Conexión emocional y ritmo cotidiano (Lunas, Luna con Sol/Venus/AC + Casas IV y VI)
  {
    const emoAspects = syn.interAspects.filter((a) => {
      const k1 = a.person1PointKey;
      const k2 = a.person2PointKey;
      const hasMoon = k1 === "moon" || k2 === "moon";
      const other = k1 === "moon" ? k2 : k1;
      return (hasMoon && ["moon", "sun", "venus", "ac"].includes(other)) ||
        (k1 === "sun" && k2 === "ac") || (k1 === "ac" && k2 === "sun");
    });
    const moonPair = elemData.pairs[elementPairKey(moonA.element, moonB.element)];
    const mNeedsA = moonData.signs[moonA.signKey]?.needs || "";
    const mNeedsB = moonData.signs[moonB.signKey]?.needs || "";
    const houseNotes = buildOverlayNotesForHouses([4, 6]);

    const harmC = emoAspects.filter((a) => a.nature === "harmonious" || a.nature === "conjunction").length;
    const tenseC = emoAspects.filter((a) => a.nature === "tense").length;

    let lead = `La sintonía emocional y el ritmo cotidiano unen una Luna en ${moonA.signEs} (${nameA}) con una Luna en ${moonB.signEs} (${nameB}) — ${moonPair.title} (${harmonyLabels[moonPair.harmony]}). `;
    if (emoAspects.length > 0) {
      lead +=
        tenseC === 0
          ? `Con ${harmC} contacto${harmC > 1 ? "s" : ""} fluido${harmC > 1 ? "s" : ""} entre luminarias y ángulos, resulta natural compartir estados de ánimo, descansar juntos y acompañarse en la rutina.`
          : harmC > 0
          ? `Alternan ${harmC} apoyo${harmC > 1 ? "s" : ""} emocional${harmC > 1 ? "es" : ""} directo${harmC > 1 ? "s" : ""} con ${tenseC} tensión${tenseC > 1 ? "es" : ""} de ritmo, por lo que convivir bien implica respetar distintos tiempos de descanso y reacción.`
          : `Presentan ${tenseC} contacto${tenseC > 1 ? "s" : ""} tenso${tenseC > 1 ? "s" : ""} en el plano emocional, lo que exige cuidado explícito para no malinterpretar las reacciones cotidianas del otro.`;
    } else {
      lead += `${moonPair.summary}`;
    }

    const notes: ExtraNote[] = [];
    if (emoAspects.length) {
      notes.push({
        badge: `✦ Contactos emocionales y de reconocimiento (${emoAspects.length})`,
        text: formatExplainedInterAspects(emoAspects, 5),
      });
    }
    notes.push({
      badge: `✦ Cómo conviven sus necesidades emocionales (Luna ${moonA.signEs} ↔ Luna ${moonB.signEs})`,
      text: `${moonPair.summary}\n\nEn lo cotidiano, ${nameA} se siente cuidado cuando ${mNeedsA.charAt(0).toLowerCase() + mNeedsA.slice(1)} mientras ${nameB} encuentra calma cuando ${mNeedsB.charAt(0).toLowerCase() + mNeedsB.slice(1)}`,
    });
    notes.push(...houseNotes);

    const pol = evaluatePillarPolarity(emoAspects, moonPair.harmony, moonPair.light, moonPair.shadow);

    affinityCards.push({
      id: "syn_aff_emotional_rhythm",
      iconKey: "moon",
      title: "2. Conexión Emocional y Ritmo Cotidiano",
      subtitle: `Luna ${moonA.signEs} ↔ Luna ${moonB.signEs} · ${emoAspects.length} contacto${emoAspects.length !== 1 ? "s" : ""} · Casas IV y VI`,
      summary: lead,
      extraNotes: notes,
      keywords: ["Convivencia", "Cuidado mutuo", "Ritmo diario"],
      light: pol.light,
      shadow: pol.shadow,
      growthAdvice:
        "Acordar pequeños rituales de descanso, orden y contención evita que las diferencias de estado de ánimo desgasten la rutina diaria.",
    });
  }

  // PILAR 3: Comunicación, ideas y complicidad mental (Aspectos de Mercurio + Casas III y IX)
  {
    const mercAspects = syn.interAspects.filter(
      (a) => a.person1PointKey === "mercury" || a.person2PointKey === "mercury"
    );
    const mercPair = elemData.pairs[elementPairKey(mercA.element, mercB.element)];
    const houseNotes = buildOverlayNotesForHouses([3, 9]);

    const harmC = mercAspects.filter((a) => a.nature === "harmonious" || a.nature === "conjunction").length;
    const tenseC = mercAspects.filter((a) => a.nature === "tense").length;

    let lead = `El intercambio mental reúne a Mercurio en ${mercA.signEs} (${nameA}) con Mercurio en ${mercB.signEs} (${nameB}) — ${mercPair.title}. `;
    if (mercAspects.length > 0) {
      if (harmC > 0 && tenseC === 0) {
        lead += `Sus ${mercAspects.length} contactos de Mercurio facilitan conversaciones ágiles, humor compartido y facilidad para tomar decisiones cotidianas de común acuerdo.`;
      } else if (tenseC > 0 && harmC === 0) {
        lead += `Sus ${mercAspects.length} aspectos tensos con Mercurio generan debates intensos y diferencias de criterio cuando no piensan igual, pidiendo escucha activa antes de responder.`;
      } else {
        lead += `Combinan complicidad intelectual (${harmC} contacto${harmC > 1 ? "s" : ""} fluido${harmC > 1 ? "s" : ""}) con choques de perspectiva (${tenseC} tenso${tenseC > 1 ? "s" : ""}) que estimulan el intercambio si evitan querer tener siempre la última palabra.`;
      }
    } else {
      lead += `No se registran aspectos cerrados directos de Mercurio entre ambos, por lo que la dinámica de conversación se define por la relación elemental entre sus signos mentales (${mercPair.title}) y por la activación de las Casas III y IX.`;
    }

    const notes: ExtraNote[] = [];
    if (mercAspects.length) {
      notes.push({
        badge: `✦ Aspectos de Mercurio entre ambos (${mercAspects.length})`,
        text: formatExplainedInterAspects(mercAspects, 5),
      });
    }
    notes.push({
      badge: `✦ Estilo de diálogo y decisiones (Mercurio ${mercA.signEs} ↔ Mercurio ${mercB.signEs})`,
      text: mercPair.summary,
    });
    notes.push(...houseNotes);

    const pol = evaluatePillarPolarity(mercAspects, mercPair.harmony, mercPair.light, mercPair.shadow);

    affinityCards.push({
      id: "syn_aff_communication",
      iconKey: "mercury",
      title: "3. Comunicación, Ideas y Complicidad Mental",
      subtitle: `Mercurio ${mercA.signEs} ↔ ${mercB.signEs} · ${mercAspects.length} aspecto${mercAspects.length !== 1 ? "s" : ""} · Casas III y IX`,
      summary: lead,
      extraNotes: notes,
      keywords: ["Diálogo", "Decisiones", "Humor", "Visión compartida"],
      light: pol.light,
      shadow: pol.shadow,
      growthAdvice:
        "Diferenciar cuándo el otro necesita ser escuchado y cuándo busca resolver un problema práctico multiplica la complicidad mental.",
    });
  }

  // PILAR 4: Hogar, intimidad y arraigo (Casas IV y VIII + aspectos con Luna, Saturno o Plutón)
  {
    const homeAspects = syn.interAspects.filter((a) =>
      ["saturn", "pluto"].includes(a.person1PointKey) || ["saturn", "pluto"].includes(a.person2PointKey) ||
      (a.person1PointKey === "moon" && a.person2PointKey === "moon")
    );
    const satHits = syn.interAspects.filter(
      (a) => a.person1PointKey === "saturn" || a.person2PointKey === "saturn"
    );
    const pluHits = syn.interAspects.filter(
      (a) => a.person1PointKey === "pluto" || a.person2PointKey === "pluto"
    );
    const houseNotes = buildOverlayNotesForHouses([4, 8]);

    const satTense = satHits.filter((a) => a.nature === "tense").length;
    const satSummary =
      satHits.length === 0
        ? coData.goldenRule.saturnAbsent
        : satTense >= 2 && satTense > satHits.length - satTense
        ? coData.goldenRule.saturnHeavyTense
        : coData.goldenRule.saturnBalanced;

    let lead = `Puertas adentro, la construcción de estabilidad, confianza profunda y hogar se evalúa a partir de Saturno (${satHits.length} contacto${satHits.length !== 1 ? "s" : ""}), Plutón (${pluHits.length} contacto${pluHits.length !== 1 ? "s" : ""} exacto${pluHits.length !== 1 ? "s" : ""}) y la activación de las Casas IV y VIII. `;
    lead += satSummary;

    const notes: ExtraNote[] = [];
    if (houseNotes.length) notes.push(...houseNotes);
    if (satHits.length) {
      notes.push({
        badge: `✦ Estabilidad y compromiso con Saturno (${satHits.length})`,
        text: `${aspData.bondThemes.enduring_saturn}\n\n${formatExplainedInterAspects(satHits, 4)}`,
      });
    }
    if (pluHits.length) {
      notes.push({
        badge: `✦ Intimidad profunda y transformación con Plutón (${pluHits.length})`,
        text: `${aspData.bondThemes.intensity_pluto}\n\n${formatExplainedInterAspects(pluHits, 4)}`,
      });
    }
    if (!houseNotes.length && !satHits.length && !pluHits.length) {
      notes.push({
        badge: "✦ Arraigo construido de forma consciente",
        text: "No se concentran contactos estrechos de Saturno ni Plutón ni sobrecarga en Casas IV/VIII; la estabilidad puertas adentro dependerá de los acuerdos explícitos de convivencia y confianza que decidan cultivar.",
      });
    }

    const domPair = elemData.pairs[elementPairKey(syn.dominantElementA, syn.dominantElementB)];
    const pol = evaluatePillarPolarity(homeAspects, domPair.harmony, domPair.light, domPair.shadow);

    affinityCards.push({
      id: "syn_aff_home_intimacy",
      iconKey: "saturn",
      title: "4. Hogar, Intimidad y Arraigo",
      subtitle: `Saturno (${satHits.length}) · Plutón (${pluHits.length}) · Casas IV y VIII`,
      summary: lead,
      extraNotes: notes,
      keywords: ["Estabilidad", "Confianza profunda", "Hogar", "Compromiso"],
      light: pol.light,
      shadow: pol.shadow,
      growthAdvice:
        "La intimidad duradera crece cuando la vulnerabilidad se acompaña de lealtad concreta, respeto por los límites y acuerdos claros sobre el hogar.",
    });
  }

  // PILAR 5: Proyectos compartidos y proyección pública (MC, Júpiter, Saturno, Nodos + Casas X y XI)
  {
    const projAspects = syn.interAspects.filter(
      (a) =>
        a.person1PointKey === "mc" ||
        a.person2PointKey === "mc" ||
        a.person1PointKey === "jupiter" ||
        a.person2PointKey === "jupiter" ||
        (a.person1PointKey === "saturn" && ["sun", "mc", "jupiter"].includes(a.person2PointKey)) ||
        (a.person2PointKey === "saturn" && ["sun", "mc", "jupiter"].includes(a.person1PointKey))
    );
    const jupHits = syn.interAspects.filter(
      (a) => a.person1PointKey === "jupiter" || a.person2PointKey === "jupiter"
    );
    const mcHits = syn.interAspects.filter(
      (a) => a.person1PointKey === "mc" || a.person2PointKey === "mc"
    );
    const houseNotes = buildOverlayNotesForHouses([10, 11]);
    const sunPair = elemData.pairs[elementPairKey(sunA.element, sunB.element)];

    let lead = `Hacia afuera y en sus metas de mediano y largo plazo, la pareja cuenta con el cruce solar ${sunA.signEs} ↔ ${sunB.signEs} (${sunPair.title}), ${jupHits.length} contacto${jupHits.length !== 1 ? "s" : ""} de Júpiter (expansión y optimismo), ${mcHits.length} contacto${mcHits.length !== 1 ? "s" : ""} con el Medio Cielo y ${nodeAspects.length} enlace${nodeAspects.length !== 1 ? "s" : ""} con los Nodos Lunares. `;
    if (jupHits.length + mcHits.length + nodeAspects.length >= 2) {
      lead += "Existen palancas claras para impulsarse mutuamente, celebrar logros como equipo y proyectar metas comunes hacia el entorno.";
    } else {
      lead += "El potencial de equipo se nutre sobre todo del respaldo mutuo a las metas individuales y de definir proyectos concretos que los entusiasmen a ambos.";
    }

    const notes: ExtraNote[] = [];
    if (projAspects.length) {
      notes.push({
        badge: `✦ Aspectos de expansión, equipo y proyección (${projAspects.length})`,
        text: formatExplainedInterAspects(projAspects, 5),
      });
    }
    if (nodeAspects.length) {
      const nnLines = nodeAspects.slice(0, 3).map((a) => {
        const isNorth = a.person1PointKey === "north_node" || a.person2PointKey === "north_node";
        const blk = isNorth ? coData.nodesAndChiron.northNode : coData.nodesAndChiron.southNode;
        const txt = a.nature === "conjunction" ? blk.conjunction : a.nature === "harmonious" ? blk.harmonious : blk.tense;
        return `• ${a.person1PointEs} (${nameA}) ${a.aspectEs} ${a.person2PointEs} (${nameB}) · ${a.orb.toFixed(1)}°\n  ${txt}`;
      });
      notes.push({
        badge: `✦ Dirección evolutiva compartida por Nodos Lunares (${nodeAspects.length})`,
        text: nnLines.join("\n\n"),
      });
    }
    notes.push(...houseNotes);

    const pol = evaluatePillarPolarity(projAspects, sunPair.harmony, sunPair.light, sunPair.shadow);

    affinityCards.push({
      id: "syn_aff_projects_public",
      iconKey: "jupiter",
      title: "5. Proyectos Compartidos y Proyección Pública",
      subtitle: `Júpiter (${jupHits.length}) · Medio Cielo (${mcHits.length}) · Nodos (${nodeAspects.length}) · Casas X y XI`,
      summary: lead,
      extraNotes: notes,
      keywords: ["Equipo", "Metas a futuro", "Expansión", "Proyección"],
      light: pol.light,
      shadow: pol.shadow,
      growthAdvice:
        "Alinear metas prácticas y respaldar la vocación del otro convierte a la pareja en una plataforma real de crecimiento mutuo.",
    });
  }

  // PILAR 6: Fricciones, límites y aprendizaje (Cuadraturas/Oposiciones cerradas + Saturno/Urano/Plutón tensos + Quirón + Regla de Oro + Patrones repetidos)
  {
    const tenseAll = syn.interAspects
      .filter((a) => a.nature === "tense")
      .slice()
      .sort((a, b) => a.orb - b.orb);
    const heavyTense = tenseAll.filter((a) =>
      ["saturn", "uranus", "pluto"].includes(a.person1PointKey) ||
      ["saturn", "uranus", "pluto"].includes(a.person2PointKey)
    );
    const sparkCount = syn.harmonyCounts.conjunction + syn.harmonyCounts.tense;
    const cushionAspects = syn.interAspects.filter(
      (a) =>
        a.nature === "harmonious" &&
        (["moon", "venus", "jupiter"].includes(a.person1PointKey) ||
          ["moon", "venus", "jupiter"].includes(a.person2PointKey))
    );

    let goldenVerdict = coData.goldenRule.sparkBalanced;
    if (sparkCount <= 1 && syn.harmonyCounts.harmonious >= 3) {
      goldenVerdict = coData.goldenRule.sparkOnlySoft;
    } else if (sparkCount >= 4 && cushionAspects.length === 0) {
      goldenVerdict = coData.goldenRule.sparkHighTension;
    }

    const mPair = elemData.pairs[elementPairKey(marsA.element, marsB.element)];
    const maNeedA = marsData.signs[marsA.signKey]?.needs || "";
    const maNeedB = marsData.signs[marsB.signKey]?.needs || "";

    let lead = `${goldenVerdict}\n\n`;
    lead += `En concreto, esta sinastría registra ${tenseAll.length} aspecto${tenseAll.length !== 1 ? "s" : ""} tenso${tenseAll.length !== 1 ? "s" : ""} (cuadraturas/oposiciones), ${heavyTense.length} fricción${heavyTense.length !== 1 ? "es" : ""} estructural${heavyTense.length !== 1 ? "es" : ""} con Saturno, Urano o Plutón y ${chironAspects.length} contacto${chironAspects.length !== 1 ? "s" : ""} sensible${chironAspects.length !== 1 ? "s" : ""} con Quirón. ${aspData.bondThemes.hard_aspects_growth}`;

    const notes: ExtraNote[] = [];
    if (tenseAll.length) {
      notes.push({
        badge: `✦ Cuadraturas y oposiciones de orbe más cerrado (${tenseAll.length})`,
        text: formatExplainedInterAspects(tenseAll, 6),
      });
    } else {
      notes.push({
        badge: "✦ Ausencia de cuadraturas u oposiciones cerradas",
        text: "Al no presentarse aspectos tensos directos de orbe estrecho, el aprendizaje principal consiste en no caer en la inercia ni evitar las conversaciones incómodas por mantener la paz.",
      });
    }
    if (chironAspects.length) {
      const chLines = chironAspects.slice(0, 4).map((a) => {
        const blk = coData.nodesAndChiron.chiron;
        const txt = a.nature === "conjunction" ? blk.conjunction : a.nature === "harmonious" ? blk.harmonious : blk.tense;
        const otherKey = a.person1PointKey === "chiron" ? a.person2PointKey : a.person1PointKey;
        const nuance = coData.nodesAndChiron.chironPlanetNuances?.[otherKey] || "";
        return `• ${a.person1PointEs} (${nameA}) ${a.aspectEs} ${a.person2PointEs} (${nameB}) · ${a.orb.toFixed(1)}°${
          a.isPartile ? " · ★ PARTIL (impacto directo e intenso)" : ""
        }\n  ${txt}${nuance ? ` ${nuance}` : ""}`;
      });
      notes.push({
        badge: `✦ Zonas sensibles y heridas activadas por Quirón (${chironAspects.length})`,
        text: chLines.join("\n\n"),
      });
    }
    notes.push({
      badge: `✦ Cómo discuten y marcan límites (Marte ${marsA.signEs} ↔ Marte ${marsB.signEs})`,
      text: `${mPair.summary}\n\nAnte el desacuerdo, ${nameA} acciona desde ${maNeedA.charAt(0).toLowerCase() + maNeedA.slice(1)} mientras ${nameB} responde desde ${maNeedB.charAt(0).toLowerCase() + maNeedB.slice(1)}`,
    });

    // Patrones repetidos detectados en la sinastría (Regla de Oro #2)
    const allOverlays = [...syn.houseOverlaysAInB, ...syn.houseOverlaysBInA];
    const repeatedLines: string[] = [];
    const addPatternIf = (key: string, signals: string[]) => {
      if (signals.length >= 2) {
        const info = coData.repeatedPatternThemes?.[key];
        repeatedLines.push(`• ${info?.title || key} (${signals.length} vías): ${info?.summary || ""} [${signals.join(" · ")}]`);
      }
    };
    const uraSigs: string[] = [];
    if (syn.interAspects.some((a) => a.person1PointKey === "uranus" || a.person2PointKey === "uranus")) uraSigs.push("Urano exacto ≤ 2°");
    if (allOverlays.some((o) => o.targetHouse === 11 && ["sun", "moon", "venus", "mars"].includes(o.planetKey))) uraSigs.push("Casa XI activada");
    if (syn.dominantElementA === "air" && syn.dominantElementB === "air") uraSigs.push("doble dominio de Aire");
    addPatternIf("freedom_uranus", uraSigs);

    const satSigs: string[] = [];
    if (syn.interAspects.some((a) => a.person1PointKey === "saturn" || a.person2PointKey === "saturn")) satSigs.push("contactos de Saturno");
    if (allOverlays.some((o) => (o.targetHouse === 10 || o.targetHouse === 4) && ["sun", "moon", "saturn", "venus"].includes(o.planetKey))) satSigs.push("Casas IV/X activadas");
    if (syn.dominantElementA === "earth" && syn.dominantElementB === "earth") satSigs.push("doble dominio de Tierra");
    addPatternIf("commitment_saturn", satSigs);

    const pluSigs: string[] = [];
    if (syn.interAspects.some((a) => a.person1PointKey === "pluto" || a.person2PointKey === "pluto")) pluSigs.push("Plutón exacto ≤ 2°");
    if (allOverlays.some((o) => o.targetHouse === 8 && ["sun", "moon", "venus", "mars", "pluto"].includes(o.planetKey))) pluSigs.push("Casa VIII activada");
    addPatternIf("intensity_pluto", pluSigs);

    const nepSigs: string[] = [];
    if (syn.interAspects.some((a) => a.person1PointKey === "neptune" || a.person2PointKey === "neptune")) nepSigs.push("Neptuno exacto ≤ 2°");
    if (allOverlays.some((o) => o.targetHouse === 12 && ["sun", "moon", "venus", "mars", "neptune"].includes(o.planetKey))) nepSigs.push("Casa XII activada");
    addPatternIf("idealism_neptune", nepSigs);

    if (repeatedLines.length) {
      notes.push({
        badge: `✦ Patrones repetidos en la sinastría (${repeatedLines.length})`,
        text: repeatedLines.join("\n\n"),
      });
    }

    affinityCards.push({
      id: "syn_aff_frictions_learning",
      iconKey: "mars",
      title: "6. Fricciones, Límites y Aprendizaje",
      subtitle: `${tenseAll.length} aspecto${tenseAll.length !== 1 ? "s" : ""} tenso${tenseAll.length !== 1 ? "s" : ""} · ${chironAspects.length} Quirón · Equilibrio chispa/fluidez`,
      summary: lead,
      extraNotes: notes,
      keywords: ["Límites claros", "Acuerdos", "Aprendizaje evolutivo"],
      light: [],
      shadow: tenseAll.length > 0 ? mPair.shadow : [],
      growthAdvice:
        "Nombrar a tiempo los límites y acuerdos concretos transforma las tensiones recurrentes en motor de madurez y evita desgastes silenciosos.",
    });
  }

  // =========================================================================
  // PESTAÑA 2: ASPECTOS CRUZADOS (INTERASPECTOS EN JERARQUÍA ESTRICTA)
  // =========================================================================
  for (const asp of syn.interAspects.slice(0, 26)) {
    const pairKey = resolveSynastryPairKey(asp.person1PointKey, asp.person2PointKey);
    const dyn = aspData.pairDynamics[pairKey];
    if (!dyn) continue;
    const specificText =
      asp.nature === "conjunction"
        ? dyn.conjunction
        : asp.nature === "harmonious"
        ? dyn.harmonious
        : dyn.tense;
    const aspectNatureNote = aspData.aspectNatures[asp.aspectKey];

    const aspExtraNotes: ExtraNote[] = [];
    if (asp.isPartile) {
      aspExtraNotes.push({
        badge: `★ Aspecto Partil (exacto · orbe ${asp.orb.toFixed(1)}°)`,
        text: PARTILE_EXPLANATION,
        tone: "gold",
      });
    }
    if (aspectNatureNote) {
      aspExtraNotes.push({ badge: `✦ Qué aporta esta ${asp.aspectEs} al vínculo`, text: aspectNatureNote });
    }

    aspectCards.push({
      id: `syn_asp_${asp.id}`,
      iconKey: asp.person1PointKey === "ac" || asp.person1PointKey === "mc" ? pA.houses[0]?.signKey || "aries" : asp.person1PointKey,
      title: `${asp.person1PointEs} de ${nameA} ${asp.aspectEs} ${asp.person2PointEs} de ${nameB}`,
      subtitle: `${tierLabels[asp.tier] || dyn.title} · Orbe ${asp.orb.toFixed(1)}°${asp.isPartile ? " · PARTIL" : ""}`,
      isPartile: asp.isPartile,
      summary: `${dyn.core}\n\n${specificText}`,
      extraNotes: aspExtraNotes.length ? aspExtraNotes : undefined,
      keywords: [
        ...(asp.isPartile ? ["Partil"] : []),
        tierLabels[asp.tier]?.split(" · ")[1] || dyn.title,
        ...dyn.keywords.slice(0, 2),
      ],
      light: [],
      shadow: [],
    });
  }

  // =========================================================================
  // PESTAÑA 3: SUPERPOSICIÓN DE CASAS (4 TIPOS · COLOR A→B DORADO vs B→A AMATISTA)
  // =========================================================================
  const hasAnyHouses = syn.houseOverlaysAInB.length > 0 || syn.houseOverlaysBInA.length > 0;
  if (!hasAnyHouses) {
    housesCards.push({
      id: "syn_houses_no_time",
      iconKey: "sun",
      title: "Superposición de Casas (Requiere Hora de Nacimiento)",
      subtitle: "Ninguna de las dos cartas cuenta con hora exacta",
      summary:
        "Para calcular en qué casas natales de una persona caen los planetas de la otra es necesario contar con la hora exacta de nacimiento al menos de uno de los dos.",
      keywords: ["Sin hora exacta"],
      light: [],
      shadow: [],
    });
  } else {
    const relevantOverlayPlanets = new Set(["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"]);
    const buildHouseCategoryCard = (
      catKey: "angular" | "intimate" | "routine" | "complementary",
      cardId: string,
      iconKey: string,
      title: string,
      subtitle: string,
      intro: string
    ) => {
      const aInB = syn.houseOverlaysAInB.filter(
        (o) => o.category === catKey && (relevantOverlayPlanets.has(o.planetKey) || catKey === "angular")
      );
      const bInA = syn.houseOverlaysBInA.filter(
        (o) => o.category === catKey && (relevantOverlayPlanets.has(o.planetKey) || catKey === "angular")
      );
      if (!aInB.length && !bInA.length) return;

      const formatDirection = (
        items: typeof aInB,
        ownerName: string,
        hostName: string
      ): string => {
        const byHouse = new Map<number, typeof items>();
        for (const it of items) {
          if (it.planetKey === "true_node" || it.planetKey === "chiron") continue;
          const arr = byHouse.get(it.targetHouse) || [];
          arr.push(it);
          byHouse.set(it.targetHouse, arr);
        }
        return Array.from(byHouse.entries())
          .sort((x, y) => x[0] - y[0])
          .map(([h, list]) => {
            const hInfo = coData.houseOverlays?.[String(h)];
            const pNames = list.map((x) => `${x.planetEs} (${x.signEs})`).join(", ");
            const keys = list.map((x) => x.planetKey);
            const roleExtra: string[] = [];
            if (keys.some((k) => k === "sun" || k === "moon") && hInfo?.luminaryRole) {
              roleExtra.push(hInfo.luminaryRole);
            }
            if (keys.some((k) => k === "venus" || k === "mars") && hInfo?.venusMarsRole) {
              roleExtra.push(hInfo.venusMarsRole);
            }
            if (keys.some((k) => k === "saturn" || k === "jupiter") && hInfo?.saturnJupiterRole) {
              roleExtra.push(hInfo.saturnJupiterRole);
            }
            return `• ${pNames} de ${ownerName} → Casa ${ROMAN_HOUSES[h]} de ${hostName} (${hInfo?.shortArea || getHouseShort(h)}):\n  ${
              hInfo?.overview || ""
            }${roleExtra.length ? ` ${roleExtra.join(" ")}` : ""}`;
          })
          .join("\n\n");
      };

      const notes: ExtraNote[] = [];
      const txtAB = formatDirection(aInB, nameA, nameB);
      if (txtAB) {
        notes.push({
          badge: `● Planetas de ${nameA} en las casas de ${nameB}`,
          text: txtAB,
          tone: "gold",
        });
      }
      const txtBA = formatDirection(bInA, nameB, nameA);
      if (txtBA) {
        notes.push({
          badge: `● Planetas de ${nameB} en las casas de ${nameA}`,
          text: txtBA,
          tone: "amethyst",
        });
      }
      if (!notes.length) return;

      housesCards.push({
        id: cardId,
        iconKey,
        title,
        subtitle,
        summary: intro,
        extraNotes: notes,
        keywords: [subtitle.split(" · ")[0], "Superposición A↔B"],
        light: [],
        shadow: [],
      });
    };

    buildHouseCategoryCard(
      "angular",
      "syn_houses_angular",
      "sun",
      "Casas Angulares (I, IV, VII y X) · Impacto Estructural",
      "Ascendente, Hogar, Pareja y Proyección Pública",
      "Cuando los planetas personales de uno caen sobre las casas angulares del otro —especialmente sobre el Ascendente (Casa I) o el Descendente (Casa VII)—, el impacto es inmediato, magnético y estructural. La Casa IV activa la convivencia y el hogar; la Casa X, las metas y la proyección pública."
    );
    buildHouseCategoryCard(
      "intimate",
      "syn_houses_intimate",
      "venus",
      "Casas Vinculares e Íntimas (V y VIII) · Romance y Profundidad",
      "Atracción, Juego, Sexualidad y Transformación",
      "La Casa V enciende el romance, el disfrute, el juego y la creatividad compartida; la Casa VIII lleva la relación al plano de la sexualidad profunda, la entrega emocional, los recursos compartidos y las crisis transformadoras."
    );
    buildHouseCategoryCard(
      "routine",
      "syn_houses_routine",
      "moon",
      "Casas de Rutina e Inconsciente (VI y XII) · Día a Día y Vínculo Sutil",
      "Convivencia Cotidiana, Hábitos y Dinámicas Ocultas",
      "La Casa VI traslada el vínculo al terreno práctico de la convivencia diaria, los hábitos, el cuidado mutuo y la logística; la Casa XII despierta empatía silenciosa, idealización o dinámicas inconscientes que conviene traer a la luz."
    );
    buildHouseCategoryCard(
      "complementary",
      "syn_houses_comp",
      "mercury",
      "Otras Áreas Activadas (Casas II, III, IX y XI)",
      "Recursos, Comunicación, Horizontes y Proyectos Futuros",
      "Muestra cómo se influyen mutuamente en la economía y los valores (Casa II), el diálogo cotidiano (Casa III), la visión de vida y los viajes (Casa IX), y la amistad o los proyectos colectivos (Casa XI)."
    );
  }

  // =========================================================================
  // PESTAÑA 4: NODOS LUNARES (MÓDULO INDIVIDUAL)
  // =========================================================================
  {
    const nodeContactNotes: ExtraNote[] = [];
    for (const asp of nodeAspects.slice(0, 8)) {
      const isNorth = asp.person1PointKey === "north_node" || asp.person2PointKey === "north_node";
      const block = isNorth ? coData.nodesAndChiron.northNode : coData.nodesAndChiron.southNode;
      const text =
        asp.nature === "conjunction"
          ? block.conjunction
          : asp.nature === "harmonious"
          ? block.harmonious
          : block.tense;
      nodeContactNotes.push({
        badge: `${asp.isPartile ? "★" : "✦"} ${asp.person1PointEs} (${nameA}) ${asp.aspectEs} ${asp.person2PointEs} (${nameB}) · Orbe ${asp.orb.toFixed(1)}°${asp.isPartile ? " · PARTIL" : ""}`,
        text: asp.isPartile ? `${text}\n\n${PARTILE_EXPLANATION}` : text,
        tone: asp.isPartile ? "gold" : undefined,
      });
    }
    nodesCards.push({
      id: "syn_nodes_contacts",
      iconKey: "true_node",
      title: "Contactos con los Nodos Lunares",
      subtitle: nodeAspects.length
        ? `${nodeAspects.length} contacto${nodeAspects.length > 1 ? "s" : ""} nodal${nodeAspects.length > 1 ? "es" : ""} directo${nodeAspects.length > 1 ? "s" : ""} (≤ 3.5°)`
        : "Sin aspectos nodales directos (≤ 3.5°)",
      summary: `${coData.nodesAndChiron.northNode.overview}\n\n${coData.nodesAndChiron.southNode.overview}`,
      extraNotes: nodeContactNotes.length
        ? nodeContactNotes
        : [
            {
              badge: "✦ Sin contactos nodales estrechos",
              text: "No se registran aspectos mayores dentro de 3.5° entre planetas personales y los Nodos Lunares de ambos; el aprendizaje evolutivo compartido se observa principalmente a través de las casas donde cae cada Nodo.",
            },
          ],
      keywords: ["Nodo Norte · Futuro", "Nodo Sur · Familiaridad", "Evolución"],
      light: [],
      shadow: [],
    });

    const nnAInB = syn.houseOverlaysAInB.find((o) => o.planetKey === "true_node");
    const nnBInA = syn.houseOverlaysBInA.find((o) => o.planetKey === "true_node");
    if (nnAInB || nnBInA) {
      const houseNodeNotes: ExtraNote[] = [];
      if (nnAInB) {
        const snHouseB = ((nnAInB.targetHouse + 5) % 12) + 1;
        houseNodeNotes.push({
          badge: `● Eje Nodal de ${nameA} en las casas de ${nameB}`,
          text: `• Nodo Norte de ${nameA} en Casa ${ROMAN_HOUSES[nnAInB.targetHouse]} de ${nameB} (${getHouseShort(nnAInB.targetHouse)}): ${nameA} impulsa el crecimiento futuro de ${nameB} en ${getHouseAreaDesc(nnAInB.targetHouse)}.\n\n• Nodo Sur de ${nameA} en Casa ${ROMAN_HOUSES[snHouseB]} de ${nameB} (${getHouseShort(snHouseB)}): aporta una sensación inmediata de familiaridad en ${getHouseAreaDesc(snHouseB)}.`,
          tone: "gold",
        });
      }
      if (nnBInA) {
        const snHouseA = ((nnBInA.targetHouse + 5) % 12) + 1;
        houseNodeNotes.push({
          badge: `● Eje Nodal de ${nameB} en las casas de ${nameA}`,
          text: `• Nodo Norte de ${nameB} en Casa ${ROMAN_HOUSES[nnBInA.targetHouse]} de ${nameA} (${getHouseShort(nnBInA.targetHouse)}): ${nameB} estimula la evolución de ${nameA} en ${getHouseAreaDesc(nnBInA.targetHouse)}.\n\n• Nodo Sur de ${nameB} en Casa ${ROMAN_HOUSES[snHouseA]} de ${nameA} (${getHouseShort(snHouseA)}): despierta reconocimiento espontáneo y zona conocida en ${getHouseAreaDesc(snHouseA)}.`,
          tone: "amethyst",
        });
      }
      nodesCards.push({
        id: "syn_nodes_houses",
        iconKey: "true_node",
        title: "Eje Nodal en las Casas del Otro",
        subtitle: "Dónde se sienten el impulso evolutivo y la familiaridad",
        summary:
          "La casa natal del otro donde cae el Nodo Norte señala el terreno hacia el que la relación empuja a crecer; la casa opuesta (Nodo Sur) muestra dónde existe complicidad inmediata o patrones ya conocidos.",
        extraNotes: houseNodeNotes,
        keywords: ["Dirección evolutiva", "Casas Nodales"],
        light: [],
        shadow: [],
      });
    }
  }

  // =========================================================================
  // PESTAÑA 5: QUIRÓN (MÓDULO INDIVIDUAL)
  // =========================================================================
  {
    const chironContactNotes: ExtraNote[] = [];
    for (const asp of chironAspects.slice(0, 8)) {
      const chBlock = coData.nodesAndChiron.chiron;
      const baseTxt =
        asp.nature === "conjunction"
          ? chBlock.conjunction
          : asp.nature === "harmonious"
          ? chBlock.harmonious
          : chBlock.tense;
      const otherKey = asp.person1PointKey === "chiron" ? asp.person2PointKey : asp.person1PointKey;
      const nuance = coData.nodesAndChiron.chironPlanetNuances?.[otherKey] || "";
      chironContactNotes.push({
        badge: `${asp.isPartile ? "★" : "✦"} ${asp.person1PointEs} (${nameA}) ${asp.aspectEs} ${asp.person2PointEs} (${nameB}) · Orbe ${asp.orb.toFixed(1)}°${asp.isPartile ? " · PARTIL" : ""}`,
        text: `${baseTxt}${nuance ? ` ${nuance}` : ""}${asp.isPartile ? `\n\n${PARTILE_EXPLANATION}` : ""}`,
        tone: asp.isPartile ? "gold" : undefined,
      });
    }
    chironCards.push({
      id: "syn_chiron_contacts",
      iconKey: "chiron",
      title: "Contactos de Quirón · Herida Sensible y Sanación",
      subtitle: chironAspects.length
        ? `${chironAspects.length} contacto${chironAspects.length > 1 ? "s" : ""} de Quirón activo${chironAspects.length > 1 ? "s" : ""} (≤ 3.5°)`
        : "Sin aspectos directos de Quirón (≤ 3.5°)",
      summary: coData.nodesAndChiron.chiron.overview,
      extraNotes: chironContactNotes.length
        ? chironContactNotes
        : [
            {
              badge: "✦ Sin activación directa de Quirón",
              text: "No se registran aspectos mayores estrechos (≤ 3.5°) entre planetas personales y Quirón del otro; las zonas de vulnerabilidad se trabajan con menor fricción directa.",
            },
          ],
      keywords: ["Vulnerabilidad", "Confianza", "Sanación en pareja"],
      light: [],
      shadow: [],
    });

    const chAInB = syn.houseOverlaysAInB.find((o) => o.planetKey === "chiron");
    const chBInA = syn.houseOverlaysBInA.find((o) => o.planetKey === "chiron");
    if (chAInB || chBInA) {
      const houseChironNotes: ExtraNote[] = [];
      if (chAInB) {
        houseChironNotes.push({
          badge: `● Quirón de ${nameA} en Casa ${ROMAN_HOUSES[chAInB.targetHouse]} de ${nameB}`,
          text: `${nameA} toca una fibra sensible en ${getHouseAreaDesc(chAInB.targetHouse)} de ${nameB}, abriendo la posibilidad de un acompañamiento honesto y sanador si se evita la crítica.`,
          tone: "gold",
        });
      }
      if (chBInA) {
        houseChironNotes.push({
          badge: `● Quirón de ${nameB} en Casa ${ROMAN_HOUSES[chBInA.targetHouse]} de ${nameA}`,
          text: `${nameB} activa una zona vulnerable pero profundamente sanadora en ${getHouseAreaDesc(chBInA.targetHouse)} de ${nameA}, pidiendo cuidado y empatía mutua.`,
          tone: "amethyst",
        });
      }
      chironCards.push({
        id: "syn_chiron_houses",
        iconKey: "chiron",
        title: "Quirón en las Casas del Otro",
        subtitle: "En qué área de la vida se despierta la sensibilidad",
        summary:
          "La casa natal donde cae el Quirón de la pareja muestra el terreno en el que ambos pueden volver conscientes inseguridades pasadas y transformarlas mediante el cuidado mutuo.",
        extraNotes: houseChironNotes,
        keywords: ["Sensibilidad", "Acompañamiento", "Casas de Quirón"],
        light: [],
        shadow: [],
      });
    }
  }

  return {
    personAName: nameA,
    personBName: nameB,
    affinityCards,
    aspectCards,
    housesCards,
    nodesCards,
    chironCards,
  };
}

/**
 * Motor de Lectura de Tránsitos Astrológicos (Tránsitos Mayores · Personales · Casas Activadas).
 * Explica cada contacto según su naturaleza exacta (conjunción / armónico / tenso),
 * movimiento aplicativo/separativo, retrogradación activa y casa natal involucrada.
 */
export function buildOfflineTransitsAnalysis(rawChart: RawChartData): TransitsAnalysisData {
  const tr = rawChart.transits!;
  const personName = tr.natalChart.metadata.fullName;
  const targetDateLabel = `${fmtSlashDateSimple(tr.targetDate)} · ${tr.targetTime} hs${tr.isLiveNow ? " (Ahora)" : ""}`;
  const housesAvailable = !tr.natalChart.metadata.unknownTime && tr.natalChart.houses.length === 12;

  const majorTransitsCards: SolarReturnCard[] = [];
  const personalTransitsCards: SolarReturnCard[] = [];
  const housesActivatedCards: SolarReturnCard[] = [];

  for (const asp of tr.transitAspects) {
    const trEntry = TRANSIT_ASPECTS_DATA.transits?.[asp.transitPointKey]?.[asp.natalPointKey];
    if (!trEntry) continue;

    const specificText =
      asp.nature === "conjunction"
        ? trEntry.conjunction
        : asp.nature === "harmonious"
        ? trEntry.harmonious
        : trEntry.tense;

    const extraNotes: { badge: string; text: string; tone?: "default" | "gold" | "amethyst" }[] = [];
    if (asp.isPartile) {
      extraNotes.push({
        badge: `★ Tránsito Partil (exacto · orbe ${asp.orb.toFixed(1)}°)`,
        text: PARTILE_TRANSIT_EXPLANATION,
        tone: "gold",
      });
    }
    const aspNatureDesc = TRANSIT_ASPECTS_DATA.aspectNatures?.[asp.aspectKey];
    if (aspNatureDesc) {
      extraNotes.push({
        badge: `✦ Dinámica de ${asp.aspectEs} en tránsito (${asp.movement === "A" ? "Aplicativo · en aumento" : "Separativo · integrándose"})`,
        text: aspNatureDesc,
      });
    }
    if (asp.transitRetrograde) {
      const retroNote = RETRO_HOUSES_DATA.transitRetrogrades?.[asp.transitPointKey];
      if (retroNote) {
        extraNotes.push({
          badge: `✦ ${asp.transitPointEs} en movimiento retrógrado`,
          text: retroNote,
        });
      }
    }
    if (housesAvailable && (asp.transitInNatalHouse || asp.natalHouse)) {
      const parts: string[] = [];
      if (asp.transitInNatalHouse) {
        parts.push(
          `${asp.transitPointEs} actúa desde tu Casa ${ROMAN_HOUSES[asp.transitInNatalHouse]} natal (${getHouseAreaDesc(asp.transitInNatalHouse)})`
        );
      }
      if (asp.natalHouse) {
        parts.push(
          `estimulando directamente tu ${asp.natalPointEs} natal en Casa ${ROMAN_HOUSES[asp.natalHouse]} (${getHouseAreaDesc(asp.natalHouse)})`
        );
      }
      extraNotes.push({
        badge: "✦ Escenario natal activado",
        text: `${parts.join(", ")}.`,
      });
    }

    const card: SolarReturnCard = {
      id: asp.id,
      iconKey: asp.transitPointKey,
      title: `${asp.transitPointEs}${asp.transitRetrograde ? " Rx" : ""} ${asp.aspectEs} ${asp.natalPointEs} Natal`,
      subtitle: `${asp.transitSignEs} · Orbe ${asp.orb.toFixed(1)}°${asp.isPartile ? " · PARTIL" : ""} · ${
        asp.movement === "A" ? "Aplicativo" : "Separativo"
      }`,
      isPartile: asp.isPartile,
      summary: `${trEntry.core}\n\n${specificText}`,
      extraNotes: extraNotes.length ? extraNotes : undefined,
      keywords: asp.isPartile ? ["Partil", ...(trEntry.keywords || [])] : trEntry.keywords || [],
      light: [],
      shadow: [],
    };

    if (asp.transitTier === "transpersonal" || asp.transitTier === "social") {
      majorTransitsCards.push(card);
    } else {
      personalTransitsCards.push(card);
    }
  }

  // Casas Natales activadas por los planetas en tránsito (ordenados de más lentos a rápidos)
  if (housesAvailable) {
    const houseOrder = ["pluto", "neptune", "uranus", "saturn", "jupiter", "mars", "venus", "mercury", "sun", "moon"];
    for (const pk of houseOrder) {
      const item = tr.transitsInHouses.find((x) => x.planetKey === pk);
      if (!item || !item.natalHouse) continue;
      const pKb = TRANSIT_HOUSES_DATA.planets?.[pk];
      const hKb = pKb?.houses?.[String(item.natalHouse)];
      if (!pKb || !hKb) continue;

      // Evaluar si este planeta en tránsito forma aspectos armónicos o tensos con la carta natal hoy
      const activeHits = tr.transitAspects.filter((a) => a.transitPointKey === pk);
      const hasHarm = activeHits.some((a) => a.nature === "harmonious" || a.nature === "conjunction");
      const hasTense = activeHits.some((a) => a.nature === "tense");

      const light: string[] = hasTense && !hasHarm ? [] : hKb.opportunity ? [hKb.opportunity] : [];
      const shadow: string[] = hasHarm && !hasTense ? [] : hKb.challenge ? [hKb.challenge] : [];

      const extraNotes: { badge: string; text: string }[] = [];
      if (item.retrograde && pKb.retrogradeNote) {
        extraNotes.push({
          badge: `✦ ${item.planetEs} retrógrado en esta casa`,
          text: pKb.retrogradeNote,
        });
      }
      if (activeHits.length) {
        extraNotes.push({
          badge: "✦ Aspectos activos que forma ahora",
          text: activeHits
            .slice(0, 4)
            .map((a) => `• ${a.aspectEs} ${a.natalPointEs} natal (${a.orb.toFixed(1)}°${a.isPartile ? " · ★ PARTIL" : ""})`)
            .join("\n"),
        });
      }

      housesActivatedCards.push({
        id: `tr_house_${pk}`,
        iconKey: pk,
        title: `${item.planetEs}${item.retrograde ? " Rx" : ""} transitando tu Casa ${ROMAN_HOUSES[item.natalHouse]} Natal`,
        subtitle: `${item.formatted} · ${getHouseShort(item.natalHouse)}`,
        summary: hKb.summary,
        extraNotes: extraNotes.length ? extraNotes : undefined,
        keywords: hKb.keywords || [],
        light,
        shadow,
      });
    }
  }

  return {
    personName,
    targetDateLabel,
    housesAvailable,
    majorTransitsCards,
    personalTransitsCards,
    housesActivatedCards,
  };
}

/**
 * Motor de Lectura de Revolución Solar Compuesta (Sinastría entre la Revolución Solar de A y la de B,
 * manteniendo el puente de cada Revolución Solar con su propia Carta Natal).
 */
export function buildOfflineCompositeSolarReturnAnalysis(
  rawChart: RawChartData
): CompositeSolarReturnAnalysisData {
  const comp = rawChart.compositeSolarReturn!;
  const { targetYear, srA, srB, interSynastry: syn } = comp;
  const nameA = srA.metadata.fullName;
  const nameB = srB.metadata.fullName;

  const elemNames: Record<ElementKey, string> = {
    fire: "Fuego",
    earth: "Tierra",
    air: "Aire",
    water: "Agua",
  };
  const harmonyLabels: Record<string, string> = {
    natural: "Sintonia anual fluida",
    complementary: "Complemento durante el ciclo",
    challenging: "Ritmos distintos que piden acuerdos",
  };

  const elemData = synElementsKb as {
    ascendantSynastryNote: string;
    missingElementNote: string;
    pairs: Record<
      string,
      { title: string; harmony: string; summary: string; light: string[]; shadow: string[] }
    >;
  };
  const aspData = synAspectsKb as {
    aspectNatures: Record<string, string>;
    pairDynamics: Record<
      string,
      { title: string; core: string; conjunction: string; harmonious: string; tense: string; keywords: string[] }
    >;
    bondThemes: Record<string, string>;
  };
  const ascSignsData = srAscSignsKb as {
    signs: Record<string, { title: string; mood: string; themes: string }>;
  };

  const climateCards: SolarReturnCard[] = [];
  const aspectsCards: SolarReturnCard[] = [];
  const natalBridgeCards: SolarReturnCard[] = [];

  // 1. CLIMA ELEMENTAL DEL AÑO COMPARTIDO
  const domPair = elemData.pairs[elementPairKey(syn.dominantElementA, syn.dominantElementB)];
  const domPol = filterPairPolarities(domPair);
  climateCards.push({
    id: "comp_sr_elements",
    iconKey: "sun",
    title: `Clima del Año Compartido (${targetYear}): ${elemNames[syn.dominantElementA]} y ${elemNames[syn.dominantElementB]}`,
    subtitle: `RS ${nameA} (${elemNames[syn.dominantElementA]}) ↔ RS ${nameB} (${elemNames[syn.dominantElementB]}) · ${
      harmonyLabels[domPair.harmony] || ""
    }`,
    summary: `Al cruzar las Revoluciones Solares de ambos para ${targetYear}, el tono energético que atraviesan juntos combina ${elemNames[syn.dominantElementA]} y ${elemNames[syn.dominantElementB]}.\n\n${domPair.summary}`,
    keywords: [`Ciclo ${targetYear}`, elemNames[syn.dominantElementA], elemNames[syn.dominantElementB]],
    light: domPol.light,
    shadow: domPol.shadow,
  });

  // 2. ENCUENTRO DE ASCENDENTES SOLARES (qué etapa anual vive cada uno frente al otro)
  if (srA.houses.length === 12 && srB.houses.length === 12) {
    const acA = srA.houses[0];
    const acB = srB.houses[0];
    const infoA = ascSignsData.signs?.[acA.signKey];
    const infoB = ascSignsData.signs?.[acB.signKey];
    const hNatA = srA.solarReturn?.ascInNatalHouse;
    const hNatB = srB.solarReturn?.ascInNatalHouse;
    climateCards.push({
      id: "comp_sr_ascendants",
      iconKey: acA.signKey,
      title: `Escenarios Anuales Frente a Frente: AC ${acA.signEs} ↔ AC ${acB.signEs}`,
      subtitle: `${nameA}${hNatA ? ` (Casa ${ROMAN_HOUSES[hNatA]} Natal)` : ""} · ${nameB}${
        hNatB ? ` (Casa ${ROMAN_HOUSES[hNatB]} Natal)` : ""
      }`,
      summary:
        "El Ascendente de cada Revolución Solar marca el ánimo y la prioridad del año. Observar ambos juntos revela desde qué escenario vital se encuentra la pareja durante este ciclo.",
      extraNotes: [
        {
          badge: `✦ Prioridad anual de ${nameA} (AC Solar en ${acA.signEs}${hNatA ? ` · Casa ${ROMAN_HOUSES[hNatA]} Natal` : ""})`,
          text: `${infoA?.mood || ""}${hNatA ? `\nActiva en su Carta Natal: ${getHouseAreaDesc(hNatA)}.` : ""}`,
        },
        {
          badge: `✦ Prioridad anual de ${nameB} (AC Solar en ${acB.signEs}${hNatB ? ` · Casa ${ROMAN_HOUSES[hNatB]} Natal` : ""})`,
          text: `${infoB?.mood || ""}${hNatB ? `\nActiva en su Carta Natal: ${getHouseAreaDesc(hNatB)}.` : ""}`,
        },
      ],
      keywords: ["Ascendentes Solares", "Prioridades del año"],
      light: [],
      shadow: [],
    });
  }

  // 3. PULSO EMOCIONAL DEL AÑO (Luna RS A ↔ Luna RS B)
  const mA = srA.planets[1];
  const mB = srB.planets[1];
  const moonPair = elemData.pairs[elementPairKey(mA.element, mB.element)];
  const moonPol = filterPairPolarities(moonPair);
  climateCards.push({
    id: "comp_sr_moons",
    iconKey: "moon",
    title: `Clima Emocional del Año: Luna ${mA.signEs} ↔ Luna ${mB.signEs}`,
    subtitle: `${nameA}${mA.mathematicalHouse ? ` (Casa ${ROMAN_HOUSES[mA.mathematicalHouse]} RS)` : ""} · ${nameB}${
      mB.mathematicalHouse ? ` (Casa ${ROMAN_HOUSES[mB.mathematicalHouse]} RS)` : ""
    }`,
    summary: `Durante ${targetYear}, las necesidades emocionales de ambos se expresan desde ${mA.signEs} y ${mB.signEs}.\n\n${moonPair.summary}`,
    keywords: ["Clima emocional", "Convivencia anual"],
    light: moonPol.light,
    shadow: moonPol.shadow,
  });

  // 4. ASPECTOS INTER-RS DEL AÑO (Sinastría entre ambas Revoluciones Solares)
  for (const asp of syn.interAspects.slice(0, 20)) {
    const pairKey = resolveSynastryPairKey(asp.person1PointKey, asp.person2PointKey);
    const dyn = aspData.pairDynamics[pairKey];
    if (!dyn) continue;
    const specificText =
      asp.nature === "conjunction"
        ? dyn.conjunction
        : asp.nature === "harmonious"
        ? dyn.harmonious
        : dyn.tense;

    aspectsCards.push({
      id: `comp_sr_asp_${asp.id}`,
      iconKey: asp.person1PointKey === "ac" ? srA.houses[0]?.signKey || "aries" : asp.person1PointKey,
      title: `${asp.person1PointEs} RS (${nameA}) ${asp.aspectEs} ${asp.person2PointEs} RS (${nameB})`,
      subtitle: `Orbe ${asp.orb.toFixed(1)}°${asp.isPartile ? " · PARTIL" : ""} · Vínculo del ciclo ${targetYear}`,
      isPartile: asp.isPartile,
      summary: `${dyn.core}\n\n${specificText}`,
      extraNotes: asp.isPartile
        ? [
            {
              badge: `★ Aspecto Partil (exacto · orbe ${asp.orb.toFixed(1)}°)`,
              text: PARTILE_EXPLANATION,
              tone: "gold",
            },
          ]
        : undefined,
      keywords: asp.isPartile ? ["Partil", ...dyn.keywords] : dyn.keywords,
      light: [],
      shadow: [],
    });
  }

  // 5. PUENTE NATAL: cómo la RS de cada uno activa su propia Carta Natal + superposición mutua de casas solares
  const buildNatalBridgeForPartner = (personName: string, srChart: RawChartData, side: "A" | "B"): SolarReturnCard => {
    const ov = srChart.solarReturn;
    const notes: { badge: string; text: string }[] = [];
    if (ov?.ascInNatalHouse) {
      notes.push({
        badge: `✦ Escenario natal activado: Casa ${ROMAN_HOUSES[ov.ascInNatalHouse]} Natal`,
        text: `El Ascendente Solar de ${personName} cae sobre su Casa ${ROMAN_HOUSES[ov.ascInNatalHouse]} natal, poniendo en primer plano ${getHouseAreaDesc(ov.ascInNatalHouse)}.`,
      });
    }
    if (ov?.yearRulerEs && ov?.yearRulerSrHouse) {
      notes.push({
        badge: `✦ Regente del año: ${ov.yearRulerEs} en Casa ${ROMAN_HOUSES[ov.yearRulerSrHouse]} Solar`,
        text: `${ov.yearRulerEs} dirige su proceso anual hacia ${getHouseAreaDesc(ov.yearRulerSrHouse)}${
          ov.yearRulerNatalHouse
            ? `, trayendo aprendizajes desde su Casa ${ROMAN_HOUSES[ov.yearRulerNatalHouse]} natal (${getHouseShort(ov.yearRulerNatalHouse)})`
            : ""
        }.`,
      });
    }
    if (ov?.crossAspects?.length) {
      const topHits = ov.crossAspects.slice(0, 4).map((c) => {
        const exp = explainConcreteAspect(c.srPointKey, c.natalPointKey, c.nature);
        return `• ${c.srPointEs} ${c.aspectEs} ${c.natalPointEs} (${c.orb.toFixed(1)}°${c.isPartile ? " · ★ PARTIL" : ""})${exp ? `\n  ${exp}` : ""}`;
      });
      notes.push({
        badge: `✦ Activaciones directas sobre la Carta Natal de ${personName}`,
        text: topHits.join("\n\n"),
      });
    }
    return {
      id: `comp_sr_bridge_${side}`,
      iconKey: srChart.houses[0]?.signKey || "sun",
      title: `Puente Natal de ${personName} (${targetYear})`,
      subtitle: ov
        ? `Retorno: ${fmtSlashDateSimple(ov.exactLocalDate)} · ${ov.exactLocalTime} hs`
        : `Ciclo ${targetYear}`,
      summary: `Así es como la Revolución Solar ${targetYear} de ${personName} dialoga con su propia Carta Natal y tiñe lo que aporta este año a la pareja:`,
      extraNotes: notes.length ? notes : undefined,
      keywords: ["Puente RS–Natal", `Ciclo ${targetYear}`],
      light: [],
      shadow: [],
    };
  };

  natalBridgeCards.push(buildNatalBridgeForPartner(nameA, srA, "A"));
  natalBridgeCards.push(buildNatalBridgeForPartner(nameB, srB, "B"));

  if (syn.houseOverlaysAInB.length || syn.houseOverlaysBInA.length) {
    const ovNotes: { badge: string; text: string }[] = [];
    if (syn.houseOverlaysAInB.length) {
      ovNotes.push({
        badge: `✦ Dónde impacta ${nameA} en el año de ${nameB}`,
        text: syn.houseOverlaysAInB
          .slice(0, 4)
          .map(
            (o) =>
              `• ${o.planetEs} Solar de ${nameA} en Casa ${ROMAN_HOUSES[o.targetHouse]} Solar de ${nameB} (${getHouseShort(o.targetHouse)}): ${
                RETRO_HOUSES_DATA.houseThemes?.[String(o.targetHouse)]?.synastryOverlay || ""
              }`
          )
          .join("\n\n"),
      });
    }
    if (syn.houseOverlaysBInA.length) {
      ovNotes.push({
        badge: `✦ Dónde impacta ${nameB} en el año de ${nameA}`,
        text: syn.houseOverlaysBInA
          .slice(0, 4)
          .map(
            (o) =>
              `• ${o.planetEs} Solar de ${nameB} en Casa ${ROMAN_HOUSES[o.targetHouse]} Solar de ${nameA} (${getHouseShort(o.targetHouse)}): ${
                RETRO_HOUSES_DATA.houseThemes?.[String(o.targetHouse)]?.synastryOverlay || ""
              }`
          )
          .join("\n\n"),
      });
    }
    natalBridgeCards.push({
      id: "comp_sr_house_overlays",
      iconKey: "jupiter",
      title: "Activación Mutua de Áreas del Año",
      subtitle: "Cruce de planetas solares sobre las casas anuales del otro",
      summary:
        "Muestra en qué sectores del año de cada uno influye con más fuerza la energía anual de su pareja:",
      extraNotes: ovNotes,
      keywords: ["Casas Solares", "Impacto mutuo"],
      light: [],
      shadow: [],
    });
  }

  return {
    targetYear,
    personAName: nameA,
    personBName: nameB,
    climateCards,
    aspectsCards,
    natalBridgeCards,
  };
}
