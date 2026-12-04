import { clamp, ensureContrast, hexToOklch, mix, multiply, oklchToHex, type Oklch } from "./color";

/** Twelve steps, index 0 is step 1. */
export type Scale = readonly string[];
export type Appearance = "light" | "dark";
export type ScalePreset = { name: string; seed: string; steps: Scale };

const preset = (name: string, steps: string): ScalePreset => {
  const scale = steps.split(" ").map((step) => `#${step}`);
  return { name, seed: scale[8], steps: scale };
};

/** Figma "accent" collection, light mode. */
export const ACCENT_PRESETS: readonly ScalePreset[] = [
  preset("Indigo", "fdfdfe f7f9ff edf2fe e1e9ff d2deff c1d0ff abbdf9 8da4ef 3e63dd 3358d4 3a5bc7 1f2d5c"),
  preset("Violet", "fdfcfe faf8ff f4f0fe ebe4ff e1d9ff d4cafe c2b5f5 aa99ec 6e56cf 654dc4 6550b9 2f265f"),
  preset("Pink", "fffcfe fef7fb fee9f5 fbdcef f6cee7 efbfdd e7acd0 dd93c2 d6409f cf3897 c2298a 651249"),
  preset("Orange", "fefcfb fff6ef ffecd8 ffdbb8 ffcea2 ffc18f f5b07d e8985b e87d02 db7100 c05d00 52321a"),
  preset("Green", "fafefb f4fbf5 e6f8e8 d5f2d9 c2ebc8 a9e1b2 87d295 4fbe6b 16a34a 00963d 008232 193d22"),
  preset("Teal", "fafefd f3fbf9 e0f8f3 ccf3ea b8eae0 a1ded2 83cdc1 53b9ab 12a594 0d9b8a 008573 0d3d38"),
];

/** Figma "gray" collection, light mode. */
export const GRAY_PRESETS: readonly ScalePreset[] = [
  preset("Platinum", "fbfcfd f7f9fb eef1f4 e6e9ec dee1e4 d7dadc cbced1 b7babd 898b8e 7d7f82 626467 1f2123"),
  preset("Neutral", "fcfcfc f9f9f9 f0f0f0 e8e8e8 e1e1e1 d9d9d9 cecece bbbbbb 8c8c8c 818181 636363 1f1f1f"),
];

export const LIGHT_BACKGROUND = "#ffffff";
export const DARK_BACKGROUND = "#111113";

const DARK_LIGHTNESS = [0.19, 0.213, 0.262, 0.3, 0.334, 0.374, 0.424, 0.49, 0, 0, 0.785, 0.925];
const DARK_ACCENT_CHROMA = [0.1, 0.14, 0.32, 0.45, 0.52, 0.56, 0.62, 0.72, 1, 0.94, 0.62, 0.2];
const DARK_GRAY_LIGHTNESS = [0.19, 0.213, 0.252, 0.283, 0.312, 0.347, 0.397, 0.488, 0, 0, 0.768, 0.95];

const hueDelta = (from: number, to: number) => ((to - from + 540) % 360) - 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Reference = { hue: number; steps: Oklch[] };
const toReference = ({ steps }: ScalePreset): Reference => {
  const colors = steps.map(hexToOklch);
  return { hue: colors[8].h, steps: colors };
};
const ACCENT_REFERENCES = ACCENT_PRESETS.map(toReference).sort((a, b) => a.hue - b.hue);
const GRAY_REFERENCE = toReference(GRAY_PRESETS[0]);

/** The two Figma hues either side of `hue`, and how far between them it sits. */
function surroundingReferences(hue: number) {
  const nextIndex = ACCENT_REFERENCES.findIndex((reference) => reference.hue > hue);
  const b = ACCENT_REFERENCES[nextIndex === -1 ? 0 : nextIndex];
  const a = ACCENT_REFERENCES[(nextIndex <= 0 ? ACCENT_REFERENCES.length : nextIndex) - 1];
  const span = (b.hue - a.hue + 360) % 360 || 360;
  return { a, b, t: ((hue - a.hue + 360) % 360) / span };
}

/** Steps 10 and up move away from the seed; very dark seeds have to move lighter instead. */
const hoverLightness = (seed: Oklch) => (seed.l < 0.3 ? Math.max(seed.l + 0.08, 0.28) : seed.l - 0.035);

function lightAccent(seedHex: string, seed: Oklch): string[] {
  const { a, b, t } = surroundingReferences(seed.h);
  return a.steps.map((_, i) => {
    if (i === 8) return seedHex;
    const l = lerp(a.steps[i].l, b.steps[i].l, t);
    const chroma = lerp(a.steps[i].c / a.steps[8].c, b.steps[i].c / b.steps[8].c, t) * seed.c;
    const offset = lerp(hueDelta(a.hue, a.steps[i].h), hueDelta(b.hue, b.steps[i].h), t);
    const h = seed.h + (i < 8 ? offset : offset / 2);
    if (i === 9) return oklchToHex({ l: hoverLightness(seed), c: chroma, h });
    if (i === 10) return oklchToHex({ l: Math.min(l, Math.max(seed.l, 0.3)), c: chroma, h });
    return oklchToHex({ l, c: chroma, h });
  });
}

function lightGray(seedHex: string, seed: Oklch): string[] {
  const tint = Math.min(seed.c, 0.035);
  // A very light "gray" would collide with the borders, so compress the ramp above it.
  const squeeze = clamp((0.94 - seed.l) / (1 - GRAY_REFERENCE.steps[7].l), 0.35, 1);
  return GRAY_REFERENCE.steps.map((step, i) => {
    if (i === 8) return seedHex;
    if (i === 9) return oklchToHex({ l: hoverLightness(seed), c: seed.c, h: seed.h });
    const l = i < 8 ? 1 - (1 - step.l) * squeeze : step.l;
    return oklchToHex({ l, c: tint * (i < 2 ? 0.35 : i < 8 ? 0.8 : 1), h: seed.h });
  });
}

function darkScale(seedHex: string, seed: Oklch, kind: "accent" | "gray"): string[] {
  const lightness = kind === "gray" ? DARK_GRAY_LIGHTNESS : DARK_LIGHTNESS;
  return lightness.map((l, i) => {
    if (i === 8) return seedHex;
    if (i === 9) {
      const l = seed.l > 0.92 ? seed.l - 0.05 : Math.max(seed.l + 0.045, 0.28);
      return oklchToHex({ l, c: seed.c * 0.94, h: seed.h });
    }
    const c = kind === "gray" ? Math.min(seed.c, 0.025) * (i === 11 ? 0.4 : 1) : seed.c * DARK_ACCENT_CHROMA[i];
    return oklchToHex({ l, c, h: seed.h });
  });
}

/** Re-seats a dark scale on a lighter, darker or tinted dark background. */
function shiftDark(steps: string[], background: string): string[] {
  const from = hexToOklch(DARK_BACKGROUND);
  const to = hexToOklch(background);
  // Going darker moves the ramp less, otherwise the first steps all collapse into black.
  const shift = (to.l - from.l) * (to.l < from.l ? 0.45 : 1);
  return steps.map((hex, i) => {
    if (i >= 8) return hex;
    const color = hexToOklch(hex);
    const moved = oklchToHex({ ...color, l: color.l + shift });
    return to.c > 0.01 ? mix(moved, oklchToHex({ ...to, l: color.l + shift }), 0.4) : moved;
  });
}

type ScaleOptions = { seed: string; kind: "accent" | "gray"; appearance: Appearance; background: string };

/**
 * Builds twelve steps around `seed`. The Figma presets are returned untouched on a
 * white page; anything else is interpolated from them, so custom colours keep the
 * same lightness rhythm.
 */
export function createScale({ seed, kind, appearance, background }: ScaleOptions): Scale {
  const presets = kind === "gray" ? GRAY_PRESETS : ACCENT_PRESETS;
  const match = presets.find((item) => item.seed === seed);
  const color = hexToOklch(seed);

  if (appearance === "dark") {
    const steps = shiftDark(darkScale(seed, color, kind), background);
    steps[10] = ensureContrast(steps[10], steps[2], 4.5);
    return steps;
  }

  const asGray = kind === "gray" || color.c < 0.03;
  const base = match ? [...match.steps] : asGray ? lightGray(seed, color) : lightAccent(seed, color);
  if (match && background === LIGHT_BACKGROUND) return base;

  const steps = base.map((step, i) => (i < 8 ? multiply(step, background) : step));
  steps[10] = ensureContrast(steps[10], steps[1], 4.5);
  steps[11] = ensureContrast(steps[11], steps[2], 7);
  return steps;
}
