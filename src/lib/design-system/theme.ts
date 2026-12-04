import { contrast, ensureContrast, mix } from "./color";
import { createScale, DARK_BACKGROUND, LIGHT_BACKGROUND, type Appearance, type Scale } from "./scales";

export type FontId = "jakarta" | "inter" | "dm-sans" | "poppins" | "manrope" | "space-grotesk";
export type RadiusId = "none" | "small" | "medium" | "full";

export type ThemeState = {
  accent: string;
  gray: string;
  background: string;
  font: FontId;
  radius: RadiusId;
  appearance: Appearance;
  /** Off: components use the gray scale, as drawn in Figma. On: solids, soft fills and charts use the accent. */
  accentOnComponents: boolean;
};

export const DEFAULT_THEME: ThemeState = {
  accent: "#3e63dd",
  gray: "#898b8e",
  background: LIGHT_BACKGROUND,
  font: "jakarta",
  radius: "medium",
  appearance: "light",
  accentOnComponents: false,
};

/** `variable` is the next/font variable set on the page; `family` is what gets exported. */
export const FONTS: readonly { id: FontId; label: string; family: string; variable: string }[] = [
  { id: "jakarta", label: "Plus Jakarta Sans", family: "Plus Jakarta Sans", variable: "--font-plus-jakarta" },
  { id: "inter", label: "Inter", family: "Inter", variable: "--font-ds-inter" },
  { id: "dm-sans", label: "DM Sans", family: "DM Sans", variable: "--font-ds-dm-sans" },
  { id: "poppins", label: "Poppins", family: "Poppins", variable: "--font-ds-poppins" },
  { id: "manrope", label: "Manrope", family: "Manrope", variable: "--font-ds-manrope" },
  { id: "space-grotesk", label: "Space Grotesk", family: "Space Grotesk", variable: "--font-ds-space-grotesk" },
];

export const fontStack = (id: FontId) => {
  const font = FONTS.find((item) => item.id === id) ?? FONTS[0];
  return `var(${font.variable}), system-ui, sans-serif`;
};

/**
 * `control`, `card` and `pill` are the Figma tokens. `css` is what the page draws: 999px
 * cannot be interpolated smoothly, so "Full" uses a value that is already fully round.
 * `factor` scales the fixed inner radii (menus, chips, bars) along with the tokens.
 */
export const RADII: readonly {
  id: RadiusId;
  label: string;
  control: number;
  card: number;
  pill: number;
  css: { control: number; pill: number };
  factor: number;
}[] = [
  { id: "none", label: "None", control: 0, card: 0, pill: 0, css: { control: 0, pill: 0 }, factor: 0 },
  { id: "small", label: "Small", control: 6, card: 12, pill: 6, css: { control: 6, pill: 6 }, factor: 0.6 },
  { id: "medium", label: "Medium", control: 10, card: 20, pill: 10, css: { control: 10, pill: 10 }, factor: 1 },
  { id: "full", label: "Full", control: 999, card: 32, pill: 999, css: { control: 24, pill: 24 }, factor: 1.6 },
];

const radiusOf = (id: RadiusId) => RADII.find((item) => item.id === id) ?? RADII[2];

const STEPS = Array.from({ length: 12 }, (_, i) => i + 1);

export const COLOR_TOKENS = [
  "bg", "surface", "raised", "knob",
  ...STEPS.map((step) => `gray-${step}` as const),
  ...STEPS.map((step) => `accent-${step}` as const),
  "solid", "solid-hover", "solid-press", "on-solid",
  "soft", "soft-hover", "soft-press", "on-soft",
  "focus", "ring", "ring-strong",
  "hero", "hero-2", "hero-fg", "hero-muted",
  "inverse", "inverse-2", "inverse-fg", "inverse-muted",
  "panel", "panel-2", "panel-fg", "panel-muted",
  "ramp-1", "ramp-2", "ramp-3", "ramp-4", "ramp-5",
  "shade",
] as const;
export type ColorToken = (typeof COLOR_TOKENS)[number];

const LENGTH_TOKENS = ["r-control", "r-card", "r-pill"] as const;

export type ContrastCheck = { label: string; ratio: number; level: "AAA" | "AA" | "AA large" | "Fail" };
export type ResolvedTheme = {
  accent: Scale;
  gray: Scale;
  colors: Record<ColorToken, string>;
  checks: ContrastCheck[];
};

const WHITE = "#ffffff";
const INK = "#111113";
const readableOn = (color: string) => (contrast(WHITE, color) >= 3 ? WHITE : INK);

const toLevel = (ratio: number): ContrastCheck["level"] => {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  return ratio >= 3 ? "AA large" : "Fail";
};

export function resolveTheme(state: ThemeState): ResolvedTheme {
  const { appearance, background } = state;
  const isDark = appearance === "dark";
  const accent = createScale({ seed: state.accent, kind: "accent", appearance, background });
  const gray = createScale({ seed: state.gray, kind: "gray", appearance, background });
  // Cards that stay dark in both appearances take their fill from the light scales.
  const lightAccent = isDark
    ? createScale({ seed: state.accent, kind: "accent", appearance: "light", background: LIGHT_BACKGROUND })
    : accent;
  // An accent that disappears into the page (white on white) cannot carry the components.
  const tinted = state.accentOnComponents && contrast(accent[8], background) >= 1.35;
  const g = (step: number) => gray[step - 1];
  const a = (step: number) => accent[step - 1];
  const onInk = isDark ? g(1) : WHITE;
  const onAccent = readableOn(a(9));
  // On dark pages a lighter hover would wash out white labels, so move away from the label instead.
  const awayFromLabel = onAccent === WHITE ? INK : WHITE;
  const heroAccent = ensureContrast(lightAccent[10], WHITE, 4.5);
  const rampSteps = isDark ? [3, 5, 7, 9, 11] : [3, 5, 7, 8, 9];
  const grayRamp = [3, 5, 7, 9, 12];

  const colors = {
    bg: background,
    surface: isDark ? mix(background, g(2), 0.45) : background,
    raised: isDark ? g(5) : background,
    knob: isDark ? g(12) : WHITE,
    ...Object.fromEntries(STEPS.flatMap((step) => [[`gray-${step}`, g(step)], [`accent-${step}`, a(step)]])),
    solid: tinted ? a(9) : g(12),
    "solid-hover": tinted ? (isDark ? mix(a(9), awayFromLabel, 0.1) : a(10)) : g(11),
    "solid-press": tinted ? mix(a(9), isDark ? awayFromLabel : INK, 0.2) : g(10),
    "on-solid": tinted ? onAccent : onInk,
    soft: tinted ? a(3) : g(3),
    "soft-hover": tinted ? a(4) : g(4),
    "soft-press": tinted ? a(5) : g(5),
    "on-soft": tinted ? a(12) : g(12),
    focus: tinted ? (contrast(a(9), background) >= 2.5 ? a(9) : a(11)) : g(12),
    ring: tinted ? a(4) : g(5),
    "ring-strong": tinted ? a(8) : g(8),
    hero: tinted ? heroAccent : isDark ? g(3) : g(12),
    "hero-2": tinted ? mix(heroAccent, WHITE, 0.13) : isDark ? g(5) : g(11),
    "hero-fg": isDark && !tinted ? g(12) : WHITE,
    "hero-muted": tinted ? mix(WHITE, heroAccent, 0.12) : isDark ? g(11) : g(7),
    inverse: g(12),
    "inverse-2": isDark ? mix(g(12), g(8), 0.35) : g(11),
    "inverse-fg": onInk,
    "inverse-muted": mix(onInk, g(12), 0.28),
    panel: isDark ? mix(background, g(2), 0.7) : g(12),
    "panel-2": isDark ? g(4) : g(11),
    "panel-fg": isDark ? g(12) : g(4),
    "panel-muted": isDark ? g(11) : g(7),
    ...Object.fromEntries(
      (tinted ? rampSteps.map(a) : grayRamp.map(g)).map((color, i) => [`ramp-${i + 1}`, color]),
    ),
    shade: isDark ? "#000000" : g(12),
  } as Record<ColorToken, string>;

  const check = (label: string, foreground: string, on: string): ContrastCheck => {
    const ratio = contrast(foreground, on);
    return { label, ratio, level: toLevel(ratio) };
  };
  const base = isDark ? "background" : "white";
  const checks = [
    tinted
      ? check(`${onAccent === WHITE ? "White" : "Black"} on accent 9`, onAccent, a(9))
      : check(isDark ? "Gray 1 on gray 12" : "White on gray 12", onInk, g(12)),
    check(`Gray 11 on ${background === LIGHT_BACKGROUND ? base : "background"}`, g(11), background),
    check("Gray 11 on gray 2", g(11), g(2)),
    check("Gray 12 on gray 3", g(12), g(3)),
  ];

  return { accent, gray, colors, checks };
}

export type ThemeStyle = Record<`--${string}`, string>;

/** Inline custom properties for the page root. */
export function themeStyle(state: ThemeState, resolved: ResolvedTheme): ThemeStyle {
  const radius = radiusOf(state.radius);
  return {
    ...Object.fromEntries(COLOR_TOKENS.map((token) => [`--ds-${token}`, resolved.colors[token]])),
    "--ds-r-control": `${radius.css.control}px`,
    "--ds-r-card": `${radius.card}px`,
    "--ds-r-pill": `${radius.css.pill}px`,
    "--ds-r": String(radius.factor),
    "--ds-font": fontStack(state.font),
  };
}

/** Registering the tokens lets the root transition them, so every component re-skins in step. */
export function themeRegistrationCss(): string {
  const color = COLOR_TOKENS.map(
    (token) => `@property --ds-${token}{syntax:"<color>";inherits:true;initial-value:#000}`,
  );
  const length = LENGTH_TOKENS.map(
    (token) => `@property --ds-${token}{syntax:"<length>";inherits:true;initial-value:0px}`,
  );
  const factor = `@property --ds-r{syntax:"<number>";inherits:true;initial-value:1}`;
  const names = [...COLOR_TOKENS, ...LENGTH_TOKENS, "r"].map((token) => `--ds-${token}`).join(",");
  return `${color.join("")}${length.join("")}${factor}
.ds[data-theming="smooth"]{transition-property:${names};transition-duration:380ms;transition-timing-function:cubic-bezier(.4,0,.2,1)}`;
}

/** Choosing a dark page colour flips the appearance, and the reverse. */
export function withBackground(state: ThemeState, background: string): ThemeState {
  const appearance: Appearance = contrast(background, WHITE) > contrast(background, INK) ? "dark" : "light";
  return { ...state, background, appearance };
}

export function withAppearance(state: ThemeState, appearance: Appearance): ThemeState {
  if (appearance === state.appearance) return state;
  return { ...state, appearance, background: appearance === "dark" ? DARK_BACKGROUND : LIGHT_BACKGROUND };
}

// ---------------------------------------------------------------- Exports

export type ExportFormat = "css" | "tailwind" | "json";

const SEMANTIC_EXPORTS: readonly ColorToken[] = [
  "solid", "solid-hover", "on-solid", "soft", "soft-hover", "on-soft", "focus",
];

export function exportTokens(format: ExportFormat, state: ThemeState, resolved: ResolvedTheme): string {
  const font = FONTS.find((item) => item.id === state.font) ?? FONTS[0];
  const radius = radiusOf(state.radius);
  const radii = { control: radius.control, card: radius.card, pill: radius.pill };
  const colors: [string, string][] = [
    ["background", state.background],
    ["surface", resolved.colors.surface],
    ...STEPS.map((step): [string, string] => [`accent-${step}`, resolved.accent[step - 1]]),
    ...STEPS.map((step): [string, string] => [`gray-${step}`, resolved.gray[step - 1]]),
    ...SEMANTIC_EXPORTS.map((token): [string, string] => [token, resolved.colors[token]]),
  ];

  if (format === "json") {
    return JSON.stringify(
      {
        appearance: state.appearance,
        color: {
          background: state.background,
          surface: resolved.colors.surface,
          accent: Object.fromEntries(STEPS.map((step) => [step, resolved.accent[step - 1]])),
          gray: Object.fromEntries(STEPS.map((step) => [step, resolved.gray[step - 1]])),
          semantic: Object.fromEntries(SEMANTIC_EXPORTS.map((token) => [token, resolved.colors[token]])),
        },
        font: { primary: font.family },
        radius: radii,
      },
      null,
      2,
    );
  }

  const prefix = format === "tailwind" ? "color-" : "";
  const lines = [
    ...colors.map(([name, value]) => `  --${prefix}${name}: ${value};`),
    `  --font-sans: "${font.family}", system-ui, sans-serif;`,
    ...Object.entries(radii).map(([name, value]) => `  --radius-${name}: ${value}px;`),
  ];
  return `${format === "tailwind" ? "@theme" : ":root"} {\n${lines.join("\n")}\n}\n`;
}
