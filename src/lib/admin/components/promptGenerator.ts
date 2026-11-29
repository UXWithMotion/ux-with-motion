export interface PromptGenerationInput {
  title: string;
  description?: string;
  category?: string;
  registryId?: string;
  sourceCode?: string;
  htmlCode?: string;
  cssCode?: string;
}

const TAILWIND_SPACE_PX: Record<string, string> = {
  "0": "0px",
  px: "1px",
  "0.5": "2px",
  "1": "4px",
  "1.5": "6px",
  "2": "8px",
  "2.5": "10px",
  "3": "12px",
  "3.5": "14px",
  "4": "16px",
  "5": "20px",
  "6": "24px",
  "7": "28px",
  "8": "32px",
  "9": "36px",
  "10": "40px",
  "11": "44px",
  "12": "48px",
  "14": "56px",
  "16": "64px",
  "20": "80px",
  "24": "96px",
};

const TAILWIND_FONT_PX: Record<string, string> = {
  xs: "12px (line-height 16px)",
  sm: "14px (line-height 20px)",
  base: "16px (line-height 24px)",
  lg: "18px (line-height 28px)",
  xl: "20px (line-height 28px)",
  "2xl": "24px (line-height 32px)",
  "3xl": "30px (line-height 36px)",
};

const TAILWIND_RADIUS_PX: Record<string, string> = {
  none: "0px",
  sm: "2px",
  DEFAULT: "4px",
  md: "6px",
  lg: "8px",
  xl: "12px",
  "2xl": "16px",
  "3xl": "24px",
  full: "9999px (pill/circle)",
};

function uniqueMatches(input: string, regex: RegExp, limit = 30): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    const val = (match[1] ?? match[0]).replace(/\s+/g, " ").trim();
    if (!val || seen.has(val)) continue;
    seen.add(val);
    out.push(val);
    if (out.length >= limit) break;
  }
  return out;
}

function formatSpacingToken(prefix: string, token: string): string {
  const mapped = TAILWIND_SPACE_PX[token];
  return mapped ? `${prefix}-${token} (${mapped})` : `${prefix}-${token}`;
}

function extractPropsSummary(source: string): string[] {
  const props: string[] = [];
  const interfaceMatch = source.match(
    /(?:export\s+)?(?:interface|type)\s+\w*Props\w*\s*(?:=\s*)?\{([\s\S]*?)\n\}/
  );
  if (interfaceMatch?.[1]) {
    const lines = interfaceMatch[1]
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("//") && !l.startsWith("*") && !l.startsWith("/*"));
    for (const line of lines.slice(0, 14)) {
      props.push(line.replace(/;$/, ""));
    }
  }
  return props;
}

function extractConstantsSummary(source: string): string[] {
  const results: string[] = [];
  const numConsts = uniqueMatches(
    source,
    /const\s+([A-Z][A-Z0-9_]{0,24}\s*=\s*(?:\d+(?:\.\d+)?|"[^"]{1,48}"|'[^']{1,48}'))\s*;/g,
    18
  );
  if (numConsts.length > 0) {
    results.push(...numConsts);
  }

  const labelMatches = uniqueMatches(
    source,
    /(?:label|name|title|text|ratio)\s*:\s*["']([^"']{1,36})["']/g,
    18
  );
  if (labelMatches.length > 0) {
    results.push(`Preset labels/ratios: ${labelMatches.map((l) => `"${l}"`).join(", ")}`);
  }

  const shapeTuples = uniqueMatches(
    source,
    /\{\s*(?:id|name|label)\s*:\s*["'][^"']+["'][^}]{0,100}(?:w|width)\s*:\s*\d+[^}]{0,60}(?:h|height)\s*:\s*\d+[^}]*\}/g,
    10
  );
  if (shapeTuples.length > 0) {
    results.push(`Shape/preset geometry: ${shapeTuples.join(" | ")}`);
  }

  return results;
}

function extractMotionDetails(source: string, cssCode: string): string[] {
  const details: string[] = [];

  const springDefs = uniqueMatches(
    source,
    /(?:const\s+([A-Z][A-Z0-9_]+)\s*=\s*)?\{\s*(?:\.\.\.[A-Z_]+,\s*)?(?:type:\s*["']spring["'][^}]{0,220}|stiffness:\s*\d+[^}]{0,120})\}/g,
    10
  );
  const fullSpringMatches = uniqueMatches(
    source,
    /((?:const\s+[A-Z0-9_]+\s*=\s*)?\{[^}]*(?:type:\s*["']spring["']|stiffness:\s*\d+|damping:\s*\d+)[^}]*\})/g,
    10
  );
  void springDefs;
  for (const s of fullSpringMatches) {
    details.push(`Spring preset: ${s}`);
  }

  const bezierOrEase = uniqueMatches(
    `${source}\n${cssCode}`,
    /(ease:\s*(?:\[[^\]]+\]|["'][^"']+["'])|cubic-bezier\([^)]+\))/g,
    10
  );
  for (const e of bezierOrEase) {
    details.push(`Easing curve: ${e}`);
  }

  const durations = uniqueMatches(
    `${source}\n${cssCode}`,
    /(duration:\s*\d+(?:\.\d+)?|transition-duration:\s*[^;\n]+|\b\d+(?:\.\d+)?m?s\b)/g,
    12
  );
  if (durations.length > 0) {
    details.push(`Timings & durations: ${durations.join(", ")}`);
  }

  const animateBlocks = uniqueMatches(
    source,
    /animate=\{\{([\s\S]{1,220}?)\}\}/g,
    10
  );
  for (const a of animateBlocks) {
    details.push(`Animated targets: { ${a} }`);
  }

  const cssTransitions = uniqueMatches(
    cssCode,
    /(transition:\s*[^;\n]+)/g,
    10
  );
  if (cssTransitions.length > 0) {
    details.push(`CSS transitions: ${cssTransitions.join("; ")}`);
  }

  const framerFeatures: string[] = [];
  if (source.includes("AnimatePresence")) framerFeatures.push("AnimatePresence mount/exit transitions");
  if (source.includes("layoutId")) {
    const ids = uniqueMatches(source, /layoutId=["']([^"']+)["']/g, 4);
    framerFeatures.push(
      ids.length ? `Shared layout morph (layoutId: ${ids.join(", ")})` : "Shared layoutId morphing"
    );
  }
  if (source.includes("whileHover")) framerFeatures.push("whileHover micro-interaction");
  if (source.includes("whileTap")) framerFeatures.push("whileTap press feedback");
  if (source.includes("useSpring") || source.includes("useMotionValue")) {
    framerFeatures.push("MotionValue / useSpring continuous tracking");
  }
  if (source.includes("useTransform")) framerFeatures.push("useTransform scroll/gesture interpolation");
  if (source.includes("drag=") || source.includes("drag ")) framerFeatures.push("Pointer/drag gesture handling");
  if (source.includes("useReducedMotion")) framerFeatures.push("Respects prefers-reduced-motion");
  if (source.includes("feGaussianBlur") || source.includes("feColorMatrix")) {
    framerFeatures.push("SVG gooey metaball filter (feGaussianBlur + feColorMatrix alpha threshold)");
  }

  if (framerFeatures.length > 0) {
    details.push(`Interactive mechanics: ${framerFeatures.join("; ")}`);
  }

  return details;
}

function extractVisualTokens(source: string, cssCode: string) {
  const cleanCss = cssCode.replace(/\/\*[\s\S]*?\*\//g, "");
  const combined = `${source}\n${cleanCss}`;

  const arbitraryWidths = uniqueMatches(source, /\b((?:max-w|min-w|w|h|max-h|min-h|size)-\[[^\]]+\])/g, 24);
  const stdSizes = uniqueMatches(source, /\b((?:w|h|size)-(?:\d+(?:\.\d+)?|full|fit|auto|screen))\b/g, 16);
  const inlineDims = uniqueMatches(
    combined,
    /(?<![a-zA-Z-])((?:width|height|minWidth|maxWidth|minHeight|maxHeight|min-width|max-width|min-height|max-height)\s*:\s*[^,;}\n]+)/g,
    24
  );
  const attrDims = uniqueMatches(
    source,
    /((?:width|height)=\{?\d+\}?)/g,
    14
  );

  const arbitrarySpacing = uniqueMatches(
    source,
    /\b((?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y)-\[[^\]]+\])/g,
    24
  );
  const stdSpacingRaw = uniqueMatches(
    source,
    /\b((?:p|px|py|pt|pr|pb|pl|m|mx|my|gap)-\d+(?:\.\d+)?)\b/g,
    20
  ).map((tok) => {
    const idx = tok.lastIndexOf("-");
    return idx > 0 ? formatSpacingToken(tok.slice(0, idx), tok.slice(idx + 1)) : tok;
  });
  const cssSpacing = uniqueMatches(
    combined,
    /(?<![a-zA-Z-])((?:padding|margin|gap|padding-left|padding-right|padding-top|padding-bottom)\s*:\s*[^;}\n]+)/g,
    20
  );

  const radiiArbitrary = uniqueMatches(
    source,
    /\b(rounded(?:-(?:tl|tr|bl|br|t|b|l|r))?-\[[^\]]+\])/g,
    14
  );
  const radiiStd = uniqueMatches(
    source,
    /\brounded(?:-(?:tl|tr|bl|br|t|b|l|r))?-(none|sm|md|lg|xl|2xl|3xl|full)\b/g,
    10
  ).map((r) => `${r} (${TAILWIND_RADIUS_PX[r] || r})`);
  const inlineRadius = uniqueMatches(
    combined,
    /\b((?:borderRadius|border-radius)\s*:\s*[^,;}\n]+)/g,
    12
  );

  const hexColors = uniqueMatches(combined, /(#[0-9A-Fa-f]{3,8})\b/g, 28);
  const rgbColors = uniqueMatches(combined, /(rgba?\([^)]+\))/g, 16);
  const gradients = uniqueMatches(combined, /((?:linear|radial|conic)-gradient\([^;`"']+\))/g, 8);
  const shadows = uniqueMatches(
    combined,
    /(shadow-\[[^\]]+\]|shadow-(?:2xs|xs|sm|md|lg|xl|2xl)|box-shadow\s*:\s*[^;}\n]+)/g,
    14
  );
  const borders = uniqueMatches(
    combined,
    /(\bborder(?:-[trblxy])?(?:-\d+|-\[[^\]]+\])?(?:\s+border-\[[^\]]+\])?|border\s*:\s*[^;}\n]+)/g,
    14
  );

  const textSizesArbitrary = uniqueMatches(source, /\b(text-\[\d+(?:\.\d+)?(?:px|rem|em)\])/g, 12);
  const textSizesStd = uniqueMatches(source, /\btext-(xs|sm|base|lg|xl|2xl|3xl)\b/g, 8).map(
    (s) => `text-${s} (${TAILWIND_FONT_PX[s] || s})`
  );
  const cssFonts = uniqueMatches(
    cssCode,
    /\b((?:font-size|font-weight|line-height|letter-spacing)\s*:\s*[^;}\n]+)/g,
    12
  );
  const fontWeights = uniqueMatches(
    source,
    /\b(font-(?:normal|medium|semibold|bold|extrabold)|leading-\[[^\]]+\]|tracking-\[[^\]]+\]|tracking-[a-z-]+)\b/g,
    12
  );
  const fontFamilies = uniqueMatches(source, /\b(font-\[[^\]]+\]|font-(?:sans|title|mono|inter|work))\b/g, 6);

  const lucideImport = source.match(/import\s*\{([^}]+)\}\s*from\s*["']lucide-react["']/);
  const lucideIcons = lucideImport?.[1]
    ? lucideImport[1]
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const inlineSvgs = uniqueMatches(source, /<svg[^>]*viewBox=["']([^"']+)["']/g, 10);
  const assetPaths = uniqueMatches(source, /["'](\/(?:icons|images|lab)\/[^"']+)["']/g, 12);

  const cssVars = uniqueMatches(combined, /(--[a-zA-Z0-9-]+)/g, 18);
  const jsxStructure = extractJsxHierarchy(source);

  return {
    dimensions: [...arbitraryWidths, ...inlineDims, ...attrDims, ...stdSizes],
    spacing: [...arbitrarySpacing, ...cssSpacing, ...stdSpacingRaw],
    radii: [...radiiArbitrary, ...inlineRadius, ...radiiStd],
    colors: [...hexColors, ...rgbColors, ...gradients],
    shadows,
    borders,
    typography: [...fontFamilies, ...textSizesArbitrary, ...textSizesStd, ...fontWeights, ...cssFonts],
    icons: { lucideIcons, inlineSvgs, assetPaths },
    cssVars,
    jsxStructure,
  };
}

function extractJsxHierarchy(source: string): string[] {
  const returnIdx = source.lastIndexOf("return (");
  if (returnIdx === -1) return [];
  const jsxSlice = source.slice(returnIdx, returnIdx + 4000);
  const lines: string[] = [];
  const tagRegex = /<([a-zA-Z0-9.]+)([^>]{0,260})>/g;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(jsxSlice)) !== null) {
    const tag = match[1];
    const attrs = match[2];
    const classMatch = attrs.match(/className=(?:\{`([^`]+)`\}|"([^"]+)")/);
    const classStr = (classMatch?.[1] || classMatch?.[2] || "").replace(/\$\{[^}]+\}/g, "<dynamic>").trim();
    if (!classStr && !tag.startsWith("motion.")) continue;
    const compact = classStr.length > 150 ? `${classStr.slice(0, 150)}...` : classStr;
    lines.push(`<${tag}${compact ? ` className="${compact}"` : ""}>`);
    if (lines.length >= 18) break;
  }
  return lines;
}

/**
 * Builds a structured, pixel-accurate AI reproduction prompt from component metadata and source code.
 */
export function generateDetailedComponentPrompt(input: PromptGenerationInput): string {
  const title = input.title?.trim() || "Interactive Motion Component";
  const category = input.category?.trim() || "UI Component";
  const description = input.description?.trim() || `Interactive ${title} component with smooth micro-interactions.`;
  const sourceCode = input.sourceCode || "";
  const cssCode = input.cssCode || "";
  const htmlCode = input.htmlCode || "";
  const combinedSource = [sourceCode, htmlCode, cssCode].filter(Boolean).join("\n\n");

  if (!combinedSource.trim()) {
    return [
      `Build a pixel-accurate, production-ready "${title}" component in React (TypeScript), Tailwind CSS, and Framer Motion.`,
      "",
      `Overview: ${description}`,
      `Category: ${category}`,
      "",
      "Requirements:",
      "- Match exact dimensions, padding, margins, border radii, typography scale, and hex color palette.",
      "- Include smooth spring/ease transitions for hover, focus, active, and state changes.",
      "- Respect prefers-reduced-motion and preserve semantic HTML + accessible keyboard/ARIA attributes.",
    ].join("\n");
  }

  const tokens = extractVisualTokens(sourceCode || htmlCode, cssCode);
  const props = extractPropsSummary(sourceCode);
  const constants = extractConstantsSummary(sourceCode);
  const motionDetails = extractMotionDetails(sourceCode, cssCode);

  const usesFramer = /from\s+["']framer-motion["']/.test(sourceCode);
  const usesTailwind = /className=/.test(sourceCode);

  const sections: string[] = [
    `Build a pixel-perfect, production-ready "${title}" React component that visually and interactively matches the specification below down to exact pixel sizing, spacing, colors, typography, and motion physics.`,
    "",
    "1. COMPONENT OVERVIEW & STACK",
    `- Name: ${title}`,
    `- Category: ${category}`,
    `- Summary: ${description}`,
    `- Stack: Next.js ("use client"), React 19, TypeScript, ${usesTailwind ? "Tailwind CSS v4, " : ""}${usesFramer ? "Framer Motion" : "CSS transitions"}.`,
  ];

  if (tokens.icons.lucideIcons.length > 0) {
    sections.push(`- Icon dependency: lucide-react (${tokens.icons.lucideIcons.join(", ")})`);
  }

  if (props.length > 0 || constants.length > 0) {
    sections.push("", "2. PROPS, DATA & CONFIGURATION CONSTANTS");
    for (const p of props) sections.push(`- Prop: ${p}`);
    for (const c of constants) sections.push(`- Constant / Preset: ${c}`);
  }

  sections.push("", "3. EXACT DIMENSIONS, SPACING & LAYOUT TOKENS");
  if (tokens.dimensions.length > 0) {
    sections.push(`- Sizing & dimensions: ${tokens.dimensions.join(", ")}`);
  } else {
    sections.push("- Sizing: Fit content cleanly without clipping or unintended wrapping across mobile and desktop.");
  }
  if (tokens.spacing.length > 0) {
    sections.push(`- Padding, margins & gaps: ${tokens.spacing.join(", ")}`);
  }
  if (tokens.radii.length > 0) {
    sections.push(`- Corner radii: ${tokens.radii.join(", ")}`);
  }

  sections.push("", "4. EXACT COLORS, BORDERS, SHADOWS & TYPOGRAPHY");
  if (tokens.colors.length > 0) {
    sections.push(`- Exact palette & gradients: ${tokens.colors.join(", ")}`);
  }
  if (tokens.borders.length > 0) {
    sections.push(`- Borders: ${tokens.borders.join(", ")}`);
  }
  if (tokens.shadows.length > 0) {
    sections.push(`- Shadows: ${tokens.shadows.join(", ")}`);
  }
  if (tokens.typography.length > 0) {
    sections.push(`- Typography scale & weights: ${tokens.typography.join(", ")}`);
  }
  if (tokens.cssVars.length > 0) {
    sections.push(`- CSS custom properties / theme tokens: ${tokens.cssVars.join(", ")}`);
  }

  sections.push("", "5. MOTION PHYSICS & INTERACTIVE BEHAVIOR");
  if (motionDetails.length > 0) {
    for (const m of motionDetails) sections.push(`- ${m}`);
  } else {
    sections.push("- Smooth hover, focus, active, and state transition curves with tactile press response.");
  }

  if (tokens.icons.inlineSvgs.length > 0 || tokens.icons.lucideIcons.length > 0 || tokens.icons.assetPaths.length > 0) {
    sections.push("", "6. ICONOGRAPHY & VECTOR / MEDIA ASSETS");
    if (tokens.icons.lucideIcons.length > 0) {
      sections.push(`- Use Lucide icons: ${tokens.icons.lucideIcons.join(", ")}`);
    }
    if (tokens.icons.inlineSvgs.length > 0) {
      sections.push(`- Inline SVG viewBoxes: ${tokens.icons.inlineSvgs.join(", ")} (preserve exact stroke-width, caps, and fills).`);
    }
    if (tokens.icons.assetPaths.length > 0) {
      sections.push(`- Referenced local assets: ${tokens.icons.assetPaths.join(", ")}`);
    }
  }

  if (tokens.jsxStructure.length > 0) {
    sections.push("", "7. DOM HIERARCHY & KEY ELEMENT CLASSES");
    for (const line of tokens.jsxStructure) {
      sections.push(`  ${line}`);
    }
  }

  sections.push(
    "",
    "8. IMPLEMENTATION & FIDELITY CONSTRAINTS",
    "- Preserve exact pixel dimensions, paddings, gaps, corner radii, font weights, and hex color contrast across resting, hover, focus, and active states.",
    "- Keep component self-contained in a single TypeScript file with explicit prop types (no `any`).",
    "- Ensure accessible semantic HTML, keyboard interaction, ARIA attributes, and prefers-reduced-motion support."
  );

  return sections.join("\n");
}
