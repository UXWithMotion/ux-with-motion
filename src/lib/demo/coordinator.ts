/**
 * Page-wide coordination between card demos and the real visitor.
 *
 * Synthetic events bubble to the document and window like real ones, so a
 * press in one card reaches "click outside" listeners in every other card.
 * The coordinator keeps demos from closing each other's popovers, from
 * ending each other's drags and from disturbing whatever the visitor is
 * doing.
 */

export type DemoOwner = symbol;

export const DEMO_AREA_ATTR = "data-demo-area";

interface CoordinatorState {
  /**
   * Demos with a popover open. A pointer or mouse press anywhere would close
   * it, so while any is open other demos send plain clicks instead.
   */
  popovers: Set<DemoOwner>;
  /** The demo that is dragging; its moves and release reach the window. */
  dragger: DemoOwner | null;
  /** Drags waiting for their turn. New popover demos let them go first. */
  draggersWaiting: number;
  /** Demo presses in flight (pointerdown to pointerup). */
  presses: number;
  /** The visitor is holding a pointer down somewhere on the page. */
  userPressing: boolean;
  /** Last trusted key press, from performance.now(). */
  lastUserKey: number;
  /** Last trusted pointer press, from performance.now(). */
  lastUserPress: number;
  /** The demo area that last trusted pointer press landed in, if any. */
  lastPressArea: Element | null;
  /** Last trusted pointer move, from performance.now(). */
  lastUserMove: number;
  /**
   * The demo area the visitor last pressed or focused in. It may hold an
   * open popover, so other demos must not send presses that would close it.
   */
  engaged: Element | null;
  waiters: Set<() => void>;
  installed: boolean;
}

const state: CoordinatorState = {
  popovers: new Set(),
  dragger: null,
  draggersWaiting: 0,
  presses: 0,
  userPressing: false,
  lastUserKey: -Infinity,
  lastUserPress: -Infinity,
  lastPressArea: null,
  lastUserMove: -Infinity,
  engaged: null,
  waiters: new Set(),
  installed: false,
};

/** How long a trusted key or press counts as the visitor acting. */
const USER_INTENT_MS = 600;
/** How long ghost moves stay quiet after the visitor moves the pointer. */
const USER_MOVE_QUIET_MS = 1200;

export class DemoAbortError extends Error {
  constructor() {
    super("Demo stopped");
    this.name = "DemoAbortError";
  }
}

function notify() {
  for (const wake of Array.from(state.waiters)) wake();
}

function areaOf(target: EventTarget | null): Element | null {
  return target instanceof Element ? target.closest(`[${DEMO_AREA_ATTR}]`) : null;
}

/** Installs the page-wide listeners once. */
export function installCoordinator() {
  if (state.installed || typeof window === "undefined") return;
  state.installed = true;

  const capture = { capture: true, passive: true } as const;

  window.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isTrusted) return;
      state.userPressing = true;
      state.lastUserPress = performance.now();
      state.lastPressArea = areaOf(event.target);
      state.engaged = state.lastPressArea;
    },
    capture
  );
  const release = (event: PointerEvent) => {
    if (!event.isTrusted) return;
    state.userPressing = false;
    notify();
  };
  window.addEventListener("pointerup", release, capture);
  window.addEventListener("pointercancel", release, capture);
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.isTrusted) state.lastUserMove = performance.now();
    },
    capture
  );
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.isTrusted) state.lastUserKey = performance.now();
    },
    capture
  );
  window.addEventListener(
    "focusin",
    (event) => {
      if (!event.isTrusted) return;
      const area = areaOf(event.target);
      if (area ? isUserFocus(area) : isUserIntent()) state.engaged = area;
    },
    capture
  );
}

/** True right after a trusted key or pointer press anywhere. */
export function isUserIntent() {
  const now = performance.now();
  return now - state.lastUserKey < USER_INTENT_MS || now - state.lastUserPress < USER_INTENT_MS;
}

/**
 * Whether focus arriving in `area` now came from the visitor: a key press
 * (Tab) a moment ago, or a pointer press inside this same area. Focus that
 * a component moves on its own during a demo does not count.
 */
export function isUserFocus(area: Element) {
  const now = performance.now();
  if (now - state.lastUserKey < USER_INTENT_MS) return true;
  return now - state.lastUserPress < USER_INTENT_MS && state.lastPressArea === area;
}

/** True when the visitor moved the pointer a moment ago. */
export function isUserMoving() {
  return performance.now() - state.lastUserMove < USER_MOVE_QUIET_MS;
}

/** The card stopped being the visitor's: its own demo took over again. */
export function releaseEngagement(area: Element) {
  if (state.engaged === area) {
    state.engaged = null;
    notify();
  }
}

/**
 * Whether `owner`, demoing inside `area`, may send a full press (pointer
 * and mouse down/up), which reaches page-wide "click outside" listeners.
 * When not, the demo sends a plain click, which those listeners ignore.
 */
export function mayPress(owner: DemoOwner, area: Element) {
  if (state.userPressing) return false;
  if (state.dragger && state.dragger !== owner) return false;
  for (const other of state.popovers) if (other !== owner) return false;
  if (state.engaged && state.engaged !== area && state.engaged.isConnected) return false;
  return true;
}

/**
 * Resolves with the first non-null result of `attempt`. The attempt runs
 * synchronously whenever coordinator state changes, so a waiter that
 * claims something (the drag slot) does so before any other waiter looks.
 */
function waitFor<T>(attempt: () => T | null, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DemoAbortError());
    const first = attempt();
    if (first !== null) return resolve(first);
    const wake = () => {
      const result = attempt();
      if (result === null) return;
      cleanup();
      resolve(result);
    };
    const abort = () => {
      cleanup();
      reject(new DemoAbortError());
    };
    // Some conditions (engagement going stale) change without a notify.
    const timer = window.setInterval(wake, 500);
    const cleanup = () => {
      state.waiters.delete(wake);
      window.clearInterval(timer);
      signal.removeEventListener("abort", abort);
    };
    state.waiters.add(wake);
    signal.addEventListener("abort", abort, { once: true });
  });
}

/**
 * Registers that `owner` is about to open popovers, for the rest of its
 * loop. Waits only while a drag is pending, so drags are not starved.
 * Resolves to a release function.
 */
export function holdPopovers(owner: DemoOwner, signal: AbortSignal): Promise<() => void> {
  return waitFor(() => {
    if (state.dragger !== null || state.draggersWaiting > 0) return null;
    state.popovers.add(owner);
    return () => {
      if (state.popovers.delete(owner)) notify();
    };
  }, signal);
}

/**
 * Waits until `owner` may drag: its pointer moves and release reach
 * window listeners, so no other drag, press or open popover may be in
 * progress, and the visitor must not be pressing or using another card.
 * Resolves to a release function.
 */
export async function acquireDrag(
  owner: DemoOwner,
  area: Element,
  signal: AbortSignal
): Promise<() => void> {
  if (state.dragger === owner) return () => {};
  state.draggersWaiting += 1;
  try {
    return await waitFor(() => {
      if (state.dragger !== null || state.presses > 0 || !mayPress(owner, area)) return null;
      state.dragger = owner;
      return () => {
        if (state.dragger === owner) {
          state.dragger = null;
          notify();
        }
      };
    }, signal);
  } finally {
    state.draggersWaiting -= 1;
    notify();
  }
}

/**
 * Waits, without claiming anything, until a drag by `owner` could start
 * right away. Popover demos hold off meanwhile, as for a real drag.
 */
export async function waitForDragTurn(
  owner: DemoOwner,
  area: Element,
  signal: AbortSignal
): Promise<void> {
  state.draggersWaiting += 1;
  try {
    await waitFor(
      () => (state.dragger === null && state.presses === 0 && mayPress(owner, area) ? true : null),
      signal
    );
  } finally {
    state.draggersWaiting -= 1;
    notify();
  }
}

/* ------------------------------------------------------------------ */
/* Turns: one cursor on screen at a time                               */
/* ------------------------------------------------------------------ */

interface TurnRequest {
  owner: DemoOwner;
  priority: boolean;
  grant: () => void;
}

const turns = {
  holder: null as DemoOwner | null,
  holderPriority: false,
  holderYield: null as (() => void) | null,
  queue: [] as TurnRequest[],
};

/** A short pause between one card's cursor leaving and the next appearing. */
const TURN_GAP_MS = 350;

function grantNextTurn() {
  if (turns.holder) return;
  const first = turns.queue.findIndex((request) => request.priority);
  const [next] = turns.queue.splice(first >= 0 ? first : 0, 1);
  next?.grant();
}

/**
 * Waits for this card's turn to play. Only one demo runs at a time, so
 * there is never more than one ghost cursor on screen; waiting cards take
 * turns in the order they asked. A `priority` request (the visitor just
 * pressed Play) goes first and asks a non-priority holder to stop via its
 * `onYield`. Resolves to a release function.
 */
export function acquireTurn(
  owner: DemoOwner,
  signal: AbortSignal,
  options: { priority?: boolean; onYield?: () => void } = {}
): Promise<() => void> {
  const priority = options.priority ?? false;
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DemoAbortError());
    const release = () => {
      if (turns.holder !== owner) return;
      turns.holder = null;
      turns.holderPriority = false;
      turns.holderYield = null;
      window.setTimeout(grantNextTurn, TURN_GAP_MS);
    };
    const request: TurnRequest = {
      owner,
      priority,
      grant: () => {
        signal.removeEventListener("abort", abort);
        turns.holder = owner;
        turns.holderPriority = priority;
        turns.holderYield = options.onYield ?? null;
        resolve(release);
      },
    };
    const abort = () => {
      const index = turns.queue.indexOf(request);
      if (index >= 0) turns.queue.splice(index, 1);
      reject(new DemoAbortError());
    };
    signal.addEventListener("abort", abort, { once: true });
    turns.queue.push(request);
    if (priority && turns.holder && !turns.holderPriority) turns.holderYield?.();
    grantNextTurn();
  });
}

/** Registers a press in flight. Drags wait for presses to finish. */
export function beginPress(): () => void {
  state.presses += 1;
  let done = false;
  return () => {
    if (done) return;
    done = true;
    state.presses -= 1;
    notify();
  };
}
