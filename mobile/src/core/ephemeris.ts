import * as Astronomy from "astronomy-engine";
import chironTableRaw from "../knowledge/ephe/chiron_1920_2050.json";
import {
  AspectItem,
  BalanceCell,
  BirthProfileInput,
  ChartTypeKey,
  CompositeMidpointChart,
  CompositeMidpointPlanet,
  CompositeSolarReturnData,
  ElementKey,
  HouseCusp,
  HouseSystemCode,
  ModalityKey,
  PlanetPosition,
  RawChartData,
  SolarReturnCrossAspect,
  SolarReturnOptions,
  SolarReturnOverlay,
  SolarReturnPlanetNatalLink,
  SolarReturnRepeatedAspect,
  SynastryAspectItem,
  SynastryData,
  SynastryHouseOverlayItem,
  TransitAspectItem,
  TransitHouseItem,
  TransitsData,
} from "../types/astrology";
import { formatCoordDms } from "./locations";
import { detectInterceptedAxes } from "./relevance";

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const CUSP_ORB_DEFAULT_DEG = 3.0;

interface ChironTable {
  jd_start: number;
  step_days: number;
  count: number;
  lon: number[];
  spd: number[];
}

const CHIRON_TABLE = chironTableRaw as ChironTable;

export const SIGNS_META: {
  key: string;
  es: string;
  abbr: string;
  glyph: string;
  element: ElementKey;
  modality: ModalityKey;
  rulerKey: string;
  rulerEs: string;
}[] = [
  { key: "aries", es: "Aries", abbr: "Ari", glyph: "♈", element: "fire", modality: "cardinal", rulerKey: "mars", rulerEs: "Marte" },
  { key: "taurus", es: "Tauro", abbr: "Tau", glyph: "♉", element: "earth", modality: "fixed", rulerKey: "venus", rulerEs: "Venus" },
  { key: "gemini", es: "Géminis", abbr: "Gem", glyph: "♊", element: "air", modality: "mutable", rulerKey: "mercury", rulerEs: "Mercurio" },
  { key: "cancer", es: "Cáncer", abbr: "Can", glyph: "♋", element: "water", modality: "cardinal", rulerKey: "moon", rulerEs: "La Luna" },
  { key: "leo", es: "Leo", abbr: "Leo", glyph: "♌", element: "fire", modality: "fixed", rulerKey: "sun", rulerEs: "El Sol" },
  { key: "virgo", es: "Virgo", abbr: "Vir", glyph: "♍", element: "earth", modality: "mutable", rulerKey: "mercury", rulerEs: "Mercurio" },
  { key: "libra", es: "Libra", abbr: "Lib", glyph: "♎", element: "air", modality: "cardinal", rulerKey: "venus", rulerEs: "Venus" },
  { key: "scorpio", es: "Escorpio", abbr: "Sco", glyph: "♏", element: "water", modality: "fixed", rulerKey: "pluto", rulerEs: "Plutón" },
  { key: "sagittarius", es: "Sagitario", abbr: "Sag", glyph: "♐", element: "fire", modality: "mutable", rulerKey: "jupiter", rulerEs: "Júpiter" },
  { key: "capricorn", es: "Capricornio", abbr: "Cap", glyph: "♑", element: "earth", modality: "cardinal", rulerKey: "saturn", rulerEs: "Saturno" },
  { key: "aquarius", es: "Acuario", abbr: "Aqu", glyph: "♒", element: "air", modality: "fixed", rulerKey: "uranus", rulerEs: "Urano" },
  { key: "pisces", es: "Piscis", abbr: "Pis", glyph: "♓", element: "water", modality: "mutable", rulerKey: "neptune", rulerEs: "Neptuno" },
];

export const HOUSE_SYSTEM_NAMES: Record<HouseSystemCode, string> = {
  P: "Placidus",
  W: "Signos Enteros (Whole Sign)",
  E: "Casas Iguales (Equal)",
};

const ASPECT_DEFS: {
  key: string;
  es: string;
  glyph: string;
  exact: number;
  maxOrb: number;
  nature: "harmonious" | "tense" | "conjunction" | "minor";
  major: boolean;
}[] = [
  { key: "conjunction", es: "Conjunción", glyph: "☌", exact: 0, maxOrb: 9.0, nature: "conjunction", major: true },
  { key: "opposition", es: "Oposición", glyph: "☍", exact: 180, maxOrb: 9.0, nature: "tense", major: true },
  { key: "trine", es: "Trígono", glyph: "△", exact: 120, maxOrb: 8.0, nature: "harmonious", major: true },
  { key: "square", es: "Cuadratura", glyph: "□", exact: 90, maxOrb: 8.0, nature: "tense", major: true },
  { key: "sextile", es: "Sextil", glyph: "✶", exact: 60, maxOrb: 6.0, nature: "harmonious", major: true },
  { key: "quincunx", es: "Quincuncio", glyph: "⚻", exact: 150, maxOrb: 3.0, nature: "minor", major: false },
  { key: "semisquare", es: "Semicuadratura", glyph: "∠", exact: 45, maxOrb: 2.5, nature: "minor", major: false },
  { key: "sesquiquadrate", es: "Sesquicuadratura", glyph: "⚼", exact: 135, maxOrb: 2.5, nature: "minor", major: false },
  { key: "quintile", es: "Quintil", glyph: "Q", exact: 72, maxOrb: 2.0, nature: "minor", major: false },
  { key: "biquintile", es: "Biquintil", glyph: "bQ", exact: 144, maxOrb: 2.0, nature: "minor", major: false },
];

const norm360 = (deg: number): number => ((deg % 360) + 360) % 360;

function shortestAngle(a: number, b: number): number {
  const diff = Math.abs(norm360(a - b));
  return diff > 180 ? 360 - diff : diff;
}

/**
 * Convierte fecha/hora local + zona horaria IANA a Date UTC de forma 100% offline
 * usando la base histórica IANA ICU nativa del dispositivo Android / JavaScript.
 */
export function resolveHistoricalLocalToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  ianaTimezone: string
): { utcDate: Date; offsetHours: number; offsetFormatted: string } {
  let guessMs = Date.UTC(year, month - 1, day, hour, minute, second);
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: ianaTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  for (let i = 0; i < 4; i++) {
    const partsArr = dtf.formatToParts(new Date(guessMs));
    const map: Record<string, number> = {};
    for (const p of partsArr) {
      if (p.type !== "literal") map[p.type] = Number(p.value);
    }
    const renderedAsUtc = Date.UTC(
      map.year,
      map.month - 1,
      map.day,
      map.hour === 24 ? 0 : map.hour,
      map.minute,
      map.second
    );
    guessMs += targetAsUtc - renderedAsUtc;
  }

  const offsetMinutes = Math.round((targetAsUtc - guessMs) / 60000);
  const offsetHours = offsetMinutes / 60;
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absMin = Math.abs(offsetMinutes);
  const oh = String(Math.floor(absMin / 60)).padStart(2, "0");
  const om = String(absMin % 60).padStart(2, "0");

  return {
    utcDate: new Date(guessMs),
    offsetHours,
    offsetFormatted: `UTC${sign}${oh}:${om}`,
  };
}

function dateToJulianDayUt(d: Date): number {
  return d.getTime() / 86400000 + 2440587.5;
}

/**
 * Interpolación cúbica de Hermite sobre la tabla Swiss Ephemeris de Quirón (error < 0.5").
 */
function calcChironOffline(jdUt: number): { lon: number; lat: number; speed: number } {
  const { jd_start, step_days, lon, spd } = CHIRON_TABLE;
  const pos = (jdUt - jd_start) / step_days;
  const idx = Math.max(0, Math.min(lon.length - 2, Math.floor(pos)));
  const u = Math.max(0, Math.min(1, pos - idx));

  const y0 = lon[idx];
  const y1 = lon[idx + 1];
  const m0 = spd[idx] * step_days;
  const m1 = spd[idx + 1] * step_days;

  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  const interpLon = norm360(h00 * y0 + h10 * m0 + h01 * y1 + h11 * m1);

  const dh00 = 6 * u2 - 6 * u;
  const dh10 = 3 * u2 - 4 * u + 1;
  const dh01 = -6 * u2 + 6 * u;
  const dh11 = 3 * u2 - 2 * u;
  const interpSpd = (dh00 * y0 + dh10 * m0 + dh01 * y1 + dh11 * m1) / step_days;

  return { lon: interpLon, lat: 0, speed: interpSpd };
}

function apparentEclipticOfDate(body: Astronomy.Body, t: Astronomy.AstroTime): { lon: number; lat: number } {
  if (body === Astronomy.Body.Sun) {
    const sp = Astronomy.SunPosition(t);
    return { lon: norm360(sp.elon), lat: sp.elat };
  }
  const vecEqj = body === Astronomy.Body.Moon ? Astronomy.GeoMoon(t) : Astronomy.GeoVector(body, t, true);
  const rotEqd = Astronomy.Rotation_EQJ_EQD(t);
  const eqd = Astronomy.RotateVector(rotEqd, vecEqj);
  const eps = Astronomy.e_tilt(t).tobl * DEG2RAD;
  const ce = Math.cos(eps);
  const se = Math.sin(eps);
  const ex = eqd.x;
  const ey = eqd.y * ce + eqd.z * se;
  const ez = -eqd.y * se + eqd.z * ce;
  return {
    lon: norm360(Math.atan2(ey, ex) * RAD2DEG),
    lat: Math.atan2(ez, Math.hypot(ex, ey)) * RAD2DEG,
  };
}

function moonEclipticVector(t: Astronomy.AstroTime): { x: number; y: number; z: number } {
  const vecEqj = Astronomy.GeoMoon(t);
  const eqd = Astronomy.RotateVector(Astronomy.Rotation_EQJ_EQD(t), vecEqj);
  const eps = Astronomy.e_tilt(t).tobl * DEG2RAD;
  const ce = Math.cos(eps);
  const se = Math.sin(eps);
  return {
    x: eqd.x,
    y: eqd.y * ce + eqd.z * se,
    z: -eqd.y * se + eqd.z * ce,
  };
}

function calcTrueNodeOffline(t: Astronomy.AstroTime): { lon: number; speed: number } {
  const dt = 1 / 1440; // 1 minuto
  const calcAt = (at: Astronomy.AstroTime): number => {
    const r0 = moonEclipticVector(at);
    const rM = moonEclipticVector(at.AddDays(-dt));
    const rP = moonEclipticVector(at.AddDays(dt));
    const vx = (rP.x - rM.x) / (2 * dt);
    const vy = (rP.y - rM.y) / (2 * dt);
    const vz = (rP.z - rM.z) / (2 * dt);
    const hx = r0.y * vz - r0.z * vy;
    const hy = r0.z * vx - r0.x * vz;
    return norm360(Math.atan2(hx, -hy) * RAD2DEG);
  };

  const lonNow = calcAt(t);
  const stepSpd = 1 / 24;
  const lonBefore = calcAt(t.AddDays(-stepSpd));
  const lonAfter = calcAt(t.AddDays(stepSpd));
  let diff = lonAfter - lonBefore;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return { lon: lonNow, speed: diff / (2 * stepSpd) };
}

function calcBodyPositionAndSpeed(body: Astronomy.Body, t: Astronomy.AstroTime): {
  lon: number;
  lat: number;
  speed: number;
} {
  const now = apparentEclipticOfDate(body, t);
  const dt = 1 / 48; // 30 minutos centrados para derivada limpia
  const bef = apparentEclipticOfDate(body, t.AddDays(-dt));
  const aft = apparentEclipticOfDate(body, t.AddDays(dt));
  let diff = aft.lon - bef.lon;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return { lon: now.lon, lat: now.lat, speed: diff / (2 * dt) };
}

function calculateHousesOffline(
  t: Astronomy.AstroTime,
  latDeg: number,
  lonDeg: number,
  system: HouseSystemCode
): { cusps: number[]; siderealTime: string } {
  const eps = Astronomy.e_tilt(t).tobl * DEG2RAD;
  const gstHours = Astronomy.SiderealTime(t);
  const armcDeg = norm360(gstHours * 15 + lonDeg);
  const ramc = armcDeg * DEG2RAD;
  const phi = latDeg * DEG2RAD;

  const stSec = Math.round((armcDeg / 15) * 3600) % 86400;
  const stH = String(Math.floor(stSec / 3600)).padStart(2, "0");
  const stM = String(Math.floor((stSec % 3600) / 60)).padStart(2, "0");
  const stS = String(stSec % 60).padStart(2, "0");
  const siderealTime = `${stH}:${stM}:${stS}`;

  const mc = norm360(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * RAD2DEG);
  const ac = norm360(
    Math.atan2(Math.cos(ramc), -(Math.sin(eps) * Math.tan(phi) + Math.cos(eps) * Math.sin(ramc))) * RAD2DEG
  );

  if (system === "W") {
    const start = Math.floor(ac / 30) * 30;
    return {
      siderealTime,
      cusps: Array.from({ length: 12 }, (_, i) => norm360(start + i * 30)),
    };
  }
  if (system === "E") {
    return {
      siderealTime,
      cusps: Array.from({ length: 12 }, (_, i) => norm360(ac + i * 30)),
    };
  }

  // Placidus exacto por iteración de punto fijo sobre semiarcos diurno/nocturno
  const solveUpper = (fracDsa: number, initOffset: number): number => {
    let lam = norm360(mc + initOffset);
    for (let iter = 0; iter < 30; iter++) {
      const sinDec = Math.sin(eps) * Math.sin(lam * DEG2RAD);
      const tanDec = sinDec / Math.sqrt(Math.max(1e-12, 1 - sinDec * sinDec));
      const dsa = Math.acos(Math.max(-0.999999, Math.min(0.999999, -Math.tan(phi) * tanDec))) * RAD2DEG;
      const targetRa = norm360(armcDeg + fracDsa * dsa) * DEG2RAD;
      const next = norm360(Math.atan2(Math.sin(targetRa), Math.cos(targetRa) * Math.cos(eps)) * RAD2DEG);
      if (shortestAngle(next, lam) < 1e-7) return next;
      lam = next;
    }
    return lam;
  };

  const solveLowerAfterAc = (fracNsaBeforeIc: number): number => {
    let lam = norm360(ac + (1 - fracNsaBeforeIc) * 90);
    for (let iter = 0; iter < 30; iter++) {
      const sinDec = Math.sin(eps) * Math.sin(lam * DEG2RAD);
      const tanDec = sinDec / Math.sqrt(Math.max(1e-12, 1 - sinDec * sinDec));
      const dsa = Math.acos(Math.max(-0.999999, Math.min(0.999999, -Math.tan(phi) * tanDec))) * RAD2DEG;
      const nsa = 180 - dsa;
      const targetRa = norm360(armcDeg + 180 - fracNsaBeforeIc * nsa) * DEG2RAD;
      const next = norm360(Math.atan2(Math.sin(targetRa), Math.cos(targetRa) * Math.cos(eps)) * RAD2DEG);
      if (shortestAngle(next, lam) < 1e-7) return next;
      lam = next;
    }
    return lam;
  };

  const c11 = solveUpper(1 / 3, 30);
  const c12 = solveUpper(2 / 3, 60);
  const c2 = solveLowerAfterAc(2 / 3);
  const c3 = solveLowerAfterAc(1 / 3);

  return {
    siderealTime,
    cusps: [
      ac,
      c2,
      c3,
      norm360(mc + 180),
      norm360(c11 + 180),
      norm360(c12 + 180),
      norm360(ac + 180),
      norm360(c2 + 180),
      norm360(c3 + 180),
      mc,
      c11,
      c12,
    ],
  };
}

function lonToDms(lon: number): { signIdx: number; deg: number; min: number; sec: number } {
  const n = norm360(lon);
  let signIdx = Math.floor(n / 30);
  let totalSec = Math.round((n - signIdx * 30) * 3600);
  if (totalSec === 30 * 3600) {
    signIdx = (signIdx + 1) % 12;
    totalSec = 0;
  }
  const deg = Math.floor(totalSec / 3600);
  const min = Math.floor((totalSec % 3600) / 60);
  const sec = totalSec % 60;
  return { signIdx, deg, min, sec };
}

function lonToDmRounded(lon: number): { signIdx: number; deg: number; min: number } {
  const n = norm360(lon);
  let signIdx = Math.floor(n / 30);
  let totalMin = Math.round((n - signIdx * 30) * 60);
  if (totalMin === 30 * 60) {
    signIdx = (signIdx + 1) % 12;
    totalMin = 0;
  }
  return { signIdx, deg: Math.floor(totalMin / 60), min: totalMin % 60 };
}

function findHouseForLongitude(lon: number, cusps: number[]): { house: number; nextHouse: number; distToNext: number } {
  const p = norm360(lon);
  for (let i = 0; i < 12; i++) {
    const start = norm360(cusps[i]);
    const end = norm360(cusps[(i + 1) % 12]);
    const span = norm360(end - start);
    const offset = norm360(p - start);
    if (offset < span || (i === 11 && Math.abs(offset - span) < 1e-9)) {
      return {
        house: i + 1,
        nextHouse: ((i + 1) % 12) + 1,
        distToNext: span - offset,
      };
    }
  }
  return { house: 1, nextHouse: 2, distToNext: 30 };
}

export function calculateOfflineRawChart(input: BirthProfileInput): RawChartData {
  const [yy, mo, dd] = input.birthDate.split("-").map(Number);
  const effectiveTimeStr = input.unknownTime ? "12:00" : input.birthTime || "12:00";
  const [hh, mm] = effectiveTimeStr.split(":").map(Number);

  const { utcDate, offsetFormatted } = resolveHistoricalLocalToUtc(
    yy,
    mo,
    dd,
    hh,
    mm || 0,
    0,
    input.timezone
  );

  return buildChartAtUtcDate({
    fullName: input.fullName,
    displayDate: input.birthDate,
    birthTimeInput: input.birthTime,
    effectiveLocalTime: effectiveTimeStr,
    unknownTime: input.unknownTime,
    utcDate,
    offsetFormatted,
    locationName: input.locationName,
    latitude: input.latitude,
    longitude: input.longitude,
    timezone: input.timezone,
    houseSystem: input.houseSystem,
    chartType: "natal",
  });
}

interface BuildChartAtUtcParams {
  fullName: string;
  displayDate: string;
  birthTimeInput: string;
  effectiveLocalTime: string;
  unknownTime: boolean;
  utcDate: Date;
  offsetFormatted: string;
  locationName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  houseSystem: HouseSystemCode;
  chartType: ChartTypeKey;
  extraWarnings?: string[];
  solarReturn?: SolarReturnOverlay | null;
}

function buildChartAtUtcDate(params: BuildChartAtUtcParams): RawChartData {
  const { utcDate, offsetFormatted, effectiveLocalTime } = params;
  const input = {
    fullName: params.fullName,
    birthDate: params.displayDate,
    birthTime: params.birthTimeInput,
    unknownTime: params.unknownTime,
    locationName: params.locationName,
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: params.timezone,
    houseSystem: params.houseSystem,
  };
  const effectiveTimeStr = effectiveLocalTime;
  const astroTime = Astronomy.MakeTime(utcDate);
  const jdUt = dateToJulianDayUt(utcDate);

  // 1. Casas (solo cuando se conoce la hora exacta de nacimiento)
  let houses: HouseCusp[] = [];
  let siderealTime: string | null = null;
  let cuspsRaw: number[] = [];

  if (!input.unknownTime) {
    const hCalc = calculateHousesOffline(astroTime, input.latitude, input.longitude, input.houseSystem);
    siderealTime = hCalc.siderealTime;
    cuspsRaw = hCalc.cusps;
    const angleLabels: Record<number, string> = { 1: "AC", 4: "IC", 7: "DC", 10: "MC" };

    houses = cuspsRaw.map((cLon, idx) => {
      const houseNum = idx + 1;
      const { sec } = lonToDms(cLon);
      const { signIdx, deg, min } = lonToDmRounded(cLon);
      const sInfo = SIGNS_META[signIdx];
      return {
        house: houseNum,
        label: angleLabels[houseNum] || String(houseNum),
        longitude: Number(cLon.toFixed(6)),
        signKey: sInfo.key,
        signEs: sInfo.es,
        signAbbr: sInfo.abbr,
        signGlyph: sInfo.glyph,
        rulerKey: sInfo.rulerKey,
        rulerEs: sInfo.rulerEs,
        degree: deg,
        minute: min,
        second: sec,
        formatted: `${String(deg).padStart(2, " ")}° ${sInfo.abbr} ${String(min).padStart(2, "0")}'`,
      };
    });
  }

  // 2. Los 12 cuerpos celestes
  const bodySpecs: { key: string; nameEs: string; glyph: string; astroBody?: Astronomy.Body }[] = [
    { key: "sun", nameEs: "Sol", glyph: "☉", astroBody: Astronomy.Body.Sun },
    { key: "moon", nameEs: "Luna", glyph: "☽", astroBody: Astronomy.Body.Moon },
    { key: "mercury", nameEs: "Mercurio", glyph: "☿", astroBody: Astronomy.Body.Mercury },
    { key: "venus", nameEs: "Venus", glyph: "♀", astroBody: Astronomy.Body.Venus },
    { key: "mars", nameEs: "Marte", glyph: "♂", astroBody: Astronomy.Body.Mars },
    { key: "jupiter", nameEs: "Júpiter", glyph: "♃", astroBody: Astronomy.Body.Jupiter },
    { key: "saturn", nameEs: "Saturno", glyph: "♄", astroBody: Astronomy.Body.Saturn },
    { key: "uranus", nameEs: "Urano", glyph: "♅", astroBody: Astronomy.Body.Uranus },
    { key: "neptune", nameEs: "Neptuno", glyph: "♆", astroBody: Astronomy.Body.Neptune },
    { key: "pluto", nameEs: "Plutón", glyph: "♇", astroBody: Astronomy.Body.Pluto },
    { key: "true_node", nameEs: "Nodo Norte", glyph: "☊" },
    { key: "chiron", nameEs: "Quirón", glyph: "⚷" },
  ];

  const planets: PlanetPosition[] = bodySpecs.map((spec) => {
    let lon = 0;
    let lat = 0;
    let speed = 0;
    if (spec.astroBody !== undefined) {
      const res = calcBodyPositionAndSpeed(spec.astroBody, astroTime);
      lon = res.lon;
      lat = res.lat;
      speed = res.speed;
    } else if (spec.key === "true_node") {
      const res = calcTrueNodeOffline(astroTime);
      lon = res.lon;
      speed = res.speed;
    } else {
      const res = calcChironOffline(jdUt);
      lon = res.lon;
      lat = res.lat;
      speed = res.speed;
    }

    const isRetro = speed < 0;
    const dispRetro = isRetro && spec.key !== "true_node";
    const { signIdx, deg, min, sec } = lonToDms(lon);
    const sInfo = SIGNS_META[signIdx];

    let mathHouse: number | null = null;
    let nextHouse: number | null = null;
    let distNext: number | null = null;
    let inOrb3 = false;

    if (!input.unknownTime && cuspsRaw.length === 12) {
      const hMatch = findHouseForLongitude(lon, cuspsRaw);
      mathHouse = hMatch.house;
      nextHouse = hMatch.nextHouse;
      distNext = Number(hMatch.distToNext.toFixed(2));
      inOrb3 = hMatch.distToNext <= CUSP_ORB_DEFAULT_DEG;
    }

    const rxSuffix = dispRetro ? " r" : "";
    return {
      key: spec.key,
      nameEs: spec.nameEs,
      glyph: spec.glyph,
      longitude: Number(lon.toFixed(6)),
      latitude: Number(lat.toFixed(6)),
      speed: Number(speed.toFixed(6)),
      retrograde: isRetro,
      displayRetrograde: dispRetro,
      signKey: sInfo.key,
      signEs: sInfo.es,
      signAbbr: sInfo.abbr,
      signGlyph: sInfo.glyph,
      element: sInfo.element,
      modality: sInfo.modality,
      degree: deg,
      minute: min,
      second: sec,
      formatted: `${String(deg).padStart(2, " ")}° ${sInfo.abbr} ${String(min).padStart(2, "0")}'${String(sec).padStart(
        2,
        "0"
      )}"${rxSuffix}`,
      moonUncertaintyDeg: input.unknownTime && spec.key === "moon" ? Number((Math.abs(speed) * 0.5).toFixed(1)) : undefined,
      mathematicalHouse: mathHouse,
      nextHouse,
      distanceToNextCusp: distNext,
      inCuspOrb3Deg: inOrb3,
    };
  });

  // 3. Matriz de Elementos x Modalidades
  const elements: ElementKey[] = ["fire", "earth", "air", "water"];
  const modalities: ModalityKey[] = ["cardinal", "fixed", "mutable"];
  const matrix = {} as Record<ElementKey, Record<ModalityKey, BalanceCell>>;
  const elementTotals: Record<ElementKey, number> = { fire: 0, earth: 0, air: 0, water: 0 };
  const modalityTotals: Record<ModalityKey, number> = { cardinal: 0, fixed: 0, mutable: 0 };

  for (const el of elements) {
    matrix[el] = {
      cardinal: { items: [], glyphs: [], count: 0 },
      fixed: { items: [], glyphs: [], count: 0 },
      mutable: { items: [], glyphs: [], count: 0 },
    };
  }

  for (const p of planets) {
    const cell = matrix[p.element][p.modality];
    cell.items.push(p.nameEs);
    cell.glyphs.push(p.glyph);
    cell.count += 1;
    elementTotals[p.element] += 1;
    modalityTotals[p.modality] += 1;
  }

  if (!input.unknownTime && houses.length === 12) {
    for (const [hObj, tag] of [
      [houses[0], "AC"],
      [houses[9], "MC"],
    ] as const) {
      const sInfo = SIGNS_META.find((s) => s.key === hObj.signKey)!;
      const cell = matrix[sInfo.element][sInfo.modality];
      cell.items.push(tag);
      cell.glyphs.push(tag);
      cell.count += 1;
      elementTotals[sInfo.element] += 1;
      modalityTotals[sInfo.modality] += 1;
    }
  }

  // 4. Aspectos (con marca timeSensitive para aspectos lunares si hora desconocida)
  const points: { key: string; es: string; glyph: string; lon: number; spd: number; isBody: boolean }[] = planets.map(
    (p) => ({
      key: p.key,
      es: p.nameEs,
      glyph: p.glyph,
      lon: p.longitude,
      spd: p.speed,
      isBody: true,
    })
  );

  if (!input.unknownTime && houses.length === 12) {
    points.push({ key: "ac", es: "Ascendente", glyph: "AC", lon: houses[0].longitude, spd: 0, isBody: false });
    points.push({ key: "mc", es: "Medio Cielo", glyph: "MC", lon: houses[9].longitude, spd: 0, isBody: false });
  }

  const aspects: AspectItem[] = [];
  const dtDays = 1 / 1440;

  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const p1 = points[i];
      const p2 = points[j];
      if (!p1.isBody && !p2.isBody) continue;
      const angNow = shortestAngle(p1.lon, p2.lon);

      for (const def of ASPECT_DEFS) {
        let effOrb = def.maxOrb;
        if (!p2.isBody && !def.major) effOrb = 1.5;
        if (p1.key === "true_node" || p1.key === "chiron" || p2.key === "true_node" || p2.key === "chiron") {
          effOrb = Math.min(effOrb, def.major ? 6.0 : 1.5);
        }
        const signedOrb = angNow - def.exact;
        const orb = Math.abs(signedOrb);
        if (orb <= effOrb) {
          const angNext = shortestAngle(p1.lon + p1.spd * dtDays, p2.lon + p2.spd * dtDays);
          const movement = Math.abs(angNext - def.exact) < orb ? "A" : "S";
          const roundedOrb = Number(orb.toFixed(2));
          aspects.push({
            point1Key: p1.key,
            point1Es: p1.es,
            point1Glyph: p1.glyph,
            point2Key: p2.key,
            point2Es: p2.es,
            point2Glyph: p2.glyph,
            aspectKey: def.key,
            aspectEs: def.es,
            glyph: def.glyph,
            exactAngle: def.exact,
            actualAngle: Number(angNow.toFixed(4)),
            orb: roundedOrb,
            signedOrb: Number(signedOrb.toFixed(2)),
            isPartile: roundedOrb < 1.0,
            movement,
            nature: def.nature,
            major: def.major,
            timeSensitive: input.unknownTime && (p1.key === "moon" || p2.key === "moon"),
          });
        }
      }
    }
  }

  // 5. Advertencias explícitas para Hora Desconocida
  const warnings: string[] = [];
  const moonP = planets.find((p) => p.key === "moon")!;
  if (input.unknownTime) {
    warnings.push(
      `Hora de nacimiento desconocida: posiciones calculadas para las 12:00 hs locales (${offsetFormatted}).`
    );
    warnings.push(
      "Se omiten las 12 Casas, el Ascendente (AC) y el Medio Cielo (MC) para evitar interpretaciones erróneas."
    );
    warnings.push(
      `La Luna (${moonP.signEs}) recorre ±${moonP.moonUncertaintyDeg ?? 6.5}° entre las 00:00 y las 23:59; sus aspectos pueden variar según la hora real.`
    );
  }

  if (params.extraWarnings && params.extraWarnings.length) {
    warnings.push(...params.extraWarnings);
  }

  return {
    metadata: {
      fullName: input.fullName.trim() || "Consultante",
      birthDate: input.birthDate,
      birthTimeInput: input.birthTime,
      unknownTime: input.unknownTime,
      effectiveLocalTime: effectiveTimeStr,
      utcDateTime: utcDate.toISOString().replace("T", " ").slice(0, 19) + " UTC",
      utcOffset: offsetFormatted,
      siderealTime,
      houseSystem: input.houseSystem,
      houseSystemEs: HOUSE_SYSTEM_NAMES[input.houseSystem],
      sunSignEs: planets[0].signEs,
      moonSignEs: moonP.signEs,
      ascendantSignEs: houses.length ? houses[0].signEs : null,
      locationName: input.locationName,
      latitude: input.latitude,
      longitude: input.longitude,
      latitudeDms: formatCoordDms(input.latitude, true),
      longitudeDms: formatCoordDms(input.longitude, false),
      timezone: input.timezone,
      warnings,
    },
    planets,
    houses,
    interceptedAxes: detectInterceptedAxes(houses),
    aspects,
    elementModalityMatrix: matrix,
    elementTotals,
    modalityTotals,
    chartType: params.chartType,
    solarReturn: params.solarReturn ?? null,
  };
}

function utcDateToLocalParts(
  utcDate: Date,
  timeZone: string
): { localDate: string; localTime: string; localTimeSeconds: string; offsetFormatted: string } {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(utcDate);
    const get = (type: string) => parts.find((p) => p.type === type)?.value || "00";
    const y = Number(get("year"));
    const mo = Number(get("month"));
    const d = Number(get("day"));
    const h = Number(get("hour")) % 24;
    const mi = Number(get("minute"));
    const s = Number(get("second"));

    const localAsUtc = Date.UTC(y, mo - 1, d, h, mi, s);
    const offsetMin = Math.round((localAsUtc - utcDate.getTime()) / 60000);
    const sign = offsetMin >= 0 ? "+" : "-";
    const absMin = Math.abs(offsetMin);
    const oh = String(Math.floor(absMin / 60)).padStart(2, "0");
    const om = String(absMin % 60).padStart(2, "0");

    return {
      localDate: `${String(y).padStart(4, "0")}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      localTime: `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}`,
      localTimeSeconds: `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
      offsetFormatted: `UTC${sign}${oh}:${om}`,
    };
  } catch {
    const iso = utcDate.toISOString();
    return {
      localDate: iso.slice(0, 10),
      localTime: iso.slice(11, 16),
      localTimeSeconds: iso.slice(11, 19),
      offsetFormatted: "UTC+00:00",
    };
  }
}

/**
 * Resuelve por Newton-Raphson el instante UTC exacto en que el Sol aparente geocéntrico
 * vuelve a ocupar la misma longitud eclíptica tropical exacta del Sol natal (< 0.001").
 */
function findSolarReturnUtc(
  natalSunLon: number,
  targetYear: number,
  birthMonth: number,
  birthDay: number
): Date {
  let ms = Date.UTC(targetYear, birthMonth - 1, birthDay, 12, 0, 0);
  for (let i = 0; i < 12; i++) {
    const t = Astronomy.MakeTime(new Date(ms));
    const curLon = apparentEclipticOfDate(Astronomy.Body.Sun, t).lon;
    let diff = natalSunLon - curLon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    if (Math.abs(diff) < 1e-7) break;
    const spd = calcBodyPositionAndSpeed(Astronomy.Body.Sun, t).speed;
    ms += (diff / spd) * 86400000;
  }
  return new Date(Math.round(ms / 1000) * 1000);
}

/**
 * Calcula la carta completa de Revolución Solar para un año objetivo y una ubicación opcional
 * (por defecto la ciudad natal), junto con la superposición y contactos estrechos con la Carta Natal.
 */
export function calculateOfflineSolarReturnChart(
  natalInput: BirthProfileInput,
  options: SolarReturnOptions
): { natalChart: RawChartData; solarReturnChart: RawChartData } {
  const natalChart = calculateOfflineRawChart(natalInput);
  const [birthY, birthMo, birthDay] = natalInput.birthDate.split("-").map(Number);
  const effectiveBirthTime = natalInput.unknownTime ? "12:00" : natalInput.birthTime || "12:00";
  const [bh, bm] = effectiveBirthTime.split(":").map(Number);

  const { utcDate: natalUtc } = resolveHistoricalLocalToUtc(
    birthY,
    birthMo,
    birthDay,
    bh,
    bm || 0,
    0,
    natalInput.timezone
  );
  const natalSunLonExact = apparentEclipticOfDate(Astronomy.Body.Sun, Astronomy.MakeTime(natalUtc)).lon;

  const targetYear = Math.max(1920, Math.min(2050, Math.round(options.targetYear)));
  const srUtcDate = findSolarReturnUtc(natalSunLonExact, targetYear, birthMo, birthDay);

  const srLocationName = options.locationName?.trim() || natalInput.locationName;
  const srLat = options.latitude ?? natalInput.latitude;
  const srLon = options.longitude ?? natalInput.longitude;
  const srTz = options.timezone || natalInput.timezone;

  const localParts = utcDateToLocalParts(srUtcDate, srTz);

  const extraWarnings: string[] = [];
  if (natalInput.unknownTime) {
    extraWarnings.push(
      "Al desconocerse la hora natal exacta, el grado exacto del Sol natal varía ~±0.5° (±12 hs en el retorno), por lo que se omiten Ascendente y Casas de la Revolución Solar."
    );
  }

  const srBaseChart = buildChartAtUtcDate({
    fullName: natalInput.fullName,
    displayDate: localParts.localDate,
    birthTimeInput: localParts.localTime,
    effectiveLocalTime: localParts.localTime,
    unknownTime: natalInput.unknownTime,
    utcDate: srUtcDate,
    offsetFormatted: localParts.offsetFormatted,
    locationName: srLocationName,
    latitude: srLat,
    longitude: srLon,
    timezone: srTz,
    houseSystem: natalInput.houseSystem,
    chartType: "solar_return",
    extraWarnings,
  });

  // Regla de cúspide de 3° en Revolución Solar: si un planeta está a <= 3.0° de la cúspide siguiente,
  // pertenece directamente a esa única casa siguiente para toda la carta (tabla, inspector, lectura e IA).
  if (!natalInput.unknownTime && srBaseChart.houses.length === 12) {
    for (const p of srBaseChart.planets) {
      if (p.inCuspOrb3Deg && p.nextHouse) {
        p.mathematicalHouse = p.nextHouse;
        p.nextHouse = (p.mathematicalHouse % 12) + 1;
        p.inCuspOrb3Deg = false;
        p.distanceToNextCusp = null;
      }
    }
  }

  // Superposición RS vs. Carta Natal (Volguine, Curso RS 2–8, Roverano)
  const natalCuspsRaw = natalChart.houses.map((h) => h.longitude);
  const srCuspsRaw = srBaseChart.houses.map((h) => h.longitude);

  const resolveNatalHouse3Deg = (lon: number): number => {
    const r = findHouseForLongitude(lon, natalCuspsRaw);
    return r.distToNext <= 3.0 ? r.nextHouse : r.house;
  };

  let ascInNatalHouse: number | null = null;
  let mcInNatalHouse: number | null = null;
  let ascModality: ModalityKey | null = null;
  let mcModality: ModalityKey | null = null;
  let ascElement: ElementKey | null = null;
  let leoCuspHouse: number | null = null;
  const houseOverlays: { srHouse: number; srSignEs: string; natalHouse: number }[] = [];

  if (!natalInput.unknownTime && srBaseChart.houses.length === 12 && natalCuspsRaw.length === 12) {
    ascInNatalHouse = resolveNatalHouse3Deg(srBaseChart.houses[0].longitude);
    mcInNatalHouse = resolveNatalHouse3Deg(srBaseChart.houses[9].longitude);
    const ascSignMeta = SIGNS_META.find((s) => s.key === srBaseChart.houses[0].signKey);
    const mcSignMeta = SIGNS_META.find((s) => s.key === srBaseChart.houses[9].signKey);
    ascModality = ascSignMeta?.modality ?? null;
    ascElement = ascSignMeta?.element ?? null;
    mcModality = mcSignMeta?.modality ?? null;

    const leoHouseObj = srBaseChart.houses.find((h) => h.signKey === "leo");
    leoCuspHouse = leoHouseObj ? leoHouseObj.house : null;

    for (const h of srBaseChart.houses) {
      houseOverlays.push({
        srHouse: h.house,
        srSignEs: h.signEs,
        natalHouse: resolveNatalHouse3Deg(h.longitude),
      });
    }
  }

  // Planetas Angulares (en Casas 1, 4, 7, 10 o a <= 5° de un ángulo desde casas cadentes)
  const angularPlanets: SolarReturnOverlay["angularPlanets"] = [];
  if (!natalInput.unknownTime && srCuspsRaw.length === 12) {
    const angles = [
      { house: 1, label: "Ascendente (Casa 1)", lon: srCuspsRaw[0] },
      { house: 4, label: "Fondo del Cielo (Casa 4)", lon: srCuspsRaw[3] },
      { house: 7, label: "Descendente (Casa 7)", lon: srCuspsRaw[6] },
      { house: 10, label: "Medio Cielo (Casa 10)", lon: srCuspsRaw[9] },
    ];
    for (const p of srBaseChart.planets) {
      if (p.key === "true_node" || p.key === "chiron") continue;
      let matchedAngle: { label: string; orb: number } | null = null;
      for (const ang of angles) {
        const orb = shortestAngle(p.longitude, ang.lon);
        if (orb <= 5.0) {
          matchedAngle = { label: ang.label, orb: Number(orb.toFixed(1)) };
          break;
        }
      }
      if (matchedAngle) {
        angularPlanets.push({
          planetKey: p.key,
          planetEs: p.nameEs,
          house: p.mathematicalHouse || 1,
          angleLabel: matchedAngle.label,
          orbToAngle: matchedAngle.orb,
        });
      } else if (p.mathematicalHouse && [1, 4, 7, 10].includes(p.mathematicalHouse)) {
        const angObj = angles.find((a) => a.house === p.mathematicalHouse)!;
        angularPlanets.push({
          planetKey: p.key,
          planetEs: p.nameEs,
          house: p.mathematicalHouse,
          angleLabel: angObj.label,
          orbToAngle: null,
        });
      }
    }
  }

  // Planetas personales retrógrados (Mercurio, Venus, Marte)
  const retrogradePersonal = srBaseChart.planets
    .filter((p) => ["mercury", "venus", "mars"].includes(p.key) && p.retrograde)
    .map((p) => ({ planetKey: p.key, planetEs: p.nameEs, house: p.mathematicalHouse }));

  // Puntos en Grado 0° o Grado 29° (planetas y ángulos principales)
  const degree0Points: { label: string; signEs: string }[] = [];
  const degree29Points: { label: string; signEs: string }[] = [];
  for (const p of srBaseChart.planets) {
    if (p.key === "true_node" || p.key === "chiron") continue;
    if (p.degree === 0) degree0Points.push({ label: p.nameEs, signEs: p.signEs });
    if (p.degree === 29) degree29Points.push({ label: p.nameEs, signEs: p.signEs });
  }
  if (!natalInput.unknownTime && srBaseChart.houses.length === 12) {
    for (const [idx, lbl] of [
      [0, "Ascendente"],
      [9, "Medio Cielo"],
    ] as const) {
      const h = srBaseChart.houses[idx];
      if (h.degree === 0) degree0Points.push({ label: lbl, signEs: h.signEs });
      if (h.degree === 29) degree29Points.push({ label: lbl, signEs: h.signEs });
    }
  }

  // Fase Lunar de la Revolución Solar
  const srSun = srBaseChart.planets[0];
  const srMoon = srBaseChart.planets[1];
  const elongation = norm360(srMoon.longitude - srSun.longitude);
  let lunarPhase: SolarReturnOverlay["lunarPhase"] = "waxing";
  if (elongation <= 12 || elongation >= 348) lunarPhase = "new_moon";
  else if (elongation >= 168 && elongation <= 192) lunarPhase = "full_moon";
  else if (elongation < 180) lunarPhase = "waxing";
  else lunarPhase = "waning";

  // Relación de Mercurio con el Sol (mismo signo, anterior o siguiente)
  const srMercury = srBaseChart.planets[2];
  const sunSignIdx = SIGNS_META.findIndex((s) => s.key === srSun.signKey);
  const mercSignIdx = SIGNS_META.findIndex((s) => s.key === srMercury.signKey);
  let mercurySunRelation: SolarReturnOverlay["mercurySunRelation"] = "same_sign";
  if ((mercSignIdx - sunSignIdx + 12) % 12 === 11) mercurySunRelation = "previous_sign";
  else if ((mercSignIdx - sunSignIdx + 12) % 12 === 1) mercurySunRelation = "next_sign";

  // Repeticiones con la Carta Natal
  const ascSignRepeated = Boolean(
    !natalInput.unknownTime &&
      srBaseChart.houses.length === 12 &&
      natalChart.houses.length === 12 &&
      srBaseChart.houses[0].signKey === natalChart.houses[0].signKey
  );
  const moonSignRepeated = srMoon.signKey === natalChart.planets[1].signKey;

  const planetRepetitions: SolarReturnOverlay["planetRepetitions"] = [];
  for (const srP of srBaseChart.planets) {
    if (["sun", "true_node", "chiron"].includes(srP.key)) continue;
    const natP = natalChart.planets.find((np) => np.key === srP.key);
    if (!natP) continue;
    const sameSign = srP.signKey === natP.signKey;
    const sameHouse = Boolean(srP.mathematicalHouse && natP.mathematicalHouse && srP.mathematicalHouse === natP.mathematicalHouse);
    if (sameSign || sameHouse) {
      planetRepetitions.push({
        planetKey: srP.key,
        planetEs: srP.nameEs,
        sameSign,
        sameHouse,
        signEs: srP.signEs,
        house: srP.mathematicalHouse,
      });
    }
  }

  // Vínculo natal de cada planeta (qué casa ocupa y qué casas rige en la Carta Natal y en la RS — Roverano / Volguine)
  const planetNatalLinks: SolarReturnPlanetNatalLink[] = [];
  for (const srP of srBaseChart.planets) {
    if (srP.key === "true_node" || srP.key === "chiron") continue;
    const natP = natalChart.planets.find((np) => np.key === srP.key);
    if (!natP) continue;
    const natalRuledHouses = !natalInput.unknownTime
      ? natalChart.houses.filter((h) => h.rulerKey === srP.key).map((h) => h.house)
      : [];
    const srRuledHouses = !natalInput.unknownTime
      ? srBaseChart.houses.filter((h) => h.rulerKey === srP.key).map((h) => h.house)
      : [];
    planetNatalLinks.push({
      planetKey: srP.key,
      planetEs: srP.nameEs,
      natalSignEs: natP.signEs,
      natalHouse: natP.mathematicalHouse,
      natalRuledHouses,
      srHouse: srP.mathematicalHouse,
      srRuledHouses,
    });
  }

  // Regente del año (regente del Ascendente Solar y su anclaje en la Carta Natal)
  let yearRulerKey: string | null = null;
  let yearRulerEs: string | null = null;
  let yearRulerSrSignEs: string | null = null;
  let yearRulerSrHouse: number | null = null;
  let yearRulerNatalHouse: number | null = null;
  let yearRulerNatalRuledHouses: number[] = [];

  if (!natalInput.unknownTime && srBaseChart.houses.length === 12) {
    const srAc = srBaseChart.houses[0];
    yearRulerKey = srAc.rulerKey;
    yearRulerEs = srAc.rulerEs;
    const rulerSrObj = srBaseChart.planets.find((p) => p.key === yearRulerKey);
    const rulerNatLink = planetNatalLinks.find((l) => l.planetKey === yearRulerKey);
    yearRulerSrSignEs = rulerSrObj?.signEs ?? null;
    yearRulerSrHouse = rulerSrObj?.mathematicalHouse ?? null;
    yearRulerNatalHouse = rulerNatLink?.natalHouse ?? null;
    yearRulerNatalRuledHouses = rulerNatLink?.natalRuledHouses ?? [];
  }

  // Repetición de aspectos natales dentro de la Revolución Solar (Curso RS 8)
  const repeatedNatalAspects: SolarReturnRepeatedAspect[] = [];
  const natMajorAsps = natalChart.aspects.filter(
    (a) =>
      a.major &&
      !["true_node", "chiron", "ac", "mc"].includes(a.point1Key) &&
      !["true_node", "chiron", "ac", "mc"].includes(a.point2Key)
  );
  const srMajorAsps = srBaseChart.aspects.filter(
    (a) =>
      a.major &&
      !["true_node", "chiron", "ac", "mc"].includes(a.point1Key) &&
      !["true_node", "chiron", "ac", "mc"].includes(a.point2Key)
  );
  for (const na of natMajorAsps) {
    const match = srMajorAsps.find(
      (sa) =>
        (sa.point1Key === na.point1Key && sa.point2Key === na.point2Key) ||
        (sa.point1Key === na.point2Key && sa.point2Key === na.point1Key)
    );
    if (match) {
      repeatedNatalAspects.push({
        point1Es: na.point1Es,
        point2Es: na.point2Es,
        natalAspectEs: na.aspectEs,
        srAspectEs: match.aspectEs,
        exactSameType: match.aspectKey === na.aspectKey,
      });
    }
  }

  // Contactos estrechos RS -> Natal (Curso RS 8 y Roverano: orbe <= 2° ángulos/cúspides RS con planetas natales, <= 4° planeta-planeta, <= 3° planetas RS a AC/MC natal)
  const crossAspects: SolarReturnCrossAspect[] = [];
  const majorDefs = ASPECT_DEFS.filter((d) => d.major);
  const natTargets = natalChart.planets.filter((p) => p.key !== "true_node" && p.key !== "chiron");
  const srBodies = srBaseChart.planets.filter((p) => p.key !== "sun" && p.key !== "true_node" && p.key !== "chiron");

  for (const srP of srBodies) {
    for (const natP of natTargets) {
      const ang = shortestAngle(srP.longitude, natP.longitude);
      for (const def of majorDefs) {
        const orb = Math.abs(ang - def.exact);
        if (orb <= 4.0) {
          const roundedOrb = Number(orb.toFixed(2));
          crossAspects.push({
            srPointKey: srP.key,
            srPointEs: `${srP.nameEs} RS`,
            srPointGlyph: srP.glyph,
            natalPointKey: natP.key,
            natalPointEs: `${natP.nameEs} natal`,
            natalPointGlyph: natP.glyph,
            aspectKey: def.key,
            aspectEs: def.es,
            aspectGlyph: def.glyph,
            orb: roundedOrb,
            isPartile: roundedOrb < 1.0,
            nature: def.nature as "harmonious" | "tense" | "conjunction",
            isCuspContact: false,
          });
        }
      }
    }
  }

  if (!natalInput.unknownTime && srBaseChart.houses.length === 12) {
    // Aspectos mayores del Ascendente RS y Medio Cielo RS a Planetas Natales (orbe <= 2°)
    const srAngles = [
      { key: "ac", es: "Ascendente RS", glyph: "AC", lon: srBaseChart.houses[0].longitude },
      { key: "mc", es: "Medio Cielo RS", glyph: "MC", lon: srBaseChart.houses[9].longitude },
    ];
    for (const angPt of srAngles) {
      for (const natP of natTargets) {
        const ang = shortestAngle(angPt.lon, natP.longitude);
        for (const def of majorDefs) {
          const orb = Math.abs(ang - def.exact);
          if (orb <= 2.0) {
            const roundedOrb = Number(orb.toFixed(2));
            crossAspects.push({
              srPointKey: angPt.key,
              srPointEs: angPt.es,
              srPointGlyph: angPt.glyph,
              natalPointKey: natP.key,
              natalPointEs: `${natP.nameEs} natal`,
              natalPointGlyph: natP.glyph,
              aspectKey: def.key,
              aspectEs: def.es,
              aspectGlyph: def.glyph,
              orb: roundedOrb,
              isPartile: roundedOrb < 1.0,
              nature: def.nature as "harmonious" | "tense" | "conjunction",
              isCuspContact: true,
            });
          }
        }
      }
    }

    // Planetas RS tocando por conjunción el Ascendente o Medio Cielo Natal (orbe <= 3°)
    if (natalChart.houses.length === 12) {
      const natAngles = [
        { key: "ac", es: "Ascendente natal", glyph: "AC", lon: natalChart.houses[0].longitude },
        { key: "mc", es: "Medio Cielo natal", glyph: "MC", lon: natalChart.houses[9].longitude },
      ];
      for (const srP of srBodies) {
        for (const nAng of natAngles) {
          const orb = shortestAngle(srP.longitude, nAng.lon);
          if (orb <= 3.0) {
            const roundedOrb = Number(orb.toFixed(2));
            crossAspects.push({
              srPointKey: srP.key,
              srPointEs: `${srP.nameEs} RS`,
              srPointGlyph: srP.glyph,
              natalPointKey: nAng.key,
              natalPointEs: nAng.es,
              natalPointGlyph: nAng.glyph,
              aspectKey: "conjunction",
              aspectEs: "Conjunción",
              aspectGlyph: "☌",
              orb: roundedOrb,
              isPartile: roundedOrb < 1.0,
              nature: "conjunction",
              isCuspContact: true,
            });
          }
        }
      }
    }
  }

  crossAspects.sort((a, b) => a.orb - b.orb);

  const solarReturnOverlay: SolarReturnOverlay = {
    targetYear,
    exactUtcDateTime: srUtcDate.toISOString().replace("T", " ").slice(0, 19) + " UTC",
    exactLocalDate: localParts.localDate,
    exactLocalTime: localParts.localTime,
    exactLocalTimeSeconds: localParts.localTimeSeconds,
    utcOffset: localParts.offsetFormatted,
    natalSunFormatted: natalChart.planets[0].formatted,
    srSunFormatted: srBaseChart.planets[0].formatted,
    natalAscSignEs: natalChart.houses.length ? natalChart.houses[0].signEs : null,
    ascInNatalHouse,
    mcInNatalHouse,
    yearRulerKey,
    yearRulerEs,
    yearRulerSrSignEs,
    yearRulerSrHouse,
    yearRulerNatalHouse,
    yearRulerNatalRuledHouses,
    ascModality,
    mcModality,
    ascElement,
    leoCuspHouse,
    houseOverlays,
    planetNatalLinks,
    angularPlanets,
    retrogradePersonal,
    degree0Points,
    degree29Points,
    lunarPhase,
    mercurySunRelation,
    ascSignRepeated,
    moonSignRepeated,
    planetRepetitions,
    repeatedNatalAspects,
    crossAspects: crossAspects.slice(0, 24),
  };

  srBaseChart.solarReturn = solarReturnOverlay;
  return { natalChart, solarReturnChart: srBaseChart };
}

function getDominantElement(totals: Record<ElementKey, number>): ElementKey {
  const order: ElementKey[] = ["fire", "earth", "air", "water"];
  let best: ElementKey = "fire";
  for (const el of order) {
    if (totals[el] > totals[best]) best = el;
  }
  return best;
}

function synastryTierAndPriority(
  k1: string,
  k2: string
): { tier: SynastryAspectItem["tier"]; priority: number } {
  const lumAng = new Set(["sun", "moon", "ac", "mc"]);
  const vm = new Set(["venus", "mars"]);
  const sj = new Set(["saturn", "jupiter"]);
  const transp = new Set(["uranus", "neptune", "pluto"]);
  const pair = [k1, k2].sort().join("_");

  // Nivel 1: Luminarias y Ángulos (Sol, Luna, AC, MC)
  if (lumAng.has(k1) && lumAng.has(k2)) {
    if (pair === "moon_sun") return { tier: "luminaries_angles", priority: 100 };
    if (pair === "moon_moon") return { tier: "luminaries_angles", priority: 97 };
    if (k1 === "ac" || k2 === "ac") return { tier: "luminaries_angles", priority: 95 };
    if (pair === "sun_sun") return { tier: "luminaries_angles", priority: 93 };
    return { tier: "luminaries_angles", priority: 90 };
  }

  // Nivel 2: Química afectiva y sexual (Venus y Marte)
  if (vm.has(k1) || vm.has(k2)) {
    const other = vm.has(k1) ? k2 : k1;
    if (vm.has(k1) && vm.has(k2)) {
      if (pair === "mars_venus") return { tier: "venus_mars", priority: 86 };
      if (pair === "venus_venus") return { tier: "venus_mars", priority: 81 };
      return { tier: "venus_mars", priority: 80 };
    }
    if (other === "sun" || other === "moon") {
      return { tier: "venus_mars", priority: k1 === "venus" || k2 === "venus" ? 84 : 82 };
    }
    if (other === "ac" || other === "mc") {
      return { tier: "venus_mars", priority: 78 };
    }
    if (sj.has(other)) {
      return { tier: "saturn_jupiter", priority: other === "saturn" ? 73 : 70 };
    }
    if (transp.has(other)) {
      return { tier: "transpersonal", priority: other === "pluto" ? 64 : 62 };
    }
    return { tier: "mercury", priority: 56 };
  }

  // Nivel 3: Estructura y Expansión (Saturno y Júpiter)
  if (sj.has(k1) || sj.has(k2)) {
    const hasSat = k1 === "saturn" || k2 === "saturn";
    const hasLumAng = lumAng.has(k1) || lumAng.has(k2);
    return {
      tier: "saturn_jupiter",
      priority: hasSat ? (hasLumAng ? 74 : 69) : hasLumAng ? 71 : 66,
    };
  }

  // Nivel 4: Transpersonales exactos a personales/ángulos
  if (transp.has(k1) || transp.has(k2)) {
    const hasPlu = k1 === "pluto" || k2 === "pluto";
    return { tier: "transpersonal", priority: hasPlu ? 65 : 61 };
  }

  // Nivel 5: Mercurio (comunicación)
  return { tier: "mercury", priority: 55 };
}

function houseOverlayCategory(h: number): SynastryHouseOverlayItem["category"] {
  if (h === 1 || h === 4 || h === 7 || h === 10) return "angular";
  if (h === 5 || h === 8) return "intimate";
  if (h === 6 || h === 12) return "routine";
  return "complementary";
}

function formatSignPosition(lon: number) {
  const { signIdx, deg, min } = lonToDms(lon);
  const sign = SIGNS_META[signIdx];
  return {
    sign,
    deg,
    min,
    formatted: `${String(deg).padStart(2, " ")}° ${sign.abbr} ${String(min).padStart(2, "0")}'`,
  };
}

function shortestMidpoint(lon1: number, lon2: number): number {
  let diff = ((lon2 - lon1) % 360 + 360) % 360;
  if (diff > 180) diff -= 360;
  return norm360(lon1 + diff / 2);
}

/**
 * Calcula la Carta Compuesta matemática por puntos medios (Midpoint Composite Chart)
 * entre las dos cartas: muestra qué entidad nace cuando ambas personas están juntas.
 */
function computeCompositeMidpointChart(personA: RawChartData, personB: RawChartData): CompositeMidpointChart {
  const bothHaveHouses =
    !personA.metadata.unknownTime &&
    !personB.metadata.unknownTime &&
    personA.houses.length === 12 &&
    personB.houses.length === 12;

  let ascendant: CompositeMidpointChart["ascendant"] = null;
  let midheaven: CompositeMidpointChart["midheaven"] = null;

  if (bothHaveHouses) {
    const mcLon = shortestMidpoint(personA.houses[9].longitude, personB.houses[9].longitude);
    let acLon = shortestMidpoint(personA.houses[0].longitude, personB.houses[0].longitude);
    // Consistencia de hemisferio: el Ascendente compuesto debe estar ~60°-120° adelante del MC en sentido zodiacal
    const mcToAc = norm360(acLon - mcLon);
    if (mcToAc > 180) {
      acLon = norm360(acLon + 180);
    }
    const acFmt = formatSignPosition(acLon);
    const mcFmt = formatSignPosition(mcLon);
    ascendant = {
      longitude: Number(acLon.toFixed(4)),
      signKey: acFmt.sign.key,
      signEs: acFmt.sign.es,
      signGlyph: acFmt.sign.glyph,
      formatted: acFmt.formatted,
    };
    midheaven = {
      longitude: Number(mcLon.toFixed(4)),
      signKey: mcFmt.sign.key,
      signEs: mcFmt.sign.es,
      signGlyph: mcFmt.sign.glyph,
      formatted: mcFmt.formatted,
    };
  }

  const planets: CompositeMidpointPlanet[] = [];
  const elementTotals: Record<ElementKey, number> = { fire: 0, earth: 0, air: 0, water: 0 };

  for (const pA of personA.planets) {
    const pB = personB.planets.find((x) => x.key === pA.key);
    if (!pB) continue;
    const midLon = shortestMidpoint(pA.longitude, pB.longitude);
    const fmt = formatSignPosition(midLon);
    const compHouse = ascendant ? Math.floor(norm360(midLon - ascendant.longitude) / 30) + 1 : null;
    planets.push({
      key: pA.key,
      nameEs: pA.nameEs,
      glyph: pA.glyph,
      longitude: Number(midLon.toFixed(4)),
      signKey: fmt.sign.key,
      signEs: fmt.sign.es,
      signGlyph: fmt.sign.glyph,
      element: fmt.sign.element,
      degree: fmt.deg,
      minute: fmt.min,
      formatted: fmt.formatted,
      house: compHouse,
    });
    if (pA.key !== "true_node" && pA.key !== "chiron") {
      elementTotals[fmt.sign.element] += 1;
    }
  }

  // Aspectos internos mayores de la Carta Compuesta (orbe estricto: 5.5° luminarias, 4.0° planetas)
  const aspects: AspectItem[] = [];
  const majorDefs = ASPECT_DEFS.filter((d) => d.major);
  const compBodies = planets.filter((p) => p.key !== "true_node");
  for (let i = 0; i < compBodies.length; i++) {
    for (let j = i + 1; j < compBodies.length; j++) {
      const a = compBodies[i];
      const b = compBodies[j];
      if (["uranus", "neptune", "pluto", "chiron"].includes(a.key) && ["uranus", "neptune", "pluto", "chiron"].includes(b.key)) {
        continue;
      }
      const isLum = a.key === "sun" || a.key === "moon" || b.key === "sun" || b.key === "moon";
      const maxOrb = isLum ? 5.5 : 4.0;
      const ang = shortestAngle(a.longitude, b.longitude);
      for (const def of majorDefs) {
        const orb = Math.abs(ang - def.exact);
        if (orb <= maxOrb) {
          const roundedOrb = Number(orb.toFixed(2));
          aspects.push({
            point1Key: a.key,
            point1Es: a.nameEs,
            point1Glyph: a.glyph,
            point2Key: b.key,
            point2Es: b.nameEs,
            point2Glyph: b.glyph,
            aspectKey: def.key,
            aspectEs: def.es,
            glyph: def.glyph,
            exactAngle: def.exact,
            actualAngle: Number(ang.toFixed(2)),
            orb: roundedOrb,
            signedOrb: Number((ang - def.exact).toFixed(2)),
            isPartile: roundedOrb < 1.0,
            movement: "A",
            nature: def.nature as "harmonious" | "tense" | "conjunction",
            major: true,
            timeSensitive: false,
          });
        }
      }
    }
  }
  aspects.sort((x, y) => x.orb - y.orb);

  return {
    planets,
    ascendant,
    midheaven,
    aspects,
    elementTotals,
    dominantElement: getDominantElement(elementTotals),
  };
}

function computeInterChartSynastry(personA: RawChartData, personB: RawChartData): SynastryData {
  const buildMainPoints = (chart: RawChartData) => {
    const pts = chart.planets
      .filter((p) => p.key !== "true_node" && p.key !== "chiron")
      .map((p) => ({
        key: p.key,
        es: p.nameEs,
        glyph: p.glyph,
        lon: p.longitude,
      }));
    if (!chart.metadata.unknownTime && chart.houses.length === 12) {
      pts.push(
        { key: "ac", es: "Ascendente", glyph: "AC", lon: chart.houses[0].longitude },
        { key: "mc", es: "Medio Cielo", glyph: "MC", lon: chart.houses[9].longitude }
      );
    }
    return pts;
  };

  const ptsA = buildMainPoints(personA);
  const ptsB = buildMainPoints(personB);
  const majorDefs = ASPECT_DEFS.filter((d) => d.major);
  const interAspects: SynastryAspectItem[] = [];

  const lumAngSet = new Set(["sun", "moon", "ac", "mc"]);
  const personalOrAngleSet = new Set(["sun", "moon", "mercury", "venus", "mars", "ac", "mc"]);
  const transpersonalSet = new Set(["uranus", "neptune", "pluto"]);

  for (const a of ptsA) {
    for (const b of ptsB) {
      const aTransp = transpersonalSet.has(a.key);
      const bTransp = transpersonalSet.has(b.key);
      // Transpersonales: solo relevantes con orbe exacto (<= 2.0°) a planetas personales o ángulos del otro
      if (aTransp && bTransp) continue;
      if ((aTransp && !personalOrAngleSet.has(b.key)) || (bTransp && !personalOrAngleSet.has(a.key))) {
        continue;
      }

      let maxOrb = 4.0;
      if (aTransp || bTransp) {
        maxOrb = 2.0;
      } else if (lumAngSet.has(a.key) || lumAngSet.has(b.key)) {
        maxOrb = 5.5;
      }

      const ang = shortestAngle(a.lon, b.lon);
      const { tier, priority } = synastryTierAndPriority(a.key, b.key);

      for (const def of majorDefs) {
        const orb = Math.abs(ang - def.exact);
        if (orb <= maxOrb) {
          const roundedOrb = Number(orb.toFixed(2));
          const isPartile = roundedOrb < 1.0;
          interAspects.push({
            id: `${a.key}_${def.key}_${b.key}`,
            person1PointKey: a.key,
            person1PointEs: a.es,
            person1PointGlyph: a.glyph,
            person2PointKey: b.key,
            person2PointEs: b.es,
            person2PointGlyph: b.glyph,
            aspectKey: def.key,
            aspectEs: def.es,
            aspectGlyph: def.glyph,
            exactAngle: def.exact,
            orb: roundedOrb,
            isPartile,
            nature: def.nature as "harmonious" | "tense" | "conjunction",
            tier,
            priority: priority + (isPartile ? 6 : 0),
          });
        }
      }
    }
  }

  const tierOrder: Record<SynastryAspectItem["tier"], number> = {
    luminaries_angles: 1,
    venus_mars: 2,
    saturn_jupiter: 3,
    transpersonal: 4,
    mercury: 5,
    nodes_chiron: 6,
  };
  interAspects.sort((x, y) => {
    if (tierOrder[x.tier] !== tierOrder[y.tier]) return tierOrder[x.tier] - tierOrder[y.tier];
    const scoreX = x.priority - x.orb * 2.5;
    const scoreY = y.priority - y.orb * 2.5;
    return scoreY - scoreX;
  });

  // Módulo dedicado: Nodos Lunares (Nodo Norte + Nodo Sur) y Quirón (personales y ángulos tocando Nodos/Quirón del otro, orbe <= 3.5°)
  const nodesAndChironAspects: SynastryAspectItem[] = [];
  const buildNodeChironTargets = (chart: RawChartData) => {
    const out: { key: string; es: string; glyph: string; lon: number }[] = [];
    const nn = chart.planets.find((p) => p.key === "true_node");
    const ch = chart.planets.find((p) => p.key === "chiron");
    if (nn) {
      out.push({ key: "north_node", es: "Nodo Norte", glyph: "☊", lon: nn.longitude });
      out.push({ key: "south_node", es: "Nodo Sur", glyph: "☋", lon: norm360(nn.longitude + 180) });
    }
    if (ch) {
      out.push({ key: "chiron", es: "Quirón", glyph: "⚷", lon: ch.longitude });
    }
    return out;
  };

  const personalPtsA = ptsA.filter((p) => personalOrAngleSet.has(p.key));
  const personalPtsB = ptsB.filter((p) => personalOrAngleSet.has(p.key));
  const ncTargetsA = buildNodeChironTargets(personA);
  const ncTargetsB = buildNodeChironTargets(personB);

  const pushNodeChironMatches = (
    p1: { key: string; es: string; glyph: string; lon: number },
    p2: { key: string; es: string; glyph: string; lon: number }
  ) => {
    const ang = shortestAngle(p1.lon, p2.lon);
    const isNode = p1.key.includes("node") || p2.key.includes("node");
    for (const def of majorDefs) {
      // Evitamos duplicar oposición al Nodo Norte (que equivale a Conjunción al Nodo Sur) y viceversa
      if (isNode && def.key === "opposition") continue;
      const orb = Math.abs(ang - def.exact);
      if (orb <= 3.5) {
        const roundedOrb = Number(orb.toFixed(2));
        const isPartile = roundedOrb < 1.0;
        const isConj = def.key === "conjunction";
        const prio = (isConj ? 95 : 78) + (p1.key === "chiron" || p2.key === "chiron" ? 2 : 0) + (isPartile ? 8 : 0);
        nodesAndChironAspects.push({
          id: `nc_${p1.key}_${def.key}_${p2.key}`,
          person1PointKey: p1.key,
          person1PointEs: p1.es,
          person1PointGlyph: p1.glyph,
          person2PointKey: p2.key,
          person2PointEs: p2.es,
          person2PointGlyph: p2.glyph,
          aspectKey: def.key,
          aspectEs: def.es,
          aspectGlyph: def.glyph,
          exactAngle: def.exact,
          orb: roundedOrb,
          isPartile,
          nature: def.nature as "harmonious" | "tense" | "conjunction",
          tier: "nodes_chiron",
          priority: prio,
        });
      }
    }
  };

  for (const a of personalPtsA) {
    for (const tb of ncTargetsB) pushNodeChironMatches(a, tb);
  }
  for (const ta of ncTargetsA) {
    for (const b of personalPtsB) pushNodeChironMatches(ta, b);
  }
  nodesAndChironAspects.sort((x, y) => y.priority - y.orb * 6 - (x.priority - x.orb * 6));

  const elements: ElementKey[] = ["fire", "earth", "air", "water"];
  const dominantElementA = getDominantElement(personA.elementTotals);
  const dominantElementB = getDominantElement(personB.elementTotals);
  const missingElementsA = elements.filter((el) => personA.elementTotals[el] <= 1);
  const missingElementsB = elements.filter((el) => personB.elementTotals[el] <= 1);

  const complementaryElements: SynastryData["complementaryElements"] = [];
  for (const el of elements) {
    if (personA.elementTotals[el] <= 1 && personB.elementTotals[el] >= 3) {
      complementaryElements.push({
        element: el,
        lacksPersonName: personA.metadata.fullName,
        providesPersonName: personB.metadata.fullName,
      });
    }
    if (personB.elementTotals[el] <= 1 && personA.elementTotals[el] >= 3) {
      complementaryElements.push({
        element: el,
        lacksPersonName: personB.metadata.fullName,
        providesPersonName: personA.metadata.fullName,
      });
    }
  }

  const harmonyCounts = {
    conjunction: interAspects.filter((a) => a.nature === "conjunction").length,
    harmonious: interAspects.filter((a) => a.nature === "harmonious").length,
    tense: interAspects.filter((a) => a.nature === "tense").length,
  };

  // Superposición completa de planetas de A en las Casas de B y de B en las Casas de A
  const houseOverlaysAInB: SynastryHouseOverlayItem[] = [];
  const houseOverlaysBInA: SynastryHouseOverlayItem[] = [];

  if (!personB.metadata.unknownTime && personB.houses.length === 12) {
    const cuspsB = personB.houses.map((h) => h.longitude);
    for (const p of personA.planets) {
      const h = findHouseForLongitude(p.longitude, cuspsB).house;
      houseOverlaysAInB.push({
        planetKey: p.key,
        planetEs: p.nameEs,
        planetGlyph: p.glyph,
        signEs: p.signEs,
        targetHouse: h,
        category: houseOverlayCategory(h),
      });
    }
  }

  if (!personA.metadata.unknownTime && personA.houses.length === 12) {
    const cuspsA = personA.houses.map((h) => h.longitude);
    for (const p of personB.planets) {
      const h = findHouseForLongitude(p.longitude, cuspsA).house;
      houseOverlaysBInA.push({
        planetKey: p.key,
        planetEs: p.nameEs,
        planetGlyph: p.glyph,
        signEs: p.signEs,
        targetHouse: h,
        category: houseOverlayCategory(h),
      });
    }
  }

  const compositeChart = computeCompositeMidpointChart(personA, personB);

  return {
    personA,
    personB,
    interAspects,
    nodesAndChironAspects,
    dominantElementA,
    dominantElementB,
    missingElementsA,
    missingElementsB,
    complementaryElements,
    harmonyCounts,
    houseOverlaysAInB,
    houseOverlaysBInA,
    compositeChart,
  };
}

/**
 * Calcula la Sinastría de Parejas entre las Cartas Natales exactas de dos personas guardadas.
 */
export function calculateOfflineSynastryChart(
  inputA: BirthProfileInput,
  inputB: BirthProfileInput
): RawChartData {
  const personA = calculateOfflineRawChart(inputA);
  const personB = calculateOfflineRawChart(inputB);
  const synastryData = computeInterChartSynastry(personA, personB);

  return {
    ...personA,
    metadata: {
      ...personA.metadata,
      fullName: `${personA.metadata.fullName} ✦ ${personB.metadata.fullName}`,
    },
    chartType: "synastry",
    solarReturn: null,
    synastry: synastryData,
  };
}

function getTransitTier(planetKey: string): "transpersonal" | "social" | "personal" {
  if (["pluto", "neptune", "uranus"].includes(planetKey)) return "transpersonal";
  if (["saturn", "jupiter", "chiron"].includes(planetKey)) return "social";
  return "personal";
}

function getTransitPriority(transitKey: string, natalKey: string): number {
  const tier = getTransitTier(transitKey);
  let base = tier === "transpersonal" ? 95 : tier === "social" ? 82 : 60;
  if (["sun", "moon", "ac", "mc"].includes(natalKey)) base += 12;
  else if (["venus", "mars", "mercury"].includes(natalKey)) base += 6;
  if (transitKey === "moon") base -= 15;
  return base;
}

function getLocalNowParts(): { dateIso: string; timeHHMM: string; timezone: string } {
  const now = new Date();
  let tz = "UTC";
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    tz = "UTC";
  }
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return {
    dateIso: `${y}-${m}-${d}`,
    timeHHMM: `${hh}:${mm}`,
    timezone: tz,
  };
}

/**
 * Calcula los Tránsitos Astrológicos del cielo en una fecha dada (por defecto hoy al instante exacto de consulta)
 * cruzados sobre las posiciones fijas de la Carta Natal del usuario.
 */
export function calculateOfflineTransitsChart(
  natalInput: BirthProfileInput,
  targetDateIso?: string,
  targetTimeHHMM?: string
): RawChartData {
  const natalChart = calculateOfflineRawChart(natalInput);
  const localNow = getLocalNowParts();
  const safeDate =
    targetDateIso && /^\d{4}-\d{2}-\d{2}$/.test(targetDateIso) ? targetDateIso : localNow.dateIso;

  const isToday = safeDate === localNow.dateIso;
  const hasExplicitTime = Boolean(targetTimeHHMM && /^\d{2}:\d{2}$/.test(targetTimeHHMM));
  const effectiveTime = hasExplicitTime
    ? targetTimeHHMM!
    : isToday
    ? localNow.timeHHMM
    : "12:00";
  const isLiveNow = isToday && (!hasExplicitTime || effectiveTime === localNow.timeHHMM);
  const skyTimezone = isToday ? localNow.timezone || natalInput.timezone : natalInput.timezone;

  // unknownTime: false para que calcule las posiciones planetarias (especialmente Luna y personales)
  // al instante exacto (día y hora), sin fijar mediodía; las casas que importan son las de la Carta Natal.
  const skyInput: BirthProfileInput = {
    fullName: `Tránsitos (${safeDate} ${effectiveTime})`,
    birthDate: safeDate,
    birthTime: effectiveTime,
    unknownTime: false,
    locationName: natalInput.locationName,
    latitude: natalInput.latitude,
    longitude: natalInput.longitude,
    timezone: skyTimezone,
    houseSystem: natalInput.houseSystem,
  };
  const skyChart = calculateOfflineRawChart(skyInput);

  const natalCuspsRaw = natalChart.houses.map((h) => h.longitude);
  const hasNatalHouses = !natalChart.metadata.unknownTime && natalCuspsRaw.length === 12;

  const transitsInHouses: TransitHouseItem[] = skyChart.planets
    .filter((p) => p.key !== "true_node")
    .map((p) => ({
      planetKey: p.key,
      planetEs: p.nameEs,
      planetGlyph: p.glyph,
      signKey: p.signKey,
      signEs: p.signEs,
      formatted: p.formatted,
      retrograde: p.displayRetrograde,
      tier: getTransitTier(p.key),
      natalHouse: hasNatalHouses ? findHouseForLongitude(p.longitude, natalCuspsRaw).house : null,
    }));

  const natalPoints: {
    key: string;
    es: string;
    glyph: string;
    lon: number;
    house: number | null;
  }[] = natalChart.planets
    .filter((p) => p.key !== "true_node" && p.key !== "chiron")
    .map((p) => ({
      key: p.key,
      es: p.nameEs,
      glyph: p.glyph,
      lon: p.longitude,
      house: p.mathematicalHouse,
    }));

  if (hasNatalHouses) {
    natalPoints.push(
      { key: "ac", es: "Ascendente", glyph: "AC", lon: natalChart.houses[0].longitude, house: 1 },
      { key: "mc", es: "Medio Cielo", glyph: "MC", lon: natalChart.houses[9].longitude, house: 10 }
    );
  }

  const majorDefs = ASPECT_DEFS.filter((d) => d.major);
  const transitAspects: TransitAspectItem[] = [];

  for (const trP of skyChart.planets) {
    if (trP.key === "true_node") continue;
    const tier = getTransitTier(trP.key);
    const maxOrb =
      tier === "transpersonal"
        ? 2.5
        : tier === "social"
        ? 3.0
        : trP.key === "moon"
        ? 3.5
        : 2.5;
    const trHouse = hasNatalHouses ? findHouseForLongitude(trP.longitude, natalCuspsRaw).house : null;

    for (const natP of natalPoints) {
      // Omitimos tránsitos de un transpersonal a otro transpersonal distinto salvo que sea muy partil
      const bothOuter =
        tier === "transpersonal" &&
        ["uranus", "neptune", "pluto"].includes(natP.key) &&
        trP.key !== natP.key;
      const effectiveOrb = bothOuter ? 1.5 : maxOrb;

      const ang = shortestAngle(trP.longitude, natP.lon);
      for (const def of majorDefs) {
        const orb = Math.abs(ang - def.exact);
        if (orb <= effectiveOrb) {
          // Determinar si es aplicativo (A) o separativo (S) avanzando +0.25 día según la velocidad del planeta transitante
          const futureLon = norm360(trP.longitude + trP.speed * 0.25);
          const futureOrb = Math.abs(shortestAngle(futureLon, natP.lon) - def.exact);
          const movement: "A" | "S" = futureOrb < orb ? "A" : "S";
          const roundedOrb = Number(orb.toFixed(2));
          const isPartile = roundedOrb < 1.0;

          transitAspects.push({
            id: `tr_${trP.key}_${def.key}_${natP.key}`,
            transitPointKey: trP.key,
            transitPointEs: trP.nameEs,
            transitPointGlyph: trP.glyph,
            transitSignEs: trP.signEs,
            transitRetrograde: trP.displayRetrograde,
            transitTier: tier,
            transitInNatalHouse: trHouse,
            natalPointKey: natP.key,
            natalPointEs: natP.es,
            natalPointGlyph: natP.glyph,
            natalHouse: natP.house,
            aspectKey: def.key,
            aspectEs: def.es,
            aspectGlyph: def.glyph,
            exactAngle: def.exact,
            orb: roundedOrb,
            isPartile,
            movement,
            nature: def.nature as "harmonious" | "tense" | "conjunction",
            priority: getTransitPriority(trP.key, natP.key) + (isPartile ? 10 : 0),
          });
        }
      }
    }
  }

  transitAspects.sort((x, y) => {
    const sx = x.priority - x.orb * 6 + (x.movement === "A" ? 3 : 0);
    const sy = y.priority - y.orb * 6 + (y.movement === "A" ? 3 : 0);
    return sy - sx;
  });

  const harmonyCounts = {
    conjunction: transitAspects.filter((a) => a.nature === "conjunction").length,
    harmonious: transitAspects.filter((a) => a.nature === "harmonious").length,
    tense: transitAspects.filter((a) => a.nature === "tense").length,
  };

  const transitsData: TransitsData = {
    targetDate: safeDate,
    targetTime: effectiveTime,
    isLiveNow,
    natalChart,
    skyChart,
    transitAspects,
    transitsInHouses,
    harmonyCounts,
  };

  return {
    ...natalChart,
    chartType: "transits",
    solarReturn: null,
    synastry: null,
    transits: transitsData,
  };
}

/**
 * Calcula la Revolución Solar Compuesta entre dos personas guardadas:
 * primero calcula la Revolución Solar de cada persona (con su respectivo cruce con su propia Carta Natal)
 * y luego vincula ambas Revoluciones Solares como una sinastría del ciclo anual compartido.
 */
export function calculateOfflineCompositeSolarReturnChart(
  inputA: BirthProfileInput,
  inputB: BirthProfileInput,
  options: SolarReturnOptions
): RawChartData {
  const { solarReturnChart: srA } = calculateOfflineSolarReturnChart(inputA, options);
  const { solarReturnChart: srB } = calculateOfflineSolarReturnChart(inputB, options);
  const interSynastry = computeInterChartSynastry(srA, srB);
  const targetYear = srA.solarReturn?.targetYear ?? options.targetYear;

  const compData: CompositeSolarReturnData = {
    targetYear,
    srA,
    srB,
    interSynastry,
  };

  return {
    ...srA,
    metadata: {
      ...srA.metadata,
      fullName: `${srA.metadata.fullName} ✦ ${srB.metadata.fullName}`,
    },
    chartType: "solar_return_composite",
    solarReturn: null,
    synastry: interSynastry,
    compositeSolarReturn: compData,
  };
}
