/* app.js — Astro Souvenir (A Starosta) · Versión Web Adaptativa PC y Móvil para GitHub Pages */
(function () {
  const {
    searchOfflineCities,
    calculateOfflineRawChart,
    calculateOfflineSolarReturnChart,
    calculateOfflineSynastryChart,
    calculateOfflineTransitsChart,
    calculateOfflineCompositeSolarReturnChart,
    buildOfflineCuratedAnalysis,
    buildAstrodienstSvg,
  } = window.AstroOfflineEngine;

  const STORAGE_KEY = "astro_souvenir_profiles_v2";
  const DISCLAIMER_KEY = "astro_souvenir_disclaimer_v1";
  const EL_COLOR = { fire: "#E0755C", earth: "#74B08E", air: "#E3C072", water: "#75A3E0" };
  const CHART_TYPE_LABELS = {
    natal: "Carta natal",
    solar_return: "Revolución Solar",
    solar_return_composite: "Rev. Solar Compuesta",
    synastry: "Sinastría de Parejas",
    transits: "Tránsitos",
  };

  const EMPTY_INPUT = {
    fullName: "",
    birthDate: "1995-06-15",
    birthTime: "12:00",
    unknownTime: false,
    locationName: "",
    latitude: -34.6037,
    longitude: -58.3816,
    timezone: "America/Argentina/Buenos_Aires",
    houseSystem: "P",
  };

  function getLocalTodayIso() {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  }

  function getLocalNowHHMM() {
    const n = new Date();
    return `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
  }

  const state = {
    activeScreen: "form",
    activeRawTab: "wheel",
    chartType: "natal",
    srYear: new Date().getFullYear(),
    srLocation: null,
    transitDate: getLocalTodayIso(),
    transitTime: getLocalNowHHMM(),
    synAId: null,
    synBId: null,
    selectedPlanetKey: null,
    showMinorInWheel: true,
    aspectFilter: "all",
    savedDropdownOpen: false,
    activeProfileId: undefined,
    editingId: undefined,
    cityConfirmed: false,
    formLocation: {
      locationName: EMPTY_INPUT.locationName,
      latitude: EMPTY_INPUT.latitude,
      longitude: EMPTY_INPUT.longitude,
      timezone: EMPTY_INPUT.timezone,
    },
    currentInput: { ...EMPTY_INPUT },
    savedProfiles: [],
    rawChart: null,
    analysis: null,
  };

  function starSvgHtml(filled, size = 15) {
    const color = filled ? "#F6E5BF" : "#8B7DA6";
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="flex-shrink:0;display:block;"><path d="M 12 2.8 L 14.85 8.55 L 21.2 9.48 L 16.6 13.95 L 17.68 20.28 L 12 17.3 L 6.32 20.28 L 7.4 13.95 L 2.8 9.48 L 9.15 8.55 Z" fill="${
      filled ? color : "none"
    }" stroke="${color}" stroke-width="1.65" stroke-linejoin="round"/></svg>`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isDesktop() {
    return window.innerWidth >= 920;
  }

  function fmtSlashDate(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  function normalizeProfiles(list) {
    if (!Array.isArray(list) || !list.length) return [];
    const nowIso = new Date().toISOString();
    const hasFav = list.some((p) => p.isFavorite);
    const normalized = list.map((p, idx) => ({
      ...p,
      createdAt: p.createdAt || nowIso,
      updatedAt: p.updatedAt || p.createdAt || nowIso,
      isFavorite: hasFav ? Boolean(p.isFavorite) : idx === 0,
    }));
    const fav = normalized.find((p) => p.isFavorite);
    return fav ? [fav, ...normalized.filter((p) => p.id !== fav.id)] : normalized;
  }

  function getFavoriteProfile() {
    return state.savedProfiles.find((p) => p.isFavorite) || state.savedProfiles[0] || null;
  }

  function hasSavedCharts() {
    return state.savedProfiles.length > 0 && Boolean(state.rawChart);
  }

  function loadProfiles() {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY);
      if (rawV2 !== null) {
        const parsed = JSON.parse(rawV2);
        state.savedProfiles = normalizeProfiles(parsed);
        return;
      }
      // Migración única desde v1: descartar la carta semilla antigua (Aika) y conservar cartas creadas por el usuario
      const rawV1 = localStorage.getItem("astro_souvenir_profiles_v1") || localStorage.getItem("astrocarta_saved_profiles_v1");
      if (rawV1) {
        const parsed = JSON.parse(rawV1);
        const userOnly = Array.isArray(parsed) ? parsed.filter((p) => p.id !== "seed-aika-1997") : [];
        state.savedProfiles = normalizeProfiles(userOnly);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedProfiles));
        return;
      }
    } catch (_) {}
    state.savedProfiles = [];
  }

  function persistProfiles() {
    state.savedProfiles = normalizeProfiles(state.savedProfiles);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedProfiles));
    } catch (_) {}
    renderSavedProfilesDropdown();
    syncSynastryPickers();
    updateNavLockState();
  }

  function syncSynastryPickers() {
    const warn = document.getElementById("synNeedTwoWarn");
    const grid = document.getElementById("synPickersGrid");
    const selA = document.getElementById("synPersonASelect");
    const selB = document.getElementById("synPersonBSelect");
    if (!warn || !grid || !selA || !selB) return;

    if (state.savedProfiles.length < 2) {
      warn.style.display = "block";
      grid.style.display = "none";
      selA.innerHTML = "";
      selB.innerHTML = "";
      state.synAId = state.savedProfiles[0] ? state.savedProfiles[0].id : null;
      state.synBId = null;
      return;
    }

    warn.style.display = "none";
    grid.style.display = "grid";

    const ids = state.savedProfiles.map((p) => p.id);
    if (!state.synAId || !ids.includes(state.synAId)) {
      state.synAId = state.savedProfiles[0].id;
    }
    if (!state.synBId || !ids.includes(state.synBId) || state.synBId === state.synAId) {
      const other = state.savedProfiles.find((p) => p.id !== state.synAId);
      state.synBId = other ? other.id : state.savedProfiles[1].id;
    }

    const optsHtml = state.savedProfiles
      .map(
        (p) =>
          `<option value="${escapeHtml(p.id)}">${escapeHtml(p.fullName)} (${fmtSlashDate(p.birthDate)})</option>`
      )
      .join("");
    selA.innerHTML = optsHtml;
    selB.innerHTML = optsHtml;
    selA.value = state.synAId;
    selB.value = state.synBId;
  }

  function showNavGuard(msg) {
    const el = document.getElementById("navGuardNotice");
    if (!msg) {
      el.style.display = "none";
      el.textContent = "";
    } else {
      el.style.display = "block";
      el.textContent = msg;
    }
  }

  function showMainActionError(msg) {
    const el = document.getElementById("mainActionError");
    if (!el) return;
    if (!msg) {
      el.style.display = "none";
      el.textContent = "";
    } else {
      el.style.display = "block";
      el.textContent = msg;
    }
  }

  function showParamsModalError(msg) {
    const el = document.getElementById("paramsModalError");
    if (!el) return;
    if (!msg) {
      el.style.display = "none";
      el.textContent = "";
    } else {
      el.style.display = "block";
      el.textContent = msg;
    }
  }

  function showFormError(msg) {
    const el = document.getElementById("formErrorMsg");
    if (!el) return;
    if (!msg) {
      el.style.display = "none";
      el.textContent = "";
    } else {
      el.style.display = "block";
      el.textContent = msg;
    }
  }

  function updateNavLockState() {
    const unlocked = hasSavedCharts();
    document.querySelectorAll('[data-screen="raw"], [data-screen="analysis"]').forEach((btn) => {
      btn.classList.toggle("nav-locked", !unlocked);
      btn.setAttribute("aria-disabled", unlocked ? "false" : "true");
    });

    const fav = getFavoriteProfile();
    const favBtn = document.getElementById("favoriteQuickBtn");
    if (fav) {
      favBtn.style.display = "inline-flex";
      favBtn.innerHTML = `${starSvgHtml(true, 12)}<span>${escapeHtml(fav.fullName)}</span>`;
    } else {
      favBtn.style.display = "none";
      favBtn.innerHTML = "";
    }

    const newBtn = document.getElementById("newChartBtn");
    if (newBtn) newBtn.style.display = "inline-block";
  }

  function syncResponsiveRawPanes() {
    const desktop = isDesktop();
    // En escritorio la rueda siempre está visible a la izquierda; la derecha arranca en "Planetas"
    if (desktop && state.activeRawTab === "wheel") {
      state.activeRawTab = "planets";
    }
    document.querySelectorAll("[data-rawtab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.rawtab === state.activeRawTab);
    });
    document.querySelectorAll(".raw-subpane").forEach((pane) => {
      if (pane.id === "rawpane-wheel" && desktop) {
        pane.style.display = "block";
      } else {
        pane.style.display = pane.id === `rawpane-${state.activeRawTab}` ? "block" : "none";
      }
    });
  }

  function updateChartTypeUI() {
    const label = CHART_TYPE_LABELS[state.chartType] || "Carta natal";
    const deskBtn = document.getElementById("desktopRawTabBtn");
    const mobSpan = document.getElementById("mobileRawTabLabel");
    if (deskBtn) deskBtn.textContent = label;
    if (mobSpan) mobSpan.textContent = label;

    document.querySelectorAll("[data-charttype]").forEach((btn) => {
      const isAct = btn.dataset.charttype === state.chartType;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    });

    const submitBtn = document.getElementById("birthSubmitBtn");
    if (submitBtn) {
      submitBtn.textContent =
        state.chartType === "synastry"
          ? "Ver Sinastría de Parejas"
          : state.chartType === "solar_return_composite"
          ? "Ver Rev. Solar Compuesta"
          : state.chartType === "solar_return"
          ? "Ver Revolución Solar"
          : state.chartType === "transits"
          ? "Ver Tránsitos"
          : "Ver Carta Natal";
    }
    showMainActionError(null);
    syncSynastryPickers();
  }

  function openProfileModal(profileToEdit) {
    if (profileToEdit) {
      state.editingId = profileToEdit.id;
      applyInputToForm(profileToEdit);
    } else {
      resetFormToEmpty();
    }
    showFormError(null);
    const ov = document.getElementById("profileModalOverlay");
    if (ov) ov.style.display = "flex";
  }

  function closeProfileModal() {
    state.editingId = undefined;
    showFormError(null);
    const ov = document.getElementById("profileModalOverlay");
    if (ov) ov.style.display = "none";
  }

  function openChartParamsModal(chartType) {
    const ov = document.getElementById("chartParamsModalOverlay");
    const kicker = document.getElementById("chartParamsModalKicker");
    const title = document.getElementById("chartParamsModalTitle");
    const srBox = document.getElementById("srOptionsBox");
    const synBox = document.getElementById("synOptionsBox");
    const synKicker = document.getElementById("synOptionsKicker");
    const trBox = document.getElementById("transitOptionsBox");
    const confirmBtn = document.getElementById("confirmParamsModalBtn");
    if (!ov) return;

    showParamsModalError(null);
    syncSynastryPickers();
    document.getElementById("srYearInput").value = String(state.srYear);
    document.getElementById("transitDateInput").value = state.transitDate;

    const isPair = chartType === "synastry" || chartType === "solar_return_composite";
    const needsSr = chartType === "solar_return" || chartType === "solar_return_composite";
    const needsTr = chartType === "transits";

    if (synBox) synBox.style.display = isPair ? "block" : "none";
    if (srBox) srBox.style.display = needsSr ? "block" : "none";
    if (trBox) trBox.style.display = needsTr ? "block" : "none";

    if (chartType === "solar_return") {
      if (kicker) kicker.textContent = "REVOLUCIÓN SOLAR";
      if (title) title.textContent = "Año y lugar del retorno";
      if (confirmBtn) confirmBtn.textContent = "Ver Revolución Solar";
    } else if (chartType === "synastry") {
      if (kicker) kicker.textContent = "SINASTRÍA DE PAREJAS";
      if (title) title.textContent = "Seleccionar las dos personas";
      if (synKicker) synKicker.textContent = "SELECCIÓN DE PAREJA (CARTAS NATALES)";
      if (confirmBtn) confirmBtn.textContent = "Ver Sinastría de Parejas";
    } else if (chartType === "solar_return_composite") {
      if (kicker) kicker.textContent = "REVOLUCIÓN SOLAR COMPUESTA";
      if (title) title.textContent = "Pareja y año del ciclo";
      if (synKicker) synKicker.textContent = "SELECCIÓN DE PAREJA (REVOLUCIONES SOLARES)";
      if (confirmBtn) confirmBtn.textContent = "Ver Rev. Solar Compuesta";
    } else if (chartType === "transits") {
      if (kicker) kicker.textContent = "TRÁNSITOS ASTROLÓGICOS";
      if (title) title.textContent = "Elegir fecha de consulta";
      if (confirmBtn) confirmBtn.textContent = "Ver Tránsitos";
    }

    ov.style.display = "flex";
  }

  function closeChartParamsModal() {
    showParamsModalError(null);
    const ov = document.getElementById("chartParamsModalOverlay");
    if (ov) ov.style.display = "none";
  }

  function recomputeAll() {
    if (state.chartType === "synastry" || state.chartType === "solar_return_composite") {
      syncSynastryPickers();
      if (state.savedProfiles.length < 2) {
        updateNavLockState();
        updateChartTypeUI();
        return;
      }
      const profA = state.savedProfiles.find((p) => p.id === state.synAId) || state.savedProfiles[0];
      const profB =
        state.savedProfiles.find((p) => p.id === state.synBId && p.id !== profA.id) ||
        state.savedProfiles.find((p) => p.id !== profA.id);
      if (!profA || !profB) return;
      if (state.chartType === "solar_return_composite") {
        const opts = { targetYear: state.srYear };
        if (state.srLocation) {
          opts.locationName = state.srLocation.displayName;
          opts.latitude = state.srLocation.latitude;
          opts.longitude = state.srLocation.longitude;
          opts.timezone = state.srLocation.timezone;
        }
        state.rawChart = calculateOfflineCompositeSolarReturnChart(profA, profB, opts);
      } else {
        state.rawChart = calculateOfflineSynastryChart(profA, profB);
      }
      state.analysis = buildOfflineCuratedAnalysis(state.rawChart, "bridge_3", 3.0);
      renderRawChart();
      renderAnalysis();
      updateNavLockState();
      updateChartTypeUI();
      return;
    }

    if (!state.savedProfiles.length || !state.currentInput || !state.currentInput.fullName) {
      state.rawChart = null;
      state.analysis = null;
      updateNavLockState();
      return;
    }
    if (state.chartType === "transits") {
      const trTime = state.transitDate === getLocalTodayIso() ? getLocalNowHHMM() : undefined;
      state.transitTime = trTime;
      state.rawChart = calculateOfflineTransitsChart(state.currentInput, state.transitDate, trTime);
    } else if (state.chartType === "solar_return") {
      const opts = { targetYear: state.srYear };
      if (state.srLocation) {
        opts.locationName = state.srLocation.displayName;
        opts.latitude = state.srLocation.latitude;
        opts.longitude = state.srLocation.longitude;
        opts.timezone = state.srLocation.timezone;
      }
      state.rawChart = calculateOfflineSolarReturnChart(state.currentInput, opts).solarReturnChart;
    } else {
      state.rawChart = calculateOfflineRawChart(state.currentInput);
    }
    state.analysis = buildOfflineCuratedAnalysis(state.rawChart, "bridge_3", 3.0);
    renderRawChart();
    renderAnalysis();
    updateNavLockState();
    updateChartTypeUI();
  }

  function switchScreen(screenName) {
    if ((screenName === "raw" || screenName === "analysis") && !hasSavedCharts()) {
      showNavGuard("Crea y guarda tu primera carta natal para poder ver el gráfico y su lectura.");
      screenName = "form";
    } else if (screenName !== "form") {
      showNavGuard(null);
    }

    state.activeScreen = screenName;
    document.querySelectorAll(".screen-view").forEach((s) => {
      s.classList.toggle("active", s.id === `screen-${screenName}`);
    });
    document.querySelectorAll(".tab-item, .desktop-nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.screen === screenName);
      b.classList.toggle("nav-pulse-attract", screenName === "raw" && b.dataset.screen === "analysis");
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    if (screenName === "raw") syncResponsiveRawPanes();
  }

  function switchAnaTab(target) {
    document.querySelectorAll("[data-anatab]").forEach((b) => b.classList.toggle("active", b.dataset.anatab === target));
    document.querySelectorAll(".ana-subpane").forEach((p) => {
      p.style.display = p.id === `anapane-${target}` ? "block" : "none";
    });
  }

  function switchSrTab(target) {
    document.querySelectorAll("[data-srtab]").forEach((b) => b.classList.toggle("active", b.dataset.srtab === target));
    document.querySelectorAll(".sr-subpane").forEach((p) => {
      p.style.display = p.id === `srpane-${target}` ? "block" : "none";
    });
  }

  function switchSynTab(target) {
    document.querySelectorAll("[data-syntab]").forEach((b) => b.classList.toggle("active", b.dataset.syntab === target));
    document.querySelectorAll(".syn-subpane").forEach((p) => {
      p.style.display = p.id === `synpane-${target}` ? "block" : "none";
    });
  }

  function switchTrTab(target) {
    document.querySelectorAll("[data-trtab]").forEach((b) => b.classList.toggle("active", b.dataset.trtab === target));
    document.querySelectorAll(".tr-subpane").forEach((p) => {
      p.style.display = p.id === `trpane-${target}` ? "block" : "none";
    });
  }

  function switchCompSrTab(target) {
    document.querySelectorAll("[data-compsr]").forEach((b) => b.classList.toggle("active", b.dataset.compsr === target));
    document.querySelectorAll(".compsr-subpane").forEach((p) => {
      p.style.display = p.id === `compsrp-${target}` ? "block" : "none";
    });
  }

  function syncEditingBanner() {
    const modalTitle = document.getElementById("profileModalTitle");
    const modalKicker = document.getElementById("profileModalKicker");
    const saveBtn = document.getElementById("saveProfileBtn");
    const edited = state.editingId ? state.savedProfiles.find((x) => x.id === state.editingId) : null;
    if (edited) {
      if (modalKicker) modalKicker.textContent = "EDITAR REGISTRO NATAL";
      if (modalTitle) modalTitle.textContent = `Editar: ${edited.fullName}`;
      if (saveBtn) saveBtn.textContent = "Guardar cambios";
    } else {
      if (modalKicker) modalKicker.textContent = "REGISTRO NATAL";
      if (modalTitle) modalTitle.textContent = "Nueva carta natal";
      if (saveBtn) saveBtn.textContent = "Guardar carta";
    }
  }

  function resetFormToEmpty() {
    state.editingId = undefined;
    state.cityConfirmed = false;
    state.savedDropdownOpen = false;
    state.formLocation = {
      locationName: EMPTY_INPUT.locationName,
      latitude: EMPTY_INPUT.latitude,
      longitude: EMPTY_INPUT.longitude,
      timezone: EMPTY_INPUT.timezone,
    };
    document.getElementById("fullNameInput").value = "";
    document.getElementById("birthDateInput").value = EMPTY_INPUT.birthDate;
    document.getElementById("birthTimeInput").value = EMPTY_INPUT.birthTime;
    document.getElementById("unknownTimeCheck").checked = false;
    document.getElementById("birthLocationInput").value = "";
    document.getElementById("houseSystemSelect").value = "P";
    showFormError(null);
    syncEditingBanner();
    syncUnknownTimeFormState();
  }

  function renderSavedProfilesDropdown() {
    const list = document.getElementById("savedProfilesMount");
    const trigger = document.getElementById("savedDropdownTrigger");
    const chevron = document.getElementById("savedChevron");
    const activeProf =
      state.savedProfiles.find((x) => x.id === (state.editingId || state.activeProfileId)) || getFavoriteProfile();

    document.getElementById("savedCountPill").textContent = String(state.savedProfiles.length);

    if (!activeProf) {
      state.savedDropdownOpen = false;
      trigger.disabled = false;
      chevron.style.display = "none";
      document.getElementById("savedTriggerAvatar").innerHTML = starSvgHtml(false, 14);
      document.getElementById("savedTriggerName").textContent = "Sin cartas guardadas";
      document.getElementById("savedTriggerMeta").textContent = "Toca para crear tu primera carta natal";
      list.classList.remove("open");
      list.innerHTML = "";
      return;
    }

    trigger.disabled = false;
    chevron.style.display = "inline";
    chevron.textContent = state.savedDropdownOpen ? "▴" : "▾";
    document.getElementById("savedTriggerAvatar").textContent = (activeProf.fullName || "?").trim().slice(0, 2).toUpperCase();
    document.getElementById("savedTriggerName").innerHTML = `${
      activeProf.isFavorite ? starSvgHtml(true, 13) : ""
    }<span>${escapeHtml(activeProf.fullName)}</span>`;
    document.getElementById("savedTriggerMeta").textContent = `${fmtSlashDate(activeProf.birthDate)} · ${
      activeProf.unknownTime ? "Sin hora" : `${activeProf.birthTime} hs`
    }`;
    list.classList.toggle("open", state.savedDropdownOpen);

    list.innerHTML = state.savedProfiles
      .map(
        (p) => `
        <div class="saved-row-item ${p.id === (state.editingId || state.activeProfileId) ? "active" : ""}">
          <button type="button" class="star-fav-btn" data-favid="${p.id}" title="Marcar como carta por defecto" aria-label="Marcar como carta por defecto">
            ${starSvgHtml(Boolean(p.isFavorite), 16)}
          </button>
          <button type="button" class="saved-row-main" data-loadid="${p.id}">
            <div class="saved-row-name-line">
              <strong>${escapeHtml(p.fullName)}</strong>
              ${p.isFavorite ? '<span class="default-badge">Por defecto</span>' : ""}
            </div>
            <span>${fmtSlashDate(p.birthDate)} · ${p.unknownTime ? "Sin hora" : `${p.birthTime} hs`}</span>
          </button>
          <div class="saved-row-actions">
            <button type="button" class="row-act-btn" data-editid="${p.id}">Editar</button>
            <button type="button" class="row-act-btn del" data-delid="${p.id}">Eliminar</button>
          </div>
        </div>`
      )
      .join("");

    list.querySelectorAll("[data-favid]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const favId = btn.dataset.favid;
        const nowIso = new Date().toISOString();
        state.savedProfiles = state.savedProfiles.map((p) => ({
          ...p,
          isFavorite: p.id === favId,
          updatedAt: p.id === favId || p.isFavorite ? nowIso : p.updatedAt || p.createdAt || nowIso,
        }));
        persistProfiles();
        if (window.AstroCloudSync) window.AstroCloudSync.syncFavoriteChange(favId, state.savedProfiles);
      });
    });

    list.querySelectorAll("[data-loadid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = state.savedProfiles.find((x) => x.id === btn.dataset.loadid);
        if (found) {
          // Selecciona la carta guardada en Fase 1 sin redirigir automáticamente al Módulo 2
          state.activeProfileId = found.id;
          state.editingId = undefined;
          state.savedDropdownOpen = false;
          state.currentInput = { ...found };
          applyInputToForm(found);
          state.selectedPlanetKey = null;
          if (state.chartType !== "synastry" && state.chartType !== "solar_return_composite") {
            recomputeAll();
          }
          renderSavedProfilesDropdown();
        }
      });
    });

    list.querySelectorAll("[data-editid]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const found = state.savedProfiles.find((x) => x.id === btn.dataset.editid);
        if (found) {
          state.savedDropdownOpen = false;
          renderSavedProfilesDropdown();
          openProfileModal(found);
        }
      });
    });

    list.querySelectorAll("[data-delid]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const delId = btn.dataset.delid;
        state.savedProfiles = normalizeProfiles(state.savedProfiles.filter((x) => x.id !== delId));
        if (!state.savedProfiles.length) {
          state.activeProfileId = undefined;
          state.rawChart = null;
          state.analysis = null;
          state.currentInput = { ...EMPTY_INPUT };
          resetFormToEmpty();
          persistProfiles();
          switchScreen("form");
        } else {
          if (state.editingId === delId) {
            state.editingId = undefined;
            syncEditingBanner();
          }
          if (state.activeProfileId === delId || state.currentInput.id === delId) {
            const fav = getFavoriteProfile();
            state.activeProfileId = fav.id;
            state.currentInput = { ...fav };
            applyInputToForm(fav);
            recomputeAll();
          }
          persistProfiles();
        }
        if (window.AstroCloudSync) window.AstroCloudSync.deleteProfile(delId, state.savedProfiles);
      });
    });
  }

  function applyInputToForm(inp) {
    document.getElementById("fullNameInput").value = inp.fullName;
    document.getElementById("birthDateInput").value = inp.birthDate;
    document.getElementById("birthTimeInput").value = inp.birthTime;
    document.getElementById("unknownTimeCheck").checked = Boolean(inp.unknownTime);
    document.getElementById("birthLocationInput").value = inp.locationName;
    document.getElementById("houseSystemSelect").value = inp.houseSystem;
    state.formLocation = {
      locationName: inp.locationName,
      latitude: inp.latitude,
      longitude: inp.longitude,
      timezone: inp.timezone,
    };
    state.cityConfirmed = Boolean(inp.locationName);
    showFormError(null);
    syncEditingBanner();
    syncUnknownTimeFormState();
  }

  function syncUnknownTimeFormState() {
    const unk = document.getElementById("unknownTimeCheck").checked;
    const timeInp = document.getElementById("birthTimeInput");
    const houseSel = document.getElementById("houseSystemSelect");
    const warnBox = document.getElementById("unknownTimeFormWarn");
    timeInp.disabled = unk;
    houseSel.disabled = unk;
    timeInp.style.opacity = unk ? "0.4" : "1";
    houseSel.style.opacity = unk ? "0.4" : "1";
    warnBox.style.display = unk ? "block" : "none";
  }

  function renderRawChart() {
    const raw = state.rawChart;
    if (!raw) return;
    const meta = raw.metadata;
    const isSR = raw.chartType === "solar_return";
    const isCompSR = raw.chartType === "solar_return_composite" && Boolean(raw.compositeSolarReturn);
    const isSynLike = (raw.chartType === "synastry" || isCompSR) && Boolean(raw.synastry);
    const isTr = raw.chartType === "transits" && Boolean(raw.transits);
    const srInfo = raw.solarReturn;
    const syn = raw.synastry;
    const compSr = raw.compositeSolarReturn;
    const tr = raw.transits;

    const planetsTabBtn = document.querySelector('[data-rawtab="planets"]');
    const housesTabBtn = document.querySelector('[data-rawtab="houses"]');
    if (planetsTabBtn) planetsTabBtn.textContent = isTr ? "Tránsitos" : "Planetas";
    if (housesTabBtn) housesTabBtn.textContent = isSynLike || isTr ? "Aspectos" : "Casas";

    const dlBtn = document.getElementById("downloadChartBtn");
    if (dlBtn) dlBtn.style.display = "";

    const synLegendEl = document.getElementById("synLegendRow");

    if (isTr && tr) {
      const nat = tr.natalChart;
      const sky = tr.skyChart;
      const name = nat.metadata.fullName;

      document.getElementById("rawChartKicker").textContent = "TRÁNSITOS ASTROLÓGICOS";
      document.getElementById("rawPersonName").textContent = name;
      document.getElementById("anaPersonName").textContent = name;
      document.getElementById("rawMetaLine").textContent = `Cielo ${tr.isLiveNow ? "del instante" : "del día"}: ${fmtSlashDate(tr.targetDate)} · ${tr.targetTime} hs`;
      document.getElementById("rawLocLine").textContent = `Base Natal: Sol ${nat.metadata.sunSignEs} · Luna ${nat.metadata.moonSignEs}${
        nat.metadata.ascendantSignEs ? ` · AC ${nat.metadata.ascendantSignEs}` : ""
      }`;

      const srDetEl = document.getElementById("rawSrDetailLine");
      srDetEl.style.display = "block";
      srDetEl.textContent = `${tr.transitAspects.length} tránsitos activos sobre tu carta natal`;

      document.getElementById("triadMount").innerHTML = `
        <div class="triad-medallion"><span class="syn-dot gold" style="margin:0;"></span><div><small>CONJUNCIONES</small><strong>${tr.harmonyCounts.conjunction}</strong></div></div>
        <div class="triad-medallion"><span style="color:#75A3E0;font-size:14px;">△</span><div><small>ARMÓNICOS</small><strong>${tr.harmonyCounts.harmonious}</strong></div></div>
        <div class="triad-medallion"><span style="color:#E0755C;font-size:14px;">□</span><div><small>TENSOS</small><strong>${tr.harmonyCounts.tense}</strong></div></div>
      `;

      const rawWarnBox = document.getElementById("rawUnknownWarnBanner");
      if (nat.metadata.unknownTime) {
        rawWarnBox.style.display = "block";
        rawWarnBox.innerHTML = `<strong>Carta natal sin hora exacta</strong><br/>Se muestran todos los tránsitos planetarios sobre tus planetas natales, omitiendo las casas natales y ángulos.`;
      } else {
        rawWarnBox.style.display = "none";
      }

      document.getElementById("wheelTitleSpan").textContent = "BI-RUEDA NATAL + TRÁNSITOS";

      window.renderNatalWheel(
        document.getElementById("wheelSvgMount"),
        raw,
        state.selectedPlanetKey,
        (newKey) => {
          state.selectedPlanetKey = state.selectedPlanetKey === newKey ? null : newKey;
          renderRawChart();
        },
        false
      );

      if (synLegendEl) {
        synLegendEl.style.display = "flex";
        synLegendEl.innerHTML = `
          <span class="syn-legend-item"><i class="syn-dot gold"></i> Interior: Natal (${escapeHtml(name)})</span>
          <span class="syn-legend-item"><i class="syn-dot amethyst"></i> Exterior: Tránsitos (${fmtSlashDate(tr.targetDate)} · ${tr.targetTime} hs)</span>
        `;
      }

      const pStrip = document.getElementById("planetStripMount");
      const chipsTr = tr.transitsInHouses.slice(0, 10).map((item) => {
        const id = `B:${item.planetKey}`;
        const act = state.selectedPlanetKey === id;
        return `<button type="button" class="pstrip-btn ${act ? "active" : ""}" data-pstrip="${id}">
          <span class="syn-dot amethyst" style="margin:0;width:6px;height:6px;"></span>
          ${window.astroGlyphHtml(item.planetKey, 12, act ? "#F6E5BF" : "#B99DF2")}
          <span>${item.planetEs}${item.retrograde ? " Rx" : ""}</span>
        </button>`;
      });
      pStrip.innerHTML = chipsTr.join("");
      pStrip.querySelectorAll("[data-pstrip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedPlanetKey = state.selectedPlanetKey === btn.dataset.pstrip ? null : btn.dataset.pstrip;
          renderRawChart();
        });
      });

      renderPlanetInspector(raw);

      document.getElementById("planetsTableHead").innerHTML = `<tr><th>Tránsito</th><th>Posición actual</th><th>Casa Natal</th></tr>`;
      document.getElementById("planetsTableBody").innerHTML = tr.transitsInHouses
        .map(
          (item) => `
          <tr>
            <td><span class="cell-flex">${window.astroGlyphHtml(item.planetKey, 14, "#B99DF2")}<strong>${item.planetEs}</strong>${
            item.retrograde ? '<span class="rx-tag">Rx</span>' : ""
          }</span></td>
            <td class="mono-deg">${item.formatted}</td>
            <td style="color:var(--gold-accent);font-weight:700;">${item.natalHouse ? `Casa ${item.natalHouse}` : "—"}</td>
          </tr>`
        )
        .join("");

      const trRowsHtml = (list) =>
        list.length
          ? list
              .map(
                (a) => `
              <tr>
                <td><span class="syn-dot amethyst"></span>${a.transitPointEs}${a.transitRetrograde ? '<span class="rx-tag">Rx</span>' : ""}</td>
                <td style="font-weight:600;font-size:12px;color:${
                  a.nature === "tense" ? "#E0755C" : a.nature === "harmonious" ? "#75A3E0" : "#F6E5BF"
                }">${a.aspectGlyph} ${a.aspectEs}</td>
                <td><span class="syn-dot gold"></span>${a.natalPointEs}</td>
                <td class="mono-deg">${a.orb.toFixed(1)}° ${a.movement}${a.isPartile ? '<span class="partil-badge">PARTIL</span>' : ""}</td>
              </tr>`
              )
              .join("")
          : `<tr><td colspan="4" style="color:var(--text-secondary);padding:12px;">No hay tránsitos en este filtro para la fecha elegida.</td></tr>`;

      document.getElementById("housesTableHead").innerHTML = `<tr><th>Tránsito</th><th>Aspecto</th><th>Natal</th><th>Orbe</th></tr>`;
      document.getElementById("housesTableBody").innerHTML = trRowsHtml(tr.transitAspects);

      document.getElementById("elementsKicker").textContent = "CIELO ACTUAL VS. BASE NATAL";
      const elNames = { fire: "Fuego", earth: "Tierra", air: "Aire", water: "Agua" };
      document.getElementById("elementBarsMount").innerHTML = ["fire", "earth", "air", "water"]
        .map(
          (elKey) => `
          <div class="syn-el-compare">
            <span style="font-family:var(--font-display);font-size:11px;font-weight:700;color:${EL_COLOR[elKey]}">${elNames[elKey]}</span>
            <div class="syn-el-pill gold"><span style="color:var(--text-secondary);">Natal</span><strong style="color:#F6E5BF;">${nat.elementTotals[elKey]}</strong></div>
            <div class="syn-el-pill amethyst"><span style="color:var(--text-secondary);">Cielo</span><strong style="color:#B99DF2;">${sky.elementTotals[elKey]}</strong></div>
          </div>`
        )
        .join("");

      const filteredTrAspects = tr.transitAspects.filter((a) => {
        if (state.aspectFilter === "tense") return a.nature === "tense";
        if (state.aspectFilter === "harmonious") return a.nature === "harmonious";
        if (state.aspectFilter === "conjunction") return a.nature === "conjunction";
        return true;
      });
      document.getElementById("aspectsTableHead").innerHTML = `<tr><th>Tránsito</th><th>Aspecto</th><th>Natal</th><th>Orbe</th></tr>`;
      document.getElementById("aspectsTableBody").innerHTML = trRowsHtml(filteredTrAspects);

      document.getElementById("rawCtaTitle").textContent = "Desvelar la lectura de tus tránsitos";
      document.getElementById("rawCtaDesc").textContent =
        "Explora los tránsitos mayores de ciclo, los movimientos personales del día y las casas natales activadas.";
      document.getElementById("goToAnalysisBtn").textContent = "Explorar Tránsitos →";
      return;
    }

    if (isSynLike && syn) {
      const nameA = syn.personA.metadata.fullName;
      const nameB = syn.personB.metadata.fullName;

      document.getElementById("rawChartKicker").textContent = isCompSR
        ? `REVOLUCIÓN SOLAR COMPUESTA ${compSr ? compSr.targetYear : ""}`
        : "SINASTRÍA DE PAREJAS";
      document.getElementById("rawPersonName").textContent = `${nameA} ✦ ${nameB}`;
      document.getElementById("anaPersonName").textContent = `${nameA} ✦ ${nameB}`;

      document.getElementById("rawMetaLine").textContent = `${isCompSR ? `RS ${nameA}` : nameA}: Sol en ${syn.personA.metadata.sunSignEs} · Luna en ${syn.personA.metadata.moonSignEs}${
        syn.personA.metadata.ascendantSignEs ? ` · AC ${syn.personA.metadata.ascendantSignEs}` : ""
      }`;
      document.getElementById("rawLocLine").textContent = `${isCompSR ? `RS ${nameB}` : nameB}: Sol en ${syn.personB.metadata.sunSignEs} · Luna en ${syn.personB.metadata.moonSignEs}${
        syn.personB.metadata.ascendantSignEs ? ` · AC ${syn.personB.metadata.ascendantSignEs}` : ""
      }`;

      const srDetEl = document.getElementById("rawSrDetailLine");
      srDetEl.style.display = "block";
      srDetEl.textContent = isCompSR
        ? `Sinastría entre Revoluciones Solares ${compSr ? compSr.targetYear : ""} · ${syn.interAspects.length} aspectos del ciclo`
        : `Comparación entre cartas natales · ${syn.interAspects.length} aspectos clave`;

      document.getElementById("triadMount").innerHTML = `
        <div class="triad-medallion"><span class="syn-dot gold" style="margin:0;"></span><div><small>CONJUNCIONES</small><strong>${syn.harmonyCounts.conjunction}</strong></div></div>
        <div class="triad-medallion"><span style="color:#75A3E0;font-size:14px;">△</span><div><small>ARMÓNICOS</small><strong>${syn.harmonyCounts.harmonious}</strong></div></div>
        <div class="triad-medallion"><span style="color:#E0755C;font-size:14px;">□</span><div><small>TENSOS</small><strong>${syn.harmonyCounts.tense}</strong></div></div>
      `;

      const rawWarnBox = document.getElementById("rawUnknownWarnBanner");
      if (syn.personA.metadata.unknownTime || syn.personB.metadata.unknownTime) {
        rawWarnBox.style.display = "block";
        rawWarnBox.innerHTML = `<strong>Observación sin hora exacta</strong><br/>Una o ambas cartas no tienen hora exacta: se omiten contactos al Ascendente correspondiente y la Luna puede variar ±6.5°.`;
      } else {
        rawWarnBox.style.display = "none";
      }

      document.getElementById("wheelTitleSpan").textContent = isCompSR
        ? `BI-RUEDA REVOLUCIÓN SOLAR ${compSr ? compSr.targetYear : ""}`
        : "BI-RUEDA DE SINASTRÍA";

      window.renderNatalWheel(
        document.getElementById("wheelSvgMount"),
        raw,
        state.selectedPlanetKey,
        (newKey) => {
          state.selectedPlanetKey = state.selectedPlanetKey === newKey ? null : newKey;
          renderRawChart();
        },
        false
      );

      if (synLegendEl) {
        synLegendEl.style.display = "flex";
        synLegendEl.innerHTML = `
          <span class="syn-legend-item"><i class="syn-dot gold"></i> Interior: ${isCompSR ? "RS " : ""}${escapeHtml(nameA)}</span>
          <span class="syn-legend-item"><i class="syn-dot amethyst"></i> Exterior: ${isCompSR ? "RS " : ""}${escapeHtml(nameB)}</span>
        `;
      }

      const personalKeys = ["sun", "moon", "mercury", "venus", "mars"];
      const pStrip = document.getElementById("planetStripMount");
      const chipsA = syn.personA.planets
        .filter((p) => personalKeys.includes(p.key))
        .map((p) => {
          const id = `A:${p.key}`;
          const act = state.selectedPlanetKey === id;
          return `<button type="button" class="pstrip-btn ${act ? "active" : ""}" data-pstrip="${id}">
            <span class="syn-dot gold" style="margin:0;width:6px;height:6px;"></span>
            ${window.astroGlyphHtml(p.key, 12, act ? "#F6E5BF" : "#DFBE7D")}
            <span>${p.nameEs} (${escapeHtml(nameA.split(" ")[0])})</span>
          </button>`;
        });
      const chipsB = syn.personB.planets
        .filter((p) => personalKeys.includes(p.key))
        .map((p) => {
          const id = `B:${p.key}`;
          const act = state.selectedPlanetKey === id;
          return `<button type="button" class="pstrip-btn ${act ? "active" : ""}" data-pstrip="${id}">
            <span class="syn-dot amethyst" style="margin:0;width:6px;height:6px;"></span>
            ${window.astroGlyphHtml(p.key, 12, act ? "#F6E5BF" : "#B99DF2")}
            <span>${p.nameEs} (${escapeHtml(nameB.split(" ")[0])})</span>
          </button>`;
        });
      pStrip.innerHTML = [...chipsA, ...chipsB].join("");
      pStrip.querySelectorAll("[data-pstrip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedPlanetKey = state.selectedPlanetKey === btn.dataset.pstrip ? null : btn.dataset.pstrip;
          renderRawChart();
        });
      });

      renderPlanetInspector(raw);

      document.getElementById("planetsTableHead").innerHTML = `<tr><th>Astro</th><th><span class="syn-dot gold"></span>${escapeHtml(nameA)}</th><th><span class="syn-dot amethyst"></span>${escapeHtml(nameB)}</th></tr>`;
      const pRows = syn.personA.planets.map((pA, idx) => {
        const pB = syn.personB.planets[idx];
        return `
          <tr>
            <td><span class="cell-flex">${window.astroGlyphHtml(pA.key, 14, "#DFBE7D")}<strong>${pA.nameEs}</strong></span></td>
            <td><span class="cell-flex">${window.astroGlyphHtml(pA.signKey, 12, "#F6E5BF")}${pA.signEs} <span class="mono-deg">${pA.degree}°</span></span></td>
            <td><span class="cell-flex">${window.astroGlyphHtml(pB.signKey, 12, "#B99DF2")}${pB.signEs} <span class="mono-deg">${pB.degree}°</span></span></td>
          </tr>`;
      });
      if (!syn.personA.metadata.unknownTime || !syn.personB.metadata.unknownTime) {
        const acA = syn.personA.houses[0];
        const acB = syn.personB.houses[0];
        pRows.push(`
          <tr>
            <td><strong>Ascendente</strong></td>
            <td>${acA ? `${acA.signEs} <span class="mono-deg">${acA.formatted}</span>` : "Sin hora"}</td>
            <td>${acB ? `${acB.signEs} <span class="mono-deg">${acB.formatted}</span>` : "Sin hora"}</td>
          </tr>`);
      }
      document.getElementById("planetsTableBody").innerHTML = pRows.join("");

      const synAspectRowsHtml = (list) =>
        list.length
          ? list
              .map(
                (a) => `
              <tr>
                <td><span class="syn-dot gold"></span>${a.person1PointEs}</td>
                <td style="font-weight:600;font-size:12px;color:${
                  a.nature === "tense" ? "#E0755C" : a.nature === "harmonious" ? "#75A3E0" : "#F6E5BF"
                }">${a.aspectGlyph} ${a.aspectEs}</td>
                <td><span class="syn-dot amethyst"></span>${a.person2PointEs}</td>
                <td class="mono-deg">${a.orb.toFixed(1)}°${a.isPartile ? '<span class="partil-badge">PARTIL</span>' : ""}</td>
              </tr>`
              )
              .join("")
          : `<tr><td colspan="4" style="color:var(--text-secondary);padding:12px;">No hay aspectos en este filtro.</td></tr>`;

      document.getElementById("housesTableHead").innerHTML = `<tr><th>${escapeHtml(nameA)}</th><th>Aspecto</th><th>${escapeHtml(nameB)}</th><th>Orbe</th></tr>`;
      document.getElementById("housesTableBody").innerHTML = synAspectRowsHtml(syn.interAspects);

      document.getElementById("elementsKicker").textContent = isCompSR ? "ELEMENTOS DEL AÑO COMPARTIDO" : "ELEMENTOS DE LA PAREJA";
      const elNames = { fire: "Fuego", earth: "Tierra", air: "Aire", water: "Agua" };
      const compHtml = ["fire", "earth", "air", "water"]
        .map(
          (elKey) => `
          <div class="syn-el-compare">
            <span style="font-family:var(--font-display);font-size:11px;font-weight:700;color:${EL_COLOR[elKey]}">${elNames[elKey]}</span>
            <div class="syn-el-pill gold"><span style="color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(nameA.split(" ")[0])}</span><strong style="color:#F6E5BF;">${syn.personA.elementTotals[elKey]}</strong></div>
            <div class="syn-el-pill amethyst"><span style="color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(nameB.split(" ")[0])}</span><strong style="color:#B99DF2;">${syn.personB.elementTotals[elKey]}</strong></div>
          </div>`
        )
        .join("");
      const compNote =
        syn.complementaryElements && syn.complementaryElements.length
          ? `<div style="margin-top:8px;font-size:12px;color:var(--gold-accent);">✦ Complementariedad elemental: ${syn.complementaryElements
              .map((c) => `${c.providesPersonName} aporta ${elNames[c.element] || c.element} a ${c.lacksPersonName}`)
              .join(" · ")}.</div>`
          : "";
      document.getElementById("elementBarsMount").innerHTML = compHtml + compNote;

      const filteredSynAspects = syn.interAspects.filter((a) => {
        if (state.aspectFilter === "tense") return a.nature === "tense";
        if (state.aspectFilter === "harmonious") return a.nature === "harmonious";
        if (state.aspectFilter === "conjunction") return a.nature === "conjunction";
        return true;
      });
      document.getElementById("aspectsTableHead").innerHTML = `<tr><th>${escapeHtml(nameA)}</th><th>Aspecto</th><th>${escapeHtml(nameB)}</th><th>Orbe</th></tr>`;
      document.getElementById("aspectsTableBody").innerHTML = synAspectRowsHtml(filteredSynAspects);

      document.getElementById("rawCtaTitle").textContent = isCompSR
        ? `Desvelar el año compartido ${compSr ? compSr.targetYear : ""}`
        : "Desvelar la lectura del vínculo";
      document.getElementById("rawCtaDesc").textContent = isCompSR
        ? "Explora el clima anual compartido, los aspectos entre sus revoluciones solares y el puente con cada carta natal."
        : "Explora la síntesis de afinidad en 6 pilares, los aspectos cruzados jerarquizados, la superposición de casas, Nodos Lunares y Quirón.";
      document.getElementById("goToAnalysisBtn").textContent = isCompSR
        ? "Explorar Rev. Solar Compuesta →"
        : "Explorar Sinastría →";
      return;
    }

    if (synLegendEl) synLegendEl.style.display = "none";
    document.getElementById("elementsKicker").textContent = "ALQUIMIA DE ELEMENTOS";
    document.getElementById("planetsTableHead").innerHTML = `<tr><th>Astro</th><th>Signo</th><th>Grado</th><th>Casa</th></tr>`;
    document.getElementById("housesTableHead").innerHTML = `<tr><th>Casa</th><th>Signo</th><th>Cúspide</th><th>Regente</th></tr>`;
    document.getElementById("aspectsTableHead").innerHTML = `<tr><th>Astro 1</th><th>Aspecto</th><th>Astro 2</th><th>Orbe</th></tr>`;

    document.getElementById("rawChartKicker").textContent = isSR
      ? `REVOLUCIÓN SOLAR${srInfo ? ` ${srInfo.targetYear}` : ""}`
      : "CARTA NATAL";
    document.getElementById("rawPersonName").textContent = meta.fullName;
    document.getElementById("anaPersonName").textContent = meta.fullName;

    document.getElementById("rawMetaLine").textContent = `${fmtSlashDate(meta.birthDate)} · ${
      meta.unknownTime ? "Hora desconocida" : `${meta.effectiveLocalTime} hs`
    } (${meta.utcOffset})`;
    document.getElementById("rawLocLine").textContent = meta.unknownTime
      ? meta.locationName
      : `${meta.locationName} · ${meta.houseSystemEs}`;

    const srDetEl = document.getElementById("rawSrDetailLine");
    if (isSR && srInfo) {
      srDetEl.style.display = "block";
      srDetEl.textContent = `Retorno del Sol: ${srInfo.srSunFormatted}${
        srInfo.ascInNatalHouse ? ` · Ascendente en Casa ${srInfo.ascInNatalHouse} Natal` : ""
      }`;
    } else {
      srDetEl.style.display = "none";
    }

    document.getElementById("rawCtaTitle").textContent = isSR
      ? `Desvelar tu año solar ${srInfo ? srInfo.targetYear : ""}`
      : "Desvelar la lectura de tu cielo";
    document.getElementById("rawCtaDesc").textContent = isSR
      ? "Explora tu Ascendente del año, el foco del Sol y la Luna, los planetas en casas y la comparación con tu carta natal."
      : "Adéntrate en el significado de tus signos, tu ascendente, tus casas y tus aspectos.";
    document.getElementById("goToAnalysisBtn").textContent = isSR
      ? "Explorar Lectura Anual →"
      : "Explorar Interpretación →";

    const acSignKey = raw.houses.length ? raw.houses[0].signKey : "aries";
    document.getElementById("triadMount").innerHTML = `
      <div class="triad-medallion">${window.astroGlyphHtml("sun", 16, "#F6E5BF")}<div><small>SOL</small><strong>${meta.sunSignEs}</strong></div></div>
      <div class="triad-medallion">${window.astroGlyphHtml("moon", 16, "#A890E3")}<div><small>LUNA${meta.unknownTime ? " ±6.5°" : ""}</small><strong>${meta.moonSignEs}</strong></div></div>
      <div class="triad-medallion">${window.astroGlyphHtml(acSignKey, 16, "#DFBE7D")}<div><small>ASCENDENTE</small><strong>${meta.ascendantSignEs || "Sin hora"}</strong></div></div>
    `;

    const rawWarnBox = document.getElementById("rawUnknownWarnBanner");
    if (meta.unknownTime) {
      rawWarnBox.style.display = "block";
      rawWarnBox.innerHTML = `<strong>Carta sin hora de nacimiento</strong><br/>${meta.warnings.map((w) => `• ${w}`).join("<br/>")}`;
    } else {
      rawWarnBox.style.display = "none";
    }

    document.getElementById("wheelTitleSpan").textContent = meta.unknownTime
      ? "CIELO DEL MEDIODÍA"
      : `ASTROLABIO · ${meta.houseSystemEs.toUpperCase()}`;

    window.renderNatalWheel(
      document.getElementById("wheelSvgMount"),
      raw,
      state.selectedPlanetKey,
      (newKey) => {
        state.selectedPlanetKey = state.selectedPlanetKey === newKey ? null : newKey;
        renderRawChart();
      },
      state.showMinorInWheel
    );

    const pStrip = document.getElementById("planetStripMount");
    pStrip.innerHTML = raw.planets
      .map(
        (p) => `
        <button type="button" class="pstrip-btn ${state.selectedPlanetKey === p.key ? "active" : ""}" data-pstrip="${p.key}">
          ${window.astroGlyphHtml(p.key, 13, state.selectedPlanetKey === p.key ? "#F6E5BF" : EL_COLOR[p.element])}
          <span>${p.nameEs}</span>
        </button>`
      )
      .join("");
    pStrip.querySelectorAll("[data-pstrip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedPlanetKey = state.selectedPlanetKey === btn.dataset.pstrip ? null : btn.dataset.pstrip;
        renderRawChart();
      });
    });

    renderPlanetInspector(raw);

    document.getElementById("planetsTableBody").innerHTML = raw.planets
      .map(
        (p) => `
        <tr>
          <td><span class="cell-flex">${window.astroGlyphHtml(p.key, 14, EL_COLOR[p.element])}<strong>${p.nameEs}</strong></span></td>
          <td><span class="cell-flex">${window.astroGlyphHtml(p.signKey, 13, "#B9AECB")}${p.signEs}</span></td>
          <td class="mono-deg">${p.degree}°${String(p.minute).padStart(2, "0")}'${String(p.second).padStart(2, "0")}"${
          p.displayRetrograde ? '<span class="rx-tag">Rx</span>' : ""
        }</td>
          <td style="color:var(--gold-accent);font-weight:700;font-size:11.5px;">${
            p.mathematicalHouse
              ? `C.${p.inCuspOrb3Deg && p.nextHouse ? p.nextHouse : p.mathematicalHouse}`
              : "—"
          }</td>
        </tr>`
      )
      .join("");

    const housesPane = document.getElementById("housesTableBody");
    if (meta.unknownTime) {
      housesPane.innerHTML = `<tr><td colspan="4" style="color:var(--text-body);padding:12px;">Ingresa la hora exacta para desplegar las doce casas.</td></tr>`;
    } else {
      housesPane.innerHTML = raw.houses
        .map(
          (h) => `
          <tr>
            <td><strong>${
              h.house === 1 || h.house === 4 || h.house === 7 || h.house === 10 ? `${h.house} (${h.label})` : `Casa ${h.house}`
            }</strong></td>
            <td><span class="cell-flex">${window.astroGlyphHtml(h.signKey, 13, "#DFBE7D")}${h.signEs}</span></td>
            <td class="mono-deg">${h.formatted}</td>
            <td>${h.rulerEs}</td>
          </tr>`
        )
        .join("");
    }

    const totalPts = raw.elementTotals.fire + raw.elementTotals.earth + raw.elementTotals.air + raw.elementTotals.water || 1;
    const elNames = { fire: "Fuego", earth: "Tierra", air: "Aire", water: "Agua" };
    document.getElementById("elementBarsMount").innerHTML = ["fire", "earth", "air", "water"]
      .map((elKey) => {
        const cnt = raw.elementTotals[elKey];
        const pct = Math.round((cnt / totalPts) * 100);
        return `
          <div class="el-bar-row">
            <span style="width:52px;font-family:var(--font-display);font-size:11.5px;font-weight:700;color:${EL_COLOR[elKey]}">${elNames[elKey]}</span>
            <div class="el-bar-track"><div class="el-bar-fill" style="width:${Math.max(4, pct)}%;background:${EL_COLOR[elKey]}"></div></div>
            <span style="width:60px;text-align:right;color:var(--text-secondary);font-size:12px;">${cnt} (${pct}%)</span>
          </div>`;
      })
      .join("");

    const filteredAspects = raw.aspects.filter((a) => {
      if (state.aspectFilter === "major") return a.major;
      if (state.aspectFilter === "tense") return a.nature === "tense";
      if (state.aspectFilter === "harmonious") return a.nature === "harmonious";
      if (state.aspectFilter === "conjunction") return a.nature === "conjunction";
      return true;
    });

    document.getElementById("aspectsTableBody").innerHTML = filteredAspects
      .map(
        (a) => `
        <tr>
          <td>${a.point1Es}</td>
          <td style="font-weight:600;font-size:12px;color:${
            a.nature === "tense" ? "#E0755C" : a.nature === "harmonious" ? "#75A3E0" : a.nature === "conjunction" ? "#F6E5BF" : "#74B08E"
          }">${a.aspectEs}</td>
          <td>${a.point2Es}</td>
          <td class="mono-deg">${a.orb.toFixed(1)}° ${a.movement}${a.isPartile ? '<span class="partil-badge">PARTIL</span>' : ""}</td>
        </tr>`
      )
      .join("");
  }

  function renderPlanetInspector(raw) {
    const box = document.getElementById("planetInspectorBox");
    if (raw.chartType === "transits" && raw.transits) {
      const tr = raw.transits;
      if (!state.selectedPlanetKey || (!state.selectedPlanetKey.startsWith("A:") && !state.selectedPlanetKey.startsWith("B:"))) {
        box.innerHTML = `<div style="color:var(--text-secondary);font-size:13px;">Toca cualquier planeta natal (<strong style="color:#F6E5BF;">interior</strong>) o en tránsito (<strong style="color:#B99DF2;">exterior</strong>) para iluminar sus activaciones activas.</div>`;
        return;
      }
      const side = state.selectedPlanetKey.startsWith("A:") ? "A" : "B";
      const key = state.selectedPlanetKey.slice(2);
      const ownerChart = side === "A" ? tr.natalChart : tr.skyChart;
      const p = ownerChart.planets.find((x) => x.key === key);
      if (!p) return;
      const contacts = tr.transitAspects
        .filter((a) => (side === "A" ? a.natalPointKey === key : a.transitPointKey === key))
        .slice(0, 6)
        .map((a) =>
          side === "A"
            ? `${a.transitPointEs} en tránsito ${a.aspectEs} (${a.orb.toFixed(1)}°${a.isPartile ? " · ★ Partil" : ""})`
            : `${a.aspectEs} ${a.natalPointEs} natal (${a.orb.toFixed(1)}°${a.isPartile ? " · ★ Partil" : ""})`
        );
      box.innerHTML = `
        <div class="planet-inspector-head">
          <div style="display:flex;align-items:center;gap:9px;">
            <span class="syn-dot ${side === "A" ? "gold" : "amethyst"}" style="margin:0;"></span>
            ${window.astroGlyphHtml(p.key, 18, side === "A" ? "#F6E5BF" : "#B99DF2")}
            <div>
              <div class="planet-inspector-title">${p.nameEs}${p.displayRetrograde ? " Rx" : ""} ${
        side === "A" ? "Natal" : "en Tránsito"
      } en ${p.signEs}</div>
              <div class="mono-deg">${p.formatted}</div>
            </div>
          </div>
          <button type="button" class="jump-btn" id="jumpToPlanetAnaBtn">Leer →</button>
        </div>
        <div style="margin-top:6px;font-size:12.5px;color:var(--text-body);line-height:1.5;">
          <strong style="color:var(--gold-accent);">Activaciones:</strong> ${
            contacts.length ? contacts.join(" · ") : "Sin aspectos mayores en orbe para esta fecha"
          }
        </div>
      `;
      document.getElementById("jumpToPlanetAnaBtn").addEventListener("click", () => {
        switchScreen("analysis");
        switchTrTab("major");
      });
      return;
    }

    if ((raw.chartType === "synastry" || raw.chartType === "solar_return_composite") && raw.synastry) {
      const syn = raw.synastry;
      const isComp = raw.chartType === "solar_return_composite";
      const nameA = syn.personA.metadata.fullName;
      const nameB = syn.personB.metadata.fullName;
      if (!state.selectedPlanetKey || (!state.selectedPlanetKey.startsWith("A:") && !state.selectedPlanetKey.startsWith("B:"))) {
        box.innerHTML = `<div style="color:var(--text-secondary);font-size:13px;">Toca cualquier planeta de <strong style="color:#F6E5BF;">${escapeHtml(nameA)}</strong> (anillo interior) o de <strong style="color:#B99DF2;">${escapeHtml(nameB)}</strong> (anillo exterior) para iluminar sus contactos en la pareja.</div>`;
        return;
      }
      const side = state.selectedPlanetKey.startsWith("A:") ? "A" : "B";
      const key = state.selectedPlanetKey.slice(2);
      const ownerChart = side === "A" ? syn.personA : syn.personB;
      const ownerName = side === "A" ? nameA : nameB;
      const partnerName = side === "A" ? nameB : nameA;
      const p = ownerChart.planets.find((x) => x.key === key);
      if (!p) return;

      const contacts = syn.interAspects
        .filter((a) => (side === "A" ? a.person1PointKey === key : a.person2PointKey === key))
        .slice(0, 7)
        .map((a) => `${a.aspectEs} ${side === "A" ? a.person2PointEs : a.person1PointEs} de ${partnerName} (${a.orb.toFixed(1)}°${a.isPartile ? " · ★ Partil" : ""})`);

      box.innerHTML = `
        <div class="planet-inspector-head">
          <div style="display:flex;align-items:center;gap:9px;">
            <span class="syn-dot ${side === "A" ? "gold" : "amethyst"}" style="margin:0;"></span>
            ${window.astroGlyphHtml(p.key, 18, side === "A" ? "#F6E5BF" : "#B99DF2")}
            <div>
              <div class="planet-inspector-title">${p.nameEs} de ${escapeHtml(ownerName)} en ${p.signEs}</div>
              <div class="mono-deg">${p.formatted}</div>
            </div>
          </div>
          <button type="button" class="jump-btn" id="jumpToPlanetAnaBtn">Leer →</button>
        </div>
        <div style="margin-top:6px;font-size:12.5px;color:var(--text-body);line-height:1.5;">
          <strong style="color:var(--gold-accent);">Contactos con ${escapeHtml(partnerName)}:</strong> ${
            contacts.length ? contacts.join(" · ") : "Sin aspectos mayores dentro de orbe"
          }
        </div>
      `;
      document.getElementById("jumpToPlanetAnaBtn").addEventListener("click", () => {
        switchScreen("analysis");
        if (isComp) switchCompSrTab("aspects");
        else switchSynTab("aspects");
      });
      return;
    }

    if (!state.selectedPlanetKey) {
      box.innerHTML = `<div style="color:var(--text-secondary);font-size:13px;">Toca un astro en el astrolabio para iluminar sus vínculos y explorar su significado.</div>`;
      return;
    }
    const p = raw.planets.find((x) => x.key === state.selectedPlanetKey);
    if (!p) return;
    const relAspects = raw.aspects
      .filter((a) => a.point1Key === p.key || a.point2Key === p.key)
      .slice(0, 6)
      .map((a) => `${a.aspectEs} ${a.point1Key === p.key ? a.point2Es : a.point1Es} (${a.orb.toFixed(1)}°${a.isPartile ? " · ★ Partil" : ""})`);

    const effHouse = p.inCuspOrb3Deg && p.nextHouse ? p.nextHouse : p.mathematicalHouse;
    box.innerHTML = `
      <div class="planet-inspector-head">
        <div style="display:flex;align-items:center;gap:9px;">
          ${window.astroGlyphHtml(p.key, 18, EL_COLOR[p.element])}
          <div>
            <div class="planet-inspector-title">${p.nameEs} en ${p.signEs}${effHouse ? ` · Casa ${effHouse}` : ""}</div>
            <div class="mono-deg">${p.formatted}</div>
          </div>
        </div>
        <button type="button" class="jump-btn" id="jumpToPlanetAnaBtn">Leer →</button>
      </div>
      <div style="margin-top:6px;font-size:12px;color:var(--text-secondary);">
        ${p.retrograde ? "Movimiento retrógrado" : "Movimiento directo"}${
      p.inCuspOrb3Deg && p.nextHouse ? ` · Por regla de cúspide (a ${p.distanceToNextCusp.toFixed(1)}° de Casa ${p.nextHouse})` : ""
    }
      </div>
      <div style="margin-top:5px;font-size:12.5px;color:var(--text-body);line-height:1.5;">
        <strong style="color:var(--gold-accent);">Aspectos:</strong> ${relAspects.length ? relAspects.join(" · ") : "Sin aspectos dentro de orbe"}
      </div>
    `;
    document.getElementById("jumpToPlanetAnaBtn").addEventListener("click", () => {
      switchScreen("analysis");
      if (raw.chartType === "solar_return") {
        if (p.key === "sun" || p.key === "moon") {
          switchSrTab("overview");
          document.querySelectorAll("#srOverviewMount .interp-card").forEach((c) => {
            c.classList.toggle("open", c.dataset.srid === `sr_${p.key}`);
          });
        } else {
          switchSrTab("planets");
          document.querySelectorAll("#srPlanetsMount .interp-card").forEach((c) => {
            c.classList.toggle("open", c.dataset.srid === `sr_planet_${p.key}`);
          });
        }
        return;
      }
      const targetTab = raw.metadata.unknownTime ? "signs" : "houses";
      switchAnaTab(targetTab);
      const selector = targetTab === "houses" ? "#interpHousesPlanetsMount .interp-card" : "#signsAndAscMount .interp-card";
      document.querySelectorAll(selector).forEach((c) => {
        c.classList.toggle("open", c.dataset.pkey === p.key);
      });
    });
  }

  function renderBlockHtml(block, isBridge = false) {
    const condHtml =
      block.matchedConditionals && block.matchedConditionals.length
        ? block.matchedConditionals
            .map((cn) => `<div class="cond-box"><div class="cond-badge">✦ ${cn.matchReason}</div><div>${cn.text}</div></div>`)
            .join("")
        : "";
    return `
      <div style="${isBridge ? "margin-top:12px;padding-top:12px;border-top:1px solid var(--border-gold);" : ""}">
        ${
          isBridge
            ? `<div style="font-family:var(--font-display);color:var(--gold-bright);font-weight:700;font-size:12.5px;margin-bottom:7px;">Umbral hacia ${block.title} (Casa ${block.houseRoman})</div>`
            : ""
        }
        <div class="kw-row">${block.keywords.map((kw) => `<span class="kw-chip">${kw}</span>`).join("")}</div>
        <div class="interp-summary">${block.summary}</div>
        ${
          block.retrogradeNote
            ? `<div class="cond-box"><div class="cond-badge">✦ Movimiento retrógrado</div><div>${block.retrogradeNote}</div></div>`
            : ""
        }
        ${
          block.aspectBalanceNote
            ? `<div class="cond-box"><div class="cond-badge">✦ Balance real de aspectos en tu carta</div><div>${block.aspectBalanceNote}</div></div>`
            : ""
        }
        ${condHtml}
        ${
          block.light.length
            ? `<div class="polarity-box polarity-light"><h5 style="color:var(--elem-earth)">Luz y Potencial</h5><ul>${block.light
                .map((l) => `<li>${l}</li>`)
                .join("")}</ul></div>`
            : ""
        }
        ${
          block.shadow.length
            ? `<div class="polarity-box polarity-shadow"><h5 style="color:var(--elem-fire)">Sombra y Desafío</h5><ul>${block.shadow
                .map((s) => `<li>${s}</li>`)
                .join("")}</ul></div>`
            : ""
        }
        ${block.growthAdvice ? `<div class="advice-box"><strong>Clave de integración:</strong> ${block.growthAdvice}</div>` : ""}
      </div>`;
  }

  function renderSrCardsHtml(cards, adviceLabel = "Aprendizaje del año") {
    if (!cards.length) {
      return `<div class="warn-inline">No hay elementos disponibles en esta sección.</div>`;
    }
    return cards
      .map(
        (card, idx) => `
        <article class="arcane-card interp-card ${idx === 0 ? "open" : ""}" data-srid="${card.id}">
          <button type="button" class="interp-header">
            <div class="interp-title-wrap">
              <div class="interp-seal">${window.astroGlyphHtml(card.iconKey, 17, "#F6E5BF")}</div>
              <div>
                <div class="interp-title">${card.title}${card.isPartile ? '<span class="partil-badge">PARTIL</span>' : ""}</div>
                <div class="interp-sub">${card.subtitle}</div>
              </div>
            </div>
            <span style="color:var(--gold-accent);">▾</span>
          </button>
          <div class="interp-body">
            ${card.keywords && card.keywords.length ? `<div class="kw-row">${card.keywords.map((kw) => `<span class="kw-chip">${kw}</span>`).join("")}</div>` : ""}
            <div class="interp-summary">${card.summary}</div>
            ${
              card.extraNotes && card.extraNotes.length
                ? card.extraNotes
                    .map(
                      (n) =>
                        `<div class="cond-box${
                          n.tone === "gold" ? " tone-gold" : n.tone === "amethyst" ? " tone-amethyst" : ""
                        }"><div class="cond-badge">${n.badge}</div><div style="white-space:pre-line;">${n.text}</div></div>`
                    )
                    .join("")
                : ""
            }
            ${card.light && card.light.length ? `<div class="polarity-box polarity-light"><h5 style="color:var(--elem-earth)">Expresión favorable</h5><ul>${card.light.map((l) => `<li>${l}</li>`).join("")}</ul></div>` : ""}
            ${card.shadow && card.shadow.length ? `<div class="polarity-box polarity-shadow"><h5 style="color:var(--elem-fire)">Recaudos y desafíos</h5><ul>${card.shadow.map((s) => `<li>${s}</li>`).join("")}</ul></div>` : ""}
            ${card.growthAdvice ? `<div class="advice-box"><strong>${adviceLabel}:</strong> ${card.growthAdvice}</div>` : ""}
          </div>
        </article>`
      )
      .join("");
  }

  function renderAnalysis() {
    const ana = state.analysis;
    const raw = state.rawChart;
    if (!ana || !raw) return;
    const isSR = ana.chartType === "solar_return" && ana.solarReturnAnalysis;
    const isSyn = ana.chartType === "synastry" && ana.synastryAnalysis;
    const isTr = ana.chartType === "transits" && ana.transitsAnalysis;
    const isCompSR = ana.chartType === "solar_return_composite" && ana.compositeSolarReturnAnalysis;

    const natalWrap = document.getElementById("natalAnalysisWrap");
    const srWrap = document.getElementById("srAnalysisWrap");
    const synWrap = document.getElementById("synAnalysisWrap");
    const trWrap = document.getElementById("trAnalysisWrap");
    const compSrWrap = document.getElementById("compSrAnalysisWrap");
    const kickerEl = document.getElementById("anaKicker");
    const subEl = document.getElementById("anaSubLine");

    natalWrap.style.display = "none";
    srWrap.style.display = "none";
    synWrap.style.display = "none";
    trWrap.style.display = "none";
    compSrWrap.style.display = "none";

    if (isTr) {
      const trAna = ana.transitsAnalysis;
      kickerEl.textContent = `LECTURA DE TRÁNSITOS · ${trAna.targetDateLabel}`;
      document.getElementById("anaPersonName").textContent = trAna.personName;
      subEl.style.display = "block";
      subEl.textContent = "Cómo los planetas en el cielo activan hoy tu Carta Natal";
      trWrap.style.display = "block";

      document.getElementById("trMajorMount").innerHTML = renderSrCardsHtml(trAna.majorTransitsCards, "Clave del tránsito");
      document.getElementById("trPersonalMount").innerHTML = renderSrCardsHtml(trAna.personalTransitsCards, "Clave del tránsito");
      document.getElementById("trHousesMount").innerHTML = renderSrCardsHtml(trAna.housesActivatedCards, "Clave del tránsito");

      document.querySelectorAll("#trAnalysisWrap .interp-header").forEach((btn) => {
        btn.addEventListener("click", () => btn.parentElement.classList.toggle("open"));
      });
      return;
    }

    if (isCompSR) {
      const compAna = ana.compositeSolarReturnAnalysis;
      kickerEl.textContent = `REVOLUCIÓN SOLAR COMPUESTA ${compAna.targetYear}`;
      document.getElementById("anaPersonName").textContent = `${compAna.personAName} ✦ ${compAna.personBName}`;
      subEl.style.display = "block";
      subEl.textContent = `Sinastría entre sus Revoluciones Solares ${compAna.targetYear} y sus puentes natales`;
      compSrWrap.style.display = "block";

      document.getElementById("compSrClimateMount").innerHTML = renderSrCardsHtml(compAna.climateCards, "Clave del año compartido");
      document.getElementById("compSrAspectsMount").innerHTML = renderSrCardsHtml(compAna.aspectsCards, "Clave del año compartido");
      document.getElementById("compSrBridgeMount").innerHTML = renderSrCardsHtml(compAna.natalBridgeCards, "Clave del año compartido");

      document.querySelectorAll("#compSrAnalysisWrap .interp-header").forEach((btn) => {
        btn.addEventListener("click", () => btn.parentElement.classList.toggle("open"));
      });
      return;
    }

    if (isSyn) {
      const synAna = ana.synastryAnalysis;
      kickerEl.textContent = "LECTURA DE SINASTRÍA DE PAREJAS";
      document.getElementById("anaPersonName").textContent = `${synAna.personAName} ✦ ${synAna.personBName}`;
      subEl.style.display = "block";
      subEl.textContent = "Afinidad · Aspectos Cruzados · Superposición de Casas · Nodos Lunares · Quirón";
      synWrap.style.display = "block";

      document.getElementById("synAffinityMount").innerHTML = renderSrCardsHtml(synAna.affinityCards, "Clave para la pareja");
      document.getElementById("synAspectsMount").innerHTML = renderSrCardsHtml(synAna.aspectCards, "Clave para la pareja");
      document.getElementById("synHousesMount").innerHTML = renderSrCardsHtml(synAna.housesCards, "Clave para la pareja");
      document.getElementById("synNodesMount").innerHTML = renderSrCardsHtml(synAna.nodesCards, "Clave para la pareja");
      document.getElementById("synChironMount").innerHTML = renderSrCardsHtml(synAna.chironCards, "Clave para la pareja");

      document.querySelectorAll("#synAnalysisWrap .interp-header").forEach((btn) => {
        btn.addEventListener("click", () => btn.parentElement.classList.toggle("open"));
      });
      return;
    }

    if (isSR) {
      const srAna = ana.solarReturnAnalysis;
      kickerEl.textContent = `LECTURA DE REVOLUCIÓN SOLAR ${srAna.targetYear}`;
      subEl.style.display = "block";
      subEl.textContent = `${srAna.exactMomentLabel} · ${srAna.locationName}`;
      srWrap.style.display = "block";

      const srUnk = document.getElementById("srUnknownNotice");
      if (srAna.unknownTimeNotice) {
        srUnk.style.display = "block";
        srUnk.textContent = srAna.unknownTimeNotice;
      } else {
        srUnk.style.display = "none";
      }

      document.getElementById("srOverviewMount").innerHTML = renderSrCardsHtml(srAna.overviewCards, "Aprendizaje del año");
      document.getElementById("srPlanetsMount").innerHTML = renderSrCardsHtml(srAna.planetsCards, "Aprendizaje del año");
      document.getElementById("srComparisonMount").innerHTML = renderSrCardsHtml(srAna.comparisonCards, "Aprendizaje del año");

      document.querySelectorAll("#srAnalysisWrap .interp-header").forEach((btn) => {
        btn.addEventListener("click", () => btn.parentElement.classList.toggle("open"));
      });
      return;
    }

    kickerEl.textContent = "LECTURA ASTRAL";
    subEl.style.display = "none";
    natalWrap.style.display = "block";

    // 1. SIGNOS (+ Ascendente + Interceptados si existen)
    let signsHtml = "";
    if (ana.ascendantCard) {
      const a = ana.ascendantCard;
      signsHtml += `
        <article class="arcane-card interp-card open" data-pkey="__asc__">
          <button type="button" class="interp-header">
            <div class="interp-title-wrap">
              <div class="interp-seal">${window.astroGlyphHtml(a.signKey, 18, "#F6E5BF")}</div>
              <div>
                <div class="interp-title">${a.title}</div>
                <div class="interp-sub">${a.formattedAc}</div>
              </div>
            </div>
            <span style="color:var(--gold-accent);">▾</span>
          </button>
          <div class="interp-body">
            <div class="kw-row">${a.keywords.map((kw) => `<span class="kw-chip">${kw}</span>`).join("")}</div>
            <div class="interp-summary">${a.summary}</div>
            ${a.light.length ? `<div class="polarity-box polarity-light"><h5 style="color:var(--elem-earth)">Aprendizajes del camino</h5><ul>${a.light.map((l) => `<li>${l}</li>`).join("")}</ul></div>` : ""}
            ${a.shadow.length ? `<div class="polarity-box polarity-shadow"><h5 style="color:var(--elem-fire)">Resistencias y proyecciones</h5><ul>${a.shadow.map((s) => `<li>${s}</li>`).join("")}</ul></div>` : ""}
            ${a.growthAdvice ? `<div class="advice-box"><strong>Integración del Ascendente:</strong> ${a.growthAdvice}</div>` : ""}
          </div>
        </article>`;
    }

    signsHtml += ana.planetsInSigns
      .map(
        (s, idx) => `
        <article class="arcane-card interp-card ${!ana.ascendantCard && idx === 0 ? "open" : ""}" data-pkey="${s.planetKey}">
          <button type="button" class="interp-header">
            <div class="interp-title-wrap">
              <div class="interp-seal">${window.astroGlyphHtml(s.planetKey, 17, "#F6E5BF")}</div>
              <div>
                <div class="interp-title">${s.title}</div>
                <div class="interp-sub">${s.formattedPosition}</div>
              </div>
            </div>
            <span style="color:var(--gold-accent);">▾</span>
          </button>
          <div class="interp-body">
            ${s.moonUncertaintyNote ? `<div class="warn-inline" style="margin-bottom:8px;">${s.moonUncertaintyNote}</div>` : ""}
            ${s.retrogradeNote ? `<div class="cond-box" style="margin-top:0;margin-bottom:8px;"><div class="cond-badge">✦ Movimiento retrógrado</div><div>${s.retrogradeNote}</div></div>` : ""}
            ${s.aspectBalanceNote ? `<div class="cond-box" style="margin-top:0;margin-bottom:8px;"><div class="cond-badge">✦ Balance real de aspectos en tu carta</div><div>${s.aspectBalanceNote}</div></div>` : ""}
            <div class="kw-row">${s.keywords.map((kw) => `<span class="kw-chip">${kw}</span>`).join("")}</div>
            <div class="interp-summary">${s.summary}</div>
            ${s.light.length ? `<div class="polarity-box polarity-light"><h5 style="color:var(--elem-earth)">Luz y Potencial</h5><ul>${s.light.map((l) => `<li>${l}</li>`).join("")}</ul></div>` : ""}
            ${s.shadow.length ? `<div class="polarity-box polarity-shadow"><h5 style="color:var(--elem-fire)">Sombra y Desafío</h5><ul>${s.shadow.map((sh) => `<li>${sh}</li>`).join("")}</ul></div>` : ""}
          </div>
        </article>`
      )
      .join("");

    if (ana.interceptedAxesCards.length) {
      signsHtml += `<div class="ornamental-divider">SIGNOS INTERCEPTADOS</div>`;
      signsHtml += ana.interceptedAxesCards
        .map(
          (ic) => `
          <article class="arcane-card highlighted interp-card open">
            <div class="interp-body" style="display:block;border-top:none;">
              <div class="interp-title" style="color:var(--gold-bright);">${ic.title}</div>
              <div class="interp-sub">${ic.housesLabel}</div>
              <div class="interp-summary">${ic.summary}</div>
              ${ic.growthAdvice ? `<div class="advice-box"><strong>Clave de desbloqueo:</strong> ${ic.growthAdvice}</div>` : ""}
            </div>
          </article>`
        )
        .join("");
    }
    document.getElementById("signsAndAscMount").innerHTML = signsHtml;

    // 2. CASAS y 4. CÚSPIDES
    const housesMount = document.getElementById("interpHousesPlanetsMount");
    const cuspsMount = document.getElementById("interpCuspsMount");

    if (!ana.housesAvailable) {
      const noTimeHtml = `<div class="warn-inline"><strong>Casas reservadas a hora exacta</strong><br/>Al desconocerse la hora de nacimiento se omiten las casas para preservar la precisión de la lectura.</div>`;
      housesMount.innerHTML = noTimeHtml;
      cuspsMount.innerHTML = noTimeHtml;
    } else {
      housesMount.innerHTML = ana.planetsInHouses
        .map(
          (item, idx) => `
          <article class="arcane-card interp-card ${idx === 0 || item.inCuspOrb3Deg ? "open" : ""}" data-pkey="${item.planetKey}">
            <button type="button" class="interp-header">
              <div class="interp-title-wrap">
                <div class="interp-seal">${window.astroGlyphHtml(item.planetKey, 17, "#F6E5BF")}</div>
                <div>
                  <div class="interp-title">${item.heading}${item.inCuspOrb3Deg ? " · Umbral" : ""}</div>
                  <div class="interp-sub">${item.formattedPosition} · ${item.signEs}</div>
                </div>
              </div>
              <span style="color:var(--gold-accent);">▾</span>
            </button>
            <div class="interp-body">
              ${item.cuspBanner ? `<div class="cond-box" style="margin-top:0;margin-bottom:9px;">✦ ${item.cuspBanner}</div>` : ""}
              ${renderBlockHtml(item.primaryBlock, false)}
              ${item.bridgeBlock ? renderBlockHtml(item.bridgeBlock, true) : ""}
            </div>
          </article>`
        )
        .join("");

      cuspsMount.innerHTML = ana.housesBySignAnalogy
        .map(
          (h, idx) => `
          <article class="arcane-card interp-card ${idx === 0 ? "open" : ""}">
            <button type="button" class="interp-header">
              <div class="interp-title-wrap">
                <div class="interp-seal">${window.astroGlyphHtml(raw.houses[h.house - 1]?.signKey || "aries", 17, "#F6E5BF")}</div>
                <div>
                  <div class="interp-title">${h.houseLabel} en ${h.signEs}</div>
                  <div class="interp-sub">${h.formattedCusp} · Regente: ${h.rulerEs}</div>
                </div>
              </div>
              <span style="color:var(--gold-accent);">▾</span>
            </button>
            <div class="interp-body">${renderBlockHtml(h.block, false)}</div>
          </article>`
        )
        .join("");
    }

    // 3. ASPECTOS
    document.getElementById("interpAspectsMount").innerHTML = ana.aspectsAnalysis
      .map(
        (a, idx) => `
        <article class="arcane-card interp-card ${idx === 0 ? "open" : ""}">
          <button type="button" class="interp-header">
            <div class="interp-title-wrap">
              <div class="interp-seal" style="font-size:16px;color:${
                a.nature === "tense" ? "#E0755C" : a.nature === "harmonious" ? "#75A3E0" : "#F6E5BF"
              }">${a.aspectGlyph}</div>
              <div>
                <div class="interp-title">${a.title}${a.isPartile ? '<span class="partil-badge">PARTIL</span>' : ""}</div>
                <div class="interp-sub">Orbe ${a.orb.toFixed(1)}°${a.isPartile ? " · Exacto" : ""} · ${a.movement === "A" ? "Aplicativo" : "Separativo"}</div>
              </div>
            </div>
            <span style="color:var(--gold-accent);">▾</span>
          </button>
          <div class="interp-body">
            <div class="kw-row">${a.keywords.map((kw) => `<span class="kw-chip">${kw}</span>`).join("")}</div>
            <div class="interp-summary">${a.coreSummary}</div>
            ${
              a.partileNote
                ? `<div class="cond-box tone-gold"><div class="cond-badge">★ Aspecto Partil (orbe ${a.orb.toFixed(1)}°)</div><div>${a.partileNote}</div></div>`
                : ""
            }
            ${
              a.specificNatureText
                ? `<div class="cond-box"><div class="cond-badge">✦ Dinámica de ${a.aspectEs}</div><div>${a.specificNatureText}</div></div>`
                : ""
            }
            ${a.light.length ? `<div class="polarity-box polarity-light"><h5 style="color:var(--elem-earth)">Integración constructiva</h5><ul>${a.light.map((l) => `<li>${l}</li>`).join("")}</ul></div>` : ""}
            ${a.shadow.length ? `<div class="polarity-box polarity-shadow"><h5 style="color:var(--elem-fire)">Tensiones y riesgos</h5><ul>${a.shadow.map((sh) => `<li>${sh}</li>`).join("")}</ul></div>` : ""}
          </div>
        </article>`
      )
      .join("");

    document.querySelectorAll("#screen-analysis .interp-header").forEach((btn) => {
      btn.addEventListener("click", () => btn.parentElement.classList.toggle("open"));
    });
  }

  function setupCityAutocomplete() {
    const input = document.getElementById("birthLocationInput");
    const dropdown = document.getElementById("locationDropdown");

    input.addEventListener("input", () => {
      state.cityConfirmed = false;
      const results = searchOfflineCities(input.value.trim(), 10);
      if (!results.length) {
        dropdown.classList.remove("open");
        return;
      }
      dropdown.innerHTML = results
        .map((item, i) => `<div class="autocomplete-item" data-idx="${i}">${item.displayName}</div>`)
        .join("");
      dropdown.classList.add("open");

      dropdown.querySelectorAll(".autocomplete-item").forEach((elItem, idx) => {
        elItem.addEventListener("click", () => {
          const picked = results[idx];
          input.value = picked.displayName;
          state.formLocation = {
            locationName: picked.displayName,
            latitude: picked.latitude,
            longitude: picked.longitude,
            timezone: picked.timezone,
          };
          state.cityConfirmed = true;
          showFormError(null);
          dropdown.classList.remove("open");
        });
      });
    });

    document.addEventListener("click", (ev) => {
      if (!ev.target.closest(".field-group")) {
        dropdown.classList.remove("open");
        const srDd = document.getElementById("srLocationDropdown");
        if (srDd) srDd.classList.remove("open");
      }
    });

    const srInput = document.getElementById("srLocationInput");
    const srDropdown = document.getElementById("srLocationDropdown");
    if (srInput && srDropdown) {
      srInput.addEventListener("input", () => {
        state.srLocation = null;
        const q = srInput.value.trim();
        if (!q) {
          srDropdown.classList.remove("open");
          return;
        }
        const results = searchOfflineCities(q, 10);
        if (!results.length) {
          srDropdown.classList.remove("open");
          return;
        }
        srDropdown.innerHTML = results
          .map((item, i) => `<div class="autocomplete-item" data-idx="${i}">${item.displayName}</div>`)
          .join("");
        srDropdown.classList.add("open");
        srDropdown.querySelectorAll(".autocomplete-item").forEach((elItem, idx) => {
          elItem.addEventListener("click", () => {
            const picked = results[idx];
            srInput.value = picked.displayName;
            state.srLocation = picked;
            srDropdown.classList.remove("open");
          });
        });
      });
    }
  }

  function readValidatedFormInput() {
    const fullName = document.getElementById("fullNameInput").value.trim();
    const birthDate = document.getElementById("birthDateInput").value.trim();
    const unknownTime = document.getElementById("unknownTimeCheck").checked;
    const birthTime = unknownTime ? "12:00" : document.getElementById("birthTimeInput").value.trim();
    const locationText = document.getElementById("birthLocationInput").value.trim();

    if (!fullName) {
      showFormError("Ingresa un nombre para identificar tu carta natal.");
      return null;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      showFormError("Selecciona una fecha de nacimiento válida.");
      return null;
    }
    if (!unknownTime && !/^\d{2}:\d{2}$/.test(birthTime)) {
      showFormError("Selecciona una hora válida o marca que desconoces tu hora.");
      return null;
    }
    if (!locationText) {
      showFormError("Ingresa y selecciona el lugar de nacimiento.");
      return null;
    }

    let locName = locationText;
    let lat = state.formLocation.latitude;
    let lon = state.formLocation.longitude;
    let tz = state.formLocation.timezone;

    if (!state.cityConfirmed) {
      const best = searchOfflineCities(locationText, 1)[0];
      if (!best) {
        showFormError("Selecciona una ciudad sugerida de la lista para obtener coordenadas exactas.");
        return null;
      }
      locName = best.displayName;
      lat = best.latitude;
      lon = best.longitude;
      tz = best.timezone;
      state.formLocation = {
        locationName: best.displayName,
        latitude: best.latitude,
        longitude: best.longitude,
        timezone: best.timezone,
      };
      document.getElementById("birthLocationInput").value = best.displayName;
      state.cityConfirmed = true;
    }

    showFormError(null);
    return {
      fullName,
      birthDate,
      birthTime,
      unknownTime,
      locationName: locName,
      latitude: lat,
      longitude: lon,
      timezone: tz,
      houseSystem: document.getElementById("houseSystemSelect").value,
    };
  }

  function isSamePersonSignature(a, b) {
    return (
      String(a.fullName || "").trim().toLowerCase() === String(b.fullName || "").trim().toLowerCase() &&
      String(a.birthDate || "").trim() === String(b.birthDate || "").trim() &&
      Boolean(a.unknownTime) === Boolean(b.unknownTime) &&
      (a.unknownTime || String(a.birthTime || "").trim() === String(b.birthTime || "").trim()) &&
      String(a.locationName || "").trim().toLowerCase() === String(b.locationName || "").trim().toLowerCase()
    );
  }

  function upsertCurrentProfile(validData) {
    const existingByEdit = state.editingId ? state.savedProfiles.find((x) => x.id === state.editingId) : null;
    const existingDup = !existingByEdit ? state.savedProfiles.find((x) => isSamePersonSignature(x, validData)) : null;
    const existing = existingByEdit || existingDup;
    const nowIso = new Date().toISOString();
    const id = existing ? existing.id : `prof-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const isFavorite = state.savedProfiles.length === 0 ? true : Boolean(existing?.isFavorite);
    const next = {
      ...validData,
      id,
      isFavorite,
      createdAt: (existing && existing.createdAt) || nowIso,
      updatedAt: nowIso,
    };
    state.savedProfiles = normalizeProfiles([next, ...state.savedProfiles.filter((x) => x.id !== id)]);
    state.activeProfileId = id;
    state.editingId = undefined;
    state.currentInput = next;
    showNavGuard(null);
    syncEditingBanner();
    recomputeAll();
    persistProfiles();
    if (window.AstroCloudSync) window.AstroCloudSync.saveProfile(next, state.savedProfiles);
    return next;
  }

  function setupFirstLaunchDisclaimer() {
    const overlay = document.getElementById("disclaimerModalOverlay");
    const acceptBtn = document.getElementById("disclaimerAcceptBtn");
    if (!overlay || !acceptBtn) return;

    let accepted = false;
    try {
      accepted = localStorage.getItem(DISCLAIMER_KEY) === "1";
    } catch {
      accepted = false;
    }

    if (!accepted) {
      overlay.style.display = "flex";
    } else if (window.AstroTutorial) {
      window.AstroTutorial.maybeOpenFirstTime();
    }

    acceptBtn.addEventListener("click", () => {
      try {
        localStorage.setItem(DISCLAIMER_KEY, "1");
      } catch {
        // Ignorar si almacenamiento local no está disponible
      }
      overlay.style.display = "none";
      if (window.AstroTutorial) {
        window.AstroTutorial.maybeOpenFirstTime();
      }
    });
  }

  function init() {
    loadProfiles();
    setupCityAutocomplete();
    if (window.AstroTutorial) window.AstroTutorial.init();
    if (window.AstroAiChat) {
      window.AstroAiChat.init(() => ({
        rawChart: state.rawChart,
        analysis: state.analysis,
        savedProfiles: state.savedProfiles,
      }));
    }
    if (window.AstroCloudSync) {
      window.AstroCloudSync.init({
        getLocalProfiles: () => state.savedProfiles,
        onCloudProfilesMerged: (mergedList) => {
          state.savedProfiles = normalizeProfiles(mergedList);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedProfiles));
          } catch (_) {}
          const active =
            state.savedProfiles.find((p) => p.id === state.activeProfileId) || getFavoriteProfile();
          if (active) {
            state.activeProfileId = active.id;
            state.editingId = undefined;
            state.currentInput = { ...active };
            applyInputToForm(active);
            recomputeAll();
          } else {
            state.activeProfileId = undefined;
            state.rawChart = null;
            state.analysis = null;
            state.currentInput = { ...EMPTY_INPUT };
            resetFormToEmpty();
          }
          renderSavedProfilesDropdown();
          syncSynastryPickers();
          updateNavLockState();
        },
        onSignedOut: () => {
          state.savedProfiles = [];
          state.activeProfileId = undefined;
          state.editingId = undefined;
          state.rawChart = null;
          state.analysis = null;
          state.currentInput = { ...EMPTY_INPUT };
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch (_) {}
          resetFormToEmpty();
          renderSavedProfilesDropdown();
          syncSynastryPickers();
          updateNavLockState();
          switchScreen("form");
        },
      });
    }
    setupFirstLaunchDisclaimer();

    const fav = getFavoriteProfile();
    if (fav) {
      state.activeProfileId = fav.id;
      state.editingId = undefined;
      state.currentInput = { ...fav };
      applyInputToForm(fav);
      recomputeAll();
      renderSavedProfilesDropdown();
      updateNavLockState();
    } else {
      resetFormToEmpty();
      renderSavedProfilesDropdown();
      updateNavLockState();
    }
    // Siempre iniciar en la pantalla principal "Datos" para que el usuario elija persona y tipo de carta
    switchScreen("form");

    window.addEventListener("resize", syncResponsiveRawPanes);

    document.getElementById("savedDropdownTrigger").addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (!state.savedProfiles.length) {
        openProfileModal(null);
        return;
      }
      state.savedDropdownOpen = !state.savedDropdownOpen;
      renderSavedProfilesDropdown();
    });

    document.addEventListener("click", (ev) => {
      if (state.savedDropdownOpen && !ev.target.closest(".saved-dropdown-wrap")) {
        state.savedDropdownOpen = false;
        renderSavedProfilesDropdown();
      }
    });

    document.getElementById("newChartBtn").addEventListener("click", () => {
      state.savedDropdownOpen = false;
      renderSavedProfilesDropdown();
      openProfileModal(null);
    });

    document.getElementById("closeProfileModalBtn").addEventListener("click", closeProfileModal);
    document.getElementById("cancelProfileModalBtn").addEventListener("click", closeProfileModal);
    document.getElementById("profileModalOverlay").addEventListener("click", (ev) => {
      if (ev.target.id === "profileModalOverlay") closeProfileModal();
    });

    document.getElementById("closeParamsModalBtn").addEventListener("click", closeChartParamsModal);
    document.getElementById("cancelParamsModalBtn").addEventListener("click", closeChartParamsModal);
    document.getElementById("chartParamsModalOverlay").addEventListener("click", (ev) => {
      if (ev.target.id === "chartParamsModalOverlay") closeChartParamsModal();
    });

    document.getElementById("unknownTimeCheck").addEventListener("change", syncUnknownTimeFormState);

    document.querySelectorAll(".tab-item, .desktop-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchScreen(btn.dataset.screen));
    });

    document.querySelectorAll("[data-rawtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeRawTab = btn.dataset.rawtab;
        syncResponsiveRawPanes();
      });
    });

    document.querySelectorAll("[data-aspfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.aspectFilter = btn.dataset.aspfilter;
        document.querySelectorAll("[data-aspfilter]").forEach((b) => b.classList.toggle("active", b === btn));
        renderRawChart();
      });
    });

    document.querySelectorAll("[data-anatab]").forEach((btn) => {
      btn.addEventListener("click", () => switchAnaTab(btn.dataset.anatab));
    });

    const downloadBtn = document.getElementById("downloadChartBtn");
    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        if (!state.rawChart || typeof buildAstrodienstSvg !== "function") return;
        downloadAstrodienstPng(state.rawChart, downloadBtn);
      });
    }

    document.getElementById("srYearInput").value = String(state.srYear);
    document.getElementById("transitDateInput").value = state.transitDate;
    updateChartTypeUI();

    document.getElementById("transitDateInput").addEventListener("change", (ev) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(ev.target.value)) {
        state.transitDate = ev.target.value;
      }
    });

    document.getElementById("transitTodayBtn").addEventListener("click", () => {
      state.transitDate = getLocalTodayIso();
      state.transitTime = getLocalNowHHMM();
      document.getElementById("transitDateInput").value = state.transitDate;
    });

    document.querySelectorAll("[data-charttype]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        state.chartType = btn.dataset.charttype;
        showFormError(null);
        updateChartTypeUI();
        if (state.chartType === "synastry" || state.chartType === "solar_return_composite") {
          if (state.savedProfiles.length >= 2) {
            state.selectedPlanetKey = null;
            recomputeAll();
          }
          return;
        }
        if (hasSavedCharts()) {
          state.selectedPlanetKey = null;
          recomputeAll();
        }
      });
    });

    document.getElementById("synPersonASelect").addEventListener("change", (ev) => {
      const val = ev.target.value;
      if (val === state.synBId) {
        state.synBId = state.synAId;
      }
      state.synAId = val;
      syncSynastryPickers();
      if ((state.chartType === "synastry" || state.chartType === "solar_return_composite") && state.savedProfiles.length >= 2) {
        state.selectedPlanetKey = null;
        recomputeAll();
      }
    });

    document.getElementById("synPersonBSelect").addEventListener("change", (ev) => {
      const val = ev.target.value;
      if (val === state.synAId) {
        state.synAId = state.synBId;
      }
      state.synBId = val;
      syncSynastryPickers();
      if ((state.chartType === "synastry" || state.chartType === "solar_return_composite") && state.savedProfiles.length >= 2) {
        state.selectedPlanetKey = null;
        recomputeAll();
      }
    });

    document.querySelectorAll("[data-syntab]").forEach((btn) => {
      btn.addEventListener("click", () => switchSynTab(btn.dataset.syntab));
    });

    document.querySelectorAll("[data-trtab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTrTab(btn.dataset.trtab));
    });

    document.querySelectorAll("[data-compsr]").forEach((btn) => {
      btn.addEventListener("click", () => switchCompSrTab(btn.dataset.compsr));
    });

    document.getElementById("srYearMinusBtn").addEventListener("click", () => {
      state.srYear = Math.max(1920, state.srYear - 1);
      document.getElementById("srYearInput").value = String(state.srYear);
    });

    document.getElementById("srYearPlusBtn").addEventListener("click", () => {
      state.srYear = Math.min(2050, state.srYear + 1);
      document.getElementById("srYearInput").value = String(state.srYear);
    });

    document.getElementById("srYearInput").addEventListener("change", (ev) => {
      const n = Number(ev.target.value);
      state.srYear = Number.isFinite(n) ? Math.max(1920, Math.min(2050, Math.round(n))) : new Date().getFullYear();
      ev.target.value = String(state.srYear);
    });

    document.querySelectorAll("[data-srtab]").forEach((btn) => {
      btn.addEventListener("click", () => switchSrTab(btn.dataset.srtab));
    });

    // Guardar nueva carta o cambios desde el modal emergente
    document.getElementById("birthForm").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const valid = readValidatedFormInput();
      if (!valid) return;
      state.selectedPlanetKey = null;
      upsertCurrentProfile(valid);
      closeProfileModal();
      showMainActionError(null);
    });

    // Botón principal "Ver ..." en la pantalla de Datos
    document.getElementById("birthSubmitBtn").addEventListener("click", () => {
      showMainActionError(null);
      if (state.chartType === "synastry" || state.chartType === "solar_return_composite") {
        if (state.savedProfiles.length < 2) {
          showMainActionError(
            state.chartType === "solar_return_composite"
              ? "Necesitas al menos 2 cartas guardadas para ver una Revolución Solar Compuesta. Usa '+ Nueva carta' para agregar otra persona."
              : "Necesitas al menos 2 cartas guardadas para ver una Sinastría de Parejas. Usa '+ Nueva carta' para agregar otra persona."
          );
          return;
        }
        openChartParamsModal(state.chartType);
        return;
      }

      if (!state.savedProfiles.length) {
        openProfileModal(null);
        return;
      }

      const activeProf =
        state.savedProfiles.find((p) => p.id === state.activeProfileId) || getFavoriteProfile();
      if (activeProf) {
        state.activeProfileId = activeProf.id;
        state.currentInput = { ...activeProf };
      }

      if (state.chartType === "natal") {
        state.selectedPlanetKey = null;
        recomputeAll();
        switchScreen("raw");
        return;
      }

      // Revolución Solar o Tránsitos: pedir datos adicionales en ventana emergente
      openChartParamsModal(state.chartType);
    });

    // Confirmar parámetros adicionales desde la ventana emergente
    document.getElementById("confirmParamsModalBtn").addEventListener("click", () => {
      const yVal = Number(document.getElementById("srYearInput").value);
      state.srYear = Number.isFinite(yVal) ? Math.max(1920, Math.min(2050, Math.round(yVal))) : new Date().getFullYear();
      const srLocTxt = document.getElementById("srLocationInput").value.trim();
      if (!srLocTxt) {
        state.srLocation = null;
      } else if (!state.srLocation) {
        const bestSr = searchOfflineCities(srLocTxt, 1)[0];
        if (bestSr) {
          state.srLocation = bestSr;
          document.getElementById("srLocationInput").value = bestSr.displayName;
        }
      }
      const trInputVal = document.getElementById("transitDateInput").value;
      if (/^\d{4}-\d{2}-\d{2}$/.test(trInputVal)) {
        state.transitDate = trInputVal;
      }

      if (state.chartType === "synastry" || state.chartType === "solar_return_composite") {
        syncSynastryPickers();
        if (state.savedProfiles.length < 2) {
          showParamsModalError("Necesitas al menos 2 cartas natales guardadas para comparar.");
          return;
        }
        if (!state.synAId || !state.synBId || state.synAId === state.synBId) {
          showParamsModalError("Selecciona dos personas distintas para continuar.");
          return;
        }
      }

      showParamsModalError(null);
      state.selectedPlanetKey = null;
      recomputeAll();
      closeChartParamsModal();
      switchScreen("raw");
    });

    document.getElementById("favoriteQuickBtn").addEventListener("click", () => {
      const favProf = getFavoriteProfile();
      if (!favProf) return;
      if (state.chartType === "synastry" || state.chartType === "solar_return_composite") state.chartType = "natal";
      state.activeProfileId = favProf.id;
      state.editingId = undefined;
      state.currentInput = { ...favProf };
      applyInputToForm(favProf);
      state.selectedPlanetKey = null;
      recomputeAll();
      renderSavedProfilesDropdown();
      switchScreen("raw");
    });

    document.getElementById("goToAnalysisBtn").addEventListener("click", () => {
      switchScreen("analysis");
      if (state.chartType === "synastry") switchSynTab("affinity");
      else if (state.chartType === "solar_return_composite") switchCompSrTab("climate");
      else if (state.chartType === "transits") switchTrTab("major");
      else if (state.chartType === "solar_return") switchSrTab("overview");
      else switchAnaTab("signs");
    });

    document.getElementById("topicSearchInput").addEventListener("input", (ev) => {
      const q = ev.target.value.trim().toLowerCase();
      document.querySelectorAll("#interpHousesPlanetsMount .interp-card").forEach((card) => {
        const match = !q || card.textContent.toLowerCase().includes(q);
        card.style.display = match ? "block" : "none";
        if (q && match) card.classList.add("open");
      });
    });
  }

  function downloadAstrodienstPng(rawChart, btnEl) {
    const svgString = buildAstrodienstSvg(rawChart);
    const isBiWheel =
      ((rawChart.chartType === "synastry" || rawChart.chartType === "solar_return_composite") &&
        Boolean(rawChart.synastry)) ||
      (rawChart.chartType === "transits" && Boolean(rawChart.transits));
    const cleanPart = (s) =>
      (s || "Carta")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9_-]+/g, "_")
        .replace(/^_+|_+$/g, "") || "Carta";
    const safeName =
      rawChart.synastry && (rawChart.chartType === "synastry" || rawChart.chartType === "solar_return_composite")
        ? `${cleanPart(rawChart.synastry.personA.metadata.fullName)}_y_${cleanPart(
            rawChart.synastry.personB.metadata.fullName
          )}`
        : cleanPart(rawChart.metadata.fullName);
    const suffix =
      rawChart.chartType === "solar_return_composite" && rawChart.compositeSolarReturn
        ? `Revolucion_Solar_Compuesta_${rawChart.compositeSolarReturn.targetYear}`
        : rawChart.chartType === "synastry"
        ? "Sinastria"
        : rawChart.chartType === "transits" && rawChart.transits
        ? `Transitos_${rawChart.transits.targetDate}`
        : rawChart.chartType === "solar_return" && rawChart.solarReturn
        ? `Revolucion_Solar_${rawChart.solarReturn.targetYear}`
        : "Carta_Natal";
    const baseFile = `${safeName}_${suffix}`;

    const triggerDownload = (url, ext) => {
      const a = document.createElement("a");
      a.href = url;
      a.download = `${baseFile}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (btnEl) {
        btnEl.textContent = "✓ Descargada";
        setTimeout(() => {
          btnEl.textContent = "↓ Descargar";
        }, 1600);
      }
    };

    if (btnEl) btnEl.textContent = "Generando…";
    try {
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        try {
          const vbMatch = /viewBox="0 0 (\d+) (\d+)"/.exec(svgString);
          const canvas = document.createElement("canvas");
          canvas.width = vbMatch ? Number(vbMatch[1]) : 1240;
          canvas.height = vbMatch ? Number(vbMatch[2]) : isBiWheel ? 1400 : 1754;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(svgUrl);
          if (canvas.toBlob) {
            canvas.toBlob((pngBlob) => {
              if (!pngBlob) {
                triggerDownload(canvas.toDataURL("image/png"), "png");
                return;
              }
              const pngUrl = URL.createObjectURL(pngBlob);
              triggerDownload(pngUrl, "png");
              setTimeout(() => URL.revokeObjectURL(pngUrl), 5000);
            }, "image/png");
          } else {
            triggerDownload(canvas.toDataURL("image/png"), "png");
          }
        } catch {
          triggerDownload(svgUrl, "svg");
          setTimeout(() => URL.revokeObjectURL(svgUrl), 5000);
        }
      };
      img.onerror = () => {
        triggerDownload(svgUrl, "svg");
        setTimeout(() => URL.revokeObjectURL(svgUrl), 5000);
      };
      img.src = svgUrl;
    } catch {
      const fallbackUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgString);
      triggerDownload(fallbackUrl, "svg");
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
