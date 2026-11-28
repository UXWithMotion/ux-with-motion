"use client";

import type React from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* ══ Liquid ═══════════════════════════════════════════════
   Three metaball studies: a toggle, a reorderable list, and
   a morphing action menu.

   ── the shared constraint ───────────────────────────────
   Everything on a filtered layer must be OPAQUE. The goo
   filter thresholds alpha, so a translucent fill under it
   disappears. That is why each of these has two layers: an
   opaque blob layer that carries the filter, and an unfiltered
   layer above it carrying the text — antialiased type would
   be eaten by the same threshold. */

/* ── inlined from lab/motionkit ──────────────────────── */
/* the elastic, as specified: ζ = 14 / (2·√(220·0.5)) ≈ 0.67,
   so it overshoots about 6% before it settles. A deliberate
   bounce, not a wobble. */
const LIQUID = {
  type: "spring" as const,
  stiffness: 220,
  damping: 14,
  mass: 0.5,
};

/* Non-drag blocks reuse the same feel without the overshoot,
   so a toggle does not bounce like a dragged card. */
/* ── the same liquid, without the overshoot ────────────────
   For shapes whose corner radius is animating: a spring that
   passes its target drags the radius past it too, and corners
   that dip under and come back read as a wobble rather than
   as a bounce.

   NOT just LIQUID with more damping, which is what this was.
   Raising damping alone to 30 against the same stiffness put
   ζ at 1.43 — comfortably overdamped, so it stopped
   overshooting by creeping: about 470ms to settle, against
   LIQUID's 290ms. It read as slow because it was.

   Stiffness comes up with the damping instead, which holds ζ
   at 1.03 — no overshoot, and it lands in about 180ms. */
const LIQUID_STILL = { ...LIQUID, stiffness: 420, damping: 30 };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* ══ Plugins Menu (Figma node 2648:6613) ═════════════════
   One shape, and no filter on it — the other studies fuse two
   or more shapes, this has exactly one, so a blur could only
   damage it. The liquid here is entirely in the timing: the
   press sinks, and the spread starts while the sink is still
   running so there is never a still frame.

   The pill's width is measured from its own label and written
   back as --pill-w, so the label can change without the shape
   jumping. */

const ITEMS = [
  { icon: "/icons/plugins/figma.svg", label: "Figma" },
  { icon: "/icons/plugins/canva.svg", label: "Canva" },
  { icon: "/icons/plugins/framer.svg", label: "Framer" },
  { icon: "/icons/plugins/gmail.svg", label: "Gmail" },
] as const;

/* ── the menu's corners, aligned to Figma 2648:6613 ────────
   The expanded Plugins panel is 16px (`rounded-[16px]`), the
   list rows inside it are 10px (`rounded-[10px]`), and the
   shut pill is 48px tall (`rounded-[44px]` -> 24px half-height).

   One knob scales all three proportionally because they are
   one relationship: turn it down and the panel, the pill and
   the rows square off together. */
const CRT_CORNER = 16;
const CRT_MAX = 40;

export interface PluginsMenuProps {
  corner?: number;
  label?: string;
  onSelect?: (plugin: string) => void;
}

export function PluginsMenu({
  corner = CRT_CORNER,
  label = "Plugins",
  onSelect,
}: PluginsMenuProps = {}) {
  const [open, setOpen] = useState(false);
  const [sink, setSink] = useState(false);

  const panel = useRef<HTMLDivElement | null>(null);
  const say = useRef<HTMLSpanElement | null>(null);
  const beat = useRef(0);

  const [sayW, setSayW] = useState(58);
  /* ── MEASURE TWICE: ONCE NOW, ONCE THE FONT IS REAL ────────
     .crt-say clips whatever it cannot fit, so this width being
     even slightly short takes the right edge off the last
     letter — and it was short two different ways.

     The rounding: offsetWidth is an integer and the label is
     not. Adding +1 guarantees sub-pixel rounding never clips
     a character, and re-measuring after document.fonts.ready
     avoids freezing fallback metrics before Plus Jakarta Sans
     has swapped in. */
  useIsomorphicLayoutEffect(() => {
    const el = say.current;
    if (!el) return;
    let live = true;
    const measure = () => { if (live) setSayW(el.offsetWidth + 1); };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    return () => { live = false; };
  }, [label]);

  useEffect(() => () => {
    window.clearTimeout(beat.current);
  }, []);

  /* No close button and no title bar — anywhere but the menu
     puts it away. Registered only while it is open, and in an
     effect, so the very press that opened it cannot close it
     on the same click. */
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!e.isTrusted) return;
      /* Hit-tested against the visible .crt-panel rectangle rather
         than the outer stage so clicking outside the open list
         puts the menu away immediately. */
      const box = panel.current
        ?.querySelector(".crt-panel")
        ?.getBoundingClientRect();
      const on =
        !!box &&
        e.clientX >= box.left && e.clientX <= box.right &&
        e.clientY >= box.top && e.clientY <= box.bottom;
      if (!on) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const press = () => {
    setSink(true);
    window.clearTimeout(beat.current);
    /* 60ms handoff against a 120ms sink: the spread begins
       while the press is still running so there is never a
       dead frame before opening. */
    beat.current = window.setTimeout(() => {
      setSink(false);
      setOpen(true);
    }, 60);
  };

  /* left padding (12) + 24px glyph + gap (8) + label + right padding (16) */
  const pillW = 12 + 24 + 8 + sayW + 16;

  /* the two the animation needs as NUMBERS — Framer writes
     borderRadius inline, so it cannot read a css variable */
  const numericCorner = Number.isFinite(Number(corner)) ? Number(corner) : CRT_CORNER;
  const panelR = clamp(numericCorner, 0, CRT_MAX);
  const shutR = Math.min(24, panelR * (24 / CRT_CORNER));
  const rowR = Math.min(20, Math.max(0, panelR * (10 / CRT_CORNER)));

  return (
    <motion.div
      className="crt-stage"
      data-open={open || undefined}
      data-sink={sink || undefined}
      ref={panel}
      style={{
        "--pill-w": `${pillW}px`,
        "--crt-r": `${panelR}px`,
        /* the shut pill is 48 tall, so 24 is fully round */
        "--crt-shut-r": `${shutR.toFixed(2)}px`,
        "--crt-row-r": `${rowR.toFixed(2)}px`,
      } as React.CSSProperties}
    >
      <div className="crt-blobs" aria-hidden="true">
        {/* LIQUID_STILL, not LIQUID. A spring past the target
            takes the corner radius with it — corners that dip
            and bounce back read as a wobble. */}
        <motion.div
          className="crt-body"
          animate={{
            width: open ? 212 : pillW,
            height: open ? 190 : 48,
            borderRadius: open ? panelR : shutR,
          }}
          transition={LIQUID_STILL}
        />
      </div>

      <button
        type="button"
        className="crt-pill"
        onClick={(e) => {
          e.stopPropagation();
          press();
        }}
        aria-expanded={open}
      >
        <span className="crt-glyph" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/plugins/more-horizontal.svg"
            alt=""
            width={24}
            height={24}
          />
        </span>
        <span className="crt-say" style={{ width: sayW || undefined }}>
          <span ref={say}>{label}</span>
        </span>
      </button>

      <div className="crt-panel">
        <ul className="crt-menu">
          {ITEMS.map((it, i) => (
            <li
              className="crt-item"
              key={it.label}
              style={{ transitionDelay: open ? `${30 + i * 22}ms` : "0ms" }}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect?.(it.label);
                  setOpen(false);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={it.icon}
                  alt=""
                  width={16}
                  height={16}
                />
                <span>{it.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

export default PluginsMenu;
