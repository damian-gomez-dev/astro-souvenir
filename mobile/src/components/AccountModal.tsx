import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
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
  CloudUserSession,
  registerWithEmail,
  sendPasswordReset,
  signInWithEmail,
  signOutCloud,
} from "../core/cloudSync";
import { COLORS, FONTS, RADIUS } from "../theme/colors";

const PRIVACY_URL = "https://damian-gomez-dev.github.io/astro-souvenir/privacidad.html";

export type SyncState = "idle" | "syncing" | "synced" | "offline" | "error";

interface AccountModalProps {
  visible: boolean;
  session: CloudUserSession | null;
  syncState: SyncState;
  syncedCount: number;
  lastSyncTime: string | null;
  onClose: () => void;
  onAuthenticated: (session: CloudUserSession) => Promise<void>;
  onSyncNow: () => Promise<void>;
  onSignedOut: () => Promise<void>;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  visible,
  session,
  syncState,
  syncedCount,
  lastSyncTime,
  onClose,
  onAuthenticated,
  onSyncNow,
  onSignedOut,
}) => {
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; kind: "info" | "ok" | "error" } | null>(null);

  useEffect(() => {
    if (visible) {
      setFeedback(null);
    }
  }, [visible]);

  const handleSubmit = async () => {
    const cleanEmail = email.trim();
    const cleanName = displayName.trim();
    if (authMode === "register" && cleanName.length < 2) {
      setFeedback({ text: "Ingresá un nombre de usuario (al menos 2 caracteres).", kind: "error" });
      return;
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setFeedback({ text: "Ingresá un correo electrónico válido.", kind: "error" });
      return;
    }
    if (password.length < 6) {
      setFeedback({ text: "La contraseña debe tener al menos 6 caracteres.", kind: "error" });
      return;
    }

    setFeedback(null);
    setBusy(true);
    try {
      const nextSession =
        authMode === "register"
          ? await registerWithEmail(cleanName, cleanEmail, password)
          : await signInWithEmail(cleanEmail, password);
      setPassword("");
      setDisplayName("");
      setFeedback({
        text:
          authMode === "register"
            ? `¡Cuenta creada, ${nextSession.displayName}! Sincronizando tus cartas...`
            : "¡Bienvenido! Sincronizando tus cartas...",
        kind: "ok",
      });
      await onAuthenticated(nextSession);
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : "No se pudo completar la operación.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setFeedback({
        text: "Escribí tu correo arriba y volvé a tocar «¿Olvidaste tu contraseña?».",
        kind: "error",
      });
      return;
    }
    setFeedback(null);
    setBusy(true);
    try {
      await sendPasswordReset(cleanEmail);
      setFeedback({
        text: "Te enviamos un enlace a tu correo para crear o restablecer tu contraseña. Revisá tu bandeja o spam.",
        kind: "ok",
      });
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : "No se pudo enviar el correo de recuperación.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSyncNow = async () => {
    setFeedback(null);
    setBusy(true);
    try {
      await onSyncNow();
      setFeedback({ text: "Tus cartas están actualizadas con la nube.", kind: "ok" });
    } catch {
      setFeedback({ text: "No se pudo sincronizar. Revisá tu conexión.", kind: "error" });
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutCloud();
      await onSignedOut();
      setFeedback({ text: "Sesión cerrada. Tus cartas siguen seguras en tu cuenta.", kind: "info" });
    } finally {
      setBusy(false);
    }
  };

  const syncStatusLabel = (() => {
    if (syncState === "syncing") return "Sincronizando cartas con la nube...";
    if (syncState === "error") return "Error al sincronizar. Tocá «Sincronizar ahora» para reintentar.";
    if (syncState === "offline") return "Sin conexión. Tus cartas siguen disponibles localmente.";
    const countTxt = syncedCount === 1 ? "1 carta sincronizada" : `${syncedCount} cartas sincronizadas`;
    return `✓ ${countTxt} en la nube${lastSyncTime ? ` · ${lastSyncTime} hs` : ""}`;
  })();

  const initial = (session?.displayName || session?.email || "U").trim().slice(0, 1).toUpperCase();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.card}>
          <View style={styles.headRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>SINCRONIZACIÓN EN LA NUBE · OPCIONAL</Text>
              <Text style={styles.title}>Tu cuenta Astro Souvenir</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.75}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {feedback && (
              <View
                style={[
                  styles.feedbackBox,
                  feedback.kind === "error" && styles.feedbackError,
                  feedback.kind === "ok" && styles.feedbackOk,
                ]}
              >
                <Text
                  style={[
                    styles.feedbackTxt,
                    feedback.kind === "error" && { color: "#F7C5B8" },
                    feedback.kind === "ok" && { color: "#CCEAD9" },
                  ]}
                >
                  {feedback.text}
                </Text>
              </View>
            )}

            {session ? (
              <View>
                <View style={styles.connectedCard}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarTxt}>{initial}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.nameRow}>
                      <Text style={styles.profileName} numberOfLines={1}>
                        {session.displayName}
                      </Text>
                      <View style={styles.providerPill}>
                        <Text style={styles.providerPillTxt}>{session.providerLabel}</Text>
                      </View>
                    </View>
                    <Text style={styles.profileEmail} numberOfLines={1}>
                      {session.email}
                    </Text>
                    <Text style={styles.syncStatusTxt}>{syncStatusLabel}</Text>
                  </View>
                </View>

                <View style={styles.signedActions}>
                  <TouchableOpacity
                    style={styles.syncBtn}
                    onPress={handleSyncNow}
                    disabled={busy}
                    activeOpacity={0.82}
                  >
                    <Text style={styles.syncBtnTxt}>{busy ? "Sincronizando..." : "↻ Sincronizar"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.signOutBtn}
                    onPress={handleSignOut}
                    disabled={busy}
                    activeOpacity={0.82}
                  >
                    <Text style={styles.signOutBtnTxt}>Cerrar sesión</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.signOutHint}>
                  Al cerrar sesión se ocultan tus cartas sincronizadas en este dispositivo; siguen seguras en tu cuenta
                  para cuando vuelvas a ingresar.
                </Text>
              </View>
            ) : (
              <View>
                <Text style={styles.intro}>
                  Podés usar la app sin registrarte. Si iniciás sesión, tus cartas guardadas se respaldan en tu espacio
                  privado y se sincronizan entre tu celular y tu PC.
                </Text>

                <View style={styles.tabsRow}>
                  <TouchableOpacity
                    style={[styles.tabBtn, authMode === "login" && styles.tabBtnActive]}
                    onPress={() => {
                      setAuthMode("login");
                      setFeedback(null);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.tabTxt, authMode === "login" && styles.tabTxtActive]}>Iniciar sesión</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.tabBtn, authMode === "register" && styles.tabBtnActive]}
                    onPress={() => {
                      setAuthMode("register");
                      setFeedback(null);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.tabTxt, authMode === "register" && styles.tabTxtActive]}>Crear cuenta</Text>
                  </TouchableOpacity>
                </View>

                {authMode === "register" && (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Nombre de usuario</Text>
                    <TextInput
                      style={styles.input}
                      value={displayName}
                      onChangeText={setDisplayName}
                      placeholder="¿Cómo querés que te llamemos?"
                      placeholderTextColor={COLORS.textMuted}
                      maxLength={40}
                      autoCapitalize="words"
                    />
                  </View>
                )}

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Correo electrónico</Text>
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="tu@correo.com"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Contraseña</Text>
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Mínimo 6 caracteres"
                    placeholderTextColor={COLORS.textMuted}
                    secureTextEntry
                    autoCapitalize="none"
                  />
                </View>

                <TouchableOpacity
                  style={[styles.primaryBtn, busy && { opacity: 0.65 }]}
                  onPress={handleSubmit}
                  disabled={busy}
                  activeOpacity={0.85}
                >
                  {busy ? (
                    <ActivityIndicator size="small" color={COLORS.bgVoid} />
                  ) : (
                    <Text style={styles.primaryBtnTxt}>
                      {authMode === "register" ? "Crear cuenta gratis" : "Iniciar sesión"}
                    </Text>
                  )}
                </TouchableOpacity>

                {authMode === "login" && (
                  <TouchableOpacity
                    style={styles.linkBtn}
                    onPress={handleResetPassword}
                    disabled={busy}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.linkBtnTxt}>
                      ¿Olvidaste tu contraseña o entraste con Google en la web?
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            <View style={styles.privacyFoot}>
              <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_URL)} activeOpacity={0.75}>
                <Text style={styles.privacyLink}>Política de Privacidad</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(5, 3, 12, 0.82)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "88%",
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.md,
    padding: 18,
  },
  headRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },
  kicker: {
    color: COLORS.goldAccent,
    fontFamily: FONTS.display,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  title: {
    color: COLORS.goldBright,
    fontFamily: FONTS.display,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 2,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    backgroundColor: COLORS.bgElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  closeTxt: { color: COLORS.textSecondary, fontSize: 13, fontWeight: "700" },
  intro: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  feedbackBox: {
    padding: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    backgroundColor: "rgba(20, 14, 42, 0.85)",
    marginBottom: 12,
  },
  feedbackError: {
    borderColor: "rgba(224, 117, 92, 0.55)",
    backgroundColor: "rgba(224, 117, 92, 0.13)",
  },
  feedbackOk: {
    borderColor: "rgba(116, 176, 142, 0.55)",
    backgroundColor: "rgba(116, 176, 142, 0.14)",
  },
  feedbackTxt: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.body,
    fontSize: 12.5,
    lineHeight: 18,
  },
  tabsRow: {
    flexDirection: "row",
    gap: 6,
    padding: 3,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 12,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  tabBtnActive: {
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.borderGold,
  },
  tabTxt: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.display,
    fontSize: 11.5,
  },
  tabTxtActive: {
    color: COLORS.goldBright,
    fontWeight: "700",
  },
  fieldGroup: { marginBottom: 10 },
  label: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.display,
    fontSize: 11,
    letterSpacing: 0.6,
    marginBottom: 5,
  },
  input: {
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.textPrimary,
    fontFamily: FONTS.body,
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: COLORS.goldAccent,
    borderRadius: RADIUS.sm,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },
  primaryBtnTxt: {
    color: COLORS.bgVoid,
    fontFamily: FONTS.display,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  linkBtn: {
    alignItems: "center",
    paddingVertical: 10,
  },
  linkBtnTxt: {
    color: COLORS.goldAccent,
    fontFamily: FONTS.body,
    fontSize: 12,
    textDecorationLine: "underline",
    textAlign: "center",
  },
  connectedCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: "rgba(116, 176, 142, 0.42)",
    marginBottom: 14,
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#1E3A2D",
    borderWidth: 1.5,
    borderColor: COLORS.earth,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTxt: {
    color: "#E4F7EC",
    fontFamily: FONTS.display,
    fontSize: 17,
    fontWeight: "700",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flexWrap: "wrap",
  },
  profileName: {
    color: COLORS.goldBright,
    fontFamily: FONTS.display,
    fontSize: 14.5,
    fontWeight: "700",
  },
  providerPill: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 99,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  providerPillTxt: {
    color: COLORS.goldAccent,
    fontFamily: FONTS.display,
    fontSize: 9.5,
  },
  profileEmail: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.body,
    fontSize: 12,
    marginTop: 2,
  },
  syncStatusTxt: {
    color: "#8CC9A6",
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },
  signedActions: {
    flexDirection: "row",
    gap: 8,
  },
  syncBtn: {
    flex: 1,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: "center",
  },
  syncBtnTxt: {
    color: COLORS.goldBright,
    fontFamily: FONTS.display,
    fontSize: 12,
    fontWeight: "700",
  },
  signOutBtn: {
    flex: 1,
    backgroundColor: "rgba(224, 117, 92, 0.13)",
    borderWidth: 1,
    borderColor: "rgba(224, 117, 92, 0.48)",
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: "center",
  },
  signOutBtnTxt: {
    color: "#F3B5A4",
    fontFamily: FONTS.display,
    fontSize: 12,
    fontWeight: "700",
  },
  signOutHint: {
    color: COLORS.textMuted,
    fontFamily: FONTS.body,
    fontSize: 11.5,
    lineHeight: 16.5,
    textAlign: "center",
    marginTop: 10,
  },
  privacyFoot: {
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
  },
  privacyLink: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.body,
    fontSize: 12,
    textDecorationLine: "underline",
  },
});
