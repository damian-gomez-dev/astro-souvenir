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

import {
  BibliographicBlock,
  ChartAnalysisData,
  ConditionalNote,
  CuratedAscendantCard,
  CuratedAspectCard,
  CuratedHouseCuspCard,
  CuratedInterceptedCard,
  CuratedPlacementCard,
  CuratedSignCard,
  CuspRuleMode,
  ElementKey,
  RawChartData,
  SolarReturnAnalysisData,
  SolarReturnCard,
  SynastryAnalysisData,
} from "../types/astrology";
import { filterConditionalNotes } from "./relevance";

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

function lookupTompkinsPair(
  k1: string,
  k2: string
): { entry: RawAspectPairEntry; source: RawAspectChapterKb["source"] } | null {
  return ASPECT_PAIR_INDEX[`${k1}_${k2}`] || ASPECT_PAIR_INDEX[`${k2}_${k1}`] || null;
}

function extractFilteredHouseBlock(
  kbKey: string,
  houseNum: number,
  rawChart: RawChartData
): BibliographicBlock {
  const kb = HOUSE_KB[kbKey];
  const entry = kb?.houses?.[String(houseNum)] || {};
  const { matched, filteredOutCount } = filterConditionalNotes(entry.conditional_notes, rawChart);

  return {
    house: houseNum,
    houseRoman: ROMAN_HOUSES[houseNum] || String(houseNum),
    title: entry.title || `Casa ${ROMAN_HOUSES[houseNum]}`,
    summary: entry.summary || "En espera de bibliografía.",
    keywords: entry.keywords || [],
    light: entry.light || [],
    shadow: entry.shadow || [],
    growthAdvice: entry.growth_advice || "",
    aspectNotes: entry.aspect_notes ?? null,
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

    if (SIGN_KB[p.key]) {
      const kb = SIGN_KB[p.key];
      const sEntry = kb.signs?.[p.signKey];
      if (!sEntry) continue;
      cards.push({
        planetKey: p.key,
        planetEs: p.nameEs,
        planetGlyph: p.glyph,
        signKey: p.signKey,
        signEs: p.signEs,
        signGlyph: p.signGlyph,
        formattedPosition: p.formatted,
        title: sEntry.title || `${p.nameEs} en ${p.signEs}`,
        summary: sEntry.summary || "",
        keywords: sEntry.keywords || [],
        light: sEntry.light || [],
        shadow: sEntry.shadow || [],
        isGenerationalNote: false,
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
        title: `${p.nameEs} en ${p.signEs}`,
        summary: `${oInfo.summary}\n\n${outerData.general_note}`,
        keywords: oInfo.keywords || [],
        light: [],
        shadow: [],
        isGenerationalNote: true,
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
      light: entry.light || [],
      shadow: entry.shadow || [],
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

    let effectiveHouse = mathHouse;
    let primaryBlock = extractFilteredHouseBlock(p.key, mathHouse, rawChart);
    let bridgeBlock: BibliographicBlock | null = null;
    let cuspBanner: string | null = null;

    if (withinOrb) {
      if (cuspRuleMode === "bridge_3") {
        effectiveHouse = mathHouse;
        primaryBlock = extractFilteredHouseBlock(p.key, mathHouse, rawChart);
        bridgeBlock = extractFilteredHouseBlock(p.key, nextHouse, rawChart);
        cuspBanner =
          `${p.nameEs} está a solo ${dist.toFixed(1)}° de la cúspide de Casa ${ROMAN_HOUSES[nextHouse]} (regla ≤ ${cuspOrbDeg}°). ` +
          `Modo Dual/Puente activo: revisa tanto su base en Casa ${ROMAN_HOUSES[mathHouse]} como su proyección hacia Casa ${ROMAN_HOUSES[nextHouse]}.`;
      } else if (cuspRuleMode === "shift_3") {
        effectiveHouse = nextHouse;
        primaryBlock = extractFilteredHouseBlock(p.key, nextHouse, rawChart);
        bridgeBlock = extractFilteredHouseBlock(p.key, mathHouse, rawChart);
        cuspBanner =
          `Regla de ${cuspOrbDeg}° aplicada: al ubicarse a ${dist.toFixed(1)}° de la cúspide, ${p.nameEs} se interpreta en Casa ${ROMAN_HOUSES[nextHouse]} ` +
          `(posición matemática: fin de Casa ${ROMAN_HOUSES[mathHouse]}).`;
      } else {
        effectiveHouse = mathHouse;
        primaryBlock = extractFilteredHouseBlock(p.key, mathHouse, rawChart);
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
    const block = extractFilteredHouseBlock(h.rulerKey, h.house, rawChart);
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
      Record<string, { summary: string; keywords: string[]; light: string[]; shadow: string[] }>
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

  const formatRuledList = (houses: number[]): string => {
    if (!houses.length) return "";
    if (houses.length === 1) return `la Casa ${houses[0]}`;
    return `las Casas ${houses.join(" y ")}`;
  };

  const describeNatalRoot = (planetKey: string, srHouseNum: number | null): string | null => {
    const link = ov?.planetNatalLinks?.find((l) => l.planetKey === planetKey);
    if (!link) return null;
    const parts: string[] = [];
    if (link.natalHouse) {
      parts.push(`ocupa tu Casa ${link.natalHouse} natal (${link.natalSignEs})`);
    } else {
      parts.push(`nace en ${link.natalSignEs}`);
    }
    if (link.natalRuledHouses.length) {
      parts.push(`rige ${formatRuledList(link.natalRuledHouses)} natal${link.natalRuledHouses.length > 1 ? "es" : ""}`);
    }
    const targetTxt = srHouseNum
      ? `Durante este año solar, arrastra esas temáticas natales hacia el escenario de tu Casa ${ROMAN_HOUSES[srHouseNum]} Solar.`
      : "Durante este año solar, reactiva esa base natal.";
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
        const natCtx = natLink?.natalHouse
          ? ` (Casa ${natLink.natalHouse} natal${
              natLink.natalRuledHouses.length ? `, rige ${formatRuledList(natLink.natalRuledHouses)}` : ""
            })`
          : "";
        return `• ${c.srPointEs} ${c.aspectEs} ${c.natalPointEs}${natCtx} — orbe ${c.orb.toFixed(1)}°`;
      })
      .join("\n");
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
          ? ` En tu Carta Natal ocupa la Casa ${ov.yearRulerNatalHouse}${
              ov.yearRulerNatalRuledHouses.length
                ? ` y rige ${formatRuledList(ov.yearRulerNatalRuledHouses)}`
                : ""
            }, enlazando esos temas natales con el protagonismo del año.`
          : "";
        extraNotes.push({
          badge: `✦ Regente del Año: ${ov.yearRulerEs}`,
          text: `${ov.yearRulerEs} actúa como director de orquesta de tu año desde ${ov.yearRulerSrSignEs} en la Casa ${ROMAN_HOUSES[ov.yearRulerSrHouse]} Solar.${natRootRuler}`,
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

  // 4. PLANETAS EN CASAS DE REVOLUCIÓN SOLAR (Mercurio a Plutón + Raíz Natal + Activaciones Natales)
  if (housesAvailable) {
    const srPlanetOrder = ["mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
    for (const pk of srPlanetOrder) {
      const p = srChart.planets.find((x) => x.key === pk);
      if (!p || !p.mathematicalHouse) continue;
      const entry = planetsHousesData.planets[pk]?.[String(p.mathematicalHouse)];
      if (!entry) continue;

      const extraNotes: { badge: string; text: string }[] = [];
      const natalRoot = describeNatalRoot(pk, p.mathematicalHouse);
      if (natalRoot) {
        extraNotes.push({ badge: "✦ Raíz natal que arrastra este año", text: natalRoot });
      }
      const natalHits = describeDirectNatalActivations(pk);
      if (natalHits) {
        extraNotes.push({
          badge: "✦ Toca posiciones de tu Carta Natal",
          text: natalHits,
        });
      }
      if (pk === "mercury" && ov?.mercurySunRelation && patternsData.mercuryRelationToSun[ov.mercurySunRelation]) {
        extraNotes.push({
          badge: "✦ Relación Mercurio–Sol anual",
          text: patternsData.mercuryRelationToSun[ov.mercurySunRelation],
        });
      }
      if (p.retrograde && patternsData.retrogradePersonal[pk]) {
        extraNotes.push({
          badge: `✦ ${p.nameEs} retrógrado en el retorno`,
          text: patternsData.retrogradePersonal[pk],
        });
      }

      planetsCards.push({
        id: `sr_planet_${pk}`,
        iconKey: pk,
        title: `${p.nameEs} en Casa ${ROMAN_HOUSES[p.mathematicalHouse]} Solar`,
        subtitle: `${p.formatted} · ${p.signEs}${p.displayRetrograde ? " (Retrógrado)" : ""}`,
        summary: entry.summary,
        extraNotes: extraNotes.length ? extraNotes : undefined,
        keywords: entry.keywords || [],
        light: entry.light || [],
        shadow: entry.shadow || [],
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

    // 5d. Contactos Estrechos RS -> Carta Natal (con casas natales ocupadas y regidas)
    if (ov.crossAspects.length) {
      const formatContactLine = (c: (typeof ov.crossAspects)[number]) => {
        const natLink = ov.planetNatalLinks?.find((l) => l.planetKey === c.natalPointKey);
        const natCtx = natLink?.natalHouse
          ? ` — Casa ${natLink.natalHouse} natal${
              natLink.natalRuledHouses.length ? `, rige ${formatRuledList(natLink.natalRuledHouses)}` : ""
            }`
          : "";
        return `• ${c.srPointEs} ${c.aspectEs} ${c.natalPointEs}${natCtx} (${c.orb.toFixed(1)}°)`;
      };
      const cuspContacts = ov.crossAspects.filter((c) => c.isCuspContact);
      const planetContacts = ov.crossAspects.filter((c) => !c.isCuspContact);
      const notes: { badge: string; text: string }[] = [];
      if (cuspContacts.length) {
        notes.push({
          badge: "✦ Ángulos y Puntos Clave entre ambas Cartas",
          text: `${patternsData.superpositionRules.cuspToNatalPlanet}\n${cuspContacts
            .map(formatContactLine)
            .join("\n")}`,
        });
      }
      if (planetContacts.length) {
        notes.push({
          badge: "✦ Planetas Solares activando Planetas Natales (orbe ≤ 4°)",
          text: `${patternsData.superpositionRules.planetToNatalPlanet}\n${planetContacts
            .slice(0, 12)
            .map(formatContactLine)
            .join("\n")}`,
        });
      }
      comparisonCards.push({
        id: "sr_cross_aspects",
        iconKey: "jupiter",
        title: "Cruce con tu Carta Natal (Contactos Clave)",
        subtitle: `${ov.crossAspects.length} contacto${ov.crossAspects.length > 1 ? "s" : ""} dentro de orbe`,
        summary:
          "Los planetas y ángulos de la Revolución Solar que tocan posiciones de tu Carta Natal señalan exactamente qué potenciales natales se despiertan desde este cumpleaños hasta el siguiente.",
        extraNotes: notes,
        keywords: ["Cruce Natal–RS", "Activación anual"],
        light: [],
        shadow: [],
      });
    }

    // 5e. Superposición de Casas Solares sobre Casas Natales
    if (housesAvailable && ov.houseOverlays.length === 12) {
      comparisonCards.push({
        id: "sr_house_overlays",
        iconKey: srChart.houses[0].signKey,
        title: "Superposición de Casas Solares sobre Natales",
        subtitle: `Ascendente Solar en Casa ${ov.ascInNatalHouse} Natal · MC en Casa ${ov.mcInNatalHouse} Natal`,
        summary: `${patternsData.superpositionRules.houseOverlay}\n\n${ov.houseOverlays
          .map((ho) => `• Casa ${ROMAN_HOUSES[ho.srHouse]} Solar (${ho.srSignEs}) → sobre Casa ${ho.natalHouse} Natal`)
          .join("\n")}`,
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
  if (k1 === "ac" || k2 === "ac") return "ascendant_any";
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

  const affinityCards: SolarReturnCard[] = [];
  const aspectCards: SolarReturnCard[] = [];
  const stylesAndDynamicsCards: SolarReturnCard[] = [];

  // 1. AFINIDAD ELEMENTAL GENERAL Y COMPLEMENTARIEDAD
  const domPair = elemData.pairs[elementPairKey(syn.dominantElementA, syn.dominantElementB)];
  const domNotes: { badge: string; text: string }[] = [];
  if (syn.complementaryElements.length) {
    domNotes.push({
      badge: "✦ Elementos complementarios entre ambos",
      text: `${syn.complementaryElements
        .map(
          (c) =>
            `• ${c.providesPersonName} aporta abundante ${elemNames[c.element]} frente a la baja presencia de ese elemento en ${c.lacksPersonName}.`
        )
        .join("\n")}\n\n${elemData.missingElementNote}`,
    });
  }
  if (pA.houses.length === 12 && pB.houses.length === 12) {
    domNotes.push({
      badge: `✦ Ascendentes: ${pA.houses[0].signEs} (${nameA}) y ${pB.houses[0].signEs} (${nameB})`,
      text: elemData.ascendantSynastryNote,
    });
  }
  affinityCards.push({
    id: "syn_elements_overview",
    iconKey: "sun",
    title: `Balance Elemental: ${elemNames[syn.dominantElementA]} y ${elemNames[syn.dominantElementB]}`,
    subtitle: `${nameA} (${elemNames[syn.dominantElementA]}) · ${nameB} (${elemNames[syn.dominantElementB]}) · ${
      harmonyLabels[domPair.harmony] || ""
    }`,
    summary: domPair.summary,
    extraNotes: domNotes.length ? domNotes : undefined,
    keywords: [elemNames[syn.dominantElementA], elemNames[syn.dominantElementB], harmonyLabels[domPair.harmony] || "Sinastría"],
    light: domPair.light,
    shadow: domPair.shadow,
  });

  // 2. SOL ↔ SOL
  const sunA = pA.planets[0];
  const sunB = pB.planets[0];
  const sunPair = elemData.pairs[elementPairKey(sunA.element, sunB.element)];
  affinityCards.push({
    id: "syn_sun_sun",
    iconKey: "sun",
    title: `Soles: ${sunA.signEs} (${nameA}) y ${sunB.signEs} (${nameB})`,
    subtitle: `${sunPair.title} · ${harmonyLabels[sunPair.harmony] || ""}`,
    summary: sunPair.summary,
    keywords: ["Identidad", "Vitalidad", sunPair.title],
    light: sunPair.light,
    shadow: sunPair.shadow,
  });

  // 3. LUNA ↔ LUNA (Convivencia emocional)
  const moonA = pA.planets[1];
  const moonB = pB.planets[1];
  const moonPair = elemData.pairs[elementPairKey(moonA.element, moonB.element)];
  affinityCards.push({
    id: "syn_moon_moon",
    iconKey: "moon",
    title: `Lunas en Convivencia: ${moonA.signEs} y ${moonB.signEs}`,
    subtitle: `${moonPair.title} · ${harmonyLabels[moonPair.harmony] || ""}`,
    summary: moonPair.summary,
    extraNotes: [
      {
        badge: `✦ Qué necesita ${nameA} (Luna en ${moonA.signEs})`,
        text: moonData.signs[moonA.signKey]?.needs || "",
      },
      {
        badge: `✦ Qué necesita ${nameB} (Luna en ${moonB.signEs})`,
        text: moonData.signs[moonB.signKey]?.needs || "",
      },
    ],
    keywords: ["Convivencia", "Seguridad emocional", moonPair.title],
    light: moonPair.light,
    shadow: moonPair.shadow,
  });

  // 4. QUÍMICA VENUS ↔ MARTE
  const venusA = pA.planets.find((p) => p.key === "venus")!;
  const marsA = pA.planets.find((p) => p.key === "mars")!;
  const venusB = pB.planets.find((p) => p.key === "venus")!;
  const marsB = pB.planets.find((p) => p.key === "mars")!;
  const vm1 = elemData.pairs[elementPairKey(venusA.element, marsB.element)];
  const vm2 = elemData.pairs[elementPairKey(venusB.element, marsA.element)];
  affinityCards.push({
    id: "syn_venus_mars",
    iconKey: "venus",
    title: "Química Afectiva y Deseo (Venus ↔ Marte)",
    subtitle: `Venus ${venusA.signEs} / Marte ${marsB.signEs} · Venus ${venusB.signEs} / Marte ${marsA.signEs}`,
    summary: `El cruce entre Venus (cómo se ama y atrae) y Marte (cómo se desea y acciona) marca el pulso erótico y afectivo de la pareja.`,
    extraNotes: [
      {
        badge: `✦ Venus de ${nameA} (${venusA.signEs}) ↔ Marte de ${nameB} (${marsB.signEs}) · ${vm1.title}`,
        text: vm1.summary,
      },
      {
        badge: `✦ Venus de ${nameB} (${venusB.signEs}) ↔ Marte de ${nameA} (${marsA.signEs}) · ${vm2.title}`,
        text: vm2.summary,
      },
    ],
    keywords: ["Atracción", "Deseo", "Afecto", "Química"],
    light: [...vm1.light.slice(0, 1), ...vm2.light.slice(0, 1)],
    shadow: [...vm1.shadow.slice(0, 1), ...vm2.shadow.slice(0, 1)],
  });

  // 5. ASPECTOS INTER-CARTA DE SINASTRÍA
  for (const asp of syn.interAspects.slice(0, 22)) {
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
      iconKey: asp.person1PointKey === "ac" ? pA.houses[0]?.signKey || "aries" : asp.person1PointKey,
      title: `${asp.person1PointEs} de ${nameA} ${asp.aspectEs} ${asp.person2PointEs} de ${nameB}`,
      subtitle: `Orbe ${asp.orb.toFixed(1)}° · ${dyn.title}`,
      summary: dyn.core,
      extraNotes: [
        {
          badge: `✦ Dinámica de ${asp.aspectEs} entre ambos`,
          text: specificText,
        },
        ...(aspectNatureNote
          ? [{ badge: `✦ Naturaleza de la ${asp.aspectEs}`, text: aspectNatureNote }]
          : []),
      ],
      keywords: dyn.keywords,
      light: [],
      shadow: [],
    });
  }

  // 6. ESTILOS VINCULARES DE CADA PERSONA (Luna, Venus y Marte de A y de B)
  const buildPersonStyleCard = (personName: string, chart: RawChartData, side: "A" | "B"): SolarReturnCard => {
    const m = chart.planets[1];
    const v = chart.planets.find((p) => p.key === "venus")!;
    const ma = chart.planets.find((p) => p.key === "mars")!;
    const mInfo = moonData.signs[m.signKey];
    const vInfo = venusData.signs[v.signKey];
    const maInfo = marsData.signs[ma.signKey];
    return {
      id: `syn_style_${side}`,
      iconKey: "venus",
      title: `Estilo Vincular de ${personName}`,
      subtitle: `Luna en ${m.signEs} · Venus en ${v.signEs} · Marte en ${ma.signEs}`,
      summary: `Cómo vive las emociones, expresa el afecto y canaliza el deseo ${personName} dentro de una relación de pareja:`,
      extraNotes: [
        {
          badge: `✦ Luna en ${m.signEs} (Convivencia y afecto cotidiano)`,
          text: `${mInfo.summary}\nNecesidad clave: ${mInfo.needs}`,
        },
        {
          badge: `✦ Venus en ${v.signEs} (Forma de amar y valorar)`,
          text: `${vInfo.summary}\nQué busca en el vínculo: ${vInfo.needs}`,
        },
        {
          badge: `✦ Marte en ${ma.signEs} (Deseo, iniciativa y conflicto)`,
          text: `${maInfo.summary}\nQué enciende su impulso: ${maInfo.needs}`,
        },
      ],
      keywords: [...(vInfo.keywords || []).slice(0, 2), ...(mInfo.keywords || []).slice(0, 2)],
      light: [...(vInfo.light || []).slice(0, 1), ...(mInfo.light || []).slice(0, 1)],
      shadow: [...(vInfo.shadow || []).slice(0, 1), ...(maInfo.shadow || []).slice(0, 1)],
    };
  };

  stylesAndDynamicsCards.push(buildPersonStyleCard(nameA, pA, "A"));
  stylesAndDynamicsCards.push(buildPersonStyleCard(nameB, pB, "B"));

  // 7. DINÁMICAS PSICOLÓGICAS PROFUNDAS (Condicional estricto — solo si realmente existen esos contactos)
  const hasPlanetContact = (pk: string) =>
    syn.interAspects.filter((a) => a.person1PointKey === pk || a.person2PointKey === pk);

  const satHits = hasPlanetContact("saturn");
  if (satHits.length) {
    stylesAndDynamicsCards.push({
      id: "syn_theme_saturn",
      iconKey: "saturn",
      title: "Compromiso, Límites y Durabilidad (Saturno)",
      subtitle: `${satHits.length} contacto${satHits.length > 1 ? "s" : ""} de Saturno entre ambas cartas`,
      summary: aspData.bondThemes.enduring_saturn,
      extraNotes: [
        {
          badge: "✦ Contactos presentes",
          text: satHits
            .slice(0, 5)
            .map((a) => `• ${a.person1PointEs} (${nameA}) ${a.aspectEs} ${a.person2PointEs} (${nameB}) — ${a.orb.toFixed(1)}°`)
            .join("\n"),
        },
      ],
      keywords: ["Compromiso", "Estabilidad", "Madurez"],
      light: [],
      shadow: [],
    });
  }

  const pluHits = hasPlanetContact("pluto");
  if (pluHits.length) {
    stylesAndDynamicsCards.push({
      id: "syn_theme_pluto",
      iconKey: "pluto",
      title: "Intensidad, Profundidad y Poder (Plutón)",
      subtitle: `${pluHits.length} contacto${pluHits.length > 1 ? "s" : ""} de Plutón entre ambas cartas`,
      summary: aspData.bondThemes.intensity_pluto,
      extraNotes: [
        {
          badge: "✦ Contactos presentes",
          text: pluHits
            .slice(0, 5)
            .map((a) => `• ${a.person1PointEs} (${nameA}) ${a.aspectEs} ${a.person2PointEs} (${nameB}) — ${a.orb.toFixed(1)}°`)
            .join("\n"),
        },
      ],
      keywords: ["Intensidad", "Transformación", "Lealtad"],
      light: [],
      shadow: [],
    });
  }

  const nepHits = hasPlanetContact("neptune");
  if (nepHits.length) {
    stylesAndDynamicsCards.push({
      id: "syn_theme_neptune",
      iconKey: "neptune",
      title: "Romanticismo, Empatía e Idealización (Neptuno)",
      subtitle: `${nepHits.length} contacto${nepHits.length > 1 ? "s" : ""} de Neptuno entre ambas cartas`,
      summary: aspData.bondThemes.idealization_neptune,
      extraNotes: [
        {
          badge: "✦ Contactos presentes",
          text: nepHits
            .slice(0, 5)
            .map((a) => `• ${a.person1PointEs} (${nameA}) ${a.aspectEs} ${a.person2PointEs} (${nameB}) — ${a.orb.toFixed(1)}°`)
            .join("\n"),
        },
      ],
      keywords: ["Empatía", "Romanticismo", "Límites claros"],
      light: [],
      shadow: [],
    });
  }

  const uraHits = hasPlanetContact("uranus");
  if (uraHits.length) {
    stylesAndDynamicsCards.push({
      id: "syn_theme_uranus",
      iconKey: "uranus",
      title: "Espacio Individual y Renovación (Urano)",
      subtitle: `${uraHits.length} contacto${uraHits.length > 1 ? "s" : ""} de Urano entre ambas cartas`,
      summary: aspData.bondThemes.freedom_uranus,
      extraNotes: [
        {
          badge: "✦ Contactos presentes",
          text: uraHits
            .slice(0, 5)
            .map((a) => `• ${a.person1PointEs} (${nameA}) ${a.aspectEs} ${a.person2PointEs} (${nameB}) — ${a.orb.toFixed(1)}°`)
            .join("\n"),
        },
      ],
      keywords: ["Libertad", "Originalidad", "Espacio mutuo"],
      light: [],
      shadow: [],
    });
  }

  const chiHits = hasPlanetContact("chiron");
  if (chiHits.length) {
    stylesAndDynamicsCards.push({
      id: "syn_theme_chiron",
      iconKey: "chiron",
      title: "Sensibilidad, Confianza y Sanación (Quirón)",
      subtitle: `${chiHits.length} contacto${chiHits.length > 1 ? "s" : ""} de Quirón entre ambas cartas`,
      summary: aspData.bondThemes.healing_chiron,
      extraNotes: [
        {
          badge: "✦ Contactos presentes",
          text: chiHits
            .slice(0, 5)
            .map((a) => `• ${a.person1PointEs} (${nameA}) ${a.aspectEs} ${a.person2PointEs} (${nameB}) — ${a.orb.toFixed(1)}°`)
            .join("\n"),
        },
      ],
      keywords: ["Sanación", "Compasión", "Diálogo honesto"],
      light: [],
      shadow: [],
    });
  }

  if (syn.harmonyCounts.tense > 0) {
    stylesAndDynamicsCards.push({
      id: "syn_theme_tense_growth",
      iconKey: "mars",
      title: "Los Desafíos como Motor de Crecimiento",
      subtitle: `${syn.harmonyCounts.tense} aspecto${syn.harmonyCounts.tense > 1 ? "s" : ""} tenso${syn.harmonyCounts.tense > 1 ? "s" : ""} entre ambas cartas`,
      summary: aspData.bondThemes.hard_aspects_growth,
      keywords: ["Conciencia", "Diálogo", "Evolución en pareja"],
      light: [],
      shadow: [],
    });
  }

  return {
    personAName: nameA,
    personBName: nameB,
    affinityCards,
    aspectCards,
    stylesAndDynamicsCards,
  };
}
