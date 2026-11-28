"use client";

import React, { useRef, useState } from "react";

export interface MonochromeSliderProps {
  id?: string;
  labelledBy?: string;
  label?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange: (nextValue: number) => void;
}

function clampValue(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Tactile full-fill rounded slider with inline left label, trailing
 * tabular percentage readout, and a subtle vertical grip indicator inside
 * the active fill edge.
 */
export function MonochromeSlider({
  id,
  labelledBy,
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = "%",
  onChange,
}: MonochromeSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const clamped = clampValue(Number.isFinite(value) ? value : min, min, max);
  const span = Math.max(1, max - min);
  const ratio = (clamped - min) / span;
  const percent = ratio * 100;
  const showGrip = ratio > 0.05 && ratio < 0.84;

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const nextRatio = clampValue((clientX - rect.left) / rect.width, 0, 1);
    const raw = min + nextRatio * span;
    const snapped = clampValue(Math.round(raw / step) * step, min, max);
    if (snapped !== clamped) {
      onChange(snapped);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const bigStep = Math.max(step, Math.round(span / 10));
    let next: number | null = null;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = clampValue(clamped + step, min, max);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = clampValue(clamped - step, min, max);
        break;
      case "PageUp":
        next = clampValue(clamped + bigStep, min, max);
        break;
      case "PageDown":
        next = clampValue(clamped - bigStep, min, max);
        break;
      case "Home":
        next = min;
        break;
      case "End":
        next = max;
        break;
      default:
        return;
    }
    e.preventDefault();
    if (next !== clamped) {
      onChange(next);
    }
  };

  return (
    <div
      id={id}
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={`${clamped}${unit}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`group/slider relative h-[46px] w-full rounded-[16px] bg-[#F4F4F5] overflow-hidden touch-none select-none outline-none flex items-center justify-between px-4 ${
        dragging ? "cursor-grabbing" : "cursor-pointer"
      }`}
    >
      {/* Active rounded fill extending seamlessly from the left edge */}
      <div
        aria-hidden="true"
        style={{ width: `${percent}%` }}
        className="absolute inset-y-0 left-0 rounded-[16px] bg-[#E3E4E6] pointer-events-none"
      >
        <span
          aria-hidden="true"
          style={{ opacity: showGrip ? 1 : 0 }}
          className={`absolute right-[9px] top-1/2 -translate-y-1/2 w-[2.5px] h-[16px] rounded-full transition-opacity duration-150 ${
            dragging
              ? "bg-[#6E7177]"
              : "bg-[#9CA0A6] group-hover/slider:bg-[#7A7D84]"
          }`}
        />
      </div>

      {/* Inline label */}
      <span className="relative z-10 font-sans font-medium text-[14px] text-[#3F4145] pointer-events-none select-none truncate">
        {label}
      </span>

      {/* Inline trailing value readout */}
      <span className="relative z-10 font-sans font-medium text-[14px] text-[#111827] tabular-nums pointer-events-none select-none shrink-0">
        {clamped}
        {unit}
      </span>
    </div>
  );
}
