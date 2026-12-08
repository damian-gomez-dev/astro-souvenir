/**
 * Astro Souvenir — Cloudflare Worker Proxy Gratuito para Gemini API Free Tier
 *
 * Variables/Secrets en Cloudflare Dashboard (Settings -> Variables and Secrets):
 * - GEMINI_API_KEY (Secret, obligatorio): tu clave gratuita de https://aistudio.google.com/apikey
 * - ALLOWED_ORIGIN (Text, opcional): ej. "https://tuusuario.github.io" (si se omite, permite "*")
 * - GEMINI_MODEL   (Text, opcional): por defecto "gemini-2.5-flash" (con respaldo automático)
 */

const DEFAULT_MODEL = "gemini-2.5-flash";
const FALLBACK_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-3.8-flash",
];
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutos
const MAX_REQ_PER_WINDOW = 20;
const MAX_BODY_CHARS = 38000;

const ipBuckets = new Map();

const SYSTEM_INSTRUCTION = [
  "Eres el asistente astrológico de Astro Souvenir (A Starosta).",
  "Respondes en español claro, cálido, empático y fácil de entender, con enfoque de introspección y autoconocimiento.",
  "REGLAS ESTRICTAS:",
  "1. Basa CADA afirmación únicamente en los datos astronómicos calculados y en los bloques interpretativos enviados en el contexto de la(s) carta(s).",
  "2. PROHIBIDO inventar posiciones planetarias, casas, grados, signos o aspectos que no figuren en el contexto.",
  "3. Si una carta figura 'Sin hora exacta', NO inventes Ascendente, Medio Cielo ni Casas y recuerda que la Luna puede variar ±6.5°.",
  "4. Cuando aparezca un aspecto marcado como 'PARTIL' (orbe < 1°), resáltalo como un contacto de máxima intensidad directa.",
  "5. No hagas predicciones fatalistas ni deterministas: presenta tendencias, recursos, retos y preguntas útiles para reflexionar.",
  "6. No menciones nombres de libros, editoriales ni autores bibliográficos; integra el conocimiento de forma natural.",
  "7. Mantén las respuestas bien estructuradas, concretas (2 a 4 párrafos breves o viñetas claras) y directas a la pregunta del usuario.",
].join("\n");

function buildCorsHeaders(request, env) {
  const configured = (env.ALLOWED_ORIGIN || "*").trim();
  const reqOrigin = request.headers.get("Origin") || "";
  let allowOrigin = "*";
  if (configured !== "*") {
    const allowedList = configured
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    allowOrigin = allowedList.includes(reqOrigin) ? reqOrigin : allowedList[0] || "*";
  }
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = ipBuckets.get(ip);
  if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
    ipBuckets.set(ip, { windowStart: now, count: 1 });
    return { allowed: true, remaining: MAX_REQ_PER_WINDOW - 1 };
  }
  if (entry.count >= MAX_REQ_PER_WINDOW) {
    return { allowed: false, remaining: 0 };
  }
  entry.count += 1;
  return { allowed: true, remaining: MAX_REQ_PER_WINDOW - entry.count };
}

async function callGemini(apiKey, model, contents) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents,
      generationConfig: {
        temperature: 0.55,
        topP: 0.9,
        maxOutputTokens: 900,
      },
    }),
  });
}

export default {
  async fetch(request, env) {
    const cors = buildCorsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    if (request.method === "GET") {
      return new Response(
        JSON.stringify({
          ok: true,
          service: "astro-souvenir-ai",
          configured: Boolean(env.GEMINI_API_KEY),
          path: url.pathname,
        }),
        { status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } }
      );
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Método no permitido." }), {
        status: 405,
        headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
      });
    }

    if (!env.GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({
          error: "Falta configurar el Secret GEMINI_API_KEY en tu Cloudflare Worker.",
        }),
        { status: 500, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } }
      );
    }

    const clientIp = request.headers.get("CF-Connecting-IP") || "anon";
    const rl = checkRateLimit(clientIp);
    if (!rl.allowed) {
      return new Response(
        JSON.stringify({
          error: "Alcanzaste el límite temporal de consultas gratuitas. Esperá unos minutos y volvé a intentar.",
        }),
        { status: 429, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } }
      );
    }

    let rawText = "";
    try {
      rawText = await request.text();
    } catch {
      return new Response(JSON.stringify({ error: "No se pudo leer la solicitud." }), {
        status: 400,
        headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
      });
    }

    if (!rawText || rawText.length > MAX_BODY_CHARS) {
      return new Response(JSON.stringify({ error: "La consulta excede el tamaño máximo permitido." }), {
        status: 413,
        headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
      });
    }

    let payload;
    try {
      payload = JSON.parse(rawText);
    } catch {
      return new Response(JSON.stringify({ error: "Formato JSON inválido." }), {
        status: 400,
        headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
      });
    }

    const question = String(payload.question || "").trim();
    const chartContext = String(payload.chartContext || "").trim();
    const history = Array.isArray(payload.history) ? payload.history.slice(-6) : [];

    if (!question) {
      return new Response(JSON.stringify({ error: "Escribí una pregunta sobre la carta." }), {
        status: 400,
        headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
      });
    }

    const contents = [];
    if (chartContext) {
      contents.push({
        role: "user",
        parts: [
          {
            text: `DATOS REALES DE LA(S) CARTA(S) SELECCIONADA(S) (NO INVENTES NINGÚN DATO FUERA DE ESTO):\n${chartContext.slice(
              0,
              24000
            )}`,
          },
        ],
      });
      contents.push({
        role: "model",
        parts: [
          {
            text: "Recibido. Responderé basándome estrictamente en los datos calculados y en los bloques interpretativos provistos.",
          },
        ],
      });
    }

    for (const msg of history) {
      if (!msg || !msg.text) continue;
      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: String(msg.text).slice(0, 2000) }],
      });
    }

    contents.push({
      role: "user",
      parts: [{ text: question.slice(0, 1500) }],
    });

    const primaryModel = (env.GEMINI_MODEL || DEFAULT_MODEL).trim();
    const candidates = [primaryModel, ...FALLBACK_MODELS.filter((m) => m !== primaryModel)];
    try {
      let res = null;
      let data = {};
      let usedModel = primaryModel;
      for (const modelName of candidates) {
        usedModel = modelName;
        res = await callGemini(env.GEMINI_API_KEY, modelName, contents);
        data = await res.json().catch(() => ({}));
        if (res.ok) break;
        // Si el modelo está saturado, no disponible o con error temporal, probar el siguiente modelo gratuito
        if (![404, 429, 500, 503].includes(res.status)) break;
      }
      if (!res || !res.ok) {
        const statusCode = res ? res.status : 502;
        const msg =
          statusCode === 429 || statusCode === 503
            ? "Los modelos gratuitos de Gemini están con alta demanda en este instante. Probá de nuevo en unos segundos."
            : data?.error?.message || "No se pudo obtener respuesta de Gemini.";
        return new Response(JSON.stringify({ error: msg }), {
          status: statusCode === 429 ? 429 : 502,
          headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
        });
      }

      const answer =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("")
          .trim() || "No se generó una respuesta. Intentá reformular tu pregunta.";

      return new Response(
        JSON.stringify({
          answer,
          model: usedModel,
          remaining: rl.remaining,
        }),
        { status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } }
      );
    } catch {
      return new Response(
        JSON.stringify({ error: "Error de conexión con el servicio de IA. Reintentá en unos segundos." }),
        { status: 502, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } }
      );
    }
  },
};
