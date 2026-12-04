"use client";

import { useId, useState } from "react";
import { FieldNote } from "../ui/Field";
import { Select } from "../ui/Select";

const COUNTRIES = [
  { value: "IN", dial: "+91", name: "India", groups: [5, 5] },
  { value: "US", dial: "+1", name: "United States", groups: [3, 3, 4] },
  { value: "GB", dial: "+44", name: "United Kingdom", groups: [4, 6] },
  { value: "DE", dial: "+49", name: "Germany", groups: [4, 7] },
  { value: "SG", dial: "+65", name: "Singapore", groups: [4, 4] },
  { value: "AE", dial: "+971", name: "UAE", groups: [2, 3, 4] },
] as const;
type Code = (typeof COUNTRIES)[number]["value"];

const OPTIONS = COUNTRIES.map(({ value, dial, name }) => ({ value, label: name, hint: dial }));
const total = (groups: readonly number[]) => groups.reduce((sum, size) => sum + size, 0);

function format(digits: string, groups: readonly number[]) {
  let at = 0;
  return groups.map((size) => digits.slice(at, (at += size))).filter(Boolean).join(" ");
}

export function PhoneField() {
  const id = useId();
  const [code, setCode] = useState<Code>("IN");
  const [digits, setDigits] = useState("9876543210");
  const [touched, setTouched] = useState(false);
  const country = COUNTRIES.find((item) => item.value === code) ?? COUNTRIES[0];
  const length = total(country.groups);
  const error = touched && digits.length !== length ? `${country.name} numbers have ${length} digits.` : null;

  return (
    <div className="w-full max-w-[320px]">
      <label htmlFor={id} className="ds-label">Phone number</label>
      <div className="ds-field mt-1.5" style={{ padding: 0, gap: 0 }} data-invalid={Boolean(error)}>
        <Select
          label="Country code"
          value={code}
          options={OPTIONS}
          onChange={(next) => {
            setCode(next);
            setDigits((current) => current.slice(0, total((COUNTRIES.find((item) => item.value === next) ?? COUNTRIES[0]).groups)));
          }}
          className="self-stretch"
          panelClassName="w-[220px]"
          triggerClassName="flex h-[46px] items-center gap-2 rounded-l-(--ds-r-control) border-r border-(--ds-gray-6) bg-(--ds-gray-2) pl-3.5 pr-3 transition-colors duration-(--ds-t) hover:bg-(--ds-gray-3)"
          chevronSize={16}
          renderValue={() => <span className="ds-md whitespace-nowrap">{code} {country.dial}</span>}
        />
        <input
          id={id}
          className="ds-input px-3.5"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          value={format(digits, country.groups)}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-note`}
          onChange={(event) => setDigits(event.target.value.replace(/\D/g, "").slice(0, length))}
          onFocus={() => setTouched(false)}
          onBlur={() => setTouched(true)}
        />
      </div>
      <FieldNote id={`${id}-note`} error={error}>We text a code to confirm it is you.</FieldNote>
    </div>
  );
}
