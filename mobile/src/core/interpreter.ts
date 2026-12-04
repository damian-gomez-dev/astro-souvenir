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
  RawChartData,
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
        title: `${p.nameEs} en ${p.signEs} (Planeta generacional)`,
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
  const planetsInSigns = buildPlanetsInSigns(rawChart);
  const ascendantCard = buildAscendantCard(rawChart);
  const aspectsBundle = buildAspectsAnalysis(rawChart);
  const interceptedBundle = buildInterceptedCards(rawChart);

  let matchedCount = aspectsBundle.matchedSpecificCount;
  let filteredOutCount = aspectsBundle.filteredOutSpecificCount;

  if (rawChart.metadata.unknownTime || rawChart.houses.length === 0) {
    return {
      housesAvailable: false,
      unknownTimeNotice:
        "Hora de nacimiento desconocida: por rigor astrológico se omiten Ascendente, Casas e Interceptados (y las lecturas de H. Sasportas / E. Carutti). Puedes consultar Planetas en Signos (Arroyo) y Aspectos (Sue Tompkins).",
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

  return {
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
  };
}
