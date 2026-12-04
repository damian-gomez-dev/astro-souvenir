import { ElementKey } from "../types/astrology";

export const COLORS = {
  // Nocturnal Grimoire / Deep Velvet Plum-Obsidian Palette
  bgVoid: "#06040C",
  bgObsidian: "#0B0816",
  bgSurface: "#120D22",
  bgElevated: "#1A1330",
  bgCardAlt: "#161029",
  bgInput: "#080611",

  // Burnished Antique Gold & Brass Borders
  borderSubtle: "rgba(212, 175, 106, 0.2)",
  borderStrong: "rgba(212, 175, 106, 0.38)",
  borderGold: "rgba(212, 175, 106, 0.58)",
  goldAntique: "#CFA962",
  goldAccent: "#DFBE7D",
  goldBright: "#F6E5BF",
  goldSoft: "rgba(223, 190, 125, 0.12)",
  goldGlow: "rgba(246, 229, 191, 0.24)",

  // Mystical Accent
  amethyst: "#A890E3",
  amethystSoft: "rgba(168, 144, 227, 0.14)",
  amethystBorder: "rgba(168, 144, 227, 0.38)",

  // High-Legibility Warm Ivory & Soft Lavender Text
  textPrimary: "#F6F1E5",
  textBody: "#E8E1D1",
  textSecondary: "#B9AECB",
  textMuted: "#84779C",

  // Refined Alchemical Element Tones
  fire: "#E0755C",
  fireSoft: "rgba(224, 117, 92, 0.14)",
  earth: "#74B08E",
  earthSoft: "rgba(116, 176, 142, 0.14)",
  air: "#E3C072",
  airSoft: "rgba(227, 192, 114, 0.14)",
  water: "#75A3E0",
  waterSoft: "rgba(117, 163, 224, 0.15)",
};

export const ELEMENT_COLORS: Record<ElementKey, string> = {
  fire: COLORS.fire,
  earth: COLORS.earth,
  air: COLORS.air,
  water: COLORS.water,
};

export const ELEMENT_SOFT_COLORS: Record<ElementKey, string> = {
  fire: COLORS.fireSoft,
  earth: COLORS.earthSoft,
  air: COLORS.airSoft,
  water: COLORS.waterSoft,
};

// Serif mística únicamente para títulos ceremoniales; sans-serif nítida para lectura cómoda en móvil
export const FONTS = {
  display: "serif",
  body: "sans-serif",
  mono: "monospace",
};

export const RADIUS = {
  xs: 4,
  sm: 7,
  md: 11,
  lg: 15,
  pill: 999,
};
