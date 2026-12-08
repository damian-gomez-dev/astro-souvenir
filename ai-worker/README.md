# Astro Souvenir — Proxy IA Gratuito (Cloudflare Worker + Gemini Free Tier)

Este pequeño Worker (sin dependencias) protege tu clave gratuita de Gemini y permite que **Web (GitHub Pages)** y **Android** consulten a la IA con los datos reales de una o varias cartas.

## Puesta en marcha en 3 minutos (100% gratis, sin tarjeta)

1. **Crear API Key gratuita en Google AI Studio:**
   - Entrá a https://aistudio.google.com/apikey → **Create API key** y copiala.
2. **Crear el Worker en Cloudflare:**
   - Entrá a https://dash.cloudflare.com → **Compute (Workers) → Workers & Pages → Create → Create Worker**.
   - Ponele nombre `astro-souvenir-ai` y tocá **Deploy**.
   - Tocá **Edit code**, pegá todo el contenido de `worker.js` y tocá **Deploy**.
3. **Guardar tu clave como Secret:**
   - Entrá a **Settings → Variables and Secrets → Add**:
     - **Type:** `Secret`
     - **Name:** `GEMINI_API_KEY`
     - **Value:** tu API key de Google AI Studio.
   - *(Opcional)* Agregá otra variable **Text** llamada `ALLOWED_ORIGIN` con la URL de tu GitHub Pages (ej. `https://tuusuario.github.io`).
4. **Conectar la URL en Astro Souvenir:**
   - Copiá la URL de tu Worker (ej. `https://astro-souvenir-ai.tu-subdominio.workers.dev`).
   - Podés pegarla directamente en `DEFAULT_AI_WORKER_URL` dentro de `mobile/src/core/aiAssistant.ts` (y recompilar el bundle) **o** pegarla directamente desde el botón **⚙ Configurar servidor IA** dentro del chat en la app para probarla al instante.
