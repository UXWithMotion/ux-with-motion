/**
 * Hand-written demos for components that the automatic demo cannot show
 * well or safely. Every other component gets an automatic demo that finds
 * its buttons, fields and sliders.
 *
 * Keys are registry IDs. Scripts are data only (see ./types). Where a demo
 * changes something, the loop changes it back, so the card ends each loop
 * looking the way it started.
 */

import type { DemoScript } from "./types";

const SALES_RANGE = '[role="radiogroup"][aria-label="Range"] [role="radio"]';
const SALES_BARS = '[role="radiogroup"][aria-label^="Average sales"] [role="radio"]';
const SHAPE_SHIFTER = 'button[aria-label^="Change the character"]';

const scripts: Record<string, DemoScript> = {
  /* ------------------------------ Showcase ------------------------------ */

  "sales-target-chart": {
    steps: [
      { do: "click", target: { selector: SALES_RANGE, text: "Month" }, hold: 1100 },
      { do: "click", target: { selector: SALES_BARS, nth: 2 }, at: [0.5, 0.72], hold: 700 },
      { do: "click", target: { selector: SALES_BARS, nth: 5 }, at: [0.5, 0.72], hold: 900 },
      { do: "click", target: { selector: SALES_RANGE, text: "Year" }, hold: 1100 },
      { do: "click", target: { selector: SALES_BARS, nth: 3 }, at: [0.5, 0.72], hold: 900 },
      { do: "click", target: { selector: SALES_RANGE, text: "Day" }, hold: 1100 },
      { do: "click", target: { selector: SALES_BARS, nth: -2 }, at: [0.5, 0.72], hold: 800 },
    ],
  },

  "shape-shifter-character": {
    trackMoves: true,
    steps: [
      { do: "move", to: [0.24, 0.28], hold: 350 },
      { do: "move", to: [0.8, 0.42], hold: 350 },
      { do: "click", target: { selector: SHAPE_SHIFTER }, at: [0.52, 0.56], hold: 1300 },
      { do: "move", to: [0.3, 0.76], hold: 300 },
      { do: "click", target: { selector: SHAPE_SHIFTER }, at: [0.46, 0.5], hold: 1300 },
    ],
  },

  /* ------------------------------- Drags -------------------------------- */
  // Each drag step holds the page alone while it runs (see engine `drag`).

  "curved-carousel": {
    steps: [
      { do: "hover", target: { selector: '[role="region"]' }, hold: 300 },
      { do: "drag", target: { selector: '[role="region"]' }, at: [0.64, 0.5], by: [-0.32, 0], duration: 900, hold: 1000 },
      { do: "drag", target: { selector: '[role="region"]' }, at: [0.36, 0.5], by: [0.3, 0], duration: 900, hold: 900 },
    ],
  },

  "card-swap": {
    steps: [
      { do: "drag", target: { selector: ".csw-card[data-front]" }, at: [0.5, 0.45], by: [-0.3, -0.04], duration: 450, hold: 1300 },
      { do: "drag", target: { selector: ".csw-card[data-front]" }, at: [0.5, 0.45], by: [0.28, 0.03], duration: 420, hold: 1300 },
    ],
  },

  "range-tab-slider": {
    steps: [
      { do: "drag", target: { selector: '[role="slider"]' }, at: [0.62, 0.5], by: [-0.3, 0], duration: 800, hold: 600 },
      { do: "drag", target: { selector: '[role="slider"]' }, at: [0.32, 0.5], by: [0.42, 0], duration: 900, hold: 900 },
    ],
  },

  "slide-to-confirm": {
    steps: [
      {
        do: "drag",
        target: { selector: '[aria-label="Slide to confirm"] [class*="cursor-grab"]' },
        by: [0.62, 0],
        duration: 950,
        hold: 2000,
      },
      // Once confirmed, a press on the control resets it.
      { do: "click", target: { selector: '[aria-label="Slide to confirm"]' }, at: [0.5, 0.5], hold: 900 },
    ],
  },

  "image-compare": {
    steps: [
      { do: "drag", target: { selector: '[aria-label="Image compare"]' }, at: [0.5, 0.5], by: [-0.26, 0], duration: 800, hold: 500 },
      { do: "drag", target: { selector: '[aria-label="Image compare"]' }, at: [0.24, 0.5], by: [0.48, 0], duration: 1000, hold: 500 },
      { do: "drag", target: { selector: '[aria-label="Image compare"]' }, at: [0.74, 0.5], by: [-0.22, 0], duration: 700, hold: 900 },
    ],
  },

  /* ------------------------------- Fields ------------------------------- */

  "smooth-otp-input": {
    steps: [{ do: "type", target: { selector: 'input[aria-label="Enter OTP"]' }, text: "4827", hold: 1800 }],
  },

  "smooth-card-input": {
    steps: [{ do: "type", target: { selector: 'input[name="card-number"]' }, text: "4242424242424242", hold: 1600 }],
  },

  // Never presses Copy: it would overwrite the visitor's clipboard.
  "smooth-copy-input": {
    steps: [
      { do: "type", target: { selector: 'input[name="copy-input"]' }, text: "uxwithmotion.com/components", hold: 500 },
      { do: "hover", target: { selector: 'button[aria-label="Copy to clipboard"]' }, hold: 1000 },
    ],
  },

  // A press on the field expands the collapsed tags; Backspace in the
  // empty field removes the last tag, and Escape collapses them again.
  "smooth-tag-input": {
    opensPopovers: true,
    steps: [
      { do: "click", target: { selector: '[class*="cursor-text"]' }, at: [0.3, 0.3], hold: 700 },
      { do: "type", target: { selector: 'input[name="tags"]' }, text: "Music", hold: 300 },
      { do: "key", key: "Enter", hold: 1100 },
      { do: "key", key: "Backspace", hold: 900 },
      { do: "key", key: "Escape", hold: 700 },
    ],
  },

  "smooth-phone-input": {
    opensPopovers: true,
    steps: [
      { do: "click", target: { selector: 'button[aria-expanded]' }, hold: 600 },
      { do: "hover", target: { selector: '[role="option"]', nth: 1 }, hold: 400 },
      { do: "click", target: { selector: '[role="option"]', text: "India" }, hold: 600 },
      { do: "type", target: { selector: 'input[name="phone"]' }, text: "9876543210", hold: 1200 },
    ],
  },

  /* ------------------------------ Popovers ------------------------------ */

  "plugins-menu": {
    opensPopovers: true,
    steps: [
      { do: "click", target: { selector: "button[aria-expanded]" }, hold: 700 },
      { do: "hover", target: { selector: "button", text: "Canva" }, hold: 400 },
      // Picking a plugin closes the menu.
      { do: "click", target: { selector: "button", text: "Framer" }, hold: 1200 },
    ],
  },

  "ai-model-picker": {
    opensPopovers: true,
    steps: [
      { do: "click", target: { selector: 'button[aria-haspopup="listbox"]' }, hold: 700 },
      { do: "hover", target: { selector: '[role="option"]', text: "Opus" }, hold: 350 },
      { do: "click", target: { selector: '[role="option"]', text: "Sonnet" }, hold: 1000 },
      { do: "click", target: { selector: 'button[aria-haspopup="listbox"]' }, hold: 600 },
      { do: "click", target: { selector: '[role="option"]', text: "Opus" }, hold: 900 },
    ],
  },

  "aspect-ratio": {
    opensPopovers: true,
    steps: [
      { do: "click", target: { selector: "button.asp-trigger" }, hold: 700 },
      { do: "click", target: { selector: '[role="radio"][aria-label^="Portrait"]' }, hold: 1100 },
      { do: "click", target: { selector: "button.asp-trigger" }, hold: 600 },
      { do: "click", target: { selector: '[role="radio"][aria-label^="Landscape"]' }, hold: 900 },
    ],
  },

  "product-type-dropdown": {
    opensPopovers: true,
    steps: [
      { do: "click", target: { selector: 'button[aria-haspopup="listbox"]' }, hold: 700 },
      { do: "hover", target: { selector: '[role="option"]', nth: 0 }, hold: 350 },
      { do: "click", target: { selector: '[role="option"]', nth: 1 }, hold: 1200 },
    ],
  },

  "smooth-date-picker": {
    opensPopovers: true,
    steps: [
      { do: "click", target: { selector: 'button[aria-haspopup="dialog"]' }, hold: 700 },
      { do: "click", target: { selector: 'button[aria-label="Next"]' }, hold: 600 },
      { do: "click", target: { selector: "button", text: "14" }, hold: 1300 },
    ],
  },

  // Stays off the clock face: it captures the pointer, which a scripted
  // pointer cannot do on every browser.
  "smooth-time-picker": {
    opensPopovers: true,
    steps: [
      { do: "click", target: { selector: 'button[aria-haspopup="dialog"]' }, hold: 700 },
      { do: "click", target: { selector: 'button[aria-label="Select minutes"]' }, hold: 700 },
      { do: "click", target: { selector: "button", text: "PM" }, hold: 700 },
      { do: "click", target: { selector: 'button[aria-haspopup="dialog"]' }, hold: 600 },
    ],
  },

  "live-session": {
    opensPopovers: true,
    steps: [
      { do: "click", target: { selector: '[tabindex="0"]' }, hold: 2200 },
      { do: "click", target: { selector: '[tabindex="0"]' }, hold: 900 },
    ],
  },

  "live-session-invite": {
    opensPopovers: true,
    steps: [
      { do: "click", target: { selector: "button", text: "Invite" }, hold: 700 },
      { do: "type", target: { selector: 'input[type="email"]' }, text: "maya@gmail.com", hold: 400 },
      { do: "click", target: { selector: "button", text: "send" }, hold: 2400 },
    ],
  },

  /* --------------------------------- AI --------------------------------- */

  // Never opens the model menu (it renders outside the card), the file
  // picker or voice input.
  "ai-composer": {
    steps: [
      { do: "type", target: { selector: 'input[aria-label="Message"]' }, text: "Make this card feel springy", hold: 600 },
      { do: "click", target: { selector: 'button[aria-label="Send message"]' }, hold: 1600 },
    ],
  },

  // Never presses Copy or Read aloud. The action row only shows once the
  // answer has finished streaming, hence the patience.
  "ai-chat-message": {
    steps: [
      { do: "click", target: { selector: 'button[aria-label="Retry answer"]' }, patience: 9000, hold: 600 },
      { do: "hover", target: { selector: 'button[aria-label="Good answer"]' }, patience: 9000, hold: 300 },
      { do: "click", target: { selector: 'button[aria-label="Good answer"]' }, hold: 1000 },
      { do: "click", target: { selector: 'button[aria-label="Good answer"]' }, hold: 600 },
    ],
  },

  // Never presses Copy.
  "ai-code-block": {
    steps: [
      { do: "click", target: { selector: '[role="tab"]', text: "Card" }, hold: 1000 },
      { do: "click", target: { selector: 'button[aria-label="Toggle soft wrap"]' }, hold: 1100 },
      { do: "click", target: { selector: 'button[aria-label="Toggle soft wrap"]' }, hold: 500 },
      { do: "click", target: { selector: '[role="tab"]', text: "useSpring" }, hold: 900 },
    ],
  },

  // The microphone is off unless the component is given `liveMicrophone`,
  // so tapping the orb only plays the listening and speaking states.
  "ai-voice-orb": {
    steps: [
      { do: "click", target: { selector: 'button[aria-label$="talking"]' }, hold: 2200 },
      { do: "click", target: { selector: 'button[aria-label$="talking"]' }, hold: 4600 },
    ],
  },
};

/** Registry IDs that point at the same component. */
const aliases: Record<string, string> = {
  "ai-reasoning": "ai-reasoning-drawer",
};

export function getDemoScript(registryId: string | null | undefined): DemoScript | null {
  if (!registryId) return null;
  const id = registryId.trim().toLowerCase();
  return scripts[id] ?? scripts[aliases[id] ?? ""] ?? null;
}
