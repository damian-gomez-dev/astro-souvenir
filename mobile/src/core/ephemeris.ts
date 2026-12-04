import * as Astronomy from "astronomy-engine";
import chironTableRaw from "../knowledge/ephe/chiron_1920_2050.json";
import {
  AspectItem,
  BalanceCell,
  BirthProfileInput,
  ElementKey,
  HouseCusp,
  HouseSystemCode,
  ModalityKey,
  PlanetPosition,
  RawChartData,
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
            orb: Number(orb.toFixed(2)),
            signedOrb: Number(signedOrb.toFixed(2)),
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
  };
}
