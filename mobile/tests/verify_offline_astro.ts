import { calculateOfflineRawChart } from "../src/core/ephemeris";
import { buildOfflineCuratedAnalysis } from "../src/core/interpreter";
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

console.log(
  `ALL TESTS PASSED! Aika relevance filter: ${anaAika.relevanceStats.matchedCount} matched, ${anaAika.relevanceStats.filteredOutCount} irrelevant passages filtered out.`
);
