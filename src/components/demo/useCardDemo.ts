"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createCardPlayer } from "@/lib/demo/player";
import { getDemoScript } from "@/lib/demo/scripts";
import { createCursorController } from "./GhostCursor";

/**
 * auto: plays while the card is on screen, unless the visitor prefers
 *   reduced motion.
 * manual: the visitor pressed Play; plays even with reduced motion.
 * paused: the visitor pressed Pause.
 */
type DemoMode = "auto" | "manual" | "paused";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * The reduced-motion preference. The server and the hydrating client both
 * render "no preference", so the Play/Pause label never mismatches.
 */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  );
}

export function useCardDemo(registryId: string, suspended: boolean) {
  const areaRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<DemoMode>("auto");
  const reducedMotion = usePrefersReducedMotion();
  const playing = mode === "manual" || (mode === "auto" && !reducedMotion);

  useEffect(() => {
    if (!playing || suspended) return;
    const area = areaRef.current;
    const stage = stageRef.current;
    const cursor = cursorRef.current;
    if (!area || !stage || !cursor) return;
    const manual = mode === "manual";
    return createCardPlayer({
      area,
      stage,
      cursor: createCursorController(cursor),
      script: getDemoScript(registryId),
      minVisible: manual ? 0.15 : 0.5,
      startDelay: manual ? 120 : 400 + Math.random() * 1600,
      label: registryId,
      priority: manual,
    });
  }, [playing, suspended, registryId, mode]);

  const toggle = useCallback(() => setMode(playing ? "paused" : "manual"), [playing]);

  return { areaRef, stageRef, cursorRef, playing, toggle };
}
