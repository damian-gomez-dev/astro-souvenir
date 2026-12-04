import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { AstroGlyph, IconSearchArcane } from "../components/AstroGlyphs";
import { ArcaneCard, OrnamentalDivider } from "../components/MysticChrome";
import { COLORS, FONTS, RADIUS } from "../theme/colors";
import { BibliographicBlock, ChartAnalysisData, RawChartData } from "../types/astrology";

interface Props {
  rawChart: RawChartData;
  analysis: ChartAnalysisData;
  focusedPlanetKey?: string | null;
  focusedTab?: "signs" | "houses" | null;
}

// Orden solicitado: Signos (con Ascendente) - Casas - Aspectos - Cúspides
type AnaTab = "signs" | "houses" | "aspects" | "cusps";

const CuratedBlockView: React.FC<{ block: BibliographicBlock; isBridge?: boolean }> = ({ block, isBridge }) => (
  <View style={[styles.blockBody, isBridge && styles.bridgeContainer]}>
    {isBridge && (
      <View style={styles.bridgeHeaderPill}>
        <Text style={styles.bridgeHeading}>
          Umbral hacia {block.title} (Casa {block.houseRoman})
        </Text>
      </View>
    )}

    {block.keywords.length > 0 && (
      <View style={styles.kwWrap}>
        {block.keywords.map((kw, i) => (
          <View key={i} style={styles.kwChip}>
            <Text style={styles.kwTxt}>{kw}</Text>
          </View>
        ))}
      </View>
    )}

    <Text style={styles.summaryTxt}>{block.summary}</Text>

    {/* Matices relevantes a la carta del usuario (los irrelevantes ya fueron filtrados en silencio) */}
    {block.matchedConditionals.length > 0 && (
      <View style={styles.condStack}>
        {block.matchedConditionals.map((cn, idx) => (
          <View key={idx} style={styles.condBox}>
            <Text style={styles.condBadge}>✦ {cn.matchReason}</Text>
            <Text style={styles.condTxt}>{cn.text}</Text>
          </View>
        ))}
      </View>
    )}

    {block.light.length > 0 && (
      <View style={[styles.polarityBox, styles.lightBox]}>
        <Text style={[styles.polarityTitle, { color: COLORS.earth }]}>Luz y Potencial</Text>
        {block.light.map((item, i) => (
          <Text key={i} style={styles.bulletTxt}>
            • {item}
          </Text>
        ))}
      </View>
    )}

    {block.shadow.length > 0 && (
      <View style={[styles.polarityBox, styles.shadowBox]}>
        <Text style={[styles.polarityTitle, { color: COLORS.fire }]}>Sombra y Desafío</Text>
        {block.shadow.map((item, i) => (
          <Text key={i} style={styles.bulletTxt}>
            • {item}
          </Text>
        ))}
      </View>
    )}

    {Boolean(block.growthAdvice) && (
      <View style={styles.adviceBox}>
        <Text style={styles.adviceTitle}>Clave de integración</Text>
        <Text style={styles.adviceTxt}>{block.growthAdvice}</Text>
      </View>
    )}
  </View>
);

export const AnalysisScreen: React.FC<Props> = ({ rawChart, analysis, focusedPlanetKey, focusedTab }) => {
  const [anaTab, setAnaTab] = useState<AnaTab>("signs");
  const [openSignKey, setOpenSignKey] = useState<string | null>("__asc__");
  const [openHouseKey, setOpenHouseKey] = useState<string | null>(focusedPlanetKey || "sun");
  const [openAspectId, setOpenAspectId] = useState<string | null>(analysis.aspectsAnalysis[0]?.id || null);
  const [openCuspHouse, setOpenCuspHouse] = useState<number | null>(1);
  const [topicQuery, setTopicQuery] = useState("");

  useEffect(() => {
    if (focusedTab) {
      setAnaTab(focusedTab === "houses" && !analysis.housesAvailable ? "signs" : focusedTab);
    }
    if (focusedPlanetKey) {
      setOpenHouseKey(focusedPlanetKey);
      setOpenSignKey(focusedPlanetKey);
      setTopicQuery("");
    }
  }, [focusedPlanetKey, focusedTab, analysis.housesAvailable]);

  const filteredHousePlacements = useMemo(() => {
    const q = topicQuery.trim().toLowerCase();
    if (!q) return analysis.planetsInHouses;
    return analysis.planetsInHouses.filter((item) => {
      const hay = [
        item.planetEs,
        item.signEs,
        item.heading,
        item.primaryBlock.summary,
        ...item.primaryBlock.keywords,
        ...(item.bridgeBlock ? [item.bridgeBlock.summary, ...item.bridgeBlock.keywords] : []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [analysis.planetsInHouses, topicQuery]);

  return (
    <View style={styles.container}>
      <View style={styles.titleBlock}>
        <Text style={styles.kicker}>LECTURA ASTRAL</Text>
        <Text style={styles.heading}>{rawChart.metadata.fullName}</Text>
      </View>

      {/* Orden exacto: Signos · Casas · Aspectos · Cúspides */}
      <View style={styles.tabsRow}>
        {(
          [
            ["signs", "Signos"],
            ["houses", "Casas"],
            ["aspects", "Aspectos"],
            ["cusps", "Cúspides"],
          ] as const
        ).map(([k, label]) => (
          <TouchableOpacity
            key={k}
            onPress={() => setAnaTab(k)}
            style={[styles.tabPill, anaTab === k && styles.tabPillActive]}
          >
            <Text style={[styles.tabPillTxt, anaTab === k && styles.tabPillTxtActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 1. SIGNOS (con el Ascendente integrado junto a los signos + Interceptados solo si existen) */}
      {anaTab === "signs" && (
        <View style={{ gap: 10 }}>
          {/* Ascendente al inicio de Signos */}
          {analysis.ascendantCard && (
            <ArcaneCard highlighted={openSignKey === "__asc__"} style={styles.card}>
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => setOpenSignKey(openSignKey === "__asc__" ? null : "__asc__")}
                activeOpacity={0.75}
              >
                <View style={[styles.glyphSeal, openSignKey === "__asc__" && styles.glyphSealOpen]}>
                  <AstroGlyph name={analysis.ascendantCard.signKey} size={18} color={COLORS.goldBright} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ascTag}>ASCENDENTE</Text>
                  <Text style={styles.cardTitle}>{analysis.ascendantCard.title}</Text>
                  <Text style={styles.cardSub}>{analysis.ascendantCard.formattedAc}</Text>
                </View>
                <Text style={styles.chevron}>{openSignKey === "__asc__" ? "▴" : "▾"}</Text>
              </TouchableOpacity>

              {openSignKey === "__asc__" && (
                <View style={styles.cardContent}>
                  <View style={styles.kwWrap}>
                    {analysis.ascendantCard.keywords.map((kw, i) => (
                      <View key={i} style={styles.kwChip}>
                        <Text style={styles.kwTxt}>{kw}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.summaryTxt}>{analysis.ascendantCard.summary}</Text>
                  {analysis.ascendantCard.light.length > 0 && (
                    <View style={[styles.polarityBox, styles.lightBox]}>
                      <Text style={[styles.polarityTitle, { color: COLORS.earth }]}>Aprendizajes del camino</Text>
                      {analysis.ascendantCard.light.map((l, i) => (
                        <Text key={i} style={styles.bulletTxt}>
                          • {l}
                        </Text>
                      ))}
                    </View>
                  )}
                  {analysis.ascendantCard.shadow.length > 0 && (
                    <View style={[styles.polarityBox, styles.shadowBox]}>
                      <Text style={[styles.polarityTitle, { color: COLORS.fire }]}>Resistencias y proyecciones</Text>
                      {analysis.ascendantCard.shadow.map((sh, i) => (
                        <Text key={i} style={styles.bulletTxt}>
                          • {sh}
                        </Text>
                      ))}
                    </View>
                  )}
                  {Boolean(analysis.ascendantCard.growthAdvice) && (
                    <View style={styles.adviceBox}>
                      <Text style={styles.adviceTitle}>Integración del Ascendente</Text>
                      <Text style={styles.adviceTxt}>{analysis.ascendantCard.growthAdvice}</Text>
                    </View>
                  )}
                </View>
              )}
            </ArcaneCard>
          )}

          {/* Planetas en Signos */}
          {analysis.planetsInSigns.map((s) => {
            const isOpen = openSignKey === s.planetKey;
            return (
              <ArcaneCard key={s.planetKey} highlighted={isOpen} style={styles.card}>
                <TouchableOpacity
                  style={styles.cardHeader}
                  onPress={() => setOpenSignKey(isOpen ? null : s.planetKey)}
                  activeOpacity={0.75}
                >
                  <View style={[styles.glyphSeal, isOpen && styles.glyphSealOpen]}>
                    <AstroGlyph name={s.planetKey} size={17} color={COLORS.goldBright} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{s.title}</Text>
                    <Text style={styles.cardSub}>{s.formattedPosition}</Text>
                  </View>
                  <Text style={styles.chevron}>{isOpen ? "▴" : "▾"}</Text>
                </TouchableOpacity>

                {isOpen && (
                  <View style={styles.cardContent}>
                    {s.moonUncertaintyNote && (
                      <View style={styles.noTimeCard}>
                        <Text style={styles.noTimeDesc}>{s.moonUncertaintyNote}</Text>
                      </View>
                    )}
                    <View style={styles.kwWrap}>
                      {s.keywords.map((kw, i) => (
                        <View key={i} style={styles.kwChip}>
                          <Text style={styles.kwTxt}>{kw}</Text>
                        </View>
                      ))}
                    </View>
                    <Text style={styles.summaryTxt}>{s.summary}</Text>
                    {s.light.length > 0 && (
                      <View style={[styles.polarityBox, styles.lightBox]}>
                        <Text style={[styles.polarityTitle, { color: COLORS.earth }]}>Luz y Potencial</Text>
                        {s.light.map((l, i) => (
                          <Text key={i} style={styles.bulletTxt}>
                            • {l}
                          </Text>
                        ))}
                      </View>
                    )}
                    {s.shadow.length > 0 && (
                      <View style={[styles.polarityBox, styles.shadowBox]}>
                        <Text style={[styles.polarityTitle, { color: COLORS.fire }]}>Sombra y Desafío</Text>
                        {s.shadow.map((sh, i) => (
                          <Text key={i} style={styles.bulletTxt}>
                            • {sh}
                          </Text>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              </ArcaneCard>
            );
          })}

          {/* Signos Interceptados (solo aparecen si la carta realmente posee intercepciones) */}
          {analysis.interceptedAxesCards.length > 0 && (
            <>
              <OrnamentalDivider label="SIGNOS INTERCEPTADOS" />
              {analysis.interceptedAxesCards.map((ic) => (
                <ArcaneCard key={ic.axisKey} highlighted style={styles.card}>
                  <View style={styles.cardContent}>
                    <Text style={styles.bridgeHeading}>{ic.title}</Text>
                    <Text style={styles.cardSub}>{ic.housesLabel}</Text>
                    <Text style={styles.summaryTxt}>{ic.summary}</Text>
                    {Boolean(ic.growthAdvice) && (
                      <View style={styles.adviceBox}>
                        <Text style={styles.adviceTitle}>Clave de desbloqueo</Text>
                        <Text style={styles.adviceTxt}>{ic.growthAdvice}</Text>
                      </View>
                    )}
                  </View>
                </ArcaneCard>
              ))}
            </>
          )}
        </View>
      )}

      {/* 2. CASAS (con regla fija de 3° Dual/Puente sin controles técnicos) */}
      {anaTab === "houses" && (
        <View style={{ gap: 10 }}>
          {!analysis.housesAvailable ? (
            <View style={styles.noTimeCard}>
              <Text style={styles.noTimeTitle}>Casas reservadas a hora exacta</Text>
              <Text style={styles.noTimeDesc}>
                Al desconocerse la hora de nacimiento no se asignan casas para mantener la precisión de tu lectura.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.searchWrap}>
                <IconSearchArcane size={15} color={COLORS.goldAntique} />
                <TextInput
                  style={styles.searchInput}
                  value={topicQuery}
                  onChangeText={setTopicQuery}
                  placeholder="Buscar tema (vocación, vínculo, hogar, sombra...)"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickJumpRow}>
                {analysis.planetsInHouses.map((it) => {
                  const act = openHouseKey === it.planetKey;
                  return (
                    <TouchableOpacity
                      key={it.planetKey}
                      onPress={() => {
                        setTopicQuery("");
                        setOpenHouseKey(it.planetKey);
                      }}
                      style={[styles.quickJumpChip, act && styles.quickJumpChipActive]}
                    >
                      <AstroGlyph name={it.planetKey} size={13} color={act ? COLORS.goldBright : COLORS.textSecondary} />
                      <Text style={[styles.quickJumpTxt, act && styles.quickJumpTxtActive]}>C.{it.effectiveHouse}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {filteredHousePlacements.map((item) => {
                const isOpen = openHouseKey === item.planetKey || topicQuery.trim().length > 0;
                return (
                  <ArcaneCard key={item.planetKey} highlighted={isOpen} style={styles.card}>
                    <TouchableOpacity
                      style={styles.cardHeader}
                      onPress={() => setOpenHouseKey(isOpen ? null : item.planetKey)}
                      activeOpacity={0.75}
                    >
                      <View style={[styles.glyphSeal, isOpen && styles.glyphSealOpen]}>
                        <AstroGlyph name={item.planetKey} size={17} color={COLORS.goldBright} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>
                          {item.heading}
                          {item.inCuspOrb3Deg ? " · Umbral" : ""}
                        </Text>
                        <Text style={styles.cardSub}>
                          {item.formattedPosition} · {item.signEs}
                        </Text>
                      </View>
                      <Text style={styles.chevron}>{isOpen ? "▴" : "▾"}</Text>
                    </TouchableOpacity>

                    {isOpen && (
                      <View style={styles.cardContent}>
                        {item.cuspBanner && (
                          <View style={styles.cuspNoticeBox}>
                            <Text style={styles.cuspNoticeTxt}>✦ {item.cuspBanner}</Text>
                          </View>
                        )}
                        <CuratedBlockView block={item.primaryBlock} />
                        {item.bridgeBlock && <CuratedBlockView block={item.bridgeBlock} isBridge />}
                      </View>
                    )}
                  </ArcaneCard>
                );
              })}
            </>
          )}
        </View>
      )}

      {/* 3. ASPECTOS */}
      {anaTab === "aspects" && (
        <View style={{ gap: 10 }}>
          {analysis.aspectsAnalysis.length === 0 ? (
            <View style={styles.noTimeCard}>
              <Text style={styles.noTimeDesc}>No se registraron aspectos mayores dentro del orbe.</Text>
            </View>
          ) : (
            analysis.aspectsAnalysis.map((asp) => {
              const isOpen = openAspectId === asp.id;
              const aspColor =
                asp.nature === "tense"
                  ? COLORS.fire
                  : asp.nature === "harmonious"
                  ? COLORS.water
                  : COLORS.goldBright;
              return (
                <ArcaneCard key={asp.id} highlighted={isOpen} style={styles.card}>
                  <TouchableOpacity
                    style={styles.cardHeader}
                    onPress={() => setOpenAspectId(isOpen ? null : asp.id)}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.glyphSeal, isOpen && styles.glyphSealOpen]}>
                      <Text style={[styles.aspGlyphTxt, { color: aspColor }]}>{asp.aspectGlyph}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{asp.title}</Text>
                      <Text style={styles.cardSub}>
                        Orbe {asp.orb.toFixed(1)}° · {asp.movement === "A" ? "Aplicativo" : "Separativo"}
                        {asp.timeSensitive ? " · Sujeto a hora" : ""}
                      </Text>
                    </View>
                    <Text style={styles.chevron}>{isOpen ? "▴" : "▾"}</Text>
                  </TouchableOpacity>

                  {isOpen && (
                    <View style={styles.cardContent}>
                      <View style={styles.kwWrap}>
                        {asp.keywords.map((kw, i) => (
                          <View key={i} style={styles.kwChip}>
                            <Text style={styles.kwTxt}>{kw}</Text>
                          </View>
                        ))}
                      </View>
                      <Text style={styles.summaryTxt}>{asp.coreSummary}</Text>

                      {asp.specificNatureText && (
                        <View style={styles.condBox}>
                          <Text style={styles.condBadge}>✦ Dinámica de {asp.aspectEs}</Text>
                          <Text style={styles.condTxt}>{asp.specificNatureText}</Text>
                        </View>
                      )}

                      {asp.light.length > 0 && (
                        <View style={[styles.polarityBox, styles.lightBox]}>
                          <Text style={[styles.polarityTitle, { color: COLORS.earth }]}>Integración constructiva</Text>
                          {asp.light.map((l, i) => (
                            <Text key={i} style={styles.bulletTxt}>
                              • {l}
                            </Text>
                          ))}
                        </View>
                      )}
                      {asp.shadow.length > 0 && (
                        <View style={[styles.polarityBox, styles.shadowBox]}>
                          <Text style={[styles.polarityTitle, { color: COLORS.fire }]}>Tensiones y riesgos</Text>
                          {asp.shadow.map((sh, i) => (
                            <Text key={i} style={styles.bulletTxt}>
                              • {sh}
                            </Text>
                          ))}
                        </View>
                      )}
                    </View>
                  )}
                </ArcaneCard>
              );
            })
          )}
        </View>
      )}

      {/* 4. CÚSPIDES */}
      {anaTab === "cusps" && (
        <View style={{ gap: 10 }}>
          {!analysis.housesAvailable ? (
            <View style={styles.noTimeCard}>
              <Text style={styles.noTimeTitle}>Cúspides reservadas a hora exacta</Text>
              <Text style={styles.noTimeDesc}>
                Ingresa la hora exacta de nacimiento para interpretar el signo en cada cúspide.
              </Text>
            </View>
          ) : (
            analysis.housesBySignAnalogy.map((h) => {
              const isOpen = openCuspHouse === h.house;
              return (
                <ArcaneCard key={h.house} highlighted={isOpen} style={styles.card}>
                  <TouchableOpacity
                    style={styles.cardHeader}
                    onPress={() => setOpenCuspHouse(isOpen ? null : h.house)}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.glyphSeal, isOpen && styles.glyphSealOpen]}>
                      <AstroGlyph
                        name={rawChart.houses[h.house - 1]?.signKey || "aries"}
                        size={17}
                        color={COLORS.goldBright}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>
                        {h.houseLabel} en {h.signEs}
                      </Text>
                      <Text style={styles.cardSub}>
                        {h.formattedCusp} · Regente: {h.rulerEs}
                      </Text>
                    </View>
                    <Text style={styles.chevron}>{isOpen ? "▴" : "▾"}</Text>
                  </TouchableOpacity>
                  {isOpen && (
                    <View style={styles.cardContent}>
                      <CuratedBlockView block={h.block} />
                    </View>
                  )}
                </ArcaneCard>
              );
            })
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingBottom: 28, gap: 12 },
  titleBlock: { gap: 2 },
  kicker: { color: COLORS.goldAntique, fontFamily: FONTS.display, fontSize: 10, letterSpacing: 2.4 },
  heading: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 22, fontWeight: "700" },
  tabsRow: {
    flexDirection: "row",
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.xs,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 3,
  },
  tabPill: {
    flex: 1,
    paddingVertical: 8.5,
    borderRadius: 4,
    alignItems: "center",
  },
  tabPillActive: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
  },
  tabPillTxt: { color: COLORS.textSecondary, fontFamily: FONTS.display, fontSize: 11.5 },
  tabPillTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 11,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    color: COLORS.textPrimary,
    fontFamily: FONTS.body,
    fontSize: 13.5,
  },
  quickJumpRow: { gap: 6, paddingVertical: 2 },
  quickJumpChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  quickJumpChipActive: { backgroundColor: COLORS.goldSoft, borderColor: COLORS.goldAccent },
  quickJumpTxt: { color: COLORS.textSecondary, fontFamily: FONTS.display, fontSize: 11 },
  quickJumpTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  card: { overflow: "hidden" },
  cardHeader: { flexDirection: "row", alignItems: "center", padding: 12, gap: 11 },
  glyphSeal: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  glyphSealOpen: { backgroundColor: COLORS.goldSoft, borderColor: COLORS.borderGold },
  aspGlyphTxt: { fontSize: 17, fontWeight: "700" },
  ascTag: { color: COLORS.goldAntique, fontSize: 9, fontWeight: "700", letterSpacing: 1.8, marginBottom: 1 },
  cardTitle: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 14, fontWeight: "700" },
  cardSub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11.5, marginTop: 2 },
  chevron: { color: COLORS.goldAccent, fontSize: 14 },
  cardContent: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    padding: 14,
    gap: 11,
  },
  cuspNoticeBox: {
    backgroundColor: COLORS.amethystSoft,
    borderWidth: 1,
    borderColor: COLORS.amethystBorder,
    borderRadius: RADIUS.xs,
    padding: 10,
  },
  cuspNoticeTxt: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 12, lineHeight: 18 },
  blockBody: { gap: 10 },
  bridgeContainer: {
    marginTop: 8,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderGold,
  },
  bridgeHeaderPill: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  bridgeHeading: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 13, fontWeight: "700" },
  condStack: { gap: 8 },
  condBox: {
    backgroundColor: COLORS.amethystSoft,
    borderWidth: 1,
    borderColor: COLORS.amethystBorder,
    borderRadius: RADIUS.xs,
    padding: 11,
    gap: 4,
  },
  condBadge: { color: "#DDD0FF", fontFamily: FONTS.display, fontSize: 11.5, fontWeight: "700" },
  condTxt: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 13, lineHeight: 20 },
  kwWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  kwChip: {
    backgroundColor: "rgba(8,6,17,0.7)",
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: RADIUS.xs,
  },
  kwTxt: { color: COLORS.goldAccent, fontFamily: FONTS.display, fontSize: 10.5 },
  summaryTxt: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 13.5, lineHeight: 21.5 },
  polarityBox: { padding: 11, borderRadius: RADIUS.xs, gap: 4 },
  lightBox: { backgroundColor: COLORS.earthSoft, borderLeftWidth: 2.5, borderLeftColor: COLORS.earth },
  shadowBox: { backgroundColor: COLORS.fireSoft, borderLeftWidth: 2.5, borderLeftColor: COLORS.fire },
  polarityTitle: { fontFamily: FONTS.display, fontSize: 11.5, fontWeight: "700", letterSpacing: 0.6, marginBottom: 2 },
  bulletTxt: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 12.5, lineHeight: 19 },
  adviceBox: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    padding: 11,
    gap: 3,
  },
  adviceTitle: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  adviceTxt: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 12.5, lineHeight: 19 },
  noTimeCard: {
    backgroundColor: COLORS.airSoft,
    borderWidth: 1,
    borderColor: "rgba(221,185,106,0.38)",
    borderRadius: RADIUS.xs,
    padding: 14,
  },
  noTimeTitle: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 13.5, fontWeight: "700", marginBottom: 4 },
  noTimeDesc: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 12.5, lineHeight: 18.5 },
});
