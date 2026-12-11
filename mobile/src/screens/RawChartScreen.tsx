import React, { useEffect, useMemo, useState } from "react";
import { Dimensions, Modal, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { AstroGlyph, IconShareArcane } from "../components/AstroGlyphs";
import { formatSlashDateEs } from "../components/DateTimePickerModal";
import { ArcaneCard, OrnamentalDivider } from "../components/MysticChrome";
import { NatalWheelSvg } from "../components/NatalWheelSvg";
import { buildAstrodienstSvg } from "../core/exportAstrodienstSvg";
import { COLORS, ELEMENT_COLORS, ELEMENT_SOFT_COLORS, FONTS, RADIUS } from "../theme/colors";
import { ElementKey, RawChartData } from "../types/astrology";

interface Props {
  rawChart: RawChartData;
  onRequestAnalysis: (planetKey?: string, targetTab?: "signs" | "houses") => void;
  onOpenAiChat?: () => void;
}

type SubTab = "wheel" | "planets" | "houses" | "matrix";
type AspectFilter = "major" | "all" | "tense" | "harmonious" | "conjunction";

export const RawChartScreen: React.FC<Props> = ({ rawChart, onRequestAnalysis, onOpenAiChat }) => {
  const [subTab, setSubTab] = useState<SubTab>("wheel");
  const [selectedPlanetKey, setSelectedPlanetKey] = useState<string | null>(null);
  const [aspectFilter, setAspectFilter] = useState<AspectFilter>("all");
  const [classicModalOpen, setClassicModalOpen] = useState(false);

  const classicSvgXml = useMemo(() => {
    if (!classicModalOpen) return null;
    return buildAstrodienstSvg(rawChart);
  }, [classicModalOpen, rawChart]);

  useEffect(() => {
    setSelectedPlanetKey(null);
  }, [rawChart]);

  const meta = rawChart.metadata;
  const isSolarReturn = rawChart.chartType === "solar_return";
  const isCompositeSR = rawChart.chartType === "solar_return_composite" && Boolean(rawChart.compositeSolarReturn);
  const isSynastryLike =
    (rawChart.chartType === "synastry" || isCompositeSR) && Boolean(rawChart.synastry);
  const isTransits = rawChart.chartType === "transits" && Boolean(rawChart.transits);
  const srInfo = rawChart.solarReturn;
  const synInfo = rawChart.synastry;
  const compSrInfo = rawChart.compositeSolarReturn;
  const trInfo = rawChart.transits;
  const chartTitleLabel = isCompositeSR
    ? `REVOLUCIÓN SOLAR COMPUESTA ${compSrInfo?.targetYear ?? ""}`
    : isSynastryLike
    ? "SINASTRÍA DE PAREJAS"
    : isTransits
    ? "TRÁNSITOS ASTROLÓGICOS"
    : isSolarReturn
    ? `REVOLUCIÓN SOLAR${srInfo ? ` ${srInfo.targetYear}` : ""}`
    : "CARTA NATAL";
  const selectedPlanet = rawChart.planets.find((p) => p.key === selectedPlanetKey) || null;
  const relatedAspects = selectedPlanet
    ? rawChart.aspects
        .filter((a) => a.point1Key === selectedPlanet.key || a.point2Key === selectedPlanet.key)
        .slice(0, 6)
    : [];

  const filteredAspects = useMemo(() => {
    return rawChart.aspects.filter((a) => {
      if (aspectFilter === "major") return a.major;
      if (aspectFilter === "tense") return a.nature === "tense";
      if (aspectFilter === "harmonious") return a.nature === "harmonious";
      if (aspectFilter === "conjunction") return a.nature === "conjunction";
      return true;
    });
  }, [rawChart.aspects, aspectFilter]);

  const totalPoints =
    rawChart.elementTotals.fire +
      rawChart.elementTotals.earth +
      rawChart.elementTotals.air +
      rawChart.elementTotals.water || 1;

  const formattedDate = formatSlashDateEs(meta.birthDate);
  const line1 = `${formattedDate} · ${
    meta.unknownTime ? "Hora desconocida" : `${meta.effectiveLocalTime} hs`
  } (${meta.utcOffset})`;
  const line2 = meta.unknownTime ? meta.locationName : `${meta.locationName} · ${meta.houseSystemEs}`;

  const handleShareChart = async () => {
    const lines = isSynastryLike && synInfo
      ? [
          `✦ ${
            isCompositeSR
              ? `Revolución Solar Compuesta ${compSrInfo?.targetYear ?? ""}`
              : "Sinastría de Parejas"
          }: ${synInfo.personA.metadata.fullName} ✦ ${synInfo.personB.metadata.fullName} · Astro Souvenir`,
          `Interior: ${synInfo.personA.metadata.fullName} (Sol ${synInfo.personA.metadata.sunSignEs} · Luna ${synInfo.personA.metadata.moonSignEs})`,
          `Exterior: ${synInfo.personB.metadata.fullName} (Sol ${synInfo.personB.metadata.sunSignEs} · Luna ${synInfo.personB.metadata.moonSignEs})`,
          `Interaspectos clave: ${synInfo.interAspects.length}`,
        ]
      : [
          `✦ ${isSolarReturn ? `Revolución Solar ${srInfo?.targetYear ?? ""}` : "Carta natal"} de ${meta.fullName} · Astro Souvenir`,
          line1,
          line2,
          `Sol en ${meta.sunSignEs} · Luna en ${meta.moonSignEs}${
            meta.ascendantSignEs ? ` · Ascendente en ${meta.ascendantSignEs}` : ""
          }`,
          "",
          ...rawChart.planets.map((p) => {
            const effHouse = p.inCuspOrb3Deg && p.nextHouse ? p.nextHouse : p.mathematicalHouse;
            return `${p.nameEs}: ${p.formatted}${effHouse ? ` (Casa ${effHouse})` : ""}`;
          }),
        ];
    try {
      await Share.share({ message: lines.join("\n") });
    } catch {
      // Cancelado por el usuario
    }
  };

  const classicSheetAspectRatio = isSynastryLike || isTransits ? 1400 / 1240 : isSolarReturn ? 1120 / 1240 : 1754 / 1240;
  const classicModalNode = (
    <Modal
      visible={classicModalOpen}
      animationType="slide"
      onRequestClose={() => setClassicModalOpen(false)}
    >
      <View style={styles.classicModalWrap}>
        <View style={styles.classicModalBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.classicModalTitle}>
              {isSynastryLike ? "Bi-Rueda Clásica · Vista Astrólogo" : "Lámina de Carta · Vista Astrólogo"}
            </Text>
            <Text style={styles.classicModalSub}>Desliza para ver en detalle o captura pantalla para compartir</Text>
          </View>
          <TouchableOpacity style={styles.classicShareBtn} onPress={handleShareChart}>
            <Text style={styles.classicShareTxt}>Compartir</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.classicCloseBtn} onPress={() => setClassicModalOpen(false)}>
            <Text style={styles.classicCloseTxt}>Cerrar</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={{ flex: 1, backgroundColor: "#FFFFFF" }} contentContainerStyle={{ padding: 8, alignItems: "center" }}>
          {classicSvgXml ? (
            <SvgXml
              xml={classicSvgXml}
              width={Math.min(Dimensions.get("window").width - 16, 720)}
              height={Math.round(Math.min(Dimensions.get("window").width - 16, 720) * classicSheetAspectRatio)}
            />
          ) : null}
        </ScrollView>
      </View>
    </Modal>
  );

  const sunObj = rawChart.planets.find((p) => p.key === "sun");
  const moonObj = rawChart.planets.find((p) => p.key === "moon");
  const acHouse = rawChart.houses[0];

  if (isTransits && trInfo) {
    const nat = trInfo.natalChart;
    const sky = trInfo.skyChart;
    const filteredTrAspects = trInfo.transitAspects.filter((a) => {
      if (aspectFilter === "tense") return a.nature === "tense";
      if (aspectFilter === "harmonious") return a.nature === "harmonious";
      if (aspectFilter === "conjunction") return a.nature === "conjunction";
      return true;
    });

    let selectedTrSummary: { title: string; subtitle: string; contacts: string[] } | null = null;
    if (selectedPlanetKey && (selectedPlanetKey.startsWith("A:") || selectedPlanetKey.startsWith("B:"))) {
      const side = selectedPlanetKey.slice(0, 1);
      const pKey = selectedPlanetKey.slice(2);
      const ownerChart = side === "A" ? nat : sky;
      const pObj = ownerChart.planets.find((x) => x.key === pKey);
      if (pObj) {
        const hits = trInfo.transitAspects
          .filter((a) => (side === "A" ? a.natalPointKey === pKey : a.transitPointKey === pKey))
          .slice(0, 6)
          .map((a) =>
            side === "A"
              ? `${a.transitPointEs} en tránsito ${a.aspectEs} (${a.orb.toFixed(1)}°${a.isPartile ? " · ★ Partil" : ""})`
              : `${a.aspectEs} ${a.natalPointEs} natal (${a.orb.toFixed(1)}°${a.isPartile ? " · ★ Partil" : ""})`
          );
        selectedTrSummary = {
          title:
            side === "A"
              ? `${pObj.nameEs} Natal en ${pObj.signEs}`
              : `${pObj.nameEs}${pObj.displayRetrograde ? " Rx" : ""} en Tránsito en ${pObj.signEs}`,
          subtitle: pObj.formatted,
          contacts: hits,
        };
      }
    }

    return (
      <View style={styles.container}>
        <ArcaneCard style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>TRÁNSITOS ASTROLÓGICOS</Text>
              <Text style={styles.personName}>{nat.metadata.fullName}</Text>
            </View>
            {onOpenAiChat && (
              <TouchableOpacity style={styles.aiSummaryBtn} onPress={onOpenAiChat} activeOpacity={0.82}>
                <Text style={styles.aiSummaryBtnTxt}>✦ Consultar IA</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.metaLine}>
            Cielo {trInfo.isLiveNow ? "del instante" : "del día"}: {formatSlashDateEs(trInfo.targetDate)} · {trInfo.targetTime} hs
          </Text>
          <Text style={styles.metaSubLine}>
            Base Natal: Sol {nat.metadata.sunSignEs} · Luna {nat.metadata.moonSignEs}
            {nat.metadata.ascendantSignEs ? ` · Asc ${nat.metadata.ascendantSignEs}` : ""}
          </Text>
          <Text style={styles.srDetailLine}>
            {trInfo.transitAspects.length} tránsitos activos · {trInfo.harmonyCounts.conjunction} conj. ·{" "}
            {trInfo.harmonyCounts.harmonious} armónicos · {trInfo.harmonyCounts.tense} tensos
          </Text>
        </ArcaneCard>

        <View style={styles.segRow}>
          {(
            [
              ["wheel", "Rueda"],
              ["planets", "Tránsitos"],
              ["houses", "Aspectos"],
              ["matrix", "Elementos"],
            ] as const
          ).map(([key, label]) => (
            <TouchableOpacity
              key={key}
              onPress={() => setSubTab(key)}
              style={[styles.segBtn, subTab === key && styles.segBtnActive]}
            >
              <Text style={[styles.segTxt, subTab === key && styles.segTxtActive]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {subTab === "wheel" && (
          <View style={{ gap: 11 }}>
            <ArcaneCard style={styles.wheelCard}>
              <View style={styles.wheelTopBar}>
                <Text style={styles.wheelTopLbl} numberOfLines={1}>BI-RUEDA NATAL + TRÁNSITOS</Text>
                <View style={styles.wheelTopActions}>
                  <TouchableOpacity
                    onPress={() => setClassicModalOpen(true)}
                    style={[styles.miniToggle, styles.downloadBtn]}
                  >
                    <Text style={[styles.miniToggleTxt, styles.miniToggleTxtActive]}>↓ Descargar</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <NatalWheelSvg
                rawChart={rawChart}
                selectedPlanetKey={selectedPlanetKey}
                onSelectPlanet={(key) => setSelectedPlanetKey((prev) => (prev === key ? null : key))}
                showMinorAspects={true}
              />
            </ArcaneCard>

            {selectedTrSummary ? (
              <ArcaneCard highlighted style={styles.inspectorCard}>
                <Text style={styles.inspectorTitle}>{selectedTrSummary.title}</Text>
                <Text style={styles.mono}>{selectedTrSummary.subtitle}</Text>
                <Text style={[styles.inspectorAspects, { marginTop: 6 }]}>
                  <Text style={{ fontWeight: "700", color: COLORS.goldAccent }}>Activaciones activas: </Text>
                  {selectedTrSummary.contacts.length
                    ? selectedTrSummary.contacts.join("  ·  ")
                    : "Sin aspectos mayores en orbe para esta fecha"}
                </Text>
              </ArcaneCard>
            ) : (
              <ArcaneCard style={styles.inspectorHintCard}>
                <Text style={styles.inspectorHintTxt}>
                  Toca cualquier planeta natal (interior) o en tránsito (exterior) para iluminar sus activaciones activas.
                </Text>
              </ArcaneCard>
            )}
          </View>
        )}

        {subTab === "planets" && (
          <ArcaneCard style={styles.tableCard}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { flex: 1.05 }]}>Tránsito</Text>
              <Text style={[styles.th, { flex: 1.15 }]}>Posición</Text>
              <Text style={[styles.th, { flex: 0.7 }]}>Casa Nat.</Text>
            </View>
            {trInfo.transitsInHouses.map((item) => (
              <View key={item.planetKey} style={styles.tr}>
                <View style={[styles.planetCell, { flex: 1.05 }]}>
                  <AstroGlyph name={item.planetKey} size={13} color="#DECFFF" />
                  <Text style={styles.tdPrimary} numberOfLines={1}>
                    {item.planetEs}
                    {item.retrograde ? " Rx" : ""}
                  </Text>
                </View>
                <Text style={[styles.td, { flex: 1.15 }]} numberOfLines={1}>
                  {item.formatted}
                </Text>
                <Text style={[styles.td, { flex: 0.7, color: COLORS.goldAccent }]} numberOfLines={1}>
                  {item.natalHouse ? `Casa ${item.natalHouse}` : "—"}
                </Text>
              </View>
            ))}
          </ArcaneCard>
        )}

        {subTab === "houses" && (
          <View style={{ gap: 10 }}>
            <View style={styles.filterRow}>
              {(
                [
                  ["all", "Todos"],
                  ["conjunction", "Conjunciones"],
                  ["harmonious", "Armónicos"],
                  ["tense", "Tensos"],
                ] as const
              ).map(([k, lbl]) => (
                <TouchableOpacity
                  key={k}
                  onPress={() => setAspectFilter(k)}
                  style={[styles.filterPill, aspectFilter === k && styles.filterPillActive]}
                >
                  <Text style={[styles.filterPillTxt, aspectFilter === k && styles.filterPillTxtActive]}>{lbl}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <ArcaneCard style={styles.tableCard}>
              <View style={styles.tableHeader}>
                <Text style={[styles.th, { flex: 1.05 }]}>Tránsito</Text>
                <Text style={[styles.th, { flex: 1.0 }]}>Aspecto</Text>
                <Text style={[styles.th, { flex: 1.0 }]}>Natal</Text>
                <Text style={[styles.th, { flex: 0.55 }]}>Orbe</Text>
              </View>
              {filteredTrAspects.map((a) => (
                <View key={a.id} style={styles.tr}>
                  <Text style={[styles.td, { flex: 1.05, color: "#DECFFF" }]} numberOfLines={1}>
                    {a.transitPointEs}
                    {a.transitRetrograde ? " Rx" : ""}
                  </Text>
                  <Text
                    style={[
                      styles.td,
                      {
                        flex: 1.0,
                        fontWeight: "700",
                        color:
                          a.nature === "tense"
                            ? COLORS.fire
                            : a.nature === "harmonious"
                            ? COLORS.water
                            : COLORS.goldBright,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {a.aspectEs}
                  </Text>
                  <Text style={[styles.tdPrimary, { flex: 1.0 }]} numberOfLines={1}>
                    {a.natalPointEs}
                  </Text>
                  <View style={{ flex: 0.75, alignItems: "flex-end", gap: 2 }}>
                    <Text style={styles.mono}>{a.orb.toFixed(1)}°</Text>
                    {a.isPartile && (
                      <View style={styles.partilBadge}>
                        <Text style={styles.partilBadgeTxt}>PARTIL</Text>
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </ArcaneCard>
          </View>
        )}

        {subTab === "matrix" && (
          <ArcaneCard style={styles.tableCard}>
            <View style={{ padding: 13, gap: 8 }}>
              <Text style={styles.kicker}>CIELO ACTUAL VS. BASE NATAL</Text>
              {(["fire", "earth", "air", "water"] as ElementKey[]).map((elKey) => {
                const elLbl = { fire: "Fuego", earth: "Tierra", air: "Aire", water: "Agua" }[elKey];
                return (
                  <View key={elKey} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={[styles.tdPrimary, { color: ELEMENT_COLORS[elKey] }]}>{elLbl}</Text>
                    <Text style={styles.td}>
                      Natal: {nat.elementTotals[elKey]} · Cielo actual: {sky.elementTotals[elKey]}
                    </Text>
                  </View>
                );
              })}
            </View>
          </ArcaneCard>
        )}

        <OrnamentalDivider />

        <ArcaneCard highlighted style={styles.ctaBox}>
          <Text style={styles.ctaTitle}>Desvelar la lectura de tus tránsitos</Text>
          <Text style={styles.ctaDesc}>
            Explora los tránsitos mayores de ciclo, los tránsitos personales del momento y las casas natales activadas.
          </Text>
          <TouchableOpacity style={styles.ctaBtn} onPress={() => onRequestAnalysis(undefined, "signs")} activeOpacity={0.86}>
            <Text style={styles.ctaBtnTxt}>Explorar Tránsitos →</Text>
          </TouchableOpacity>
        </ArcaneCard>
        {classicModalNode}
      </View>
    );
  }

  if (isSynastryLike && synInfo) {
    const pA = synInfo.personA;
    const pB = synInfo.personB;
    const filteredInterAspects = synInfo.interAspects.filter((a) => {
      if (aspectFilter === "tense") return a.nature === "tense";
      if (aspectFilter === "harmonious") return a.nature === "harmonious";
      if (aspectFilter === "conjunction") return a.nature === "conjunction";
      return true;
    });

    let selectedSynSummary: { title: string; subtitle: string; contacts: string[] } | null = null;
    if (selectedPlanetKey && (selectedPlanetKey.startsWith("A:") || selectedPlanetKey.startsWith("B:"))) {
      const side = selectedPlanetKey.slice(0, 1);
      const pKey = selectedPlanetKey.slice(2);
      const ownerChart = side === "A" ? pA : pB;
      const partnerName = side === "A" ? pB.metadata.fullName : pA.metadata.fullName;
      const pObj = ownerChart.planets.find((x) => x.key === pKey);
      if (pObj) {
        const hits = synInfo.interAspects
          .filter((a) => (side === "A" ? a.person1PointKey === pKey : a.person2PointKey === pKey))
          .slice(0, 6)
          .map((a) => {
            const other = side === "A" ? a.person2PointEs : a.person1PointEs;
            return `${a.aspectEs} ${other} de ${partnerName} (${a.orb.toFixed(1)}°)`;
          });
        selectedSynSummary = {
          title: `${pObj.nameEs} de ${ownerChart.metadata.fullName} en ${pObj.signEs}`,
          subtitle: pObj.formatted,
          contacts: hits,
        };
      }
    }

    const elemNames: Record<ElementKey, string> = { fire: "Fuego", earth: "Tierra", air: "Aire", water: "Agua" };

    return (
      <View style={styles.container}>
        <ArcaneCard style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>{chartTitleLabel}</Text>
              <Text style={styles.personName}>
                {pA.metadata.fullName} ✦ {pB.metadata.fullName}
              </Text>
            </View>
            {onOpenAiChat && (
              <TouchableOpacity style={styles.aiSummaryBtn} onPress={onOpenAiChat} activeOpacity={0.82}>
                <Text style={styles.aiSummaryBtnTxt}>✦ Consultar IA</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.metaLine}>
            {isCompositeSR ? `RS ${pA.metadata.fullName}` : pA.metadata.fullName}: Sol {pA.metadata.sunSignEs} · Luna {pA.metadata.moonSignEs}
            {pA.metadata.ascendantSignEs ? ` · Asc ${pA.metadata.ascendantSignEs}` : ""}
          </Text>
          <Text style={styles.metaSubLine}>
            {isCompositeSR ? `RS ${pB.metadata.fullName}` : pB.metadata.fullName}: Sol {pB.metadata.sunSignEs} · Luna {pB.metadata.moonSignEs}
            {pB.metadata.ascendantSignEs ? ` · Asc ${pB.metadata.ascendantSignEs}` : ""}
          </Text>
          <Text style={styles.srDetailLine}>
            {synInfo.interAspects.length} aspectos entre {isCompositeSR ? "revoluciones solares" : "cartas"} ·{" "}
            {synInfo.harmonyCounts.conjunction} conj. · {synInfo.harmonyCounts.harmonious} armónicos ·{" "}
            {synInfo.harmonyCounts.tense} tensos
          </Text>
        </ArcaneCard>

        <View style={styles.segRow}>
          {(
            [
              ["wheel", "Rueda"],
              ["planets", "Planetas"],
              ["houses", "Aspectos"],
              ["matrix", "Elementos"],
            ] as const
          ).map(([key, label]) => (
            <TouchableOpacity
              key={key}
              onPress={() => setSubTab(key)}
              style={[styles.segBtn, subTab === key && styles.segBtnActive]}
            >
              <Text style={[styles.segTxt, subTab === key && styles.segTxtActive]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {subTab === "wheel" && (
          <View style={{ gap: 11 }}>
            <ArcaneCard style={styles.wheelCard}>
              <View style={styles.wheelTopBar}>
                <Text style={styles.wheelTopLbl} numberOfLines={1}>
                  {isCompositeSR ? `BI-RUEDA REVOLUCIÓN SOLAR ${compSrInfo?.targetYear ?? ""}` : "BI-RUEDA DE SINASTRÍA"}
                </Text>
                <View style={styles.wheelTopActions}>
                  <TouchableOpacity
                    onPress={() => setClassicModalOpen(true)}
                    style={[styles.miniToggle, styles.downloadBtn]}
                  >
                    <Text style={[styles.miniToggleTxt, styles.miniToggleTxtActive]}>↓ Descargar</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <NatalWheelSvg
                rawChart={rawChart}
                selectedPlanetKey={selectedPlanetKey}
                onSelectPlanet={(key) => setSelectedPlanetKey((prev) => (prev === key ? null : key))}
                showMinorAspects={false}
              />
            </ArcaneCard>

            {selectedSynSummary ? (
              <ArcaneCard highlighted style={styles.inspectorCard}>
                <Text style={styles.inspectorTitle}>{selectedSynSummary.title}</Text>
                <Text style={styles.mono}>{selectedSynSummary.subtitle}</Text>
                <Text style={[styles.inspectorAspects, { marginTop: 6 }]}>
                  <Text style={{ fontWeight: "700", color: COLORS.goldAccent }}>Contactos con la pareja: </Text>
                  {selectedSynSummary.contacts.length
                    ? selectedSynSummary.contacts.join("  ·  ")
                    : "Sin aspectos mayores dentro de orbe"}
                </Text>
              </ArcaneCard>
            ) : (
              <ArcaneCard style={styles.inspectorHintCard}>
                <Text style={styles.inspectorHintTxt}>
                  Toca cualquier planeta de la rueda interior o exterior para iluminar sus vínculos con la pareja.
                </Text>
              </ArcaneCard>
            )}
          </View>
        )}

        {subTab === "planets" && (
          <ArcaneCard style={styles.tableCard}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { flex: 0.9 }]}>Astro</Text>
              <Text style={[styles.th, { flex: 1.1 }]}>{pA.metadata.fullName}</Text>
              <Text style={[styles.th, { flex: 1.1 }]}>{pB.metadata.fullName}</Text>
            </View>
            {pA.planets
              .filter((p) => p.key !== "true_node")
              .map((pa) => {
                const pb = pB.planets.find((x) => x.key === pa.key);
                return (
                  <View key={pa.key} style={styles.tr}>
                    <View style={[styles.planetCell, { flex: 0.9 }]}>
                      <AstroGlyph name={pa.key} size={13} color={COLORS.goldAccent} />
                      <Text style={styles.tdPrimary} numberOfLines={1}>
                        {pa.nameEs}
                      </Text>
                    </View>
                    <Text style={[styles.td, { flex: 1.1 }]} numberOfLines={1}>
                      {pa.signEs} {pa.degree}°
                    </Text>
                    <Text style={[styles.td, { flex: 1.1, color: "#DECFFF" }]} numberOfLines={1}>
                      {pb ? `${pb.signEs} ${pb.degree}°` : "—"}
                    </Text>
                  </View>
                );
              })}
          </ArcaneCard>
        )}

        {subTab === "houses" && (
          <View style={{ gap: 10 }}>
            <View style={styles.filterRow}>
              {(
                [
                  ["all", "Todos"],
                  ["conjunction", "Conjunciones"],
                  ["harmonious", "Armónicos"],
                  ["tense", "Tensos"],
                ] as const
              ).map(([k, lbl]) => (
                <TouchableOpacity
                  key={k}
                  onPress={() => setAspectFilter(k)}
                  style={[styles.filterPill, aspectFilter === k && styles.filterPillActive]}
                >
                  <Text style={[styles.filterPillTxt, aspectFilter === k && styles.filterPillTxtActive]}>{lbl}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <ArcaneCard style={styles.tableCard}>
              <View style={styles.tableHeader}>
                <Text style={[styles.th, { flex: 1 }]}>{pA.metadata.fullName}</Text>
                <Text style={[styles.th, { flex: 1.05 }]}>Aspecto</Text>
                <Text style={[styles.th, { flex: 1 }]}>{pB.metadata.fullName}</Text>
                <Text style={[styles.th, { flex: 0.55 }]}>Orbe</Text>
              </View>
              {filteredInterAspects.map((a) => (
                <View key={a.id} style={styles.tr}>
                  <Text style={[styles.tdPrimary, { flex: 1 }]} numberOfLines={1}>
                    {a.person1PointEs}
                  </Text>
                  <Text
                    style={[
                      styles.td,
                      {
                        flex: 1.05,
                        fontWeight: "700",
                        color:
                          a.nature === "tense"
                            ? COLORS.fire
                            : a.nature === "harmonious"
                            ? COLORS.water
                            : COLORS.goldBright,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {a.aspectEs}
                  </Text>
                  <Text style={[styles.td, { flex: 1, color: "#DECFFF" }]} numberOfLines={1}>
                    {a.person2PointEs}
                  </Text>
                  <View style={{ flex: 0.75, alignItems: "flex-end", gap: 2 }}>
                    <Text style={styles.mono}>{a.orb.toFixed(1)}°</Text>
                    {a.isPartile && (
                      <View style={styles.partilBadge}>
                        <Text style={styles.partilBadgeTxt}>PARTIL</Text>
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </ArcaneCard>
          </View>
        )}

        {subTab === "matrix" && (
          <ArcaneCard style={styles.tableCard}>
            <View style={{ padding: 13, gap: 10 }}>
              <Text style={styles.kicker}>BALANCE ELEMENTAL COMPARADO</Text>
              {(["fire", "earth", "air", "water"] as ElementKey[]).map((elKey) => (
                <View key={elKey} style={{ gap: 4 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={[styles.tdPrimary, { color: ELEMENT_COLORS[elKey] }]}>{elemNames[elKey]}</Text>
                    <Text style={styles.td}>
                      {pA.metadata.fullName}: {pA.elementTotals[elKey]} · {pB.metadata.fullName}: {pB.elementTotals[elKey]}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </ArcaneCard>
        )}

        <OrnamentalDivider />

        <ArcaneCard highlighted style={styles.ctaBox}>
          <Text style={styles.ctaTitle}>
            {isCompositeSR
              ? `Desvelar el año compartido ${compSrInfo?.targetYear ?? ""}`
              : "Desvelar la lectura de la pareja"}
          </Text>
          <Text style={styles.ctaDesc}>
            {isCompositeSR
              ? "Explora el clima anual compartido, los aspectos entre sus revoluciones solares y el puente con cada carta natal."
              : "Explora la síntesis de afinidad en 6 pilares, los aspectos cruzados jerarquizados, la superposición de casas, Nodos Lunares y Quirón."}
          </Text>
          <TouchableOpacity style={styles.ctaBtn} onPress={() => onRequestAnalysis(undefined, "signs")} activeOpacity={0.86}>
            <Text style={styles.ctaBtnTxt}>
              {isCompositeSR ? "Explorar Rev. Solar Compuesta →" : "Explorar Lectura de Sinastría →"}
            </Text>
          </TouchableOpacity>
        </ArcaneCard>
        {classicModalNode}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Cabecera Ceremonial Resumida */}
      <ArcaneCard style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>{chartTitleLabel}</Text>
            <Text style={styles.personName}>{meta.fullName}</Text>
          </View>
          {onOpenAiChat ? (
            <TouchableOpacity style={styles.aiSummaryBtn} onPress={onOpenAiChat} activeOpacity={0.82}>
              <Text style={styles.aiSummaryBtnTxt}>✦ Consultar IA</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.shareBtn} onPress={handleShareChart} activeOpacity={0.8}>
              <IconShareArcane size={14} color={COLORS.goldBright} />
              <Text style={styles.shareBtnTxt}>Compartir</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.metaLine}>{line1}</Text>
        <Text style={styles.metaSubLine}>{line2}</Text>
        {isSolarReturn && srInfo && (
          <Text style={styles.srDetailLine}>
            Retorno del Sol: {srInfo.srSunFormatted}
            {srInfo.ascInNatalHouse ? ` · Ascendente en Casa ${srInfo.ascInNatalHouse} Natal` : ""}
          </Text>
        )}

        {/* Medallones de Tríada con glifos vectoriales */}
        <View style={styles.triadRow}>
          <View style={styles.triadMedallion}>
            <AstroGlyph name="sun" size={16} color={COLORS.goldBright} />
            <View>
              <Text style={styles.triadLabel}>SOL</Text>
              <Text style={styles.triadVal}>{sunObj?.signEs || meta.sunSignEs}</Text>
            </View>
          </View>
          <View style={styles.triadMedallion}>
            <AstroGlyph name="moon" size={16} color={COLORS.amethyst} />
            <View>
              <Text style={styles.triadLabel}>LUNA{meta.unknownTime ? " ±6.5°" : ""}</Text>
              <Text style={styles.triadVal}>{moonObj?.signEs || meta.moonSignEs}</Text>
            </View>
          </View>
          <View style={styles.triadMedallion}>
            <AstroGlyph name={acHouse ? acHouse.signKey : "aries"} size={16} color={COLORS.goldAccent} />
            <View>
              <Text style={styles.triadLabel}>ASCENDENTE</Text>
              <Text style={styles.triadVal}>{meta.ascendantSignEs || "Sin hora"}</Text>
            </View>
          </View>
        </View>
      </ArcaneCard>

      {meta.unknownTime && (
        <View style={styles.warnBanner}>
          <Text style={styles.warnTitle}>Carta sin hora de nacimiento</Text>
          {meta.warnings.map((w, i) => (
            <Text key={i} style={styles.warnItem}>
              • {w}
            </Text>
          ))}
        </View>
      )}

      {/* Sub-pestañas de la Carta natal */}
      <View style={styles.segRow}>
        {(
          [
            ["wheel", "Rueda"],
            ["planets", "Planetas"],
            ["houses", "Casas"],
            ["matrix", "Elementos"],
          ] as const
        ).map(([key, label]) => (
          <TouchableOpacity
            key={key}
            onPress={() => setSubTab(key)}
            style={[styles.segBtn, subTab === key && styles.segBtnActive]}
          >
            <Text style={[styles.segTxt, subTab === key && styles.segTxtActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 1. Rueda Astrolabio */}
      {subTab === "wheel" && (
        <View style={{ gap: 11 }}>
          <ArcaneCard style={styles.wheelCard}>
            <View style={styles.wheelTopBar}>
              <Text style={styles.wheelTopLbl} numberOfLines={1}>
                {meta.unknownTime ? "Cielo del mediodía" : `Astrolabio · ${meta.houseSystemEs}`}
              </Text>
              <View style={styles.wheelTopActions}>
                <TouchableOpacity
                  onPress={() => setClassicModalOpen(true)}
                  style={[styles.miniToggle, styles.downloadBtn]}
                >
                  <Text style={[styles.miniToggleTxt, styles.miniToggleTxtActive]}>↓ Descargar</Text>
                </TouchableOpacity>
              </View>
            </View>

            <NatalWheelSvg
              rawChart={rawChart}
              selectedPlanetKey={selectedPlanetKey}
              onSelectPlanet={(key) => setSelectedPlanetKey((prev) => (prev === key ? null : key))}
              showMinorAspects={true}
            />
          </ArcaneCard>

          {selectedPlanet ? (
            <ArcaneCard highlighted style={styles.inspectorCard}>
              <View style={styles.inspectorTop}>
                <View style={styles.inspectorLeft}>
                  <View
                    style={[
                      styles.inspectorGlyphBox,
                      {
                        backgroundColor: ELEMENT_SOFT_COLORS[selectedPlanet.element],
                        borderColor: ELEMENT_COLORS[selectedPlanet.element],
                      },
                    ]}
                  >
                    <AstroGlyph name={selectedPlanet.key} size={18} color={ELEMENT_COLORS[selectedPlanet.element]} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inspectorTitle}>
                      {selectedPlanet.nameEs} en {selectedPlanet.signEs}
                      {selectedPlanet.mathematicalHouse
                        ? ` · Casa ${
                            selectedPlanet.inCuspOrb3Deg && selectedPlanet.nextHouse
                              ? selectedPlanet.nextHouse
                              : selectedPlanet.mathematicalHouse
                          }`
                        : ""}
                    </Text>
                    <Text style={styles.mono}>{selectedPlanet.formatted}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.jumpBtn}
                  onPress={() => onRequestAnalysis(selectedPlanet.key, meta.unknownTime ? "signs" : "houses")}
                >
                  <Text style={styles.jumpBtnTxt}>Leer →</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.inspectorSub}>
                {selectedPlanet.retrograde ? "Movimiento retrógrado" : "Movimiento directo"}
                {selectedPlanet.inCuspOrb3Deg && selectedPlanet.nextHouse
                  ? ` · Por regla de cúspide (a ${selectedPlanet.distanceToNextCusp?.toFixed(1)}° de Casa ${selectedPlanet.nextHouse})`
                  : ""}
              </Text>

              <Text style={styles.inspectorAspects}>
                <Text style={{ fontWeight: "700", color: COLORS.goldAccent }}>Aspectos: </Text>
                {relatedAspects.length
                  ? relatedAspects
                      .map((a) => {
                        const other = a.point1Key === selectedPlanet.key ? a.point2Es : a.point1Es;
                        return `${a.aspectEs} ${other} (${a.orb.toFixed(1)}°${a.isPartile ? " · ★ Partil" : ""})`;
                      })
                      .join("  ·  ")
                  : "Sin aspectos mayores dentro de orbe"}
              </Text>
            </ArcaneCard>
          ) : (
            <ArcaneCard style={styles.inspectorHintCard}>
              <Text style={styles.inspectorHintTxt}>
                Toca cualquier planeta en la rueda para inspeccionar su posición y resaltar sus aspectos.
              </Text>
            </ArcaneCard>
          )}
        </View>
      )}

      {/* 2. Posiciones Planetarias */}
      {subTab === "planets" && (
        <ArcaneCard style={styles.tableCard}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, { flex: 1.1 }]}>Astro</Text>
            <Text style={[styles.th, { flex: 1.05 }]}>Signo</Text>
            <Text style={[styles.th, { flex: 1.45 }]}>Grado</Text>
            <Text style={[styles.th, { flex: 0.55 }]}>Casa</Text>
          </View>
          {rawChart.planets.map((p) => (
            <TouchableOpacity
              key={p.key}
              style={styles.tr}
              activeOpacity={0.72}
              onPress={() => onRequestAnalysis(p.key, meta.unknownTime ? "signs" : "houses")}
            >
              <View style={[styles.planetCell, { flex: 1.1 }]}>
                <AstroGlyph name={p.key} size={14} color={ELEMENT_COLORS[p.element]} />
                <Text style={styles.tdPrimary} numberOfLines={1}>
                  {p.nameEs}
                </Text>
              </View>
              <View style={[styles.planetCell, { flex: 1.05 }]}>
                <AstroGlyph name={p.signKey} size={13} color={COLORS.textSecondary} />
                <Text style={styles.td} numberOfLines={1}>
                  {p.signEs}
                </Text>
              </View>
              <Text style={[styles.mono, { flex: 1.45 }]} numberOfLines={1} adjustsFontSizeToFit>
                {p.degree}°{String(p.minute).padStart(2, "0")}'{String(p.second).padStart(2, "0")}"
                {p.displayRetrograde ? " Rx" : ""}
              </Text>
              <Text style={[styles.tdHouse, { flex: 0.65 }]} numberOfLines={1} adjustsFontSizeToFit>
                {p.mathematicalHouse
                  ? `C.${p.inCuspOrb3Deg && p.nextHouse ? p.nextHouse : p.mathematicalHouse}`
                  : "—"}
              </Text>
            </TouchableOpacity>
          ))}
        </ArcaneCard>
      )}

      {/* 3. Cúspides de Casas */}
      {subTab === "houses" && (
        <ArcaneCard style={styles.tableCard}>
          {meta.unknownTime ? (
            <View style={{ padding: 16 }}>
              <Text style={styles.warnTitle}>Casas reservadas a hora exacta</Text>
              <Text style={[styles.warnItem, { marginTop: 6 }]}>
                Ingresa la hora de nacimiento para desplegar las doce casas del cielo.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.tableHeader}>
                <Text style={[styles.th, { flex: 0.95 }]}>Casa</Text>
                <Text style={[styles.th, { flex: 1.2 }]}>Signo</Text>
                <Text style={[styles.th, { flex: 1.05 }]}>Cúspide</Text>
                <Text style={[styles.th, { flex: 0.95 }]}>Regente</Text>
              </View>
              {rawChart.houses.map((h) => {
                const isAngle = h.house === 1 || h.house === 4 || h.house === 7 || h.house === 10;
                return (
                  <View key={h.house} style={[styles.tr, isAngle && styles.angleRow]}>
                    <Text style={[styles.tdPrimary, { flex: 0.95 }, isAngle && { color: COLORS.goldBright }]}>
                      {isAngle ? `${h.house} (${h.label})` : `Casa ${h.house}`}
                    </Text>
                    <View style={[styles.planetCell, { flex: 1.2 }]}>
                      <AstroGlyph name={h.signKey} size={13} color={isAngle ? COLORS.goldAccent : COLORS.textSecondary} />
                      <Text style={styles.td}>{h.signEs}</Text>
                    </View>
                    <Text style={[styles.mono, { flex: 1.05 }]}>{h.formatted}</Text>
                    <Text style={[styles.td, { flex: 0.95 }]}>{h.rulerEs}</Text>
                  </View>
                );
              })}
            </>
          )}
        </ArcaneCard>
      )}

      {/* 4. Elementos, Modalidades y Aspectos */}
      {subTab === "matrix" && (
        <View style={{ gap: 12 }}>
          <ArcaneCard style={styles.barsCard}>
            <Text style={styles.cardSubTitle}>ALQUIMIA DE ELEMENTOS</Text>
            {(
              [
                ["fire", "Fuego"],
                ["earth", "Tierra"],
                ["air", "Aire"],
                ["water", "Agua"],
              ] as [ElementKey, string][]
            ).map(([elKey, elName]) => {
              const count = rawChart.elementTotals[elKey];
              const pct = Math.round((count / totalPoints) * 100);
              return (
                <View key={elKey} style={styles.barRow}>
                  <Text style={[styles.barLabel, { color: ELEMENT_COLORS[elKey] }]}>{elName}</Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${Math.max(4, pct)}%`, backgroundColor: ELEMENT_COLORS[elKey] },
                      ]}
                    />
                  </View>
                  <Text style={styles.barVal}>
                    {count} ({pct}%)
                  </Text>
                </View>
              );
            })}
          </ArcaneCard>

          <ArcaneCard style={styles.tableCard}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { flex: 1 }]}>Elemento</Text>
              <Text style={[styles.th, { flex: 1 }]}>Cardinal</Text>
              <Text style={[styles.th, { flex: 1 }]}>Fijo</Text>
              <Text style={[styles.th, { flex: 1 }]}>Mutable</Text>
            </View>
            {(
              [
                ["fire", "Fuego"],
                ["earth", "Tierra"],
                ["air", "Aire"],
                ["water", "Agua"],
              ] as [ElementKey, string][]
            ).map(([elKey, elName]) => {
              const row = rawChart.elementModalityMatrix[elKey];
              return (
                <View key={elKey} style={styles.tr}>
                  <Text style={[styles.tdPrimary, { flex: 1, color: ELEMENT_COLORS[elKey] }]}>{elName}</Text>
                  <Text style={[styles.td, { flex: 1 }]}>{row.cardinal.count || "—"}</Text>
                  <Text style={[styles.td, { flex: 1 }]}>{row.fixed.count || "—"}</Text>
                  <Text style={[styles.td, { flex: 1 }]}>{row.mutable.count || "—"}</Text>
                </View>
              );
            })}
          </ArcaneCard>

          <View style={styles.filterRow}>
            {(
              [
                ["all", "Todos"],
                ["major", "Mayores"],
                ["tense", "Tensos"],
                ["harmonious", "Armónicos"],
                ["conjunction", "Conjunciones"],
              ] as const
            ).map(([k, lbl]) => (
              <TouchableOpacity
                key={k}
                onPress={() => setAspectFilter(k)}
                style={[styles.filterPill, aspectFilter === k && styles.filterPillActive]}
              >
                <Text style={[styles.filterPillTxt, aspectFilter === k && styles.filterPillTxtActive]}>{lbl}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ArcaneCard style={styles.tableCard}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { flex: 1.1 }]}>Astro 1</Text>
              <Text style={[styles.th, { flex: 1.2 }]}>Aspecto</Text>
              <Text style={[styles.th, { flex: 1.1 }]}>Astro 2</Text>
              <Text style={[styles.th, { flex: 0.85 }]}>Orbe</Text>
            </View>
            {filteredAspects.map((a, idx) => {
              const aspColor =
                a.nature === "tense"
                  ? COLORS.fire
                  : a.nature === "harmonious"
                  ? COLORS.water
                  : a.nature === "conjunction"
                  ? COLORS.goldBright
                  : COLORS.earth;
              return (
                <View key={idx} style={styles.tr}>
                  <Text style={[styles.td, { flex: 1.1 }]}>{a.point1Es}</Text>
                  <Text style={[styles.tdPrimary, { flex: 1.2, color: aspColor }]}>{a.aspectEs}</Text>
                  <Text style={[styles.td, { flex: 1.1 }]}>{a.point2Es}</Text>
                  <View style={{ flex: 0.95, alignItems: "flex-end", gap: 2 }}>
                    <Text style={styles.mono}>
                      {a.orb.toFixed(1)}° {a.movement}
                    </Text>
                    {a.isPartile && (
                      <View style={styles.partilBadge}>
                        <Text style={styles.partilBadgeTxt}>PARTIL</Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </ArcaneCard>
        </View>
      )}

      <OrnamentalDivider />

      <ArcaneCard highlighted style={styles.ctaBox}>
        <Text style={styles.ctaTitle}>
          {isSolarReturn ? `Desvelar tu año solar ${srInfo?.targetYear ?? ""}` : "Desvelar la lectura de tu cielo"}
        </Text>
        <Text style={styles.ctaDesc}>
          {isSolarReturn
            ? "Explora tu Ascendente del año, el foco del Sol y la Luna, los planetas en casas y la comparación con tu carta natal."
            : "Adéntrate en el significado de tus signos, tu ascendente, tus casas y tus aspectos."}
        </Text>
        <TouchableOpacity style={styles.ctaBtn} onPress={() => onRequestAnalysis(undefined, "signs")} activeOpacity={0.86}>
          <Text style={styles.ctaBtnTxt}>
            {isSolarReturn ? "Explorar Lectura Anual →" : "Explorar Interpretación →"}
          </Text>
        </TouchableOpacity>
      </ArcaneCard>

      {classicModalNode}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingBottom: 28, gap: 12 },
  summaryCard: { padding: 15 },
  summaryTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  kicker: { color: COLORS.goldAntique, fontFamily: FONTS.display, fontSize: 9.5, letterSpacing: 2.2 },
  personName: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 22, fontWeight: "700", marginTop: 2 },
  srDetailLine: { color: COLORS.goldAccent, fontFamily: FONTS.body, fontSize: 11.5, fontWeight: "600", marginTop: 4 },
  inspectorHintCard: { paddingHorizontal: 13, paddingVertical: 10 },
  inspectorHintTxt: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12, textAlign: "center" },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.xs,
  },
  shareBtnTxt: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 11.5 },
  aiSummaryBtn: {
    backgroundColor: "#24164A",
    borderWidth: 1,
    borderColor: "rgba(223,190,125,0.68)",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  aiSummaryBtnTxt: {
    color: "#F7E5B8",
    fontFamily: FONTS.display,
    fontSize: 10.8,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  metaLine: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 12.5, marginTop: 6 },
  metaSubLine: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12, marginTop: 2 },
  triadRow: { flexDirection: "row", gap: 7, marginTop: 13 },
  triadMedallion: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(8,6,17,0.75)",
    borderRadius: RADIUS.xs,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  triadLabel: { color: COLORS.goldAntique, fontSize: 8.5, fontWeight: "700", letterSpacing: 1.2 },
  triadVal: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 11.5, fontWeight: "700", marginTop: 1 },
  warnBanner: {
    backgroundColor: COLORS.airSoft,
    borderWidth: 1,
    borderColor: "rgba(221,185,106,0.38)",
    borderRadius: RADIUS.xs,
    padding: 11,
  },
  warnTitle: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 12.5, fontWeight: "700", marginBottom: 3 },
  warnItem: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 12, lineHeight: 17 },
  segRow: {
    flexDirection: "row",
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.xs,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 3,
  },
  segBtn: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: 4 },
  segBtnActive: { backgroundColor: COLORS.goldSoft, borderWidth: 1, borderColor: COLORS.borderGold },
  segTxt: { color: COLORS.textSecondary, fontFamily: FONTS.display, fontSize: 11.5 },
  segTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  wheelCard: { padding: 10, gap: 6 },
  wheelTopBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    paddingHorizontal: 4,
  },
  wheelTopActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  wheelTopLbl: { color: COLORS.goldAntique, fontFamily: FONTS.display, fontSize: 11, letterSpacing: 1 },
  downloadBtn: { borderColor: COLORS.borderGold, backgroundColor: COLORS.goldSoft },
  partilBadge: {
    backgroundColor: "rgba(223, 190, 125, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(223, 190, 125, 0.55)",
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  partilBadgeTxt: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 8.5, fontWeight: "700", letterSpacing: 0.7 },
  classicModalWrap: { flex: 1, backgroundColor: COLORS.bgVoid },
  classicModalBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderGold,
  },
  classicModalTitle: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 13.5, fontWeight: "700" },
  classicModalSub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11, marginTop: 1 },
  classicShareBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
  },
  classicShareTxt: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 11, fontWeight: "700" },
  classicCloseBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  classicCloseTxt: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 11, fontWeight: "700" },
  miniToggle: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  miniToggleActive: { borderColor: COLORS.goldAccent, backgroundColor: COLORS.goldSoft },
  miniToggleTxt: { color: COLORS.textSecondary, fontSize: 10.5 },
  miniToggleTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  inspectorCard: { padding: 13, gap: 7 },
  inspectorTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  inspectorLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  inspectorGlyphBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  inspectorTitle: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 14, fontWeight: "700" },
  jumpBtn: {
    backgroundColor: COLORS.goldAccent,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.xs,
  },
  jumpBtnTxt: { color: COLORS.bgVoid, fontFamily: FONTS.display, fontSize: 11.5, fontWeight: "700" },
  inspectorSub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12 },
  inspectorAspects: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 12, lineHeight: 18 },
  tableCard: { overflow: "hidden" },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "rgba(6,4,12,0.55)",
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  th: { color: COLORS.goldAntique, fontSize: 9.5, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1.2 },
  tr: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(217,183,116,0.08)",
  },
  angleRow: { backgroundColor: "rgba(217,183,116,0.07)" },
  planetCell: { flexDirection: "row", alignItems: "center", gap: 6 },
  tdPrimary: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 12, fontWeight: "600" },
  td: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12 },
  tdHouse: { color: COLORS.goldAccent, fontFamily: FONTS.body, fontSize: 11.5, fontWeight: "700" },
  mono: { color: COLORS.textBody, fontSize: 11, fontFamily: FONTS.mono },
  barsCard: { padding: 13, gap: 9 },
  cardSubTitle: { color: COLORS.goldAntique, fontFamily: FONTS.display, fontSize: 10.5, letterSpacing: 1.8, marginBottom: 2 },
  barRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  barLabel: { width: 52, fontFamily: FONTS.display, fontSize: 12, fontWeight: "700" },
  barTrack: {
    flex: 1,
    height: 7,
    backgroundColor: COLORS.bgInput,
    borderRadius: 99,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(217,183,116,0.14)",
  },
  barFill: { height: "100%", borderRadius: 99 },
  barVal: { width: 58, color: COLORS.textSecondary, fontSize: 11, textAlign: "right" },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  filterPillActive: { borderColor: COLORS.goldAccent, backgroundColor: COLORS.goldSoft },
  filterPillTxt: { color: COLORS.textSecondary, fontFamily: FONTS.display, fontSize: 11 },
  filterPillTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  ctaBox: { padding: 16, alignItems: "center", gap: 6 },
  ctaTitle: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 15.5, fontWeight: "700" },
  ctaDesc: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12.5, textAlign: "center", marginBottom: 6 },
  ctaBtn: {
    width: "100%",
    backgroundColor: COLORS.goldAccent,
    paddingVertical: 13,
    borderRadius: RADIUS.xs,
    alignItems: "center",
  },
  ctaBtnTxt: { color: COLORS.bgVoid, fontFamily: FONTS.display, fontSize: 14, fontWeight: "700", letterSpacing: 0.8 },
});
