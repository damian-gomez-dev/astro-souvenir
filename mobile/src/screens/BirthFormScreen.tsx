import React, { useEffect, useMemo, useState } from "react";
import { Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { IconCalendarArcane, IconClockArcane, IconStarSeal } from "../components/AstroGlyphs";
import { BirthDatePickerModal, BirthTimePickerModal, formatSlashDateEs } from "../components/DateTimePickerModal";
import { ArcaneCard, OrnamentalDivider } from "../components/MysticChrome";
import { searchOfflineCities } from "../core/locations";
import { EMPTY_BIRTH_FORM_INPUT } from "../core/storage";
import { COLORS, FONTS, RADIUS } from "../theme/colors";
import { BirthProfileInput, ChartTypeKey, HouseSystemCode, OfflineCity, SavedBirthProfile, SolarReturnOptions } from "../types/astrology";

interface Props {
  initialInput: BirthProfileInput | null;
  initialChartType: ChartTypeKey;
  initialSolarReturnOptions: SolarReturnOptions;
  initialTransitDate: string;
  initialSynastryIds: { aId: string | null; bId: string | null };
  savedProfiles: SavedBirthProfile[];
  guardNotice?: string | null;
  onCalculate: (
    input: BirthProfileInput,
    chartType: ChartTypeKey,
    srOpts: SolarReturnOptions,
    transitDate?: string
  ) => Promise<void> | void;
  onCalculatePairChart: (
    aId: string,
    bId: string,
    mode: "synastry" | "solar_return_composite",
    srOpts?: SolarReturnOptions
  ) => void;
  onChartTypeChange: (chartType: ChartTypeKey) => void;
  onSaveProfile: (input: BirthProfileInput) => Promise<SavedBirthProfile | void> | void;
  onSetFavorite: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onSelectSavedProfile: (profile: SavedBirthProfile) => void;
  onOpenTutorial?: (track: "app" | "astro") => void;
}

export const BirthFormScreen: React.FC<Props> = ({
  initialInput,
  initialChartType,
  initialSolarReturnOptions,
  initialTransitDate,
  initialSynastryIds,
  savedProfiles,
  guardNotice,
  onCalculate,
  onCalculatePairChart,
  onChartTypeChange,
  onSaveProfile,
  onSetFavorite,
  onDeleteProfile,
  onSelectSavedProfile,
  onOpenTutorial,
}) => {
  const seed = initialInput || EMPTY_BIRTH_FORM_INPUT;
  // editingId solo se activa cuando el usuario presiona explícitamente "Editar" en una carta guardada
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [editingName, setEditingName] = useState<string | null>(null);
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

  const [chartType, setChartType] = useState<ChartTypeKey>(initialChartType);
  const [synAId, setSynAId] = useState<string | null>(initialSynastryIds.aId || savedProfiles[0]?.id || null);
  const [synBId, setSynBId] = useState<string | null>(initialSynastryIds.bId || savedProfiles[1]?.id || null);
  const [srYearText, setSrYearText] = useState(String(initialSolarReturnOptions.targetYear || new Date().getFullYear()));
  const [srCityQuery, setSrCityQuery] = useState(initialSolarReturnOptions.locationName || "");
  const [srLat, setSrLat] = useState<number | undefined>(initialSolarReturnOptions.latitude);
  const [srLon, setSrLon] = useState<number | undefined>(initialSolarReturnOptions.longitude);
  const [srTz, setSrTz] = useState<string | undefined>(initialSolarReturnOptions.timezone);
  const [showSrCitySuggestions, setShowSrCitySuggestions] = useState(false);
  const getLocalToday = () => {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  };
  const [transitDate, setTransitDate] = useState<string>(initialTransitDate || getLocalToday());
  const [transitDateModalOpen, setTransitDateModalOpen] = useState(false);

  const [savedDropdownOpen, setSavedDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [paramsModalOpen, setParamsModalOpen] = useState(false);
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [timeModalOpen, setTimeModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [mainError, setMainError] = useState<string | null>(null);
  const [paramsError, setParamsError] = useState<string | null>(null);

  useEffect(() => {
    if (savedProfiles.length === 0) {
      setEditingId(undefined);
      setEditingName(null);
      setSavedDropdownOpen(false);
      setSynAId(null);
      setSynBId(null);
    } else {
      if (editingId && !savedProfiles.some((p) => p.id === editingId)) {
        setEditingId(undefined);
        setEditingName(null);
      }
      if (!synAId || !savedProfiles.some((p) => p.id === synAId)) {
        setSynAId(savedProfiles[0].id);
      }
      if (savedProfiles.length >= 2 && (!synBId || !savedProfiles.some((p) => p.id === synBId) || synBId === synAId)) {
        const second = savedProfiles.find((p) => p.id !== (synAId || savedProfiles[0].id));
        if (second) setSynBId(second.id);
      }
    }
  }, [savedProfiles, editingId, synAId, synBId]);

  const cityResults = useMemo(() => searchOfflineCities(cityQuery, 10), [cityQuery]);
  const srCityResults = useMemo(() => searchOfflineCities(srCityQuery, 10), [srCityQuery]);
  const activeSaved =
    savedProfiles.find((p) => p.id === (editingId || initialInput?.id)) ||
    savedProfiles.find((p) => p.isFavorite) ||
    savedProfiles[0];

  const loadIntoForm = (p: SavedBirthProfile, selectOnly: boolean) => {
    setEditingId(selectOnly ? undefined : p.id);
    setEditingName(selectOnly ? null : p.fullName);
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
    setMainError(null);
    setSavedDropdownOpen(false);
    if (selectOnly) {
      onSelectSavedProfile(p);
    } else {
      setProfileModalOpen(true);
    }
  };

  const openNewProfileModal = () => {
    setEditingId(undefined);
    setEditingName(null);
    setFullName("");
    setBirthDate(EMPTY_BIRTH_FORM_INPUT.birthDate);
    setBirthTime(EMPTY_BIRTH_FORM_INPUT.birthTime);
    setUnknownTime(false);
    setCityQuery("");
    setCityConfirmed(false);
    setSavedDropdownOpen(false);
    setFormError(null);
    setProfileModalOpen(true);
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

  // Acción del botón principal "Ver ..." en Datos
  const handleViewChartPress = async () => {
    setMainError(null);
    if (chartType === "synastry" || chartType === "solar_return_composite") {
      if (savedProfiles.length < 2) {
        setMainError(
          chartType === "solar_return_composite"
            ? "Necesitas al menos 2 cartas guardadas para ver una Revolución Solar Compuesta. Toca '+ Nueva carta' para agregar otra persona."
            : "Necesitas al menos 2 cartas guardadas para ver una Sinastría de Parejas. Toca '+ Nueva carta' para agregar otra persona."
        );
        return;
      }
      setParamsError(null);
      setParamsModalOpen(true);
      return;
    }

    if (!activeSaved) {
      openNewProfileModal();
      return;
    }

    if (chartType === "natal") {
      await onCalculate(activeSaved, "natal", { targetYear: Number(srYearText) || new Date().getFullYear() });
      return;
    }

    // Revolución Solar o Tránsitos: pedir datos adicionales en ventana emergente
    setParamsError(null);
    setParamsModalOpen(true);
  };

  // Confirmar datos adicionales desde el modal de parámetros
  const handleConfirmParamsPress = async () => {
    let parsedYear = Number(srYearText.trim());
    if (!Number.isFinite(parsedYear) || parsedYear < 1920 || parsedYear > 2050) {
      parsedYear = new Date().getFullYear();
      setSrYearText(String(parsedYear));
    }
    let srOpts: SolarReturnOptions = { targetYear: parsedYear };
    if ((chartType === "solar_return" || chartType === "solar_return_composite") && srCityQuery.trim()) {
      if (srLat !== undefined && srLon !== undefined && srTz) {
        srOpts = { targetYear: parsedYear, locationName: srCityQuery.trim(), latitude: srLat, longitude: srLon, timezone: srTz };
      } else {
        const bestSr = searchOfflineCities(srCityQuery.trim(), 1)[0];
        if (bestSr) {
          srOpts = {
            targetYear: parsedYear,
            locationName: bestSr.displayName,
            latitude: bestSr.latitude,
            longitude: bestSr.longitude,
            timezone: bestSr.timezone,
          };
        }
      }
    }

    if (chartType === "synastry" || chartType === "solar_return_composite") {
      if (savedProfiles.length < 2) {
        setParamsError("Necesitas al menos 2 cartas natales guardadas para comparar.");
        return;
      }
      const idA = synAId || savedProfiles[0].id;
      const idB = synBId || savedProfiles.find((p) => p.id !== idA)?.id || null;
      if (!idA || !idB || idA === idB) {
        setParamsError("Selecciona dos personas distintas de tus cartas guardadas.");
        return;
      }
      setParamsError(null);
      setParamsModalOpen(false);
      onCalculatePairChart(idA, idB, chartType, srOpts);
      return;
    }

    if (!activeSaved) {
      setParamsModalOpen(false);
      openNewProfileModal();
      return;
    }

    setParamsError(null);
    setParamsModalOpen(false);
    await onCalculate(activeSaved, chartType, srOpts, transitDate);
  };

  // Guardar carta nueva o editada desde el modal emergente
  const handleSaveProfileModalPress = async () => {
    const valid = buildValidatedInput();
    if (!valid) return;
    await onSaveProfile(valid);
    setEditingId(undefined);
    setEditingName(null);
    setProfileModalOpen(false);
    setMainError(null);
  };

  const handleDeleteRow = (id: string) => {
    if (editingId === id) {
      setEditingId(undefined);
      setEditingName(null);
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
          <TouchableOpacity onPress={openNewProfileModal} style={styles.newPersonBtn}>
            <Text style={styles.newPersonBtnTxt}>+ Nueva carta</Text>
          </TouchableOpacity>
        </View>

        <ArcaneCard style={styles.dropdownCard}>
          <TouchableOpacity
            style={styles.dropdownTrigger}
            onPress={() => {
              if (savedProfiles.length === 0) {
                openNewProfileModal();
              } else {
                setSavedDropdownOpen((v) => !v);
              }
            }}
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
                    : "Toca para crear tu primera carta natal"}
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

      <OrnamentalDivider label="CONSULTA ASTRAL" />

      <Text style={styles.heading}>Elegir carta a consultar</Text>
      <Text style={styles.subHeading} numberOfLines={2}>
        Selecciona una persona guardada y el tipo de carta que deseas ver.
      </Text>

      <ArcaneCard style={styles.card}>
        {/* Tipo de carta: separadas entre Completas y Verificadas vs. En Proceso */}
        <View style={styles.field}>
          <Text style={styles.label}>TIPO DE CARTA</Text>

          {/* Grupo 1: Completas y verificadas */}
          <View style={[styles.chartTierBox, styles.chartTierBoxVerified]}>
            <View style={styles.chartTierHead}>
              <View style={[styles.tierDot, styles.tierDotVerified]} />
              <Text style={[styles.chartTierTitle, styles.chartTierTitleVerified]}>COMPLETAS Y VERIFICADAS</Text>
            </View>
            <View style={styles.chartTypeGrid}>
              {(
                [
                  ["natal", "Carta Natal"],
                  ["solar_return", "Revolución Solar"],
                ] as const
              ).map(([key, label]) => {
                const isSelected = chartType === key;
                return (
                  <TouchableOpacity
                    key={key}
                    activeOpacity={0.85}
                    onPress={() => {
                      setChartType(key);
                      onChartTypeChange(key);
                      setMainError(null);
                    }}
                    style={[
                      styles.chartTypePill,
                      isSelected ? styles.chartTypePillActive : styles.chartTypePillIdle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chartTypeTxt,
                        isSelected ? styles.chartTypeTxtActive : styles.chartTypeTxtIdle,
                      ]}
                      numberOfLines={2}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Grupo 2: En proceso · En calibración */}
          <View style={[styles.chartTierBox, styles.chartTierBoxBeta]}>
            <View style={styles.chartTierHead}>
              <View style={[styles.tierDot, styles.tierDotBeta]} />
              <Text style={[styles.chartTierTitle, styles.chartTierTitleBeta]}>EN PROCESO · EN CALIBRACIÓN</Text>
            </View>
            <Text style={styles.chartTierNote}>
              Estas modalidades están en desarrollo y sus lecturas aún no son tan confiables como las anteriores.
            </Text>
            <View style={styles.chartTypeGrid}>
              {(
                [
                  ["solar_return_composite", "Revolución Solar Compuesta", false],
                  ["synastry", "Sinastría de Parejas", false],
                  ["transits", "Tránsitos", true],
                ] as const
              ).map(([key, label, fullRow]) => {
                const isSelected = chartType === key;
                return (
                  <TouchableOpacity
                    key={key}
                    activeOpacity={0.85}
                    onPress={() => {
                      setChartType(key);
                      onChartTypeChange(key);
                      setMainError(null);
                    }}
                    style={[
                      styles.chartTypePill,
                      fullRow && { width: "100%" },
                      isSelected ? styles.chartTypePillActive : styles.chartTypePillBeta,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chartTypeTxt,
                        isSelected ? styles.chartTypeTxtActive : styles.chartTypeTxtIdle,
                      ]}
                      numberOfLines={2}
                    >
                      {label}
                    </Text>
                    <View style={styles.betaTag}>
                      <Text style={styles.betaTagTxt}>EN PROCESO</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {mainError && <Text style={styles.errorTxt}>{mainError}</Text>}

        <TouchableOpacity style={styles.primaryBtn} onPress={handleViewChartPress} activeOpacity={0.86}>
          <Text style={styles.primaryBtnTxt}>
            {chartType === "synastry"
              ? "Ver Sinastría de Parejas"
              : chartType === "solar_return_composite"
              ? "Ver Rev. Solar Compuesta"
              : chartType === "solar_return"
              ? "Ver Revolución Solar"
              : chartType === "transits"
              ? "Ver Tránsitos"
              : "Ver Carta Natal"}
          </Text>
        </TouchableOpacity>
      </ArcaneCard>

      {/* Botones permanentes de Tutorial de la App y Astrología Básica */}
      {onOpenTutorial && (
        <View style={styles.tutSection}>
          <Text style={styles.kicker}>GUÍAS INTERACTIVAS</Text>
          <View style={styles.tutGrid}>
            <TouchableOpacity
              style={styles.tutBtn}
              activeOpacity={0.82}
              onPress={() => onOpenTutorial("app")}
            >
              <View style={styles.tutIcoBox}>
                <Text style={styles.tutIcoTxt}>▶</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.tutBtnTitle}>Cómo usar la app</Text>
                <Text style={styles.tutBtnSub}>Tutorial en 3 pasos</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tutBtn, styles.tutBtnAstro]}
              activeOpacity={0.82}
              onPress={() => onOpenTutorial("astro")}
            >
              <View style={[styles.tutIcoBox, styles.tutIcoBoxAstro]}>
                <Text style={[styles.tutIcoTxt, styles.tutIcoTxtAstro]}>✦</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.tutBtnTitle}>Astrología básica</Text>
                <Text style={styles.tutBtnSub}>Signos, casas y aspectos</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Modal 1: Creación y Edición de Cartas Natales */}
      <Modal
        visible={profileModalOpen && !dateModalOpen && !timeModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProfileModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.formModalSheet}>
            <View style={styles.floatingHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.kicker}>{editingId ? "EDITAR REGISTRO NATAL" : "REGISTRO NATAL"}</Text>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {editingId ? `Editar: ${editingName || fullName}` : "Nueva carta natal"}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setProfileModalOpen(false)}>
                <Text style={styles.closeFloatingTxt}>Cerrar</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 520 }} contentContainerStyle={{ padding: 14, gap: 13 }} keyboardShouldPersistTaps="handled">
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

              {formError && <Text style={styles.errorTxt}>{formError}</Text>}

              <View style={styles.modalActionsRow}>
                <TouchableOpacity
                  style={[styles.secondaryBtn, { flex: 0.9 }]}
                  onPress={() => setProfileModalOpen(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.secondaryBtnTxt}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.primaryBtn, { flex: 1.3 }]}
                  onPress={handleSaveProfileModalPress}
                  activeOpacity={0.86}
                >
                  <Text style={styles.primaryBtnTxt}>{editingId ? "Guardar cambios" : "Guardar carta"}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal 2: Parámetros Adicionales según el tipo de carta elegido */}
      <Modal
        visible={paramsModalOpen && !transitDateModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setParamsModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.formModalSheet}>
            <View style={styles.floatingHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.kicker}>
                  {chartType === "solar_return"
                    ? "REVOLUCIÓN SOLAR"
                    : chartType === "synastry"
                    ? "SINASTRÍA DE PAREJAS"
                    : chartType === "solar_return_composite"
                    ? "REVOLUCIÓN SOLAR COMPUESTA"
                    : "TRÁNSITOS ASTROLÓGICOS"}
                </Text>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {chartType === "solar_return"
                    ? "Año y lugar del retorno"
                    : chartType === "synastry"
                    ? "Seleccionar las dos personas"
                    : chartType === "solar_return_composite"
                    ? "Pareja y año del ciclo"
                    : "Elegir fecha de consulta"}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setParamsModalOpen(false)}>
                <Text style={styles.closeFloatingTxt}>Cerrar</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 500 }} contentContainerStyle={{ padding: 14, gap: 13 }} keyboardShouldPersistTaps="handled">
              {(chartType === "synastry" || chartType === "solar_return_composite") && (
                <View style={styles.srOptionsBox}>
                  <Text style={styles.label}>
                    {chartType === "solar_return_composite"
                      ? "SELECCIONAR LAS DOS PERSONAS (REVOLUCIONES SOLARES)"
                      : "SELECCIONAR LAS DOS CARTAS NATALES"}
                  </Text>
                  <View style={styles.field}>
                    <Text style={styles.srSubLabel}>Persona 1 (anillo interior dorado)</Text>
                    <View style={styles.synPickWrap}>
                      {savedProfiles.map((p) => {
                        const sel = synAId === p.id;
                        return (
                          <TouchableOpacity
                            key={`a-${p.id}`}
                            onPress={() => {
                              setSynAId(p.id);
                              if (synBId === p.id) {
                                const other = savedProfiles.find((x) => x.id !== p.id);
                                if (other) setSynBId(other.id);
                              }
                            }}
                            style={[styles.synPickPill, sel && styles.synPickPillA]}
                          >
                            <Text style={[styles.synPickTxt, sel && styles.synPickTxtA]} numberOfLines={1}>
                              {p.fullName}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <View style={styles.field}>
                    <Text style={styles.srSubLabel}>Persona 2 (anillo exterior amatista)</Text>
                    <View style={styles.synPickWrap}>
                      {savedProfiles.map((p) => {
                        const sel = synBId === p.id;
                        const sameAsA = synAId === p.id;
                        return (
                          <TouchableOpacity
                            key={`b-${p.id}`}
                            disabled={sameAsA}
                            onPress={() => setSynBId(p.id)}
                            style={[
                              styles.synPickPill,
                              sel && styles.synPickPillB,
                              sameAsA && { opacity: 0.32 },
                            ]}
                          >
                            <Text style={[styles.synPickTxt, sel && styles.synPickTxtB]} numberOfLines={1}>
                              {p.fullName}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </View>
              )}

              {(chartType === "solar_return" || chartType === "solar_return_composite") && (
                <View style={styles.srOptionsBox}>
                  <Text style={styles.label}>AÑO Y LUGAR DEL RETORNO SOLAR</Text>
                  <View style={styles.srYearRow}>
                    <Text style={styles.srSubLabel}>Año del retorno</Text>
                    <View style={styles.srStepper}>
                      <TouchableOpacity
                        style={styles.srStepBtn}
                        onPress={() => setSrYearText((y) => String(Math.max(1920, (Number(y) || new Date().getFullYear()) - 1)))}
                      >
                        <Text style={styles.srStepBtnTxt}>−</Text>
                      </TouchableOpacity>
                      <TextInput
                        style={styles.srYearInput}
                        value={srYearText}
                        onChangeText={setSrYearText}
                        keyboardType="number-pad"
                        maxLength={4}
                      />
                      <TouchableOpacity
                        style={styles.srStepBtn}
                        onPress={() => setSrYearText((y) => String(Math.min(2050, (Number(y) || new Date().getFullYear()) + 1)))}
                      >
                        <Text style={styles.srStepBtnTxt}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.field}>
                    <Text style={styles.srSubLabel}>Lugar de residencia / cumpleaños (opcional)</Text>
                    <TextInput
                      style={styles.input}
                      value={srCityQuery}
                      onFocus={() => setShowSrCitySuggestions(true)}
                      onChangeText={(txt) => {
                        setSrCityQuery(txt);
                        setSrLat(undefined);
                        setSrLon(undefined);
                        setSrTz(undefined);
                        setShowSrCitySuggestions(true);
                      }}
                      placeholder="Mismo lugar de nacimiento"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    {showSrCitySuggestions && srCityQuery.trim().length > 0 && srCityResults.length > 0 && (
                      <View style={styles.dropdown}>
                        {srCityResults.map((c) => (
                          <TouchableOpacity
                            key={c.id}
                            style={styles.dropdownItem}
                            onPress={() => {
                              setSrCityQuery(c.displayName);
                              setSrLat(c.latitude);
                              setSrLon(c.longitude);
                              setSrTz(c.timezone);
                              setShowSrCitySuggestions(false);
                            }}
                          >
                            <Text style={styles.dropdownName}>{c.displayName}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              )}

              {chartType === "transits" && (
                <View style={styles.srOptionsBox}>
                  <Text style={styles.label}>FECHA DE TRÁNSITOS</Text>
                  <View style={styles.srYearRow}>
                    <TouchableOpacity
                      style={[styles.pickerTrigger, { flex: 1 }]}
                      onPress={() => setTransitDateModalOpen(true)}
                    >
                      <IconCalendarArcane size={15} color={COLORS.goldAccent} />
                      <Text style={styles.pickerVal}>{formatSlashDateEs(transitDate)}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.srStepBtn}
                      onPress={() => setTransitDate(getLocalToday())}
                    >
                      <Text style={[styles.srStepBtnTxt, { fontSize: 11 }]}>Hoy</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={[styles.srSubLabel, { marginTop: 4, fontSize: 11 }]}>
                    Al elegir Hoy se calcula al instante exacto de tu consulta (día y hora).
                  </Text>
                </View>
              )}

              {paramsError && <Text style={styles.errorTxt}>{paramsError}</Text>}

              <View style={styles.modalActionsRow}>
                <TouchableOpacity
                  style={[styles.secondaryBtn, { flex: 0.9 }]}
                  onPress={() => setParamsModalOpen(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.secondaryBtnTxt}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.primaryBtn, { flex: 1.35 }]}
                  onPress={handleConfirmParamsPress}
                  activeOpacity={0.86}
                >
                  <Text style={styles.primaryBtnTxt}>
                    {chartType === "synastry"
                      ? "Ver Sinastría de Parejas"
                      : chartType === "solar_return_composite"
                      ? "Ver Rev. Solar Compuesta"
                      : chartType === "solar_return"
                      ? "Ver Revolución Solar"
                      : "Ver Tránsitos"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <BirthDatePickerModal
        visible={dateModalOpen}
        value={birthDate}
        onClose={() => setDateModalOpen(false)}
        onConfirm={setBirthDate}
      />
      <BirthDatePickerModal
        visible={transitDateModalOpen}
        value={transitDate}
        onClose={() => setTransitDateModalOpen(false)}
        onConfirm={setTransitDate}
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
  editBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  editBannerTxt: { color: COLORS.goldBright, fontFamily: FONTS.body, fontSize: 12, fontWeight: "700", flex: 1 },
  editCancelTxt: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11.5, fontWeight: "600", marginLeft: 8 },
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
  chartTypePillIdle: { borderColor: COLORS.borderSubtle, backgroundColor: COLORS.bgInput },
  chartTypePillBeta: { borderColor: "rgba(185, 157, 242, 0.28)", backgroundColor: COLORS.bgInput },
  chartTierBox: {
    borderRadius: RADIUS.sm,
    padding: 10,
    borderWidth: 1,
    gap: 7,
  },
  chartTierBoxVerified: {
    borderColor: "rgba(116, 176, 142, 0.34)",
    backgroundColor: "rgba(116, 176, 142, 0.05)",
  },
  chartTierBoxBeta: {
    marginTop: 4,
    borderStyle: "dashed",
    borderColor: "rgba(185, 157, 242, 0.36)",
    backgroundColor: "rgba(185, 157, 242, 0.05)",
  },
  chartTierHead: { flexDirection: "row", alignItems: "center", gap: 6 },
  tierDot: { width: 7, height: 7, borderRadius: 4 },
  tierDotVerified: { backgroundColor: "#74B08E" },
  tierDotBeta: { backgroundColor: "#B99DF2" },
  chartTierTitle: { fontFamily: FONTS.display, fontSize: 9.5, fontWeight: "700", letterSpacing: 1.4 },
  chartTierTitleVerified: { color: "#8FD1A9" },
  chartTierTitleBeta: { color: "#CBB6F7" },
  chartTierNote: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 11, lineHeight: 15.5 },
  betaTag: {
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 3,
    backgroundColor: "rgba(185, 157, 242, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(185, 157, 242, 0.34)",
  },
  betaTagTxt: { color: "#D9C8FC", fontFamily: FONTS.display, fontSize: 8.5, fontWeight: "700", letterSpacing: 0.7 },
  betaNoticeBox: {
    marginTop: 4,
    backgroundColor: "rgba(185, 157, 242, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(185, 157, 242, 0.36)",
    borderRadius: RADIUS.xs,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  betaNoticeTxt: { color: COLORS.textBody, fontFamily: FONTS.body, fontSize: 11.5, lineHeight: 16.5 },
  formModalSheet: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: "#151029",
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    overflow: "hidden",
  },
  modalTitle: {
    color: COLORS.goldBright,
    fontFamily: FONTS.display,
    fontSize: 17,
    fontWeight: "700",
    marginTop: 2,
  },
  modalActionsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  chartTypePillDisabled: {
    borderColor: COLORS.borderSubtle,
    backgroundColor: COLORS.bgInput,
    opacity: 0.44,
  },
  chartTypeTxt: { fontFamily: FONTS.body, fontSize: 12, textAlign: "center", lineHeight: 15 },
  chartTypeTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  chartTypeTxtIdle: { color: COLORS.textPrimary, fontWeight: "600" },
  chartTypeTxtDisabled: { color: COLORS.textSecondary, fontWeight: "600" },
  soonTag: {
    color: COLORS.textMuted,
    fontFamily: FONTS.body,
    fontSize: 9.5,
    marginTop: 3,
    letterSpacing: 0.4,
  },
  srOptionsBox: {
    backgroundColor: "rgba(26,19,48,0.68)",
    borderRadius: RADIUS.sm,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    gap: 10,
  },
  srYearRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  srSubLabel: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12, fontWeight: "600" },
  srStepper: { flexDirection: "row", alignItems: "center", gap: 6 },
  srStepBtn: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  srStepBtnTxt: { color: COLORS.goldBright, fontSize: 16, fontWeight: "700" },
  srYearInput: {
    width: 68,
    textAlign: "center",
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    paddingVertical: 5,
    color: COLORS.goldBright,
    fontFamily: FONTS.display,
    fontSize: 14,
    fontWeight: "700",
  },
  synPickWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  synPickPill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  synPickPillA: { borderColor: COLORS.goldAccent, backgroundColor: COLORS.goldSoft },
  synPickPillB: { borderColor: "#B99DF6", backgroundColor: "rgba(185,157,246,0.16)" },
  synPickTxt: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 12, fontWeight: "600" },
  synPickTxtA: { color: COLORS.goldBright, fontWeight: "700" },
  synPickTxtB: { color: "#E5D5FF", fontWeight: "700" },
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
  tutSection: { gap: 8, marginTop: 4 },
  tutGrid: { flexDirection: "row", gap: 9 },
  tutBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 11,
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
  },
  tutBtnAstro: {
    borderColor: "rgba(185,157,242,0.5)",
    backgroundColor: "rgba(31,20,58,0.82)",
  },
  tutIcoBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  tutIcoBoxAstro: {
    backgroundColor: "rgba(167,134,240,0.16)",
    borderColor: "rgba(185,157,242,0.55)",
  },
  tutIcoTxt: { color: COLORS.goldBright, fontSize: 11, fontWeight: "700" },
  tutIcoTxtAstro: { color: "#DFCFFF" },
  tutBtnTitle: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 11.5, fontWeight: "700" },
  tutBtnSub: { color: COLORS.textSecondary, fontFamily: FONTS.body, fontSize: 10, marginTop: 1 },
});
