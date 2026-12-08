import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  AiChatMessage,
  askAstroAi,
  buildChartAiContext,
  DEFAULT_AI_WORKER_URL,
  getSuggestedAiQuestions,
} from "../core/aiAssistant";
import { calculateOfflineRawChart } from "../core/ephemeris";
import { COLORS, FONTS, RADIUS } from "../theme/colors";
import { ChartAnalysisData, RawChartData, SavedBirthProfile } from "../types/astrology";

interface Props {
  visible: boolean;
  rawChart: RawChartData | null;
  analysis: ChartAnalysisData | null;
  savedProfiles: SavedBirthProfile[];
  onClose: () => void;
}

function describeChart(raw: RawChartData | null): string {
  if (!raw) return "Sin carta activa";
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

export const AiChatModal: React.FC<Props> = ({ visible, rawChart, analysis, savedProfiles, onClose }) => {
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [history, setHistory] = useState<AiChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>("");
  const [sending, setSending] = useState<boolean>(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const chartSig = rawChart
    ? `${rawChart.chartType}|${rawChart.metadata.fullName}|${rawChart.synastry?.personB.metadata.fullName ?? ""}`
    : "";

  useEffect(() => {
    setHistory([]);
    setExtraIds([]);
  }, [chartSig]);

  const otherProfiles = useMemo(() => {
    if (!rawChart) return [];
    const activeNames = new Set<string>();
    activeNames.add(rawChart.metadata.fullName.toLowerCase());
    if (rawChart.synastry) {
      activeNames.add(rawChart.synastry.personA.metadata.fullName.toLowerCase());
      activeNames.add(rawChart.synastry.personB.metadata.fullName.toLowerCase());
    }
    return savedProfiles.filter((p) => !activeNames.has(p.fullName.toLowerCase()));
  }, [rawChart, savedProfiles]);

  const suggestions = useMemo(
    () => (rawChart ? getSuggestedAiQuestions(rawChart.chartType) : []),
    [rawChart]
  );

  const toggleExtra = (id: string) => {
    setExtraIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const handleSend = async (rawQ?: string) => {
    const q = (rawQ ?? inputText).trim();
    if (!q || sending || !rawChart) return;

    setInputText("");
    const prevHistory = history.slice();
    setHistory((h) => [...h, { role: "user", text: q }]);
    setSending(true);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);

    const extraCharts: RawChartData[] = [];
    for (const p of otherProfiles) {
      if (extraIds.includes(p.id)) {
        try {
          extraCharts.push(calculateOfflineRawChart(p));
        } catch {
          // Ignorar error puntual
        }
      }
    }

    const chartContext = buildChartAiContext(rawChart, analysis, extraCharts);
    const res = await askAstroAi({
      workerUrl: DEFAULT_AI_WORKER_URL,
      question: q,
      chartContext,
      history: prevHistory,
    });

    setSending(false);
    setHistory((h) => [
      ...h,
      {
        role: "assistant",
        text: res.ok && res.answer ? res.answer : res.error || "No se pudo consultar el asistente.",
      },
    ]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>ASISTENTE ASTROLÓGICO</Text>
              <Text style={styles.title} numberOfLines={1}>
                {describeChart(rawChart)}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          {otherProfiles.length > 0 && (
            <View style={styles.extraWrap}>
              <Text style={styles.extraLabel}>Combinar con otras cartas guardadas:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {otherProfiles.map((p) => {
                  const active = extraIds.includes(p.id);
                  return (
                    <TouchableOpacity
                      key={p.id}
                      onPress={() => toggleExtra(p.id)}
                      style={[styles.extraChip, active && styles.extraChipActive]}
                    >
                      <Text style={[styles.extraChipTxt, active && styles.extraChipTxtActive]}>
                        {active ? "✓ " : "+ "}
                        {p.fullName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          <ScrollView ref={scrollRef} style={styles.msgList} contentContainerStyle={{ gap: 10, paddingVertical: 8 }}>
            {history.length === 0 && !sending ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyIco}>✦</Text>
                <Text style={styles.emptyTxt}>
                  Preguntá sobre tu carta actual (o combiná varias cartas guardadas). El asistente usa tus posiciones,
                  casas y aspectos partiles reales.
                </Text>
                <View style={{ gap: 6, width: "100%", marginTop: 8 }}>
                  {suggestions.map((s) => (
                    <TouchableOpacity key={s} style={styles.suggestChip} onPress={() => handleSend(s)}>
                      <Text style={styles.suggestTxt}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : (
              history.map((m, idx) => (
                <View key={idx} style={[styles.msgWrap, m.role === "user" ? styles.msgUser : styles.msgAi]}>
                  <Text style={styles.msgRole}>{m.role === "user" ? "Vos" : "✦ Astro IA"}</Text>
                  <View style={[styles.bubble, m.role === "user" ? styles.bubbleUser : styles.bubbleAi]}>
                    <Text style={styles.bubbleTxt}>{m.text}</Text>
                  </View>
                </View>
              ))
            )}
            {sending && (
              <View style={[styles.msgWrap, styles.msgAi]}>
                <Text style={styles.msgRole}>✦ Astro IA</Text>
                <View style={[styles.bubble, styles.bubbleAi, { flexDirection: "row", alignItems: "center", gap: 8 }]}>
                  <ActivityIndicator size="small" color={COLORS.goldBright} />
                  <Text style={styles.bubbleTxt}>Analizando los datos de la carta…</Text>
                </View>
              </View>
            )}
          </ScrollView>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.chatInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Escribí tu pregunta sobre la carta..."
              placeholderTextColor={COLORS.textMuted}
              multiline
              maxLength={800}
            />
            <TouchableOpacity
              style={[styles.sendBtn, (!inputText.trim() || sending) && { opacity: 0.45 }]}
              disabled={!inputText.trim() || sending}
              onPress={() => handleSend()}
            >
              <Text style={styles.sendTxt}>Enviar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(6, 4, 14, 0.88)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: COLORS.bgSurface,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    padding: 15,
    height: "88%",
    gap: 9,
  },
  head: { flexDirection: "row", alignItems: "center", gap: 7 },
  kicker: { color: COLORS.goldAccent, fontFamily: FONTS.display, fontSize: 9, letterSpacing: 1.3 },
  title: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 14, fontWeight: "700", marginTop: 1 },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  closeTxt: { color: COLORS.textSecondary, fontSize: 13, fontWeight: "700" },
  extraWrap: { gap: 5 },
  extraLabel: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 10.5 },
  extraChip: {
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    backgroundColor: COLORS.bgVoid,
  },
  extraChipActive: { borderColor: COLORS.borderGold, backgroundColor: COLORS.goldSoft },
  extraChipTxt: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11 },
  extraChipTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  msgList: { flex: 1 },
  emptyBox: { alignItems: "center", padding: 14, gap: 6 },
  emptyIco: { color: COLORS.goldBright, fontSize: 22 },
  emptyTxt: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12.2, textAlign: "center", lineHeight: 17.5 },
  suggestChip: {
    backgroundColor: COLORS.bgVoid,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  suggestTxt: { color: COLORS.goldBright, fontFamily: FONTS.body, fontSize: 11.8 },
  msgWrap: { gap: 3 },
  msgUser: { alignItems: "flex-end" },
  msgAi: { alignItems: "flex-start" },
  msgRole: { color: COLORS.textMuted, fontFamily: FONTS.display, fontSize: 9.5 },
  bubble: { maxWidth: "90%", paddingHorizontal: 11, paddingVertical: 8, borderRadius: RADIUS.sm, borderWidth: 1 },
  bubbleUser: { backgroundColor: COLORS.goldSoft, borderColor: COLORS.borderGold },
  bubbleAi: { backgroundColor: COLORS.bgVoid, borderColor: COLORS.borderSubtle },
  bubbleTxt: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 12.6, lineHeight: 18 },
  inputRow: { flexDirection: "row", gap: 7, alignItems: "flex-end", paddingTop: 6, borderTopWidth: 1, borderTopColor: COLORS.borderSubtle },
  chatInput: {
    flex: 1,
    maxHeight: 86,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 11,
    paddingVertical: 8,
    color: COLORS.textPrimary,
    fontFamily: FONTS.body,
    fontSize: 12.8,
  },
  sendBtn: {
    backgroundColor: COLORS.goldAccent,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sendTxt: { color: COLORS.bgVoid, fontFamily: FONTS.display, fontSize: 11.8, fontWeight: "700" },
});
