import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Svg, { Circle, Defs, G, Line, Path, RadialGradient, Stop, Text as SvgText } from "react-native-svg";
import { SIGNS_META } from "../core/ephemeris";
import { COLORS, ELEMENT_COLORS, FONTS, RADIUS } from "../theme/colors";
import { PlanetPosition, RawChartData } from "../types/astrology";
import { AstroGlyph, InlineAstroGlyph } from "./AstroGlyphs";

interface Props {
  rawChart: RawChartData;
  selectedPlanetKey: string | null;
  onSelectPlanet: (planetKey: string | null) => void;
  showMinorAspects?: boolean;
}

const SIZE = 620;
const CX = 310;
const CY = 310;
const R_BEZEL = 282;
const R_OUTER = 272;
const R_ZODIAC_IN = 224;
const R_HOUSE_TICK = 216;
const R_PLANET = 180;
const R_DEG_LABEL = 144;
const R_ASPECT = 117;
const R_CORE = 38;

const ELEMENT_SECTOR_TINT: Record<string, string> = {
  fire: "rgba(217, 107, 82, 0.085)",
  earth: "rgba(110, 166, 135, 0.085)",
  air: "rgba(221, 185, 106, 0.085)",
  water: "rgba(109, 154, 216, 0.095)",
};

// Constelación sutil dentro del disco interior del astrolabio
const STARDUST: [number, number, number][] = [
  [240, 215, 1.1],
  [380, 232, 0.9],
  [218, 345, 1.2],
  [405, 355, 1.0],
  [280, 415, 0.9],
  [355, 195, 1.1],
  [265, 250, 0.8],
  [360, 385, 1.0],
];

function lonToSvgDeg(lon: number, refLeftLon: number): number {
  return (((180 - (lon - refLeftLon)) % 360) + 360) % 360;
}

function polar(cx: number, cy: number, r: number, svgDeg: number): { x: number; y: number } {
  const rad = (svgDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function sectorPath(rOuter: number, rInner: number, lonStart: number, lonEnd: number, refLeftLon: number): string {
  const span = (((lonEnd - lonStart) % 360) + 360) % 360;
  const largeArc = span > 180 ? 1 : 0;
  const a1 = lonToSvgDeg(lonStart, refLeftLon);
  const a2 = lonToSvgDeg(lonEnd, refLeftLon);
  const p1o = polar(CX, CY, rOuter, a1);
  const p2o = polar(CX, CY, rOuter, a2);
  const p2i = polar(CX, CY, rInner, a2);
  const p1i = polar(CX, CY, rInner, a1);
  return [
    `M ${p1o.x.toFixed(2)} ${p1o.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 0 ${p2o.x.toFixed(2)} ${p2o.y.toFixed(2)}`,
    `L ${p2i.x.toFixed(2)} ${p2i.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 1 ${p1i.x.toFixed(2)} ${p1i.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

function diamondPath(cx: number, cy: number, r: number): string {
  return `M ${cx} ${cy - r} L ${cx + r * 0.72} ${cy} L ${cx} ${cy + r} L ${cx - r * 0.72} ${cy} Z`;
}

function resolvePlanetSpread(planets: PlanetPosition[], minSep = 8.0): (PlanetPosition & { dispLon: number })[] {
  const list = planets.map((p) => ({ ...p, dispLon: p.longitude }));
  list.sort((a, b) => a.dispLon - b.dispLon);

  for (let iter = 0; iter < 65; iter++) {
    let moved = false;
    for (let i = 0; i < list.length; i++) {
      const j = (i + 1) % list.length;
      const diff = (((list[j].dispLon - list[i].dispLon) % 360) + 360) % 360;
      if (diff < minSep) {
        const push = (minSep - diff) / 2 + 0.05;
        list[i].dispLon = (list[i].dispLon - push + 360) % 360;
        list[j].dispLon = (list[j].dispLon + push) % 360;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return list;
}

export const NatalWheelSvg: React.FC<Props> = ({
  rawChart,
  selectedPlanetKey,
  onSelectPlanet,
  showMinorAspects = false,
}) => {
  const isSynastryLike =
    (rawChart.chartType === "synastry" || rawChart.chartType === "solar_return_composite") &&
    Boolean(rawChart.synastry);
  const isTransits = rawChart.chartType === "transits" && Boolean(rawChart.transits);
  const isDualRing = isSynastryLike || isTransits;
  const syn = isSynastryLike ? rawChart.synastry : null;
  const trData = isTransits ? rawChart.transits : null;
  const innerChart = isTransits ? trData!.natalChart : syn?.personA || null;
  const outerChart = isTransits ? trData!.skyChart : syn?.personB || null;
  const hasHouses = !rawChart.metadata.unknownTime && rawChart.houses.length === 12;
  const hasOuterHouses = Boolean(
    isSynastryLike && outerChart && !outerChart.metadata.unknownTime && outerChart.houses.length === 12
  );
  const refLeftLon = hasHouses ? rawChart.houses[0].longitude : 0;

  // En Bi-Rueda (Sinastría / RS Compuesta / Tránsitos):
  // Zodíaco compartido EN EL MEDIO (176..212), Carta A adentro (144) y Carta B por encima afuera (244 + casas 268..290)
  const rZodOut = isDualRing ? 212 : R_OUTER;
  const rZodIn = isDualRing ? 176 : R_ZODIAC_IN;
  const rAspectEff = isDualRing ? 84 : R_ASPECT;
  const rCoreEff = isDualRing ? 26 : R_CORE;
  const rOuterHouseIn = 268;
  const rOuterHouseOut = 290;
  const rOuterBezel = isDualRing ? (hasOuterHouses ? rOuterHouseOut + 6 : 276) : R_BEZEL;

  const spreadPlanets = useMemo(() => resolvePlanetSpread(rawChart.planets), [rawChart.planets]);
  const spreadPlanetsA = useMemo(
    () => (innerChart ? resolvePlanetSpread(innerChart.planets.filter((p) => p.key !== "true_node"), 9.5) : []),
    [innerChart]
  );
  const spreadPlanetsB = useMemo(
    () => (outerChart ? resolvePlanetSpread(outerChart.planets.filter((p) => p.key !== "true_node"), 8.5) : []),
    [outerChart]
  );
  const selectedPlanet = useMemo(
    () => (!isDualRing ? rawChart.planets.find((p) => p.key === selectedPlanetKey) || null : null),
    [rawChart.planets, selectedPlanetKey, isDualRing]
  );

  const bodyLonMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of rawChart.planets) map[p.key] = p.longitude;
    return map;
  }, [rawChart.planets]);

  const highlightedHouseSector = useMemo(() => {
    if (isDualRing || !hasHouses || !selectedPlanet || !selectedPlanet.mathematicalHouse) return null;
    const hIdx = selectedPlanet.mathematicalHouse - 1;
    const startLon = rawChart.houses[hIdx].longitude;
    const endLon = rawChart.houses[(hIdx + 1) % 12].longitude;
    return sectorPath(R_ZODIAC_IN, R_CORE, startLon, endLon, refLeftLon);
  }, [isDualRing, hasHouses, selectedPlanet, rawChart.houses, refLeftLon]);

  // Preparamos todas las cuerdas de aspectos (Bi-Rueda en Sinastría/RS Compuesta/Tránsitos o Anillo Único en Natal/RS)
  const aspectChords = useMemo(() => {
    if (isTransits && trData) {
      const lonNat: Record<string, number> = {};
      const lonTr: Record<string, number> = {};
      for (const p of trData.natalChart.planets) lonNat[p.key] = p.longitude;
      for (const p of trData.skyChart.planets) lonTr[p.key] = p.longitude;
      if (trData.natalChart.houses.length === 12) {
        lonNat.ac = trData.natalChart.houses[0].longitude;
        lonNat.mc = trData.natalChart.houses[9].longitude;
      }

      return trData.transitAspects
        .slice(0, 40)
        .filter((asp) => lonNat[asp.natalPointKey] !== undefined && lonTr[asp.transitPointKey] !== undefined)
        .map((asp, idx) => {
          const p1 = polar(CX, CY, rAspectEff - 3, lonToSvgDeg(lonNat[asp.natalPointKey], refLeftLon));
          const p2 = polar(CX, CY, rAspectEff - 3, lonToSvgDeg(lonTr[asp.transitPointKey], refLeftLon));
          let stroke = COLORS.water;
          if (asp.nature === "tense") stroke = COLORS.fire;
          else if (asp.nature === "conjunction") stroke = COLORS.goldBright;
          const isSelectedLine = Boolean(
            selectedPlanetKey &&
              (selectedPlanetKey === `A:${asp.natalPointKey}` || selectedPlanetKey === `B:${asp.transitPointKey}`)
          );
          return { asp: { nature: asp.nature, timeSensitive: false }, idx, p1, p2, stroke, isSelectedLine };
        });
    }

    if (isSynastryLike && syn) {
      const lonA: Record<string, number> = {};
      const lonB: Record<string, number> = {};
      for (const p of syn.personA.planets) lonA[p.key] = p.longitude;
      for (const p of syn.personB.planets) lonB[p.key] = p.longitude;
      if (syn.personA.houses.length === 12) {
        lonA.ac = syn.personA.houses[0].longitude;
        lonA.mc = syn.personA.houses[9].longitude;
      }
      if (syn.personB.houses.length === 12) {
        lonB.ac = syn.personB.houses[0].longitude;
        lonB.mc = syn.personB.houses[9].longitude;
      }

      return syn.interAspects
        .slice(0, 40)
        .filter((asp) => lonA[asp.person1PointKey] !== undefined && lonB[asp.person2PointKey] !== undefined)
        .map((asp, idx) => {
          const p1 = polar(CX, CY, rAspectEff - 3, lonToSvgDeg(lonA[asp.person1PointKey], refLeftLon));
          const p2 = polar(CX, CY, rAspectEff - 3, lonToSvgDeg(lonB[asp.person2PointKey], refLeftLon));
          let stroke = COLORS.water;
          if (asp.nature === "tense") stroke = COLORS.fire;
          else if (asp.nature === "conjunction") stroke = COLORS.goldBright;
          const isSelectedLine = Boolean(
            selectedPlanetKey &&
              (selectedPlanetKey === `A:${asp.person1PointKey}` || selectedPlanetKey === `B:${asp.person2PointKey}`)
          );
          return { asp: { nature: asp.nature, timeSensitive: false }, idx, p1, p2, stroke, isSelectedLine };
        });
    }

    return rawChart.aspects
      .filter((asp) => {
        if (asp.point2Key === "ac" || asp.point2Key === "mc") return false;
        if (!showMinorAspects && !asp.major) return false;
        return bodyLonMap[asp.point1Key] !== undefined && bodyLonMap[asp.point2Key] !== undefined;
      })
      .map((asp, idx) => {
        const p1 = polar(CX, CY, rAspectEff - 3, lonToSvgDeg(bodyLonMap[asp.point1Key], refLeftLon));
        const p2 = polar(CX, CY, rAspectEff - 3, lonToSvgDeg(bodyLonMap[asp.point2Key], refLeftLon));
        let stroke = COLORS.water;
        if (asp.nature === "tense") stroke = COLORS.fire;
        else if (asp.nature === "conjunction") stroke = COLORS.goldBright;
        else if (asp.nature === "minor") stroke = COLORS.earth;
        const isSelectedLine = Boolean(
          selectedPlanetKey && (asp.point1Key === selectedPlanetKey || asp.point2Key === selectedPlanetKey)
        );
        return { asp, idx, p1, p2, stroke, isSelectedLine };
      });
  }, [isSynastryLike, isTransits, syn, trData, rawChart.aspects, showMinorAspects, bodyLonMap, refLeftLon, selectedPlanetKey, rAspectEff]);

  return (
    <View style={styles.container}>
      <View style={styles.wheelWrap}>
        <Svg viewBox={`0 0 ${SIZE} ${SIZE}`} width="100%" height="100%">
          <Defs>
            <RadialGradient id="astrolabeBg" cx="50%" cy="50%" r="52%">
              <Stop offset="0%" stopColor="#22173E" />
              <Stop offset="56%" stopColor="#120C24" />
              <Stop offset="100%" stopColor="#070510" />
            </RadialGradient>
            <RadialGradient id="innerSanctum" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#2A1D4D" />
              <Stop offset="100%" stopColor="#090614" />
            </RadialGradient>
            <RadialGradient id="planetHalo" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#F4E0B5" stopOpacity="0.45" />
              <Stop offset="100%" stopColor="#D9B774" stopOpacity="0" />
            </RadialGradient>
          </Defs>

          {/* Bisel exterior ornamental de astrolabio */}
          <Circle cx={CX} cy={CY} r={rOuterBezel} fill="none" stroke="rgba(217,183,116,0.28)" strokeWidth={1} strokeDasharray="3,5" />
          <Circle
            cx={CX}
            cy={CY}
            r={isDualRing ? (hasOuterHouses ? rOuterHouseOut : 270) : R_OUTER + 4}
            fill="url(#astrolabeBg)"
            stroke={isDualRing ? "rgba(185,157,246,0.65)" : COLORS.goldAntique}
            strokeWidth={1.55}
            strokeOpacity={0.78}
          />
          {hasOuterHouses && (
            <Circle cx={CX} cy={CY} r={rOuterHouseIn} fill="none" stroke="rgba(185,157,246,0.34)" strokeWidth={1} />
          )}

          {/* Polvo estelar sutil en el cielo interior */}
          <G>
            {STARDUST.map(([sx, sy, sr], idx) => (
              <Circle key={`sd-${idx}`} cx={sx} cy={sy} r={sr} fill={COLORS.goldBright} opacity={0.28} />
            ))}
          </G>

          {/* 1. Anillo Zodiacal (exterior en carta única; EN EL MEDIO en Bi-Rueda) */}
          <G>
            {SIGNS_META.map((s, idx) => {
              const lon0 = idx * 30;
              const lon1 = lon0 + 30;
              const midSvg = lonToSvgDeg(lon0 + 15, refLeftLon);
              const pGlyph = polar(CX, CY, (rZodOut + rZodIn) / 2, midSvg);
              const pCuspStar = polar(CX, CY, rZodOut + 4, lonToSvgDeg(lon0, refLeftLon));

              const ticks = [];
              for (let deg = 0; deg < 30; deg += 2) {
                const a = lonToSvgDeg(lon0 + deg, refLeftLon);
                const isMajor = deg === 0;
                const isTen = deg % 10 === 0;
                const isFive = deg % 5 === 0;
                const tLen = isMajor ? 9 : isTen ? 6.5 : isFive ? 4 : 2;
                const pIn = polar(CX, CY, rZodIn, a);
                const pOut = polar(CX, CY, rZodIn + tLen, a);
                ticks.push(
                  <Line
                    key={`t-${idx}-${deg}`}
                    x1={pIn.x}
                    y1={pIn.y}
                    x2={pOut.x}
                    y2={pOut.y}
                    stroke={isMajor ? COLORS.goldAntique : isFive ? "rgba(217,183,116,0.45)" : "rgba(168,155,184,0.22)"}
                    strokeWidth={isMajor ? 1.15 : 0.7}
                  />
                );
                if (isDualRing) {
                  const po1 = polar(CX, CY, rZodOut, a);
                  const po2 = polar(CX, CY, rZodOut - tLen * 0.85, a);
                  ticks.push(
                    <Line
                      key={`to-${idx}-${deg}`}
                      x1={po1.x}
                      y1={po1.y}
                      x2={po2.x}
                      y2={po2.y}
                      stroke={isMajor ? "#B99DF6" : isFive ? "rgba(185,157,246,0.45)" : "rgba(185,157,246,0.2)"}
                      strokeWidth={isMajor ? 1.05 : 0.65}
                    />
                  );
                }
              }

              return (
                <G key={s.key}>
                  <Path
                    d={sectorPath(rZodOut, rZodIn, lon0, lon1, refLeftLon)}
                    fill={ELEMENT_SECTOR_TINT[s.element]}
                    stroke="rgba(217,183,116,0.34)"
                    strokeWidth={0.95}
                  />
                  {ticks}
                  {!isDualRing && (
                    <Path d={diamondPath(pCuspStar.x, pCuspStar.y, 2.8)} fill={COLORS.goldAntique} opacity={0.8} />
                  )}
                  <InlineAstroGlyph
                    name={s.key}
                    cx={pGlyph.x}
                    cy={pGlyph.y}
                    size={isDualRing ? 17.5 : 21}
                    color={ELEMENT_COLORS[s.element]}
                    strokeWidth={1.75}
                  />
                </G>
              );
            })}
          </G>

          {/* Resaltado suave de la casa del planeta seleccionado */}
          {highlightedHouseSector && (
            <Path d={highlightedHouseSector} fill="rgba(217,183,116,0.095)" stroke="none" />
          )}

          {/* Anillos orbitales de latón fino */}
          <Circle cx={CX} cy={CY} r={rZodOut} fill="none" stroke={COLORS.goldAntique} strokeWidth={1.2} strokeOpacity={0.72} />
          <Circle cx={CX} cy={CY} r={rZodIn} fill="none" stroke={COLORS.goldAntique} strokeWidth={1.2} strokeOpacity={0.72} />
          {isDualRing ? (
            <>
              <Circle cx={CX} cy={CY} r={244} fill="none" stroke="rgba(185,157,246,0.22)" strokeWidth={0.8} strokeDasharray="2,4" />
              <Circle cx={CX} cy={CY} r={144} fill="none" stroke="rgba(217,183,116,0.22)" strokeWidth={0.8} strokeDasharray="2,4" />
              <Circle cx={CX} cy={CY} r={104} fill="none" stroke="rgba(217,183,116,0.28)" strokeWidth={0.85} />
            </>
          ) : (
            <Circle cx={CX} cy={CY} r={R_PLANET} fill="none" stroke="rgba(217,183,116,0.1)" strokeWidth={0.8} strokeDasharray="2,4" />
          )}
          <Circle cx={CX} cy={CY} r={rAspectEff} fill="rgba(7,5,15,0.78)" stroke="rgba(217,183,116,0.38)" strokeWidth={1.1} />

          {/* 2. Cúspides de Casas (Carta A interior + Carta B exterior en Bi-Rueda) */}
          {hasHouses && (
            <G>
              {rawChart.houses.map((h, i) => {
                const nextH = rawChart.houses[(i + 1) % 12];
                const a = lonToSvgDeg(h.longitude, refLeftLon);
                const isAngle = h.house === 1 || h.house === 4 || h.house === 7 || h.house === 10;
                const pIn = polar(CX, CY, isDualRing ? rAspectEff : rCoreEff, a);
                const pOut = polar(CX, CY, isDualRing ? rZodIn : isAngle ? R_BEZEL + 3 : rZodIn, a);
                const pLabel = polar(CX, CY, R_BEZEL + 16, a);
                const pAngleDiamond = polar(CX, CY, isDualRing ? rZodIn - 2 : R_BEZEL + 2, a);

                const span = (((nextH.longitude - h.longitude) % 360) + 360) % 360;
                const midLon = (h.longitude + span / 2) % 360;
                const pNum = polar(CX, CY, isDualRing ? 94 : rCoreEff + 16, lonToSvgDeg(midLon, refLeftLon));
                const isSelHouse = selectedPlanet?.mathematicalHouse === h.house;

                return (
                  <G key={`h-${h.house}`}>
                    <Line
                      x1={pIn.x}
                      y1={pIn.y}
                      x2={pOut.x}
                      y2={pOut.y}
                      stroke={isAngle ? COLORS.goldAccent : "rgba(217,183,116,0.28)"}
                      strokeWidth={isAngle ? 2.0 : 0.85}
                    />
                    {isAngle && !isDualRing && (
                      <>
                        <Path d={diamondPath(pAngleDiamond.x, pAngleDiamond.y, 4.2)} fill={COLORS.goldBright} />
                        <SvgText
                          x={pLabel.x}
                          y={pLabel.y + 4}
                          fill={COLORS.goldBright}
                          fontSize={12}
                          fontWeight="700"
                          fontFamily={FONTS.display}
                          textAnchor="middle"
                        >
                          {h.label}
                        </SvgText>
                      </>
                    )}
                    {isAngle && isDualRing && (
                      <Path d={diamondPath(pAngleDiamond.x, pAngleDiamond.y, 3.6)} fill={COLORS.goldBright} />
                    )}
                    <SvgText
                      x={pNum.x}
                      y={pNum.y + 3.5}
                      fill={isSelHouse ? COLORS.goldBright : isDualRing ? "#DFBE7D" : "#998BB0"}
                      fontSize={isSelHouse ? 11.5 : 9.5}
                      fontWeight={isSelHouse ? "700" : "600"}
                      fontFamily={FONTS.display}
                      textAnchor="middle"
                    >
                      {h.house}
                    </SvgText>
                  </G>
                );
              })}
            </G>
          )}

          {/* 2B. Casas exteriores de la Persona B (por encima del Zodíaco) */}
          {hasOuterHouses && outerChart && (
            <G>
              {outerChart.houses.map((h, i) => {
                const nextH = outerChart.houses[(i + 1) % 12];
                const a = lonToSvgDeg(h.longitude, refLeftLon);
                const isAngle = h.house === 1 || h.house === 4 || h.house === 7 || h.house === 10;
                const pIn = polar(CX, CY, rZodOut, a);
                const pOut = polar(CX, CY, rOuterHouseOut, a);
                const pDia = polar(CX, CY, rOuterHouseOut + 2, a);
                const pLbl = polar(CX, CY, rOuterHouseOut + 14, a);
                const span = (((nextH.longitude - h.longitude) % 360) + 360) % 360;
                const pNum = polar(CX, CY, (rOuterHouseIn + rOuterHouseOut) / 2, lonToSvgDeg((h.longitude + span / 2) % 360, refLeftLon));

                return (
                  <G key={`hb-${h.house}`}>
                    <Line
                      x1={pIn.x}
                      y1={pIn.y}
                      x2={pOut.x}
                      y2={pOut.y}
                      stroke={isAngle ? "#C5A8FF" : "rgba(185,157,246,0.28)"}
                      strokeWidth={isAngle ? 1.85 : 0.8}
                    />
                    {isAngle && (
                      <>
                        <Path d={diamondPath(pDia.x, pDia.y, 3.6)} fill="#DECFFF" />
                        <SvgText
                          x={pLbl.x}
                          y={pLbl.y + 3.5}
                          fill="#DECFFF"
                          fontSize={10}
                          fontWeight="700"
                          fontFamily={FONTS.display}
                          textAnchor="middle"
                        >
                          {h.label}
                        </SvgText>
                      </>
                    )}
                    <SvgText
                      x={pNum.x}
                      y={pNum.y + 3.5}
                      fill="#C5A8FF"
                      fontSize={9.5}
                      fontWeight="600"
                      fontFamily={FONTS.display}
                      textAnchor="middle"
                    >
                      {h.house}
                    </SvgText>
                  </G>
                );
              })}
            </G>
          )}

          {/* 3A. Capa base de aspectos: TODAS las líneas originales permanecen SIEMPRE visibles */}
          <G>
            {aspectChords.map(({ asp, idx, p1, p2, stroke, isSelectedLine }) => (
              <Line
                key={`asp-base-${idx}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={stroke}
                strokeWidth={1.05}
                strokeOpacity={isSelectedLine ? 0.85 : 0.44}
                strokeDasharray={asp.nature === "minor" || asp.timeSensitive ? "4,3" : undefined}
              />
            ))}
          </G>

          {/* 3B. Capa luminosa superior: ilumina intensamente las líneas del planeta seleccionado */}
          {selectedPlanetKey && (
            <G>
              {aspectChords
                .filter((c) => c.isSelectedLine)
                .map(({ asp, idx, p1, p2, stroke }) => (
                  <G key={`asp-glow-${idx}`}>
                    <Line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={stroke}
                      strokeWidth={5.2}
                      strokeOpacity={0.28}
                      strokeLinecap="round"
                    />
                    <Line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={stroke}
                      strokeWidth={2.25}
                      strokeOpacity={1}
                      strokeDasharray={asp.nature === "minor" || asp.timeSensitive ? "5,3" : undefined}
                      strokeLinecap="round"
                    />
                  </G>
                ))}
            </G>
          )}

          {/* Núcleo central: Rosa celeste de 8 puntas */}
          {hasHouses && !isDualRing && (
            <Circle cx={CX} cy={CY} r={rCoreEff + 26} fill="none" stroke="rgba(217,183,116,0.18)" strokeWidth={0.75} />
          )}
          <Circle cx={CX} cy={CY} r={rCoreEff} fill="url(#innerSanctum)" stroke={COLORS.goldAntique} strokeWidth={1.3} strokeOpacity={0.75} />
          <Circle cx={CX} cy={CY} r={rCoreEff - 5} fill="none" stroke="rgba(217,183,116,0.28)" strokeWidth={0.75} />
          {hasHouses ? (
            <G>
              <Path
                d={`M ${CX} ${CY - (isDualRing ? 13 : 19)} L ${CX + 3} ${CY - 3} L ${CX + (isDualRing ? 13 : 19)} ${CY} L ${CX + 3} ${CY + 3} L ${CX} ${
                  CY + (isDualRing ? 13 : 19)
                } L ${CX - 3} ${CY + 3} L ${CX - (isDualRing ? 13 : 19)} ${CY} L ${CX - 3} ${CY - 3} Z`}
                fill="rgba(217,183,116,0.22)"
                stroke={COLORS.goldAccent}
                strokeWidth={1.1}
              />
              <Circle cx={CX} cy={CY} r={2.5} fill={COLORS.goldBright} />
            </G>
          ) : (
            <SvgText x={CX} y={CY + 3.5} fill={COLORS.goldBright} fontSize={8.5} fontWeight="700" fontFamily={FONTS.display} textAnchor="middle">
              SIN HORA
            </SvgText>
          )}

          {/* 4. Medallones planetarios vectoriales (Bi-Rueda: Carta A interior 144 + Zodíaco medio + Carta B exterior 244) */}
          {isDualRing && innerChart && outerChart ? (
            <G>
              {/* Persona B (Anillo Exterior — POR ENCIMA del Zodíaco — Amatista) */}
              {spreadPlanetsB.map((p) => {
                const keyB = `B:${p.key}`;
                const trueSvg = lonToSvgDeg(p.longitude, refLeftLon);
                const dispSvg = lonToSvgDeg(p.dispLon, refLeftLon);
                const pRim = polar(CX, CY, rZodOut, trueSvg);
                const pGlyph = polar(CX, CY, 244, dispSvg);
                const pDot = polar(CX, CY, rAspectEff - 3, trueSvg);
                const isSel = selectedPlanetKey === keyB;
                return (
                  <G key={keyB} onPress={() => onSelectPlanet(isSel ? null : keyB)}>
                    <Circle cx={pDot.x} cy={pDot.y} r={isSel ? 3.5 : 2.0} fill={isSel ? "#E5D5FF" : "#B99DF6"} />
                    <Line
                      x1={pRim.x}
                      y1={pRim.y}
                      x2={pGlyph.x}
                      y2={pGlyph.y}
                      stroke={isSel ? "#E5D5FF" : "rgba(185,157,246,0.55)"}
                      strokeWidth={isSel ? 1.5 : 0.85}
                    />
                    <Circle
                      cx={pGlyph.x}
                      cy={pGlyph.y}
                      r={13}
                      fill={isSel ? "#35225F" : "#150F2B"}
                      stroke={isSel ? "#E5D5FF" : "#B99DF6"}
                      strokeWidth={isSel ? 2 : 1.2}
                    />
                    <InlineAstroGlyph
                      name={p.key}
                      cx={pGlyph.x}
                      cy={pGlyph.y}
                      size={14}
                      color={isSel ? "#FFFFFF" : "#DECFFF"}
                      strokeWidth={1.7}
                    />
                  </G>
                );
              })}

              {/* Persona A (Anillo Interior — DENTRO del Zodíaco — Oro) */}
              {spreadPlanetsA.map((p) => {
                const keyA = `A:${p.key}`;
                const trueSvg = lonToSvgDeg(p.longitude, refLeftLon);
                const dispSvg = lonToSvgDeg(p.dispLon, refLeftLon);
                const pRim = polar(CX, CY, rZodIn, trueSvg);
                const pGlyph = polar(CX, CY, 144, dispSvg);
                const pDot = polar(CX, CY, rAspectEff - 3, trueSvg);
                const isSel = selectedPlanetKey === keyA;
                return (
                  <G key={keyA} onPress={() => onSelectPlanet(isSel ? null : keyA)}>
                    <Circle cx={pDot.x} cy={pDot.y} r={isSel ? 3.5 : 2.0} fill={isSel ? COLORS.goldBright : COLORS.goldAccent} />
                    <Line
                      x1={pRim.x}
                      y1={pRim.y}
                      x2={pGlyph.x}
                      y2={pGlyph.y}
                      stroke={isSel ? COLORS.goldBright : "rgba(217,183,116,0.55)"}
                      strokeWidth={isSel ? 1.5 : 0.85}
                    />
                    <Circle
                      cx={pGlyph.x}
                      cy={pGlyph.y}
                      r={12.5}
                      fill={isSel ? "#2C1F4A" : "#110C21"}
                      stroke={isSel ? COLORS.goldBright : COLORS.goldAccent}
                      strokeWidth={isSel ? 2 : 1.15}
                    />
                    <InlineAstroGlyph
                      name={p.key}
                      cx={pGlyph.x}
                      cy={pGlyph.y}
                      size={13.5}
                      color={isSel ? COLORS.goldBright : COLORS.textPrimary}
                      strokeWidth={1.7}
                    />
                  </G>
                );
              })}
            </G>
          ) : (
            <G>
              {spreadPlanets.map((p) => {
                const trueSvg = lonToSvgDeg(p.longitude, refLeftLon);
                const dispSvg = lonToSvgDeg(p.dispLon, refLeftLon);

                const pRim = polar(CX, CY, R_ZODIAC_IN, trueSvg);
                const pTick = polar(CX, CY, R_HOUSE_TICK - 2, trueSvg);
                const pGuideEnd = polar(CX, CY, R_PLANET + 15, dispSvg);
                const pGlyph = polar(CX, CY, R_PLANET, dispSvg);
                const pDeg = polar(CX, CY, R_DEG_LABEL, dispSvg);
                const pDot = polar(CX, CY, R_ASPECT - 3, trueSvg);
                const isSel = selectedPlanetKey === p.key;
                const pColor = ELEMENT_COLORS[p.element] || COLORS.goldAccent;

                return (
                  <G key={p.key} onPress={() => onSelectPlanet(isSel ? null : p.key)}>
                    <Circle
                      cx={pDot.x}
                      cy={pDot.y}
                      r={isSel ? 3.8 : 2.3}
                      fill={isSel ? COLORS.goldBright : pColor}
                    />
                    <Path
                      d={`M ${pRim.x.toFixed(1)} ${pRim.y.toFixed(1)} L ${pTick.x.toFixed(1)} ${pTick.y.toFixed(
                        1
                      )} L ${pGuideEnd.x.toFixed(1)} ${pGuideEnd.y.toFixed(1)}`}
                      fill="none"
                      stroke={isSel ? COLORS.goldBright : pColor}
                      strokeWidth={isSel ? 1.8 : 0.9}
                      strokeOpacity={isSel ? 1 : 0.72}
                    />
                    {isSel && <Circle cx={pGlyph.x} cy={pGlyph.y} r={24} fill="url(#planetHalo)" />}
                    <Circle
                      cx={pGlyph.x}
                      cy={pGlyph.y}
                      r={15}
                      fill={isSel ? "#291D4A" : "#110C21"}
                      stroke={isSel ? COLORS.goldBright : pColor}
                      strokeOpacity={isSel ? 1 : 0.65}
                      strokeWidth={isSel ? 2.1 : 1.25}
                    />
                    <InlineAstroGlyph
                      name={p.key}
                      cx={pGlyph.x}
                      cy={pGlyph.y}
                      size={16.5}
                      color={pColor}
                      strokeWidth={isSel ? 2.0 : 1.85}
                    />
                    {p.displayRetrograde && (
                      <SvgText
                        x={pGlyph.x + 12}
                        y={pGlyph.y + 11}
                        fill={COLORS.fire}
                        fontSize={9}
                        fontWeight="700"
                        fontFamily={FONTS.display}
                        textAnchor="middle"
                      >
                        Rx
                      </SvgText>
                    )}
                    <SvgText
                      x={pDeg.x}
                      y={pDeg.y + 3}
                      fill={isSel ? COLORS.goldBright : "#B5A8CA"}
                      fontSize={8.5}
                      fontWeight={isSel ? "700" : "500"}
                      fontFamily={FONTS.display}
                      textAnchor="middle"
                    >
                      {`${p.degree}°${String(p.minute).padStart(2, "0")}'`}
                    </SvgText>
                  </G>
                );
              })}
            </G>
          )}
        </Svg>
      </View>

      {isDualRing && innerChart && outerChart ? (
        <View style={styles.synLegendRow}>
          <View style={styles.synLegendItem}>
            <View style={[styles.synDot, { backgroundColor: COLORS.goldAccent }]} />
            <Text style={styles.synLegendTxt} numberOfLines={1}>
              {isTransits
                ? `Interior: Natal (${innerChart.metadata.fullName})`
                : rawChart.chartType === "solar_return_composite"
                ? `Interior: RS ${innerChart.metadata.fullName}`
                : `Interior: ${innerChart.metadata.fullName}`}
            </Text>
          </View>
          <View style={styles.synLegendItem}>
            <View style={[styles.synDot, { backgroundColor: "#B99DF6" }]} />
            <Text style={styles.synLegendTxt} numberOfLines={1}>
              {isTransits
                ? `Exterior: Tránsitos (${trData!.targetDate} · ${trData!.targetTime} hs)`
                : rawChart.chartType === "solar_return_composite"
                ? `Exterior: RS ${outerChart.metadata.fullName}`
                : `Exterior: ${outerChart.metadata.fullName}`}
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.planetStrip}>
          {rawChart.planets.map((p) => {
            const active = selectedPlanetKey === p.key;
            return (
              <TouchableOpacity
                key={p.key}
                onPress={() => onSelectPlanet(active ? null : p.key)}
                style={[styles.planetChip, active && styles.planetChipActive]}
                activeOpacity={0.78}
              >
                <AstroGlyph
                  name={p.key}
                  size={14}
                  color={active ? COLORS.goldBright : ELEMENT_COLORS[p.element]}
                  strokeWidth={1.75}
                />
                <Text style={[styles.planetChipLabel, active && styles.planetChipLabelActive]}>{p.nameEs}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 10,
  },
  wheelWrap: {
    width: "100%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  planetStrip: {
    paddingHorizontal: 2,
    paddingVertical: 2,
    gap: 7,
  },
  planetChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  planetChipActive: {
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.goldAccent,
  },
  planetChipLabel: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.display,
    fontSize: 11.5,
  },
  planetChipLabelActive: {
    color: COLORS.goldBright,
    fontWeight: "700",
  },
  synLegendRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 4,
  },
  synLegendItem: { flexDirection: "row", alignItems: "center", gap: 6, maxWidth: "46%" },
  synDot: { width: 9, height: 9, borderRadius: 5 },
  synLegendTxt: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11.5, fontWeight: "600" },
});
