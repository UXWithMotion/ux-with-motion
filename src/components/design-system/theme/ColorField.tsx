"use client";

import { useId, useState, type ReactNode } from "react";
import { normalizeHex } from "@/lib/design-system/color";
import { Popover } from "../ui/Popover";
import { ColorPicker, type ColorPreset } from "./ColorPicker";
import type { ThemeMode } from "./ThemeProvider";

type ColorFieldProps = {
  label: string;
  value: string;
  presets: readonly ColorPreset[];
  onChange: (value: string, mode: ThemeMode) => void;
  children?: ReactNode;
  className?: string;
};

const display = (hex: string) => hex.slice(1).toUpperCase();

export function ColorField({ label, value, presets, onChange, children, className }: ColorFieldProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  /** Text while typing; null means "show the current colour". */
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && draft.replace("#", "").length >= 6 && normalizeHex(draft) === null;

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      role="dialog"
      label={`${label} colour`}
      className={className}
      trigger={
        <div className="flex flex-col gap-1.5">
          <label htmlFor={id} className="ds-sm text-(--ds-gray-11)">{label}</label>
          <div className="ds-field" style={{ padding: "0 10px" }} data-active={open} data-invalid={invalid} onClick={() => setOpen(true)}>
            <button
              type="button"
              aria-label={`Open ${label.toLowerCase()} colour picker`}
              aria-haspopup="dialog"
              aria-expanded={open}
              className="size-[22px] shrink-0 rounded-[6px] border border-black/12 transition-transform duration-150 ease-(--ds-out) hover:scale-110 active:scale-95"
              style={{ background: value }}
              onClick={(event) => {
                event.stopPropagation();
                setOpen(!open);
              }}
            />
            <input
              id={id}
              className="ds-input ds-mono uppercase"
              style={{ fontSize: 15 }}
              value={draft ?? display(value)}
              maxLength={7}
              spellCheck={false}
              autoComplete="off"
              aria-invalid={invalid || undefined}
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => {
                setDraft(event.target.value);
                const hex = event.target.value.replace("#", "").length === 6 ? normalizeHex(event.target.value) : null;
                if (hex) onChange(hex, "smooth");
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                const hex = normalizeHex(event.currentTarget.value);
                if (hex) onChange(hex, "smooth");
                setDraft(null);
                setOpen(false);
              }}
              onBlur={(event) => {
                const hex = draft === null ? null : normalizeHex(event.target.value);
                if (hex && hex !== value) onChange(hex, "smooth");
                setDraft(null);
              }}
            />
          </div>
        </div>
      }
    >
      <ColorPicker label={label} value={value} presets={presets} onChange={onChange}>{children}</ColorPicker>
    </Popover>
  );
}
