/* app.js — Astro Souvenir (A Starosta) · Versión Web Adaptativa PC y Móvil para GitHub Pages */
(function () {
  const { searchOfflineCities, calculateOfflineRawChart, buildOfflineCuratedAnalysis } = window.AstroOfflineEngine;

  const STORAGE_KEY = "astro_souvenir_profiles_v2";
  const EL_COLOR = { fire: "#E0755C", earth: "#74B08E", air: "#E3C072", water: "#75A3E0" };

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

  const state = {
    activeScreen: "form",
    activeRawTab: "wheel",
    selectedPlanetKey: "sun",
    showMinorInWheel: true,
    aspectFilter: "all",
    savedDropdownOpen: false,
    editingId: undefined,
    cityConfirmed: false,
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
    const hasFav = list.some((p) => p.isFavorite);
    const normalized = list.map((p, idx) => ({
      ...p,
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
    updateNavLockState();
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

  function showFormError(msg) {
    const el = document.getElementById("formErrorMsg");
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
    newBtn.style.display = state.savedProfiles.length > 0 ? "inline-block" : "none";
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

  function recomputeAll() {
    if (!state.savedProfiles.length || !state.currentInput || !state.currentInput.fullName) {
      state.rawChart = null;
      state.analysis = null;
      updateNavLockState();
      return;
    }
    state.rawChart = calculateOfflineRawChart(state.currentInput);
    state.analysis = buildOfflineCuratedAnalysis(state.rawChart, "bridge_3", 3.0);
    renderRawChart();
    renderAnalysis();
    updateNavLockState();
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

  function resetFormToEmpty() {
    state.editingId = undefined;
    state.cityConfirmed = false;
    state.savedDropdownOpen = false;
    state.currentInput = { ...EMPTY_INPUT };
    document.getElementById("fullNameInput").value = "";
    document.getElementById("birthDateInput").value = EMPTY_INPUT.birthDate;
    document.getElementById("birthTimeInput").value = EMPTY_INPUT.birthTime;
    document.getElementById("unknownTimeCheck").checked = false;
    document.getElementById("birthLocationInput").value = "";
    document.getElementById("houseSystemSelect").value = "P";
    document.getElementById("saveProfileBtn").textContent = "Guardar en Mis Cartas";
    showFormError(null);
    syncUnknownTimeFormState();
  }

  function renderSavedProfilesDropdown() {
    const list = document.getElementById("savedProfilesMount");
    const trigger = document.getElementById("savedDropdownTrigger");
    const chevron = document.getElementById("savedChevron");
    const activeProf = state.savedProfiles.find((x) => x.id === state.editingId) || getFavoriteProfile();

    document.getElementById("savedCountPill").textContent = String(state.savedProfiles.length);

    if (!activeProf) {
      state.savedDropdownOpen = false;
      trigger.disabled = true;
      chevron.style.display = "none";
      document.getElementById("savedTriggerAvatar").innerHTML = starSvgHtml(false, 14);
      document.getElementById("savedTriggerName").textContent = "Sin cartas guardadas";
      document.getElementById("savedTriggerMeta").textContent = "Crea tu primera carta natal para comenzar";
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
        <div class="saved-row-item ${p.id === state.editingId ? "active" : ""}">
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
        state.savedProfiles = state.savedProfiles.map((p) => ({ ...p, isFavorite: p.id === favId }));
        persistProfiles();
      });
    });

    list.querySelectorAll("[data-loadid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = state.savedProfiles.find((x) => x.id === btn.dataset.loadid);
        if (found) {
          state.editingId = found.id;
          state.savedDropdownOpen = false;
          applyInputToForm(found);
          state.selectedPlanetKey = "sun";
          recomputeAll();
          renderSavedProfilesDropdown();
          switchScreen("raw");
        }
      });
    });

    list.querySelectorAll("[data-editid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = state.savedProfiles.find((x) => x.id === btn.dataset.editid);
        if (found) {
          state.editingId = found.id;
          state.savedDropdownOpen = false;
          applyInputToForm(found);
          renderSavedProfilesDropdown();
        }
      });
    });

    list.querySelectorAll("[data-delid]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const delId = btn.dataset.delid;
        state.savedProfiles = normalizeProfiles(state.savedProfiles.filter((x) => x.id !== delId));
        if (!state.savedProfiles.length) {
          state.rawChart = null;
          state.analysis = null;
          resetFormToEmpty();
          persistProfiles();
          switchScreen("form");
        } else {
          if (state.editingId === delId || state.currentInput.id === delId) {
            const fav = getFavoriteProfile();
            state.editingId = fav.id;
            applyInputToForm(fav);
            recomputeAll();
          }
          persistProfiles();
        }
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
    state.currentInput = { ...inp };
    state.cityConfirmed = Boolean(inp.locationName);
    showFormError(null);
    document.getElementById("saveProfileBtn").textContent = state.editingId
      ? "Actualizar carta guardada"
      : "Guardar en Mis Cartas";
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
    const meta = raw.metadata;

    document.getElementById("rawPersonName").textContent = meta.fullName;
    document.getElementById("anaPersonName").textContent = meta.fullName;

    document.getElementById("rawMetaLine").textContent = `${fmtSlashDate(meta.birthDate)} · ${
      meta.unknownTime ? "Hora desconocida" : `${meta.effectiveLocalTime} hs`
    } (${meta.utcOffset})`;
    document.getElementById("rawLocLine").textContent = meta.unknownTime
      ? meta.locationName
      : `${meta.locationName} · ${meta.houseSystemEs}`;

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
        state.selectedPlanetKey = newKey;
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
            p.mathematicalHouse ? `C.${p.mathematicalHouse}` : "—"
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
          <td class="mono-deg">${a.orb.toFixed(1)}° ${a.movement}</td>
        </tr>`
      )
      .join("");
  }

  function renderPlanetInspector(raw) {
    const box = document.getElementById("planetInspectorBox");
    if (!state.selectedPlanetKey) {
      box.innerHTML = `<div style="color:var(--text-secondary);font-size:13px;">Toca un astro en el astrolabio para iluminar sus vínculos y explorar su significado.</div>`;
      return;
    }
    const p = raw.planets.find((x) => x.key === state.selectedPlanetKey);
    if (!p) return;
    const relAspects = raw.aspects
      .filter((a) => a.point1Key === p.key || a.point2Key === p.key)
      .slice(0, 6)
      .map((a) => `${a.aspectEs} ${a.point1Key === p.key ? a.point2Es : a.point1Es} (${a.orb.toFixed(1)}°)`);

    box.innerHTML = `
      <div class="planet-inspector-head">
        <div style="display:flex;align-items:center;gap:9px;">
          ${window.astroGlyphHtml(p.key, 18, EL_COLOR[p.element])}
          <div>
            <div class="planet-inspector-title">${p.nameEs} en ${p.signEs}${p.mathematicalHouse ? ` · Casa ${p.mathematicalHouse}` : ""}</div>
            <div class="mono-deg">${p.formatted}</div>
          </div>
        </div>
        <button type="button" class="jump-btn" id="jumpToPlanetAnaBtn">Leer →</button>
      </div>
      <div style="margin-top:6px;font-size:12px;color:var(--text-secondary);">
        ${p.retrograde ? "Movimiento retrógrado" : "Movimiento directo"}${
      p.inCuspOrb3Deg && p.nextHouse ? ` · Umbral hacia Casa ${p.nextHouse} (${p.distanceToNextCusp.toFixed(1)}°)` : ""
    }
      </div>
      <div style="margin-top:5px;font-size:12.5px;color:var(--text-body);line-height:1.5;">
        <strong style="color:var(--gold-accent);">Aspectos:</strong> ${relAspects.length ? relAspects.join(" · ") : "Sin aspectos dentro de orbe"}
      </div>
    `;
    document.getElementById("jumpToPlanetAnaBtn").addEventListener("click", () => {
      switchScreen("analysis");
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

  function renderAnalysis() {
    const ana = state.analysis;
    const raw = state.rawChart;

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
                <div class="kicker" style="font-size:8.5px;">ASCENDENTE</div>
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
                <div class="interp-title">${a.title}</div>
                <div class="interp-sub">Orbe ${a.orb.toFixed(1)}° · ${a.movement === "A" ? "Aplicativo" : "Separativo"}</div>
              </div>
            </div>
            <span style="color:var(--gold-accent);">▾</span>
          </button>
          <div class="interp-body">
            <div class="kw-row">${a.keywords.map((kw) => `<span class="kw-chip">${kw}</span>`).join("")}</div>
            <div class="interp-summary">${a.coreSummary}</div>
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
      const results = searchOfflineCities(input.value.trim(), 6);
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
          state.currentInput.locationName = picked.displayName;
          state.currentInput.latitude = picked.latitude;
          state.currentInput.longitude = picked.longitude;
          state.currentInput.timezone = picked.timezone;
          state.cityConfirmed = true;
          showFormError(null);
          dropdown.classList.remove("open");
        });
      });
    });

    document.addEventListener("click", (ev) => {
      if (!ev.target.closest(".field-group")) dropdown.classList.remove("open");
    });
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
    let lat = state.currentInput.latitude;
    let lon = state.currentInput.longitude;
    let tz = state.currentInput.timezone;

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

  function upsertCurrentProfile(validData) {
    const existing = state.editingId ? state.savedProfiles.find((x) => x.id === state.editingId) : null;
    const id = existing ? existing.id : `prof-${Date.now()}`;
    const isFavorite = state.savedProfiles.length === 0 ? true : Boolean(existing?.isFavorite);
    const next = { ...validData, id, isFavorite };
    state.savedProfiles = normalizeProfiles([next, ...state.savedProfiles.filter((x) => x.id !== id)]);
    state.editingId = id;
    state.currentInput = next;
    showNavGuard(null);
    recomputeAll();
    persistProfiles();
    return next;
  }

  function init() {
    loadProfiles();
    setupCityAutocomplete();

    const fav = getFavoriteProfile();
    if (fav) {
      state.editingId = fav.id;
      applyInputToForm(fav);
      recomputeAll();
      renderSavedProfilesDropdown();
      updateNavLockState();
      switchScreen("raw");
    } else {
      resetFormToEmpty();
      renderSavedProfilesDropdown();
      updateNavLockState();
      switchScreen("form");
    }

    window.addEventListener("resize", syncResponsiveRawPanes);

    document.getElementById("savedDropdownTrigger").addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (!state.savedProfiles.length) return;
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
      resetFormToEmpty();
      renderSavedProfilesDropdown();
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

    const minorToggle = document.getElementById("wheelMinorToggle");
    minorToggle.addEventListener("click", () => {
      state.showMinorInWheel = !state.showMinorInWheel;
      minorToggle.classList.toggle("active", state.showMinorInWheel);
      minorToggle.textContent = state.showMinorInWheel ? "Aspectos: Todos" : "Aspectos: Mayores";
      renderRawChart();
    });

    document.getElementById("birthForm").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const valid = readValidatedFormInput();
      if (!valid) return;
      state.selectedPlanetKey = "sun";
      upsertCurrentProfile(valid);
      switchScreen("raw");
    });

    document.getElementById("saveProfileBtn").addEventListener("click", () => {
      const valid = readValidatedFormInput();
      if (!valid) return;
      upsertCurrentProfile(valid);
      const saveBtn = document.getElementById("saveProfileBtn");
      saveBtn.textContent = "Guardada en tu registro";
      setTimeout(() => {
        saveBtn.textContent = "Actualizar carta guardada";
      }, 1500);
    });

    document.getElementById("favoriteQuickBtn").addEventListener("click", () => {
      const favProf = getFavoriteProfile();
      if (!favProf) return;
      state.editingId = favProf.id;
      applyInputToForm(favProf);
      state.selectedPlanetKey = "sun";
      recomputeAll();
      renderSavedProfilesDropdown();
      switchScreen("raw");
    });

    document.getElementById("goToAnalysisBtn").addEventListener("click", () => {
      switchScreen("analysis");
      switchAnaTab("signs");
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

  document.addEventListener("DOMContentLoaded", init);
})();
