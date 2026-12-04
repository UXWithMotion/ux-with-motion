"use client";

import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { clamp, contrast, hexToHsv, hsvToHex, type Hsv } from "@/lib/design-system/color";
import { Icon } from "../ui/Icon";
import type { ThemeMode } from "./ThemeProvider";

export type ColorPreset = { name: string; value: string };

type ColorPickerProps = {
  label: string;
  value: string;
  presets: readonly ColorPreset[];
  onChange: (value: string, mode: ThemeMode) => void;
  children?: ReactNode;
};

const HUES = "linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)";
const THUMB = "pointer-events-none absolute size-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,.2),0_2px_6px_rgba(0,0,0,.25)]";

export function ColorPicker({ label, value, presets, onChange, children }: ColorPickerProps) {
  // Hue is lost in grays, so keep the working HSV and only re-read it when the colour came from elsewhere.
  const [draft, setDraft] = useState<Hsv>(() => hexToHsv(value));
  const hsv = hsvToHex(draft) === value ? draft : hexToHsv(value);

  const commit = (next: Hsv, mode: ThemeMode) => {
    setDraft(next);
    onChange(hsvToHex(next), mode);
  };

  const readArea = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    commit(
      {
        h: hsv.h,
        s: clamp((event.clientX - box.left) / box.width, 0, 1),
        v: 1 - clamp((event.clientY - box.top) / box.height, 0, 1),
      },
      "live",
    );
  };

  const onAreaKey = (event: KeyboardEvent) => {
    const amount = event.shiftKey ? 0.1 : 0.02;
    const [ds, dv] = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key] ?? [0, 0];
    if (!ds && !dv) return;
    event.preventDefault();
    commit({ h: hsv.h, s: clamp(hsv.s + ds * amount, 0, 1), v: clamp(hsv.v + dv * amount, 0, 1) }, "live");
  };

  return (
    <div className="flex w-[252px] flex-col gap-3 p-2">
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${label} saturation and brightness`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
        className="relative h-[148px] cursor-crosshair touch-none rounded-[calc(10px*var(--ds-r))]"
        style={{
          background: `linear-gradient(0deg,#000,transparent),linear-gradient(90deg,#fff,transparent),hsl(${hsv.h} 100% 50%)`,
        }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          readArea(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) readArea(event);
        }}
        onKeyDown={onAreaKey}
      >
        <span className={THUMB} style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: value }} />
      </div>

      <div className="relative mx-[9px] h-3.5">
        <span className="absolute inset-y-0 -inset-x-[9px] rounded-full" style={{ background: HUES }} aria-hidden="true" />
        <input
          type="range"
          aria-label={`${label} hue`}
          min={0}
          max={359}
          value={Math.round(hsv.h)}
          onChange={(event) => {
            // Dragging hue on a gray would do nothing visible, so give it some colour to turn.
            const s = hsv.s < 0.05 ? 0.6 : hsv.s;
            commit({ h: Number(event.target.value), s, v: Math.max(hsv.v, 0.2) }, "live");
          }}
          className="peer absolute inset-y-0 -inset-x-[9px] z-10 m-0 w-[calc(100%+18px)] cursor-grab opacity-0 active:cursor-grabbing"
        />
        <span
          aria-hidden="true"
          className={`${THUMB} top-1/2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--ds-ring-strong)`}
          style={{ left: `${(hsv.h / 359) * 100}%`, background: `hsl(${hsv.h} 100% 50%)` }}
        />
      </div>

      <div role="group" aria-label={`${label} presets`} className="flex flex-wrap gap-2">
        {presets.map((preset) => {
          const selected = preset.value === value;
          return (
            <button
              key={preset.name}
              type="button"
              title={preset.name}
              aria-label={preset.name}
              aria-pressed={selected}
              className="grid size-7 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.14)] transition-transform duration-150 ease-(--ds-out) hover:scale-110 active:scale-95"
              style={{ background: preset.value, color: contrast("#ffffff", preset.value) >= 2.8 ? "#fff" : "#111" }}
              onClick={() => onChange(preset.value, "smooth")}
            >
              <Icon
                name="check"
                size={16}
                style={{
                  opacity: selected ? 1 : 0, transform: selected ? "none" : "scale(.6)",
                  transition: "opacity 160ms ease, transform 200ms var(--ds-out)",
                }}
              />
            </button>
          );
        })}
      </div>
      {children}
    </div>
  );
}
