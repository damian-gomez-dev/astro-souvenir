export type HouseSystemCode = "P" | "W" | "E";
export type ChartTypeKey = "natal" | "solar_return" | "solar_return_composite" | "synastry" | "transits";
export type CuspRuleMode = "bridge_3" | "shift_3" | "strict";
export type ElementKey = "fire" | "earth" | "air" | "water";
export type ModalityKey = "cardinal" | "fixed" | "mutable";
export type AspectBalanceStatus = "harmonious" | "tense" | "mixed" | "unaspected";

export interface PlanetAspectBalance {
  status: AspectBalanceStatus;
  harmoniousCount: number;
  tenseCount: number;
  conjunctionCount: number;
  harmoniousLabels: string[];
  tenseLabels: string[];
  conjunctionLabels: string[];
  summaryText: string;
}

export type ConditionRule =
  | { type: "sign_in_house"; sign: string; house: number }
  | { type: "sign_on_cusp"; sign: string; house: number }
  | { type: "planet_in_sign"; planet: string; sign: string }
  | { type: "planet_in_element"; planet: string; element: ElementKey }
  | { type: "planet_in_house"; planet: string; house: number }
  | { type: "planet_retrograde"; planet: string }
  | { type: "sun_same_sign_as_ac" }
  | { type: "planet_aspect_nature"; planet: string; nature: "tense" | "harmonious" | "conjunction" }
  | { type: "has_aspect_between"; planet1: string; planet2: string; nature?: "tense" | "harmonious" | "conjunction" | "any" };

export interface ConditionalNote {
  label: string;
  condition: ConditionRule;
  text: string;
}

export interface MatchedConditionalNote {
  label: string;
  text: string;
  matchReason: string;
}

export interface OfflineCity {
  id: string;
  name: string;
  region: string;
  country: string;
  displayName: string;
  aliases: string[];
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface BirthProfileInput {
  id?: string;
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:MM
  unknownTime: boolean;
  locationName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  houseSystem: HouseSystemCode;
  isFavorite?: boolean;
}

export interface SavedBirthProfile extends BirthProfileInput {
  id: string;
  createdAt: string;
  updatedAt?: string;
  isFavorite: boolean;
}

export interface PlanetPosition {
  key: string;
  nameEs: string;
  glyph: string;
  longitude: number;
  latitude: number;
  speed: number;
  retrograde: boolean;
  displayRetrograde: boolean;
  signKey: string;
  signEs: string;
  signAbbr: string;
  signGlyph: string;
  element: ElementKey;
  modality: ModalityKey;
  degree: number;
  minute: number;
  second: number;
  formatted: string;
  moonUncertaintyDeg?: number;
  mathematicalHouse: number | null;
  nextHouse: number | null;
  distanceToNextCusp: number | null;
  inCuspOrb3Deg: boolean;
}

export interface HouseCusp {
  house: number;
  label: string;
  longitude: number;
  signKey: string;
  signEs: string;
  signAbbr: string;
  signGlyph: string;
  rulerKey: string;
  rulerEs: string;
  degree: number;
  minute: number;
  second: number;
  formatted: string;
}

export interface InterceptedAxisData {
  axisKey: string; // ej. "aries_libra"
  sign1Key: string;
  sign1Es: string;
  sign1Glyph: string;
  house1: number;
  sign2Key: string;
  sign2Es: string;
  sign2Glyph: string;
  house2: number;
}

export interface AspectItem {
  point1Key: string;
  point1Es: string;
  point1Glyph: string;
  point2Key: string;
  point2Es: string;
  point2Glyph: string;
  aspectKey: string;
  aspectEs: string;
  glyph: string;
  exactAngle: number;
  actualAngle: number;
  orb: number;
  signedOrb: number;
  isPartile: boolean;
  movement: "A" | "S";
  nature: "harmonious" | "tense" | "conjunction" | "minor";
  major: boolean;
  timeSensitive: boolean;
}

export interface BalanceCell {
  items: string[];
  glyphs: string[];
  count: number;
}

export interface RawChartData {
  metadata: {
    fullName: string;
    birthDate: string;
    birthTimeInput: string;
    unknownTime: boolean;
    effectiveLocalTime: string;
    utcDateTime: string;
    utcOffset: string;
    siderealTime: string | null;
    houseSystem: HouseSystemCode;
    houseSystemEs: string;
    sunSignEs: string;
    moonSignEs: string;
    ascendantSignEs: string | null;
    locationName: string;
    latitude: number;
    longitude: number;
    latitudeDms: string;
    longitudeDms: string;
    timezone: string;
    warnings: string[];
  };
  planets: PlanetPosition[];
  houses: HouseCusp[];
  interceptedAxes: InterceptedAxisData[];
  aspects: AspectItem[];
  elementModalityMatrix: Record<ElementKey, Record<ModalityKey, BalanceCell>>;
  elementTotals: Record<ElementKey, number>;
  modalityTotals: Record<ModalityKey, number>;
  chartType?: ChartTypeKey;
  solarReturn?: SolarReturnOverlay | null;
  synastry?: SynastryData | null;
  transits?: TransitsData | null;
  compositeSolarReturn?: CompositeSolarReturnData | null;
}

export interface BibliographicCitation {
  author: string;
  title: string;
  chapter: string;
  pdfPage: number | null;
}

export interface BibliographicBlock {
  house: number;
  houseRoman: string;
  title: string;
  summary: string;
  keywords: string[];
  light: string[];
  shadow: string[];
  growthAdvice: string;
  aspectNotes: string | null;
  aspectBalanceNote?: string | null;
  retrogradeNote?: string | null;
  aspectStatus?: AspectBalanceStatus;
  matchedConditionals: MatchedConditionalNote[];
  filteredOutConditionalsCount: number;
  citation: BibliographicCitation;
}

export interface CuratedPlacementCard {
  planetKey: string;
  planetEs: string;
  planetGlyph: string;
  signEs: string;
  formattedPosition: string;
  retrograde: boolean;
  mathematicalHouse: number;
  effectiveHouse: number;
  distanceToNextCusp: number;
  inCuspOrb3Deg: boolean;
  cuspModeApplied: CuspRuleMode;
  heading: string;
  cuspBanner: string | null;
  primaryBlock: BibliographicBlock;
  bridgeBlock: BibliographicBlock | null;
}

export interface CuratedHouseCuspCard {
  house: number;
  houseLabel: string;
  signEs: string;
  signGlyph: string;
  formattedCusp: string;
  rulerEs: string;
  block: BibliographicBlock;
}

export interface CuratedSignCard {
  planetKey: string;
  planetEs: string;
  planetGlyph: string;
  signKey: string;
  signEs: string;
  signGlyph: string;
  formattedPosition: string;
  title: string;
  summary: string;
  keywords: string[];
  light: string[];
  shadow: string[];
  isGenerationalNote: boolean;
  retrograde?: boolean;
  retrogradeNote?: string | null;
  aspectBalanceNote?: string | null;
  aspectStatus?: AspectBalanceStatus;
  moonUncertaintyNote: string | null;
  citation: BibliographicCitation;
}

export interface CuratedAscendantCard {
  signKey: string;
  signEs: string;
  signGlyph: string;
  formattedAc: string;
  title: string;
  summary: string;
  keywords: string[];
  light: string[];
  shadow: string[];
  growthAdvice: string;
  citation: BibliographicCitation;
}

export interface CuratedAspectCard {
  id: string;
  point1Key: string;
  point1Es: string;
  point1Glyph: string;
  point2Key: string;
  point2Es: string;
  point2Glyph: string;
  aspectKey: string;
  aspectEs: string;
  aspectGlyph: string;
  orb: number;
  isPartile: boolean;
  partileNote?: string | null;
  movement: "A" | "S";
  nature: "harmonious" | "tense" | "conjunction" | "minor";
  timeSensitive: boolean;
  title: string;
  coreSummary: string;
  specificNatureLabel: string | null;
  specificNatureText: string | null;
  keywords: string[];
  light: string[];
  shadow: string[];
  citation: BibliographicCitation;
}

export interface CuratedInterceptedCard {
  axisKey: string;
  title: string;
  housesLabel: string;
  summary: string;
  keywords: string[];
  growthAdvice: string;
  citation: BibliographicCitation;
}

export interface SolarReturnOptions {
  targetYear: number;
  locationName?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
}

export interface SolarReturnCrossAspect {
  srPointKey: string;
  srPointEs: string;
  srPointGlyph: string;
  natalPointKey: string;
  natalPointEs: string;
  natalPointGlyph: string;
  aspectKey: string;
  aspectEs: string;
  aspectGlyph: string;
  orb: number;
  isPartile: boolean;
  nature: "harmonious" | "tense" | "conjunction";
  isCuspContact: boolean;
}

export interface SolarReturnPlanetNatalLink {
  planetKey: string;
  planetEs: string;
  natalSignEs: string;
  natalHouse: number | null;
  natalRuledHouses: number[];
  srHouse: number | null;
  srRuledHouses: number[];
}

export interface SolarReturnRepeatedAspect {
  point1Es: string;
  point2Es: string;
  natalAspectEs: string;
  srAspectEs: string;
  exactSameType: boolean;
}

export interface SolarReturnOverlay {
  targetYear: number;
  exactUtcDateTime: string;
  exactLocalDate: string;
  exactLocalTime: string;
  exactLocalTimeSeconds: string;
  utcOffset: string;
  natalSunFormatted: string;
  srSunFormatted: string;
  natalAscSignEs: string | null;
  ascInNatalHouse: number | null;
  mcInNatalHouse: number | null;
  yearRulerKey: string | null;
  yearRulerEs: string | null;
  yearRulerSrSignEs: string | null;
  yearRulerSrHouse: number | null;
  yearRulerNatalHouse: number | null;
  yearRulerNatalRuledHouses: number[];
  ascModality: ModalityKey | null;
  mcModality: ModalityKey | null;
  ascElement: ElementKey | null;
  leoCuspHouse: number | null;
  houseOverlays: { srHouse: number; srSignEs: string; natalHouse: number }[];
  planetNatalLinks: SolarReturnPlanetNatalLink[];
  angularPlanets: {
    planetKey: string;
    planetEs: string;
    house: number;
    angleLabel: string;
    orbToAngle: number | null;
  }[];
  retrogradePersonal: { planetKey: string; planetEs: string; house: number | null }[];
  degree0Points: { label: string; signEs: string }[];
  degree29Points: { label: string; signEs: string }[];
  lunarPhase: "new_moon" | "full_moon" | "waxing" | "waning";
  mercurySunRelation: "same_sign" | "previous_sign" | "next_sign";
  ascSignRepeated: boolean;
  moonSignRepeated: boolean;
  planetRepetitions: {
    planetKey: string;
    planetEs: string;
    sameSign: boolean;
    sameHouse: boolean;
    signEs: string;
    house: number | null;
  }[];
  repeatedNatalAspects: SolarReturnRepeatedAspect[];
  crossAspects: SolarReturnCrossAspect[];
}

export interface SolarReturnCard {
  id: string;
  iconKey: string;
  title: string;
  subtitle: string;
  isPartile?: boolean;
  summary: string;
  extraNotes?: { badge: string; text: string; tone?: "default" | "gold" | "amethyst" }[];
  keywords: string[];
  light: string[];
  shadow: string[];
  growthAdvice?: string;
}

export interface SolarReturnAnalysisData {
  targetYear: number;
  exactMomentLabel: string;
  locationName: string;
  housesAvailable: boolean;
  unknownTimeNotice: string | null;
  overviewCards: SolarReturnCard[];
  planetsCards: SolarReturnCard[];
  comparisonCards: SolarReturnCard[];
}

export interface SynastryAspectItem {
  id: string;
  person1PointKey: string;
  person1PointEs: string;
  person1PointGlyph: string;
  person2PointKey: string;
  person2PointEs: string;
  person2PointGlyph: string;
  aspectKey: string;
  aspectEs: string;
  aspectGlyph: string;
  exactAngle: number;
  orb: number;
  isPartile: boolean;
  nature: "harmonious" | "tense" | "conjunction";
  tier: "luminaries_angles" | "venus_mars" | "saturn_jupiter" | "transpersonal" | "mercury" | "nodes_chiron";
  priority: number;
}

export interface SynastryHouseOverlayItem {
  planetKey: string;
  planetEs: string;
  planetGlyph: string;
  signEs: string;
  targetHouse: number;
  category: "angular" | "intimate" | "routine" | "complementary";
}

export interface CompositeMidpointPlanet {
  key: string;
  nameEs: string;
  glyph: string;
  longitude: number;
  signKey: string;
  signEs: string;
  signGlyph: string;
  element: ElementKey;
  degree: number;
  minute: number;
  formatted: string;
  house: number | null;
}

export interface CompositeMidpointChart {
  planets: CompositeMidpointPlanet[];
  ascendant: { longitude: number; signKey: string; signEs: string; signGlyph: string; formatted: string } | null;
  midheaven: { longitude: number; signKey: string; signEs: string; signGlyph: string; formatted: string } | null;
  aspects: AspectItem[];
  elementTotals: Record<ElementKey, number>;
  dominantElement: ElementKey;
}

export interface SynastryData {
  personA: RawChartData;
  personB: RawChartData;
  interAspects: SynastryAspectItem[];
  nodesAndChironAspects: SynastryAspectItem[];
  dominantElementA: ElementKey;
  dominantElementB: ElementKey;
  missingElementsA: ElementKey[];
  missingElementsB: ElementKey[];
  complementaryElements: { element: ElementKey; lacksPersonName: string; providesPersonName: string }[];
  harmonyCounts: { conjunction: number; harmonious: number; tense: number };
  houseOverlaysAInB: SynastryHouseOverlayItem[];
  houseOverlaysBInA: SynastryHouseOverlayItem[];
  compositeChart: CompositeMidpointChart;
}

export interface SynastryAnalysisData {
  personAName: string;
  personBName: string;
  affinityCards: SolarReturnCard[];
  aspectCards: SolarReturnCard[];
  housesCards: SolarReturnCard[];
  nodesCards: SolarReturnCard[];
  chironCards: SolarReturnCard[];
}

export interface TransitAspectItem {
  id: string;
  transitPointKey: string;
  transitPointEs: string;
  transitPointGlyph: string;
  transitSignEs: string;
  transitRetrograde: boolean;
  transitTier: "transpersonal" | "social" | "personal";
  transitInNatalHouse: number | null;
  natalPointKey: string;
  natalPointEs: string;
  natalPointGlyph: string;
  natalHouse: number | null;
  aspectKey: string;
  aspectEs: string;
  aspectGlyph: string;
  exactAngle: number;
  orb: number;
  isPartile: boolean;
  movement: "A" | "S";
  nature: "harmonious" | "tense" | "conjunction";
  priority: number;
}

export interface TransitHouseItem {
  planetKey: string;
  planetEs: string;
  planetGlyph: string;
  signKey: string;
  signEs: string;
  formatted: string;
  retrograde: boolean;
  tier: "transpersonal" | "social" | "personal";
  natalHouse: number | null;
}

export interface TransitsData {
  targetDate: string;
  targetTime: string;
  isLiveNow: boolean;
  natalChart: RawChartData;
  skyChart: RawChartData;
  transitAspects: TransitAspectItem[];
  transitsInHouses: TransitHouseItem[];
  harmonyCounts: { conjunction: number; harmonious: number; tense: number };
}

export interface TransitsAnalysisData {
  personName: string;
  targetDateLabel: string;
  housesAvailable: boolean;
  majorTransitsCards: SolarReturnCard[];
  personalTransitsCards: SolarReturnCard[];
  housesActivatedCards: SolarReturnCard[];
}

export interface CompositeSolarReturnData {
  targetYear: number;
  srA: RawChartData;
  srB: RawChartData;
  interSynastry: SynastryData;
}

export interface CompositeSolarReturnAnalysisData {
  targetYear: number;
  personAName: string;
  personBName: string;
  climateCards: SolarReturnCard[];
  aspectsCards: SolarReturnCard[];
  natalBridgeCards: SolarReturnCard[];
}

export interface ChartAnalysisData {
  chartType?: ChartTypeKey;
  housesAvailable: boolean;
  unknownTimeNotice: string | null;
  cuspOrbDeg: number;
  cuspRuleMode: CuspRuleMode;
  relevanceStats: {
    evaluatedRules: number;
    matchedCount: number;
    filteredOutCount: number;
  };
  ascendantCard: CuratedAscendantCard | null;
  planetsInHouses: CuratedPlacementCard[];
  planetsInSigns: CuratedSignCard[];
  aspectsAnalysis: CuratedAspectCard[];
  housesBySignAnalogy: CuratedHouseCuspCard[];
  interceptedAxesCards: CuratedInterceptedCard[];
  interceptedNotice: string;
  solarReturnAnalysis?: SolarReturnAnalysisData | null;
  synastryAnalysis?: SynastryAnalysisData | null;
  transitsAnalysis?: TransitsAnalysisData | null;
  compositeSolarReturnAnalysis?: CompositeSolarReturnAnalysisData | null;
}
