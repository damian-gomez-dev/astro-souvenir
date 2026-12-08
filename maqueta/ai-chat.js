/* ai-chat.js — Astro Souvenir (A Starosta) · Asistente IA Multi-Carta (Cloudflare Worker + Gemini Free Tier) */
(function () {
  const WORKER_URL_KEY = "astro_souvenir_ai_worker_url_v1";

  const chatState = {
    getContext: null,
    history: [],
    extraProfileIds: new Set(),
    sending: false,
    configOpen: false,
    lastChartSignature: "",
  };

  function getEngine() {
    return window.AstroOfflineEngine || {};
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatAiTextHtml(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br/>");
  }

  function getSavedWorkerUrl() {
    try {
      const saved = (localStorage.getItem(WORKER_URL_KEY) || "").trim();
      if (saved) return saved;
    } catch {
      // Ignorar si almacenamiento local no está disponible
    }
    return (getEngine().DEFAULT_AI_WORKER_URL || "").trim();
  }

  function saveWorkerUrl(url) {
    try {
      localStorage.setItem(WORKER_URL_KEY, (url || "").trim());
    } catch {
      // Ignorar
    }
  }

  function describeActiveChart(raw) {
    if (!raw) return "Sin carta seleccionada";
    if (raw.chartType === "synastry" && raw.synastry) {
      return `Sinastría: ${raw.synastry.personA.metadata.fullName} ✦ ${raw.synastry.personB.metadata.fullName}`;
    }
    if (raw.chartType === "solar_return_composite" && raw.compositeSolarReturn && raw.synastry) {
      return `RS Compuesta ${raw.compositeSolarReturn.targetYear}: ${raw.synastry.personA.metadata.fullName} ✦ ${raw.synastry.personB.metadata.fullName}`;
    }
    if (raw.chartType === "solar_return" && raw.solarReturn) {
      return `Revolución Solar ${raw.solarReturn.targetYear}: ${raw.metadata.fullName}`;
    }
    if (raw.chartType === "transits" && raw.transits) {
      return `Tránsitos (${raw.transits.targetDate}): ${raw.metadata.fullName}`;
    }
    return `Carta Natal: ${raw.metadata.fullName}`;
  }

  function renderExtraProfilesPicker(ctx) {
    const mount = document.getElementById("aiExtraChartsMount");
    if (!mount) return;
    const profiles = (ctx && ctx.savedProfiles) || [];
    const raw = ctx && ctx.rawChart;
    const activeNames = new Set();
    if (raw?.metadata?.fullName) activeNames.add(raw.metadata.fullName.toLowerCase());
    if (raw?.synastry?.personA?.metadata?.fullName) {
      activeNames.add(raw.synastry.personA.metadata.fullName.toLowerCase());
    }
    if (raw?.synastry?.personB?.metadata?.fullName) {
      activeNames.add(raw.synastry.personB.metadata.fullName.toLowerCase());
    }

    const others = profiles.filter((p) => !activeNames.has((p.fullName || "").toLowerCase()));
    if (!others.length) {
      mount.style.display = "none";
      mount.innerHTML = "";
      return;
    }

    mount.style.display = "block";
    mount.innerHTML = `
      <div class="ai-extra-label">Combinar con otras cartas guardadas (opcional):</div>
      <div class="ai-extra-chips">
        ${others
          .map((p) => {
            const checked = chatState.extraProfileIds.has(p.id);
            return `<button type="button" class="ai-extra-chip ${checked ? "active" : ""}" data-extraid="${escapeHtml(
              p.id
            )}">${checked ? "✓ " : "+ "}${escapeHtml(p.fullName)}</button>`;
          })
          .join("")}
      </div>
    `;

    mount.querySelectorAll("[data-extraid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.extraid;
        if (chatState.extraProfileIds.has(id)) chatState.extraProfileIds.delete(id);
        else if (chatState.extraProfileIds.size < 3) chatState.extraProfileIds.add(id);
        renderExtraProfilesPicker(ctx);
      });
    });
  }

  function renderSuggestedQuestions(raw) {
    const mount = document.getElementById("aiSuggestionsMount");
    if (!mount) return;
    const getSuggestions = getEngine().getSuggestedAiQuestions;
    const list = getSuggestions && raw ? getSuggestions(raw.chartType) : [];
    if (!list.length || chatState.history.length > 0) {
      mount.style.display = "none";
      return;
    }
    mount.style.display = "flex";
    mount.innerHTML = list
      .map((q) => `<button type="button" class="ai-suggest-chip" data-suggest="${escapeHtml(q)}">${escapeHtml(q)}</button>`)
      .join("");
    mount.querySelectorAll("[data-suggest]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sendQuestion(btn.dataset.suggest);
      });
    });
  }

  function renderMessages() {
    const listEl = document.getElementById("aiMessagesMount");
    if (!listEl) return;

    if (!chatState.history.length && !chatState.sending) {
      listEl.innerHTML = `
        <div class="ai-empty-state">
          <div class="ai-empty-ico">✦</div>
          <p>Preguntá cualquier duda sobre la carta seleccionada. La IA analiza únicamente tus posiciones, casas, aspectos partiles y lecturas calculadas.</p>
        </div>
      `;
      return;
    }

    const bubbles = chatState.history
      .map(
        (m) => `
        <div class="ai-msg ${m.role === "user" ? "user" : "assistant"}">
          <div class="ai-msg-role">${m.role === "user" ? "Vos" : "✦ Astro IA"}</div>
          <div class="ai-msg-bubble">${formatAiTextHtml(m.text)}</div>
        </div>`
      )
      .join("");

    const typing = chatState.sending
      ? `<div class="ai-msg assistant"><div class="ai-msg-role">✦ Astro IA</div><div class="ai-msg-bubble ai-typing">Analizando los datos de la carta…</div></div>`
      : "";

    listEl.innerHTML = bubbles + typing;
    listEl.scrollTop = listEl.scrollHeight;
  }

  function syncConfigPanel() {
    const box = document.getElementById("aiConfigBox");
    const inp = document.getElementById("aiWorkerUrlInput");
    const toggleBtn = document.getElementById("aiConfigToggleBtn");
    if (!box || !inp) return;
    const curUrl = getSavedWorkerUrl();
    inp.value = curUrl;
    box.style.display = chatState.configOpen ? "block" : "none";
    if (toggleBtn) {
      toggleBtn.classList.toggle("active", chatState.configOpen);
      toggleBtn.textContent = curUrl ? "⚙ Servidor IA" : "⚙ Configurar IA";
    }
  }

  async function sendQuestion(rawQuestion) {
    if (chatState.sending) return;
    const q = String(rawQuestion || "").trim();
    if (!q) return;

    const ctx = chatState.getContext ? chatState.getContext() : null;
    const raw = ctx && ctx.rawChart;
    if (!raw) return;

    const workerUrl = getSavedWorkerUrl();
    if (!workerUrl) {
      chatState.configOpen = true;
      syncConfigPanel();
      const statusEl = document.getElementById("aiConfigStatus");
      if (statusEl) {
        statusEl.textContent = "Primero pegá la URL de tu Cloudflare Worker gratuito y tocá Guardar.";
        statusEl.className = "ai-config-status err";
      }
      return;
    }

    const inputEl = document.getElementById("aiQuestionInput");
    if (inputEl) inputEl.value = "";

    const prevHistory = chatState.history.slice();
    chatState.history.push({ role: "user", text: q });
    chatState.sending = true;
    renderSuggestedQuestions(raw);
    renderMessages();

    const eng = getEngine();
    const extraCharts = [];
    if (ctx.savedProfiles && chatState.extraProfileIds.size && eng.calculateOfflineRawChart) {
      for (const p of ctx.savedProfiles) {
        if (chatState.extraProfileIds.has(p.id)) {
          try {
            extraCharts.push(eng.calculateOfflineRawChart(p));
          } catch {
            // Ignorar si falla alguna carta adicional
          }
        }
      }
    }

    const chartContext = eng.buildChartAiContext
      ? eng.buildChartAiContext(raw, ctx.analysis || null, extraCharts)
      : "";

    const res = await eng.askAstroAi({
      workerUrl,
      question: q,
      chartContext,
      history: prevHistory,
    });

    chatState.sending = false;
    if (res.ok && res.answer) {
      chatState.history.push({ role: "assistant", text: res.answer });
    } else {
      chatState.history.push({
        role: "assistant",
        text: res.error || "No se pudo consultar la IA en este momento.",
      });
    }
    renderMessages();
  }

  function open() {
    const overlay = document.getElementById("aiChatModalOverlay");
    if (!overlay) return;
    const ctx = chatState.getContext ? chatState.getContext() : null;
    const raw = ctx && ctx.rawChart;
    if (!raw) return;

    const sig = `${raw.chartType}|${raw.metadata.fullName}|${raw.synastry ? raw.synastry.personB.metadata.fullName : ""}`;
    if (sig !== chatState.lastChartSignature) {
      chatState.history = [];
      chatState.extraProfileIds.clear();
      chatState.lastChartSignature = sig;
    }

    const badgeEl = document.getElementById("aiActiveChartBadge");
    if (badgeEl) badgeEl.textContent = describeActiveChart(raw);

    chatState.configOpen = !getSavedWorkerUrl();
    syncConfigPanel();
    renderExtraProfilesPicker(ctx);
    renderSuggestedQuestions(raw);
    renderMessages();
    overlay.style.display = "flex";
  }

  function close() {
    const overlay = document.getElementById("aiChatModalOverlay");
    if (overlay) overlay.style.display = "none";
  }

  function init(getContextFn) {
    chatState.getContext = getContextFn;

    const openRawBtn = document.getElementById("openAiFromRawBtn");
    const openAnaBtn = document.getElementById("openAiFromAnaBtn");
    const closeBtn = document.getElementById("closeAiModalBtn");
    const overlay = document.getElementById("aiChatModalOverlay");
    const form = document.getElementById("aiChatForm");
    const clearBtn = document.getElementById("aiClearChatBtn");
    const cfgToggleBtn = document.getElementById("aiConfigToggleBtn");
    const saveCfgBtn = document.getElementById("aiSaveWorkerBtn");

    if (openRawBtn) openRawBtn.addEventListener("click", open);
    if (openAnaBtn) openAnaBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (overlay) {
      overlay.addEventListener("click", (ev) => {
        if (ev.target.id === "aiChatModalOverlay") close();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        chatState.history = [];
        const ctx = chatState.getContext ? chatState.getContext() : null;
        renderSuggestedQuestions(ctx && ctx.rawChart);
        renderMessages();
      });
    }

    if (cfgToggleBtn) {
      cfgToggleBtn.addEventListener("click", () => {
        chatState.configOpen = !chatState.configOpen;
        syncConfigPanel();
      });
    }

    if (saveCfgBtn) {
      saveCfgBtn.addEventListener("click", async () => {
        const inp = document.getElementById("aiWorkerUrlInput");
        const statusEl = document.getElementById("aiConfigStatus");
        const url = inp ? inp.value.trim() : "";
        saveWorkerUrl(url);
        if (!statusEl) return;
        if (!url) {
          statusEl.textContent = "URL limpiada.";
          statusEl.className = "ai-config-status";
          syncConfigPanel();
          return;
        }
        statusEl.textContent = "Probando conexión…";
        statusEl.className = "ai-config-status";
        const eng = getEngine();
        const check = eng.testAiWorkerConnection
          ? await eng.testAiWorkerConnection(url)
          : { ok: true, message: "URL guardada." };
        statusEl.textContent = check.message;
        statusEl.className = `ai-config-status ${check.ok ? "ok" : "err"}`;
        if (check.ok) {
          setTimeout(() => {
            chatState.configOpen = false;
            syncConfigPanel();
          }, 950);
        }
      });
    }

    if (form) {
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const inp = document.getElementById("aiQuestionInput");
        if (inp) sendQuestion(inp.value);
      });
    }
  }

  window.AstroAiChat = { init, open, close };
})();
