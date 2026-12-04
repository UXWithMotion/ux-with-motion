import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type SliderProps = { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number };

/** A native range input does the work; the rail and thumb are drawn underneath it. */
export function Slider({ label, value, onChange, min = 0, max = 100 }: SliderProps) {
  const position = `${((value - min) / (max - min)) * 100}%`;
  return (
    <div className="ds-slider">
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <span className="ds-slider-rail" aria-hidden="true">
        <span className="ds-slider-fill" style={{ width: position }} />
      </span>
      <span className="ds-slider-thumb" aria-hidden="true" style={{ left: position }} />
    </div>
  );
}

type MeterProps = { label: string; value: number; className?: string };

export function Meter({ label, value, className }: MeterProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className={cn("ds-meter", className)}
    >
      <span style={{ "--value": `${value}%` } as CSSProperties} />
    </div>
  );
}
