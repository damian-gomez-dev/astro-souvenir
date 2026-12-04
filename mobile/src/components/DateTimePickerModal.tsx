import React, { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { COLORS, FONTS, RADIUS } from "../theme/colors";

const MONTHS_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

interface DateModalProps {
  visible: boolean;
  value: string; // YYYY-MM-DD
  onClose: () => void;
  onConfirm: (nextDate: string) => void;
}

export const BirthDatePickerModal: React.FC<DateModalProps> = ({ visible, value, onClose, onConfirm }) => {
  const [year, setYear] = useState(1997);
  const [month, setMonth] = useState(12);
  const [day, setDay] = useState(15);

  useEffect(() => {
    if (visible && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m, d] = value.split("-").map(Number);
      setYear(y);
      setMonth(m);
      setDay(d);
    }
  }, [visible, value]);

  const maxDays = new Date(year, month, 0).getDate();
  const safeDay = Math.min(day, maxDays);

  const handleConfirm = () => {
    const clampedYear = Math.max(1920, Math.min(2050, year || 1997));
    const finalDate = `${clampedYear}-${String(month).padStart(2, "0")}-${String(safeDay).padStart(2, "0")}`;
    onConfirm(finalDate);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Fecha de Nacimiento</Text>
            <Text style={styles.sheetPreview}>
              {String(safeDay).padStart(2, "0")}/{String(month).padStart(2, "0")}/{year}
            </Text>
          </View>

          <Text style={styles.sectionLbl}>AÑO</Text>
          <View style={styles.yearRow}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setYear((y) => Math.max(1920, y - 10))}>
              <Text style={styles.stepBtnTxt}>-10</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setYear((y) => Math.max(1920, y - 1))}>
              <Text style={styles.stepBtnTxt}>-1</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.yearInput}
              keyboardType="number-pad"
              maxLength={4}
              value={String(year)}
              onChangeText={(t) => {
                const n = Number(t.replace(/\D/g, ""));
                if (!Number.isNaN(n)) setYear(n);
              }}
            />
            <TouchableOpacity style={styles.stepBtn} onPress={() => setYear((y) => Math.min(2050, y + 1))}>
              <Text style={styles.stepBtnTxt}>+1</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setYear((y) => Math.min(2050, y + 10))}>
              <Text style={styles.stepBtnTxt}>+10</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionLbl}>MES</Text>
          <View style={styles.monthsGrid}>
            {MONTHS_ES.map((mName, idx) => {
              const mNum = idx + 1;
              const active = month === mNum;
              return (
                <TouchableOpacity
                  key={mName}
                  onPress={() => setMonth(mNum)}
                  style={[styles.gridPill, active && styles.gridPillActive]}
                >
                  <Text style={[styles.gridPillTxt, active && styles.gridPillTxtActive]}>{mName}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionLbl}>DÍA</Text>
          <ScrollView style={{ maxHeight: 155 }} contentContainerStyle={styles.daysGrid}>
            {Array.from({ length: maxDays }, (_, i) => i + 1).map((dNum) => {
              const active = safeDay === dNum;
              return (
                <TouchableOpacity
                  key={dNum}
                  onPress={() => setDay(dNum)}
                  style={[styles.dayPill, active && styles.gridPillActive]}
                >
                  <Text style={[styles.gridPillTxt, active && styles.gridPillTxtActive]}>{dNum}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.footerRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelTxt}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
              <Text style={styles.confirmTxt}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

interface TimeModalProps {
  visible: boolean;
  value: string; // HH:MM
  onClose: () => void;
  onConfirm: (nextTime: string) => void;
}

export const BirthTimePickerModal: React.FC<TimeModalProps> = ({ visible, value, onClose, onConfirm }) => {
  const [hour, setHour] = useState(15);
  const [minute, setMinute] = useState(0);

  useEffect(() => {
    if (visible && /^\d{2}:\d{2}$/.test(value)) {
      const [h, m] = value.split(":").map(Number);
      setHour(h);
      setMinute(m);
    }
  }, [visible, value]);

  const handleConfirm = () => {
    onConfirm(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Hora de Nacimiento</Text>
            <Text style={styles.sheetPreview}>
              {String(hour).padStart(2, "0")}:{String(minute).padStart(2, "0")} hs
            </Text>
          </View>

          <Text style={styles.sectionLbl}>HORA (00 – 23)</Text>
          <View style={styles.hoursGrid}>
            {Array.from({ length: 24 }, (_, h) => h).map((h) => {
              const active = hour === h;
              return (
                <TouchableOpacity
                  key={h}
                  onPress={() => setHour(h)}
                  style={[styles.hourPill, active && styles.gridPillActive]}
                >
                  <Text style={[styles.gridPillTxt, active && styles.gridPillTxtActive]}>
                    {String(h).padStart(2, "0")}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionLbl}>MINUTOS</Text>
          <View style={styles.yearRow}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setMinute((m) => (m + 55) % 60)}>
              <Text style={styles.stepBtnTxt}>-5</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setMinute((m) => (m + 59) % 60)}>
              <Text style={styles.stepBtnTxt}>-1</Text>
            </TouchableOpacity>
            <Text style={styles.minuteDisplay}>{String(minute).padStart(2, "0")}</Text>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setMinute((m) => (m + 1) % 60)}>
              <Text style={styles.stepBtnTxt}>+1</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setMinute((m) => (m + 5) % 60)}>
              <Text style={styles.stepBtnTxt}>+5</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.quickMinRow}>
            {[0, 15, 30, 45].map((qm) => (
              <TouchableOpacity
                key={qm}
                onPress={() => setMinute(qm)}
                style={[styles.quickMinPill, minute === qm && styles.gridPillActive]}
              >
                <Text style={[styles.gridPillTxt, minute === qm && styles.gridPillTxtActive]}>
                  :{String(qm).padStart(2, "0")}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.footerRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelTxt}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
              <Text style={styles.confirmTxt}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export function formatSlashDateEs(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

export function formatFriendlyDateEs(isoDate: string): string {
  return formatSlashDateEs(isoDate);
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(4, 2, 9, 0.84)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: COLORS.bgSurface,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderTopWidth: 1.2,
    borderColor: COLORS.borderGold,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
    gap: 10,
  },
  sheetHandle: {
    width: 38,
    height: 3,
    borderRadius: 99,
    backgroundColor: COLORS.goldAntique,
    opacity: 0.65,
    alignSelf: "center",
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  sheetTitle: { color: COLORS.textPrimary, fontFamily: FONTS.display, fontSize: 17, fontWeight: "700" },
  sheetPreview: { color: COLORS.goldBright, fontFamily: FONTS.display, fontSize: 15, fontWeight: "700" },
  sectionLbl: { color: COLORS.goldAntique, fontSize: 10, fontWeight: "700", letterSpacing: 1.8, marginTop: 2 },
  yearRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  stepBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  stepBtnTxt: { color: COLORS.goldAccent, fontSize: 12.5, fontWeight: "700" },
  yearInput: {
    flex: 1,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.xs,
    color: COLORS.textPrimary,
    fontFamily: FONTS.display,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
    paddingVertical: 8,
  },
  minuteDisplay: {
    flex: 1,
    color: COLORS.textPrimary,
    fontFamily: FONTS.display,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  monthsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  gridPill: {
    width: "23%",
    paddingVertical: 9,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
  },
  daysGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  dayPill: {
    width: "12.8%",
    paddingVertical: 8,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
  },
  hoursGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  hourPill: {
    width: "15%",
    paddingVertical: 8,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
  },
  quickMinRow: { flexDirection: "row", gap: 8, marginTop: 2 },
  quickMinPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
  },
  gridPillActive: {
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.goldAccent,
  },
  gridPillTxt: { color: COLORS.textSecondary, fontFamily: FONTS.display, fontSize: 12.5 },
  gridPillTxtActive: { color: COLORS.goldBright, fontWeight: "700" },
  footerRow: { flexDirection: "row", gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 0.9,
    paddingVertical: 12,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: "center",
  },
  cancelTxt: { color: COLORS.textSecondary, fontFamily: FONTS.display, fontSize: 13.5 },
  confirmBtn: {
    flex: 1.4,
    paddingVertical: 12,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.goldAccent,
    alignItems: "center",
  },
  confirmTxt: { color: COLORS.bgVoid, fontFamily: FONTS.display, fontSize: 14, fontWeight: "700", letterSpacing: 0.5 },
});
