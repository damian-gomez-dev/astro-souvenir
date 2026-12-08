import React, { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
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
    kicker: "TUTORIAL DE LA APP · PASO 1 DE 3",
    title: "Cargar datos para crear tu carta",
    videoLabel: "DEMO · CREAR Y GUARDAR CARTA",
    frames: [
      {
        badge: "1/4 · ABRIR REGISTRO",
        headline: "Toca «+ Nueva carta»",
        detail: "En la pantalla de Datos, arriba a la derecha, se abre la ventana de carga.",
        highlight: "+ Nueva carta",
      },
      {
        badge: "2/4 · COMPLETAR DATOS",
        headline: "Sofía · 15/06/1995 · 14:30 hs",
        detail: "Escribe nombre, fecha y hora (o activa «No conozco mi hora exacta»).",
        highlight: "Hora exacta o Mediodía solar",
      },
      {
        badge: "3/4 · ELEGIR CIUDAD",
        headline: "Santa Fe, Santa Fe, Argentina",
        detail: "El buscador local encuentra tu ciudad y ajusta huso horario y coordenadas.",
        highlight: "340+ localidades integradas",
      },
      {
        badge: "4/4 · GUARDADA",
        headline: "✓ Carta guardada en tu agenda",
        detail: "Toca la estrella ★ para fijar tu carta principal y acceder siempre en 1 toque.",
        highlight: "Agenda ilimitada local",
      },
    ],
    bullets: [
      "Toca «+ Nueva carta» en la pantalla de Datos para abrir el formulario.",
      "Completa nombre, fecha, hora y ciudad de nacimiento (si no sabes tu hora exacta, activa el interruptor correspondiente).",
      "Presiona «Guardar carta»: quedará guardada en tu dispositivo y puedes marcar tu carta principal con ★.",
    ],
  },
  {
    kicker: "TUTORIAL DE LA APP · PASO 2 DE 3",
    title: "Visualizar tu carta y la rueda",
    videoLabel: "DEMO · EXPLORAR RUEDA Y DESCARGAR",
    frames: [
      {
        badge: "1/4 · ELEGIR CONSULTA",
        headline: "Elegir persona + tipo de carta",
        detail: "Selecciona Carta Natal, Revolución Solar, Sinastría o Tránsitos y toca «Ver...».",
        highlight: "Ver Carta Natal",
      },
      {
        badge: "2/4 · TOCAR UN PLANETA",
        headline: "☉ Sol en Géminis · 24°18' · Casa 9",
        detail: "Al tocar cualquier planeta en la rueda, se iluminan sus líneas de aspecto.",
        highlight: "Rueda interactiva",
      },
      {
        badge: "3/4 · TABLAS Y ELEMENTOS",
        headline: "Planetas · Casas · Elementos",
        detail: "Cambia de pestaña para ver grados exactos, casas, balance elemental y orbes.",
        highlight: "Fuego · Tierra · Aire · Agua",
      },
      {
        badge: "4/4 · DESCARGAR LÁMINA",
        headline: "↓ Descargar · Vista Astrólogo",
        detail: "Abre la lámina en formato clásico con grados y tablas lista para compartir.",
        highlight: "↓ Descargar",
      },
    ],
    bullets: [
      "Elige a la persona y el tipo de carta y presiona «Ver Carta».",
      "Toca cualquier planeta de la rueda para iluminar sus aspectos y ver su signo, grado y casa.",
      "Recorre Planetas, Casas y Elementos, o presiona «↓ Descargar» para abrir y compartir la lámina clásica.",
    ],
  },
  {
    kicker: "TUTORIAL DE LA APP · PASO 3 DE 3",
    title: "Lectura e interpretación de la carta",
    videoLabel: "DEMO · LECTURA Y ASPECTOS PARTILES",
    frames: [
      {
        badge: "1/4 · IR A LECTURA",
        headline: "Pestaña «Lectura»",
        detail: "Desde la barra inferior o el botón al pie de tu carta accedes a toda la lectura.",
        highlight: "Explorar Interpretación →",
      },
      {
        badge: "2/4 · RECORRER SECCIONES",
        headline: "Signos · Casas · Aspectos",
        detail: "Cada bloque se despliega con un toque para leer a tu propio ritmo.",
        highlight: "Lectura clara y ordenada",
      },
      {
        badge: "3/4 · DETECTAR PARTILES",
        headline: "☉ Sol △ ☽ Luna · 0.4° · ★ PARTIL",
        detail: "Los avisos dorados PARTIL destacan los aspectos exactos (menos de 1°), los más intensos.",
        highlight: "★ PARTIL (< 1°)",
      },
      {
        badge: "4/4 · CÚSPIDES Y PUENTES",
        headline: "♀ Venus en Casa 7 · Puente a Casa 8",
        detail: "Cuando un planeta está a menos de 3° de la siguiente casa, ves ambas influencias.",
        highlight: "Regla de puente 3°",
      },
    ],
    bullets: [
      "Entra en la pestaña «Lectura» para recorrer la interpretación completa de la carta elegida.",
      "Alterna entre Signos, Casas y Aspectos (o afinidad e interaspectos si elegiste Sinastría).",
      "Presta atención a los avisos dorados «★ PARTIL»: marcan aspectos casi exactos, los más potentes en la vida real.",
    ],
  },
];

const ASTRO_STEPS: AstroStepDef[] = [
  {
    kicker: "ASTROLOGÍA BÁSICA · PASO 1 DE 3",
    title: "¿Qué es cada tipo de carta?",
    subtitle: "Cada consulta observa el cielo desde un ángulo distinto para acompañarte en diferentes momentos.",
    cards: [
      {
        icon: "☉",
        color: "#F6E5BF",
        name: "Carta Natal",
        desc: "Es la foto exacta del cielo al nacer. Funciona como tu mapa base: muestra tu forma de sentir, pensar, vincularte y tus talentos.",
      },
      {
        icon: "↻",
        color: "#DFBE7D",
        name: "Revolución Solar",
        desc: "Se calcula cada año cerca de tu cumpleaños (cuando el Sol vuelve a su grado natal). Muestra el foco y clima de tu nuevo año personal.",
      },
      {
        icon: "◎",
        color: "#C4A8FF",
        name: "Revolución Solar Compuesta",
        desc: "Compara la Revolución Solar de dos personas en un mismo año para ver cómo sintonizan sus ciclos anuales compartidos.",
      },
      {
        icon: "✦",
        color: "#E09AD0",
        name: "Sinastría de Parejas",
        desc: "Superpone dos cartas natales para explorar la dinámica del vínculo: química afectiva, ritmo emocional, comunicación y desafíos.",
      },
      {
        icon: "☄",
        color: "#75A3E0",
        name: "Tránsitos",
        desc: "Muestra dónde están hoy los planetas en el cielo y qué puntos de tu carta natal activan en este momento.",
      },
    ],
  },
  {
    kicker: "ASTROLOGÍA BÁSICA · PASO 2 DE 3",
    title: "Signos, Planetas, Casas y Elementos",
    subtitle: "Regla simple: el Planeta es QUÉ actúa, el Signo es CÓMO se expresa y la Casa es DÓNDE se vive.",
    formula: [
      ["Planeta", "QUÉ energía"],
      ["Signo", "CÓMO actúa"],
      ["Casa", "DÓNDE se vive"],
    ],
    cards: [
      {
        icon: "☉",
        color: "#F6E5BF",
        name: "Planetas (el «qué»)",
        desc: "Cada astro simboliza una función humana: Sol = identidad, Luna = emociones, Mercurio = mente, Venus = afecto, Marte = deseo e iniciativa.",
      },
      {
        icon: "♈",
        color: "#DFBE7D",
        name: "Signos (el «cómo»)",
        desc: "Los 12 signos describen el estilo con que se expresa cada planeta (ej. Marte en Libra busca acuerdos; Marte en Aries va directo a la acción).",
      },
      {
        icon: "⌂",
        color: "#B99DF2",
        name: "Casas (el «dónde»)",
        desc: "Son los 12 escenarios concretos de la vida: yo (Casa 1), recursos (2), hogar (4), romance (5), pareja (7), vocación (10)... Requieren tu hora exacta.",
      },
      {
        icon: "❖",
        color: "#75C496",
        name: "Los 4 Elementos",
        desc: "Fuego (impulso), Tierra (estabilidad), Aire (ideas y diálogo) y Agua (sensibilidad). Su equilibrio refleja tu temperamento natural.",
      },
    ],
  },
  {
    kicker: "ASTROLOGÍA BÁSICA · PASO 3 DE 3",
    title: "Aspectos y Cúspides",
    subtitle: "Los aspectos muestran cómo dialogan los planetas entre sí; las cúspides son las puertas de cada casa.",
    cards: [
      {
        icon: "△",
        color: "#75A3E0",
        name: "Aspectos (diálogo planetario)",
        desc: "Son ángulos entre dos planetas. Armónicos (Trígono y Sextil) traen fluidez; Tensos (Cuadratura y Oposición) traen retos que te impulsan; la Conjunción une ambas energías.",
      },
      {
        icon: "★",
        color: "#F6E5BF",
        name: "Aspecto Partil (orbe menor a 1°)",
        desc: "Cuando dos planetas coinciden casi en el mismo grado exacto, el aspecto es Partil: es la manifestación más directa e intensa de la carta.",
      },
      {
        icon: "⟁",
        color: "#DFBE7D",
        name: "Cúspides (las puertas de las casas)",
        desc: "Es el borde donde empieza cada casa (el Ascendente abre la Casa 1 y el Medio Cielo la Casa 10). A menos de 3° de la casa siguiente, un planeta actúa como puente entre ambas.",
      },
    ],
  },
];

export const TutorialModal: React.FC<Props> = ({ visible, initialTrack, onClose }) => {
  const [track, setTrack] = useState<TutorialTrack>(initialTrack);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0); // 0..99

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
          {/* Cabecera */}
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>{isApp ? appStep.kicker : astroStep.kicker}</Text>
              <Text style={styles.title}>{isApp ? appStep.title : astroStep.title}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Selector de parte (App vs Astrología básica) */}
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

          {/* Contenido con scroll */}
          <ScrollView style={{ maxHeight: 430 }} contentContainerStyle={{ gap: 11, paddingBottom: 4 }}>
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

                <View style={{ gap: 7 }}>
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
                <View style={{ gap: 8 }}>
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
          </ScrollView>

          {/* Puntos y Navegación */}
          <View style={styles.footer}>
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
                <View style={{ flex: 0.5 }} />
              )}

              {isApp && step === totalSteps - 1 && (
                <TouchableOpacity
                  style={styles.crossBtn}
                  onPress={() => {
                    setTrack("astro");
                    setStep(0);
                  }}
                >
                  <Text style={styles.crossBtnTxt}>✦ Astrología →</Text>
                </TouchableOpacity>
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
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.md,
    padding: 16,
    gap: 11,
  },
  head: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  kicker: { color: COLORS.goldAccent, fontFamily: FONTS.display, fontSize: 9.5, letterSpacing: 1.4 },
  title: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 16.5, fontWeight: "700", marginTop: 2 },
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
    padding: 4,
  },
  switchPill: { flex: 1, paddingVertical: 7, borderRadius: RADIUS.xs, alignItems: "center" },
  switchPillActive: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
  },
  switchTxt: { color: COLORS.textSecondary, fontFamily: FONTS.display, fontSize: 10.5 },
  switchTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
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
    paddingVertical: 7,
    backgroundColor: "#171030",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  videoLabel: { color: COLORS.goldAccent, fontFamily: FONTS.display, fontSize: 9, letterSpacing: 1 },
  videoLive: { color: "#7BE0A8", fontFamily: FONTS.body, fontSize: 9.5, fontWeight: "700" },
  videoViewport: { padding: 13, gap: 7, minHeight: 126, justifyContent: "center" },
  frameBadgeRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 6 },
  frameBadge: { color: COLORS.textSecondary, fontFamily: FONTS.display, fontSize: 9, letterSpacing: 0.8 },
  frameHighlightPill: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  frameHighlightTxt: { color: COLORS.goldBright, fontFamily: FONTS.body, fontSize: 10, fontWeight: "700" },
  frameHeadline: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 15, fontWeight: "700" },
  frameDetail: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 12.2, lineHeight: 17.5 },
  frameMiniDots: { flexDirection: "row", gap: 5, marginTop: 4 },
  frameMiniDot: { width: 16, height: 3, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.16)" },
  frameMiniDotActive: { backgroundColor: COLORS.goldBright },
  videoControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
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
    paddingVertical: 4,
  },
  ctrlBtnTxt: { color: COLORS.goldBright, fontFamily: FONTS.body, fontSize: 10.5, fontWeight: "700" },
  progressTrack: { flex: 1, height: 5, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: COLORS.goldBright, borderRadius: 99 },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: 7 },
  bulletDot: { color: COLORS.goldAccent, fontSize: 11, marginTop: 2 },
  bulletTxt: { flex: 1, color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 12.6, lineHeight: 18 },
  astroSub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12.2, lineHeight: 17.5 },
  formulaStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.bgVoid,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.sm,
    padding: 9,
  },
  formulaBox: { flex: 1, alignItems: "center" },
  formulaTop: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 11.5, fontWeight: "700" },
  formulaSub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 10, marginTop: 1 },
  formulaOp: { color: COLORS.goldAccent, fontSize: 14, fontWeight: "700" },
  astroCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    padding: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.bgVoid,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  astroIconBox: {
    width: 28,
    height: 28,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  astroIconTxt: { fontSize: 14, fontWeight: "700" },
  astroCardTitle: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 12, fontWeight: "700", marginBottom: 2 },
  astroCardDesc: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 12, lineHeight: 17 },
  footer: { borderTopWidth: 1, borderTopColor: COLORS.borderSubtle, paddingTop: 10, gap: 9 },
  dotsRow: { flexDirection: "row", justifyContent: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, borderWidth: 1, borderColor: COLORS.borderGold },
  dotActive: { backgroundColor: COLORS.goldBright },
  navRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  secBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    paddingVertical: 10,
    alignItems: "center",
  },
  secBtnTxt: { color: COLORS.goldAccent, fontFamily: FONTS.display, fontSize: 11.5, fontWeight: "700" },
  crossBtn: {
    flex: 1.1,
    borderWidth: 1,
    borderColor: "rgba(185,157,242,0.55)",
    borderRadius: RADIUS.xs,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: "rgba(167,134,240,0.12)",
  },
  crossBtnTxt: { color: "#DFCFFF", fontFamily: FONTS.display, fontSize: 11, fontWeight: "700" },
  priBtn: {
    flex: 1,
    backgroundColor: COLORS.goldAccent,
    borderRadius: RADIUS.xs,
    paddingVertical: 10,
    alignItems: "center",
  },
  priBtnTxt: { color: COLORS.bgVoid, fontFamily: FONTS.display, fontSize: 12, fontWeight: "700" },
});
