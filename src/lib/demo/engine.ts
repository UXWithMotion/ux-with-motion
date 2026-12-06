/**
 * Runs one cursor demo inside a gallery card.
 *
 * The ghost cursor travels along slightly curved paths and the engine sends
 * the events a real pointer would: over/out, enter/leave, down/up, click,
 * key and input events. Real focus never stays inside a demo, so the page's
 * keyboard and scroll behaviour stay with the visitor.
 */

import {
  DemoAbortError,
  type DemoOwner,
  acquireDrag,
  acquireTurn,
  beginPress,
  isUserFocus,
  isUserMoving,
  holdPopovers,
  mayPress,
  waitForDragTurn,
} from "./coordinator";
import type { DemoPoint, DemoScript, DemoStep, DemoTarget } from "./types";

export interface CursorController {
  /** Puts the cursor tip at a point in the preview area, in px. */
  moveTo(x: number, y: number): void;
  setVisible(visible: boolean): void;
  setPressed(pressed: boolean): void;
}

export interface CursorPosition {
  x: number;
  y: number;
}

export interface EpisodeOptions {
  /** The preview area. The cursor is positioned in its coordinates. */
  area: HTMLElement;
  /** Wraps the rendered component. Targets are searched inside it. */
  stage: HTMLElement;
  cursor: CursorController;
  /** A hand-written demo, or null to discover targets automatically. */
  script: DemoScript | null;
  owner: DemoOwner;
  signal: AbortSignal;
  /** Loop counter, used to rotate through discovered targets. */
  round: number;
  /** Where the previous loop left the cursor. */
  from: CursorPosition | null;
  /** Names the card in development messages. */
  label?: string;
  /** Take the next turn ahead of other cards (the visitor pressed Play). */
  priority?: boolean;
  /** Called when a priority card needs this card to stop its turn. */
  onYield?: () => void;
}

/** An auto-discovered step, aimed at an element found on the page. */
type AutoStep =
  | { do: "click-el"; el: Element; hold: number }
  | { do: "type-el"; el: Element; text: string; hold: number }
  | { do: "nudge-el"; el: Element; hold: number }
  | { do: "range-el"; el: HTMLInputElement; hold: number };

type RunStep = DemoStep | AutoStep;

const TEXT_INPUT_TYPES = new Set(["", "text", "search", "email", "tel", "url", "password", "number"]);
const INTERACTIVE_SELECTOR = [
  "button",
  '[role="button"]',
  '[role="tab"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="slider"]',
  "input",
  "textarea",
  "summary",
].join(",");
/** Controls the auto demo leaves alone: clipboard, devices, sound, files, sharing. */
const DENY_LABEL =
  /copy|clipboard|microphone|\bmic\b|voice|dictat|record|camera|read aloud|speak|audio|sound|upload|attach|\bfiles?\b|share|print|full ?screen/i;
const MAX_SCAN = 600;
const DEFAULT_HOLD = 900;
const DEFAULT_PATIENCE = 1200;
/** Where an `outside` target is pressed: the top padding of the preview area. */
const OUTSIDE_POINT: DemoPoint = [0.5, 0.035];

/* ------------------------------------------------------------------ */
/* Timing                                                              */
/* ------------------------------------------------------------------ */

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DemoAbortError());
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, ms);
    const abort = () => {
      window.clearTimeout(timer);
      reject(new DemoAbortError());
    };
    signal.addEventListener("abort", abort, { once: true });
  });
}

function animate(
  duration: number,
  signal: AbortSignal,
  frame: (t: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DemoAbortError());
    const start = performance.now();
    let raf = 0;
    const done = (error?: unknown) => {
      signal.removeEventListener("abort", abort);
      if (error) reject(error);
      else resolve();
    };
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      try {
        frame(t);
      } catch (error) {
        done(error);
        return;
      }
      if (t >= 1) done();
      else raf = window.requestAnimationFrame(tick);
    };
    const abort = () => {
      window.cancelAnimationFrame(raf);
      reject(new DemoAbortError());
    };
    signal.addEventListener("abort", abort, { once: true });
    raf = window.requestAnimationFrame(tick);
  });
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const jitter = (base: number, spread: number) => base + Math.random() * spread;

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

const NON_BUBBLING = /enter|leave/;

function firePointer(
  el: Element,
  type: string,
  x: number,
  y: number,
  init: PointerEventInit = {}
): boolean {
  const bubbles = !NON_BUBBLING.test(type);
  const pressed = (init.buttons ?? 0) > 0;
  const event = new PointerEvent(type, {
    bubbles,
    cancelable: bubbles,
    composed: true,
    view: window,
    clientX: x,
    clientY: y,
    screenX: x + window.screenX,
    screenY: y + window.screenY,
    pointerId: 1,
    pointerType: "mouse",
    isPrimary: true,
    width: 1,
    height: 1,
    pressure: pressed ? 0.5 : 0,
    button: type === "pointerdown" || type === "pointerup" ? 0 : -1,
    buttons: 0,
    ...init,
  });
  return el.dispatchEvent(event);
}

function fireMouse(
  el: Element,
  type: string,
  x: number,
  y: number,
  init: MouseEventInit = {}
): boolean {
  const bubbles = !NON_BUBBLING.test(type);
  const event = new MouseEvent(type, {
    bubbles,
    cancelable: bubbles,
    composed: true,
    view: window,
    clientX: x,
    clientY: y,
    screenX: x + window.screenX,
    screenY: y + window.screenY,
    button: 0,
    buttons: 0,
    detail: type === "click" || type === "mousedown" || type === "mouseup" ? 1 : 0,
    ...init,
  });
  return el.dispatchEvent(event);
}

function keyCode(key: string) {
  if (key.length !== 1) return key;
  if (/\d/.test(key)) return `Digit${key}`;
  if (/[a-z]/i.test(key)) return `Key${key.toUpperCase()}`;
  if (key === " ") return "Space";
  return "";
}

function fireKey(el: Element, type: "keydown" | "keyup", key: string): boolean {
  return el.dispatchEvent(
    new KeyboardEvent(type, {
      key,
      code: keyCode(key),
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
    })
  );
}

type TextField = HTMLInputElement | HTMLTextAreaElement;

function isTextField(el: Element | null): el is TextField {
  if (el instanceof HTMLTextAreaElement) return true;
  return el instanceof HTMLInputElement && TEXT_INPUT_TYPES.has(el.type);
}

/** Sets a field's value the way typing does, so React sees the change. */
function setFieldValue(field: TextField, value: string) {
  const proto =
    field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  if (setter) setter.call(field, value);
  else field.value = value;
}

function fireInput(field: TextField, inputType: string, data: string | null) {
  field.dispatchEvent(
    new InputEvent("input", { bubbles: true, cancelable: false, composed: true, inputType, data })
  );
}

/* ------------------------------------------------------------------ */
/* Finding targets                                                     */
/* ------------------------------------------------------------------ */

/**
 * Whether the element is laid out and shown. `seeThrough` accepts
 * transparent elements, such as an invisible input stretched over a
 * custom-drawn field, which scripts may target on purpose.
 */
function isVisible(el: Element, seeThrough = false) {
  const rect = el.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return false;
  if (typeof el.checkVisibility === "function") {
    return el.checkVisibility({ opacityProperty: !seeThrough, visibilityProperty: true });
  }
  return true;
}

function labelOf(el: Element) {
  return (
    el.getAttribute("aria-label") ||
    el.getAttribute("title") ||
    el.getAttribute("placeholder") ||
    el.textContent ||
    ""
  )
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

function pick<T>(list: T[], nth = 0): T | null {
  if (!list.length) return null;
  const index = nth < 0 ? list.length + nth : nth;
  return list[index] ?? null;
}

/** Resolves a script target inside the component. */
function resolveTarget(stage: Element, target: DemoTarget): Element | null {
  if (target.selector) {
    let list: Element[];
    try {
      list = Array.from(stage.querySelectorAll(target.selector)).filter((el) => isVisible(el, true));
    } catch {
      return null;
    }
    if (target.text) {
      const needle = target.text.toLowerCase();
      list = list.filter((el) => labelOf(el).toLowerCase().includes(needle));
    }
    return pick(list, target.nth);
  }
  if (target.text) {
    const needle = target.text.toLowerCase();
    const matches = Array.from(stage.querySelectorAll("*")).filter(
      (el) =>
        !(el instanceof SVGElement) &&
        labelOf(el).toLowerCase().includes(needle) &&
        isVisible(el)
    );
    // The innermost match is the element that actually shows the text.
    const innermost = matches.filter(
      (el) => !matches.some((other) => other !== el && el.contains(other))
    );
    return pick(innermost, target.nth);
  }
  return null;
}

function isUsable(el: Element, areaRect: DOMRect) {
  if (el.closest('a[href], [download], [data-demo-skip], [inert], [aria-hidden="true"]')) return false;
  if ((el as HTMLButtonElement).disabled || el.getAttribute("aria-disabled") === "true") return false;
  if (el instanceof HTMLInputElement) {
    if (el.type !== "range" && el.type !== "checkbox" && el.type !== "radio" && !isTextField(el)) {
      return false;
    }
    if (el.readOnly && isTextField(el)) return false;
  }
  if (DENY_LABEL.test(labelOf(el))) return false;
  if (!isVisible(el)) return false;
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const inset = 4;
  if (
    cx < areaRect.left + inset ||
    cx > areaRect.right - inset ||
    cy < areaRect.top + inset ||
    cy > areaRect.bottom - inset
  ) {
    return false;
  }
  // Skip controls covered by something else, when the point is on screen.
  if (cx >= 0 && cy >= 0 && cx <= window.innerWidth && cy <= window.innerHeight) {
    const hit = document.elementFromPoint(cx, cy);
    if (hit && hit !== el && !el.contains(hit)) {
      // Allow overlays that belong to the control itself (labels, icons).
      const label = hit.closest("label");
      if (!label || !label.contains(el)) return false;
    }
  }
  return true;
}

/** Finds the controls an auto demo can use, innermost first, in page order. */
function discoverTargets(stage: Element, area: Element): Element[] {
  const areaRect = area.getBoundingClientRect();
  const found = new Set<Element>(stage.querySelectorAll(INTERACTIVE_SELECTOR));
  const all = stage.querySelectorAll("*");
  const limit = Math.min(all.length, MAX_SCAN);
  for (let i = 0; i < limit; i += 1) {
    const el = all[i];
    if (found.has(el)) continue;
    if (getComputedStyle(el).cursor !== "pointer") continue;
    // `cursor` inherits, so keep only the element that sets it.
    const parent = el.parentElement;
    if (parent && parent !== stage && getComputedStyle(parent).cursor === "pointer") continue;
    found.add(el);
  }
  const usable = Array.from(found).filter((el) => isUsable(el, areaRect));
  return usable.filter((el) => !usable.some((other) => other !== el && el.contains(other)));
}

function sampleText(field: TextField) {
  const hint = `${field.type} ${field.inputMode} ${field.autocomplete} ${field.name} ${
    field.placeholder
  } ${field.getAttribute("aria-label") ?? ""}`.toLowerCase();
  if (/email/.test(hint)) return "hello@uxwithmotion.com";
  if (/password/.test(hint)) return "motion2026";
  if (/tel|phone/.test(hint)) return "9876543210";
  if (/numeric|number|decimal|otp|code/.test(hint)) return "42";
  if (/search/.test(hint)) return "Motion";
  if (/name/.test(hint)) return "Alex Morgan";
  return "Hello there";
}

function autoSteps(stage: Element, area: Element, round: number): AutoStep[] {
  const targets = discoverTargets(stage, area);
  if (!targets.length) return [];
  const count = Math.min(targets.length, 3);
  const start = (round * count) % targets.length;
  const steps: AutoStep[] = [];
  for (let i = 0; i < count; i += 1) {
    const el = targets[(start + i) % targets.length];
    const hold = count === 1 ? 1800 : DEFAULT_HOLD;
    if (isTextField(el)) steps.push({ do: "type-el", el, text: sampleText(el), hold });
    else if (el instanceof HTMLInputElement && el.type === "range") steps.push({ do: "range-el", el, hold });
    else if (el.getAttribute("role") === "slider") steps.push({ do: "nudge-el", el, hold });
    else steps.push({ do: "click-el", el, hold });
  }
  return steps;
}

/* ------------------------------------------------------------------ */
/* Layout lock                                                         */
/* ------------------------------------------------------------------ */

/**
 * Keeps a card's height still while its demo runs. Popovers and expanding
 * content would otherwise grow the card and shift the whole gallery column
 * under the visitor. The stage keeps its resting height, its content grows
 * downward only, and the preview area clips the overflow.
 */
class LayoutLock {
  private height = 0;
  private locked = false;
  private observer: ResizeObserver | null = null;
  private readonly onResize = () => this.release();

  constructor(private readonly stage: HTMLElement) {}

  hold() {
    this.stopWatching();
    if (this.locked) return;
    this.height = this.stage.offsetHeight;
    this.stage.style.height = `${this.height}px`;
    this.stage.style.alignItems = "flex-start";
    this.locked = true;
    window.addEventListener("resize", this.onResize);
  }

  /** Releases once the content is back to the height it was locked at. */
  releaseWhenSettled() {
    if (!this.locked) return;
    if (this.settled()) {
      this.release();
      return;
    }
    this.stopWatching();
    this.observer = new ResizeObserver(() => {
      if (this.settled()) this.release();
    });
    for (const child of Array.from(this.stage.children)) this.observer.observe(child);
  }

  release() {
    this.stopWatching();
    if (!this.locked) return;
    this.locked = false;
    this.stage.style.removeProperty("height");
    this.stage.style.removeProperty("align-items");
    window.removeEventListener("resize", this.onResize);
  }

  get held() {
    return this.locked;
  }

  private settled() {
    return Math.abs(contentHeight(this.stage) - this.height) <= 1;
  }

  private stopWatching() {
    this.observer?.disconnect();
    this.observer = null;
  }
}

/** The component's own height, which the stage hugs when not locked. */
function contentHeight(stage: HTMLElement) {
  let height = 0;
  for (const child of Array.from(stage.children)) {
    if (child instanceof HTMLElement) height = Math.max(height, child.offsetHeight);
  }
  return height;
}

/**
 * Waits until the component stops changing height (it may still be
 * mounting or animating in), so the lock keeps its resting height.
 */
async function waitForStableHeight(stage: HTMLElement, signal: AbortSignal) {
  const quiet = 700;
  const giveUp = performance.now() + 6000;
  let last = contentHeight(stage);
  let since = performance.now();
  while (performance.now() < giveUp) {
    await sleep(100, signal);
    const height = contentHeight(stage);
    if (Math.abs(height - last) > 0.5) {
      last = height;
      since = performance.now();
    } else if (performance.now() - since >= quiet) {
      return;
    }
  }
}

const layoutLocks = new WeakMap<HTMLElement, LayoutLock>();

function layoutLockFor(stage: HTMLElement) {
  let lock = layoutLocks.get(stage);
  if (!lock) {
    lock = new LayoutLock(stage);
    layoutLocks.set(stage, lock);
  }
  return lock;
}

/**
 * Lets the card take its natural height again: when the visitor starts
 * using it, or when it is off screen, where a height change cannot move
 * anything they are looking at.
 */
export function releaseLayout(stage: HTMLElement) {
  layoutLocks.get(stage)?.release();
}

/* ------------------------------------------------------------------ */
/* The episode                                                         */
/* ------------------------------------------------------------------ */

class Episode {
  private readonly area: HTMLElement;
  private readonly stage: HTMLElement;
  private readonly cursor: CursorController;
  private readonly script: DemoScript | null;
  private readonly owner: DemoOwner;
  private readonly signal: AbortSignal;

  x = 0;
  y = 0;
  private hovered: Element;
  private chain: Element[] = [];
  /** The field the demo treats as focused, without taking real focus. */
  private focused: Element | null = null;
  private pressed: Element | null = null;
  private dragging = false;
  private endPress: (() => void) | null = null;
  private releasePopovers: (() => void) | null = null;
  private removeGuards: (() => void) | null = null;
  private silentBlur = 0;

  constructor(options: EpisodeOptions) {
    this.area = options.area;
    this.stage = options.stage;
    this.cursor = options.cursor;
    this.script = options.script;
    this.owner = options.owner;
    this.signal = options.signal;
    this.hovered = options.area;
  }

  async holdPopovers() {
    this.releasePopovers = await holdPopovers(this.owner, this.signal);
  }

  /* -------------------------- guards -------------------------- */

  installGuards() {
    const area = this.area;
    // Demo clicks never follow links or downloads.
    const onClick = (event: MouseEvent) => {
      if (event.isTrusted) return;
      const link = (event.target as Element | null)?.closest?.("a[href], [download]");
      if (link && area.contains(link)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    // Nor submit forms.
    const onSubmit = (event: Event) => event.preventDefault();
    // A component may focus a field in response to a demo click. Undo the
    // scroll that focusing caused and give focus back, but let the
    // component keep its focused look.
    const onFocusIn = (event: FocusEvent) => {
      if (!event.isTrusted || isUserFocus(area)) return;
      const field = event.target;
      if (!(field instanceof HTMLElement) || !area.contains(field)) return;
      const previous = event.relatedTarget;
      const scrolled: Array<[Element, number, number]> = [];
      for (let node: Element | null = field.parentElement; node; node = node.parentElement) {
        scrolled.push([node, node.scrollLeft, node.scrollTop]);
      }
      const pageX = window.scrollX;
      const pageY = window.scrollY;
      queueMicrotask(() => {
        for (const [node, left, top] of scrolled) {
          if (node.scrollLeft !== left) node.scrollLeft = left;
          if (node.scrollTop !== top) node.scrollTop = top;
        }
        if (window.scrollX !== pageX || window.scrollY !== pageY) {
          window.scrollTo({ left: pageX, top: pageY, behavior: "instant" });
        }
        if (document.activeElement === field) {
          this.silentBlur += 1;
          try {
            field.blur();
          } finally {
            this.silentBlur -= 1;
          }
          if (previous instanceof HTMLElement && previous.isConnected && !area.contains(previous)) {
            previous.focus({ preventScroll: true });
          }
        }
        if (this.focused !== field) {
          this.blurField();
          this.focused = field;
        }
      });
    };
    const onFocusOut = (event: FocusEvent) => {
      if (this.silentBlur > 0) event.stopImmediatePropagation();
    };
    area.addEventListener("click", onClick, true);
    area.addEventListener("submit", onSubmit, true);
    area.addEventListener("focusin", onFocusIn, true);
    area.addEventListener("focusout", onFocusOut, true);
    area.addEventListener("blur", onFocusOut, true);
    this.removeGuards = () => {
      area.removeEventListener("click", onClick, true);
      area.removeEventListener("submit", onSubmit, true);
      area.removeEventListener("focusin", onFocusIn, true);
      area.removeEventListener("focusout", onFocusOut, true);
      area.removeEventListener("blur", onFocusOut, true);
    };
  }

  /* ------------------------- geometry ------------------------- */

  private client(x = this.x, y = this.y) {
    const rect = this.area.getBoundingClientRect();
    return { cx: rect.left + x, cy: rect.top + y };
  }

  private bounds() {
    const rect = this.area.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }

  pointOn(el: Element, at: DemoPoint = [0.5, 0.5]) {
    const rect = el.getBoundingClientRect();
    const area = this.area.getBoundingClientRect();
    return {
      x: clamp(rect.left + rect.width * at[0] - area.left, 6, area.width - 6),
      y: clamp(rect.top + rect.height * at[1] - area.top, 6, area.height - 6),
    };
  }

  /**
   * Puts the cursor at a point of the visible preview area. The cursor
   * lives inside the area, so it is offset by how far the area is panned.
   */
  place(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.cursor.moveTo(x + this.area.scrollLeft, y + this.area.scrollTop);
  }

  /**
   * Pans the preview area, which clips the locked component, so that `el`
   * is in view: an open popover can be taller than the card.
   */
  private async reveal(el: Element) {
    const area = this.area.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const margin = 14;
    let delta = 0;
    if (rect.bottom > area.bottom - margin) delta = rect.bottom - (area.bottom - margin);
    if (rect.top - delta < area.top + margin) delta = rect.top - (area.top + margin);
    await this.panTo(this.area.scrollTop + delta);
  }

  async panTo(top: number) {
    const area = this.area;
    const to = clamp(top, 0, area.scrollHeight - area.clientHeight);
    const from = area.scrollTop;
    if (Math.abs(to - from) < 1) return;
    const duration = clamp(220 + Math.abs(to - from) * 1.2, 280, 620);
    await animate(duration, this.signal, (t) => {
      area.scrollTop = from + (to - from) * easeInOutCubic(t);
      this.place(this.x, this.y);
      const { cx, cy } = this.client();
      this.hoverAt(cx, cy);
    });
  }

  /* -------------------------- hover --------------------------- */

  private chainOf(el: Element) {
    const chain: Element[] = [];
    for (let node: Element | null = el; node && node !== this.stage; node = node.parentElement) {
      if (!this.stage.contains(node)) break;
      chain.push(node);
    }
    return chain;
  }

  private hoverAt(cx: number, cy: number) {
    let el = document.elementFromPoint(cx, cy);
    if (!el || el === this.stage || !this.stage.contains(el)) el = this.area;
    this.hoverTo(el, cx, cy);
  }

  private hoverTo(next: Element, cx: number, cy: number) {
    const prev = this.hovered;
    if (next === prev) return;
    const nextChain = this.chainOf(next);
    const prevChain = this.chain;
    // React derives enter/leave from the "out" event, so it must come from
    // a connected element: the old target, or its nearest surviving parent.
    const from = prev.isConnected
      ? prev
      : prevChain.find((el) => el.isConnected) ?? this.area;
    firePointer(from, "pointerout", cx, cy, { relatedTarget: next });
    fireMouse(from, "mouseout", cx, cy, { relatedTarget: next });
    for (const el of prevChain) {
      if (nextChain.includes(el) || !el.isConnected) continue;
      firePointer(el, "pointerleave", cx, cy, { relatedTarget: next });
      fireMouse(el, "mouseleave", cx, cy, { relatedTarget: next });
    }
    firePointer(next, "pointerover", cx, cy, { relatedTarget: from });
    fireMouse(next, "mouseover", cx, cy, { relatedTarget: from });
    for (let i = nextChain.length - 1; i >= 0; i -= 1) {
      const el = nextChain[i];
      if (prevChain.includes(el)) continue;
      firePointer(el, "pointerenter", cx, cy, { relatedTarget: from });
      fireMouse(el, "mouseenter", cx, cy, { relatedTarget: from });
    }
    this.hovered = next;
    this.chain = nextChain;
  }

  private sendMove(cx: number, cy: number) {
    if (this.dragging && this.pressed?.isConnected) {
      firePointer(this.pressed, "pointermove", cx, cy, { buttons: 1 });
      fireMouse(this.pressed, "mousemove", cx, cy, { buttons: 1 });
      return;
    }
    if (!this.script?.trackMoves || isUserMoving() || !mayPress(this.owner, this.area)) return;
    firePointer(this.hovered, "pointermove", cx, cy);
    fireMouse(this.hovered, "mousemove", cx, cy);
  }

  /* -------------------------- travel -------------------------- */

  async travel(tx: number, ty: number, pace = 1) {
    const fx = this.x;
    const fy = this.y;
    const dx = tx - fx;
    const dy = ty - fy;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) {
      this.place(tx, ty);
      return;
    }
    const duration = clamp(260 + distance * 1.5, 380, 1000) * pace;
    const bend = (Math.random() < 0.5 ? -1 : 1) * Math.min(distance * 0.14, 32);
    const mx = fx + dx / 2 - (dy / distance) * bend;
    const my = fy + dy / 2 + (dx / distance) * bend;
    await animate(duration, this.signal, (t) => {
      const e = easeInOutCubic(t);
      const u = 1 - e;
      const x = u * u * fx + 2 * u * e * mx + e * e * tx;
      const y = u * u * fy + 2 * u * e * my + e * e * ty;
      this.place(x, y);
      const { cx, cy } = this.client(x, y);
      this.hoverAt(cx, cy);
      this.sendMove(cx, cy);
    });
  }

  /* -------------------------- focus --------------------------- */

  private focusField(field: Element) {
    if (this.focused === field) return;
    this.blurField();
    this.focused = field;
    field.dispatchEvent(new FocusEvent("focusin", { bubbles: true, composed: true }));
    field.dispatchEvent(new FocusEvent("focus", { composed: true }));
  }

  private blurField() {
    const field = this.focused;
    this.focused = null;
    if (!field?.isConnected) return;
    field.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true }));
    field.dispatchEvent(new FocusEvent("blur", { composed: true }));
  }

  /** What focus does after a press on `el`, as a mouse press would. */
  private settleFocus(el: Element) {
    const field = el.closest("input, textarea, [contenteditable='true']");
    if (field && this.stage.contains(field)) {
      this.focusField(field);
    } else if (this.focused && !this.focused.contains(el)) {
      this.blurField();
    }
  }

  /* -------------------------- press --------------------------- */

  async click(el: Element, at?: DemoPoint) {
    if (el !== this.area) await this.reveal(el);
    const point = this.pointOn(el, at);
    await this.travel(point.x, point.y);
    await sleep(jitter(140, 90), this.signal);
    if (!el.isConnected) return false;
    const { cx, cy } = this.client();
    this.hoverAt(cx, cy);
    const hit = document.elementFromPoint(cx, cy);
    const target = hit && el.contains(hit) ? hit : el;
    const full = mayPress(this.owner, this.area);
    this.cursor.setPressed(true);
    if (full) {
      this.endPress = beginPress();
      this.pressed = target;
      firePointer(target, "pointerdown", cx, cy, { buttons: 1 });
      if (fireMouse(target, "mousedown", cx, cy, { buttons: 1 })) this.settleFocus(target);
    }
    await sleep(jitter(95, 40), this.signal);
    const upTarget = target.isConnected ? target : el;
    if (full) this.releasePointer(upTarget, cx, cy);
    this.cursor.setPressed(false);
    if (upTarget.isConnected) fireMouse(upTarget, "click", cx, cy);
    if (!full) this.settleFocus(upTarget);
    return true;
  }

  private releasePointer(target: Element, cx: number, cy: number) {
    if (target.isConnected) {
      firePointer(target, "pointerup", cx, cy);
      fireMouse(target, "mouseup", cx, cy);
    }
    this.pressed = null;
    this.dragging = false;
    this.endPress?.();
    this.endPress = null;
  }

  async type(el: Element, text: string, clear = true) {
    const field = isTextField(el) ? el : el.querySelector("input, textarea");
    if (!isTextField(field)) return false;
    if (!(await this.click(field))) return false;
    await sleep(jitter(160, 80), this.signal);
    this.focusField(field);
    if (clear && field.value) {
      setFieldValue(field, "");
      fireInput(field, "deleteContentBackward", null);
      await sleep(140, this.signal);
    }
    for (const char of text) {
      if (!field.isConnected) return false;
      const allowed = fireKey(field, "keydown", char);
      const full = field.maxLength > 0 && field.value.length >= field.maxLength;
      if (allowed && !full) {
        setFieldValue(field, field.value + char);
        fireInput(field, "insertText", char);
      }
      fireKey(field, "keyup", char);
      await sleep(jitter(55, 75), this.signal);
    }
    return true;
  }

  async key(key: string, el: Element | null) {
    const target = el ?? this.focused ?? this.stage;
    if (el) {
      await this.reveal(el);
      const point = this.pointOn(el);
      await this.travel(point.x, point.y);
      this.settleFocus(el);
    }
    this.cursor.setPressed(true);
    fireKey(target, "keydown", key);
    await sleep(70, this.signal);
    fireKey(target, "keyup", key);
    this.cursor.setPressed(false);
    return true;
  }

  async drag(el: Element, by: DemoPoint, at?: DemoPoint, duration = 700) {
    const release = await acquireDrag(this.owner, this.area, this.signal);
    try {
      await this.reveal(el);
      const point = this.pointOn(el, at);
      await this.travel(point.x, point.y);
      await sleep(jitter(150, 60), this.signal);
      if (!el.isConnected) return false;
      const { cx, cy } = this.client();
      const hit = document.elementFromPoint(cx, cy);
      const target = hit && el.contains(hit) ? hit : el;
      this.cursor.setPressed(true);
      this.endPress = beginPress();
      this.pressed = target;
      this.dragging = true;
      firePointer(target, "pointerdown", cx, cy, { buttons: 1 });
      fireMouse(target, "mousedown", cx, cy, { buttons: 1 });
      await sleep(110, this.signal);
      const { width, height } = this.bounds();
      const fx = this.x;
      const fy = this.y;
      const tx = clamp(fx + by[0] * width, 4, width - 4);
      const ty = clamp(fy + by[1] * height, 4, height - 4);
      await animate(duration, this.signal, (t) => {
        const e = easeInOutSine(t);
        this.place(fx + (tx - fx) * e, fy + (ty - fy) * e);
        const p = this.client();
        this.hoverAt(p.cx, p.cy);
        this.sendMove(p.cx, p.cy);
      });
      await sleep(90, this.signal);
      const end = this.client();
      this.releasePointer(this.pressed ?? el, end.cx, end.cy);
      this.cursor.setPressed(false);
      return true;
    } finally {
      release();
    }
  }

  /** Steps a custom slider with arrow keys, which needs no pointer capture. */
  async nudge(el: Element) {
    const point = this.pointOn(el);
    await this.travel(point.x, point.y);
    this.settleFocus(el);
    const key = Math.random() < 0.5 ? "ArrowRight" : "ArrowLeft";
    for (let i = 0; i < 3; i += 1) {
      this.cursor.setPressed(true);
      fireKey(el, "keydown", key);
      await sleep(70, this.signal);
      fireKey(el, "keyup", key);
      this.cursor.setPressed(false);
      await sleep(220, this.signal);
    }
    return true;
  }

  async slideRange(input: HTMLInputElement) {
    const point = this.pointOn(input);
    await this.travel(point.x, point.y);
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const from = Number(input.value);
    const to = from > (min + max) / 2 ? min + (max - min) * 0.25 : min + (max - min) * 0.75;
    this.cursor.setPressed(true);
    await animate(650, this.signal, (t) => {
      const value = from + (to - from) * easeInOutSine(t);
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setter?.call(input, String(value));
      input.dispatchEvent(new Event("input", { bubbles: true }));
      const rect = input.getBoundingClientRect();
      const area = this.area.getBoundingClientRect();
      const ratio = (value - min) / (max - min || 1);
      this.place(rect.left + rect.width * ratio - area.left, rect.top + rect.height / 2 - area.top);
    });
    input.dispatchEvent(new Event("change", { bubbles: true }));
    this.cursor.setPressed(false);
    return true;
  }

  /* --------------------------- steps -------------------------- */

  /** Finds a target, waiting a little for it to appear or finish opening. */
  private async find(target: DemoTarget, patience = DEFAULT_PATIENCE): Promise<Element | null> {
    if (target.outside) return this.area;
    const until = performance.now() + patience;
    for (;;) {
      const el = resolveTarget(this.stage, target);
      if (el || performance.now() >= until) return el;
      await sleep(120, this.signal);
    }
  }

  async run(step: RunStep): Promise<boolean> {
    let ok = true;
    const patience = "patience" in step ? step.patience : undefined;
    switch (step.do) {
      case "wait":
        await sleep(step.ms, this.signal);
        return true;
      case "move": {
        const { width, height } = this.bounds();
        await this.travel(step.to[0] * width, step.to[1] * height);
        break;
      }
      case "hover": {
        const el = await this.find(step.target, patience);
        if (!el) return false;
        if (el !== this.area) await this.reveal(el);
        const point = this.pointOn(el, step.at ?? (step.target.outside ? OUTSIDE_POINT : undefined));
        await this.travel(point.x, point.y);
        break;
      }
      case "click": {
        const el = await this.find(step.target, patience);
        ok = !!el && (await this.click(el, step.at ?? (step.target.outside ? OUTSIDE_POINT : undefined)));
        break;
      }
      case "type": {
        const el = await this.find(step.target, patience);
        ok = !!el && (await this.type(el, step.text, step.clear ?? true));
        break;
      }
      case "key": {
        const el = step.target ? await this.find(step.target, patience) : null;
        if (step.target && !el) return false;
        ok = await this.key(step.key, el);
        break;
      }
      case "drag": {
        const el = await this.find(step.target, patience);
        ok = !!el && (await this.drag(el, step.by, step.at, step.duration));
        break;
      }
      case "click-el":
        ok = step.el.isConnected && (await this.click(step.el));
        break;
      case "type-el":
        ok = step.el.isConnected && (await this.type(step.el, step.text));
        break;
      case "nudge-el":
        ok = step.el.isConnected && (await this.nudge(step.el));
        break;
      case "range-el":
        ok = step.el.isConnected && (await this.slideRange(step.el));
        break;
    }
    if (!ok) return false;
    const hold = "hold" in step && step.hold !== undefined ? step.hold : DEFAULT_HOLD;
    if (hold > 0) await sleep(hold, this.signal);
    return true;
  }

  steps(round: number): RunStep[] {
    if (this.script) return [...this.script.steps];
    return autoSteps(this.stage, this.area, round);
  }

  /** Leaves the component the way a pointer leaving the card would. */
  leave() {
    const { cx, cy } = this.client();
    if (this.pressed) this.releasePointer(this.pressed, cx, cy);
    this.hoverTo(this.area, cx, cy);
    this.blurField();
  }

  cleanup() {
    try {
      this.leave();
    } catch {
      // The component may have unmounted mid-demo.
    }
    this.cursor.setPressed(false);
    this.cursor.setVisible(false);
    this.area.scrollTop = 0;
    this.area.scrollLeft = 0;
    this.removeGuards?.();
    this.removeGuards = null;
    this.endPress?.();
    this.endPress = null;
    this.releasePopovers?.();
    this.releasePopovers = null;
  }
}

/**
 * Runs one loop of a card's demo: the cursor fades in, works through the
 * steps and fades out. Rejects with DemoAbortError when the signal aborts;
 * the component is left un-hovered and un-pressed either way.
 */
export async function runEpisode(options: EpisodeOptions): Promise<CursorPosition> {
  const { area, cursor, script, signal } = options;
  const episode = new Episode(options);
  let releaseTurn: (() => void) | null = null;
  try {
    const lock = layoutLockFor(options.stage);
    if (!lock.held) await waitForStableHeight(options.stage, signal);
    releaseTurn = await acquireTurn(options.owner, signal, {
      priority: options.priority,
      onYield: options.onYield,
    });
    if (script?.opensPopovers) await episode.holdPopovers();
    const steps = episode.steps(options.round);
    if (!steps.length) return options.from ?? { x: 0, y: 0 };
    // Wait for a drag's turn before the cursor shows, not in plain sight.
    if (steps[0].do === "drag") await waitForDragTurn(options.owner, area, signal);

    lock.hold();
    episode.installGuards();
    const { width, height } = area.getBoundingClientRect();
    const start = options.from ?? { x: width * 0.84, y: height * 0.88 };
    episode.place(clamp(start.x, 6, width - 6), clamp(start.y, 6, height - 6));
    cursor.setVisible(true);
    await sleep(240, signal);

    const debug = process.env.NODE_ENV !== "production";
    for (let i = 0; i < steps.length; i += 1) {
      if (debug) area.dataset.demoStep = String(i);
      if (!(await episode.run(steps[i]))) {
        if (debug) {
          console.debug(`[card demo] ${options.label ?? ""}: step ${i + 1} (${steps[i].do}) found no target`);
        }
        break;
      }
    }
    if (debug) area.dataset.demoStep = "done";

    await episode.panTo(0);
    await episode.travel(width * jitter(0.74, 0.16), height * jitter(0.78, 0.14), 1.15);
    episode.leave();
    cursor.setVisible(false);
    await sleep(240, signal);
    return { x: episode.x, y: episode.y };
  } finally {
    delete area.dataset.demoStep;
    episode.cleanup();
    layoutLocks.get(options.stage)?.releaseWhenSettled();
    releaseTurn?.();
  }
}

export { DemoAbortError };
