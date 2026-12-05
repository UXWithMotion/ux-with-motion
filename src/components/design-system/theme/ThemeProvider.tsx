"use client";

import {
  createContext, use, useCallback, useEffect, useMemo, useRef, useState,
  type CSSProperties, type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_THEME, FONTS, resolveTheme, themeStyle, type FontId, type ResolvedTheme, type ThemeState,
} from "@/lib/design-system/theme";

/** "smooth" glides every token to its new value; "live" follows a drag with no delay. */
export type ThemeMode = "smooth" | "live";

type ThemeContextValue = {
  theme: ThemeState;
  resolved: ResolvedTheme;
  isDefault: boolean;
  update: (change: (theme: ThemeState) => ThemeState, mode?: ThemeMode) => void;
  setFont: (font: FontId) => void;
  reset: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const value = use(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider");
  return value;
}

const BLUR_OUT = [{ filter: "blur(0px)", opacity: 1 }, { filter: "blur(8px)", opacity: 0.35 }];
const FONT_TIMEOUT = 1500;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** `children` are passed through untouched, so a theme change never re-renders the showcase. */
export function ThemeProvider({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const fontRequest = useRef(0);
  const [theme, setTheme] = useState<ThemeState>(DEFAULT_THEME);
  const resolved = useMemo(() => resolveTheme(theme), [theme]);

  // The site navbar and footer sit outside this root. In dark they take the page's background and
  // gray scale from <html> (see globals.css); leaving the page hands them back their light design.
  useEffect(() => {
    const html = document.documentElement.style;
    html.setProperty("--site-bg", resolved.colors.bg);
    resolved.gray.forEach((color, i) => html.setProperty(`--site-gray-${i + 1}`, color));
  }, [resolved]);

  useEffect(() => {
    const html = document.documentElement;
    if (theme.appearance === "dark") html.dataset.theme = "dark";
    else delete html.dataset.theme;
  }, [theme.appearance]);

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    const html = document.documentElement;
    delete html.dataset.theme;
    delete html.dataset.theming;
    ["--site-bg", ...Array.from({ length: 12 }, (_, i) => `--site-gray-${i + 1}`)].forEach((name) => html.style.removeProperty(name));
  }, []);

  const update = useCallback<ThemeContextValue["update"]>((change, mode = "smooth") => {
    const node = root.current;
    const html = document.documentElement;
    if (node) {
      node.dataset.theming = mode;
      html.dataset.theming = mode;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        delete node.dataset.theming;
        delete html.dataset.theming;
      }, 450);
    }
    setTheme(change);
  }, []);

  const setFont = useCallback(async (font: FontId) => {
    const node = root.current;
    const entry = FONTS.find((item) => item.id === font);
    if (!node || !entry) return;
    const request = ++fontRequest.current;
    const family = getComputedStyle(node).getPropertyValue(entry.variable);
    const loads = [400, 500, 700].map((weight) => document.fonts.load(`${weight} 16px ${family}`));
    await Promise.race([Promise.all(loads).catch(() => undefined), wait(FONT_TIMEOUT)]);
    if (request !== fontRequest.current) return;

    const commit = () => setTheme((current) => ({ ...current, font }));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      commit();
      return;
    }
    // Blur hides the moment every line re-wraps in the new face.
    const layers = [...node.querySelectorAll<HTMLElement>("[data-ds-blur]")];
    const out = layers.map((layer) => layer.animate(BLUR_OUT, { duration: 130, easing: "ease-in", fill: "forwards" }));
    await Promise.all(out.map((animation) => animation.finished.catch(() => undefined)));
    commit();
    requestAnimationFrame(() => {
      layers.forEach((layer) => layer.animate([...BLUR_OUT].reverse(), { duration: 320, easing: "cubic-bezier(.23,1,.32,1)" }));
      out.forEach((animation) => animation.cancel());
    });
  }, []);

  const isDefault = (Object.keys(DEFAULT_THEME) as (keyof ThemeState)[]).every((key) => theme[key] === DEFAULT_THEME[key]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme, resolved, isDefault, update, setFont,
      reset: () => {
        update((current) => ({ ...DEFAULT_THEME, font: current.font }));
        if (theme.font !== DEFAULT_THEME.font) setFont(DEFAULT_THEME.font);
      },
    }),
    [theme, resolved, isDefault, update, setFont],
  );

  return (
    <ThemeContext value={value}>
      <div
        ref={root}
        className={cn("ds", className)}
        data-appearance={theme.appearance}
        style={themeStyle(theme, resolved) as CSSProperties}
      >
        {children}
      </div>
    </ThemeContext>
  );
}
