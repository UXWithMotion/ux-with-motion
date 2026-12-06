/**
 * Declarative cursor demos for gallery cards.
 *
 * Scripts are plain data. The engine reads them and dispatches pointer,
 * mouse, keyboard and input events to the component; nothing here is ever
 * evaluated as code.
 */

/** A point as fractions (0–1) of a box: [x, y]. */
export type DemoPoint = readonly [number, number];

/** Finds an element inside the rendered component. */
export interface DemoTarget {
  /** CSS selector, matched inside the component. */
  selector?: string;
  /** Visible text, aria-label or placeholder to match (case-insensitive substring). */
  text?: string;
  /** Which match to use. Negative values count from the end. Defaults to 0. */
  nth?: number;
  /**
   * The empty preview area around the component instead of an element in
   * it; a press there is a click outside the component. `at` is then a
   * point in the preview area.
   */
  outside?: boolean;
}

interface StepTiming {
  /** Pause after the step, in ms. */
  hold?: number;
  /** How long to wait for the target to appear, in ms. Defaults to 1200. */
  patience?: number;
}

export type DemoStep =
  /** Move onto the target and rest there. */
  | (StepTiming & { do: "hover"; target: DemoTarget; at?: DemoPoint })
  /** Move onto the target and click it. */
  | (StepTiming & { do: "click"; target: DemoTarget; at?: DemoPoint })
  /** Click a text field, then type into it. */
  | (StepTiming & { do: "type"; target: DemoTarget; text: string; clear?: boolean })
  /** Press a key on the target, or on the field the demo last typed into. */
  | (StepTiming & { do: "key"; key: string; target?: DemoTarget })
  /**
   * Press on the target and drag it. `by` is a fraction of the preview
   * area's width and height.
   */
  | (StepTiming & {
      do: "drag";
      target: DemoTarget;
      at?: DemoPoint;
      by: DemoPoint;
      duration?: number;
    })
  /** Move to a point in the preview area, given as fractions of it. */
  | (StepTiming & { do: "move"; to: DemoPoint })
  | { do: "wait"; ms: number };

export interface DemoScript {
  steps: readonly DemoStep[];
  /**
   * The demo opens popovers that close on outside presses. While it runs,
   * other cards press with plain clicks, which such listeners ignore.
   */
  opensPopovers?: boolean;
  /** The component follows the pointer, so cursor travel sends move events. */
  trackMoves?: boolean;
  /** Rest between loops in ms. */
  rest?: number;
}
