/** Colour maths for the design system page. Everything in and out is "#rrggbb". */

export type Oklch = { l: number; c: number; h: number };
export type Hsv = { h: number; s: number; v: number };
type Triplet = [number, number, number];

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Accepts "3e63dd", "#3E63DD" or "#36d" and returns "#3e63dd", or null when it is not a colour. */
export function normalizeHex(input: string): string | null {
  const raw = input.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(raw)) return `#${[...raw].map((char) => char + char).join("")}`;
  return /^[0-9a-f]{6}$/.test(raw) ? `#${raw}` : null;
}

const toRgb = (hex: string): Triplet => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Triplet;
const toHex = (rgb: Triplet) =>
  `#${rgb.map((channel) => Math.round(clamp(channel, 0, 255)).toString(16).padStart(2, "0")).join("")}`;

const toLinear = (channel: number) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (value: number) =>
  255 * (value <= 0.0031308 ? value * 12.92 : 1.055 * Math.max(value, 0) ** (1 / 2.4) - 0.055);

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = toRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360,
  };
}

function oklchToLinearRgb({ l, c, h }: Oklch): Triplet {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

const inGamut = (rgb: Triplet) => rgb.every((channel) => channel >= -0.0005 && channel <= 1.0005);

/** Converts to sRGB, lowering chroma (never lightness or hue) until the colour is displayable. */
export function oklchToHex(color: Oklch): string {
  const base = { ...color, l: clamp(color.l, 0, 1) };
  let rgb = oklchToLinearRgb(base);
  if (!inGamut(rgb)) {
    let low = 0;
    let high = base.c;
    for (let i = 0; i < 14; i += 1) {
      const mid = (low + high) / 2;
      if (inGamut(oklchToLinearRgb({ ...base, c: mid }))) low = mid;
      else high = mid;
    }
    rgb = oklchToLinearRgb({ ...base, c: low });
  }
  return toHex(rgb.map(fromLinear) as Triplet);
}

export function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** `amount` of `b` mixed into `a`, in sRGB. */
export function mix(a: string, b: string, amount: number): string {
  const [x, y] = [toRgb(a), toRgb(b)];
  return toHex(x.map((channel, i) => channel + (y[i] - channel) * amount) as Triplet);
}

/** Multiply blend, used to lay light tints on a tinted page background. */
export function multiply(a: string, b: string): string {
  const [x, y] = [toRgb(a), toRgb(b)];
  return toHex(x.map((channel, i) => (channel * y[i]) / 255) as Triplet);
}

/** Moves lightness away from `against` until the ratio is met. */
export function ensureContrast(hex: string, against: string, ratio: number): string {
  const color = hexToOklch(hex);
  const step = luminance(against) > 0.18 ? -0.01 : 0.01;
  let result = hex;
  while (contrast(result, against) < ratio && color.l > 0 && color.l < 1) {
    color.l = clamp(color.l + step, 0, 1);
    result = oklchToHex(color);
  }
  return result;
}

export function hexToHsv(hex: string): Hsv {
  const [r, g, b] = toRgb(hex).map((channel) => channel / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let h = 0;
  if (delta > 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }
  return { h: (h * 60 + 360) % 360, s: max === 0 ? 0 : delta / max, v: max };
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return toHex([channel(5), channel(3), channel(1)]);
}
