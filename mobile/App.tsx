import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Linking,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  IconAstrolabeTab,
  IconCrescentSeal,
  IconGrimoireTab,
  IconHourglassTab,
} from "./src/components/AstroGlyphs";
import { AccountModal, SyncState } from "./src/components/AccountModal";
import { AiChatModal } from "./src/components/AiChatModal";
import { StarfieldBackdrop } from "./src/components/MysticChrome";
import { TutorialModal, TutorialTrack } from "./src/components/TutorialModal";
import {
  CloudUserSession,
  deleteProfileFromCloud,
  restoreCloudSession,
  syncFavoriteToCloud,
  syncProfilesWithCloud,
  syncSingleProfileToCloud,
} from "./src/core/cloudSync";
import {
  calculateOfflineCompositeSolarReturnChart,
  calculateOfflineRawChart,
  calculateOfflineSolarReturnChart,
  calculateOfflineSynastryChart,
  calculateOfflineTransitsChart,
} from "./src/core/ephemeris";
import { buildOfflineCuratedAnalysis } from "./src/core/interpreter";
import {
  clearAllSavedProfiles,
  deleteSavedProfile,
  getFavoriteProfile,
  hasAcceptedDisclaimer,
  hasSeenAppTutorial,
  loadSavedProfiles,
  markAppTutorialSeen,
  markDisclaimerAccepted,
  replaceAllSavedProfiles,
  saveBirthProfile,
  setFavoriteProfile,
} from "./src/core/storage";
import { AnalysisScreen } from "./src/screens/AnalysisScreen";
import { BirthFormScreen } from "./src/screens/BirthFormScreen";
import { RawChartScreen } from "./src/screens/RawChartScreen";
import { COLORS, FONTS, RADIUS } from "./src/theme/colors";
import { BirthProfileInput, ChartTypeKey, SavedBirthProfile, SolarReturnOptions } from "./src/types/astrology";

type MainTab = "form" | "raw" | "analysis";

const AI_CHAT_ENABLED = true; // Asistente IA activo con Cloudflare Worker + Gemini Free Tier

const CHART_TYPE_LABELS: Record<ChartTypeKey, string> = {
  natal: "Carta natal",
  solar_return: "Revolución Solar",
  solar_return_composite: "Rev. Solar Compuesta",
  synastry: "Sinastría de Parejas",
  transits: "Tránsitos",
};

function getLocalTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function getLocalNowHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>("form");
  const [chartType, setChartType] = useState<ChartTypeKey>("natal");
  const [solarReturnOptions, setSolarReturnOptions] = useState<SolarReturnOptions>({
    targetYear: new Date().getFullYear(),
  });
  const [transitDate, setTransitDate] = useState<string>(getLocalTodayIso);
  const [transitTime, setTransitTime] = useState<string | undefined>(getLocalNowHHMM);
  const [synastryIds, setSynastryIds] = useState<{ aId: string | null; bId: string | null }>({
    aId: null,
    bId: null,
  });
  const [profileInput, setProfileInput] = useState<BirthProfileInput | null>(null);
  const [savedProfiles, setSavedProfiles] = useState<SavedBirthProfile[]>([]);
  const [navGuardNotice, setNavGuardNotice] = useState<string | null>(null);
  const [focusedPlanetKey, setFocusedPlanetKey] = useState<string | null>(null);
  const [focusedAnaTab, setFocusedAnaTab] = useState<"signs" | "houses" | null>(null);
  const [showDisclaimer, setShowDisclaimer] = useState<boolean>(false);
  const [tutorialVisible, setTutorialVisible] = useState<boolean>(false);
  const [tutorialTrack, setTutorialTrack] = useState<TutorialTrack>("app");
  const [aiChatVisible, setAiChatVisible] = useState<boolean>(false);
  const [accountModalVisible, setAccountModalVisible] = useState<boolean>(false);
  const [cloudSession, setCloudSession] = useState<CloudUserSession | null>(null);
  const [syncState, setSyncState] = useState<SyncState>("idle");
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const lecturaGlowAnim = useRef(new Animated.Value(0)).current;

  const runCloudMerge = async (session: CloudUserSession, localList: SavedBirthProfile[]) => {
    setSyncState("syncing");
    try {
      const { session: fresh, merged } = await syncProfilesWithCloud(session, localList);
      setCloudSession(fresh);
      const savedList = await replaceAllSavedProfiles(merged);
      setSavedProfiles(savedList);
      const active = savedList.find((p) => p.id === profileInput?.id) || getFavoriteProfile(savedList);
      setProfileInput(active || null);
      setSyncState("synced");
      setLastSyncTime(getLocalNowHHMM());
    } catch {
      setSyncState("offline");
    }
  };

  useEffect(() => {
    Promise.all([hasAcceptedDisclaimer(), hasSeenAppTutorial()]).then(([accepted, seenTut]) => {
      if (!accepted) {
        setShowDisclaimer(true);
      } else if (!seenTut) {
        setTutorialTrack("app");
        setTutorialVisible(true);
      }
    });
    Promise.all([loadSavedProfiles(), restoreCloudSession()]).then(([list, restoredSession]) => {
      setSavedProfiles(list);
      const fav = getFavoriteProfile(list);
      if (fav) {
        setProfileInput(fav);
      } else {
        setProfileInput(null);
      }
      // Siempre iniciar en "Datos" para que el usuario elija qué persona y qué tipo de carta consultar
      setActiveTab("form");
      if (restoredSession) {
        setCloudSession(restoredSession);
        runCloudMerge(restoredSession, list);
      }
    });
  }, []);

  const hasSavedCharts = savedProfiles.length > 0 && profileInput !== null;

  useEffect(() => {
    if (activeTab === "raw" && hasSavedCharts) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(lecturaGlowAnim, {
            toValue: 1,
            duration: 2100,
            useNativeDriver: false,
          }),
          Animated.timing(lecturaGlowAnim, {
            toValue: 0,
            duration: 2100,
            useNativeDriver: false,
          }),
        ])
      );
      loop.start();
      return () => {
        loop.stop();
        lecturaGlowAnim.setValue(0);
      };
    }
    lecturaGlowAnim.setValue(0);
    return undefined;
  }, [activeTab, hasSavedCharts, lecturaGlowAnim]);

  const lecturaGlowBg = lecturaGlowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["rgba(223, 190, 125, 0.04)", "rgba(223, 190, 125, 0.21)"],
  });
  const lecturaGlowBorder = lecturaGlowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["rgba(223, 190, 125, 0.18)", "rgba(240, 212, 147, 0.68)"],
  });
  const lecturaBarOpacity = lecturaGlowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.15, 0.82],
  });

  const rawChart = useMemo(() => {
    if (chartType === "synastry" || chartType === "solar_return_composite") {
      if (savedProfiles.length < 2) return null;
      const profA = savedProfiles.find((p) => p.id === synastryIds.aId) || savedProfiles[0];
      const profB =
        savedProfiles.find((p) => p.id === synastryIds.bId && p.id !== profA.id) ||
        savedProfiles.find((p) => p.id !== profA.id);
      if (!profA || !profB) return null;
      if (chartType === "solar_return_composite") {
        return calculateOfflineCompositeSolarReturnChart(profA, profB, solarReturnOptions);
      }
      return calculateOfflineSynastryChart(profA, profB);
    }
    if (!profileInput) return null;
    if (chartType === "transits") {
      return calculateOfflineTransitsChart(profileInput, transitDate, transitTime);
    }
    if (chartType === "solar_return") {
      return calculateOfflineSolarReturnChart(profileInput, solarReturnOptions).solarReturnChart;
    }
    return calculateOfflineRawChart(profileInput);
  }, [profileInput, chartType, solarReturnOptions, transitDate, transitTime, savedProfiles, synastryIds]);
  // Regla fija de 3° (Dual / Puente silencioso)
  const analysis = useMemo(
    () => (rawChart ? buildOfflineCuratedAnalysis(rawChart, "bridge_3", 3.0) : null),
    [rawChart]
  );

  const navigateTo = (tab: MainTab) => {
    if ((tab === "raw" || tab === "analysis") && !hasSavedCharts) {
      setNavGuardNotice("Crea y guarda tu primera carta natal para poder ver el gráfico y su lectura.");
      setActiveTab("form");
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    setNavGuardNotice(null);
    setActiveTab(tab);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleCalculate = async (
    nextInput: BirthProfileInput,
    selectedChartType: ChartTypeKey,
    srOpts: SolarReturnOptions,
    trDate?: string
  ) => {
    const { profiles, saved } = await saveBirthProfile(nextInput);
    setSavedProfiles(profiles);
    setProfileInput(saved);
    setChartType(selectedChartType);
    setSolarReturnOptions(srOpts);
    if (trDate) {
      setTransitDate(trDate);
      setTransitTime(trDate === getLocalTodayIso() ? getLocalNowHHMM() : undefined);
    }
    setNavGuardNotice(null);
    setActiveTab("raw");
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    if (cloudSession) {
      syncSingleProfileToCloud(cloudSession, saved, profiles)
        .then((fresh) => {
          setCloudSession(fresh);
          setSyncState("synced");
          setLastSyncTime(getLocalNowHHMM());
        })
        .catch(() => setSyncState("offline"));
    }
  };

  const handleCalculatePairChart = (
    aId: string,
    bId: string,
    mode: "synastry" | "solar_return_composite",
    srOpts?: SolarReturnOptions
  ) => {
    setSynastryIds({ aId, bId });
    if (srOpts) setSolarReturnOptions(srOpts);
    setChartType(mode);
    setNavGuardNotice(null);
    setActiveTab("raw");
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleRequestAnalysis = (planetKey?: string, targetTab?: "signs" | "houses") => {
    if (!hasSavedCharts) {
      navigateTo("analysis");
      return;
    }
    if (planetKey) setFocusedPlanetKey(planetKey);
    if (targetTab) setFocusedAnaTab(targetTab);
    navigateTo("analysis");
  };

  const handleSaveProfile = async (nextInput: BirthProfileInput): Promise<SavedBirthProfile> => {
    const { profiles, saved } = await saveBirthProfile(nextInput);
    setSavedProfiles(profiles);
    setProfileInput(saved);
    setNavGuardNotice(null);
    if (cloudSession) {
      syncSingleProfileToCloud(cloudSession, saved, profiles)
        .then((fresh) => {
          setCloudSession(fresh);
          setSyncState("synced");
          setLastSyncTime(getLocalNowHHMM());
        })
        .catch(() => setSyncState("offline"));
    }
    return saved;
  };

  const handleSetFavorite = async (id: string) => {
    const updated = await setFavoriteProfile(id);
    setSavedProfiles(updated);
    if (profileInput?.id) {
      const refreshed = updated.find((p) => p.id === profileInput.id);
      if (refreshed) setProfileInput(refreshed);
    }
    if (cloudSession) {
      syncFavoriteToCloud(cloudSession, id, updated)
        .then((fresh) => {
          setCloudSession(fresh);
          setSyncState("synced");
          setLastSyncTime(getLocalNowHHMM());
        })
        .catch(() => setSyncState("offline"));
    }
  };

  const handleDeleteProfile = async (id: string) => {
    const updated = await deleteSavedProfile(id);
    setSavedProfiles(updated);
    if (!updated.length) {
      setProfileInput(null);
      setActiveTab("form");
    } else if (profileInput?.id === id) {
      setProfileInput(getFavoriteProfile(updated));
    }
    if (cloudSession) {
      deleteProfileFromCloud(cloudSession, id, updated)
        .then((fresh) => {
          setCloudSession(fresh);
          setSyncState("synced");
          setLastSyncTime(getLocalNowHHMM());
        })
        .catch(() => setSyncState("offline"));
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <StarfieldBackdrop />

      {/* Cabecera Ceremonial */}
      <View style={styles.topbar}>
        <View style={styles.brandRow}>
          <View style={styles.brandSeal}>
            <IconCrescentSeal size={18} color={COLORS.goldBright} />
          </View>
          <View>
            <Text style={styles.brandName}>ASTRO SOUVENIR</Text>
            <Text style={styles.brandSub}>A Starosta</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
          {AI_CHAT_ENABLED && rawChart && activeTab === "analysis" && (
            <TouchableOpacity
              style={styles.aiTopBtn}
              activeOpacity={0.82}
              onPress={() => setAiChatVisible(true)}
            >
              <Text style={styles.aiTopBtnTxt}>✦ Consultar IA</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.accountBtn, cloudSession && styles.accountBtnSignedIn]}
            activeOpacity={0.8}
            onPress={() => setAccountModalVisible(true)}
          >
            {cloudSession ? (
              <View style={styles.accountAvatarDot}>
                <Text style={styles.accountAvatarDotTxt}>
                  {(cloudSession.displayName || cloudSession.email || "U").slice(0, 1).toUpperCase()}
                </Text>
              </View>
            ) : null}
            <Text style={styles.accountBtnTxt} numberOfLines={1}>
              {cloudSession ? cloudSession.displayName.split(/\s+/)[0] : "Cuenta"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Contenido Principal */}
      <ScrollView
        ref={scrollRef}
        style={styles.viewport}
        contentContainerStyle={styles.viewportInner}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === "form" && (
          <BirthFormScreen
            initialInput={profileInput}
            initialChartType={chartType}
            initialSolarReturnOptions={solarReturnOptions}
            initialTransitDate={transitDate}
            initialSynastryIds={synastryIds}
            savedProfiles={savedProfiles}
            guardNotice={navGuardNotice}
            onCalculate={handleCalculate}
            onCalculatePairChart={handleCalculatePairChart}
            onChartTypeChange={setChartType}
            onSaveProfile={handleSaveProfile}
            onSetFavorite={handleSetFavorite}
            onDeleteProfile={handleDeleteProfile}
            onSelectSavedProfile={(p) => {
              setProfileInput(p);
              setNavGuardNotice(null);
            }}
            onOpenTutorial={(track) => {
              setTutorialTrack(track);
              setTutorialVisible(true);
            }}
          />
        )}

        {activeTab === "raw" && rawChart && (
          <RawChartScreen
            rawChart={rawChart}
            onRequestAnalysis={handleRequestAnalysis}
            onOpenAiChat={AI_CHAT_ENABLED ? () => setAiChatVisible(true) : undefined}
          />
        )}

        {activeTab === "analysis" && rawChart && analysis && (
          <AnalysisScreen
            rawChart={rawChart}
            analysis={analysis}
            focusedPlanetKey={focusedPlanetKey}
            focusedTab={focusedAnaTab}
          />
        )}
      </ScrollView>

      {/* Barra de Navegación Inferior */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          onPress={() => navigateTo("form")}
          activeOpacity={0.8}
          style={[styles.tabBtn, activeTab === "form" && styles.tabBtnActive]}
        >
          {activeTab === "form" && <View style={styles.tabIndicator} />}
          <IconHourglassTab size={18} color={activeTab === "form" ? COLORS.goldBright : COLORS.textMuted} />
          <Text style={[styles.tabLabel, activeTab === "form" && styles.tabTxtActive]}>Datos</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigateTo("raw")}
          activeOpacity={hasSavedCharts ? 0.8 : 0.45}
          style={[styles.tabBtn, activeTab === "raw" && styles.tabBtnActive, !hasSavedCharts && styles.tabBtnLocked]}
        >
          {activeTab === "raw" && <View style={styles.tabIndicator} />}
          <IconAstrolabeTab size={18} color={activeTab === "raw" ? COLORS.goldBright : COLORS.textMuted} />
          <Text style={[styles.tabLabel, activeTab === "raw" && styles.tabTxtActive]} numberOfLines={1}>
            {CHART_TYPE_LABELS[chartType]}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigateTo("analysis")}
          activeOpacity={hasSavedCharts ? 0.8 : 0.45}
          style={[
            styles.tabBtn,
            activeTab === "analysis" && styles.tabBtnActive,
            !hasSavedCharts && styles.tabBtnLocked,
          ]}
        >
          {activeTab === "raw" && hasSavedCharts && (
            <Animated.View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                styles.tabPulseAura,
                {
                  backgroundColor: lecturaGlowBg,
                  borderColor: lecturaGlowBorder,
                },
              ]}
            >
              <Animated.View style={[styles.tabPulseTopBar, { opacity: lecturaBarOpacity }]} />
            </Animated.View>
          )}
          {activeTab === "analysis" && <View style={styles.tabIndicator} />}
          <IconGrimoireTab
            size={18}
            color={activeTab === "analysis" || (activeTab === "raw" && hasSavedCharts) ? COLORS.goldBright : COLORS.textMuted}
          />
          <Text
            style={[
              styles.tabLabel,
              (activeTab === "analysis" || (activeTab === "raw" && hasSavedCharts)) && styles.tabTxtActive,
            ]}
            numberOfLines={1}
          >
            Lectura
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal Disclaimer de Primera Apertura */}
      <Modal visible={showDisclaimer} transparent animationType="fade" onRequestClose={() => {}}>
        <View style={styles.disclaimerOverlay}>
          <View style={styles.disclaimerModal}>
            <Text style={styles.disclaimerKicker}>AVISO IMPORTANTE · BIENVENIDA</Text>
            <Text style={styles.disclaimerTitle}>Antes de comenzar</Text>
            <Text style={styles.disclaimerTxt}>
              La finalidad de esta aplicación es sintetizar la bibliografía utilizada y transmitirla a los usuarios de
              la forma más completa posible.
            </Text>
            <Text style={styles.disclaimerTxt}>
              Por favor,{" "}
              <Text style={styles.disclaimerBold}>no permitas que esta información condicione tu vida</Text>; utilízala
              como un método de introspección y análisis personal para acompañarte y ayudarte en tu camino.
            </Text>
            <View style={styles.disclaimerContactBox}>
              <Text style={styles.disclaimerContactLbl}>
                Cualquier duda, consulta o sugerencia podés comunicarte conmigo al mail:
              </Text>
              <TouchableOpacity
                onPress={() => Linking.openURL("mailto:aikaix1304@gmail.com").catch(() => {})}
                activeOpacity={0.8}
              >
                <Text style={styles.disclaimerMail}>aikaix1304@gmail.com</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.disclaimerBtn}
              activeOpacity={0.85}
              onPress={async () => {
                await markDisclaimerAccepted();
                setShowDisclaimer(false);
                const seenTut = await hasSeenAppTutorial();
                if (!seenTut) {
                  setTutorialTrack("app");
                  setTutorialVisible(true);
                }
              }}
            >
              <Text style={styles.disclaimerBtnTxt}>Entendido, comenzar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <TutorialModal
        visible={tutorialVisible}
        initialTrack={tutorialTrack}
        onClose={() => {
          if (tutorialTrack === "app") {
            markAppTutorialSeen();
          }
          setTutorialVisible(false);
        }}
      />

      <AiChatModal
        visible={aiChatVisible}
        rawChart={rawChart}
        analysis={analysis}
        savedProfiles={savedProfiles}
        onClose={() => setAiChatVisible(false)}
      />

      <AccountModal
        visible={accountModalVisible}
        session={cloudSession}
        syncState={syncState}
        syncedCount={savedProfiles.length}
        lastSyncTime={lastSyncTime}
        onClose={() => setAccountModalVisible(false)}
        onAuthenticated={async (nextSession) => {
          setCloudSession(nextSession);
          await runCloudMerge(nextSession, savedProfiles);
        }}
        onSyncNow={async () => {
          if (cloudSession) {
            await runCloudMerge(cloudSession, savedProfiles);
          }
        }}
        onSignedOut={async () => {
          setCloudSession(null);
          setSyncState("idle");
          setLastSyncTime(null);
          await clearAllSavedProfiles();
          setSavedProfiles([]);
          setProfileInput(null);
          setActiveTab("form");
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bgVoid,
    paddingTop: Platform.OS === "android" ? RNStatusBar.currentHeight || 0 : 0,
  },
  topbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: "rgba(11, 8, 22, 0.9)",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandSeal: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    color: COLORS.goldBright,
    fontFamily: FONTS.display,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 2.6,
  },
  aiTopBtn: {
    backgroundColor: "#24164A",
    borderWidth: 1,
    borderColor: "rgba(223,190,125,0.68)",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  aiTopBtnTxt: {
    color: "#F7E5B8",
    fontFamily: FONTS.display,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  brandSub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 10.5 },
  accountBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    maxWidth: 120,
    backgroundColor: "rgba(20, 14, 40, 0.9)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
  },
  accountBtnSignedIn: {
    paddingLeft: 5,
    paddingRight: 10,
    paddingVertical: 4,
    borderColor: "rgba(116, 176, 142, 0.58)",
  },
  accountAvatarDot: {
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: "#1E3A2D",
    borderWidth: 1.3,
    borderColor: COLORS.earth,
    alignItems: "center",
    justifyContent: "center",
  },
  accountAvatarDotTxt: {
    color: "#DFF4E8",
    fontFamily: FONTS.display,
    fontSize: 10.5,
    fontWeight: "700",
  },
  accountBtnTxt: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 11, letterSpacing: 0.5 },
  viewport: { flex: 1 },
  viewportInner: { padding: 15 },
  bottomBar: {
    height: 68,
    backgroundColor: "rgba(6, 4, 12, 0.96)",
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 4,
    borderRadius: RADIUS.xs,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    position: "relative",
    overflow: "hidden",
  },
  tabPulseAura: {
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
  },
  tabPulseTopBar: {
    width: "56%",
    height: 2.5,
    borderRadius: 2,
    backgroundColor: "#FFF2C9",
  },
  tabBtnActive: { backgroundColor: COLORS.goldSoft },
  tabBtnLocked: { opacity: 0.38 },
  tabIndicator: {
    position: "absolute",
    top: 0,
    width: 32,
    height: 2,
    backgroundColor: COLORS.goldBright,
  },
  tabLabel: { color: COLORS.textMuted, fontFamily: FONTS.display, fontSize: 10.5, letterSpacing: 0.6 },
  tabTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  disclaimerOverlay: {
    flex: 1,
    backgroundColor: "rgba(6, 4, 14, 0.84)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  disclaimerModal: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#151029",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.md,
    padding: 20,
    gap: 11,
  },
  disclaimerKicker: {
    color: COLORS.goldAntique,
    fontFamily: FONTS.display,
    fontSize: 9.5,
    letterSpacing: 2,
    textAlign: "center",
  },
  disclaimerTitle: {
    color: COLORS.goldBright,
    fontFamily: FONTS.display,
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  disclaimerTxt: {
    color: COLORS.textBody,
    fontFamily: FONTS.body,
    fontSize: 13.5,
    lineHeight: 21,
  },
  disclaimerBold: {
    color: COLORS.textPrimary,
    fontWeight: "700",
  },
  disclaimerContactBox: {
    backgroundColor: "rgba(223, 190, 125, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(223, 190, 125, 0.3)",
    borderRadius: RADIUS.xs,
    padding: 11,
    gap: 4,
  },
  disclaimerContactLbl: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.body,
    fontSize: 12.5,
    lineHeight: 18,
  },
  disclaimerMail: {
    color: COLORS.goldBright,
    fontFamily: FONTS.body,
    fontSize: 13.5,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  disclaimerBtn: {
    backgroundColor: COLORS.goldAccent,
    paddingVertical: 13,
    borderRadius: RADIUS.xs,
    alignItems: "center",
    marginTop: 4,
  },
  disclaimerBtnTxt: {
    color: COLORS.bgVoid,
    fontFamily: FONTS.display,
    fontSize: 13.5,
    fontWeight: "700",
    letterSpacing: 0.7,
  },
});
