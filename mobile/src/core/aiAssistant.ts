import { ChartAnalysisData, RawChartData } from "../types/astrology";

/**
 * URL pública de tu Cloudflare Worker (Opción A: Cloudflare Free + Gemini Free Tier).
 * Ejemplo: "https://astro-souvenir-ai.tu-subdominio.workers.dev"
 * Déjalo vacío mientras no lo despliegues: el chat permite pegarlo y probarlo desde la UI.
 */
export const DEFAULT_AI_WORKER_URL = "https://astro-souvenir-ai.lugner-tod.workers.dev";

export interface AiChatMessage {
  role: "user" | "assistant";
  text: string;
}

export interface AskAstroAiParams {
  workerUrl: string;
  question: string;
  chartContext: string;
  history: AiChatMessage[];
}

export interface AskAstroAiResult {
  ok: boolean;
  answer?: string;
  error?: string;
  remaining?: number;
}

function summarizeSingleChart(raw: RawChartData, labelPrefix?: string): string {
  const m = raw.metadata;
  const lines: string[] = [];
  const head = labelPrefix ? `${labelPrefix}: ${m.fullName}` : m.fullName;
  lines.push(`=== ${head} (${raw.chartType}) ===`);
  lines.push(
    `Fecha: ${m.birthDate} · Hora: ${m.unknownTime ? "DESCONOCIDA (mediodía, sin casas ni Ascendente)" : `${m.effectiveLocalTime} hs (${m.utcOffset})`} · Lugar: ${m.locationName}`
  );
  const mcSignEs = !m.unknownTime && raw.houses.length === 12 ? raw.houses[9].signEs : null;
  lines.push(
    `Sol: ${m.sunSignEs} · Luna: ${m.moonSignEs}${m.ascendantSignEs ? ` · Ascendente: ${m.ascendantSignEs}` : ""}${
      mcSignEs ? ` · Medio Cielo: ${mcSignEs}` : ""
    }`
  );
  lines.push(
    `Elementos -> Fuego: ${raw.elementTotals.fire}, Tierra: ${raw.elementTotals.earth}, Aire: ${raw.elementTotals.air}, Agua: ${raw.elementTotals.water}`
  );
  if (raw.interceptedAxes.length) {
    lines.push(
      `Signos interceptados: ${raw.interceptedAxes
        .map((ax) => `${ax.sign1Es}/${ax.sign2Es} en Casas ${ax.house1}/${ax.house2}`)
        .join("; ")}`
    );
  }
  lines.push("Planetas:");
  for (const p of raw.planets) {
    const rx = p.displayRetrograde ? " Rx" : "";
    const houseTxt = p.mathematicalHouse
      ? ` · Casa ${p.mathematicalHouse}${
          p.inCuspOrb3Deg && p.distanceToNextCusp !== null
            ? ` (puente 3° a Casa ${(p.mathematicalHouse % 12) + 1})`
            : ""
        }`
      : "";
    lines.push(`- ${p.nameEs}: ${p.formatted}${rx}${houseTxt}`);
  }
  if (!m.unknownTime && raw.houses.length === 12) {
    lines.push(
      `Cúspides (${m.houseSystemEs}): ${raw.houses
        .map((h) => `C${h.house} ${h.signEs} ${h.formatted}`)
        .join(" | ")}`
    );
  }
  if (raw.aspects.length) {
    const topAspects = raw.aspects
      .filter((a) => a.major)
      .slice(0, 22)
      .map(
        (a) =>
          `${a.point1Es} ${a.aspectEs} ${a.point2Es} (orbe ${a.orb.toFixed(1)}°${a.isPartile ? " ★PARTIL" : ""})`
      );
    if (topAspects.length) {
      lines.push(`Aspectos mayores: ${topAspects.join("; ")}`);
    }
  }
  return lines.join("\n");
}

/**
 * Construye un dossier estructurado y fiel con los datos calculados reales de la carta activa
 * más cualquier carta adicional que el usuario elija combinar en la misma consulta.
 */
export function buildChartAiContext(
  primaryChart: RawChartData,
  primaryAnalysis?: ChartAnalysisData | null,
  extraCharts: RawChartData[] = []
): string {
  const sections: string[] = [];

  if (primaryChart.chartType === "synastry" && primaryChart.synastry) {
    const syn = primaryChart.synastry;
    sections.push(`MODALIDAD ACTIVA: SINASTRÍA DE PAREJAS (${syn.personA.metadata.fullName} y ${syn.personB.metadata.fullName})`);
    sections.push(summarizeSingleChart(syn.personA, "Persona A (interior)"));
    sections.push(summarizeSingleChart(syn.personB, "Persona B (exterior)"));
    sections.push(
      `Interaspectos clave (${syn.interAspects.length}): ` +
        syn.interAspects
          .slice(0, 26)
          .map(
            (a) =>
              `${a.person1PointEs} (A) ${a.aspectEs} ${a.person2PointEs} (B) [${a.orb.toFixed(1)}°${
                a.isPartile ? " ★PARTIL" : ""
              }]`
          )
          .join("; ")
    );
    if (syn.houseOverlaysAInB.length) {
      sections.push(
        `Superposición A en casas de B: ` +
          syn.houseOverlaysAInB.slice(0, 12).map((o) => `${o.planetEs} de A en Casa ${o.targetHouse} de B`).join("; ")
      );
    }
    if (syn.houseOverlaysBInA.length) {
      sections.push(
        `Superposición B en casas de A: ` +
          syn.houseOverlaysBInA.slice(0, 12).map((o) => `${o.planetEs} de B en Casa ${o.targetHouse} de A`).join("; ")
      );
    }
    if (primaryAnalysis?.synastryAnalysis?.affinityCards?.length) {
      sections.push(
        "Síntesis de afinidad:\n" +
          primaryAnalysis.synastryAnalysis.affinityCards
            .map((p) => `- ${p.title}: ${p.summary}`)
            .join("\n")
      );
    }
  } else if (primaryChart.chartType === "solar_return_composite" && primaryChart.compositeSolarReturn) {
    const csr = primaryChart.compositeSolarReturn;
    sections.push(
      `MODALIDAD ACTIVA: REVOLUCIÓN SOLAR COMPUESTA ${csr.targetYear} (${csr.srA.metadata.fullName} y ${csr.srB.metadata.fullName})`
    );
    sections.push(summarizeSingleChart(csr.srA, `RS ${csr.targetYear} A (interior)`));
    sections.push(summarizeSingleChart(csr.srB, `RS ${csr.targetYear} B (exterior)`));
    sections.push(
      `Aspectos entre ambas Revoluciones Solares: ` +
        csr.interSynastry.interAspects
          .slice(0, 24)
          .map(
            (a) =>
              `${a.person1PointEs} (RS A) ${a.aspectEs} ${a.person2PointEs} (RS B) [${a.orb.toFixed(1)}°${
                a.isPartile ? " ★PARTIL" : ""
              }]`
          )
          .join("; ")
    );
  } else if (primaryChart.chartType === "solar_return" && primaryChart.solarReturn) {
    const sr = primaryChart.solarReturn;
    const srSunHouse = primaryChart.planets.find((p) => p.key === "sun")?.mathematicalHouse ?? null;
    sections.push(`MODALIDAD ACTIVA: REVOLUCIÓN SOLAR ${sr.targetYear} (${primaryChart.metadata.fullName})`);
    sections.push(
      `Retorno exacto: ${sr.exactLocalDate} ${sr.exactLocalTime} hs · Ascendente RS en Casa Natal ${
        sr.ascInNatalHouse ?? "sin hora"
      } · Sol RS en Casa ${srSunHouse ?? "sin hora"}`
    );
    sections.push(summarizeSingleChart(primaryChart, `Carta Revolución Solar ${sr.targetYear}`));
    if (sr.crossAspects.length) {
      sections.push(
        `Contactos RS sobre Natal: ` +
          sr.crossAspects
            .slice(0, 18)
            .map(
              (c) =>
                `${c.srPointEs} (RS) ${c.aspectEs} ${c.natalPointEs} (Natal) [${c.orb.toFixed(1)}°${
                  c.isPartile ? " ★PARTIL" : ""
                }]`
            )
            .join("; ")
      );
    }
  } else if (primaryChart.chartType === "transits" && primaryChart.transits) {
    const tr = primaryChart.transits;
    sections.push(
      `MODALIDAD ACTIVA: TRÁNSITOS (${tr.targetDate} ${tr.targetTime} hs) sobre ${tr.natalChart.metadata.fullName}`
    );
    sections.push(summarizeSingleChart(tr.natalChart, "Carta Natal Base"));
    sections.push(
      `Tránsitos activos sobre Natal (${tr.transitAspects.length}): ` +
        tr.transitAspects
          .slice(0, 22)
          .map(
            (a) =>
              `${a.transitPointEs}${a.transitRetrograde ? " Rx" : ""} ${a.aspectEs} ${a.natalPointEs} natal [${a.orb.toFixed(
                1
              )}° ${a.movement}${a.isPartile ? " ★PARTIL" : ""}]`
          )
          .join("; ")
    );
    if (tr.transitsInHouses.length) {
      sections.push(
        `Tránsitos en casas natales: ` +
          tr.transitsInHouses
            .filter((t) => t.natalHouse)
            .map((t) => `${t.planetEs} en Casa ${t.natalHouse}`)
            .join("; ")
      );
    }
  } else {
    sections.push(`MODALIDAD ACTIVA: CARTA NATAL (${primaryChart.metadata.fullName})`);
    sections.push(summarizeSingleChart(primaryChart, "Carta Natal"));
    if (primaryAnalysis) {
      const notes: string[] = [];
      if (primaryAnalysis.ascendantCard?.summary) {
        notes.push(`Ascendente: ${primaryAnalysis.ascendantCard.summary.slice(0, 260)}`);
      }
      for (const s of primaryAnalysis.planetsInSigns.slice(0, 5)) {
        notes.push(`${s.planetEs} en ${s.signEs}: ${s.summary.slice(0, 190)}`);
      }
      if (notes.length) {
        sections.push("Claves interpretativas de referencia:\n" + notes.join("\n"));
      }
    }
  }

  // Cartas adicionales combinadas por el usuario
  for (const extra of extraCharts.slice(0, 3)) {
    sections.push(summarizeSingleChart(extra, "Carta adicional incluida por el usuario"));
  }

  return sections.join("\n\n");
}

export function getSuggestedAiQuestions(chartType: RawChartData["chartType"]): string[] {
  if (chartType === "synastry") {
    return [
      "¿Cuál es la mayor fortaleza y el mayor desafío de este vínculo?",
      "¿Qué significan los aspectos Partiles que tenemos juntos?",
      "¿Cómo podemos mejorar nuestra comunicación y convivencia cotidiana?",
    ];
  }
  if (chartType === "solar_return") {
    return [
      "¿Cuál es el tema central de este año según mi Ascendente y mi Sol?",
      "¿Qué áreas de mi vida piden más atención o cambios este año?",
      "¿Cómo dialoga esta Revolución Solar con mi carta natal?",
    ];
  }
  if (chartType === "solar_return_composite") {
    return [
      "¿Cuál es el clima compartido más fuerte entre ambos este año?",
      "¿Dónde nos potenciamos y dónde conviene tener paciencia este ciclo?",
      "¿Qué aspectos exactos marcan el año juntos?",
    ];
  }
  if (chartType === "transits") {
    return [
      "¿Cuáles son los tránsitos más importantes activos hoy en mi carta?",
      "¿Qué área de mi vida está siendo movilizada en este momento?",
      "¿Cómo puedo aprovechar mejor la energía de hoy?",
    ];
  }
  return [
    "¿Cómo se combinan mi Sol, mi Luna y mi Ascendente?",
    "¿Cuáles son los aspectos más intensos (Partiles) de mi carta?",
    "¿Qué talentos naturales y desafíos principales muestra mi carta?",
  ];
}

export async function testAiWorkerConnection(workerUrl: string): Promise<{ ok: boolean; message: string }> {
  const clean = (workerUrl || "").trim().replace(/\/+$/, "");
  if (!clean || !/^https?:\/\//i.test(clean)) {
    return { ok: false, message: "Ingresá una URL válida (ej. https://astro-souvenir-ai.xxx.workers.dev)." };
  }
  try {
    const res = await fetch(clean, { method: "GET" });
    if (!res.ok) return { ok: false, message: `El servidor respondió con código ${res.status}.` };
    const data = (await res.json()) as { ok?: boolean; configured?: boolean };
    if (!data?.ok) return { ok: false, message: "La URL respondió, pero no parece ser el Worker de Astro Souvenir." };
    if (data.configured === false) {
      return {
        ok: false,
        message: "Worker conectado, pero falta agregar el Secret GEMINI_API_KEY en Cloudflare.",
      };
    }
    return { ok: true, message: "✓ Conectado y listo con Gemini API." };
  } catch {
    return { ok: false, message: "No se pudo conectar. Verificá tu internet o la URL del Worker." };
  }
}

export async function askAstroAi(params: AskAstroAiParams): Promise<AskAstroAiResult> {
  const cleanUrl = (params.workerUrl || "").trim().replace(/\/+$/, "");
  if (!cleanUrl) {
    return {
      ok: false,
      error: "El servicio del asistente no está configurado en este momento.",
    };
  }

  const bodyStr = JSON.stringify({
    question: params.question,
    chartContext: (params.chartContext || "").slice(0, 10000),
    history: params.history.slice(-6),
  });

  const executeAttempt = async (timeoutMs: number): Promise<AskAstroAiResult & { retryable?: boolean }> => {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(cleanUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: bodyStr,
        signal: controller ? controller.signal : undefined,
      });

      const data = (await res.json().catch(() => ({}))) as { answer?: string; error?: string; remaining?: number };
      if (!res.ok) {
        return {
          ok: false,
          retryable: res.status === 502 || res.status === 503 || res.status === 504,
          error: data.error || `Error del servidor (${res.status}). Volvé a intentar en unos instantes.`,
        };
      }
      return {
        ok: true,
        answer: data.answer || "No se recibió texto de respuesta.",
        remaining: data.remaining,
      };
    } catch (err: unknown) {
      const isAbort = err instanceof Error && err.name === "AbortError";
      return {
        ok: false,
        retryable: true,
        error: isAbort
          ? "La consulta tardó demasiado. Verificá tu conexión y volvé a intentar."
          : "Sin conexión a internet o el servidor IA no está disponible. El resto de la app sigue funcionando offline.",
      };
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  // Intento 1 + reintento automático silencioso si hubo un pico temporal de latencia o 502/503/504
  const first = await executeAttempt(22000);
  if (first.ok || !first.retryable) {
    return first;
  }
  await new Promise((resolve) => setTimeout(resolve, 750));
  const second = await executeAttempt(24000);
  return second;
}
