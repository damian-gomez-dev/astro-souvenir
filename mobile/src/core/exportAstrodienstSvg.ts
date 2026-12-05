import { AspectItem, ElementKey, ModalityKey, PlanetPosition, RawChartData } from "../types/astrology";

/**
 * Generador 100% offline de Carta Natal / Revolución Solar en estilo clásico Astrodienst (1600×1140).
 * Produce un SVG vectorial autónomo (sin dependencias de DOM ni fuentes Unicode de símbolos)
 * listo para exportar a PNG de alta resolución en Web o renderizar con react-native-svg en Android.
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

  // Símbolos de Aspectos Astrológicos (viewBox 0 0 24 24)
  asp_conjunction: [
    "M 9.5 11.5 A 4 4 0 1 0 9.5 19.5 A 4 4 0 1 0 9.5 11.5",
    "M 12.5 12.5 L 19 6",
  ],
  asp_opposition: [
    "M 7 14 A 3.2 3.2 0 1 0 7 20.4 A 3.2 3.2 0 1 0 7 14",
    "M 17 3.6 A 3.2 3.2 0 1 0 17 10 A 3.2 3.2 0 1 0 17 3.6",
    "M 9.4 14.6 L 14.6 9.4",
  ],
  asp_square: ["M 5.5 5.5 L 18.5 5.5 L 18.5 18.5 L 5.5 18.5 Z"],
  asp_trine: ["M 12 5 L 19.5 18.5 L 4.5 18.5 Z"],
  asp_sextile: [
    "M 12 4.5 L 12 19.5",
    "M 5.5 8.2 L 18.5 15.8",
    "M 18.5 8.2 L 5.5 15.8",
  ],
  asp_quincunx: [
    "M 5 11.5 L 19 11.5",
    "M 12 11.5 L 7 18.5",
    "M 12 11.5 L 17 18.5",
  ],
  asp_semisquare: ["M 18.5 6.5 L 6 18 L 19 18"],
  asp_sesquiquadrate: [
    "M 6 6 L 18 6 L 18 15 L 6 15 Z",
    "M 6 15 L 14 20",
  ],
};

const SIGNS_META: { key: string; abbr: string; element: ElementKey }[] = [
  { key: "aries", abbr: "Ari", element: "fire" },
  { key: "taurus", abbr: "Tau", element: "earth" },
  { key: "gemini", abbr: "Gém", element: "air" },
  { key: "cancer", abbr: "Cán", element: "water" },
  { key: "leo", abbr: "Leo", element: "fire" },
  { key: "virgo", abbr: "Vir", element: "earth" },
  { key: "libra", abbr: "Lib", element: "air" },
  { key: "scorpio", abbr: "Esc", element: "water" },
  { key: "sagittarius", abbr: "Sag", element: "fire" },
  { key: "capricorn", abbr: "Cap", element: "earth" },
  { key: "aquarius", abbr: "Acu", element: "air" },
  { key: "pisces", abbr: "Pis", element: "water" },
];

const ELEMENT_COLORS: Record<ElementKey, string> = {
  fire: "#C82828",
  earth: "#24863C",
  air: "#D47A1E",
  water: "#1D54B5",
};

const WEEKDAYS_ES = ["Do.", "Lu.", "Ma.", "Mi.", "Ju.", "Vi.", "Sá."];
const MONTHS_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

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

function formatAstrodienstDate(isoDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || "");
  if (!m) return isoDate || "";
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d, 12, 0, 0));
  const wd = WEEKDAYS_ES[dt.getUTCDay()] || "";
  const mon = MONTHS_ES[mo - 1] || m[2];
  return `${wd} ${d} ${mon} ${y}`;
}

function formatAstrodienstCoords(lat: number, lon: number): string {
  const fmt = (val: number, posH: string, negH: string) => {
    const hemi = val >= 0 ? posH : negH;
    const abs = Math.abs(val);
    const deg = Math.floor(abs);
    const min = Math.round((abs - deg) * 60);
    if (min === 60) return `${deg + 1}${hemi}00`;
    return `${deg}${hemi}${pad2(min)}`;
  };
  return `${fmt(lon, "e", "w")}, ${fmt(lat, "n", "s")}`;
}

function extractUtcHHMM(utcDateTime: string): string {
  const m = /(\d{2}:\d{2})/.exec(utcDateTime || "");
  return m ? m[1] : "--:--";
}

function renderGlyph(
  key: string,
  cx: number,
  cy: number,
  size: number,
  color: string,
  strokeWidth = 1.75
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
  if (aspectKey === "conjunction" || aspectKey === "square" || aspectKey === "opposition") return "#D42626";
  if (aspectKey === "trine" || aspectKey === "sextile") return "#1D54B5";
  if (aspectKey === "quincunx") return "#24863C";
  return "#444444";
}

function aspectStrokeDash(aspectKey: string): string {
  if (aspectKey === "quincunx") return ' stroke-dasharray="8,6"';
  if (aspectKey === "semisquare" || aspectKey === "sesquiquadrate") return ' stroke-dasharray="2.5,5.5"';
  return "";
}

function spreadLongitudes(
  items: { key: string; longitude: number }[],
  minSepDeg = 7.6
): Map<string, number> {
  if (items.length === 0) return new Map();
  const sorted = items
    .map((p) => ({ key: p.key, orig: norm360(p.longitude), disp: norm360(p.longitude) }))
    .sort((a, b) => a.orig - b.orig);

  const n = sorted.length;
  for (let pass = 0; pass < 36; pass++) {
    let moved = false;
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      let diff = sorted[next].disp - sorted[i].disp;
      if (next === 0) diff += 360;
      if (diff < minSepDeg) {
        const push = (minSepDeg - diff) / 2 + 0.06;
        sorted[i].disp = norm360(sorted[i].disp - push);
        sorted[next].disp = norm360(sorted[next].disp + push);
        moved = true;
      }
    }
    if (!moved) break;
  }
  const map = new Map<string, number>();
  for (const s of sorted) map.set(s.key, s.disp);
  return map;
}

function truncateText(str: string, maxLen: number): string {
  if (!str) return "";
  return str.length > maxLen ? `${str.slice(0, maxLen - 1)}…` : str;
}

export function buildAstrodienstSvg(rawChart: RawChartData): string {
  const W = 1600;
  const H = 1140;
  const FONT = "Arial, Helvetica, 'DejaVu Sans', sans-serif";
  const meta = rawChart.metadata;
  const hasHouses = !meta.unknownTime && rawChart.houses.length === 12;
  const ascLon = hasHouses ? rawChart.houses[0].longitude : 0;

  // Coordenadas de la rueda clásica (derecha)
  const CX = 1044;
  const CY = 568;
  const R_CYAN = 544;
  const R_ZOD_OUT = 492;
  const R_ZOD_IN = 420;
  const R_PLANET_BAND_IN = 300;
  const R_ASPECT_RING = 294;
  const R_CENTER = 82;

  const lonToAngle = (lon: number): number => 180 - (norm360(lon - ascLon));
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
  // 1. BLOQUE SUPERIOR IZQUIERDO DE METADATOS (Estilo Astrodienst)
  // =========================================================================
  const isSolarReturn = rawChart.chartType === "solar_return" && Boolean(rawChart.solarReturn);
  const displayDate = isSolarReturn
    ? formatAstrodienstDate(rawChart.solarReturn!.exactLocalDate)
    : formatAstrodienstDate(meta.birthDate);
  const displayTime = meta.unknownTime
    ? "Sin hora"
    : isSolarReturn
    ? rawChart.solarReturn!.exactLocalTime
    : meta.effectiveLocalTime;
  const displayUtc = isSolarReturn
    ? extractUtcHHMM(rawChart.solarReturn!.exactUtcDateTime)
    : extractUtcHHMM(meta.utcDateTime);
  const displaySid = meta.siderealTime || "--:--:--";
  const coordsStr = formatAstrodienstCoords(meta.latitude, meta.longitude);
  const chartKindTitle = isSolarReturn
    ? `Revolución Solar ${rawChart.solarReturn!.targetYear}`
    : "Carta Natal";

  parts.push(`<g font-family="${FONT}">`);
  parts.push(
    `<text x="16" y="34" font-size="21" font-weight="700" fill="#111111">${escXml(
      truncateText(meta.fullName, 36)
    )}</text>`
  );
  parts.push(`<text x="16" y="59" font-size="18.5" fill="#111111">${escXml(displayDate)}</text>`);
  parts.push(`<text x="234" y="59" font-size="18.5" fill="#111111">Hora:</text>`);
  parts.push(`<text x="352" y="59" font-size="18.5" fill="#111111">${escXml(displayTime)}</text>`);

  parts.push(
    `<text x="16" y="83" font-size="18" fill="#111111">${escXml(truncateText(meta.locationName, 23))}</text>`
  );
  parts.push(`<text x="234" y="83" font-size="18.5" fill="#111111">Hora Univ.:</text>`);
  parts.push(`<text x="352" y="83" font-size="18.5" fill="#111111">${escXml(displayUtc)}</text>`);

  parts.push(`<text x="16" y="107" font-size="18" fill="#111111">${escXml(coordsStr)}</text>`);
  parts.push(`<text x="234" y="107" font-size="18.5" fill="#111111">Hora Sid.:</text>`);
  parts.push(`<text x="352" y="107" font-size="18.5" fill="#111111">${escXml(displaySid)}</text>`);

  // Líneas rojo carmesí clásicas
  parts.push(`<text x="16" y="140" font-size="20" fill="#B22222">${escXml(chartKindTitle)}</text>`);
  parts.push(
    `<text x="16" y="166" font-size="19.5" fill="#B22222">Método: Astro Souvenir / ${escXml(
      meta.houseSystemEs
    )}</text>`
  );
  parts.push(
    `<text x="16" y="192" font-size="19.5" fill="#B22222">Signo Solar: ${escXml(meta.sunSignEs)}</text>`
  );
  parts.push(
    `<text x="16" y="218" font-size="19.5" fill="#B22222">Ascendente: ${escXml(
      meta.ascendantSignEs || "Sin hora exacta"
    )}</text>`
  );
  parts.push(`</g>`);

  // =========================================================================
  // 2. TABLA CREMA DE PLANETAS Y CÚSPIDES (Izquierda-Centro)
  // =========================================================================
  const boxX = 10;
  const boxY = 246;
  const boxW = 456;
  const rowH = 26.5;
  const planetsCount = rawChart.planets.length;
  const dividerY = boxY + 14 + planetsCount * rowH + 6;
  const boxH = hasHouses ? dividerY - boxY + 62 : dividerY - boxY + 8;

  parts.push(
    `<rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" fill="#FFFDF0" stroke="#B5B096" stroke-width="1.35"/>`
  );
  parts.push(`<g font-family="${FONT}">`);

  rawChart.planets.forEach((p: PlanetPosition, idx: number) => {
    const ry = boxY + 25 + idx * rowH;
    const signObj = SIGNS_META.find((s) => s.key === p.signKey);
    const abbr = signObj?.abbr || p.signAbbr;
    parts.push(renderGlyph(p.key, boxX + 18, ry - 6, 17.5, "#111111", 1.75));
    parts.push(
      `<text x="${boxX + 36}" y="${ry}" font-size="18.5" fill="#111111">${escXml(p.nameEs)}</text>`
    );
    parts.push(
      `<text x="${boxX + 224}" y="${ry}" text-anchor="end" font-size="18.5" fill="#1D54B5">${p.degree}</text>`
    );
    parts.push(
      `<text x="${boxX + 234}" y="${ry}" font-size="18.5" fill="#1D54B5">${escXml(abbr)}</text>`
    );
    const msStr = `${pad2(p.minute)}'${pad2(p.second)}"${p.displayRetrograde ? "r" : ""}`;
    parts.push(
      `<text x="${boxX + 286}" y="${ry}" font-size="18.5" fill="#1D54B5">${escXml(msStr)}</text>`
    );
  });

  if (hasHouses) {
    parts.push(
      `<line x1="${boxX}" y1="${dividerY}" x2="${boxX + boxW}" y2="${dividerY}" stroke="#B5B096" stroke-width="1.2"/>`
    );
    const cuspCols = [
      [
        { lbl: "AC", h: rawChart.houses[0] },
        { lbl: "2:", h: rawChart.houses[1] },
        { lbl: "3:", h: rawChart.houses[2] },
      ],
      [
        { lbl: "MC", h: rawChart.houses[9] },
        { lbl: "11:", h: rawChart.houses[10] },
        { lbl: "12:", h: rawChart.houses[11] },
      ],
    ];
    const colXs = [boxX + 10, boxX + 162, boxX + 312];
    cuspCols.forEach((row, rIdx) => {
      const cyRow = dividerY + 24 + rIdx * 26;
      row.forEach((cell, cIdx) => {
        const cxCell = colXs[cIdx];
        const sObj = SIGNS_META.find((s) => s.key === cell.h.signKey);
        const ab = sObj?.abbr || cell.h.signAbbr;
        parts.push(
          `<text x="${cxCell}" y="${cyRow}" font-size="16.5" font-weight="700" fill="#111111">${cell.lbl}</text>`
        );
        parts.push(
          `<text x="${cxCell + 32}" y="${cyRow}" font-size="16.5" fill="#1D54B5">${cell.h.degree} ${escXml(
            ab
          )} ${pad2(cell.h.minute)}'</text>`
        );
      });
    });
  }
  parts.push(`</g>`);

  // =========================================================================
  // 3. MATRIZ ELEMENTOS × MODALIDADES (F/T/A/Ag × C/F/M)
  // =========================================================================
  const matX = 184;
  const matY = hasHouses ? boxY + boxH + 34 : boxY + boxH + 40;
  const matCW = 92;
  const matCH = 35;
  const elemRows: { key: ElementKey; label: string }[] = [
    { key: "fire", label: "F" },
    { key: "earth", label: "T" },
    { key: "air", label: "A" },
    { key: "water", label: "Ag" },
  ];
  const modCols: { key: ModalityKey; label: string }[] = [
    { key: "cardinal", label: "C" },
    { key: "fixed", label: "F" },
    { key: "mutable", label: "M" },
  ];

  parts.push(`<g font-family="${FONT}">`);
  modCols.forEach((mc, cIdx) => {
    parts.push(
      `<text x="${matX + cIdx * matCW + matCW / 2}" y="${matY - 8}" text-anchor="middle" font-size="16.5" fill="#111111">${mc.label}</text>`
    );
  });

  elemRows.forEach((er, rIdx) => {
    const ry = matY + rIdx * matCH;
    parts.push(
      `<text x="${matX - 10}" y="${ry + 23}" text-anchor="end" font-size="16.5" fill="#111111">${er.label}</text>`
    );
    const elColor = ELEMENT_COLORS[er.key];
    modCols.forEach((mc, cIdx) => {
      const rx = matX + cIdx * matCW;
      parts.push(
        `<rect x="${rx}" y="${ry}" width="${matCW}" height="${matCH}" fill="#FFFDF0" stroke="#B5B096" stroke-width="1.15"/>`
      );
      const cell = rawChart.elementModalityMatrix?.[er.key]?.[mc.key];
      const items = cell?.items || [];
      const count = items.length;
      if (count > 0) {
        const step = Math.min(20, (matCW - 18) / Math.max(count, 1));
        items.forEach((itKey, iIdx) => {
          const ix = rx + 13 + iIdx * step;
          const iy = ry + matCH / 2;
          if (itKey === "ac" || itKey === "mc") {
            parts.push(
              `<text x="${ix}" y="${iy + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="${elColor}">${itKey.toUpperCase()}</text>`
            );
          } else {
            parts.push(renderGlyph(itKey, ix, iy, 16, elColor, 1.75));
          }
        });
      }
    });
  });
  parts.push(`</g>`);

  // =========================================================================
  // 4. MATRIZ TRIANGULAR DE ASPECTOS (ASPECTARIO INFERIOR IZQUIERDO)
  // =========================================================================
  const gridPoints: { key: string; label: string; isAngle: boolean }[] = rawChart.planets.map((p) => ({
    key: p.key,
    label: p.nameEs,
    isAngle: false,
  }));
  if (hasHouses) {
    gridPoints.push({ key: "ac", label: "AC", isAngle: true });
    gridPoints.push({ key: "mc", label: "MC", isAngle: true });
  }

  const aspectLookup = new Map<string, AspectItem>();
  for (const a of rawChart.aspects) {
    aspectLookup.set(`${a.point1Key}|${a.point2Key}`, a);
    aspectLookup.set(`${a.point2Key}|${a.point1Key}`, a);
  }

  const aspX0 = 8;
  const aspCW = 37;
  const aspCH = 26.5;
  const aspY0 = H - 10 - gridPoints.length * aspCH;

  parts.push(`<g font-family="${FONT}">`);
  for (let row = 0; row < gridPoints.length; row++) {
    const py = aspY0 + row * aspCH;
    const ptRow = gridPoints[row];

    // Celdas de cruce (col < row)
    for (let col = 0; col < row; col++) {
      const px = aspX0 + col * aspCW;
      const ptCol = gridPoints[col];
      const asp = aspectLookup.get(`${ptRow.key}|${ptCol.key}`);
      const cellFill = asp?.isPartile ? "#FFF4BF" : "#FFFDF0";

      parts.push(
        `<rect x="${px}" y="${py}" width="${aspCW}" height="${aspCH}" fill="${cellFill}" stroke="#B5B096" stroke-width="0.95"/>`
      );
      if (asp) {
        const colHex = aspectColor(asp.aspectKey);
        const aspGlyphKey = `asp_${asp.aspectKey}`;
        if (GLYPH_PATHS[aspGlyphKey]) {
          parts.push(renderGlyph(aspGlyphKey, px + 11.5, py + aspCH / 2 + 1, 13.5, colHex, 1.8));
        } else {
          parts.push(
            `<text x="${px + 11}" y="${py + 18}" text-anchor="middle" font-size="12" font-weight="700" fill="${colHex}">${escXml(
              asp.glyph
            )}</text>`
          );
        }
        const intOrb = Math.round(asp.signedOrb);
        const orbStr = `${intOrb}`;
        parts.push(
          `<text x="${px + aspCW - 3}" y="${py + 11.5}" text-anchor="end" font-size="10.5" font-weight="${
            asp.isPartile ? "700" : "400"
          }" fill="${colHex}">${orbStr}</text>`
        );
        parts.push(
          `<text x="${px + aspCW - 3}" y="${py + 23}" text-anchor="end" font-size="10.5" font-weight="${
            asp.isPartile ? "700" : "400"
          }" fill="${colHex}">${asp.movement}</text>`
        );
      }
    }

    // Glifo de cabecera en la diagonal (col === row)
    const hx = aspX0 + row * aspCW + aspCW / 2;
    const hy = py + aspCH / 2;
    if (ptRow.isAngle) {
      parts.push(
        `<text x="${hx}" y="${hy + 5.5}" text-anchor="middle" font-size="15.5" font-weight="700" fill="#111111">${ptRow.label}</text>`
      );
    } else {
      parts.push(renderGlyph(ptRow.key, hx, hy, 17, "#111111", 1.75));
    }
  }
  parts.push(`</g>`);

  // =========================================================================
  // 5. RUEDA CLÁSICA ASTRODIENST (Derecha)
  // =========================================================================
  // 5.1 Halo exterior cian pálido (#DCFAFA)
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_CYAN}" fill="#DCFAFA"/>`);

  // 5.2 Anillo zodiacal crema (#FFFDF0)
  parts.push(
    `<circle cx="${CX}" cy="${CY}" r="${R_ZOD_OUT}" fill="#FFFDF0" stroke="#222222" stroke-width="1.5"/>`
  );

  // 5.3 Banda interior celeste suave (#F1FCFF) donde van los planetas
  parts.push(
    `<circle cx="${CX}" cy="${CY}" r="${R_ZOD_IN}" fill="#F1FCFF" stroke="#222222" stroke-width="1.5"/>`
  );

  // 5.4 Banda crema muy suave y fondo blanco para los aspectos
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_PLANET_BAND_IN}" fill="#FFFDF4"/>`);
  parts.push(`<circle cx="${CX}" cy="${CY}" r="${R_PLANET_BAND_IN - 26}" fill="#FFFFFF"/>`);

  // 5.5 Divisiones de los 12 signos y glifos zodiacales coloreados por elemento
  for (let s = 0; s < 12; s++) {
    const startLon = s * 30;
    const pOut = polar(R_ZOD_OUT, startLon);
    const pIn = polar(R_ZOD_IN, startLon);
    parts.push(
      `<line x1="${pIn.x.toFixed(2)}" y1="${pIn.y.toFixed(2)}" x2="${pOut.x.toFixed(2)}" y2="${pOut.y.toFixed(
        2
      )}" stroke="#222222" stroke-width="1.35"/>`
    );

    const midLon = startLon + 15;
    const pSym = polar((R_ZOD_OUT + R_ZOD_IN) / 2, midLon);
    const signInfo = SIGNS_META[s];
    parts.push(renderGlyph(signInfo.key, pSym.x, pSym.y, 33, ELEMENT_COLORS[signInfo.element], 1.7));
  }

  // 5.6 Marcas finas de 1° y 5° a lo largo del borde interno zodiacal
  for (let d = 0; d < 360; d++) {
    const isTen = d % 10 === 0;
    const isFive = d % 5 === 0;
    const tickLen = isTen ? 11 : isFive ? 8 : 5;
    const p1 = polar(R_ZOD_IN, d);
    const p2 = polar(R_ZOD_IN - tickLen, d);
    parts.push(
      `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(
        2
      )}" stroke="#333333" stroke-width="${isFive ? "1.1" : "0.7"}"/>`
    );
  }

  // 5.7 Cúspides de las 12 Casas, ejes AC-DC / MC-IC gruesos y números 1..12
  if (hasHouses) {
    for (let i = 0; i < 12; i++) {
      const cusp = rawChart.houses[i];
      const isAngle = i === 0 || i === 3 || i === 6 || i === 9;
      const pInner = polar(R_CENTER, cusp.longitude);
      const pOuter = polar(isAngle ? R_ZOD_OUT + 11 : R_ZOD_IN, cusp.longitude);
      if (isAngle) {
        // Parte interior (desde centro hasta borde zodiacal) + segmento exterior hacia el halo cian
        const pZIn = polar(R_ZOD_IN, cusp.longitude);
        const pZOut = polar(R_ZOD_OUT, cusp.longitude);
        parts.push(
          `<line x1="${pInner.x.toFixed(2)}" y1="${pInner.y.toFixed(2)}" x2="${pZIn.x.toFixed(
            2
          )}" y2="${pZIn.y.toFixed(2)}" stroke="#111111" stroke-width="3.6"/>`
        );
        parts.push(
          `<line x1="${pZOut.x.toFixed(2)}" y1="${pZOut.y.toFixed(2)}" x2="${pOuter.x.toFixed(
            2
          )}" y2="${pOuter.y.toFixed(2)}" stroke="#111111" stroke-width="2.2"/>`
        );
      } else {
        parts.push(
          `<line x1="${pInner.x.toFixed(2)}" y1="${pInner.y.toFixed(2)}" x2="${pOuter.x.toFixed(
            2
          )}" y2="${pOuter.y.toFixed(2)}" stroke="#222222" stroke-width="1.35"/>`
        );
      }

      // Número de casa justo por fuera del círculo central
      const nextCusp = rawChart.houses[(i + 1) % 12];
      const span = norm360(nextCusp.longitude - cusp.longitude);
      const midHouseLon = norm360(cusp.longitude + span / 2);
      const pNum = polar(R_CENTER + 17, midHouseLon);
      parts.push(
        `<text x="${pNum.x.toFixed(2)}" y="${(pNum.y + 5.5).toFixed(
          2
        )}" text-anchor="middle" font-family="${FONT}" font-size="16" font-weight="600" fill="#111111">${
          i + 1
        }</text>`
      );
    }

    // Etiquetas AC, DC, MC, IC en el halo exterior cian
    const acCusp = rawChart.houses[0];
    const icCusp = rawChart.houses[3];
    const dcCusp = rawChart.houses[6];
    const mcCusp = rawChart.houses[9];

    parts.push(`<g font-family="${FONT}" fill="#111111">`);
    // AC (izquierda)
    parts.push(
      `<text x="${(CX - R_ZOD_OUT - 31).toFixed(1)}" y="${(CY - 3).toFixed(
        1
      )}" text-anchor="middle" font-size="21" font-weight="700">AC</text>`
    );
    parts.push(
      `<text x="${(CX - R_ZOD_OUT - 31).toFixed(1)}" y="${(CY + 20).toFixed(
        1
      )}" text-anchor="middle" font-size="16.5">${acCusp.degree}<tspan dy="-5" font-size="12">${pad2(
        acCusp.minute
      )}</tspan></text>`
    );
    // DC (derecha)
    parts.push(
      `<text x="${(CX + R_ZOD_OUT + 31).toFixed(1)}" y="${(CY - 3).toFixed(
        1
      )}" text-anchor="middle" font-size="21" font-weight="700">DC</text>`
    );
    parts.push(
      `<text x="${(CX + R_ZOD_OUT + 31).toFixed(1)}" y="${(CY + 20).toFixed(
        1
      )}" text-anchor="middle" font-size="16.5">${dcCusp.degree}<tspan dy="-5" font-size="12">${pad2(
        dcCusp.minute
      )}</tspan></text>`
    );
    // MC (arriba siguiendo el rayo exacto del MC)
    const pMcLbl = polar(R_ZOD_OUT + 30, mcCusp.longitude);
    parts.push(
      `<text x="${pMcLbl.x.toFixed(1)}" y="${(pMcLbl.y + 6).toFixed(
        1
      )}" text-anchor="middle" font-size="21" font-weight="700">MC<tspan font-size="15.5" font-weight="400">${
        mcCusp.degree
      }</tspan><tspan dy="-5" font-size="11.5" font-weight="400">${pad2(mcCusp.minute)}</tspan></text>`
    );
    // IC (abajo siguiendo el rayo exacto del IC)
    const pIcLbl = polar(R_ZOD_OUT + 30, icCusp.longitude);
    parts.push(
      `<text x="${pIcLbl.x.toFixed(1)}" y="${(pIcLbl.y + 7).toFixed(
        1
      )}" text-anchor="middle" font-size="21" font-weight="700">IC<tspan font-size="15.5" font-weight="400">${
        icCusp.degree
      }</tspan><tspan dy="-5" font-size="11.5" font-weight="400">${pad2(icCusp.minute)}</tspan></text>`
    );
    parts.push(`</g>`);
  }

  // 5.8 Líneas de Aspectos dentro del círculo interior (Colores clásicos Astrodienst)
  const pointLonMap = new Map<string, number>();
  for (const p of rawChart.planets) pointLonMap.set(p.key, p.longitude);
  if (hasHouses) {
    pointLonMap.set("ac", rawChart.houses[0].longitude);
    pointLonMap.set("mc", rawChart.houses[9].longitude);
  }

  for (const asp of rawChart.aspects) {
    // En la rueda clásica, las conjunciones se ven por proximidad; dibujamos todos los aspectos no-conjunción
    // y conjunciones partiles / estrechas entre cuerpos reales
    const lon1 = pointLonMap.get(asp.point1Key);
    const lon2 = pointLonMap.get(asp.point2Key);
    if (lon1 === undefined || lon2 === undefined) continue;
    if (asp.aspectKey === "conjunction" && asp.orb > 4.5) continue;

    const p1 = polar(R_ASPECT_RING, lon1);
    const p2 = polar(R_ASPECT_RING, lon2);
    const colHex = aspectColor(asp.aspectKey);
    const dash = aspectStrokeDash(asp.aspectKey);
    const baseW = asp.major ? 1.75 : 1.25;
    const strokeW = asp.isPartile ? (baseW + 0.85).toFixed(2) : baseW.toFixed(2);

    parts.push(
      `<line x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}" x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(
        2
      )}" stroke="${colHex}" stroke-width="${strokeW}"${dash} stroke-opacity="0.92"/>`
    );
  }

  // Círculo central blanco (por encima del origen de las líneas de casa)
  parts.push(
    `<circle cx="${CX}" cy="${CY}" r="${R_CENTER}" fill="#FFFFFF" stroke="#222222" stroke-width="1.45"/>`
  );

  // 5.9 Glifos planetarios en la rueda + ticks exactos + grados/minutos en superíndice
  const dispMap = spreadLongitudes(
    rawChart.planets.map((p) => ({ key: p.key, longitude: p.longitude })),
    8.2
  );

  for (const p of rawChart.planets) {
    const dispLon = dispMap.get(p.key) ?? p.longitude;
    const pEdge = polar(R_ZOD_IN, p.longitude);
    const pTickIn = polar(R_ZOD_IN - 14, p.longitude);
    const pGlyph = polar(374, dispLon);
    const pDeg = polar(329, dispLon);

    // Marca exacta del grado en el borde zodiacal + pequeña línea guía hacia el glifo
    parts.push(
      `<line x1="${pEdge.x.toFixed(2)}" y1="${pEdge.y.toFixed(2)}" x2="${pTickIn.x.toFixed(
        2
      )}" y2="${pTickIn.y.toFixed(2)}" stroke="#1D54B5" stroke-width="1.35"/>`
    );
    const pGuideEnd = polar(392, dispLon);
    parts.push(
      `<line x1="${pTickIn.x.toFixed(2)}" y1="${pTickIn.y.toFixed(2)}" x2="${pGuideEnd.x.toFixed(
        2
      )}" y2="${pGuideEnd.y.toFixed(2)}" stroke="#667788" stroke-width="0.9"/>`
    );

    // Pequeño punto/tick en el anillo interior de aspectos para marcar su grado real
    const pAspTickOut = polar(R_ASPECT_RING + 7, p.longitude);
    const pAspTickIn = polar(R_ASPECT_RING, p.longitude);
    parts.push(
      `<line x1="${pAspTickOut.x.toFixed(2)}" y1="${pAspTickOut.y.toFixed(2)}" x2="${pAspTickIn.x.toFixed(
        2
      )}" y2="${pAspTickIn.y.toFixed(2)}" stroke="#1D54B5" stroke-width="1.35"/>`
    );

    // Glifo negro nítido
    parts.push(renderGlyph(p.key, pGlyph.x, pGlyph.y, 26, "#111111", 1.85));

    // Grado + minutos en superíndice + 'r' si retrógrado
    const retroSup = p.displayRetrograde ? `<tspan dx="2" dy="4" font-size="11.5" fill="#B22222">r</tspan>` : "";
    parts.push(
      `<text x="${pDeg.x.toFixed(2)}" y="${(pDeg.y + 5).toFixed(
        2
      )}" text-anchor="middle" font-family="${FONT}" font-size="14.5" fill="#111111">${p.degree}<tspan dy="-4.5" font-size="10.5">${pad2(
        p.minute
      )}</tspan>${retroSup}</text>`
    );
  }

  // =========================================================================
  // 6. SELLO SUPERIOR DERECHO (ASTRO SOUVENIR) Y PIE INFERIOR DERECHO
  // =========================================================================
  parts.push(`<g font-family="${FONT}">`);
  parts.push(`<rect x="1394" y="18" width="188" height="32" rx="16" fill="#204D8C"/>`);
  parts.push(
    `<text x="1488" y="39" text-anchor="middle" font-size="15" font-weight="700" letter-spacing="1.2" fill="#FFFFFF">ASTRO SOUVENIR</text>`
  );
  parts.push(
    `<text x="1488" y="67" text-anchor="middle" font-size="14.5" font-weight="600" fill="#204D8C">A Starosta · Carta Clásica</text>`
  );

  // Pie de página inferior derecho
  const now = new Date();
  const genDate = `${now.getDate()}-${MONTHS_ES[now.getMonth()]}-${now.getFullYear()}`;
  parts.push(
    `<text x="1584" y="1124" text-anchor="end" font-size="15.5" fill="#333333">${escXml(
      `${chartKindTitle} · ${meta.houseSystemEs} · ${genDate}`
    )}</text>`
  );
  parts.push(`</g>`);

  parts.push(`</svg>`);
  return parts.join("\n");
}
