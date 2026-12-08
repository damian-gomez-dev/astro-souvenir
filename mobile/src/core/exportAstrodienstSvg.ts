import { AspectItem, ElementKey, ModalityKey, PlanetPosition, RawChartData } from "../types/astrology";

/**
 * Generador 100% offline de Carta Natal / Revolución Solar en formato lámina A4 vertical (1240×1754).
 * Diseñado con estética clara y precisa para lectura directa de astrólogos:
 * - Cabecera de datos natales + coordenadas + sistema de casas
 * - Caja "Generalidades" con barras porcentuales de Elementos y Modalidades
 * - Rueda eclíptica limpia con glifos zodiacales por elemento, ejes AC/MC, casas 1..12 y aspectos
 * - 3 columnas inferiores: Casas, Planetas (con signo, DMS, R y casa) y Aspectos (ángulo, orbe y A/S)
 */

const GLYPH_PATHS: Record<string, string[]> = {
  // 12 Signos Zodiacales (viewBox 0 0 24 24)
  aries: [
    "M 12 20 L 12 10 C 12 6 9 4 6.5 5.5 C 5 6.4 5 8.5 6.5 9.2",
    "M 12 10 C 12 6 15 4 17.5 5.5 C 19 6.4 19 8.5 17.5 9.2",
  ],
  taurus: [
    "M 6 4 C 6 8.2 8.7 10.5 12 10.5 C 15.3 10.5 18 8.2 18 4",
    "M 12 10.5 A 5 5 0 1 0 12 20.5 A 5 5 0 1 0 12 10.5",
  ],
  gemini: [
    "M 6 5 Q 12 7.5 18 5",
    "M 6 19 Q 12 16.5 18 19",
    "M 9.3 6.2 L 9.3 17.8",
    "M 14.7 6.2 L 14.7 17.8",
  ],
  cancer: [
    "M 8 8.5 A 2.5 2.5 0 1 0 8 13.5 A 2.5 2.5 0 1 0 8 8.5",
    "M 8.5 8.5 C 12 5.5 17 6.5 19 10",
    "M 16 10.5 A 2.5 2.5 0 1 0 16 15.5 A 2.5 2.5 0 1 0 16 10.5",
    "M 15.5 15.5 C 12 18.5 7 17.5 5 14",
  ],
  leo: [
    "M 7.5 14.5 A 2.6 2.6 0 1 0 7.5 19.7 A 2.6 2.6 0 1 0 7.5 14.5",
    "M 9.5 15.2 C 9.2 10.5 11.2 5.5 14.8 5.8 C 17.6 6 17.8 9.2 15.8 12.6 C 14.2 15.4 15.2 18.6 17.8 18.2 C 18.8 18 19.3 17.2 19.5 16.5",
  ],
  virgo: [
    "M 5 6.5 L 5 16.5",
    "M 5 9 C 5 6.5 8.8 6.5 8.8 9 L 8.8 16.5",
    "M 8.8 9 C 8.8 6.5 12.6 6.5 12.6 9 L 12.6 16.5 C 12.6 18.8 15 19.8 17.5 18.5",
    "M 12.6 10.2 C 14.5 7.5 17.8 8.2 17.5 11.6 C 17.2 14.8 13.8 17.5 10.8 19.2",
  ],
  libra: [
    "M 4.5 18.5 L 19.5 18.5",
    "M 4.5 14.5 L 8.3 14.5 A 3.9 3.9 0 1 1 15.7 14.5 L 19.5 14.5",
  ],
  scorpio: [
    "M 4.5 6.5 L 4.5 16.2",
    "M 4.5 9 C 4.5 6.5 8.5 6.5 8.5 9 L 8.5 16.2",
    "M 8.5 9 C 8.5 6.5 12.5 6.5 12.5 9 L 12.5 16 C 12.5 18.2 14.5 19 16.8 17.6 L 19.5 15.6",
    "M 17 15.4 L 19.7 15.5 L 18.7 18.1",
  ],
  sagittarius: [
    "M 6 18 L 18 6",
    "M 12.5 6 L 18 6 L 18 11.5",
    "M 8.2 10.5 L 13.5 15.8",
  ],
  capricorn: [
    "M 5 6.5 L 8.2 16.5 L 11.6 7.8 C 12.8 5.5 15.8 6.2 15.4 9.5 L 14.2 15.5",
    "M 14.2 15.5 C 13.8 18.2 16.6 19.8 18.5 17.8 C 20 16.2 18.8 13.4 16.4 13.8 C 14.4 14.1 13.5 16.5 12.2 19.5",
  ],
  aquarius: [
    "M 4 9.5 L 7.2 6.8 L 10.4 9.5 L 13.6 6.8 L 16.8 9.5 L 20 6.8",
    "M 4 15.5 L 7.2 12.8 L 10.4 15.5 L 13.6 12.8 L 16.8 15.5 L 20 12.8",
  ],
  pisces: [
    "M 6.8 5 C 10.2 8.5 10.2 15.5 6.8 19",
    "M 17.2 5 C 13.8 8.5 13.8 15.5 17.2 19",
    "M 5.5 12 L 18.5 12",
  ],

  // 12 Cuerpos Celestes
  sun: [
    "M 12 4.5 A 7.5 7.5 0 1 0 12 19.5 A 7.5 7.5 0 1 0 12 4.5",
    "M 12 11.1 A 0.9 0.9 0 1 0 12 12.9 A 0.9 0.9 0 1 0 12 11.1",
  ],
  moon: ["M 15.8 5.2 A 7.2 7.2 0 1 0 15.8 18.8 A 5.4 5.4 0 1 1 15.8 5.2 Z"],
  mercury: [
    "M 8.5 4.2 A 3.5 3.5 0 0 0 15.5 4.2",
    "M 12 7.5 A 3.8 3.8 0 1 0 12 15.1 A 3.8 3.8 0 1 0 12 7.5",
    "M 12 15.1 L 12 20.5",
    "M 9 18 L 15 18",
  ],
  venus: [
    "M 12 4.5 A 4.8 4.8 0 1 0 12 14.1 A 4.8 4.8 0 1 0 12 4.5",
    "M 12 14.1 L 12 20.5",
    "M 8.8 17.6 L 15.2 17.6",
  ],
  mars: [
    "M 9.8 10 A 4.8 4.8 0 1 0 9.8 19.6 A 4.8 4.8 0 1 0 9.8 10",
    "M 13.3 11.3 L 18.8 5.8",
    "M 14.2 5.8 L 18.8 5.8 L 18.8 10.4",
  ],
  jupiter: [
    "M 7.5 9 C 7.5 6.2 10.8 5.5 12 7.4 C 13 9 10.6 12.2 6.8 14.5 L 17.5 14.5",
    "M 14.2 6.5 L 14.2 19.8",
  ],
  saturn: [
    "M 7 6.8 L 12.5 6.8",
    "M 9.5 4.5 L 9.5 17.5",
    "M 9.5 11.5 C 12.5 8.8 16.2 10.2 15.2 14 C 14.5 16.6 14 18.4 16.5 19.2",
  ],
  uranus: [
    "M 7 6 L 7 14",
    "M 17 6 L 17 14",
    "M 7 10 L 17 10",
    "M 12 5 L 12 14.8",
    "M 12 14.8 A 2.6 2.6 0 1 0 12 20 A 2.6 2.6 0 1 0 12 14.8",
  ],
  neptune: [
    "M 6.5 6.5 C 6.5 12.2 9.2 13.8 12 13.8 C 14.8 13.8 17.5 12.2 17.5 6.5",
    "M 12 4.8 L 12 20.2",
    "M 8.8 17.2 L 15.2 17.2",
  ],
  pluto: [
    "M 12 5 A 2.5 2.5 0 1 0 12 10 A 2.5 2.5 0 1 0 12 5",
    "M 7.2 9.2 A 4.8 4.8 0 0 0 16.8 9.2",
    "M 12 14 L 12 20.2",
    "M 9 17.4 L 15 17.4",
  ],
  true_node: [
    "M 7.5 16.2 A 2 2 0 1 0 7.5 20.2 A 2 2 0 1 0 7.5 16.2",
    "M 16.5 16.2 A 2 2 0 1 0 16.5 20.2 A 2 2 0 1 0 16.5 16.2",
    "M 8.6 16.5 C 5.8 12.5 7.4 6 12 6 C 16.6 6 18.2 12.5 15.4 16.5",
  ],
  chiron: [
    "M 11.5 14.5 A 3 3 0 1 0 11.5 20.5 A 3 3 0 1 0 11.5 14.5",
    "M 11.5 14.5 L 11.5 5",
    "M 16.2 5.8 L 11.5 10.2 L 16.4 13.6",
  ],
};

const SIGNS_META: { key: string; element: ElementKey }[] = [
  { key: "aries", element: "fire" },
  { key: "taurus", element: "earth" },
  { key: "gemini", element: "air" },
  { key: "cancer", element: "water" },
  { key: "leo", element: "fire" },
  { key: "virgo", element: "earth" },
  { key: "libra", element: "air" },
  { key: "scorpio", element: "water" },
  { key: "sagittarius", element: "fire" },
  { key: "capricorn", element: "earth" },
  { key: "aquarius", element: "air" },
  { key: "pisces", element: "water" },
];

const SIGN_ELEMENT_MAP: Record<string, ElementKey> = Object.fromEntries(
  SIGNS_META.map((s) => [s.key, s.element])
) as Record<string, ElementKey>;

const ELEMENT_COLORS: Record<ElementKey, string> = {
  fire: "#CC0000",
  earth: "#0F8A24",
  air: "#E68000",
  water: "#1A60C8",
};

const WHEEL_PLANET_COLORS: Record<string, string> = {
  sun: "#E6B800",
  moon: "#7FAEE6",
  mercury: "#8A5628",
  venus: "#28963B",
  mars: "#C81E1E",
  jupiter: "#E67300",
  saturn: "#787878",
  uranus: "#1B63B8",
  neptune: "#433AA8",
  pluto: "#181818",
  true_node: "#4A4A4A",
  chiron: "#4A4A4A",
};

const norm360 = (deg: number): number => ((deg % 360) + 360) % 360;
const degToRad = (deg: number): number => (deg * Math.PI) / 180;

function escXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function fmtSlashDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso || "";
}

function fmtUtcLine(utcDateTime: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}:\d{2}:\d{2})/.exec(utcDateTime || "");
  if (m) return `${m[3]}/${m[2]}/${m[1]} ${m[4]} UT`;
  return (utcDateTime || "").replace("UTC", "UT");
}

function fmtCoordsColon(lat: number, lon: number): string {
  const toDms = (val: number, posH: string, negH: string) => {
    const hemi = val >= 0 ? posH : negH;
    const abs = Math.abs(val);
    const d = Math.floor(abs);
    const mFloat = (abs - d) * 60;
    const m = Math.floor(mFloat);
    const s = Math.round((mFloat - m) * 60);
    if (s === 60) return `${pad2(d)}:${pad2(m + 1)}:00${hemi}`;
    return `${pad2(d)}:${pad2(m)}:${pad2(s)}${hemi}`;
  };
  return `${toDms(lat, "N", "S")} ${toDms(lon, "E", "W")}`;
}

function fmtDms(deg: number, min: number, sec: number): string {
  return `${pad2(deg)}°${pad2(min)}'${pad2(sec)}"`;
}

function renderGlyph(
  key: string,
  cx: number,
  cy: number,
  size: number,
  color: string,
  strokeWidth = 1.85
): string {
  const paths = GLYPH_PATHS[key];
  if (!paths) return "";
  const scale = size / 24;
  const tx = (cx - size / 2).toFixed(2);
  const ty = (cy - size / 2).toFixed(2);
  const inner = paths.map((d) => `<path d="${d}"/>`).join("");
  return `<g transform="translate(${tx},${ty}) scale(${scale.toFixed(4)})" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
}

function aspectColor(aspectKey: string): string {
  if (aspectKey === "conjunction" || aspectKey === "square" || aspectKey === "opposition") return "#CC0000";
  if (aspectKey === "trine" || aspectKey === "sextile") return "#1A60C8";
  if (aspectKey === "quincunx" || aspectKey === "semisextile") return "#0F8A24";
  return "#555555";
}

function layoutWheelPlanets(
  planets: PlanetPosition[],
  minSepDeg = 10.6
): { planet: PlanetPosition; dispLon: number }[] {
  if (!planets.length) return [];
  const sorted = planets
    .map((p) => ({ planet: p, orig: norm360(p.longitude), disp: norm360(p.longitude) }))
    .sort((a, b) => a.orig - b.orig);

  const n = sorted.length;
  // Separación circular real (usa norm360 en todos los pares para evitar saltos de 180° al cruzar 0° Aries)
  for (let pass = 0; pass < 60; pass++) {
    let moved = false;
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      const diff = norm360(sorted[next].disp - sorted[i].disp);
      if (diff < minSepDeg) {
        const push = (minSepDeg - diff) / 2 + 0.05;
        sorted[i].disp = norm360(sorted[i].disp - push);
        sorted[next].disp = norm360(sorted[next].disp + push);
        moved = true;
      }
    }
    if (!moved) break;
  }

  return sorted.map((s) => ({
    planet: s.planet,
    dispLon: s.disp,
  }));
}

function wrapTextLines(str: string, maxChars: number): string[] {
  const clean = (str || "").trim();
  if (clean.length <= maxChars) return [clean];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if ((cur + " " + w).length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 2);
}

function renderCompactCuspBox(
  x: number,
  y: number,
  w: number,
  chart: RawChartData,
  font: string
): string {
  const hasH = !chart.metadata.unknownTime && chart.houses.length === 12;
  const rowH = 24.5;
  const h = hasH ? Math.round(rowH * 12 + 14) : 62;
  const out: string[] = [];
  out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFFFFF" stroke="#B8BFC9" stroke-width="1.15"/>`);
  out.push(`<g font-family="${font}">`);
  if (!hasH) {
    out.push(
      `<text x="${x + w / 2}" y="${y + 36}" text-anchor="middle" font-size="14.5" fill="#666666">Sin hora exacta</text>`
    );
  } else {
    chart.houses.forEach((cusp, idx) => {
      const ry = y + 23 + idx * rowH;
      const lbl = cusp.house === 1 ? "AC" : cusp.house === 10 ? "MC" : String(cusp.house);
      const elCol = ELEMENT_COLORS[SIGN_ELEMENT_MAP[cusp.signKey] || "fire"];
      out.push(
        `<text x="${x + 38}" y="${ry}" text-anchor="end" font-size="16" font-weight="${
          cusp.house === 1 || cusp.house === 10 ? "700" : "400"
        }" fill="#111111">${lbl}</text>`
      );
      out.push(
        `<text x="${x + 47}" y="${ry}" font-size="16" fill="#111111">${pad2(cusp.degree)}°${pad2(cusp.minute)}'</text>`
      );
      out.push(renderGlyph(cusp.signKey, x + w - 20, ry - 5.5, 16.5, elCol, 1.95));
    });
  }
  out.push(`</g>`);
  return out.join("\n");
}

function drawBiWheelArrow(
  cx: number,
  cy: number,
  rTarget: number,
  angleDeg: number,
  color: string,
  pointingOutward: boolean
): string {
  const rad = degToRad(angleDeg);
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const px = -uy;
  const py = ux;
  const dir = pointingOutward ? -1 : 1;
  const tipX = cx + rTarget * ux;
  const tipY = cy + rTarget * uy;
  const b1x = tipX + dir * 13 * ux + 7.5 * px;
  const b1y = tipY + dir * 13 * uy + 7.5 * py;
  const b2x = tipX + dir * 13 * ux - 7.5 * px;
  const b2y = tipY + dir * 13 * uy - 7.5 * py;
  return `<polyline points="${b1x.toFixed(1)},${b1y.toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} ${b2x.toFixed(
    1
  )},${b2y.toFixed(1)}" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/**
 * Genera el SVG de Bi-Rueda (1240×1400) para Sinastría de Parejas y Revolución Solar Compuesta
 * siguiendo fielmente la referencia: Carta A interior, anillo zodiacal compartido en el medio,
 * Carta B por encima en el exterior, metadatos en esquinas superiores y cúspides en esquinas inferiores.
 */
function buildBiWheelSvg(rawChart: RawChartData): string {
  const isTransits = rawChart.chartType === "transits" && Boolean(rawChart.transits);
  const syn = rawChart.synastry;
  const tr = rawChart.transits;
  const isCompSR = rawChart.chartType === "solar_return_composite" && Boolean(rawChart.compositeSolarReturn);
  const chartA = isTransits ? tr!.natalChart : syn!.personA;
  const chartB = isTransits ? tr!.skyChart : syn!.personB;

  const W = 1240;
  const H = 1400;
  const FONT = "Arial, Helvetica, 'DejaVu Sans', sans-serif";

  const hasHousesA = !chartA.metadata.unknownTime && chartA.houses.length === 12;
  const hasHousesB = !chartB.metadata.unknownTime && chartB.houses.length === 12;
  const ascLon = hasHousesA ? chartA.houses[0].longitude : 0;

  const CX = 620;
  const CY = 698;
  const R_OUTER_H_OUT = 594;
  const R_OUTER_H_IN = 548;
  const R_ZOD_OUT = 420;
  const R_ZOD_IN = 354;
  const R_INNER_H_OUT = 204;
  const R_INNER_H_IN = 166;

  const lonToAngle = (lon: number): number => 180 - norm360(lon - ascLon);
  const polar = (r: number, lon: number): { x: number; y: number } => {
    const rad = degToRad(lonToAngle(lon));
    return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
  };

  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF"/>`);

  // =========================================================================
  // 1. METADATOS SUPERIOR IZQUIERDO (CARTA A INTERIOR) Y SUPERIOR DERECHO (CARTA B EXTERIOR)
  // =========================================================================
  const fmtChartHeader = (
    chart: RawChartData,
    sideLabel: string,
    x: number,
    anchor: "start" | "end",
    showBrand: boolean
  ) => {
    const m = chart.metadata;
    const isSR = chart.chartType === "solar_return" && Boolean(chart.solarReturn);
    const localDate = isSR ? fmtSlashDate(chart.solarReturn!.exactLocalDate) : fmtSlashDate(m.birthDate);
    const localTime = m.unknownTime
      ? "Sin hora"
      : isSR
      ? chart.solarReturn!.exactLocalTimeSeconds || `${chart.solarReturn!.exactLocalTime}:00`
      : `${m.effectiveLocalTime}:00`;
    const tzTag = m.utcOffset ? ` (${m.utcOffset.replace("UTC", "")})` : "";
    const utcLine = isSR ? fmtUtcLine(chart.solarReturn!.exactUtcDateTime) : fmtUtcLine(m.utcDateTime);
    const coords = fmtCoordsColon(m.latitude, m.longitude);

    parts.push(`<g font-family="${FONT}" text-anchor="${anchor}">`);
    parts.push(`<text x="${x}" y="30" font-size="18.5" font-weight="700" fill="#111111">${escXml(sideLabel)}</text>`);
    parts.push(`<text x="${x}" y="54" font-size="18.5" font-weight="700" fill="#2A4F9E">${escXml(m.fullName)}</text>`);
    parts.push(
      `<text x="${x}" y="78" font-size="17" fill="#111111">${escXml(
        m.unknownTime ? `${localDate} (Sin hora)` : `${localDate} ${localTime}${tzTag}`
      )}</text>`
    );
    parts.push(`<text x="${x}" y="100" font-size="17" fill="#111111">${escXml(utcLine)}</text>`);
    parts.push(`<text x="${x}" y="122" font-size="17" fill="#111111">${escXml(coords)}</text>`);
    parts.push(`<text x="${x}" y="150" font-size="17" fill="#111111">Tropical/geocéntrico</text>`);
    parts.push(`<text x="${x}" y="172" font-size="17" fill="#111111">Carta eclíptica</text>`);
    parts.push(
      `<text x="${x}" y="194" font-size="17" fill="#111111">Casas: ${escXml(
        !m.unknownTime && chart.houses.length === 12 ? m.houseSystemEs : "Sin hora"
      )}</text>`
    );
    if (showBrand) {
      parts.push(`<text x="${x}" y="220" font-size="18" font-weight="700" fill="#2A4F9E">Astro Souvenir</text>`);
    }
    parts.push(`</g>`);
  };

  const titleA = isCompSR
    ? `Revolución solar ${rawChart.compositeSolarReturn!.targetYear} (interior)`
    : "Carta natal (interior)";
  const titleB = isTransits
    ? `Tránsitos ${fmtSlashDate(tr!.targetDate)} (exterior)`
    : isCompSR
    ? `Revolución solar ${rawChart.compositeSolarReturn!.targetYear} (exterior)`
    : "Carta natal (exterior)";
  fmtChartHeader(chartA, titleA, 18, "start", true);
  fmtChartHeader(chartB, titleB, W - 18, "end", false);

  // =========================================================================
  // 2. ANILLOS CONCÉNTRICOS DE LA BI-RUEDA
  // =========================================================================
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_OUTER_H_OUT}" fill="#FFFFFF" stroke="#8C96A5" stroke-width="1.35"/>`);
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_OUTER_H_IN}" fill="#FFFFFF" stroke="#8C96A5" stroke-width="1.25"/>`);
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_ZOD_OUT}" fill="#FFFFFF" stroke="#2B3B5E" stroke-width="1.75"/>`);
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_ZOD_IN}" fill="#FFFFFF" stroke="#2B3B5E" stroke-width="1.7"/>`);
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_INNER_H_OUT}" fill="#FFFFFF" stroke="#8C96A5" stroke-width="1.25"/>`);
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_INNER_H_IN}" fill="#FFFFFF" stroke="#8C96A5" stroke-width="1.25"/>`);

  // =========================================================================
  // 3. ANILLO ZODIACAL COMPARTIDO EN EL MEDIO (R_ZOD_IN .. R_ZOD_OUT)
  // =========================================================================
  for (let s = 0; s < 12; s++) {
    const startLon = s * 30;
    const pOut = polar(R_ZOD_OUT, startLon);
    const pIn = polar(R_ZOD_IN, startLon);
    parts.push(
      `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(
        2
      )}" stroke="#2B3B5E" stroke-width="1.35"/>`
    );
    const pSym = polar((R_ZOD_OUT + R_ZOD_IN) / 2, startLon + 15);
    const signInfo = SIGNS_META[s];
    parts.push(renderGlyph(signInfo.key, pSym.x, pSym.y, 35, ELEMENT_COLORS[signInfo.element], 2.2));
  }

  // Marcas de grado en ambos bordes del anillo zodiacal (interior para Carta A, exterior para Carta B)
  for (let d = 0; d < 360; d++) {
    const isTen = d % 10 === 0;
    const isFive = d % 5 === 0;
    const tLen = isTen ? 11 : isFive ? 8 : 5;

    const pi1 = polar(R_ZOD_IN, d);
    const pi2 = polar(R_ZOD_IN - tLen, d);
    parts.push(
      `<line x1="${pi1.x.toFixed(2)}" y1="${pi1.y.toFixed(2)}" x2="${pi2.x.toFixed(2)}" y2="${pi2.y.toFixed(
        2
      )}" stroke="#3B4B6B" stroke-width="${isFive ? "1.1" : "0.7"}"/>`
    );

    const po1 = polar(R_ZOD_OUT, d);
    const po2 = polar(R_ZOD_OUT + tLen, d);
    parts.push(
      `<line x1="${po1.x.toFixed(2)}" y1="${po1.y.toFixed(2)}" x2="${po2.x.toFixed(2)}" y2="${po2.y.toFixed(
        2
      )}" stroke="#3B4B6B" stroke-width="${isFive ? "1.1" : "0.7"}"/>`
    );
  }

  // =========================================================================
  // 4. CASAS DE CARTA A (INTERIOR) Y CASAS DE CARTA B (EXTERIOR)
  // =========================================================================
  if (hasHousesA) {
    for (let i = 0; i < 12; i++) {
      const cusp = chartA.houses[i];
      const isAc = i === 0;
      const isDc = i === 6;
      const isMc = i === 9;
      const pIn = polar(R_INNER_H_IN, cusp.longitude);
      const pOut = polar(R_ZOD_IN, cusp.longitude);
      const stroke = isAc || isDc ? "#CC0000" : isMc ? "#3B62A8" : "#9AA3B2";
      const sw = isAc || isMc ? "1.7" : isDc ? "1.45" : "1.05";
      parts.push(
        `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(
          2
        )}" stroke="${stroke}" stroke-width="${sw}"/>`
      );
      if (isAc) {
        parts.push(drawBiWheelArrow(CX, CY, R_ZOD_IN, lonToAngle(cusp.longitude), "#CC0000", true));
      } else if (isMc) {
        parts.push(drawBiWheelArrow(CX, CY, R_ZOD_IN, lonToAngle(cusp.longitude), "#3B62A8", true));
      }

      const nextCusp = chartA.houses[(i + 1) % 12];
      const span = norm360(nextCusp.longitude - cusp.longitude);
      const pNum = polar((R_INNER_H_IN + R_INNER_H_OUT) / 2, norm360(cusp.longitude + span / 2));
      parts.push(
        `<text x="${pNum.x.toFixed(2)}" y="${(pNum.y + 6).toFixed(
          2
        )}" text-anchor="middle" font-family="${FONT}" font-size="16" fill="#222222">${i + 1}</text>`
      );
    }
  }

  if (hasHousesB) {
    for (let i = 0; i < 12; i++) {
      const cusp = chartB.houses[i];
      const isAc = i === 0;
      const isDc = i === 6;
      const isMc = i === 9;
      const pIn = polar(R_ZOD_OUT, cusp.longitude);
      const pOut = polar(R_OUTER_H_OUT, cusp.longitude);
      const stroke = isAc || isDc ? "#CC0000" : isMc ? "#3B62A8" : "#9AA3B2";
      const sw = isAc || isMc ? "1.65" : isDc ? "1.35" : "1.05";
      parts.push(
        `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(
          2
        )}" stroke="${stroke}" stroke-width="${sw}"/>`
      );
      if (isAc) {
        parts.push(drawBiWheelArrow(CX, CY, R_OUTER_H_OUT, lonToAngle(cusp.longitude), "#CC0000", true));
      } else if (isMc) {
        parts.push(drawBiWheelArrow(CX, CY, R_OUTER_H_OUT, lonToAngle(cusp.longitude), "#3B62A8", true));
      }

      const nextCusp = chartB.houses[(i + 1) % 12];
      const span = norm360(nextCusp.longitude - cusp.longitude);
      const pNum = polar((R_OUTER_H_IN + R_OUTER_H_OUT) / 2, norm360(cusp.longitude + span / 2));
      parts.push(
        `<text x="${pNum.x.toFixed(2)}" y="${(pNum.y + 6.5).toFixed(
          2
        )}" text-anchor="middle" font-family="${FONT}" font-size="17" fill="#222222">${i + 1}</text>`
      );
    }
  }

  // =========================================================================
  // 5. ASPECTOS INTER-CARTA EN EL CÍRCULO INTERIOR (R_INNER_H_IN)
  // =========================================================================
  const lonMapA = new Map<string, number>();
  const lonMapB = new Map<string, number>();
  for (const p of chartA.planets) lonMapA.set(p.key, p.longitude);
  for (const p of chartB.planets) lonMapB.set(p.key, p.longitude);
  if (hasHousesA) {
    lonMapA.set("ac", chartA.houses[0].longitude);
    lonMapA.set("mc", chartA.houses[9].longitude);
  }
  if (hasHousesB) {
    lonMapB.set("ac", chartB.houses[0].longitude);
    lonMapB.set("mc", chartB.houses[9].longitude);
  }

  const biAspects: { keyA: string; keyB: string; aspectKey: string; isPartile: boolean }[] = isTransits
    ? tr!.transitAspects.slice(0, 32).map((a) => ({
        keyA: a.natalPointKey,
        keyB: a.transitPointKey,
        aspectKey: a.aspectKey,
        isPartile: a.isPartile,
      }))
    : syn!.interAspects.slice(0, 32).map((a) => ({
        keyA: a.person1PointKey,
        keyB: a.person2PointKey,
        aspectKey: a.aspectKey,
        isPartile: a.isPartile,
      }));

  for (const asp of biAspects) {
    const l1 = lonMapA.get(asp.keyA);
    const l2 = lonMapB.get(asp.keyB);
    if (l1 === undefined || l2 === undefined) continue;
    const p1 = polar(R_INNER_H_IN, l1);
    const p2 = polar(R_INNER_H_IN, l2);
    const col = aspectColor(asp.aspectKey);
    const sw = asp.isPartile ? "1.95" : "1.3";
    parts.push(
      `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(
        2
      )}" stroke="${col}" stroke-width="${sw}" stroke-opacity="0.86"/>`
    );
  }

  // =========================================================================
  // 6. PLANETAS INTERIORES (CARTA A) CON GRADOS RADIALES HACIA EL CENTRO
  // =========================================================================
  const planetsA = layoutWheelPlanets(
    chartA.planets.filter((p) => p.key !== "true_node" && p.key !== "chiron"),
    10.8
  );
  for (const item of planetsA) {
    const p = item.planet;
    const pCol = WHEEL_PLANET_COLORS[p.key] || "#222222";
    const signCol = ELEMENT_COLORS[p.element];

    const pTick1 = polar(R_ZOD_IN, p.longitude);
    const pTick2 = polar(R_ZOD_IN - 10, p.longitude);
    const pGuide = polar(334, item.dispLon);
    const pGlyph = polar(316, item.dispLon);
    const pDeg = polar(283, item.dispLon);
    const pSign = polar(262, item.dispLon);
    const pMin = polar(243, item.dispLon);
    const pRx = polar(224, item.dispLon);

    parts.push(
      `<line x1="${pTick1.x.toFixed(2)}" y1="${pTick1.y.toFixed(2)}" x2="${pTick2.x.toFixed(2)}" y2="${pTick2.y.toFixed(
        2
      )}" stroke="${pCol}" stroke-width="1.6"/>`
    );
    parts.push(
      `<line x1="${pTick2.x.toFixed(2)}" y1="${pTick2.y.toFixed(2)}" x2="${pGuide.x.toFixed(2)}" y2="${pGuide.y.toFixed(
        2
      )}" stroke="#B0BAC8" stroke-width="0.9"/>`
    );
    parts.push(renderGlyph(p.key, pGlyph.x, pGlyph.y, 31, pCol, 2.2));
    parts.push(
      `<text x="${pDeg.x.toFixed(2)}" y="${(pDeg.y + 5).toFixed(
        2
      )}" text-anchor="middle" font-family="${FONT}" font-size="14.5" font-weight="700" fill="#111111">${pad2(
        p.degree
      )}°</text>`
    );
    parts.push(renderGlyph(p.signKey, pSign.x, pSign.y, 14, signCol, 2.0));
    parts.push(
      `<text x="${pMin.x.toFixed(2)}" y="${(pMin.y + 4.5).toFixed(
        2
      )}" text-anchor="middle" font-family="${FONT}" font-size="12.5" fill="#6E7887">${pad2(p.minute)}'</text>`
    );
    if (p.displayRetrograde) {
      parts.push(
        `<text x="${pRx.x.toFixed(2)}" y="${(pRx.y + 4.5).toFixed(
          2
        )}" text-anchor="middle" font-family="${FONT}" font-size="12.5" font-weight="700" fill="#222222">℞</text>`
      );
    }
  }

  // =========================================================================
  // 7. PLANETAS EXTERIORES (CARTA B) POR ENCIMA DEL ZODÍACO CON GRADOS RADIALES
  // =========================================================================
  const planetsB = layoutWheelPlanets(
    chartB.planets.filter((p) => p.key !== "true_node" && p.key !== "chiron"),
    9.2
  );
  for (const item of planetsB) {
    const p = item.planet;
    const pCol = WHEEL_PLANET_COLORS[p.key] || "#222222";
    const signCol = ELEMENT_COLORS[p.element];

    const pTick1 = polar(R_ZOD_OUT, p.longitude);
    const pTick2 = polar(R_ZOD_OUT + 10, p.longitude);
    const pGuide = polar(440, item.dispLon);
    const pGlyph = polar(458, item.dispLon);
    const pDeg = polar(490, item.dispLon);
    const pSign = polar(510, item.dispLon);
    const pMin = polar(528, item.dispLon);
    const pRx = polar(542, item.dispLon);

    parts.push(
      `<line x1="${pTick1.x.toFixed(2)}" y1="${pTick1.y.toFixed(2)}" x2="${pTick2.x.toFixed(2)}" y2="${pTick2.y.toFixed(
        2
      )}" stroke="${pCol}" stroke-width="1.6"/>`
    );
    parts.push(
      `<line x1="${pTick2.x.toFixed(2)}" y1="${pTick2.y.toFixed(2)}" x2="${pGuide.x.toFixed(2)}" y2="${pGuide.y.toFixed(
        2
      )}" stroke="#B0BAC8" stroke-width="0.9"/>`
    );
    parts.push(renderGlyph(p.key, pGlyph.x, pGlyph.y, 33, pCol, 2.25));
    parts.push(
      `<text x="${pDeg.x.toFixed(2)}" y="${(pDeg.y + 5).toFixed(
        2
      )}" text-anchor="middle" font-family="${FONT}" font-size="14.5" font-weight="700" fill="#111111">${pad2(
        p.degree
      )}°</text>`
    );
    parts.push(renderGlyph(p.signKey, pSign.x, pSign.y, 14, signCol, 2.0));
    parts.push(
      `<text x="${pMin.x.toFixed(2)}" y="${(pMin.y + 4.5).toFixed(
        2
      )}" text-anchor="middle" font-family="${FONT}" font-size="12.5" fill="#6E7887">${pad2(p.minute)}'</text>`
    );
    if (p.displayRetrograde) {
      parts.push(
        `<text x="${pRx.x.toFixed(2)}" y="${(pRx.y + 4.5).toFixed(
          2
        )}" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="700" fill="#222222">℞</text>`
      );
    }
  }

  // =========================================================================
  // 8. TABLAS COMPACTAS DE CÚSPIDES EN LAS ESQUINAS INFERIORES (CARTA A izq · CARTA B der)
  // =========================================================================
  parts.push(renderCompactCuspBox(14, 1076, 162, chartA, FONT));
  parts.push(renderCompactCuspBox(W - 176, 1076, 162, chartB, FONT));

  parts.push(`</svg>`);
  return parts.join("\n");
}

/**
 * Genera el SVG de Revolución Solar (1240×1120) fiel a la referencia:
 * metadatos arriba a la izquierda, cuadro compacto de cúspides arriba a la derecha,
 * rueda central grande con planetas grandes en color, grados/signo/minutos radiales y ejes AC/MC.
 */
function buildSolarReturnSvg(rawChart: RawChartData): string {
  const W = 1240;
  const H = 1120;
  const FONT = "Arial, Helvetica, 'DejaVu Sans', sans-serif";
  const meta = rawChart.metadata;
  const sr = rawChart.solarReturn!;
  const hasHouses = !meta.unknownTime && rawChart.houses.length === 12;
  const ascLon = hasHouses ? rawChart.houses[0].longitude : 0;

  const CX = 552;
  const CY = 562;
  const R_OUT = 532;
  const R_ZOD_IN = 446;
  const R_HOUSE_RING_OUT = 266;
  const R_HOUSE_RING_IN = 224;

  const lonToAngle = (lon: number): number => 180 - norm360(lon - ascLon);
  const polar = (r: number, lon: number): { x: number; y: number } => {
    const rad = degToRad(lonToAngle(lon));
    return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
  };

  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF"/>`);

  // 1. Metadatos arriba izquierda
  const localDate = fmtSlashDate(sr.exactLocalDate);
  const localTime = sr.exactLocalTimeSeconds || `${sr.exactLocalTime}:00`;
  const tzTag = meta.utcOffset ? ` (${meta.utcOffset.replace("UTC", "")})` : "";
  const utcLine = fmtUtcLine(sr.exactUtcDateTime);
  const coords = fmtCoordsColon(meta.latitude, meta.longitude);

  parts.push(`<g font-family="${FONT}">`);
  parts.push(`<text x="16" y="28" font-size="18.5" font-weight="700" fill="#111111">Revolución solar ${sr.targetYear}</text>`);
  parts.push(`<text x="16" y="52" font-size="18.5" font-weight="700" fill="#2A4F9E">${escXml(meta.fullName)}</text>`);
  parts.push(`<text x="16" y="76" font-size="17" fill="#111111">${escXml(`${localDate} ${localTime}${tzTag}`)}</text>`);
  parts.push(`<text x="16" y="98" font-size="17" fill="#111111">${escXml(utcLine)}</text>`);
  parts.push(`<text x="16" y="120" font-size="17" fill="#111111">${escXml(coords)}</text>`);
  parts.push(`<text x="16" y="148" font-size="17" fill="#111111">Tropical/geocéntrico</text>`);
  parts.push(`<text x="16" y="170" font-size="17" fill="#111111">Carta eclíptica</text>`);
  parts.push(
    `<text x="16" y="192" font-size="17" fill="#111111">Casas: ${escXml(
      hasHouses ? meta.houseSystemEs : "Sin hora"
    )}</text>`
  );
  parts.push(`<text x="16" y="218" font-size="18" font-weight="700" fill="#2A4F9E">Astro Souvenir</text>`);
  parts.push(`</g>`);

  // 2. Cuadro compacto de cúspides arriba derecha
  parts.push(renderCompactCuspBox(W - 182, 18, 166, rawChart, FONT));

  // 3. Anillos de la rueda
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_OUT}" fill="#FFFFFF" stroke="#2B3B5E" stroke-width="1.6"/>`);
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_ZOD_IN}" fill="#FFFFFF" stroke="#2B3B5E" stroke-width="1.5"/>`);
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_HOUSE_RING_OUT}" fill="#FFFFFF" stroke="#8C96A5" stroke-width="1.2"/>`);
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_HOUSE_RING_IN}" fill="#FFFFFF" stroke="#8C96A5" stroke-width="1.2"/>`);

  // 4. Anillo zodiacal
  for (let s = 0; s < 12; s++) {
    const startLon = s * 30;
    const pOut = polar(R_OUT, startLon);
    const pIn = polar(R_ZOD_IN, startLon);
    parts.push(
      `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(
        2
      )}" stroke="#2B3B5E" stroke-width="1.35"/>`
    );
    const pSym = polar((R_OUT + R_ZOD_IN) / 2, startLon + 15);
    const signInfo = SIGNS_META[s];
    parts.push(renderGlyph(signInfo.key, pSym.x, pSym.y, 38, ELEMENT_COLORS[signInfo.element], 2.3));
  }

  for (let d = 0; d < 360; d++) {
    const isTen = d % 10 === 0;
    const isFive = d % 5 === 0;
    const tLen = isTen ? 13 : isFive ? 9 : 5.5;
    const p1 = polar(R_ZOD_IN, d);
    const p2 = polar(R_ZOD_IN - tLen, d);
    parts.push(
      `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(
        2
      )}" stroke="#3B4B6B" stroke-width="${isFive ? "1.15" : "0.75"}"/>`
    );
  }

  // 5. Casas y ejes AC/MC
  if (hasHouses) {
    for (let i = 0; i < 12; i++) {
      const cusp = rawChart.houses[i];
      const isAc = i === 0;
      const isDc = i === 6;
      const isMc = i === 9;
      const pIn = polar(R_HOUSE_RING_IN, cusp.longitude);
      const pOut = polar(R_ZOD_IN, cusp.longitude);
      const stroke = isAc || isDc ? "#CC0000" : isMc ? "#3B62A8" : "#9AA3B2";
      const sw = isAc || isMc ? "1.8" : isDc ? "1.45" : "1.05";
      parts.push(
        `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(
          2
        )}" stroke="${stroke}" stroke-width="${sw}"/>`
      );
      if (isAc) {
        parts.push(drawBiWheelArrow(CX, CY, R_ZOD_IN, lonToAngle(cusp.longitude), "#CC0000", true));
      } else if (isMc) {
        parts.push(drawBiWheelArrow(CX, CY, R_ZOD_IN, lonToAngle(cusp.longitude), "#3B62A8", true));
      }

      const nextCusp = rawChart.houses[(i + 1) % 12];
      const span = norm360(nextCusp.longitude - cusp.longitude);
      const pNum = polar((R_HOUSE_RING_IN + R_HOUSE_RING_OUT) / 2, norm360(cusp.longitude + span / 2));
      parts.push(
        `<text x="${pNum.x.toFixed(2)}" y="${(pNum.y + 6.5).toFixed(
          2
        )}" text-anchor="middle" font-family="${FONT}" font-size="18" fill="#222222">${i + 1}</text>`
      );
    }
  }

  // 6. Líneas de aspectos dentro de R_HOUSE_RING_IN
  const lonMap = new Map<string, number>();
  for (const p of rawChart.planets) lonMap.set(p.key, p.longitude);
  if (hasHouses) {
    lonMap.set("ac", rawChart.houses[0].longitude);
    lonMap.set("mc", rawChart.houses[9].longitude);
  }
  const majorKeySet = new Set(["conjunction", "opposition", "square", "trine", "sextile", "quincunx"]);
  for (const asp of rawChart.aspects) {
    if (!majorKeySet.has(asp.aspectKey)) continue;
    if (asp.point1Key === "true_node" || asp.point2Key === "true_node") continue;
    if (asp.point1Key === "chiron" || asp.point2Key === "chiron") continue;
    const l1 = lonMap.get(asp.point1Key);
    const l2 = lonMap.get(asp.point2Key);
    if (l1 === undefined || l2 === undefined) continue;
    const p1 = polar(R_HOUSE_RING_IN, l1);
    const p2 = polar(R_HOUSE_RING_IN, l2);
    parts.push(
      `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(
        2
      )}" stroke="${aspectColor(asp.aspectKey)}" stroke-width="${asp.isPartile ? "1.95" : "1.3"}" stroke-opacity="0.88"/>`
    );
  }

  // 7. Planetas grandes en color con grados/signo/minutos radiales
  const wheelPlanets = layoutWheelPlanets(
    rawChart.planets.filter((p) => p.key !== "true_node" && p.key !== "chiron"),
    10.4
  );
  for (const item of wheelPlanets) {
    const p = item.planet;
    const pCol = WHEEL_PLANET_COLORS[p.key] || "#222222";
    const signCol = ELEMENT_COLORS[p.element];

    const pTick1 = polar(R_ZOD_IN, p.longitude);
    const pTick2 = polar(R_ZOD_IN - 12, p.longitude);
    const pGuide = polar(422, item.dispLon);
    const pGlyph = polar(402, item.dispLon);
    const pDeg = polar(366, item.dispLon);
    const pSign = polar(342, item.dispLon);
    const pMin = polar(319, item.dispLon);
    const pRx = polar(296, item.dispLon);

    parts.push(
      `<line x1="${pTick1.x.toFixed(2)}" y1="${pTick1.y.toFixed(2)}" x2="${pTick2.x.toFixed(2)}" y2="${pTick2.y.toFixed(
        2
      )}" stroke="${pCol}" stroke-width="1.65"/>`
    );
    parts.push(
      `<line x1="${pTick2.x.toFixed(2)}" y1="${pTick2.y.toFixed(2)}" x2="${pGuide.x.toFixed(2)}" y2="${pGuide.y.toFixed(
        2
      )}" stroke="#B0BAC8" stroke-width="0.95"/>`
    );
    parts.push(renderGlyph(p.key, pGlyph.x, pGlyph.y, 34, pCol, 2.3));
    parts.push(
      `<text x="${pDeg.x.toFixed(2)}" y="${(pDeg.y + 5.5).toFixed(
        2
      )}" text-anchor="middle" font-family="${FONT}" font-size="16" font-weight="700" fill="#111111">${pad2(
        p.degree
      )}°</text>`
    );
    parts.push(renderGlyph(p.signKey, pSign.x, pSign.y, 15.5, signCol, 2.05));
    parts.push(
      `<text x="${pMin.x.toFixed(2)}" y="${(pMin.y + 4.5).toFixed(
        2
      )}" text-anchor="middle" font-family="${FONT}" font-size="13.5" fill="#6E7887">${pad2(p.minute)}'</text>`
    );
    if (p.displayRetrograde) {
      parts.push(
        `<text x="${pRx.x.toFixed(2)}" y="${(pRx.y + 5).toFixed(
          2
        )}" text-anchor="middle" font-family="${FONT}" font-size="14" font-weight="700" fill="#222222">℞</text>`
      );
    }
  }

  parts.push(`</svg>`);
  return parts.join("\n");
}

/**
 * Genera el SVG A4 vertical (1240×1754) para Carta Natal,
 * formato lámina (1240×1120) para Revolución Solar,
 * o Bi-Rueda (1240×1400) para Sinastría / Revolución Solar Compuesta.
 */
export function buildAstrodienstSvg(rawChart: RawChartData): string {
  if (
    ((rawChart.chartType === "synastry" || rawChart.chartType === "solar_return_composite") && rawChart.synastry) ||
    (rawChart.chartType === "transits" && rawChart.transits)
  ) {
    return buildBiWheelSvg(rawChart);
  }
  if (rawChart.chartType === "solar_return" && rawChart.solarReturn) {
    return buildSolarReturnSvg(rawChart);
  }
  const W = 1240;
  const H = 1754;
  const FONT = "Arial, Helvetica, 'DejaVu Sans', sans-serif";
  const meta = rawChart.metadata;
  const hasHouses = !meta.unknownTime && rawChart.houses.length === 12;
  const ascLon = hasHouses ? rawChart.houses[0].longitude : 0;

  const isSolarReturn = rawChart.chartType === "solar_return" && Boolean(rawChart.solarReturn);
  const chartKindTitle = isSolarReturn
    ? `Revolución solar ${rawChart.solarReturn!.targetYear}`
    : "Carta natal";

  // Coordenadas de la rueda (mitad superior derecha, con banda amplia para glifo + grado + signo + minuto radiales)
  const CX = 812;
  const CY = 452;
  const R_OUT = 396;
  const R_ZOD_IN = 332;
  const R_HOUSE_RING_OUT = 178;
  const R_HOUSE_RING_IN = 146;

  const lonToAngle = (lon: number): number => 180 - norm360(lon - ascLon);
  const polar = (r: number, lon: number): { x: number; y: number } => {
    const rad = degToRad(lonToAngle(lon));
    return {
      x: CX + r * Math.cos(rad),
      y: CY + r * Math.sin(rad),
    };
  };

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
  );
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF"/>`);

  // =========================================================================
  // 1. ENCABEZADO SUPERIOR IZQUIERDO + METADATOS NATALES
  // =========================================================================
  const localDateStr = isSolarReturn
    ? fmtSlashDate(rawChart.solarReturn!.exactLocalDate)
    : fmtSlashDate(meta.birthDate);
  const localTimeStr = meta.unknownTime
    ? "Sin hora exacta"
    : isSolarReturn
    ? rawChart.solarReturn!.exactLocalTimeSeconds || `${rawChart.solarReturn!.exactLocalTime}:00`
    : `${meta.effectiveLocalTime}:00`;
  const tzTag = meta.utcOffset ? ` (${meta.utcOffset.replace("UTC", "")})` : "";
  const utcLine = isSolarReturn
    ? fmtUtcLine(rawChart.solarReturn!.exactUtcDateTime)
    : fmtUtcLine(meta.utcDateTime);
  const locLines = wrapTextLines(meta.locationName, 34);
  const coordsLine = fmtCoordsColon(meta.latitude, meta.longitude);

  parts.push(`<g font-family="${FONT}">`);
  parts.push(`<text x="34" y="44" font-size="20" fill="#3B62A8">Carta Natal Online · Astro Souvenir</text>`);

  parts.push(`<text x="34" y="84" font-size="22" font-weight="700" fill="#111111">${escXml(chartKindTitle)}</text>`);
  parts.push(`<text x="34" y="128" font-size="22" font-weight="700" fill="#111111">${escXml(meta.fullName)}</text>`);

  parts.push(
    `<text x="34" y="172" font-size="20.5" fill="#111111">${escXml(
      meta.unknownTime ? `${localDateStr} (${localTimeStr})` : `${localDateStr} ${localTimeStr}${tzTag}`
    )}</text>`
  );
  parts.push(`<text x="34" y="200" font-size="20.5" fill="#111111">${escXml(utcLine)}</text>`);

  let curY = 240;
  for (const ln of locLines) {
    parts.push(`<text x="34" y="${curY}" font-size="20" fill="#111111">${escXml(ln)}</text>`);
    curY += 26;
  }
  parts.push(`<text x="34" y="${curY}" font-size="20" fill="#111111">${escXml(coordsLine)}</text>`);
  curY += 40;
  parts.push(`<text x="34" y="${curY}" font-size="20" fill="#111111">Tropical/geocéntrico</text>`);
  parts.push(`<text x="34" y="${curY + 26}" font-size="20" fill="#111111">Carta eclíptica</text>`);
  parts.push(
    `<text x="34" y="${curY + 52}" font-size="20" fill="#111111">Casas: ${escXml(
      hasHouses ? meta.houseSystemEs : "Sin hora exacta"
    )}</text>`
  );
  parts.push(`</g>`);

  // =========================================================================
  // 2. CAJA "GENERALIDADES" (Barras porcentuales de Elementos y Modalidades)
  // =========================================================================
  const genX = 34;
  const genY = 406;
  const genW = 364;
  const genH = 312;

  parts.push(
    `<rect x="${genX}" y="${genY}" width="${genW}" height="${genH}" rx="7" fill="#FFFFFF" stroke="#CCCCCC" stroke-width="1.4"/>`
  );
  parts.push(`<g font-family="${FONT}">`);
  parts.push(`<text x="${genX + 18}" y="${genY + 40}" font-size="21" fill="#111111">Generalidades</text>`);

  const totalEl =
    rawChart.elementTotals.fire +
      rawChart.elementTotals.earth +
      rawChart.elementTotals.air +
      rawChart.elementTotals.water || 1;
  const totalMod =
    rawChart.modalityTotals.cardinal +
      rawChart.modalityTotals.fixed +
      rawChart.modalityTotals.mutable || 1;

  const elemRows: { key: ElementKey; label: string; color: string }[] = [
    { key: "fire", label: "Fuego", color: "#CC0000" },
    { key: "earth", label: "Tierra", color: "#0F8A24" },
    { key: "air", label: "Aire", color: "#FF8800" },
    { key: "water", label: "Agua", color: "#0066CC" },
  ];
  const modRows: { key: ModalityKey; label: string; color: string }[] = [
    { key: "cardinal", label: "Cardinal", color: "#333333" },
    { key: "fixed", label: "Fijo", color: "#666666" },
    { key: "mutable", label: "Mutable", color: "#999999" },
  ];

  const barStartX = genX + 190;
  const barMaxW = 154;

  elemRows.forEach((er, idx) => {
    const ry = genY + 80 + idx * 29;
    const pct = (rawChart.elementTotals[er.key] / totalEl) * 100;
    const bw = Math.max(3, Math.round((pct / 100) * barMaxW));
    parts.push(`<text x="${genX + 20}" y="${ry}" font-size="19.5" fill="#111111">${er.label}</text>`);
    parts.push(
      `<text x="${barStartX - 10}" y="${ry}" text-anchor="end" font-size="19.5" fill="#111111">${pct.toFixed(2)}%</text>`
    );
    parts.push(`<rect x="${barStartX}" y="${ry - 17}" width="${bw}" height="21" fill="${er.color}"/>`);
  });

  modRows.forEach((mr, idx) => {
    const ry = genY + 216 + idx * 29;
    const pct = (rawChart.modalityTotals[mr.key] / totalMod) * 100;
    const bw = Math.max(3, Math.round((pct / 100) * barMaxW));
    parts.push(`<text x="${genX + 20}" y="${ry}" font-size="19.5" fill="#111111">${mr.label}</text>`);
    parts.push(
      `<text x="${barStartX - 10}" y="${ry}" text-anchor="end" font-size="19.5" fill="#111111">${pct.toFixed(2)}%</text>`
    );
    parts.push(`<rect x="${barStartX}" y="${ry - 17}" width="${bw}" height="21" fill="${mr.color}"/>`);
  });
  parts.push(`</g>`);

  // =========================================================================
  // 3. RUEDA ECLÍPTICA CLÁSICA (Mitad Superior Derecha)
  // =========================================================================
  // Anillos base
  parts.push(
    `<circle cx="${CX}" cy="${CY}" r="${R_OUT}" fill="#FFFFFF" stroke="#2B3B5E" stroke-width="1.8"/>`
  );
  parts.push(
    `<circle cx="${CX}" cy="${CY}" r="${R_ZOD_IN}" fill="#FFFFFF" stroke="#2B3B5E" stroke-width="1.6"/>`
  );
  parts.push(
    `<circle cx="${CX}" cy="${CY}" r="${R_HOUSE_RING_OUT}" fill="#FFFFFF" stroke="#7A869A" stroke-width="1.25"/>`
  );
  parts.push(
    `<circle cx="${CX}" cy="${CY}" r="${R_HOUSE_RING_IN}" fill="#FFFFFF" stroke="#7A869A" stroke-width="1.25"/>`
  );

  // Divisiones de los 12 signos y glifos zodiacales coloreados por elemento
  for (let s = 0; s < 12; s++) {
    const startLon = s * 30;
    const pOut = polar(R_OUT, startLon);
    const pIn = polar(R_ZOD_IN, startLon);
    parts.push(
      `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(
        2
      )}" stroke="#2B3B5E" stroke-width="1.35"/>`
    );

    const midLon = startLon + 15;
    const pSym = polar((R_OUT + R_ZOD_IN) / 2, midLon);
    const signInfo = SIGNS_META[s];
    parts.push(renderGlyph(signInfo.key, pSym.x, pSym.y, 32, ELEMENT_COLORS[signInfo.element], 1.9));
  }

  // Marcas de grado (1°, 5°, 10°) a lo largo del borde interno del zodíaco
  for (let d = 0; d < 360; d++) {
    const isTen = d % 10 === 0;
    const isFive = d % 5 === 0;
    const tickLen = isTen ? 13 : isFive ? 10 : 6;
    const p1 = polar(R_ZOD_IN, d);
    const p2 = polar(R_ZOD_IN - tickLen, d);
    parts.push(
      `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(
        2
      )}" stroke="#3B4B6B" stroke-width="${isFive ? "1.15" : "0.75"}"/>`
    );
  }

  // Cúspides de Casas (1..12) + Flecha Roja en Ascendente (C1) y eje DC (C7) + Números 1..12
  if (hasHouses) {
    for (let i = 0; i < 12; i++) {
      const cusp = rawChart.houses[i];
      const isAc = i === 0;
      const isDc = i === 6;
      const isMc = i === 9;
      const pInner = polar(R_HOUSE_RING_IN, cusp.longitude);
      const pHouseOut = polar(R_HOUSE_RING_OUT, cusp.longitude);
      const pOuter = polar(R_ZOD_IN, cusp.longitude);

      if (isAc) {
        // Eje del Ascendente destacado con flecha roja hacia la izquierda
        parts.push(
          `<line x1="${pInner.x.toFixed(2)}" y1="${pInner.y.toFixed(2)}" x2="${pOuter.x.toFixed(
            2
          )}" y2="${pOuter.y.toFixed(2)}" stroke="#CC0000" stroke-width="1.8"/>`
        );
        const ax = pOuter.x;
        const ay = pOuter.y;
        parts.push(
          `<polyline points="${(ax + 12).toFixed(1)},${(ay - 8).toFixed(1)} ${(ax + 1).toFixed(1)},${ay.toFixed(
            1
          )} ${(ax + 12).toFixed(1)},${(ay + 8).toFixed(1)}" fill="none" stroke="#CC0000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
        );
      } else if (isDc) {
        // Eje Descendente: trazo rojo en el anillo de casas y gris fino hacia afuera (como la referencia)
        parts.push(
          `<line x1="${pInner.x.toFixed(2)}" y1="${pInner.y.toFixed(2)}" x2="${pHouseOut.x.toFixed(
            2
          )}" y2="${pHouseOut.y.toFixed(2)}" stroke="#CC0000" stroke-width="1.6"/>`
        );
        parts.push(
          `<line x1="${pHouseOut.x.toFixed(2)}" y1="${pHouseOut.y.toFixed(2)}" x2="${pOuter.x.toFixed(
            2
          )}" y2="${pOuter.y.toFixed(2)}" stroke="#8A96A8" stroke-width="1.25"/>`
        );
      } else {
        parts.push(
          `<line x1="${pInner.x.toFixed(2)}" y1="${pInner.y.toFixed(2)}" x2="${pOuter.x.toFixed(
            2
          )}" y2="${pOuter.y.toFixed(2)}" stroke="${isMc ? "#3B62A8" : "#9AA3B2"}" stroke-width="${
            isMc ? "1.65" : "1.1"
          }"/>`
        );
      }

      // Número de casa centrado en el anillo [146..178]
      const nextCusp = rawChart.houses[(i + 1) % 12];
      const span = norm360(nextCusp.longitude - cusp.longitude);
      const midHouseLon = norm360(cusp.longitude + span / 2);
      const pNum = polar((R_HOUSE_RING_IN + R_HOUSE_RING_OUT) / 2, midHouseLon);
      parts.push(
        `<text x="${pNum.x.toFixed(2)}" y="${(pNum.y + 6).toFixed(
          2
        )}" text-anchor="middle" font-family="${FONT}" font-size="16.5" fill="#222222">${i + 1}</text>`
      );
    }
  }

  // Aspectos dentro del círculo central (anclados en R_HOUSE_RING_IN para no pisar los números de casa)
  const pointLonMap = new Map<string, number>();
  for (const p of rawChart.planets) pointLonMap.set(p.key, p.longitude);
  if (hasHouses) {
    pointLonMap.set("ac", rawChart.houses[0].longitude);
    pointLonMap.set("mc", rawChart.houses[9].longitude);
  }

  const sortedAspects = rawChart.aspects
    .slice()
    .sort((a, b) => {
      if (a.major !== b.major) return a.major ? -1 : 1;
      return a.orb - b.orb;
    });

  // En la rueda dibujamos aspectos mayores + quincuncio entre planetas reales (sin enredar el centro)
  for (const asp of sortedAspects) {
    if (!asp.major && asp.aspectKey !== "quincunx") continue;
    if (asp.point1Key === "ac" || asp.point1Key === "mc" || asp.point2Key === "ac" || asp.point2Key === "mc") continue;
    if (asp.point1Key === "true_node" || asp.point2Key === "true_node" || asp.point1Key === "chiron" || asp.point2Key === "chiron") continue;
    if (asp.aspectKey === "conjunction" && asp.orb > 6.5) continue;

    const lon1 = pointLonMap.get(asp.point1Key);
    const lon2 = pointLonMap.get(asp.point2Key);
    if (lon1 === undefined || lon2 === undefined) continue;

    const p1 = polar(R_HOUSE_RING_IN, lon1);
    const p2 = polar(R_HOUSE_RING_IN, lon2);
    const colHex = aspectColor(asp.aspectKey);
    const strokeW = asp.isPartile ? "1.95" : asp.major ? "1.35" : "1.1";

    parts.push(
      `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(
        2
      )}" stroke="${colHex}" stroke-width="${strokeW}" stroke-opacity="0.86"/>`
    );
  }

  // Glifos planetarios en la rueda + ticks exactos + grados, signo y minutos radialmente hacia el centro
  // (Planeta arriba -> grado abajo; planeta abajo -> grado arriba; planeta a la derecha -> grado a la izquierda; izquierda -> derecha)
  const wheelPlanets = layoutWheelPlanets(rawChart.planets, 10.6);
  for (const item of wheelPlanets) {
    const p = item.planet;
    const pCol = WHEEL_PLANET_COLORS[p.key] || "#222222";
    const signCol = ELEMENT_COLORS[p.element];

    const pTickOut = polar(R_ZOD_IN, p.longitude);
    const pTickIn = polar(R_ZOD_IN - 12, p.longitude);
    const pGuideEnd = polar(310, item.dispLon);
    const pGlyph = polar(294, item.dispLon);
    const pDeg = polar(264, item.dispLon);
    const pSign = polar(244, item.dispLon);
    const pMin = polar(225, item.dispLon);
    const pRx = polar(207, item.dispLon);

    // Marca exacta del grado verdadero sobre el borde zodiacal
    parts.push(
      `<line x1="${pTickOut.x.toFixed(2)}" y1="${pTickOut.y.toFixed(2)}" x2="${pTickIn.x.toFixed(
        2
      )}" y2="${pTickIn.y.toFixed(2)}" stroke="${pCol}" stroke-width="1.6"/>`
    );
    // Línea guía fina desde el grado verdadero hasta el glifo (mantiene referencia visual exacta con la cúspide)
    parts.push(
      `<line x1="${pTickIn.x.toFixed(2)}" y1="${pTickIn.y.toFixed(2)}" x2="${pGuideEnd.x.toFixed(
        2
      )}" y2="${pGuideEnd.y.toFixed(2)}" stroke="#B0BAC8" stroke-width="0.9"/>`
    );
    // Marca fina en el borde del círculo interno de aspectos en su longitud real
    const pInTickOut = polar(R_HOUSE_RING_IN + 5, p.longitude);
    const pInTickIn = polar(R_HOUSE_RING_IN, p.longitude);
    parts.push(
      `<line x1="${pInTickOut.x.toFixed(2)}" y1="${pInTickOut.y.toFixed(2)}" x2="${pInTickIn.x.toFixed(
        2
      )}" y2="${pInTickIn.y.toFixed(2)}" stroke="${pCol}" stroke-width="1.15"/>`
    );

    // 1. Glifo planetario
    parts.push(renderGlyph(p.key, pGlyph.x, pGlyph.y, 24, pCol, 1.9));

    // 2. Grado (DD°) hacia el interior radial
    parts.push(
      `<text x="${pDeg.x.toFixed(2)}" y="${(pDeg.y + 4.5).toFixed(
        2
      )}" text-anchor="middle" font-family="${FONT}" font-size="13.5" font-weight="700" fill="#111111">${pad2(
        p.degree
      )}°</text>`
    );

    // 3. Glifo pequeño del signo (coloreado por elemento)
    parts.push(renderGlyph(p.signKey, pSign.x, pSign.y, 13, signCol, 1.9));

    // 4. Minutos (MM') hacia el interior radial
    parts.push(
      `<text x="${pMin.x.toFixed(2)}" y="${(pMin.y + 4).toFixed(
        2
      )}" text-anchor="middle" font-family="${FONT}" font-size="12" fill="#555555">${pad2(p.minute)}'</text>`
    );

    // 5. Indicador de retrógrado (Rx) si corresponde
    if (p.displayRetrograde) {
      parts.push(
        `<text x="${pRx.x.toFixed(2)}" y="${(pRx.y + 4).toFixed(
          2
        )}" text-anchor="middle" font-family="${FONT}" font-size="11.5" font-weight="700" fill="#222222">Rx</text>`
      );
    }
  }

  // Marca inferior derecha bajo la rueda
  parts.push(
    `<text x="1202" y="852" text-anchor="end" font-family="${FONT}" font-size="22" font-weight="700" fill="#1B2A59">astro-souvenir</text>`
  );

  // =========================================================================
  // 4. TRES COLUMNAS INFERIORES: CASAS · PLANETAS · ASPECTOS
  // =========================================================================
  const tableHeaderY = 904;
  const firstRowY = 954;
  const rowStep = 50;

  parts.push(`<g font-family="${FONT}">`);

  // --- COLUMNA 1: CASAS ---
  const c1X = 34;
  const c1W = 362;
  parts.push(
    `<text x="${c1X}" y="${tableHeaderY}" font-size="20.5" font-weight="700" fill="#111111">Casas (${escXml(
      hasHouses ? meta.houseSystemEs : "Sin hora"
    )})</text>`
  );

  if (hasHouses) {
    rawChart.houses.forEach((h, idx) => {
      const ry = firstRowY + idx * rowStep;
      const lbl =
        h.house === 1 ? "C1 (AC)" : h.house === 10 ? "C10 (MC)" : `C${h.house}`;
      const elCol = ELEMENT_COLORS[SIGN_ELEMENT_MAP[h.signKey] || "fire"];
      parts.push(`<text x="${c1X + 4}" y="${ry}" font-size="19.5" fill="#222222">${lbl}</text>`);
      parts.push(renderGlyph(h.signKey, c1X + 228, ry - 6, 22, elCol, 1.85));
      parts.push(
        `<text x="${c1X + 245}" y="${ry}" font-size="19.5" fill="#222222">${fmtDms(
          h.degree,
          h.minute,
          h.second
        )}</text>`
      );
      parts.push(
        `<line x1="${c1X}" y1="${ry + 14}" x2="${c1X + c1W}" y2="${ry + 14}" stroke="#DDDDDD" stroke-width="1.15"/>`
      );
    });
  } else {
    parts.push(
      `<text x="${c1X + 4}" y="${firstRowY}" font-size="18" fill="#666666">Requiere hora de nacimiento exacta.</text>`
    );
  }

  // --- COLUMNA 2: PLANETAS ---
  const c2X = 446;
  const c2W = 356;
  parts.push(
    `<text x="${c2X}" y="${tableHeaderY}" font-size="20.5" font-weight="700" fill="#111111">Planetas</text>`
  );

  rawChart.planets.forEach((p: PlanetPosition, idx: number) => {
    const ry = firstRowY + idx * rowStep;
    const elCol = ELEMENT_COLORS[p.element];
    parts.push(renderGlyph(p.key, c2X + 18, ry - 6, 22, "#111111", 1.85));
    parts.push(
      `<text x="${c2X + 36}" y="${ry - 1}" font-size="14" fill="#666666">${escXml(p.nameEs)}</text>`
    );
    parts.push(renderGlyph(p.signKey, c2X + 174, ry - 6, 21, elCol, 1.85));
    const dmsTxt = `${fmtDms(p.degree, p.minute, p.second)}${p.displayRetrograde ? " R" : ""}`;
    parts.push(`<text x="${c2X + 190}" y="${ry}" font-size="19" fill="#222222">${escXml(dmsTxt)}</text>`);
    if (p.mathematicalHouse) {
      parts.push(
        `<text x="${c2X + c2W - 4}" y="${ry}" text-anchor="end" font-size="19.5" fill="#CC0000">${p.mathematicalHouse}</text>`
      );
    }
    parts.push(
      `<line x1="${c2X}" y1="${ry + 14}" x2="${c2X + c2W}" y2="${ry + 14}" stroke="#DDDDDD" stroke-width="1.15"/>`
    );
  });

  // --- COLUMNA 3: ASPECTOS ---
  const c3X = 854;
  const c3W = 352;
  parts.push(
    `<text x="${c3X}" y="${tableHeaderY}" font-size="20.5" font-weight="700" fill="#111111">Aspectos</text>`
  );

  const displayAspects: AspectItem[] = sortedAspects.slice(0, 12);
  displayAspects.forEach((asp, idx) => {
    const ry = firstRowY + idx * rowStep;
    const aCol = aspectColor(asp.aspectKey);

    // Punto 1
    if (asp.point1Key === "ac" || asp.point1Key === "mc") {
      parts.push(
        `<text x="${c3X + 18}" y="${ry}" text-anchor="middle" font-size="17" font-weight="700" fill="#111111">${asp.point1Key.toUpperCase()}</text>`
      );
    } else {
      parts.push(renderGlyph(asp.point1Key, c3X + 18, ry - 6, 21, "#111111", 1.85));
    }

    // Ángulo exacto coloreado (0°, 60°, 90°, 120°, 180°, etc.)
    parts.push(
      `<text x="${c3X + 96}" y="${ry}" text-anchor="middle" font-size="19.5" font-weight="${
        asp.isPartile ? "700" : "400"
      }" fill="${aCol}">${asp.exactAngle}°</text>`
    );

    // Punto 2
    if (asp.point2Key === "ac" || asp.point2Key === "mc") {
      parts.push(
        `<text x="${c3X + 158}" y="${ry}" text-anchor="middle" font-size="17" font-weight="700" fill="#111111">${asp.point2Key.toUpperCase()}</text>`
      );
    } else {
      parts.push(renderGlyph(asp.point2Key, c3X + 158, ry - 6, 21, "#111111", 1.85));
    }

    // Orbe + movimiento (A/S), resaltado si es Partil (< 1°)
    const orbLabel = `${asp.orb.toFixed(2)}° (${asp.movement})${asp.isPartile ? " ★" : ""}`;
    parts.push(
      `<text x="${c3X + c3W - 4}" y="${ry}" text-anchor="end" font-size="18.5" font-weight="${
        asp.isPartile ? "700" : "400"
      }" fill="${asp.isPartile ? "#B22222" : "#222222"}">${escXml(orbLabel)}</text>`
    );

    parts.push(
      `<line x1="${c3X}" y1="${ry + 14}" x2="${c3X + c3W}" y2="${ry + 14}" stroke="#DDDDDD" stroke-width="1.15"/>`
    );
  });

  // =========================================================================
  // 5. PIE DE PÁGINA
  // =========================================================================
  parts.push(`<text x="34" y="1708" font-size="19" fill="#3B62A8">Astro Souvenir · A Starosta</text>`);
  parts.push(`<text x="1206" y="1708" text-anchor="end" font-size="19" fill="#3B62A8">1/1</text>`);
  parts.push(`</g>`);

  parts.push(`</svg>`);
  return parts.join("\n");
}
