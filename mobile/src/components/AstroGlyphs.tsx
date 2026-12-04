import React from "react";
import Svg, { Circle, G, Line, Path } from "react-native-svg";
import { COLORS } from "../theme/colors";

/**
 * Glifos alquímicos y zodiacales vectoriales puros en viewBox 0 0 24 24.
 * Evitan los emojis de sistema en Android y garantizan trazo fino tipo grabado astronómico.
 */
export const GLYPH_PATHS: Record<string, string[]> = {
  // 12 Signos Zodiacales
  aries: ["M 12 20 L 12 10 C 12 6 9 4 6.5 5.5 C 5 6.4 5 8.5 6.5 9.2", "M 12 10 C 12 6 15 4 17.5 5.5 C 19 6.4 19 8.5 17.5 9.2"],
  taurus: ["M 6 4 C 6 8.2 8.7 10.5 12 10.5 C 15.3 10.5 18 8.2 18 4", "M 12 10.5 A 5 5 0 1 0 12 20.5 A 5 5 0 1 0 12 10.5"],
  gemini: ["M 6 5 Q 12 7.5 18 5", "M 6 19 Q 12 16.5 18 19", "M 9.3 6.2 L 9.3 17.8", "M 14.7 6.2 L 14.7 17.8"],
  cancer: [
    "M 8 8.5 A 2.5 2.5 0 1 0 8 13.5 A 2.5 2.5 0 1 0 8 8.5",
    "M 8.5 8.5 C 12 5.5 17 6.5 19 10",
    "M 16 10.5 A 2.5 2.5 0 1 0 16 15.5 A 2.5 2.5 0 1 0 16 10.5",
    "M 15.5 15.5 C 12 18.5 7 17.5 5 14",
  ],
  leo: [
    "M 7.5 14.5 A 2.6 2.6 0 1 0 7.5 19.7 A 2.6 2.6 0 1 0 7.5 14.5",
    "M 9.5 15.2 C 9.2 10.5 11.2 5.5 14.8 5.8 C 17.6 6 17.8 9.2 15.8 12.6 C 14.2 15.4 15.2 18.6 17.8 18.2 C 18.8 18 19.3 17.2 19.5 16.5",
  ],
  virgo: [
    "M 5 6.5 L 5 16.5",
    "M 5 9 C 5 6.5 8.8 6.5 8.8 9 L 8.8 16.5",
    "M 8.8 9 C 8.8 6.5 12.6 6.5 12.6 9 L 12.6 16.5 C 12.6 18.8 15 19.8 17.5 18.5",
    "M 12.6 10.2 C 14.5 7.5 17.8 8.2 17.5 11.6 C 17.2 14.8 13.8 17.5 10.8 19.2",
  ],
  libra: ["M 4.5 18.5 L 19.5 18.5", "M 4.5 14.5 L 8.3 14.5 A 3.9 3.9 0 1 1 15.7 14.5 L 19.5 14.5"],
  scorpio: [
    "M 4.5 6.5 L 4.5 16.2",
    "M 4.5 9 C 4.5 6.5 8.5 6.5 8.5 9 L 8.5 16.2",
    "M 8.5 9 C 8.5 6.5 12.5 6.5 12.5 9 L 12.5 16 C 12.5 18.2 14.5 19 16.8 17.6 L 19.5 15.6",
    "M 17 15.4 L 19.7 15.5 L 18.7 18.1",
  ],
  sagittarius: ["M 6 18 L 18 6", "M 12.5 6 L 18 6 L 18 11.5", "M 8.2 10.5 L 13.5 15.8"],
  capricorn: [
    "M 5 6.5 L 8.2 16.5 L 11.6 7.8 C 12.8 5.5 15.8 6.2 15.4 9.5 L 14.2 15.5",
    "M 14.2 15.5 C 13.8 18.2 16.6 19.8 18.5 17.8 C 20 16.2 18.8 13.4 16.4 13.8 C 14.4 14.1 13.5 16.5 12.2 19.5",
  ],
  aquarius: ["M 4 9.5 L 7.2 6.8 L 10.4 9.5 L 13.6 6.8 L 16.8 9.5 L 20 6.8", "M 4 15.5 L 7.2 12.8 L 10.4 15.5 L 13.6 12.8 L 16.8 15.5 L 20 12.8"],
  pisces: ["M 6.8 5 C 10.2 8.5 10.2 15.5 6.8 19", "M 17.2 5 C 13.8 8.5 13.8 15.5 17.2 19", "M 5.5 12 L 18.5 12"],

  // 12 Cuerpos Celestes
  sun: ["M 12 4.5 A 7.5 7.5 0 1 0 12 19.5 A 7.5 7.5 0 1 0 12 4.5", "M 12 11.2 A 0.8 0.8 0 1 0 12 12.8 A 0.8 0.8 0 1 0 12 11.2"],
  moon: ["M 15.8 5.2 A 7.2 7.2 0 1 0 15.8 18.8 A 5.4 5.4 0 1 1 15.8 5.2 Z"],
  mercury: [
    "M 8.5 4.2 A 3.5 3.5 0 0 0 15.5 4.2",
    "M 12 7.5 A 3.8 3.8 0 1 0 12 15.1 A 3.8 3.8 0 1 0 12 7.5",
    "M 12 15.1 L 12 20.5",
    "M 9 18 L 15 18",
  ],
  venus: ["M 12 4.5 A 4.8 4.8 0 1 0 12 14.1 A 4.8 4.8 0 1 0 12 4.5", "M 12 14.1 L 12 20.5", "M 8.8 17.6 L 15.2 17.6"],
  mars: ["M 9.8 10 A 4.8 4.8 0 1 0 9.8 19.6 A 4.8 4.8 0 1 0 9.8 10", "M 13.3 11.3 L 18.8 5.8", "M 14.2 5.8 L 18.8 5.8 L 18.8 10.4"],
  jupiter: ["M 7.5 9 C 7.5 6.2 10.8 5.5 12 7.4 C 13 9 10.6 12.2 6.8 14.5 L 17.5 14.5", "M 14.2 6.5 L 14.2 19.8"],
  saturn: ["M 7 6.8 L 12.5 6.8", "M 9.5 4.5 L 9.5 17.5", "M 9.5 11.5 C 12.5 8.8 16.2 10.2 15.2 14 C 14.5 16.6 14 18.4 16.5 19.2"],
  uranus: [
    "M 7 6 L 7 14",
    "M 17 6 L 17 14",
    "M 7 10 L 17 10",
    "M 12 5 L 12 14.8",
    "M 12 14.8 A 2.6 2.6 0 1 0 12 20 A 2.6 2.6 0 1 0 12 14.8",
  ],
  neptune: ["M 6.5 6.5 C 6.5 12.2 9.2 13.8 12 13.8 C 14.8 13.8 17.5 12.2 17.5 6.5", "M 12 4.8 L 12 20.2", "M 8.8 17.2 L 15.2 17.2"],
  pluto: [
    "M 12 5 A 2.5 2.5 0 1 0 12 10 A 2.5 2.5 0 1 0 12 5",
    "M 7.2 9.2 A 4.8 4.8 0 0 0 16.8 9.2",
    "M 12 14 L 12 20.2",
    "M 9 17.4 L 15 17.4",
  ],
  true_node: [
    "M 7.5 16.2 A 2 2 0 1 0 7.5 20.2 A 2 2 0 1 0 7.5 16.2",
    "M 16.5 16.2 A 2 2 0 1 0 16.5 20.2 A 2 2 0 1 0 16.5 16.2",
    "M 8.6 16.5 C 5.8 12.5 7.4 6 12 6 C 16.6 6 18.2 12.5 15.4 16.5",
  ],
  chiron: [
    "M 11.5 14.5 A 3 3 0 1 0 11.5 20.5 A 3 3 0 1 0 11.5 14.5",
    "M 11.5 14.5 L 11.5 5",
    "M 16.2 5.8 L 11.5 10.2 L 16.4 13.6",
  ],
};

interface GlyphSvgProps {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/**
 * Componente standalone para usar glifos alquímicos/zodiacales en tarjetas, tablas y barras.
 */
export const AstroGlyph: React.FC<GlyphSvgProps> = ({
  name,
  size = 18,
  color = COLORS.goldBright,
  strokeWidth = 1.65,
}) => {
  const paths = GLYPH_PATHS[name] || GLYPH_PATHS.sun;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {paths.map((d, i) => (
          <Path key={i} d={d} />
        ))}
      </G>
    </Svg>
  );
};

/**
 * Versión inline `<G>` para dibujar un glifo vectorial centrado en (cx, cy) dentro de la Rueda SVG.
 */
export const InlineAstroGlyph: React.FC<{
  name: string;
  cx: number;
  cy: number;
  size: number;
  color: string;
  strokeWidth?: number;
}> = ({ name, cx, cy, size, color, strokeWidth = 1.8 }) => {
  const paths = GLYPH_PATHS[name] || GLYPH_PATHS.sun;
  const scale = size / 24;
  const tx = cx - size / 2;
  const ty = cy - size / 2;
  return (
    <G
      transform={`translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${scale.toFixed(4)})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths.map((d, i) => (
        <Path key={i} d={d} />
      ))}
    </G>
  );
};

// Iconos de navegación y UI con trazo fino místico (sin emojis)
export const IconCrescentSeal: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = COLORS.goldBright,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M 15.5 4.5 A 7.8 7.8 0 1 0 19.5 16.8 A 6.1 6.1 0 1 1 15.5 4.5 Z"
      fill="none"
      stroke={color}
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
    <Path d="M 17.5 6.5 L 18.2 8.2 L 20 8.8 L 18.2 9.4 L 17.5 11.1 L 16.8 9.4 L 15 8.8 L 16.8 8.2 Z" fill={color} />
  </Svg>
);

export const IconAstrolabeTab: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = COLORS.goldBright,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx={12} cy={12} r={8.5} fill="none" stroke={color} strokeWidth={1.4} />
    <Circle cx={12} cy={12} r={4.2} fill="none" stroke={color} strokeWidth={1.1} strokeOpacity={0.75} />
    <Line x1={12} y1={2} x2={12} y2={22} stroke={color} strokeWidth={1.1} strokeOpacity={0.75} />
    <Line x1={2} y1={12} x2={22} y2={12} stroke={color} strokeWidth={1.1} strokeOpacity={0.75} />
    <Circle cx={12} cy={12} r={1.4} fill={color} />
  </Svg>
);

export const IconGrimoireTab: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = COLORS.goldBright,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M 12 3 L 13.8 9.5 L 20.5 12 L 13.8 14.5 L 12 21 L 10.2 14.5 L 3.5 12 L 10.2 9.5 Z"
      fill="none"
      stroke={color}
      strokeWidth={1.45}
      strokeLinejoin="round"
    />
    <Circle cx={12} cy={12} r={1.5} fill={color} />
  </Svg>
);

export const IconHourglassTab: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = COLORS.goldBright,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Line x1={6.5} y1={4} x2={17.5} y2={4} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    <Line x1={6.5} y1={20} x2={17.5} y2={20} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    <Path
      d="M 8 4 C 8 9 12 10.5 12 12 C 12 13.5 8 15 8 20 M 16 4 C 16 9 12 10.5 12 12 C 12 13.5 16 15 16 20"
      fill="none"
      stroke={color}
      strokeWidth={1.4}
    />
  </Svg>
);

export const IconCalendarArcane: React.FC<{ size?: number; color?: string }> = ({
  size = 16,
  color = COLORS.goldAccent,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M 4 7 L 20 7 L 20 19 L 4 19 Z M 4 11 L 20 11 M 8 4 L 8 7 M 16 4 L 16 7"
      fill="none"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const IconClockArcane: React.FC<{ size?: number; color?: string }> = ({
  size = 16,
  color = COLORS.goldAccent,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx={12} cy={12} r={8.5} fill="none" stroke={color} strokeWidth={1.5} />
    <Path d="M 12 7.5 L 12 12 L 15.5 14" fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
  </Svg>
);

export const IconPinArcane: React.FC<{ size?: number; color?: string }> = ({
  size = 15,
  color = COLORS.goldAccent,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M 12 21 C 12 21 18 14.8 18 10 A 6 6 0 1 0 6 10 C 6 14.8 12 21 12 21 Z"
      fill="none"
      stroke={color}
      strokeWidth={1.5}
    />
    <Circle cx={12} cy={10} r={2} fill={color} />
  </Svg>
);

export const IconShareArcane: React.FC<{ size?: number; color?: string }> = ({
  size = 15,
  color = COLORS.goldBright,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M 12 4 L 12 15 M 8 8 L 12 4 L 16 8 M 5 14 L 5 19 L 19 19 L 19 14"
      fill="none"
      stroke={color}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const IconSearchArcane: React.FC<{ size?: number; color?: string }> = ({
  size = 15,
  color = COLORS.textMuted,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx={10.5} cy={10.5} r={6.5} fill="none" stroke={color} strokeWidth={1.6} />
    <Line x1={15.5} y1={15.5} x2={20.5} y2={20.5} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
  </Svg>
);

export const IconStarSeal: React.FC<{ size?: number; filled?: boolean; color?: string }> = ({
  size = 16,
  filled = false,
  color = COLORS.goldBright,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M 12 2.8 L 14.85 8.55 L 21.2 9.48 L 16.6 13.95 L 17.68 20.28 L 12 17.3 L 6.32 20.28 L 7.4 13.95 L 2.8 9.48 L 9.15 8.55 Z"
      fill={filled ? color : "none"}
      stroke={color}
      strokeWidth={1.65}
      strokeLinejoin="round"
    />
  </Svg>
);
