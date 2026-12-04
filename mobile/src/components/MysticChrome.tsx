import React from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import Svg, { Circle, Defs, Line, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { COLORS, FONTS, RADIUS } from "../theme/colors";

/**
 * Fondo nocturno estrellado con arcos sutiles de astrolabio grabado.
 * Da atmósfera de observatorio esotérico sin recargar la legibilidad.
 */
export const StarfieldBackdrop: React.FC = () => {
  const stars = [
    [14, 7, 1.1, 0.45],
    [82, 11, 1.4, 0.55],
    [45, 5, 0.9, 0.35],
    [91, 27, 1.0, 0.35],
    [8, 34, 1.3, 0.42],
    [68, 41, 0.9, 0.28],
    [25, 55, 1.2, 0.32],
    [88, 63, 1.5, 0.45],
    [12, 74, 1.0, 0.38],
    [54, 83, 1.2, 0.35],
    [79, 91, 1.1, 0.4],
    [33, 21, 0.8, 0.3],
    [61, 15, 1.0, 0.4],
  ];

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <RadialGradient id="nebulaTop" cx="50%" cy="12%" r="65%">
            <Stop offset="0%" stopColor="#261845" stopOpacity="0.55" />
            <Stop offset="55%" stopColor="#120B24" stopOpacity="0.28" />
            <Stop offset="100%" stopColor="#06040C" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="nebulaLow" cx="85%" cy="85%" r="55%">
            <Stop offset="0%" stopColor="#2B1C38" stopOpacity="0.35" />
            <Stop offset="100%" stopColor="#06040C" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={100} height={100} fill={COLORS.bgObsidian} />
        <Rect x={0} y={0} width={100} height={100} fill="url(#nebulaTop)" />
        <Rect x={0} y={0} width={100} height={100} fill="url(#nebulaLow)" />

        {/* Arcos de astrolabio muy sutiles en el fondo */}
        <Circle cx={50} cy={-8} r={46} fill="none" stroke="rgba(217,183,116,0.06)" strokeWidth={0.25} />
        <Circle cx={50} cy={-8} r={58} fill="none" stroke="rgba(217,183,116,0.045)" strokeWidth={0.2} strokeDasharray="1.5,2" />
        <Circle cx={95} cy={92} r={34} fill="none" stroke="rgba(157,132,217,0.06)" strokeWidth={0.25} />

        {stars.map(([x, y, r, op], i) => (
          <Circle key={i} cx={x} cy={y} r={r * 0.25} fill="#F4E0B5" opacity={op} />
        ))}
      </Svg>
    </View>
  );
};

/**
 * Divisor grabado con estrella de cuatro puntas al centro.
 */
export const OrnamentalDivider: React.FC<{ label?: string }> = ({ label }) => (
  <View style={styles.dividerRow}>
    <View style={styles.dividerLine} />
    {label ? (
      <Text style={styles.dividerLabel}>{label}</Text>
    ) : (
      <Svg width={14} height={14} viewBox="0 0 16 16">
        <Path d="M 8 1 L 9.5 6.5 L 15 8 L 9.5 9.5 L 8 15 L 6.5 9.5 L 1 8 L 6.5 6.5 Z" fill={COLORS.goldAntique} />
      </Svg>
    )}
    <View style={styles.dividerLine} />
  </View>
);

/**
 * Contenedor grabado con doble borde dorado sutil y remates de esquina,
 * rompiendo el aspecto genérico de "caja redondeada SaaS".
 */
export const ArcaneCard: React.FC<{
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  highlighted?: boolean;
}> = ({ children, style, highlighted = false }) => (
  <View style={[styles.arcaneCard, highlighted && styles.arcaneCardHigh, style]}>
    {/* Remates de esquina tipo marco de grimorio */}
    <View style={[styles.corner, styles.cornerTL]} />
    <View style={[styles.corner, styles.cornerTR]} />
    <View style={[styles.corner, styles.cornerBL]} />
    <View style={[styles.corner, styles.cornerBR]} />
    {children}
  </View>
);

const styles = StyleSheet.create({
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 6,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.borderSubtle,
  },
  dividerLabel: {
    color: COLORS.goldAntique,
    fontFamily: FONTS.display,
    fontSize: 10.5,
    letterSpacing: 2.2,
    textTransform: "uppercase",
  },
  arcaneCard: {
    backgroundColor: "rgba(18, 13, 34, 0.88)",
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    position: "relative",
    overflow: "hidden",
  },
  arcaneCardHigh: {
    borderColor: COLORS.borderGold,
    backgroundColor: "rgba(25, 18, 46, 0.94)",
  },
  corner: {
    position: "absolute",
    width: 8,
    height: 8,
    borderColor: COLORS.goldAntique,
    opacity: 0.55,
    zIndex: 2,
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: 1.5, borderLeftWidth: 1.5 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 1.5, borderRightWidth: 1.5 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 1.5, borderLeftWidth: 1.5 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 1.5, borderRightWidth: 1.5 },
});
