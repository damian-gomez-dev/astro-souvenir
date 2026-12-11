/* wheel.js — Astrolabio Celeste Vectorial (24 glifos alquímicos + líneas persistentes con brillo activo) */
(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  const GLYPH_PATHS = {
    aries: ["M 12 20 L 12 10 C 12 6 9 4 6.5 5.5 C 5 6.4 5 8.5 6.5 9.2", "M 12 10 C 12 6 15 4 17.5 5.5 C 19 6.4 19 8.5 17.5 9.2"],
    taurus: ["M 6 4 C 6 8.2 8.7 10.5 12 10.5 C 15.3 10.5 18 8.2 18 4", "M 12 10.5 A 5 5 0 1 0 12 20.5 A 5 5 0 1 0 12 10.5"],
    gemini: ["M 6 5 Q 12 7.5 18 5", "M 6 19 Q 12 16.5 18 19", "M 9.3 6.2 L 9.3 17.8", "M 14.7 6.2 L 14.7 17.8"],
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
    libra: ["M 4.5 18.5 L 19.5 18.5", "M 4.5 14.5 L 8.3 14.5 A 3.9 3.9 0 1 1 15.7 14.5 L 19.5 14.5"],
    scorpio: [
      "M 4.5 6.5 L 4.5 16.2",
      "M 4.5 9 C 4.5 6.5 8.5 6.5 8.5 9 L 8.5 16.2",
      "M 8.5 9 C 8.5 6.5 12.5 6.5 12.5 9 L 12.5 16 C 12.5 18.2 14.5 19 16.8 17.6 L 19.5 15.6",
      "M 17 15.4 L 19.7 15.5 L 18.7 18.1",
    ],
    sagittarius: ["M 6 18 L 18 6", "M 12.5 6 L 18 6 L 18 11.5", "M 8.2 10.5 L 13.5 15.8"],
    capricorn: [
      "M 5 6.5 L 8.2 16.5 L 11.6 7.8 C 12.8 5.5 15.8 6.2 15.4 9.5 L 14.2 15.5",
      "M 14.2 15.5 C 13.8 18.2 16.6 19.8 18.5 17.8 C 20 16.2 18.8 13.4 16.4 13.8 C 14.4 14.1 13.5 16.5 12.2 19.5",
    ],
    aquarius: ["M 4 9.5 L 7.2 6.8 L 10.4 9.5 L 13.6 6.8 L 16.8 9.5 L 20 6.8", "M 4 15.5 L 7.2 12.8 L 10.4 15.5 L 13.6 12.8 L 16.8 15.5 L 20 12.8"],
    pisces: ["M 6.8 5 C 10.2 8.5 10.2 15.5 6.8 19", "M 17.2 5 C 13.8 8.5 13.8 15.5 17.2 19", "M 5.5 12 L 18.5 12"],
    sun: ["M 12 4.5 A 7.5 7.5 0 1 0 12 19.5 A 7.5 7.5 0 1 0 12 4.5", "M 12 11.2 A 0.8 0.8 0 1 0 12 12.8 A 0.8 0.8 0 1 0 12 11.2"],
    moon: ["M 15.8 5.2 A 7.2 7.2 0 1 0 15.8 18.8 A 5.4 5.4 0 1 1 15.8 5.2 Z"],
    mercury: ["M 8.5 4.2 A 3.5 3.5 0 0 0 15.5 4.2", "M 12 7.5 A 3.8 3.8 0 1 0 12 15.1 A 3.8 3.8 0 1 0 12 7.5", "M 12 15.1 L 12 20.5", "M 9 18 L 15 18"],
    venus: ["M 12 4.5 A 4.8 4.8 0 1 0 12 14.1 A 4.8 4.8 0 1 0 12 4.5", "M 12 14.1 L 12 20.5", "M 8.8 17.6 L 15.2 17.6"],
    mars: ["M 9.8 10 A 4.8 4.8 0 1 0 9.8 19.6 A 4.8 4.8 0 1 0 9.8 10", "M 13.3 11.3 L 18.8 5.8", "M 14.2 5.8 L 18.8 5.8 L 18.8 10.4"],
    jupiter: ["M 7.5 9 C 7.5 6.2 10.8 5.5 12 7.4 C 13 9 10.6 12.2 6.8 14.5 L 17.5 14.5", "M 14.2 6.5 L 14.2 19.8"],
    saturn: ["M 7 6.8 L 12.5 6.8", "M 9.5 4.5 L 9.5 17.5", "M 9.5 11.5 C 12.5 8.8 16.2 10.2 15.2 14 C 14.5 16.6 14 18.4 16.5 19.2"],
    uranus: ["M 7 6 L 7 14", "M 17 6 L 17 14", "M 7 10 L 17 10", "M 12 5 L 12 14.8", "M 12 14.8 A 2.6 2.6 0 1 0 12 20 A 2.6 2.6 0 1 0 12 14.8"],
    neptune: ["M 6.5 6.5 C 6.5 12.2 9.2 13.8 12 13.8 C 14.8 13.8 17.5 12.2 17.5 6.5", "M 12 4.8 L 12 20.2", "M 8.8 17.2 L 15.2 17.2"],
    pluto: ["M 12 5 A 2.5 2.5 0 1 0 12 10 A 2.5 2.5 0 1 0 12 5", "M 7.2 9.2 A 4.8 4.8 0 0 0 16.8 9.2", "M 12 14 L 12 20.2", "M 9 17.4 L 15 17.4"],
    true_node: ["M 7.5 16.2 A 2 2 0 1 0 7.5 20.2 A 2 2 0 1 0 7.5 16.2", "M 16.5 16.2 A 2 2 0 1 0 16.5 20.2 A 2 2 0 1 0 16.5 16.2", "M 8.6 16.5 C 5.8 12.5 7.4 6 12 6 C 16.6 6 18.2 12.5 15.4 16.5"],
    chiron: ["M 11.5 14.5 A 3 3 0 1 0 11.5 20.5 A 3 3 0 1 0 11.5 14.5", "M 11.5 14.5 L 11.5 5", "M 16.2 5.8 L 11.5 10.2 L 16.4 13.6"],
  };

  window.astroGlyphHtml = function astroGlyphHtml(name, size = 16, color = "#F4E0B5") {
    const paths = GLYPH_PATHS[name] || GLYPH_PATHS.sun;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="display:inline-block;vertical-align:middle;flex-shrink:0;"><g fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths
      .map((d) => `<path d="${d}"/>`)
      .join("")}</g></svg>`;
  };

  const SIGN_LIST = [
    { key: "aries", el: "fire" },
    { key: "taurus", el: "earth" },
    { key: "gemini", el: "air" },
    { key: "cancer", el: "water" },
    { key: "leo", el: "fire" },
    { key: "virgo", el: "earth" },
    { key: "libra", el: "air" },
    { key: "scorpio", el: "water" },
    { key: "sagittarius", el: "fire" },
    { key: "capricorn", el: "earth" },
    { key: "aquarius", el: "air" },
    { key: "pisces", el: "water" },
  ];

  const EL_COLOR = { fire: "#E0755C", earth: "#74B08E", air: "#E3C072", water: "#75A3E0" };
  const EL_TINT = {
    fire: "rgba(217, 107, 82, 0.085)",
    earth: "rgba(110, 166, 135, 0.085)",
    air: "rgba(221, 185, 106, 0.085)",
    water: "rgba(109, 154, 216, 0.095)",
  };

  function el(tag, attrs = {}, text = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) node.setAttribute(k, String(v));
    }
    if (text !== null) node.textContent = text;
    return node;
  }

  function appendGlyph(parent, name, cx, cy, size, color, strokeWidth = 1.75) {
    const paths = GLYPH_PATHS[name] || GLYPH_PATHS.sun;
    const scale = size / 24;
    const g = el("g", {
      transform: `translate(${(cx - size / 2).toFixed(2)}, ${(cy - size / 2).toFixed(2)}) scale(${scale.toFixed(4)})`,
      fill: "none",
      stroke: color,
      "stroke-width": strokeWidth,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    });
    paths.forEach((d) => g.appendChild(el("path", { d })));
    parent.appendChild(g);
  }

  function lonToSvgDeg(lon, refLeftLon) {
    return ((180 - (lon - refLeftLon)) % 360 + 360) % 360;
  }

  function polar(cx, cy, r, svgDeg) {
    const rad = (svgDeg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function sectorPath(cx, cy, rOuter, rInner, lonStart, lonEnd, refLeftLon) {
    const span = ((lonEnd - lonStart) % 360 + 360) % 360;
    const largeArc = span > 180 ? 1 : 0;
    const a1 = lonToSvgDeg(lonStart, refLeftLon);
    const a2 = lonToSvgDeg(lonEnd, refLeftLon);
    const p1o = polar(cx, cy, rOuter, a1);
    const p2o = polar(cx, cy, rOuter, a2);
    const p2i = polar(cx, cy, rInner, a2);
    const p1i = polar(cx, cy, rInner, a1);
    return [
      `M ${p1o.x.toFixed(2)} ${p1o.y.toFixed(2)}`,
      `A ${rOuter} ${rOuter} 0 ${largeArc} 0 ${p2o.x.toFixed(2)} ${p2o.y.toFixed(2)}`,
      `L ${p2i.x.toFixed(2)} ${p2i.y.toFixed(2)}`,
      `A ${rInner} ${rInner} 0 ${largeArc} 1 ${p1i.x.toFixed(2)} ${p1i.y.toFixed(2)}`,
      "Z",
    ].join(" ");
  }

  function diamondPath(cx, cy, r) {
    return `M ${cx} ${cy - r} L ${cx + r * 0.72} ${cy} L ${cx} ${cy + r} L ${cx - r * 0.72} ${cy} Z`;
  }

  function resolvePlanetAngles(planets, minSepDeg = 8.0) {
    const items = planets.map((p) => ({ ...p, dispLon: p.longitude }));
    items.sort((a, b) => a.dispLon - b.dispLon);
    for (let iter = 0; iter < 65; iter++) {
      let moved = false;
      for (let i = 0; i < items.length; i++) {
        const j = (i + 1) % items.length;
        const diff = ((items[j].dispLon - items[i].dispLon) % 360 + 360) % 360;
        if (diff < minSepDeg) {
          const push = (minSepDeg - diff) / 2 + 0.05;
          items[i].dispLon = (items[i].dispLon - push + 360) % 360;
          items[j].dispLon = (items[j].dispLon + push) % 360;
          moved = true;
        }
      }
      if (!moved) break;
    }
    return items;
  }

  window.renderNatalWheel = function renderNatalWheel(
    container,
    rawChart,
    selectedKey,
    onSelectPlanet,
    showMinor = false
  ) {
    container.innerHTML = "";
    const size = 620;
    const cx = 310;
    const cy = 310;

    const R_BEZEL = 282;
    const R_OUTER = 272;
    const R_ZODIAC_IN = 224;
    const R_HOUSE_TICK = 216;
    const R_PLANET = 180;
    const R_DEG_LABEL = 144;
    const R_ASPECT = 117;
    const R_CORE = 38;

    const isSynastryLike =
      (rawChart.chartType === "synastry" || rawChart.chartType === "solar_return_composite") &&
      Boolean(rawChart.synastry);
    const isTransits = rawChart.chartType === "transits" && Boolean(rawChart.transits);
    const isDualRing = isSynastryLike || isTransits;
    const syn = isSynastryLike ? rawChart.synastry : null;
    const trData = isTransits ? rawChart.transits : null;
    const innerChart = isTransits ? trData.natalChart : syn ? syn.personA : null;
    const outerChart = isTransits ? trData.skyChart : syn ? syn.personB : null;
    const hasHouses = !rawChart.metadata.unknownTime && rawChart.houses.length === 12;
    const hasOuterHouses = Boolean(isSynastryLike && outerChart && !outerChart.metadata.unknownTime && outerChart.houses.length === 12);
    const refLeftLon = hasHouses ? rawChart.houses[0].longitude : 0;
    const selPlanet = !isDualRing ? rawChart.planets.find((p) => p.key === selectedKey) || null : null;

    // En Bi-Rueda (Sinastría / RS Compuesta / Tránsitos):
    // Anillo Zodiacal compartido EN EL MEDIO (176..212), Carta A adentro (144) y Carta B por encima afuera (244 + casas 268..290)
    const rZodOut = isDualRing ? 212 : R_OUTER;
    const rZodIn = isDualRing ? 176 : R_ZODIAC_IN;
    const rAspectEff = isDualRing ? 84 : R_ASPECT;
    const rCoreEff = isDualRing ? 26 : R_CORE;
    const rOuterHouseIn = 268;
    const rOuterHouseOut = 290;
    const rOuterBezel = isDualRing ? (hasOuterHouses ? rOuterHouseOut + 6 : 276) : R_BEZEL;

    const svg = el("svg", { viewBox: `0 0 ${size} ${size}`, class: "natal-wheel-svg", role: "img" });
    const defs = el("defs");

    const bgGrad = el("radialGradient", { id: "astrolabeBg", cx: "50%", cy: "50%", r: "52%" });
    bgGrad.appendChild(el("stop", { offset: "0%", "stop-color": "#22173E" }));
    bgGrad.appendChild(el("stop", { offset: "56%", "stop-color": "#120C24" }));
    bgGrad.appendChild(el("stop", { offset: "100%", "stop-color": "#070510" }));
    defs.appendChild(bgGrad);

    const coreGrad = el("radialGradient", { id: "innerSanctum", cx: "50%", cy: "50%", r: "50%" });
    coreGrad.appendChild(el("stop", { offset: "0%", "stop-color": "#2A1D4D" }));
    coreGrad.appendChild(el("stop", { offset: "100%", "stop-color": "#090614" }));
    defs.appendChild(coreGrad);

    const haloGrad = el("radialGradient", { id: "planetHalo", cx: "50%", cy: "50%", r: "50%" });
    haloGrad.appendChild(el("stop", { offset: "0%", "stop-color": "#F4E0B5", "stop-opacity": "0.45" }));
    haloGrad.appendChild(el("stop", { offset: "100%", "stop-color": "#D9B774", "stop-opacity": "0" }));
    defs.appendChild(haloGrad);

    svg.appendChild(defs);

    svg.appendChild(el("circle", { cx, cy, r: rOuterBezel, fill: "none", stroke: "rgba(217,183,116,0.28)", "stroke-width": 1, "stroke-dasharray": "3,5" }));
    svg.appendChild(el("circle", { cx, cy, r: isDualRing ? (hasOuterHouses ? rOuterHouseOut : 270) : R_OUTER + 4, fill: "url(#astrolabeBg)", stroke: isDualRing ? "rgba(185,157,246,0.65)" : "#C9A25B", "stroke-width": 1.5, "stroke-opacity": 0.78 }));
    if (hasOuterHouses) {
      svg.appendChild(el("circle", { cx, cy, r: rOuterHouseIn, fill: "none", stroke: "rgba(185,157,246,0.34)", "stroke-width": 1 }));
    }

    // Polvo estelar
    [[240, 215, 1.1], [380, 232, 0.9], [218, 345, 1.2], [405, 355, 1.0], [280, 415, 0.9], [355, 195, 1.1]].forEach(([x, y, r]) => {
      svg.appendChild(el("circle", { cx: x, cy: y, r, fill: "#F4E0B5", opacity: 0.28 }));
    });

    // 1. Anillo Zodiacal (exterior en carta única; EN EL MEDIO en Bi-Rueda para separar Carta A interior y Carta B exterior)
    const gZodiac = el("g");
    SIGN_LIST.forEach((s, idx) => {
      const lon0 = idx * 30;
      const lon1 = lon0 + 30;
      gZodiac.appendChild(
        el("path", {
          d: sectorPath(cx, cy, rZodOut, rZodIn, lon0, lon1, refLeftLon),
          fill: EL_TINT[s.el],
          stroke: "rgba(217,183,116,0.34)",
          "stroke-width": 0.95,
        })
      );

      for (let deg = 0; deg < 30; deg += 2) {
        const a = lonToSvgDeg(lon0 + deg, refLeftLon);
        const isMajor = deg === 0;
        const isFive = deg % 5 === 0;
        const tLen = isMajor ? 9 : deg % 10 === 0 ? 6.5 : isFive ? 4 : 2;
        const pIn = polar(cx, cy, rZodIn, a);
        const pOut = polar(cx, cy, rZodIn + tLen, a);
        gZodiac.appendChild(
          el("line", {
            x1: pIn.x,
            y1: pIn.y,
            x2: pOut.x,
            y2: pOut.y,
            stroke: isMajor ? "#C9A25B" : isFive ? "rgba(217,183,116,0.45)" : "rgba(168,155,184,0.22)",
            "stroke-width": isMajor ? 1.15 : 0.7,
          })
        );
        if (isDualRing) {
          const po1 = polar(cx, cy, rZodOut, a);
          const po2 = polar(cx, cy, rZodOut - tLen * 0.85, a);
          gZodiac.appendChild(
            el("line", {
              x1: po1.x,
              y1: po1.y,
              x2: po2.x,
              y2: po2.y,
              stroke: isMajor ? "#B99DF6" : isFive ? "rgba(185,157,246,0.45)" : "rgba(185,157,246,0.2)",
              "stroke-width": isMajor ? 1.05 : 0.65,
            })
          );
        }
      }

      if (!isDualRing) {
        const pStar = polar(cx, cy, rZodOut + 4, lonToSvgDeg(lon0, refLeftLon));
        gZodiac.appendChild(el("path", { d: diamondPath(pStar.x, pStar.y, 2.8), fill: "#C9A25B", opacity: 0.8 }));
      }

      const pGlyph = polar(cx, cy, (rZodOut + rZodIn) / 2, lonToSvgDeg(lon0 + 15, refLeftLon));
      appendGlyph(gZodiac, s.key, pGlyph.x, pGlyph.y, isDualRing ? 17.5 : 21, EL_COLOR[s.el], 1.75);
    });
    svg.appendChild(gZodiac);

    // Resaltado suave de la casa activa
    if (hasHouses && selPlanet && selPlanet.mathematicalHouse) {
      const hIdx = selPlanet.mathematicalHouse - 1;
      const d = sectorPath(cx, cy, rZodIn, rCoreEff, rawChart.houses[hIdx].longitude, rawChart.houses[(hIdx + 1) % 12].longitude, refLeftLon);
      svg.appendChild(el("path", { d, fill: "rgba(217,183,116,0.095)" }));
    }

    svg.appendChild(el("circle", { cx, cy, r: rZodOut, fill: "none", stroke: "#C9A25B", "stroke-width": 1.2, "stroke-opacity": 0.72 }));
    svg.appendChild(el("circle", { cx, cy, r: rZodIn, fill: "none", stroke: "#C9A25B", "stroke-width": 1.2, "stroke-opacity": 0.72 }));
    if (isDualRing) {
      svg.appendChild(el("circle", { cx, cy, r: 244, fill: "none", stroke: "rgba(185,157,246,0.22)", "stroke-width": 0.8, "stroke-dasharray": "2,4" }));
      svg.appendChild(el("circle", { cx, cy, r: 144, fill: "none", stroke: "rgba(217,183,116,0.22)", "stroke-width": 0.8, "stroke-dasharray": "2,4" }));
      svg.appendChild(el("circle", { cx, cy, r: 104, fill: "none", stroke: "rgba(217,183,116,0.28)", "stroke-width": 0.85 }));
    } else {
      svg.appendChild(el("circle", { cx, cy, r: R_PLANET, fill: "none", stroke: "rgba(217,183,116,0.1)", "stroke-width": 0.8, "stroke-dasharray": "2,4" }));
    }
    svg.appendChild(el("circle", { cx, cy, r: rAspectEff, fill: "rgba(7,5,15,0.78)", stroke: "rgba(217,183,116,0.38)", "stroke-width": 1.1 }));

    // 2. Casas y Ejes (Carta A interior + Carta B exterior en Bi-Rueda)
    if (hasHouses) {
      const gHouses = el("g");
      rawChart.houses.forEach((h, i) => {
        const nextH = rawChart.houses[(i + 1) % 12];
        const a = lonToSvgDeg(h.longitude, refLeftLon);
        const isAngle = h.house === 1 || h.house === 4 || h.house === 7 || h.house === 10;
        const pIn = polar(cx, cy, isDualRing ? rAspectEff : rCoreEff, a);
        const pOut = polar(cx, cy, isDualRing ? rZodIn : isAngle ? R_BEZEL + 3 : rZodIn, a);
        gHouses.appendChild(
          el("line", {
            x1: pIn.x,
            y1: pIn.y,
            x2: pOut.x,
            y2: pOut.y,
            stroke: isAngle ? "#D9B774" : "rgba(217,183,116,0.28)",
            "stroke-width": isAngle ? 2.0 : 0.85,
          })
        );
        if (isAngle && !isDualRing) {
          const pDia = polar(cx, cy, R_BEZEL + 2, a);
          gHouses.appendChild(el("path", { d: diamondPath(pDia.x, pDia.y, 4.2), fill: "#F4E0B5" }));
          const pLbl = polar(cx, cy, R_BEZEL + 16, a);
          gHouses.appendChild(
            el("text", { x: pLbl.x, y: pLbl.y, fill: "#F4E0B5", "font-size": 12, "font-weight": 700, "font-family": "Cinzel, serif", "text-anchor": "middle", "dominant-baseline": "central" }, h.label)
          );
        } else if (isAngle && isDualRing) {
          const pDia = polar(cx, cy, rZodIn - 2, a);
          gHouses.appendChild(el("path", { d: diamondPath(pDia.x, pDia.y, 3.6), fill: "#F4E0B5" }));
        }
        const span = ((nextH.longitude - h.longitude) % 360 + 360) % 360;
        const pNum = polar(cx, cy, isDualRing ? 94 : rCoreEff + 16, lonToSvgDeg((h.longitude + span / 2) % 360, refLeftLon));
        const isSelH = selPlanet?.mathematicalHouse === h.house;
        gHouses.appendChild(
          el("text", { x: pNum.x, y: pNum.y, fill: isSelH ? "#F4E0B5" : isDualRing ? "#DFBE7D" : "#998BB0", "font-size": isSelH ? 11.5 : 9.5, "font-weight": isSelH ? 700 : 600, "font-family": "Cinzel, serif", "text-anchor": "middle", "dominant-baseline": "central" }, String(h.house))
        );
      });
      svg.appendChild(gHouses);
    }

    // 2B. Casas exteriores de la Persona B (por encima del anillo zodiacal, igual a la referencia)
    if (hasOuterHouses && outerChart) {
      const gOuterHouses = el("g");
      outerChart.houses.forEach((h, i) => {
        const nextH = outerChart.houses[(i + 1) % 12];
        const a = lonToSvgDeg(h.longitude, refLeftLon);
        const isAngle = h.house === 1 || h.house === 4 || h.house === 7 || h.house === 10;
        const pIn = polar(cx, cy, rZodOut, a);
        const pOut = polar(cx, cy, rOuterHouseOut, a);
        gOuterHouses.appendChild(
          el("line", {
            x1: pIn.x,
            y1: pIn.y,
            x2: pOut.x,
            y2: pOut.y,
            stroke: isAngle ? "#C5A8FF" : "rgba(185,157,246,0.28)",
            "stroke-width": isAngle ? 1.85 : 0.8,
          })
        );
        if (isAngle) {
          const pDia = polar(cx, cy, rOuterHouseOut + 2, a);
          gOuterHouses.appendChild(el("path", { d: diamondPath(pDia.x, pDia.y, 3.6), fill: "#DECFFF" }));
          const pLbl = polar(cx, cy, rOuterHouseOut + 14, a);
          gOuterHouses.appendChild(
            el("text", { x: pLbl.x, y: pLbl.y, fill: "#DECFFF", "font-size": 10, "font-weight": 700, "font-family": "Cinzel, serif", "text-anchor": "middle", "dominant-baseline": "central" }, h.label)
          );
        }
        const span = ((nextH.longitude - h.longitude) % 360 + 360) % 360;
        const pNum = polar(cx, cy, (rOuterHouseIn + rOuterHouseOut) / 2, lonToSvgDeg((h.longitude + span / 2) % 360, refLeftLon));
        gOuterHouses.appendChild(
          el("text", { x: pNum.x, y: pNum.y, fill: "#C5A8FF", "font-size": 9.5, "font-weight": 600, "font-family": "Cinzel, serif", "text-anchor": "middle", "dominant-baseline": "central" }, String(h.house))
        );
      });
      svg.appendChild(gOuterHouses);
    }

    // 3. Cuerdas de Aspectos: TODAS SIEMPRE VISIBLES + capa brillante para el planeta seleccionado
    let chords = [];
    if (isTransits && trData) {
      const lonNat = {};
      const lonTr = {};
      trData.natalChart.planets.forEach((p) => { lonNat[p.key] = p.longitude; });
      trData.skyChart.planets.forEach((p) => { lonTr[p.key] = p.longitude; });
      if (trData.natalChart.houses.length === 12) {
        lonNat.ac = trData.natalChart.houses[0].longitude;
        lonNat.mc = trData.natalChart.houses[9].longitude;
      }
      chords = trData.transitAspects
        .slice(0, 40)
        .map((asp) => {
          const l1 = lonNat[asp.natalPointKey];
          const l2 = lonTr[asp.transitPointKey];
          if (l1 === undefined || l2 === undefined) return null;
          const p1 = polar(cx, cy, rAspectEff - 3, lonToSvgDeg(l1, refLeftLon));
          const p2 = polar(cx, cy, rAspectEff - 3, lonToSvgDeg(l2, refLeftLon));
          let stroke = "#6D9AD8";
          if (asp.nature === "tense") stroke = "#D96B52";
          else if (asp.nature === "conjunction") stroke = "#F4E0B5";
          const isSel = Boolean(
            selectedKey && (selectedKey === `A:${asp.natalPointKey}` || selectedKey === `B:${asp.transitPointKey}`)
          );
          return { asp: { nature: asp.nature, timeSensitive: false }, p1, p2, stroke, isSel };
        })
        .filter(Boolean);
    } else if (isSynastryLike && syn) {
      const lonA = {};
      const lonB = {};
      syn.personA.planets.forEach((p) => { lonA[p.key] = p.longitude; });
      syn.personB.planets.forEach((p) => { lonB[p.key] = p.longitude; });
      if (syn.personA.houses.length === 12) {
        lonA.ac = syn.personA.houses[0].longitude;
        lonA.mc = syn.personA.houses[9].longitude;
      }
      if (syn.personB.houses.length === 12) {
        lonB.ac = syn.personB.houses[0].longitude;
        lonB.mc = syn.personB.houses[9].longitude;
      }
      chords = syn.interAspects
        .slice(0, 40)
        .map((asp) => {
          const l1 = lonA[asp.person1PointKey];
          const l2 = lonB[asp.person2PointKey];
          if (l1 === undefined || l2 === undefined) return null;
          const p1 = polar(cx, cy, rAspectEff - 3, lonToSvgDeg(l1, refLeftLon));
          const p2 = polar(cx, cy, rAspectEff - 3, lonToSvgDeg(l2, refLeftLon));
          let stroke = "#6D9AD8";
          if (asp.nature === "tense") stroke = "#D96B52";
          else if (asp.nature === "conjunction") stroke = "#F4E0B5";
          const isSel = Boolean(
            selectedKey && (selectedKey === `A:${asp.person1PointKey}` || selectedKey === `B:${asp.person2PointKey}`)
          );
          return { asp: { nature: asp.nature, timeSensitive: false }, p1, p2, stroke, isSel };
        })
        .filter(Boolean);
    } else {
      const bodyLonMap = {};
      rawChart.planets.forEach((p) => {
        bodyLonMap[p.key] = p.longitude;
      });
      chords = rawChart.aspects
        .filter((asp) => asp.point2Key !== "ac" && asp.point2Key !== "mc" && (showMinor || asp.major))
        .map((asp) => {
          const lon1 = bodyLonMap[asp.point1Key];
          const lon2 = bodyLonMap[asp.point2Key];
          if (lon1 === undefined || lon2 === undefined) return null;
          const p1 = polar(cx, cy, rAspectEff - 3, lonToSvgDeg(lon1, refLeftLon));
          const p2 = polar(cx, cy, rAspectEff - 3, lonToSvgDeg(lon2, refLeftLon));
          let stroke = "#6D9AD8";
          if (asp.nature === "tense") stroke = "#D96B52";
          else if (asp.nature === "conjunction") stroke = "#F4E0B5";
          else if (asp.nature === "minor") stroke = "#6EA687";
          const isSel = Boolean(selectedKey && (asp.point1Key === selectedKey || asp.point2Key === selectedKey));
          return { asp, p1, p2, stroke, isSel };
        })
        .filter(Boolean);
    }

    const gAspBase = el("g");
    chords.forEach(({ asp, p1, p2, stroke, isSel }) => {
      gAspBase.appendChild(
        el("line", {
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          stroke,
          "stroke-width": 1.05,
          "stroke-opacity": isSel ? 0.85 : 0.44,
          "stroke-dasharray": asp.nature === "minor" || asp.timeSensitive ? "4,3" : null,
        })
      );
    });
    svg.appendChild(gAspBase);

    if (selectedKey) {
      const gAspGlow = el("g");
      chords
        .filter((c) => c.isSel)
        .forEach(({ asp, p1, p2, stroke }) => {
          gAspGlow.appendChild(
            el("line", {
              x1: p1.x,
              y1: p1.y,
              x2: p2.x,
              y2: p2.y,
              stroke,
              "stroke-width": 5.2,
              "stroke-opacity": 0.28,
              "stroke-linecap": "round",
            })
          );
          gAspGlow.appendChild(
            el("line", {
              x1: p1.x,
              y1: p1.y,
              x2: p2.x,
              y2: p2.y,
              stroke,
              "stroke-width": 2.25,
              "stroke-opacity": 1,
              "stroke-linecap": "round",
              "stroke-dasharray": asp.nature === "minor" || asp.timeSensitive ? "5,3" : null,
            })
          );
        });
      svg.appendChild(gAspGlow);
    }

    // Núcleo Rosa Celeste
    if (hasHouses && !isDualRing) {
      svg.appendChild(el("circle", { cx, cy, r: rCoreEff + 26, fill: "none", stroke: "rgba(217,183,116,0.18)", "stroke-width": 0.75 }));
    }
    svg.appendChild(el("circle", { cx, cy, r: rCoreEff, fill: "url(#innerSanctum)", stroke: "#C9A25B", "stroke-width": 1.3, "stroke-opacity": 0.75 }));
    svg.appendChild(el("circle", { cx, cy, r: rCoreEff - 5, fill: "none", stroke: "rgba(217,183,116,0.28)", "stroke-width": 0.75 }));
    if (hasHouses) {
      const roseR = isDualRing ? 13 : 19;
      svg.appendChild(
        el("path", {
          d: `M ${cx} ${cy - roseR} L ${cx + 3} ${cy - 3} L ${cx + roseR} ${cy} L ${cx + 3} ${cy + 3} L ${cx} ${cy + roseR} L ${cx - 3} ${cy + 3} L ${cx - roseR} ${cy} L ${cx - 3} ${cy - 3} Z`,
          fill: "rgba(217,183,116,0.22)",
          stroke: "#D9B774",
          "stroke-width": 1.1,
        })
      );
      svg.appendChild(el("circle", { cx, cy, r: 2.5, fill: "#F4E0B5" }));
    } else {
      svg.appendChild(
        el("text", { x: cx, y: cy, fill: "#F4E0B5", "font-size": 8.5, "font-weight": 700, "font-family": "Cinzel, serif", "text-anchor": "middle", "dominant-baseline": "central" }, "SIN HORA")
      );
    }

    // 4. Medallones Planetarios (Bi-Rueda: Carta A interior 144 + Zodíaco en el medio + Carta B por encima afuera 244)
    const gPlanets = el("g");
    if (isDualRing && innerChart && outerChart) {
      // Carta B (Anillo Exterior — POR ENCIMA del Zodíaco — Amatista)
      const spreadB = resolvePlanetAngles(outerChart.planets.filter((p) => p.key !== "true_node"), 8.5);
      spreadB.forEach((p) => {
        const keyB = `B:${p.key}`;
        const trueSvg = lonToSvgDeg(p.longitude, refLeftLon);
        const dispSvg = lonToSvgDeg(p.dispLon, refLeftLon);
        const pRim = polar(cx, cy, rZodOut, trueSvg);
        const pGlyph = polar(cx, cy, 244, dispSvg);
        const pDot = polar(cx, cy, rAspectEff - 3, trueSvg);
        const isSel = selectedKey === keyB;

        gPlanets.appendChild(el("circle", { cx: pDot.x, cy: pDot.y, r: isSel ? 3.5 : 2.0, fill: isSel ? "#E5D5FF" : "#B99DF6" }));
        gPlanets.appendChild(el("line", { x1: pRim.x, y1: pRim.y, x2: pGlyph.x, y2: pGlyph.y, stroke: isSel ? "#E5D5FF" : "rgba(185,157,246,0.55)", "stroke-width": isSel ? 1.5 : 0.85 }));
        const gNode = el("g", { style: "cursor:pointer;" });
        gNode.appendChild(el("circle", { cx: pGlyph.x, cy: pGlyph.y, r: 13, fill: isSel ? "#35225F" : "#150F2B", stroke: isSel ? "#E5D5FF" : "#B99DF6", "stroke-width": isSel ? 2 : 1.2 }));
        appendGlyph(gNode, p.key, pGlyph.x, pGlyph.y, 14, isSel ? "#FFFFFF" : "#DECFFF", 1.7);
        gNode.addEventListener("click", () => {
          if (typeof onSelectPlanet === "function") onSelectPlanet(isSel ? null : keyB);
        });
        gPlanets.appendChild(gNode);
      });

      // Carta A (Anillo Interior — DENTRO del Zodíaco — Oro)
      const spreadA = resolvePlanetAngles(innerChart.planets.filter((p) => p.key !== "true_node"), 9.5);
      spreadA.forEach((p) => {
        const keyA = `A:${p.key}`;
        const trueSvg = lonToSvgDeg(p.longitude, refLeftLon);
        const dispSvg = lonToSvgDeg(p.dispLon, refLeftLon);
        const pRim = polar(cx, cy, rZodIn, trueSvg);
        const pGlyph = polar(cx, cy, 144, dispSvg);
        const pDot = polar(cx, cy, rAspectEff - 3, trueSvg);
        const isSel = selectedKey === keyA;

        gPlanets.appendChild(el("circle", { cx: pDot.x, cy: pDot.y, r: isSel ? 3.5 : 2.0, fill: isSel ? "#F4E0B5" : "#D9B774" }));
        gPlanets.appendChild(el("line", { x1: pRim.x, y1: pRim.y, x2: pGlyph.x, y2: pGlyph.y, stroke: isSel ? "#F4E0B5" : "rgba(217,183,116,0.55)", "stroke-width": isSel ? 1.5 : 0.85 }));
        const gNode = el("g", { style: "cursor:pointer;" });
        gNode.appendChild(el("circle", { cx: pGlyph.x, cy: pGlyph.y, r: 12.5, fill: isSel ? "#2C1F4A" : "#110C21", stroke: isSel ? "#F4E0B5" : "#D9B774", "stroke-width": isSel ? 2 : 1.15 }));
        appendGlyph(gNode, p.key, pGlyph.x, pGlyph.y, 13.5, isSel ? "#F4E0B5" : "#F2EBD9", 1.7);
        gNode.addEventListener("click", () => {
          if (typeof onSelectPlanet === "function") onSelectPlanet(isSel ? null : keyA);
        });
        gPlanets.appendChild(gNode);
      });
    } else {
      const spreadPlanets = resolvePlanetAngles(rawChart.planets, 8.0);
      spreadPlanets.forEach((p) => {
        const trueSvg = lonToSvgDeg(p.longitude, refLeftLon);
        const dispSvg = lonToSvgDeg(p.dispLon, refLeftLon);
        const pRim = polar(cx, cy, R_ZODIAC_IN, trueSvg);
        const pTick = polar(cx, cy, R_HOUSE_TICK - 2, trueSvg);
        const pGuideEnd = polar(cx, cy, R_PLANET + 15, dispSvg);
        const pGlyph = polar(cx, cy, R_PLANET, dispSvg);
        const pDeg = polar(cx, cy, R_DEG_LABEL, dispSvg);
        const pDot = polar(cx, cy, R_ASPECT - 3, trueSvg);
        const isSel = selectedKey === p.key;
        const pColor = EL_COLOR[p.element] || "#E3C072";

        gPlanets.appendChild(el("circle", { cx: pDot.x, cy: pDot.y, r: isSel ? 3.8 : 2.3, fill: isSel ? "#F6E5BF" : pColor }));
        gPlanets.appendChild(
          el("path", {
            d: `M ${pRim.x.toFixed(1)} ${pRim.y.toFixed(1)} L ${pTick.x.toFixed(1)} ${pTick.y.toFixed(1)} L ${pGuideEnd.x.toFixed(1)} ${pGuideEnd.y.toFixed(1)}`,
            fill: "none",
            stroke: isSel ? "#F6E5BF" : pColor,
            "stroke-width": isSel ? 1.8 : 0.9,
            "stroke-opacity": isSel ? 1 : 0.72,
          })
        );

        const gNode = el("g", { style: "cursor:pointer;" });
        if (isSel) gNode.appendChild(el("circle", { cx: pGlyph.x, cy: pGlyph.y, r: 24, fill: "url(#planetHalo)" }));
        gNode.appendChild(
          el("circle", {
            cx: pGlyph.x,
            cy: pGlyph.y,
            r: 15,
            fill: isSel ? "#291D4A" : "#110C21",
            stroke: isSel ? "#F6E5BF" : pColor,
            "stroke-opacity": isSel ? 1 : 0.65,
            "stroke-width": isSel ? 2.1 : 1.25,
          })
        );
        appendGlyph(gNode, p.key, pGlyph.x, pGlyph.y, 16.5, pColor, isSel ? 2.0 : 1.85);
        if (p.displayRetrograde) {
          gNode.appendChild(el("text", { x: pGlyph.x + 12, y: pGlyph.y + 11, fill: "#D96B52", "font-size": 9, "font-weight": 700, "font-family": "Cinzel, serif", "text-anchor": "middle" }, "Rx"));
        }
        gNode.appendChild(
          el("text", { x: pDeg.x, y: pDeg.y, fill: isSel ? "#F4E0B5" : "#B5A8CA", "font-size": 8.5, "font-weight": isSel ? 700 : 500, "font-family": "Cinzel, serif", "text-anchor": "middle", "dominant-baseline": "central" }, `${p.degree}°${String(p.minute).padStart(2, "0")}'`)
        );
        gNode.addEventListener("click", () => {
          if (typeof onSelectPlanet === "function") onSelectPlanet(isSel ? null : p.key);
        });
        gPlanets.appendChild(gNode);
      });
    }
    svg.appendChild(gPlanets);
    container.appendChild(svg);
  };
})();
