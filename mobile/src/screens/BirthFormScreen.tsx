import React, { useEffect, useMemo, useState } from "react";
import { Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { IconCalendarArcane, IconClockArcane, IconStarSeal } from "../components/AstroGlyphs";
import { BirthDatePickerModal, BirthTimePickerModal, formatSlashDateEs } from "../components/DateTimePickerModal";
import { ArcaneCard, OrnamentalDivider } from "../components/MysticChrome";
import { searchOfflineCities } from "../core/locations";
import { EMPTY_BIRTH_FORM_INPUT } from "../core/storage";
import { COLORS, FONTS, RADIUS } from "../theme/colors";
import { BirthProfileInput, HouseSystemCode, OfflineCity, SavedBirthProfile } from "../types/astrology";

interface Props {
  initialInput: BirthProfileInput | null;
  savedProfiles: SavedBirthProfile[];
  guardNotice?: string | null;
  onCalculate: (input: BirthProfileInput) => Promise<void> | void;
  onSaveProfile: (input: BirthProfileInput) => Promise<SavedBirthProfile | void> | void;
  onSetFavorite: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onSelectSavedProfile: (profile: SavedBirthProfile) => void;
}

export const BirthFormScreen: React.FC<Props> = ({
  initialInput,
  savedProfiles,
  guardNotice,
  onCalculate,
  onSaveProfile,
  onSetFavorite,
  onDeleteProfile,
  onSelectSavedProfile,
}) => {
  const seed = initialInput || EMPTY_BIRTH_FORM_INPUT;
  const [editingId, setEditingId] = useState<string | undefined>(seed.id);
  const [fullName, setFullName] = useState(seed.fullName);
  const [birthDate, setBirthDate] = useState(seed.birthDate);
  const [birthTime, setBirthTime] = useState(seed.birthTime);
  const [unknownTime, setUnknownTime] = useState(seed.unknownTime);
  const [cityQuery, setCityQuery] = useState(seed.locationName);
  const [latitude, setLatitude] = useState(seed.latitude);
  const [longitude, setLongitude] = useState(seed.longitude);
  const [timezone, setTimezone] = useState(seed.timezone);
  const [cityConfirmed, setCityConfirmed] = useState(Boolean(seed.locationName));
  const [houseSystem, setHouseSystem] = useState<HouseSystemCode>(seed.houseSystem);

  const [savedDropdownOpen, setSavedDropdownOpen] = useState(false);
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [timeModalOpen, setTimeModalOpen] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (savedProfiles.length === 0) {
      setEditingId(undefined);
      setSavedDropdownOpen(false);
    } else if (editingId && !savedProfiles.some((p) => p.id === editingId)) {
      setEditingId(undefined);
    }
  }, [savedProfiles, editingId]);

  const cityResults = useMemo(() => searchOfflineCities(cityQuery, 6), [cityQuery]);
  const activeSaved = savedProfiles.find((p) => p.id === editingId) || savedProfiles.find((p) => p.isFavorite) || savedProfiles[0];

  const loadIntoForm = (p: SavedBirthProfile, openChartImmediately: boolean) => {
    setEditingId(p.id);
    setFullName(p.fullName);
    setBirthDate(p.birthDate);
    setBirthTime(p.birthTime);
    setUnknownTime(p.unknownTime);
    setCityQuery(p.locationName);
    setLatitude(p.latitude);
    setLongitude(p.longitude);
    setTimezone(p.timezone);
    setCityConfirmed(true);
    setHouseSystem(p.houseSystem);
    setFormError(null);
    setSavedDropdownOpen(false);
    if (openChartImmediately) {
      onSelectSavedProfile(p);
    }
  };

  const resetForNewPerson = () => {
    setEditingId(undefined);
    setFullName("");
    setBirthDate(EMPTY_BIRTH_FORM_INPUT.birthDate);
    setBirthTime(EMPTY_BIRTH_FORM_INPUT.birthTime);
    setUnknownTime(false);
    setCityQuery("");
    setCityConfirmed(false);
    setSavedDropdownOpen(false);
    setFormError(null);
  };

  const pickCity = (c: OfflineCity) => {
    setCityQuery(c.displayName);
    setLatitude(c.latitude);
    setLongitude(c.longitude);
    setTimezone(c.timezone);
    setCityConfirmed(true);
    setShowCitySuggestions(false);
    setFormError(null);
  };

  const buildValidatedInput = (): BirthProfileInput | null => {
    if (!fullName.trim()) {
      setFormError("Ingresa un nombre para identificar tu carta natal.");
      return null;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate.trim())) {
      setFormError("Selecciona una fecha de nacimiento válida.");
      return null;
    }
    if (!unknownTime && !/^\d{2}:\d{2}$/.test(birthTime.trim())) {
      setFormError("Selecciona una hora válida o marca que desconoces tu hora.");
      return null;
    }

    const trimmedCity = cityQuery.trim();
    if (!trimmedCity) {
      setFormError("Ingresa y selecciona el lugar de nacimiento.");
      return null;
    }

    let resolvedLoc = trimmedCity;
    let resolvedLat = latitude;
    let resolvedLon = longitude;
    let resolvedTz = timezone;

    if (!cityConfirmed) {
      const best = searchOfflineCities(trimmedCity, 1)[0];
      if (!best) {
        setFormError("Selecciona una ciudad sugerida de la lista para obtener coordenadas exactas.");
        return null;
      }
      resolvedLoc = best.displayName;
      resolvedLat = best.latitude;
      resolvedLon = best.longitude;
      resolvedTz = best.timezone;
      setCityQuery(best.displayName);
      setLatitude(best.latitude);
      setLongitude(best.longitude);
      setTimezone(best.timezone);
      setCityConfirmed(true);
    }

    setFormError(null);
    return {
      id: editingId,
      fullName: fullName.trim(),
      birthDate: birthDate.trim(),
      birthTime: unknownTime ? "12:00" : birthTime.trim(),
      unknownTime,
      locationName: resolvedLoc,
      latitude: resolvedLat,
      longitude: resolvedLon,
      timezone: resolvedTz,
      houseSystem,
    };
  };

  const handleCalcPress = async () => {
    const valid = buildValidatedInput();
    if (valid) await onCalculate(valid);
  };

  const handleSavePress = async () => {
    const valid = buildValidatedInput();
    if (valid) {
      const saved = await onSaveProfile(valid);
      if (saved && typeof saved === "object" && "id" in saved) {
        setEditingId(saved.id);
      }
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 1800);
    }
  };

  const handleDeleteRow = (id: string) => {
    if (editingId === id) {
      resetForNewPerson();
    }
    onDeleteProfile(id);
  };

  return (
    <View style={styles.container}>
      {guardNotice && (
        <View style={styles.guardBox}>
          <Text style={styles.guardText}>{guardNotice}</Text>
        </View>
      )}

      {/* Desplegable de Cartas Guardadas */}
      <View style={styles.savedSection}>
        <View style={styles.savedHeader}>
          <Text style={styles.kicker}>CARTAS GUARDADAS</Text>
          {savedProfiles.length > 0 && (
            <TouchableOpacity onPress={resetForNewPerson} style={styles.newPersonBtn}>
              <Text style={styles.newPersonBtnTxt}>+ Nueva carta</Text>
            </TouchableOpacity>
          )}
        </View>

        <ArcaneCard style={styles.dropdownCard}>
          <TouchableOpacity
            style={styles.dropdownTrigger}
            disabled={savedProfiles.length === 0}
            onPress={() => setSavedDropdownOpen((v) => !v)}
            activeOpacity={0.78}
          >
            <View style={styles.triggerLeft}>
              <View style={styles.avatarSeal}>
                {activeSaved ? (
                  <Text style={styles.avatarTxt}>{activeSaved.fullName.trim().slice(0, 2).toUpperCase()}</Text>
                ) : (
                  <IconStarSeal size={15} filled={false} color={COLORS.goldAntique} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.triggerNameRow}>
                  {activeSaved?.isFavorite && <IconStarSeal size={13} filled color={COLORS.goldBright} />}
                  <Text style={styles.triggerName} numberOfLines={1}>
                    {activeSaved ? activeSaved.fullName : "Sin cartas guardadas"}
                  </Text>
                </View>
                <Text style={styles.triggerMeta} numberOfLines={1}>
                  {activeSaved
                    ? `${formatSlashDateEs(activeSaved.birthDate)} · ${
                        activeSaved.unknownTime ? "Sin hora" : `${activeSaved.birthTime} hs`
                      }`
                    : "Crea tu primera carta natal para comenzar"}
                </Text>
              </View>
            </View>
            <View style={styles.triggerRight}>
              <Text style={styles.countTxt}>{savedProfiles.length}</Text>
              {savedProfiles.length > 0 && (
                <Text style={styles.chevron}>{savedDropdownOpen ? "▴" : "▾"}</Text>
              )}
            </View>
          </TouchableOpacity>
        </ArcaneCard>

        {/* Menú desplegable flotante superpuesto: no desplaza ni agranda el formulario */}
        <Modal
          visible={savedDropdownOpen && savedProfiles.length > 0}
          transparent
          animationType="fade"
          onRequestClose={() => setSavedDropdownOpen(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setSavedDropdownOpen(false)}
          >
            <TouchableOpacity activeOpacity={1} style={styles.floatingSheet}>
              <View style={styles.floatingHeader}>
                <Text style={styles.kicker}>SELECCIONAR CARTA</Text>
                <TouchableOpacity onPress={() => setSavedDropdownOpen(false)}>
                  <Text style={styles.closeFloatingTxt}>Cerrar</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={{ maxHeight: 330 }}>
                {savedProfiles.map((p) => {
                  const isSelected = p.id === editingId;
                  return (
                    <View key={p.id} style={[styles.savedRowItem, isSelected && styles.savedRowActive]}>
                      <TouchableOpacity
                        style={styles.starBtn}
                        onPress={() => onSetFavorite(p.id)}
                        activeOpacity={0.7}
                        accessibilityLabel="Marcar como carta por defecto"
                      >
                        <IconStarSeal
                          size={17}
                          filled={p.isFavorite}
                          color={p.isFavorite ? COLORS.goldBright : COLORS.textMuted}
                        />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.savedRowMain}
                        onPress={() => loadIntoForm(p, true)}
                        activeOpacity={0.75}
                      >
                        <View style={styles.savedNameLine}>
                          <Text style={styles.savedRowName} numberOfLines={1}>
                            {p.fullName}
                          </Text>
                          {p.isFavorite && <Text style={styles.defaultBadge}>Por defecto</Text>}
                        </View>
                        <Text style={styles.savedRowSub} numberOfLines={1}>
                          {formatSlashDateEs(p.birthDate)} · {p.unknownTime ? "Sin hora" : `${p.birthTime} hs`}
                        </Text>
                      </TouchableOpacity>

                      <View style={styles.rowActions}>
                        <TouchableOpacity style={styles.actionBtn} onPress={() => loadIntoForm(p, false)}>
                          <Text style={styles.actionEditTxt}>Editar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.actionBtn, styles.actionDelBtn]}
                          onPress={() => handleDeleteRow(p.id)}
                        >
                          <Text style={styles.actionDelTxt}>Eliminar</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      </View>

      <OrnamentalDivider label="REGISTRO NATAL" />

      <Text style={styles.heading}>Crear carta astral</Text>
      <Text style={styles.subHeading} numberOfLines={1} adjustsFontSizeToFit>
        Ingresa el instante y el lugar exactos para crear la carta astral.
      </Text>

      <ArcaneCard style={styles.card}>
        <View style={styles.field}>
          <Text style={styles.label}>NOMBRE</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Tu nombre completo"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>

        <View style={styles.row2}>
          <View style={[styles.field, { flex: 1.15 }]}>
            <Text style={styles.label}>FECHA</Text>
            <TouchableOpacity style={styles.pickerTrigger} onPress={() => setDateModalOpen(true)}>
              <IconCalendarArcane size={15} color={COLORS.goldAccent} />
              <Text style={styles.pickerVal}>{formatSlashDateEs(birthDate)}</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.field, { flex: 0.9 }]}>
            <Text style={styles.label}>HORA LOCAL</Text>
            <TouchableOpacity
              disabled={unknownTime}
              style={[styles.pickerTrigger, unknownTime && styles.inputDisabled]}
              onPress={() => setTimeModalOpen(true)}
            >
              <IconClockArcane size={15} color={COLORS.goldAccent} />
              <Text style={styles.pickerVal}>{unknownTime ? "12:00*" : `${birthTime} hs`}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Interruptor Hora Desconocida — textos en una única línea visual */}
        <View style={styles.switchRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.switchTitle} numberOfLines={1} adjustsFontSizeToFit>
              No conozco mi hora exacta de nacimiento
            </Text>
            <Text style={styles.switchDesc} numberOfLines={1} adjustsFontSizeToFit>
              Usa mediodía solar y omite Casas y Ascendente.
            </Text>
          </View>
          <Switch
            value={unknownTime}
            onValueChange={setUnknownTime}
            trackColor={{ false: "#2A2044", true: "rgba(223,190,125,0.45)" }}
            thumbColor={unknownTime ? COLORS.goldBright : "#9B8DB3"}
          />
        </View>

        {unknownTime && (
          <View style={styles.warnBox}>
            <Text style={styles.warnTitle}>Observaciones sin hora exacta</Text>
            <Text style={styles.warnText}>
              • Se omiten las 12 Casas, el Ascendente y el Medio Cielo para preservar la fidelidad de la lectura.{"\n"}
              • La Luna recorre ±6.5° durante el día; sus aspectos pueden variar según la hora real.
            </Text>
          </View>
        )}

        {/* Lugar de nacimiento (sin mostrar coordenadas ni zona horaria) */}
        <View style={styles.field}>
          <Text style={styles.label}>LUGAR DE NACIMIENTO</Text>
          <TextInput
            style={styles.input}
            value={cityQuery}
            onFocus={() => setShowCitySuggestions(true)}
            onChangeText={(txt) => {
              setCityQuery(txt);
              setCityConfirmed(false);
              setShowCitySuggestions(true);
            }}
            placeholder="Ciudad, provincia o país..."
            placeholderTextColor={COLORS.textMuted}
          />
          {showCitySuggestions && cityResults.length > 0 && (
            <View style={styles.dropdown}>
              {cityResults.map((c) => (
                <TouchableOpacity key={c.id} style={styles.dropdownItem} onPress={() => pickCity(c)}>
                  <Text style={styles.dropdownName}>{c.displayName}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Sistema de casas */}
        <View style={styles.field}>
          <Text style={styles.label}>SISTEMA DE CASAS</Text>
          <View style={styles.housePillsRow}>
            {(
              [
                ["P", "Placidus"],
                ["W", "Signos Enteros"],
                ["E", "Iguales"],
              ] as const
            ).map(([code, label]) => {
              const active = houseSystem === code && !unknownTime;
              return (
                <TouchableOpacity
                  key={code}
                  disabled={unknownTime}
                  onPress={() => setHouseSystem(code)}
                  style={[styles.housePill, active && styles.housePillActive, unknownTime && { opacity: 0.35 }]}
                >
                  <Text style={[styles.housePillTxt, active && styles.housePillTxtActive]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Tipo de carta (solo Carta Natal habilitada por ahora) */}
        <View style={styles.field}>
          <Text style={styles.label}>TIPO DE CARTA</Text>
          <View style={styles.chartTypeGrid}>
            {(
              [
                ["natal", "Carta Natal", true],
                ["solar_return", "Revolución Solar", false],
                ["solar_progressed", "Revolución Solar Progresada", false],
                ["synastry", "Sinastría de Parejas", false],
              ] as const
            ).map(([key, label, enabled]) => (
              <TouchableOpacity
                key={key}
                disabled={!enabled}
                activeOpacity={enabled ? 0.85 : 1}
                style={[styles.chartTypePill, enabled ? styles.chartTypePillActive : styles.chartTypePillDisabled]}
              >
                <Text
                  style={[styles.chartTypeTxt, enabled ? styles.chartTypeTxtActive : styles.chartTypeTxtDisabled]}
                  numberOfLines={2}
                >
                  {label}
                </Text>
                {!enabled && <Text style={styles.soonTag}>Próximamente</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {formError && <Text style={styles.errorTxt}>{formError}</Text>}

        <TouchableOpacity style={styles.primaryBtn} onPress={handleCalcPress} activeOpacity={0.86}>
          <Text style={styles.primaryBtnTxt}>Crear Carta Natal</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} onPress={handleSavePress} activeOpacity={0.8}>
          <Text style={styles.secondaryBtnTxt}>
            {savedFeedback
              ? "Guardada en tu registro"
              : editingId
              ? "Actualizar carta guardada"
              : "Guardar en Mis Cartas"}
          </Text>
        </TouchableOpacity>
      </ArcaneCard>

      <BirthDatePickerModal
        visible={dateModalOpen}
        value={birthDate}
        onClose={() => setDateModalOpen(false)}
        onConfirm={setBirthDate}
      />
      <BirthTimePickerModal
        visible={timeModalOpen}
        value={birthTime}
        onClose={() => setTimeModalOpen(false)}
        onConfirm={setBirthTime}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingBottom: 28 },
  guardBox: {
    backgroundColor: COLORS.airSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  guardText: {
    color: COLORS.goldBright,
    fontFamily: FONTS.body,
    fontSize: 12.5,
    fontWeight: "600",
    lineHeight: 18,
  },
  savedSection: { marginBottom: 12 },
  savedHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  kicker: { color: COLORS.goldAntique, fontFamily: FONTS.display, fontSize: 10.5, letterSpacing: 2 },
  newPersonBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  newPersonBtnTxt: { color: COLORS.goldBright, fontFamily: FONTS.body, fontSize: 11.5, fontWeight: "600" },
  dropdownCard: { overflow: "hidden" },
  dropdownTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  triggerLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  avatarSeal: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTxt: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 11, fontWeight: "700" },
  triggerNameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  triggerName: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 14, fontWeight: "700", flexShrink: 1 },
  triggerMeta: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11.5, marginTop: 1 },
  triggerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  countTxt: {
    color: COLORS.goldBright,
    fontSize: 11,
    fontWeight: "700",
    backgroundColor: COLORS.goldSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  chevron: { color: COLORS.goldAccent, fontSize: 14 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(5, 3, 12, 0.72)",
    justifyContent: "flex-start",
    paddingTop: 120,
    paddingHorizontal: 18,
  },
  floatingSheet: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.sm,
    overflow: "hidden",
    elevation: 14,
  },
  floatingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "rgba(6, 4, 12, 0.65)",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  closeFloatingTxt: {
    color: COLORS.goldAccent,
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: "600",
  },
  savedRowItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(217,183,116,0.1)",
    gap: 8,
  },
  savedRowActive: { backgroundColor: COLORS.goldSoft },
  starBtn: {
    padding: 5,
    borderRadius: RADIUS.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  savedRowMain: { flex: 1 },
  savedNameLine: { flexDirection: "row", alignItems: "center", gap: 6 },
  savedRowName: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 13.5, fontWeight: "700", flexShrink: 1 },
  defaultBadge: {
    color: COLORS.goldBright,
    fontFamily: FONTS.body,
    fontSize: 9.5,
    fontWeight: "700",
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: RADIUS.xs,
  },
  savedRowSub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11, marginTop: 1 },
  rowActions: { flexDirection: "row", gap: 6 },
  actionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  actionDelBtn: { borderColor: "rgba(224,117,92,0.4)", backgroundColor: COLORS.fireSoft },
  actionEditTxt: { color: COLORS.goldBright, fontFamily: FONTS.body, fontSize: 11, fontWeight: "600" },
  actionDelTxt: { color: COLORS.fire, fontFamily: FONTS.body, fontSize: 11, fontWeight: "600" },
  heading: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 20, fontWeight: "700", marginTop: 4 },
  subHeading: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.body,
    fontSize: 11.5,
    marginTop: 3,
    marginBottom: 12,
  },
  card: { padding: 15, gap: 13 },
  field: { gap: 6 },
  row2: { flexDirection: "row", gap: 10 },
  label: { color: COLORS.goldAntique, fontFamily: FONTS.body, fontSize: 10.5, fontWeight: "700", letterSpacing: 1.2 },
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
  pickerTrigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 11,
    paddingVertical: 11,
  },
  pickerVal: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 13.5, fontWeight: "600" },
  inputDisabled: { opacity: 0.38 },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(26,19,48,0.68)",
    borderRadius: RADIUS.sm,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  switchTitle: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 12, fontWeight: "700" },
  switchDesc: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 10.8, marginTop: 2 },
  warnBox: {
    backgroundColor: COLORS.airSoft,
    borderWidth: 1,
    borderColor: "rgba(227,192,114,0.38)",
    borderRadius: RADIUS.xs,
    padding: 11,
  },
  warnTitle: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 12.5, fontWeight: "700", marginBottom: 4 },
  warnText: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 12, lineHeight: 18 },
  dropdown: {
    backgroundColor: "#1A1330",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    marginTop: 4,
    overflow: "hidden",
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(217,183,116,0.1)",
  },
  dropdownName: { color: COLORS.textPrimary, fontFamily: FONTS.body, fontSize: 13.5, fontWeight: "500" },
  housePillsRow: { flexDirection: "row", gap: 7 },
  housePill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
  },
  housePillActive: { borderColor: COLORS.goldAccent, backgroundColor: COLORS.goldSoft },
  housePillTxt: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12, fontWeight: "600" },
  housePillTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  chartTypeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chartTypePill: {
    width: "48.6%",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: RADIUS.xs,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  chartTypePillActive: { borderColor: COLORS.goldAccent, backgroundColor: COLORS.goldSoft },
  chartTypePillDisabled: {
    borderColor: COLORS.borderSubtle,
    backgroundColor: COLORS.bgInput,
    opacity: 0.44,
  },
  chartTypeTxt: { fontFamily: FONTS.body, fontSize: 12, textAlign: "center", lineHeight: 15 },
  chartTypeTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  chartTypeTxtDisabled: { color: COLORS.textSecondary, fontWeight: "600" },
  soonTag: {
    color: COLORS.textMuted,
    fontFamily: FONTS.body,
    fontSize: 9.5,
    marginTop: 3,
    letterSpacing: 0.4,
  },
  errorTxt: { color: COLORS.fire, fontFamily: FONTS.body, fontSize: 12, fontWeight: "600" },
  primaryBtn: {
    backgroundColor: COLORS.goldAccent,
    paddingVertical: 13,
    borderRadius: RADIUS.xs,
    alignItems: "center",
    marginTop: 4,
  },
  primaryBtnTxt: { color: COLORS.bgVoid, fontFamily: FONTS.display, fontSize: 14, fontWeight: "700", letterSpacing: 0.9 },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    paddingVertical: 11,
    borderRadius: RADIUS.xs,
    alignItems: "center",
  },
  secondaryBtnTxt: { color: COLORS.goldAccent, fontFamily: FONTS.body, fontSize: 12.5, fontWeight: "700" },
});
