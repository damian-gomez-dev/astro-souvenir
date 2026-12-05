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
      movement: asp.movement,
      nature: asp.nature,
      timeSensitive: asp.timeSensitive,
      title: `${asp.point1Es} ${asp.aspectEs} ${asp.point2Es}`,
      coreSummary: entry.core || "",
      specificNatureLabel: specificLabel,
      specificNatureText: specificText,
      keywords: entry.keywords || [],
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
        rawChart.chartType === "solar_return" ? buildOfflineSolarReturnAnalysis(rawChart) : null,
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
    rawChart.chartType === "solar_return" ? buildOfflineSolarReturnAnalysis(rawChart) : null;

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

export function buildOfflineSolarReturnAnalysis(srChart: RawChartData): SolarReturnAnalysisData {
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

  const formatRuledListExplained = (houses: number[]): string => {
    if (!houses.length) return "";
    return houses
      .map((h) => `la Casa ${ROMAN_HOUSES[h]} (${getHouseShort(h)})`)
      .join(" y ");
  };

  const describeNatalRoot = (planetKey: string, srHouseNum: number | null): string | null => {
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
    const targetTxt = srHouseNum
      ? `Durante este año solar, traslada los asuntos vinculados a ${
          link.natalHouse ? getHouseShort(link.natalHouse) : "su naturaleza natal"
        } hacia el escenario de tu Casa ${ROMAN_HOUSES[srHouseNum]} Solar (${getHouseShort(srHouseNum)}), haciendo que ambos planos se influyan mutuamente.`
      : "Durante este año solar, reactiva esa base natal de forma directa.";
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
        const explained = meaning ? `\n  ${meaning}` : "";
        return `• ${c.srPointEs} ${c.aspectEs} ${c.natalPointEs} (${c.orb.toFixed(1)}°)${natArea}.${explained}`;
      })
      .join("\n\n");
  };

  // 1. ASCENDENTE SOLAR (Escenario Natal activado + Signo + Regente del Año + MC + Modalidad/Elemento)
  if (housesAvailable) {
    const ac = srChart.houses[0];
    const mc = srChart.houses[9];
    const ascSignInfo = ascSignsData.signs[ac.signKey];
    const ascNatInfo = ov?.ascInNatalHouse ? ascNatalData.ascInNatalHouse[String(ov.ascInNatalHouse)] : null;
    if (ascSignInfo) {
      const extraNotes: { badge: string; text: string }[] = [];
      if (ascNatInfo) {
        const matizNatal = ov?.natalAscSignEs
          ? `Este año tu Ascendente natal (${ov.natalAscSignEs}) se matiza con la energía de ${ac.signEs}, activando el escenario de tu Casa ${ov.ascInNatalHouse} natal.\n\n`
          : "";
        extraNotes.push({
          badge: `✦ Escenario natal activado · ${ascNatInfo.title}`,
          text: `${matizNatal}${ascNatInfo.summary}`,
        });
      }
      if (ov?.yearRulerEs && ov?.yearRulerSrHouse) {
        const natRootRuler = ov.yearRulerNatalHouse
          ? ` En tu Carta Natal ocupa la Casa ${ROMAN_HOUSES[ov.yearRulerNatalHouse]} (${getHouseShort(ov.yearRulerNatalHouse)})${
              ov.yearRulerNatalRuledHouses.length
                ? ` y rige ${formatRuledListExplained(ov.yearRulerNatalRuledHouses)}`
                : ""
            }, haciendo que esos temas natales cobren protagonismo directo a través de ${getHouseShort(ov.yearRulerSrHouse)}.`
          : "";
        extraNotes.push({
          badge: `✦ Regente del Año: ${ov.yearRulerEs}`,
          text: `${ov.yearRulerEs} actúa como director de orquesta de tu año desde ${ov.yearRulerSrSignEs} en la Casa ${ROMAN_HOUSES[ov.yearRulerSrHouse]} Solar (${getHouseShort(ov.yearRulerSrHouse)}).${natRootRuler}`,
        });
      }
      const ascNatalHits = describeDirectNatalActivations("ac");
      if (ascNatalHits) {
        extraNotes.push({
          badge: "✦ Planetas natales tocados por tu Ascendente Solar",
          text: `El Ascendente del año activa directamente posiciones clave de tu Carta Natal:\n${ascNatalHits}`,
        });
      }
      if (ov?.ascModality && ascSignsData.modalities[ov.ascModality]) {
        extraNotes.push({
          badge: "✦ Ritmo y modalidad anual",
          text: ascSignsData.modalities[ov.ascModality],
        });
      }
      if (ov?.ascElement && ascSignsData.elements[ov.ascElement]) {
        extraNotes.push({
          badge: "✦ Motivación elemental",
          text: ascSignsData.elements[ov.ascElement],
        });
      }
      if (ov?.ascModality && ov?.mcModality && ov.ascModality !== ov.mcModality) {
        const comboKey = `${ov.ascModality}_${ov.mcModality}`;
        if (ascNatalData.ascMcModalityCombos[comboKey]) {
          extraNotes.push({
            badge: "✦ Combinación Ascendente / Medio Cielo",
            text: ascNatalData.ascMcModalityCombos[comboKey],
          });
        }
      }
      if (ov?.mcInNatalHouse) {
        extraNotes.push({
          badge: `✦ Medio Cielo Solar en ${mc.signEs} (Casa ${ov.mcInNatalHouse} Natal)`,
          text: ascNatalData.mcInNatalHouseNote,
        });
      }

      overviewCards.push({
        id: "sr_asc",
        iconKey: ac.signKey,
        title: ascSignInfo.title,
        subtitle: `${ac.formatted}${ov?.ascInNatalHouse ? ` · Activa Casa ${ov.ascInNatalHouse} Natal` : ""} · Regente: ${ac.rulerEs}`,
        summary: `Estado de ánimo: ${ascSignInfo.mood}\n\nTemáticas del año: ${ascSignInfo.themes}\n\nHechos típicos: ${ascSignInfo.typicalEvents}`,
        extraNotes,
        keywords: ascSignInfo.keywords,
        light: [],
        shadow: [],
        growthAdvice: ascSignInfo.growthAdvice,
      });
    }
  }

  // 2. SOL EN LA REVOLUCIÓN SOLAR (con raíz natal)
  const srSun = srChart.planets.find((p) => p.key === "sun");
  if (srSun && housesAvailable && srSun.mathematicalHouse) {
    const sh = sunHousesData.houses[String(srSun.mathematicalHouse)];
    if (sh) {
      const extraNotes: { badge: string; text: string }[] = [];
      const sunNatalRoot = describeNatalRoot("sun", srSun.mathematicalHouse);
      if (sunNatalRoot) {
        extraNotes.push({ badge: "✦ Base natal que activa el Sol", text: sunNatalRoot });
      }
      extraNotes.push(
        { badge: "✦ Mochila del año anterior", text: sh.previousBackpack },
        { badge: "✦ Desafío hacia el año próximo", text: sh.nextChallenge }
      );
      if (ov?.leoCuspHouse) {
        extraNotes.push({
          badge: `✦ Cúspide de Casa ${ROMAN_HOUSES[ov.leoCuspHouse]} en Leo`,
          text: sunHousesData.leoCuspNote,
        });
      }
      overviewCards.push({
        id: "sr_sun",
        iconKey: "sun",
        title: sh.title,
        subtitle: `${srSun.formatted} · Foco vital del año`,
        summary: sh.summary,
        extraNotes,
        keywords: sh.keywords,
        light: [],
        shadow: [],
      });
    }
  }

  // 3. LUNA EN LA REVOLUCIÓN SOLAR (Signo + Casa + Fase Lunar + Cruce Natal)
  const srMoon = srChart.planets.find((p) => p.key === "moon");
  if (srMoon) {
    const mSign = moonData.signs[srMoon.signKey];
    const mHouseTxt = housesAvailable && srMoon.mathematicalHouse ? moonData.houses[String(srMoon.mathematicalHouse)] : null;
    const phaseInfo = ov ? moonData.phases[ov.lunarPhase] : null;
    if (mSign) {
      const extraNotes: { badge: string; text: string }[] = [];
      if (mHouseTxt && srMoon.mathematicalHouse) {
        extraNotes.push({
          badge: `✦ Luna Solar en Casa ${ROMAN_HOUSES[srMoon.mathematicalHouse]}`,
          text: mHouseTxt,
        });
      }
      const moonNatalRoot = describeNatalRoot("moon", srMoon.mathematicalHouse);
      if (moonNatalRoot) {
        extraNotes.push({ badge: "✦ Raíz natal de tu Luna", text: moonNatalRoot });
      }
      const moonHits = describeDirectNatalActivations("moon");
      if (moonHits) {
        extraNotes.push({ badge: "✦ Activaciones sobre tu Carta Natal", text: moonHits });
      }
      if (phaseInfo) {
        extraNotes.push({
          badge: `✦ ${phaseInfo.title}`,
          text: phaseInfo.summary,
        });
      }
      overviewCards.push({
        id: "sr_moon",
        iconKey: "moon",
        title: `${mSign.title}${srMoon.mathematicalHouse ? ` · Casa ${srMoon.mathematicalHouse}` : ""}`,
        subtitle: srMoon.formatted,
        summary: mSign.summary,
        extraNotes,
        keywords: mSign.keywords,
        light: [],
        shadow: [],
      });
    }
  }

  // 4. PLANETAS EN CASAS DE REVOLUCIÓN SOLAR (Mercurio a Plutón + Balance Real de Aspectos + Raíz Natal Explicada + Retrógrados)
  if (housesAvailable) {
    const srPlanetOrder = ["mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
    for (const pk of srPlanetOrder) {
      const p = srChart.planets.find((x) => x.key === pk);
      if (!p || !p.mathematicalHouse) continue;
      const entry = planetsHousesData.planets[pk]?.[String(p.mathematicalHouse)];
      if (!entry) continue;

      const pBalance = evaluatePlanetAspectBalance(pk, srChart);
      const { light, shadow } = selectPolaritiesByBalance(entry.light || [], entry.shadow || [], pBalance);

      // Componemos el resumen concreto según los aspectos REALES que recibe este planeta en la RS (y hacia la Natal)
      const summaryParts: string[] = [entry.summary];
      if ((pBalance.status === "harmonious" || pBalance.status === "mixed") && entry.harmoniousOutcome) {
        summaryParts.push(entry.harmoniousOutcome);
      }
      if ((pBalance.status === "tense" || pBalance.status === "mixed") && entry.tenseOutcome) {
        summaryParts.push(entry.tenseOutcome);
      }

      const extraNotes: { badge: string; text: string }[] = [];
      if (pBalance.summaryText) {
        extraNotes.push({
          badge:
            pBalance.status === "harmonious"
              ? "✦ Aspectos armónicos activos este año"
              : pBalance.status === "tense"
              ? "✦ Aspectos tensos activos este año"
              : pBalance.status === "mixed"
              ? "✦ Balance de aspectos este año"
              : "✦ Estado de aspectos este año",
          text: pBalance.summaryText,
        });
      }
      const natalRoot = describeNatalRoot(pk, p.mathematicalHouse);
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
          text: patternsData.mercuryRelationToSun[ov.mercurySunRelation],
        });
      }
      if (p.displayRetrograde) {
        const retroTxt =
          patternsData.retrogradePersonal[pk] || RETRO_HOUSES_DATA.natalRetrogrades?.[pk]?.summary || "";
        if (retroTxt) {
          extraNotes.push({
            badge: `✦ ${p.nameEs} retrógrado en el retorno`,
            text: retroTxt,
          });
        }
      }

      planetsCards.push({
        id: `sr_planet_${pk}`,
        iconKey: pk,
        title: `${p.nameEs}${p.displayRetrograde ? " Retrógrado" : ""} en Casa ${ROMAN_HOUSES[p.mathematicalHouse]} Solar`,
        subtitle: `${p.formatted} · ${p.signEs}`,
        summary: summaryParts.join("\n\n"),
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
        const explained = meaning ? `\n  ${meaning}` : "";
        return `• ${c.srPointEs} ${c.aspectEs} ${c.natalPointEs} (${c.orb.toFixed(1)}°)${natCtx}.${explained}`;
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
  const comp = syn.compositeChart;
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
  const aspData = synAspectsKb as {
    aspectNatures: Record<string, string>;
    pairDynamics: Record<
      string,
      { title: string; core: string; conjunction: string; harmonious: string; tense: string; keywords: string[] }
    >;
    bondThemes: Record<string, string>;
  };
  const coData = synCompositeOverlaysKb as {
    compositeIntro: string;
    compositeSunSigns: Record<string, { title: string; summary: string; keywords: string[] }>;
    compositeSunHouses: Record<string, string>;
    compositeMoonSigns: Record<string, { summary: string; keywords: string[] }>;
    compositeAscSigns: Record<string, string>;
    compositeVenusElements: Record<ElementKey, string>;
    compositeMarsElements: Record<ElementKey, string>;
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
  const nodesAndChironCards: SolarReturnCard[] = [];

  // =========================================================================
  // PESTAÑA 1: AFINIDAD (Síntesis Común, Carta Compuesta, Regla de Oro y Patrones Repetidos)
  // =========================================================================

  // 1A. LA ENTIDAD QUE NACE JUNTOS (Carta Compuesta — Sol Compuesto + Ascendente Compuesto)
  const compSun = comp.planets.find((p) => p.key === "sun");
  const compMoon = comp.planets.find((p) => p.key === "moon");
  const compVenus = comp.planets.find((p) => p.key === "venus");
  const compMars = comp.planets.find((p) => p.key === "mars");
  if (compSun) {
    const sunInfo = coData.compositeSunSigns?.[compSun.signKey];
    const sunHouseTxt = compSun.house ? coData.compositeSunHouses?.[String(compSun.house)] : null;
    const ascTxt = comp.ascendant ? coData.compositeAscSigns?.[comp.ascendant.signKey] : null;
    const compNotes: { badge: string; text: string }[] = [];
    if (sunHouseTxt && compSun.house) {
      compNotes.push({
        badge: `✦ Propósito del vínculo en Casa ${ROMAN_HOUSES[compSun.house]} Compuesta`,
        text: sunHouseTxt,
      });
    }
    if (comp.ascendant && ascTxt) {
      compNotes.push({
        badge: `✦ Ascendente Compuesto en ${comp.ascendant.signEs} (${comp.ascendant.formatted})`,
        text: ascTxt,
      });
    }
    if (comp.midheaven) {
      compNotes.push({
        badge: `✦ Medio Cielo Compuesto en ${comp.midheaven.signEs} (${comp.midheaven.formatted})`,
        text: `Marca la dirección pública, las metas compartidas y cómo el entorno percibe los logros de esta relación bajo el estilo de ${comp.midheaven.signEs}.`,
      });
    }
    affinityCards.push({
      id: "syn_comp_identity",
      iconKey: "sun",
      title: `Qué Entidad Nace Juntos: ${sunInfo?.title || `Sol Compuesto en ${compSun.signEs}`}`,
      subtitle: `Carta Compuesta (Puntos Medios) · Sol ${compSun.formatted}${
        compSun.house ? ` · Casa ${ROMAN_HOUSES[compSun.house]}` : ""
      }${comp.ascendant ? ` · AC ${comp.ascendant.signEs}` : ""}`,
      summary: `${coData.compositeIntro}\n\n${sunInfo?.summary || ""}`,
      extraNotes: compNotes.length ? compNotes : undefined,
      keywords: sunInfo?.keywords || ["Carta Compuesta", "Propósito común"],
      light: [],
      shadow: [],
    });
  }

  // 1B. CORAZÓN EMOCIONAL, AFECTO Y DINÁMICA INTERNA DE LA CARTA COMPUESTA
  if (compMoon && compVenus && compMars) {
    const moonInfo = coData.compositeMoonSigns?.[compMoon.signKey];
    const venusElTxt = coData.compositeVenusElements?.[compVenus.element] || "";
    const marsElTxt = coData.compositeMarsElements?.[compMars.element] || "";
    const compInnerNotes: { badge: string; text: string }[] = [
      {
        badge: `✦ Venus Compuesto en ${compVenus.signEs} (${elemNames[compVenus.element]})`,
        text: venusElTxt,
      },
      {
        badge: `✦ Marte Compuesto en ${compMars.signEs} (${elemNames[compMars.element]})`,
        text: marsElTxt,
      },
    ];
    // Aspectos internos clave de la Carta Compuesta explicados según su naturaleza real
    const keyCompAspects = comp.aspects
      .filter((a) => ["sun", "moon", "venus", "mars"].includes(a.point1Key) || ["sun", "moon", "venus", "mars"].includes(a.point2Key))
      .slice(0, 4);
    if (keyCompAspects.length) {
      const aspLines = keyCompAspects.map((a) => {
        const exp = explainConcreteAspect(
          a.point1Key,
          a.point2Key,
          a.nature === "minor" ? "tense" : a.nature
        );
        return `• ${a.point1Es} ${a.aspectEs} ${a.point2Es} Compuesto (${a.orb.toFixed(1)}°)${exp ? `\n  ${exp}` : ""}`;
      });
      compInnerNotes.push({
        badge: "✦ Dinámicas internas de la Carta Compuesta",
        text: aspLines.join("\n\n"),
      });
    }
    affinityCards.push({
      id: "syn_comp_heart",
      iconKey: "moon",
      title: `Clima Emocional y Afectivo del Vínculo (Luna Compuesta en ${compMoon.signEs})`,
      subtitle: `Luna ${compMoon.formatted} · Venus ${compVenus.signEs} · Marte ${compMars.signEs}`,
      summary: moonInfo?.summary || "",
      extraNotes: compInnerNotes,
      keywords: moonInfo?.keywords || ["Emoción compartida", "Afecto", "Acción conjunta"],
      light: [],
      shadow: [],
    });
  }

  // 1C. REGLA DE ORO: EQUILIBRIO CHISPA VS. FLUIDEZ + SATURNO + CLIMA ELEMENTAL
  const domPair = elemData.pairs[elementPairKey(syn.dominantElementA, syn.dominantElementB)];
  const domPol = filterPairPolarities(domPair);
  const sparkCount = syn.harmonyCounts.conjunction + syn.harmonyCounts.tense;
  const cushionAspects = syn.interAspects.filter(
    (a) =>
      a.nature === "harmonious" &&
      (["moon", "venus", "jupiter"].includes(a.person1PointKey) ||
        ["moon", "venus", "jupiter"].includes(a.person2PointKey))
  );
  let sparkVerdict = coData.goldenRule.sparkBalanced;
  let sparkBadge = "✦ Equilibrio Chispa y Fluidez (Dinámica viva y sostenible)";
  if (sparkCount <= 1 && syn.harmonyCounts.harmonious >= 3) {
    sparkVerdict = coData.goldenRule.sparkOnlySoft;
    sparkBadge = "✦ Predominio de aspectos blandos (Comodidad que pide chispa consciente)";
  } else if (sparkCount >= 4 && cushionAspects.length === 0) {
    sparkVerdict = coData.goldenRule.sparkHighTension;
    sparkBadge = "✦ Alta chispa y fricción activa (Motor intenso que pide diálogo)";
  }

  const saturnPersonalHits = syn.interAspects.filter(
    (a) =>
      (a.person1PointKey === "saturn" || a.person2PointKey === "saturn") &&
      (["sun", "moon", "venus", "mars", "mercury", "ac", "mc"].includes(a.person1PointKey) ||
        ["sun", "moon", "venus", "mars", "mercury", "ac", "mc"].includes(a.person2PointKey))
  );
  const satTenseCount = saturnPersonalHits.filter((a) => a.nature === "tense").length;
  let satVerdict = coData.goldenRule.saturnAbsent;
  let satBadge = "✦ Saturno y Compromiso (Sin contactos estrechos)";
  if (saturnPersonalHits.length > 0 && satTenseCount >= 2 && satTenseCount > saturnPersonalHits.length - satTenseCount) {
    satVerdict = coData.goldenRule.saturnHeavyTense;
    satBadge = `✦ Saturno y Estructura (${saturnPersonalHits.length} contactos · predominio tenso)`;
  } else if (saturnPersonalHits.length > 0) {
    satVerdict = coData.goldenRule.saturnBalanced;
    satBadge = `✦ Saturno como Pegamento del Vínculo (${saturnPersonalHits.length} contacto${saturnPersonalHits.length > 1 ? "s" : ""})`;
  }

  const synthesisNotes: { badge: string; text: string }[] = [
    {
      badge: sparkBadge,
      text: `${sparkVerdict}\n\nRegistro real: ${syn.harmonyCounts.conjunction} conjunciones y ${syn.harmonyCounts.tense} aspectos tensos (chispa y movimiento) frente a ${syn.harmonyCounts.harmonious} aspectos armónicos (${cushionAspects.length} con Luna, Venus o Júpiter como amortiguador).`,
    },
    {
      badge: satBadge,
      text: satVerdict,
    },
  ];
  if (syn.complementaryElements.length) {
    synthesisNotes.push({
      badge: "✦ Elementos complementarios entre ambos",
      text: `${syn.complementaryElements
        .map(
          (c) =>
            `• ${c.providesPersonName} aporta abundante ${elemNames[c.element]} frente a la baja presencia de ese elemento en ${c.lacksPersonName}.`
        )
        .join("\n")}\n\n${elemData.missingElementNote}`,
    });
  }

  affinityCards.push({
    id: "syn_golden_synthesis",
    iconKey: "jupiter",
    title: `Síntesis y Clima Elemental: ${elemNames[syn.dominantElementA]} y ${elemNames[syn.dominantElementB]}`,
    subtitle: `${harmonyLabels[domPair.harmony] || ""} · Elemento Compuesto: ${elemNames[comp.dominantElement]}`,
    summary: domPair.summary,
    extraNotes: synthesisNotes,
    keywords: [elemNames[syn.dominantElementA], elemNames[syn.dominantElementB], `Compuesta ${elemNames[comp.dominantElement]}`],
    light: domPol.light,
    shadow: domPol.shadow,
  });

  // 1D. DETECCIÓN DE PATRONES REPETIDOS (Ejes centrales que aparecen por múltiples vías)
  const allOverlays = [...syn.houseOverlaysAInB, ...syn.houseOverlaysBInA];
  const repeatedAxes: { key: string; signals: string[] }[] = [];

  const checkAxis = (key: string, signals: string[]) => {
    if (signals.length >= 2) repeatedAxes.push({ key, signals });
  };

  // Eje Libertad / Urano
  const uraSignals: string[] = [];
  const uraInter = syn.interAspects.filter((a) => a.person1PointKey === "uranus" || a.person2PointKey === "uranus");
  if (uraInter.length) uraSignals.push(`${uraInter.length} aspecto${uraInter.length > 1 ? "s" : ""} exacto${uraInter.length > 1 ? "s" : ""} de Urano entre ambos`);
  if (allOverlays.filter((o) => o.targetHouse === 11 && ["sun", "moon", "venus", "mars"].includes(o.planetKey)).length) {
    uraSignals.push("planetas personales activando la Casa XI (amistad, futuro y espacio libre)");
  }
  if ((syn.dominantElementA === "air" && syn.dominantElementB === "air") || comp.dominantElement === "air") {
    uraSignals.push("predominio de Aire (necesidad de diálogo, mente abierta e independencia)");
  }
  if (comp.aspects.some((a) => (a.point1Key === "uranus" || a.point2Key === "uranus") && ["sun", "moon", "venus", "mars"].includes(a.point1Key === "uranus" ? a.point2Key : a.point1Key))) {
    uraSignals.push("Urano aspectando planetas personales en la Carta Compuesta");
  }
  checkAxis("freedom_uranus", uraSignals);

  // Eje Compromiso / Saturno
  const satSignals: string[] = [];
  if (saturnPersonalHits.length) satSignals.push(`${saturnPersonalHits.length} contacto${saturnPersonalHits.length > 1 ? "s" : ""} de Saturno a planetas personales/ángulos`);
  if (allOverlays.filter((o) => (o.targetHouse === 10 || o.targetHouse === 4) && ["sun", "moon", "saturn", "venus"].includes(o.planetKey)).length) {
    satSignals.push("planetas clave activando Casas IV o X (hogar, estructura y proyecto compartido)");
  }
  if ((syn.dominantElementA === "earth" && syn.dominantElementB === "earth") || comp.dominantElement === "earth") {
    satSignals.push("predominio de Tierra (vocación de estabilidad y concreción)");
  }
  if (comp.aspects.some((a) => (a.point1Key === "saturn" || a.point2Key === "saturn") && ["sun", "moon", "venus"].includes(a.point1Key === "saturn" ? a.point2Key : a.point1Key))) {
    satSignals.push("Saturno estructurando luminarias o Venus en la Carta Compuesta");
  }
  checkAxis("commitment_saturn", satSignals);

  // Eje Intensidad / Plutón
  const pluSignals: string[] = [];
  const pluInter = syn.interAspects.filter((a) => a.person1PointKey === "pluto" || a.person2PointKey === "pluto");
  if (pluInter.length) pluSignals.push(`${pluInter.length} aspecto${pluInter.length > 1 ? "s" : ""} exacto${pluInter.length > 1 ? "s" : ""} de Plutón entre ambos`);
  if (allOverlays.filter((o) => o.targetHouse === 8 && ["sun", "moon", "venus", "mars", "pluto"].includes(o.planetKey)).length) {
    pluSignals.push("planetas clave activando la Casa VIII (intimidad profunda y transformación)");
  }
  if (comp.aspects.some((a) => (a.point1Key === "pluto" || a.point2Key === "pluto") && ["sun", "moon", "venus", "mars"].includes(a.point1Key === "pluto" ? a.point2Key : a.point1Key))) {
    pluSignals.push("Plutón vinculado a planetas personales en la Carta Compuesta");
  }
  checkAxis("intensity_pluto", pluSignals);

  // Eje Romanticismo e Idealización / Neptuno
  const nepSignals: string[] = [];
  const nepInter = syn.interAspects.filter((a) => a.person1PointKey === "neptune" || a.person2PointKey === "neptune");
  if (nepInter.length) nepSignals.push(`${nepInter.length} contacto${nepInter.length > 1 ? "s" : ""} exacto${nepInter.length > 1 ? "s" : ""} de Neptuno`);
  if (allOverlays.filter((o) => o.targetHouse === 12 && ["sun", "moon", "venus", "mars", "neptune"].includes(o.planetKey)).length) {
    nepSignals.push("planetas clave activando la Casa XII (empatía sutil y dinámicas inconscientes)");
  }
  if (comp.aspects.some((a) => (a.point1Key === "neptune" || a.point2Key === "neptune") && ["sun", "moon", "venus"].includes(a.point1Key === "neptune" ? a.point2Key : a.point1Key))) {
    nepSignals.push("Neptuno aspectando Sol, Luna o Venus en la Carta Compuesta");
  }
  checkAxis("idealism_neptune", nepSignals);

  // Eje Magnetismo y Pasión / Venus-Marte
  const vmSignals: string[] = [];
  const vmInter = syn.interAspects.filter((a) => a.tier === "venus_mars");
  if (vmInter.length >= 2) vmSignals.push(`${vmInter.length} aspectos cruzados activos de Venus y Marte`);
  if (allOverlays.filter((o) => (o.targetHouse === 5 || o.targetHouse === 1 || o.targetHouse === 7) && ["venus", "mars", "sun"].includes(o.planetKey)).length) {
    vmSignals.push("Venus, Marte o Sol activando Casas I, V o VII (atracción directa y romance)");
  }
  if ((syn.dominantElementA === "fire" && syn.dominantElementB === "fire") || comp.dominantElement === "fire") {
    vmSignals.push("predominio de Fuego (vitalidad, entusiasmo y chispa)");
  }
  checkAxis("passion_venus_mars", vmSignals);

  // Eje Hogar y Convivencia / Luna
  const moonSignals: string[] = [];
  const lumInter = syn.interAspects.filter((a) => a.tier === "luminaries_angles");
  if (lumInter.length >= 2) moonSignals.push(`${lumInter.length} contactos entre Luminarias y Ángulos`);
  if (allOverlays.filter((o) => (o.targetHouse === 4 || o.targetHouse === 6) && ["sun", "moon", "venus"].includes(o.planetKey)).length) {
    moonSignals.push("planetas personales activando Casas IV o VI (hogar, cuidado y rutina cotidiana)");
  }
  if (comp.dominantElement === "water" || (syn.dominantElementA === "water" && syn.dominantElementB === "water")) {
    moonSignals.push("predominio de Agua (sensibilidad emocional y apego profundo)");
  }
  checkAxis("home_moon", moonSignals);

  if (repeatedAxes.length) {
    affinityCards.push({
      id: "syn_repeated_patterns",
      iconKey: "pluto",
      title: "Ejes Centrales Repetidos de la Relación",
      subtitle: `${repeatedAxes.length} patrón${repeatedAxes.length > 1 ? "es" : ""} confirmado${repeatedAxes.length > 1 ? "s" : ""} por múltiples vías`,
      summary:
        "Un aspecto aislado nunca define un vínculo; cuando un mismo tema se repite en los interaspectos, las casas superpuestas y la Carta Compuesta, se convierte en un eje vertebral de la pareja:",
      extraNotes: repeatedAxes.map(({ key, signals }) => {
        const info = coData.repeatedPatternThemes?.[key];
        return {
          badge: `✦ ${info?.title || key} (${signals.length} señales convergentes)`,
          text: `${info?.summary || ""}\n\nSeñales detectadas: ${signals.join(" · ")}.`,
        };
      }),
      keywords: ["Patrones repetidos", "Eje central", "Síntesis"],
      light: [],
      shadow: [],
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

    aspectCards.push({
      id: `syn_asp_${asp.id}`,
      iconKey: asp.person1PointKey === "ac" || asp.person1PointKey === "mc" ? pA.houses[0]?.signKey || "aries" : asp.person1PointKey,
      title: `${asp.person1PointEs} de ${nameA} ${asp.aspectEs} ${asp.person2PointEs} de ${nameB}`,
      subtitle: `${tierLabels[asp.tier] || dyn.title} · Orbe ${asp.orb.toFixed(1)}°`,
      summary: `${dyn.core}\n\n${specificText}`,
      extraNotes: aspectNatureNote
        ? [{ badge: `✦ Qué aporta esta ${asp.aspectEs} al vínculo`, text: aspectNatureNote }]
        : undefined,
      keywords: [tierLabels[asp.tier]?.split(" · ")[1] || dyn.title, ...dyn.keywords.slice(0, 2)],
      light: [],
      shadow: [],
    });
  }

  // =========================================================================
  // PESTAÑA 3: SUPERPOSICIÓN DE CASAS (BASE BIDIRECCIONAL A→B Y B→A)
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

      const notes: { badge: string; text: string }[] = [];
      const txtAB = formatDirection(aInB, nameA, nameB);
      if (txtAB) {
        notes.push({
          badge: `✦ Planetas de ${nameA} en las casas de ${nameB}`,
          text: txtAB,
        });
      }
      const txtBA = formatDirection(bInA, nameB, nameA);
      if (txtBA) {
        notes.push({
          badge: `✦ Planetas de ${nameB} en las casas de ${nameA}`,
          text: txtBA,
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
  // PESTAÑA 4: NODOS LUNARES Y QUIRÓN (DIRECCIÓN EVOLUTIVA Y VULNERABILIDAD)
  // =========================================================================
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

  // 4A. Nodos Lunares (Aspectos + Casas superpuestas de los Nodos)
  const nodeNotes: { badge: string; text: string }[] = [];
  for (const asp of nodeAspects.slice(0, 8)) {
    const isNorth = asp.person1PointKey === "north_node" || asp.person2PointKey === "north_node";
    const block = isNorth ? coData.nodesAndChiron.northNode : coData.nodesAndChiron.southNode;
    const text =
      asp.nature === "conjunction"
        ? block.conjunction
        : asp.nature === "harmonious"
        ? block.harmonious
        : block.tense;
    nodeNotes.push({
      badge: `✦ ${asp.person1PointEs} (${nameA}) ${asp.aspectEs} ${asp.person2PointEs} (${nameB}) · Orbe ${asp.orb.toFixed(1)}°`,
      text,
    });
  }
  const nnAInB = syn.houseOverlaysAInB.find((o) => o.planetKey === "true_node");
  const nnBInA = syn.houseOverlaysBInA.find((o) => o.planetKey === "true_node");
  if (nnAInB || nnBInA) {
    const hLines: string[] = [];
    if (nnAInB) {
      hLines.push(
        `• Nodo Norte de ${nameA} en Casa ${ROMAN_HOUSES[nnAInB.targetHouse]} de ${nameB} (${getHouseShort(nnAInB.targetHouse)}): ${nameA} estimula el crecimiento futuro de ${nameB} en ${getHouseAreaDesc(nnAInB.targetHouse)}.`
      );
    }
    if (nnBInA) {
      hLines.push(
        `• Nodo Norte de ${nameB} en Casa ${ROMAN_HOUSES[nnBInA.targetHouse]} de ${nameA} (${getHouseShort(nnBInA.targetHouse)}): ${nameB} impulsa la evolución de ${nameA} en ${getHouseAreaDesc(nnBInA.targetHouse)}.`
      );
    }
    nodeNotes.push({
      badge: "✦ Dirección evolutiva por Casas Natales",
      text: hLines.join("\n\n"),
    });
  }
  nodesAndChironCards.push({
    id: "syn_lunar_nodes",
    iconKey: "true_node",
    title: "Nodos Lunares · Familiaridad y Dirección Evolutiva",
    subtitle: nodeAspects.length
      ? `${nodeAspects.length} contacto${nodeAspects.length > 1 ? "s" : ""} nodal${nodeAspects.length > 1 ? "es" : ""} directo${nodeAspects.length > 1 ? "s" : ""} (≤ 3.5°)`
      : "Sin aspectos nodales estrechos · Lectura por casas",
    summary: `${coData.nodesAndChiron.northNode.overview}\n\n${coData.nodesAndChiron.southNode.overview}`,
    extraNotes: nodeNotes.length
      ? nodeNotes
      : [
          {
            badge: "✦ Sin activación nodal directa",
            text: "No se registran aspectos mayores dentro de 3.5° entre los planetas personales y los Nodos Lunares de ambos; el propósito compartido se expresa principalmente a través de la Carta Compuesta y las casas angulares.",
          },
        ],
    keywords: ["Nodo Norte · Futuro", "Nodo Sur · Familiaridad", "Evolución"],
    light: [],
    shadow: [],
  });

  // 4B. Quirón (Aspectos + Casas superpuestas de Quirón)
  const chironNotes: { badge: string; text: string }[] = [];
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
    chironNotes.push({
      badge: `✦ ${asp.person1PointEs} (${nameA}) ${asp.aspectEs} ${asp.person2PointEs} (${nameB}) · Orbe ${asp.orb.toFixed(1)}°`,
      text: `${baseTxt}${nuance ? ` ${nuance}` : ""}`,
    });
  }
  const chAInB = syn.houseOverlaysAInB.find((o) => o.planetKey === "chiron");
  const chBInA = syn.houseOverlaysBInA.find((o) => o.planetKey === "chiron");
  if (chAInB || chBInA) {
    const cLines: string[] = [];
    if (chAInB) {
      cLines.push(
        `• Quirón de ${nameA} en Casa ${ROMAN_HOUSES[chAInB.targetHouse]} de ${nameB} (${getHouseShort(chAInB.targetHouse)}): ${nameA} toca una fibra sensible en ${getHouseAreaDesc(chAInB.targetHouse)} de ${nameB}, abriendo la posibilidad de acompañamiento y sanación mutua.`
      );
    }
    if (chBInA) {
      cLines.push(
        `• Quirón de ${nameB} en Casa ${ROMAN_HOUSES[chBInA.targetHouse]} de ${nameA} (${getHouseShort(chBInA.targetHouse)}): ${nameB} activa una zona vulnerable y sanadora en ${getHouseAreaDesc(chBInA.targetHouse)} de ${nameA}.`
      );
    }
    chironNotes.push({
      badge: "✦ Áreas sensibles activadas por Quirón en Casas",
      text: cLines.join("\n\n"),
    });
  }
  nodesAndChironCards.push({
    id: "syn_chiron_healing",
    iconKey: "chiron",
    title: "Quirón · Vulnerabilidad, Confianza y Sanación",
    subtitle: chironAspects.length
      ? `${chironAspects.length} contacto${chironAspects.length > 1 ? "s" : ""} de Quirón activo${chironAspects.length > 1 ? "s" : ""} (≤ 3.5°)`
      : "Sin aspectos directos de Quirón · Lectura por casas",
    summary: coData.nodesAndChiron.chiron.overview,
    extraNotes: chironNotes.length
      ? chironNotes
      : [
          {
            badge: "✦ Sin activación directa de Quirón",
            text: "No se registran aspectos estrechos (≤ 3.5°) entre planetas personales y Quirón del otro; las zonas de vulnerabilidad se trabajan con menor fricción directa.",
          },
        ],
    keywords: ["Sensibilidad", "Confianza", "Sanación en pareja"],
    light: [],
    shadow: [],
  });

  return {
    personAName: nameA,
    personBName: nameB,
    affinityCards,
    aspectCards,
    housesCards,
    nodesAndChironCards,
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
  const targetDateLabel = fmtSlashDateSimple(tr.targetDate);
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

    const extraNotes: { badge: string; text: string }[] = [];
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
      subtitle: `${asp.transitSignEs} · Orbe ${asp.orb.toFixed(1)}° · ${
        asp.movement === "A" ? "Aplicativo" : "Separativo"
      }`,
      summary: `${trEntry.core}\n\n${specificText}`,
      extraNotes: extraNotes.length ? extraNotes : undefined,
      keywords: trEntry.keywords || [],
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
            .map((a) => `• ${a.aspectEs} ${a.natalPointEs} natal (${a.orb.toFixed(1)}°)`)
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
      subtitle: `Orbe ${asp.orb.toFixed(1)}° · Vínculo del ciclo ${targetYear}`,
      summary: `${dyn.core}\n\n${specificText}`,
      keywords: dyn.keywords,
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
        return `• ${c.srPointEs} ${c.aspectEs} ${c.natalPointEs} (${c.orb.toFixed(1)}°)${exp ? `\n  ${exp}` : ""}`;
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
