import {
  calculateOfflineCompositeSolarReturnChart,
  calculateOfflineRawChart,
  calculateOfflineSolarReturnChart,
  calculateOfflineSynastryChart,
  calculateOfflineTransitsChart,
} from "../src/core/ephemeris";
import {
  buildOfflineCompositeSolarReturnAnalysis,
  buildOfflineCuratedAnalysis,
  buildOfflineSolarReturnAnalysis,
  buildOfflineSynastryAnalysis,
  buildOfflineTransitsAnalysis,
} from "../src/core/interpreter";
import { buildAstrodienstSvg } from "../src/core/exportAstrodienstSvg";
import { buildChartAiContext, getSuggestedAiQuestions } from "../src/core/aiAssistant";
import { OFFLINE_CITIES, searchOfflineCities } from "../src/core/locations";
import { BirthProfileInput } from "../src/types/astrology";

function assertEq<T>(actual: T, expected: T, msg = ""): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`Assertion failed (${msg}): expected ${e}, got ${a}`);
  }
}

function assertTrue(cond: boolean, msg: string): void {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

const aikaInput: BirthProfileInput = {
  fullName: "Aika",
  birthDate: "1997-12-15",
  birthTime: "15:00",
  unknownTime: false,
  locationName: "Haedo, Buenos Aires, Argentina",
  latitude: -(34 + 39 / 60),
  longitude: -(58 + 36 / 60),
  timezone: "America/Argentina/Buenos_Aires",
  houseSystem: "P",
};

// 1. Validar astronomía de Aika
const rawAika = calculateOfflineRawChart(aikaInput);
assertEq(rawAika.metadata.utcDateTime, "1997-12-15 18:00:00 UTC", "utcDateTime");
assertEq(rawAika.metadata.siderealTime, "19:43:19", "siderealTime");
assertEq(rawAika.metadata.ascendantSignEs, "Aries", "ascendantSignEs");
assertEq(rawAika.interceptedAxes.length, 0, "Aika has no intercepted signs");

// 2. Validar análisis integral y FILTRADO CONDICIONAL POR CARTA (ejemplo exacto del usuario: Venus en Casa 10)
const anaAika = buildOfflineCuratedAnalysis(rawAika, "bridge_3");

// 2a. Venus en Casa 10 de Aika (MC Capricornio): NO debe mostrar textos de "Tauro en el MC" ni "Libra en el MC"
const venusCard = anaAika.planetsInHouses.find((c) => c.planetKey === "venus")!;
assertEq(venusCard.effectiveHouse, 10, "Venus House 10");
assertTrue(
  !venusCard.primaryBlock.summary.toLowerCase().includes("tauro en el mc"),
  "Venus summary must not mention Tauro en el MC"
);
assertTrue(
  venusCard.primaryBlock.filteredOutConditionalsCount >= 2,
  `Expected >= 2 filtered conditional notes on Venus H10, got ${venusCard.primaryBlock.filteredOutConditionalsCount}`
);
assertTrue(
  venusCard.primaryBlock.matchedConditionals.every(
    (cn) => !cn.label.toLowerCase().includes("tauro") && !cn.label.toLowerCase().includes("libra")
  ),
  "Taurus/Libra MC conditional notes must be excluded for Capricorn MC"
);

// 2b. Planetas en Signos (Arroyo) activos
assertTrue(anaAika.planetsInSigns.length >= 10, `Expected >=10 sign cards, got ${anaAika.planetsInSigns.length}`);
const sunSign = anaAika.planetsInSigns.find((s) => s.planetKey === "sun")!;
assertEq(sunSign.signEs, "Sagitario", "Sun sign Arroyo");
assertTrue(sunSign.summary.length > 80, "Sun in Sagittarius summary populated");

// 2c. Ascendente (Carutti) activo
assertTrue(anaAika.ascendantCard !== null, "Carutti Ascendant card present");
assertEq(anaAika.ascendantCard!.signEs, "Aries", "Carutti Ascendant Aries");

// 2d. Aspectos (Sue Tompkins) activos y filtrados por naturaleza real
assertTrue(anaAika.aspectsAnalysis.length >= 6, `Expected >=6 Tompkins aspects, got ${anaAika.aspectsAnalysis.length}`);
const moonSat = anaAika.aspectsAnalysis.find(
  (a) =>
    (a.point1Key === "moon" && a.point2Key === "saturn") ||
    (a.point1Key === "saturn" && a.point2Key === "moon")
);
assertTrue(Boolean(moonSat), "Moon square Saturn must be interpreted via Tompkins");
assertEq(moonSat!.aspectKey, "square", "Moon-Saturn is square");

// 2e. Auditoría de relevancia
assertTrue(
  anaAika.relevanceStats.filteredOutCount > 0,
  `Expected irrelevant conditional passages filtered out, got ${anaAika.relevanceStats.filteredOutCount}`
);

// 3. Validar Hora Desconocida (mantiene Signos y Aspectos; oculta Casas y Ascendente)
const rawNoTime = calculateOfflineRawChart({ ...aikaInput, unknownTime: true });
const anaNoTime = buildOfflineCuratedAnalysis(rawNoTime, "bridge_3");
assertEq(anaNoTime.housesAvailable, false, "noTime housesAvailable");
assertEq(anaNoTime.ascendantCard, null, "noTime ascendantCard null");
assertTrue(anaNoTime.planetsInSigns.length >= 10, "noTime still shows Arroyo signs");
assertTrue(anaNoTime.aspectsAnalysis.length > 0, "noTime still shows Tompkins aspects");

// 4. Validar Regla de Cúspide de 3° (Dual/Puente)
const rawNear = calculateOfflineRawChart({ ...aikaInput, birthTime: "14:35" });
const anaNear = buildOfflineCuratedAnalysis(rawNear, "bridge_3");
const satNear = anaNear.planetsInHouses.find((c) => c.planetKey === "saturn")!;
assertEq(satNear.effectiveHouse, 12, "Saturn math house 12");
assertEq(satNear.bridgeBlock?.house, 1, "Saturn bridge house 1");

// 5. Validar detección de Signos Interceptados en latitud alta (ej. Londres 51.5°N)
const rawLondon = calculateOfflineRawChart({
  ...aikaInput,
  birthTime: "15:00",
  locationName: "Londres",
  latitude: 51.5074,
  longitude: -0.1278,
  timezone: "Europe/London",
});
const anaLondon = buildOfflineCuratedAnalysis(rawLondon, "bridge_3");
assertTrue(rawLondon.interceptedAxes.length >= 1, "Expected intercepted axis at 51.5N");
assertTrue(anaLondon.interceptedAxesCards.length >= 1, "Expected Vidal intercepted axis card");

// 6. Validar Revolución Solar 2026 de Aika contra Swiss Ephemeris C (2026-12-15 18:42:36 UTC, AC Tauro 0°26')
const { natalChart: natCheck, solarReturnChart: sr2026 } = calculateOfflineSolarReturnChart(aikaInput, {
  targetYear: 2026,
});
assertEq(sr2026.chartType, "solar_return", "SR chartType");
assertEq(sr2026.planets[0].degree, natCheck.planets[0].degree, "SR Sun degree equals Natal Sun degree");
assertEq(sr2026.planets[0].minute, natCheck.planets[0].minute, "SR Sun minute equals Natal Sun minute");
assertTrue(
  sr2026.metadata.utcDateTime.startsWith("2026-12-15 18:42:"),
  `SR 2026 UTC expected ~2026-12-15 18:42:36 UTC, got ${sr2026.metadata.utcDateTime}`
);
assertEq(sr2026.houses[0].signEs, "Tauro", "SR 2026 AC sign Tauro");
assertEq(sr2026.houses[9].signEs, "Acuario", "SR 2026 MC sign Acuario");
const srAna = buildOfflineSolarReturnAnalysis(sr2026);
assertTrue(srAna.overviewCards.length === 3, `Expected 3 SR overview cards, got ${srAna.overviewCards.length}`);
assertTrue(srAna.planetsCards.length === 8, `Expected 8 SR planet cards, got ${srAna.planetsCards.length}`);
assertTrue(srAna.comparisonCards.length >= 2, `Expected >=2 SR comparison cards, got ${srAna.comparisonCards.length}`);

// 7. Validar Sinastría de Parejas (entre dos cartas natales)
const partnerInput: BirthProfileInput = {
  fullName: "Mateo",
  birthDate: "1995-05-10",
  birthTime: "10:30",
  unknownTime: false,
  locationName: "Buenos Aires, Argentina",
  latitude: -34.6037,
  longitude: -58.3816,
  timezone: "America/Argentina/Buenos_Aires",
  houseSystem: "P",
};
const rawSyn = calculateOfflineSynastryChart(aikaInput, partnerInput);
assertEq(rawSyn.chartType, "synastry", "Synastry chartType");
assertTrue(Boolean(rawSyn.synastry), "Synastry payload present");
assertTrue(rawSyn.synastry!.interAspects.length >= 6, `Expected >=6 synastry inter-aspects, got ${rawSyn.synastry!.interAspects.length}`);
// Verificar orbe estricto para transpersonales (<= 2.0°)
assertTrue(
  rawSyn.synastry!.interAspects
    .filter((a) => a.tier === "transpersonal")
    .every((a) => a.orb <= 2.0),
  "Transpersonal synastry aspects must have orb <= 2.0°"
);
assertTrue(rawSyn.synastry!.houseOverlaysAInB.length >= 10, "Bidirectional overlays A in B");
assertTrue(rawSyn.synastry!.houseOverlaysBInA.length >= 10, "Bidirectional overlays B in A");
assertTrue(rawSyn.synastry!.compositeChart.planets.length === 12, "Composite Midpoint Chart has 12 planets");
assertTrue(Boolean(rawSyn.synastry!.compositeChart.ascendant), "Composite Midpoint Ascendant computed");
const synAna = buildOfflineSynastryAnalysis(rawSyn);
assertEq(synAna.affinityCards.length, 6, "Synastry 6-pillar affinity synthesis");
assertTrue(synAna.aspectCards.length >= 5, `Expected >=5 synastry aspect cards, got ${synAna.aspectCards.length}`);
assertTrue(synAna.housesCards.length >= 2, `Expected >=2 synastry house overlay cards, got ${synAna.housesCards.length}`);
assertTrue(
  synAna.housesCards.some((c) => c.extraNotes?.some((n) => n.tone === "gold") && c.extraNotes?.some((n) => n.tone === "amethyst")),
  "House overlays must distinguish A->B (gold) and B->A (amethyst)"
);
assertTrue(synAna.nodesCards.length >= 1, "Separate Lunar Nodes module populated");
assertTrue(synAna.chironCards.length >= 1, "Separate Chiron module populated");
const synCurated = buildOfflineCuratedAnalysis(rawSyn, "bridge_3");
assertEq(synCurated.chartType, "synastry", "Curated synastry chartType");
assertTrue(Boolean(synCurated.synastryAnalysis), "Curated synastryAnalysis attached");

// 8. Validar Tránsitos Astrológicos (fecha/hora en vivo cuando es Hoy + fecha personalizada)
const rawTrLive = calculateOfflineTransitsChart(aikaInput);
assertEq(rawTrLive.chartType, "transits", "Live transits chartType");
assertTrue(rawTrLive.transits!.isLiveNow, "Default today transits uses live current time");
assertTrue(/^\d{2}:\d{2}$/.test(rawTrLive.transits!.targetTime), "Live transits has exact HH:MM time");
const rawTr = calculateOfflineTransitsChart(aikaInput, "2026-12-04", "15:30");
assertEq(rawTr.transits!.targetTime, "15:30", "Custom transit time preserved");
assertTrue(Boolean(rawTr.transits), "Transits payload present");
assertTrue(rawTr.transits!.transitsInHouses.length >= 10, "Transits in natal houses populated");
const trAna = buildOfflineTransitsAnalysis(rawTr);
assertTrue(
  trAna.majorTransitsCards.length + trAna.personalTransitsCards.length > 0,
  "At least one active transit aspect interpreted"
);
assertTrue(trAna.housesActivatedCards.length >= 10, "Transits through natal houses explained");

// 9. Validar Revolución Solar Compuesta (sinastría entre RS de A y RS de B con puente natal)
const rawCompSr = calculateOfflineCompositeSolarReturnChart(aikaInput, partnerInput, { targetYear: 2026 });
assertEq(rawCompSr.chartType, "solar_return_composite", "Composite SR chartType");
assertTrue(Boolean(rawCompSr.compositeSolarReturn), "Composite SR payload present");
const compSrAna = buildOfflineCompositeSolarReturnAnalysis(rawCompSr);
assertTrue(compSrAna.climateCards.length >= 2, "Composite SR climate cards populated");
assertTrue(compSrAna.natalBridgeCards.length >= 2, "Composite SR natal bridge cards populated");

// 10. Validar análisis real de aspectos y retrógrados en Carta Natal (Aika tiene Mercurio retrógrado)
const mercAika = anaAika.planetsInHouses.find((p) => p.planetKey === "mercury")!;
assertTrue(Boolean(mercAika.primaryBlock.aspectBalanceNote), "Mercury has real aspect balance note");
assertTrue(
  !mercAika.retrograde || Boolean(mercAika.primaryBlock.retrogradeNote),
  "Retrograde planet includes bibliographic retrograde note"
);

// 11. Validar concepto de "Partil" (orbe < 1.0°) en TODOS los tipos de carta
assertTrue(
  rawAika.aspects.every((a) => a.isPartile === (a.orb < 1.0)),
  "Natal aspects isPartile must strictly equal orb < 1.0"
);
assertTrue(
  anaAika.aspectsAnalysis.every((c) => c.isPartile === (c.orb < 1.0) && (!c.isPartile || Boolean(c.partileNote))),
  "Curated natal aspects must include partileNote whenever isPartile is true"
);
assertTrue(
  (sr2026.solarReturn?.crossAspects || []).every((c) => c.isPartile === (c.orb < 1.0)),
  "Solar Return crossAspects isPartile must strictly equal orb < 1.0"
);
assertTrue(
  rawSyn.synastry!.interAspects.every((a) => a.isPartile === (a.orb < 1.0)),
  "Synastry interAspects isPartile must strictly equal orb < 1.0"
);
assertTrue(
  rawSyn.synastry!.nodesAndChironAspects.every((a) => a.isPartile === (a.orb < 1.0)),
  "Synastry nodes/chiron aspects isPartile must strictly equal orb < 1.0"
);
assertTrue(
  rawTr.transits!.transitAspects.every((a) => a.isPartile === (a.orb < 1.0)),
  "Transits aspects isPartile must strictly equal orb < 1.0"
);
assertTrue(
  rawCompSr.compositeSolarReturn!.interSynastry.interAspects.every((a) => a.isPartile === (a.orb < 1.0)),
  "Composite SR aspects isPartile must strictly equal orb < 1.0"
);

// 12. Validar exportador gráfico A4 vertical (1240x1754) fiel a la referencia
const svgAika = buildAstrodienstSvg(rawAika);
assertTrue(svgAika.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), "Chart SVG valid XML root");
assertTrue(svgAika.includes('viewBox="0 0 1240 1754"'), "Chart SVG exact 1240x1754 A4 portrait viewBox");
assertTrue(
  svgAika.includes("Aika") &&
    svgAika.includes("Generalidades") &&
    svgAika.includes("Casas (Placidus)") &&
    svgAika.includes("Planetas") &&
    svgAika.includes("Aspectos"),
  "Chart SVG includes all reference sections (Generalidades, Casas, Planetas, Aspectos)"
);
assertTrue(svgAika.includes("Astro Souvenir"), "Chart SVG includes Astro Souvenir branding");
const svgSr2026 = buildAstrodienstSvg(sr2026);
assertTrue(svgSr2026.includes('viewBox="0 0 1240 1120"'), "SR 2026 SVG uses exact reference 1240x1120 viewBox");
assertTrue(svgSr2026.includes("Revolución solar 2026"), "SR 2026 SVG includes Solar Return title");
assertTrue(svgSr2026.includes("23°") && svgSr2026.includes("48'"), "SR 2026 SVG includes radial Sun degree/minute");
assertTrue(svgSr2026.includes("00°26'") && svgSr2026.includes("04°10'"), "SR 2026 SVG matches AC/MC exact degrees");
assertTrue(svgSr2026.includes("#28963B"), "SR 2026 SVG uses green Venus color matching reference");
const svgNoTime = buildAstrodienstSvg(rawNoTime);
assertTrue(svgNoTime.includes("Sin hora"), "Chart SVG handles unknownTime gracefully");

// 13. Validar catálogo ampliado de ciudades offline (foco Santa Fe, Buenos Aires, San Luis + global)
assertTrue(OFFLINE_CITIES.length >= 250, `Expected >=250 offline cities, got ${OFFLINE_CITIES.length}`);
const sfSearch = searchOfflineCities("Santa Fe", 10);
assertEq(sfSearch[0].id, "ar-sf-capital", "Searching 'Santa Fe' must rank Ciudad de Santa Fe first");
assertEq(searchOfflineCities("Ciudad de Santa Fe", 5)[0].id, "ar-sf-capital", "Ciudad de Santa Fe exact lookup");
assertEq(searchOfflineCities("merlo san luis", 5)[0].id, "ar-sl-merlo", "Multi-token disambiguation: Merlo San Luis");
assertEq(searchOfflineCities("merlo buenos aires", 5)[0].id, "ar-ba-merlo", "Multi-token disambiguation: Merlo Buenos Aires");
assertEq(searchOfflineCities("san justo santa fe", 5)[0].id, "ar-sf-sanjusto", "Multi-token disambiguation: San Justo Santa Fe");
assertEq(searchOfflineCities("San Luis", 10)[0].timezone, "America/Argentina/San_Luis", "San Luis uses historical San_Luis IANA tz");
const sfCount = OFFLINE_CITIES.filter((c) => c.region === "Santa Fe").length;
const baCount = OFFLINE_CITIES.filter((c) => c.region === "Buenos Aires" || c.region === "CABA").length;
const slCount = OFFLINE_CITIES.filter((c) => c.region === "San Luis").length;
assertTrue(sfCount >= 35, `Expected >=35 Santa Fe localities, got ${sfCount}`);
assertTrue(baCount >= 75, `Expected >=75 Buenos Aires localities, got ${baCount}`);
assertTrue(slCount >= 18, `Expected >=18 San Luis localities, got ${slCount}`);

// 14. Validar exportador Bi-Rueda (1240x1400) para Sinastría y Revolución Solar Compuesta
const svgSyn = buildAstrodienstSvg(rawSyn);
assertTrue(svgSyn.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), "Synastry Bi-Wheel SVG valid XML root");
assertTrue(svgSyn.includes('viewBox="0 0 1240 1400"'), "Synastry Bi-Wheel exact 1240x1400 viewBox");
assertTrue(
  svgSyn.includes("(interior)") && svgSyn.includes("(exterior)") && svgSyn.includes("Aika") && svgSyn.includes("Mateo"),
  "Synastry Bi-Wheel includes both interior/exterior headers and names"
);
assertTrue(svgSyn.includes("Astro Souvenir"), "Synastry Bi-Wheel includes Astro Souvenir branding");

const svgCompSr = buildAstrodienstSvg(rawCompSr);
assertTrue(svgCompSr.includes('viewBox="0 0 1240 1400"'), "Composite SR Bi-Wheel exact 1240x1400 viewBox");
assertTrue(
  svgCompSr.includes("Revolución solar") && svgCompSr.includes("(interior)") && svgCompSr.includes("(exterior)"),
  "Composite SR Bi-Wheel includes Solar Return interior/exterior labels"
);

// 15. Validar constructor de contexto IA multi-carta (Opción A: Cloudflare + Gemini)
const aiCtxMulti = buildChartAiContext(rawAika, anaAika, [calculateOfflineRawChart(partnerInput)]);
assertTrue(
  aiCtxMulti.includes("CARTA NATAL (Aika)") &&
    aiCtxMulti.includes("Carta adicional incluida por el usuario: Mateo") &&
    aiCtxMulti.includes("★PARTIL"),
  "AI context combines primary natal chart + extra saved chart + Partil markers"
);
const aiCtxSyn = buildChartAiContext(rawSyn, buildOfflineCuratedAnalysis(rawSyn, "bridge_3", 3.0));
assertTrue(
  aiCtxSyn.includes("SINASTRÍA DE PAREJAS") && aiCtxSyn.includes("Síntesis de afinidad"),
  "AI context includes synastry inter-aspects and affinity pillars"
);
assertTrue(getSuggestedAiQuestions("synastry").length === 3, "Suggested AI questions returns 3 items");

// 16. Validar mejoras de Revolución Solar (títulos limpios, planeta+signo+casa+aspectos y regla de cúspide 3°)
assertEq(srAna.overviewCards[0].title, "Ascendente en Tauro", "SR overview Ascendant clean title");
assertEq(srAna.overviewCards[1].title, "Sol en Sagitario en Casa VIII", "SR overview Sun clean title");
assertEq(srAna.overviewCards[2].title, "Luna en Piscis en Casa XI", "SR overview Moon clean title");
const srVenus = srAna.planetsCards.find((c) => c.id === "sr_planet_venus")!;
assertEq(srVenus.title, "Venus en Escorpio en Casa VII", "SR Venus format: Planeta en Signo en Casa");
assertTrue(
  srVenus.summary.includes("Expresión en Escorpio"),
  "SR Venus integrated reading includes Sign expression"
);
const srMars = srAna.planetsCards.find((c) => c.id === "sr_planet_mars")!;
assertEq(sr2026.planets.find((p) => p.key === "mars")!.mathematicalHouse, 5, "SR Mars single effective house is Casa 5 (shifted by 3° cusp rule)");
assertEq(srMars.title, "Marte en Virgo en Casa V", "SR Mars shows single house Casa V (no arrow)");
const srPluto = srAna.planetsCards.find((c) => c.id === "sr_planet_pluto")!;
assertEq(sr2026.planets.find((p) => p.key === "pluto")!.mathematicalHouse, 10, "SR Pluto single effective house is Casa 10 (shifted by 3° cusp rule)");
assertEq(srPluto.title, "Plutón en Acuario en Casa X", "SR Pluto shows single house Casa X (no arrow)");
assertTrue(
  [...srAna.overviewCards, ...srAna.planetsCards].every(
    (c) =>
      !/Revolución Solar|Ascendente Solar|Sol Solar|Luna Solar|Casa\s+\w+\s+Solar/i.test(c.title) &&
      !c.title.includes("→") &&
      !(c.extraNotes || []).some((n) => n.badge.includes("Puente hacia Casa"))
  ),
  "SR cards always show a single house cleanly with no arrows or dual bridge notes"
);

console.log(
  `ALL 16 TESTS PASSED! Cities: ${OFFLINE_CITIES.length} (Santa Fe: ${sfCount}, Buenos Aires: ${baCount}, San Luis: ${slCount}). Partil natal: ${rawAika.aspects.filter((a) => a.isPartile).length}. SVG Natal: ${Math.round(svgAika.length / 1024)} KB, SR: ${Math.round(svgSr2026.length / 1024)} KB, Bi-Wheel: ${Math.round(svgSyn.length / 1024)} KB.`
);
