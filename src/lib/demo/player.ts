/**
 * Loops a card's cursor demo while the card is on screen, and hands the
 * card to the visitor as soon as they point at, touch or focus it.
 */

import {
  DemoAbortError,
  installCoordinator,
  isUserFocus,
  releaseEngagement,
} from "./coordinator";
import { type CursorController, type CursorPosition, releaseLayout, runEpisode } from "./engine";
import type { DemoScript } from "./types";

export interface CardPlayerOptions {
  /** The preview area: watched for visibility and visitor input. */
  area: HTMLElement;
  /** Wraps the rendered component. */
  stage: HTMLElement;
  cursor: CursorController;
  script: DemoScript | null;
  /** Share of the area that must be on screen for the demo to play. */
  minVisible: number;
  /** Delay before the first loop, in ms. */
  startDelay: number;
  /** Used in development warnings. */
  label: string;
  /** The visitor pressed Play: this card's first turn goes ahead of others. */
  priority: boolean;
}

/** Resume this long after the visitor's pointer or focus leaves. */
const RESUME_AFTER_LEAVE_MS = 2200;
/** Touch has no "leave", so resume this long after the last touch. */
const RESUME_AFTER_TOUCH_MS = 4000;

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DemoAbortError());
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        reject(new DemoAbortError());
      },
      { once: true }
    );
  });
}

function isEditable(el: HTMLElement) {
  return el.isContentEditable || el.matches("input, textarea, select");
}

/** Starts the player. Returns a function that stops it for good. */
export function createCardPlayer(options: CardPlayerOptions): () => void {
  installCoordinator();
  const { area, minVisible } = options;
  const owner = Symbol(options.label);

  let visible = false;
  let takenOver = false;
  let pageHidden = document.hidden;
  let destroyed = false;
  let broken = false;
  let controller: AbortController | null = null;
  let resumeTimer = 0;
  let nextDelay = options.startDelay;
  let from: CursorPosition | null = null;
  let round = 0;

  const shouldPlay = () => !destroyed && !broken && visible && !takenOver && !pageHidden;

  async function loop(signal: AbortSignal) {
    try {
      await wait(nextDelay, signal);
      // The card is the demo's again, so any popover the visitor left open
      // in it no longer needs protecting.
      releaseEngagement(area);
      while (!signal.aborted) {
        from = await runEpisode({
          ...options,
          owner,
          signal,
          round,
          from,
          priority: options.priority && round === 0,
          onYield: yieldTurn,
        });
        round += 1;
        await wait(options.script?.rest ?? 1900 + Math.random() * 900, signal);
      }
    } catch (error) {
      if (error instanceof DemoAbortError) return;
      // A component threw mid-demo. Stop this card instead of retrying.
      broken = true;
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[card demo] ${options.label} stopped:`, error);
      }
      sync();
    }
  }

  function sync() {
    if (shouldPlay()) {
      if (controller) return;
      controller = new AbortController();
      area.dataset.demoState = "playing";
      void loop(controller.signal);
    } else {
      if (controller) {
        controller.abort();
        controller = null;
        // Restart a little later than a fresh card, so the cursor does
        // not reappear the instant the visitor moves on.
        nextDelay = 600 + Math.random() * 900;
      }
      area.dataset.demoState = takenOver ? "visitor" : "idle";
    }
  }

  // A card the visitor just pressed Play on needs the stage: stop this
  // loop and queue again a little later.
  const yieldTurn = () => {
    if (!controller) return;
    controller.abort();
    controller = null;
    nextDelay = 1200 + Math.random() * 800;
    sync();
  };

  const takeOver = () => {
    window.clearTimeout(resumeTimer);
    if (takenOver) return;
    takenOver = true;
    sync();
  };

  const resumeLater = (ms: number) => {
    window.clearTimeout(resumeTimer);
    if (!takenOver) return;
    resumeTimer = window.setTimeout(() => {
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && area.contains(focused)) {
        // The visitor is typing or moving through the card by keyboard:
        // keep it theirs until focus leaves (focusout resumes it).
        if (isEditable(focused) || focused.matches(":focus-visible")) return;
        // Focus left behind by a mouse click is invisible; let it go.
        focused.blur();
      }
      takenOver = false;
      sync();
    }, ms);
  };

  const onPointerEnter = (event: PointerEvent) => {
    if (event.isTrusted && event.pointerType !== "touch") takeOver();
  };
  const onPointerLeave = (event: PointerEvent) => {
    if (event.isTrusted && event.pointerType !== "touch") resumeLater(RESUME_AFTER_LEAVE_MS);
  };
  const onPointerDown = (event: PointerEvent) => {
    if (!event.isTrusted) return;
    takeOver();
    releaseLayout(options.stage);
  };
  const onPointerUp = (event: PointerEvent) => {
    if (event.isTrusted && event.pointerType === "touch") resumeLater(RESUME_AFTER_TOUCH_MS);
  };
  const onFocusIn = (event: FocusEvent) => {
    if (!event.isTrusted || !isUserFocus(area)) return;
    takeOver();
    releaseLayout(options.stage);
  };
  const onFocusOut = (event: FocusEvent) => {
    if (!event.isTrusted) return;
    const next = event.relatedTarget;
    if (next instanceof Node && area.contains(next)) return;
    if (area.matches(":hover")) return;
    resumeLater(RESUME_AFTER_LEAVE_MS);
  };
  const onVisibility = () => {
    pageHidden = document.hidden;
    sync();
  };

  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= minVisible - 0.01;
      if (!entry.isIntersecting) {
        releaseEngagement(area);
        releaseLayout(options.stage);
      }
      sync();
    },
    { threshold: [0, minVisible] }
  );

  // The visitor's pointer may already rest on the card (after Play/Pause).
  if (area.matches(":hover")) takenOver = true;

  area.addEventListener("pointerenter", onPointerEnter);
  area.addEventListener("pointerleave", onPointerLeave);
  area.addEventListener("pointerdown", onPointerDown, true);
  area.addEventListener("pointerup", onPointerUp, true);
  area.addEventListener("pointercancel", onPointerUp, true);
  area.addEventListener("focusin", onFocusIn, true);
  area.addEventListener("focusout", onFocusOut, true);
  document.addEventListener("visibilitychange", onVisibility);
  observer.observe(area);

  return () => {
    destroyed = true;
    sync();
    observer.disconnect();
    window.clearTimeout(resumeTimer);
    area.removeEventListener("pointerenter", onPointerEnter);
    area.removeEventListener("pointerleave", onPointerLeave);
    area.removeEventListener("pointerdown", onPointerDown, true);
    area.removeEventListener("pointerup", onPointerUp, true);
    area.removeEventListener("pointercancel", onPointerUp, true);
    area.removeEventListener("focusin", onFocusIn, true);
    area.removeEventListener("focusout", onFocusOut, true);
    document.removeEventListener("visibilitychange", onVisibility);
    delete area.dataset.demoState;
  };
}
