import React, { useEffect, useMemo, useRef, useState } from "react";
import { Modal, PanResponder, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, FONTS, RADIUS } from "../theme/colors";

export type TutorialTrack = "app" | "astro";

interface Props {
  visible: boolean;
  initialTrack: TutorialTrack;
  onClose: () => void;
}

interface AppStepDef {
  kicker: string;
  title: string;
  videoLabel: string;
  frames: { badge: string; headline: string; detail: string; highlight: string }[];
  bullets: string[];
}

interface AstroCardDef {
  icon: string;
  color: string;
  name: string;
  desc: string;
}

interface AstroStepDef {
  kicker: string;
  title: string;
  subtitle: string;
  formula?: [string, string][];
  cards: AstroCardDef[];
}

const APP_STEPS: AppStepDef[] = [
  {
    kicker: "CÓMO USAR LA APP · PASO 1 DE 3",
    title: "Cargar datos para crear tu carta",
    videoLabel: "DEMO · CREAR Y GUARDAR CARTA",
    frames: [
      {
        badge: "1/4 · ABRIR REGISTRO",
        headline: "Toca «+ Nueva carta»",
        detail: "En Datos, arriba a la derecha, se abre el registro.",
        highlight: "+ Nueva carta",
      },
      {
        badge: "2/4 · COMPLETAR DATOS",
        headline: "Sofía · 15/06/1995 · 14:30 hs",
        detail: "Completa nombre, fecha y hora (o activa sin hora).",
        highlight: "Hora exacta o Mediodía",
      },
      {
        badge: "3/4 · ELEGIR CIUDAD",
        headline: "Santa Fe, Santa Fe, Argentina",
        detail: "El buscador local ajusta huso horario y coordenadas.",
        highlight: "340+ localidades",
      },
      {
        badge: "4/4 · GUARDADA",
        headline: "✓ Carta guardada en tu agenda",
        detail: "Toca ★ para fijar tu carta principal en 1 toque.",
        highlight: "Agenda local",
      },
    ],
    bullets: [
      "Toca «+ Nueva carta» en Datos para abrir el formulario.",
      "Completa nombre, fecha, hora y ciudad (o marca sin hora).",
      "Pulsa «Guardar carta»: queda en tu agenda y puedes destacarla con ★.",
    ],
  },
  {
    kicker: "CÓMO USAR LA APP · PASO 2 DE 3",
    title: "Visualizar tu carta y la rueda",
    videoLabel: "DEMO · EXPLORAR RUEDA Y DESCARGAR",
    frames: [
      {
        badge: "1/4 · ELEGIR CONSULTA",
        headline: "Elegir persona + tipo de carta",
        detail: "Selecciona Natal, Rev. Solar, Sinastría o Tránsitos.",
        highlight: "Ver Carta Natal",
      },
      {
        badge: "2/4 · TOCAR UN PLANETA",
        headline: "☉ Sol en Géminis · 24°18' · Casa 9",
        detail: "Toca cualquier planeta para iluminar sus aspectos.",
        highlight: "Rueda interactiva",
      },
      {
        badge: "3/4 · TABLAS Y ELEMENTOS",
        headline: "Planetas · Casas · Elementos",
        detail: "Explora grados exactos, casas y balance elemental.",
        highlight: "Fuego · Tierra · Aire · Agua",
      },
      {
        badge: "4/4 · DESCARGAR LÁMINA",
        headline: "↓ Descargar · Vista Astrólogo",
        detail: "Abre la lámina clásica con grados lista para compartir.",
        highlight: "↓ Descargar",
      },
    ],
    bullets: [
      "Elige persona y tipo de carta y toca «Ver Carta».",
      "Toca cualquier planeta en la rueda para iluminar sus aspectos.",
      "Recorre Planetas, Casas y Elementos o pulsa «↓ Descargar».",
    ],
  },
  {
    kicker: "CÓMO USAR LA APP · PASO 3 DE 3",
    title: "Lectura e interpretación de la carta",
    videoLabel: "DEMO · LECTURA Y ASPECTOS PARTILES",
    frames: [
      {
        badge: "1/4 · IR A LECTURA",
        headline: "Pestaña «Lectura»",
        detail: "Desde la barra inferior accedes a toda la lectura.",
        highlight: "Explorar Interpretación →",
      },
      {
        badge: "2/4 · RECORRER SECCIONES",
        headline: "Signos · Casas · Aspectos",
        detail: "Cada bloque se despliega con un toque para leer cómodo.",
        highlight: "Lectura ordenada",
      },
      {
        badge: "3/4 · DETECTAR PARTILES",
        headline: "☉ Sol △ ☽ Luna · 0.4° · ★ PARTIL",
        detail: "Los avisos PARTIL marcan aspectos exactos (< 1°).",
        highlight: "★ PARTIL (< 1°)",
      },
      {
        badge: "4/4 · CÚSPIDES Y PUENTES",
        headline: "♀ Venus en Casa 7 · Puente a Casa 8",
        detail: "A menos de 3° de la casa siguiente, ves ambas influencias.",
        highlight: "Puente 3°",
      },
    ],
    bullets: [
      "Abre la pestaña «Lectura» para ver la interpretación completa.",
      "Alterna entre Signos, Casas y Aspectos (o afinidad en Sinastría).",
      "Los avisos dorados «★ PARTIL» destacan aspectos exactos (< 1°).",
    ],
  },
];

const ASTRO_STEPS: AstroStepDef[] = [
  {
    kicker: "ASTROLOGÍA BÁSICA · PASO 1 DE 3",
    title: "¿Qué es cada tipo de carta?",
    subtitle: "Cada modalidad observa el cielo desde un ángulo distinto.",
    cards: [
      {
        icon: "☉",
        color: "#F6E5BF",
        name: "Carta Natal",
        desc: "Foto del cielo al nacer: tu mapa base de talentos y temperamento.",
      },
      {
        icon: "↻",
        color: "#DFBE7D",
        name: "Revolución Solar",
        desc: "Mapa de tu año personal (de cumpleaños a cumpleaños).",
      },
      {
        icon: "◎",
        color: "#C4A8FF",
        name: "Rev. Solar Compuesta",
        desc: "Compara el año solar de dos personas y sus ciclos compartidos.",
      },
      {
        icon: "✦",
        color: "#E09AD0",
        name: "Sinastría de Parejas",
        desc: "Superpone dos cartas natales: química, ritmo emocional y vínculo.",
      },
      {
        icon: "☄",
        color: "#75A3E0",
        name: "Tránsitos",
        desc: "Planetas moviéndose hoy y qué puntos natales activan.",
      },
    ],
  },
  {
    kicker: "ASTROLOGÍA BÁSICA · PASO 2 DE 3",
    title: "Signos, Planetas, Casas y Elementos",
    subtitle: "Planeta = QUÉ actúa · Signo = CÓMO · Casa = DÓNDE.",
    formula: [
      ["Planeta", "QUÉ"],
      ["Signo", "CÓMO"],
      ["Casa", "DÓNDE"],
    ],
    cards: [
      {
        icon: "☉",
        color: "#F6E5BF",
        name: "Planetas",
        desc: "Sol (identidad), Luna (emoción), Mercurio (mente), Venus (afecto), Marte (acción).",
      },
      {
        icon: "♈",
        color: "#DFBE7D",
        name: "Signos",
        desc: "Los 12 estilos con los que se expresa cada planeta en la carta.",
      },
      {
        icon: "⌂",
        color: "#B99DF2",
        name: "Casas",
        desc: "Los 12 escenarios de la vida (yo, hogar, pareja, vocación). Requieren hora exacta.",
      },
      {
        icon: "❖",
        color: "#75C496",
        name: "Elementos",
        desc: "Fuego (impulso), Tierra (estabilidad), Aire (ideas) y Agua (sensibilidad).",
      },
    ],
  },
  {
    kicker: "ASTROLOGÍA BÁSICA · PASO 3 DE 3",
    title: "Aspectos y Cúspides",
    subtitle: "Cómo dialogan los planetas y dónde empieza cada casa.",
    cards: [
      {
        icon: "△",
        color: "#75A3E0",
        name: "Aspectos",
        desc: "Ángulos entre planetas: armónicos (fluidez), tensos (reto y motor) y conjunción (unión).",
      },
      {
        icon: "★",
        color: "#F6E5BF",
        name: "Aspecto Partil (< 1°)",
        desc: "Dos planetas casi en el mismo grado exacto: es el contacto más directo e intenso.",
      },
      {
        icon: "⟁",
        color: "#DFBE7D",
        name: "Cúspides y Puente 3°",
        desc: "Borde donde empieza cada casa (Ascendente = 1, MC = 10). A < 3° de la siguiente hace puente.",
      },
    ],
  },
];

export const TutorialModal: React.FC<Props> = ({ visible, initialTrack, onClose }) => {
  const [track, setTrack] = useState<TutorialTrack>(initialTrack);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);

  const trackRef = useRef(track);
  const stepRef = useRef(step);
  trackRef.current = track;
  stepRef.current = step;

  useEffect(() => {
    if (visible) {
      setTrack(initialTrack);
      setStep(0);
      setPaused(false);
      setTick(0);
    }
  }, [visible, initialTrack]);

  useEffect(() => {
    if (!visible || track !== "app" || paused) return;
    const id = setInterval(() => {
      setTick((prev) => (prev + 1.5) % 100);
    }, 105);
    return () => clearInterval(id);
  }, [visible, track, paused, step]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
        onPanResponderRelease: (_, g) => {
          const total = trackRef.current === "app" ? APP_STEPS.length : ASTRO_STEPS.length;
          if (g.dx <= -42 && stepRef.current < total - 1) {
            setStep((s) => Math.min(total - 1, s + 1));
            setTick(0);
          } else if (g.dx >= 42 && stepRef.current > 0) {
            setStep((s) => Math.max(0, s - 1));
            setTick(0);
          }
        },
      }),
    []
  );

  const isApp = track === "app";
  const totalSteps = isApp ? APP_STEPS.length : ASTRO_STEPS.length;
  const appStep = APP_STEPS[Math.min(step, APP_STEPS.length - 1)];
  const astroStep = ASTRO_STEPS[Math.min(step, ASTRO_STEPS.length - 1)];
  const frameIdx = Math.min(3, Math.floor((tick / 100) * 4));
  const curFrame = appStep.frames[frameIdx];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>{isApp ? appStep.kicker : astroStep.kicker}</Text>
              <Text style={styles.title} numberOfLines={1}>
                {isApp ? appStep.title : astroStep.title}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.switcher}>
            <TouchableOpacity
              onPress={() => {
                setTrack("app");
                setStep(0);
                setTick(0);
                setPaused(false);
              }}
              style={[styles.switchPill, isApp && styles.switchPillActive]}
            >
              <Text style={[styles.switchTxt, isApp && styles.switchTxtActive]}>▶ Cómo usar la app</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setTrack("astro");
                setStep(0);
              }}
              style={[styles.switchPill, !isApp && styles.switchPillActive]}
            >
              <Text style={[styles.switchTxt, !isApp && styles.switchTxtActive]}>✦ Astrología básica</Text>
            </TouchableOpacity>
          </View>

          {/* Contenedor uniforme de altura fija con swipe horizontal, sin necesidad de scroll */}
          <View style={styles.uniformBody} {...panResponder.panHandlers}>
            {isApp ? (
              <>
                <View style={styles.videoStage}>
                  <View style={styles.videoChrome}>
                    <Text style={styles.videoLabel}>{appStep.videoLabel}</Text>
                    <Text style={[styles.videoLive, paused && { color: COLORS.goldAccent }]}>
                      {paused ? "❚❚ PAUSA" : "● EN REPRODUCCIÓN"}
                    </Text>
                  </View>
                  <View style={styles.videoViewport}>
                    <View style={styles.frameBadgeRow}>
                      <Text style={styles.frameBadge}>{curFrame.badge}</Text>
                      <View style={styles.frameHighlightPill}>
                        <Text style={styles.frameHighlightTxt}>{curFrame.highlight}</Text>
                      </View>
                    </View>
                    <Text style={styles.frameHeadline}>{curFrame.headline}</Text>
                    <Text style={styles.frameDetail}>{curFrame.detail}</Text>
                    <View style={styles.frameMiniDots}>
                      {[0, 1, 2, 3].map((i) => (
                        <View key={i} style={[styles.frameMiniDot, i === frameIdx && styles.frameMiniDotActive]} />
                      ))}
                    </View>
                  </View>
                  <View style={styles.videoControls}>
                    <TouchableOpacity style={styles.ctrlBtn} onPress={() => setPaused((p) => !p)}>
                      <Text style={styles.ctrlBtnTxt}>{paused ? "▶ Reproducir" : "❚❚ Pausa"}</Text>
                    </TouchableOpacity>
                    <View style={styles.progressTrack}>
                      <View style={[styles.progressFill, { width: `${Math.round(tick)}%` }]} />
                    </View>
                    <TouchableOpacity
                      style={styles.ctrlBtn}
                      onPress={() => {
                        setTick(0);
                        setPaused(false);
                      }}
                    >
                      <Text style={styles.ctrlBtnTxt}>↻</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={{ gap: 6 }}>
                  {appStep.bullets.map((b, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <Text style={styles.bulletDot}>✦</Text>
                      <Text style={styles.bulletTxt}>{b}</Text>
                    </View>
                  ))}
                </View>
              </>
            ) : (
              <>
                <Text style={styles.astroSub}>{astroStep.subtitle}</Text>
                {astroStep.formula && (
                  <View style={styles.formulaStrip}>
                    {astroStep.formula.map(([top, sub], i) => (
                      <React.Fragment key={top}>
                        <View style={styles.formulaBox}>
                          <Text style={styles.formulaTop}>{top}</Text>
                          <Text style={styles.formulaSub}>{sub}</Text>
                        </View>
                        {i < astroStep.formula!.length - 1 && <Text style={styles.formulaOp}>+</Text>}
                      </React.Fragment>
                    ))}
                  </View>
                )}
                <View style={{ gap: 6 }}>
                  {astroStep.cards.map((c) => (
                    <View key={c.name} style={styles.astroCard}>
                      <View style={[styles.astroIconBox, { borderColor: `${c.color}66` }]}>
                        <Text style={[styles.astroIconTxt, { color: c.color }]}>{c.icon}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.astroCardTitle}>{c.name}</Text>
                        <Text style={styles.astroCardDesc}>{c.desc}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </>
            )}
          </View>

          <View style={styles.footer}>
            <View style={styles.footerTop}>
              <View style={styles.dotsRow}>
                {Array.from({ length: totalSteps }).map((_, i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => {
                      setStep(i);
                      setTick(0);
                    }}
                    style={[styles.dot, i === step && styles.dotActive]}
                  />
                ))}
              </View>
              <Text style={styles.swipeHint}>Desliza o usa los botones</Text>
            </View>
            <View style={styles.navRow}>
              {step > 0 ? (
                <TouchableOpacity
                  style={styles.secBtn}
                  onPress={() => {
                    setStep((s) => Math.max(0, s - 1));
                    setTick(0);
                  }}
                >
                  <Text style={styles.secBtnTxt}>← Anterior</Text>
                </TouchableOpacity>
              ) : (
                <View style={{ flex: 1 }} />
              )}

              <TouchableOpacity
                style={styles.priBtn}
                onPress={() => {
                  if (step < totalSteps - 1) {
                    setStep((s) => s + 1);
                    setTick(0);
                  } else {
                    onClose();
                  }
                }}
              >
                <Text style={styles.priBtnTxt}>{step === totalSteps - 1 ? "¡Entendido!" : "Siguiente →"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(6, 4, 14, 0.88)",
    justifyContent: "center",
    padding: 15,
  },
  card: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.md,
    padding: 15,
    gap: 10,
  },
  head: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  kicker: { color: COLORS.goldAccent, fontFamily: FONTS.display, fontSize: 9.2, letterSpacing: 1.3 },
  title: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 15.5, fontWeight: "700", marginTop: 2 },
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
  switcher: {
    flexDirection: "row",
    gap: 6,
    backgroundColor: COLORS.bgVoid,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: RADIUS.sm,
    padding: 3.5,
  },
  switchPill: { flex: 1, paddingVertical: 6.5, borderRadius: RADIUS.xs, alignItems: "center" },
  switchPillActive: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
  },
  switchTxt: { color: COLORS.textSecondary, fontFamily: FONTS.display, fontSize: 10.5 },
  switchTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  uniformBody: {
    height: 350,
    justifyContent: "space-between",
    gap: 8,
    overflow: "hidden",
  },
  videoStage: {
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    backgroundColor: "#0B0718",
    overflow: "hidden",
  },
  videoChrome: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#171030",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  videoLabel: { color: COLORS.goldAccent, fontFamily: FONTS.display, fontSize: 8.8, letterSpacing: 1 },
  videoLive: { color: "#7BE0A8", fontFamily: FONTS.body, fontSize: 9, fontWeight: "700" },
  videoViewport: { padding: 12, gap: 6, minHeight: 118, justifyContent: "center" },
  frameBadgeRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 6 },
  frameBadge: { color: COLORS.textSecondary, fontFamily: FONTS.display, fontSize: 8.8, letterSpacing: 0.7 },
  frameHighlightPill: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 99,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  frameHighlightTxt: { color: COLORS.goldBright, fontFamily: FONTS.body, fontSize: 9.5, fontWeight: "700" },
  frameHeadline: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 14.5, fontWeight: "700" },
  frameDetail: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 11.8, lineHeight: 16.5 },
  frameMiniDots: { flexDirection: "row", gap: 5, marginTop: 2 },
  frameMiniDot: { width: 16, height: 3, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.16)" },
  frameMiniDotActive: { backgroundColor: COLORS.goldBright },
  videoControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#140D2A",
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  ctrlBtn: {
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
  },
  ctrlBtnTxt: { color: COLORS.goldBright, fontFamily: FONTS.body, fontSize: 10, fontWeight: "700" },
  progressTrack: { flex: 1, height: 4.5, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: COLORS.goldBright, borderRadius: 99 },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: 7 },
  bulletDot: { color: COLORS.goldAccent, fontSize: 10.5, marginTop: 2 },
  bulletTxt: { flex: 1, color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 12, lineHeight: 17 },
  astroSub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11.8, lineHeight: 16 },
  formulaStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.bgVoid,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  formulaBox: { flex: 1, alignItems: "center" },
  formulaTop: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 11, fontWeight: "700" },
  formulaSub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 9.5 },
  formulaOp: { color: COLORS.goldAccent, fontSize: 13, fontWeight: "700" },
  astroCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgVoid,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  astroIconBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  astroIconTxt: { fontSize: 12.5, fontWeight: "700" },
  astroCardTitle: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 11.4, fontWeight: "700" },
  astroCardDesc: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 11.4, lineHeight: 15.2 },
  footer: { borderTopWidth: 1, borderTopColor: COLORS.borderSubtle, paddingTop: 9, gap: 8 },
  footerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  dotsRow: { flexDirection: "row", gap: 7 },
  dot: { width: 8, height: 8, borderRadius: 4, borderWidth: 1, borderColor: COLORS.borderGold },
  dotActive: { backgroundColor: COLORS.goldBright },
  swipeHint: { color: COLORS.textMuted, fontFamily: FONTS.body, fontSize: 10 },
  navRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  secBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    paddingVertical: 9.5,
    alignItems: "center",
  },
  secBtnTxt: { color: COLORS.goldAccent, fontFamily: FONTS.display, fontSize: 11.5, fontWeight: "700" },
  priBtn: {
    flex: 1,
    backgroundColor: COLORS.goldAccent,
    borderRadius: RADIUS.xs,
    paddingVertical: 9.5,
    alignItems: "center",
  },
  priBtnTxt: { color: COLORS.bgVoid, fontFamily: FONTS.display, fontSize: 11.8, fontWeight: "700" },
});
