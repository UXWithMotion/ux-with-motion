"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SwitchProps = { label: string; checked: boolean; onChange: (checked: boolean) => void };

export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <button type="button" role="switch" aria-label={label} aria-checked={checked} className="ds-switch" onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

type CheckboxProps = { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode; className?: string };

export function Checkbox({ checked, onChange, children, className }: CheckboxProps) {
  return (
    <label className={cn("flex items-center gap-2.5", className)}>
      <input type="checkbox" className="sr-only" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="ds-check" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12L10 17L19 7" pathLength={1} />
        </svg>
      </span>
      {children}
    </label>
  );
}

type RadioGroupProps<T extends string> = {
  name: string;
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
};

export function RadioGroup<T extends string>({ name, label, value, options, onChange }: RadioGroupProps<T>) {
  return (
    <fieldset className="flex flex-wrap gap-6">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label key={option.value} className="ds-body flex items-center gap-2.5">
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span className="ds-radio" aria-hidden="true" />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
