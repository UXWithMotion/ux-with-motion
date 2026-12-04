"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { groupIndian, groupWestern } from "@/lib/design-system/format";
import { Icon } from "../ui/Icon";
import { Select } from "../ui/Select";
import { Swap } from "../ui/Swap";

/** Sample rates: units of each currency per rupee. */
const CURRENCIES = [
  { value: "INR", label: "Indian rupee", symbol: "₹", rate: 1 },
  { value: "USD", label: "US dollar", symbol: "$", rate: 1 / 85 },
  { value: "EUR", label: "Euro", symbol: "€", rate: 1 / 92 },
  { value: "GBP", label: "Pound sterling", symbol: "£", rate: 1 / 108 },
] as const;
export type CurrencyCode = (typeof CURRENCIES)[number]["value"];
/** `text` is what was typed, without grouping, so "24500." survives while editing. */
export type Money = { currency: CurrencyCode; text: string };

const OPTIONS = CURRENCIES.map(({ value, label }) => ({ value, label, hint: value }));
const find = (code: CurrencyCode) => CURRENCIES.find((item) => item.value === code) ?? CURRENCIES[0];
const group = (code: CurrencyCode, value: number, decimals: number) =>
  code === "INR" ? groupIndian(value, decimals) : groupWestern(value, decimals);

export const toRupees = ({ currency, text }: Money) => (Number(text) || 0) / find(currency).rate;
export const formatMoney = ({ currency, text }: Money) => {
  const amount = Number(text) || 0;
  return `${find(currency).symbol}${group(currency, amount, Number.isInteger(amount) ? 0 : 2)}`;
};

function groupTyped(code: CurrencyCode, text: string) {
  if (!text) return "";
  const [whole, fraction] = text.split(".");
  const head = group(code, Number(whole || "0"), 0);
  return fraction === undefined ? head : `${head}.${fraction}`;
}

const digitsIn = (text: string) => text.replace(/[^\d.]/g, "").length;

type CurrencyInputProps = { value: Money; onChange: (value: Money) => void; balance: number; className?: string };

export function CurrencyInput({ value, onChange, balance, className }: CurrencyInputProps) {
  const id = useId();
  const currency = find(value.currency);
  const shown = groupTyped(value.currency, value.text);
  const over = toRupees(value) > balance;
  const note = over
    ? "That is more than your balance."
    : `Balance ${currency.symbol} ${group(value.currency, balance * currency.rate, 2)}`;

  const onType = (input: HTMLInputElement) => {
    const before = digitsIn(input.value.slice(0, input.selectionStart ?? input.value.length));
    const cleaned = input.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
    const [whole, fraction] = cleaned.split(".");
    const text = `${whole.slice(0, 9).replace(/^0+(?=\d)/, "")}${fraction === undefined ? "" : `.${fraction.slice(0, 2)}`}`;
    onChange({ ...value, text });
    // Grouping moves the separators, so put the caret back after the same digit.
    requestAnimationFrame(() => {
      let position = 0;
      for (let seen = 0; position < input.value.length && seen < before; position += 1) {
        if (/[\d.]/.test(input.value[position])) seen += 1;
      }
      input.setSelectionRange(position, position);
    });
  };

  return (
    <div
      className={cn("ds-field flex-col", className)}
      style={{ alignItems: "stretch", gap: 8, padding: 18, borderRadius: "var(--ds-r-card)" }}
      data-invalid={over}
    >
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="ds-sm text-(--ds-gray-11)">You send</label>
        <Select
          label="Currency"
          align="end"
          value={value.currency}
          options={OPTIONS}
          onChange={(next) => {
            const amount = toRupees(value) * find(next).rate;
            onChange({ currency: next, text: amount ? amount.toFixed(2) : "" });
          }}
          panelClassName="w-[210px]"
          triggerClassName="ds-label flex h-[30px] items-center gap-1.5 rounded-(--ds-r-pill) bg-(--ds-gray-3) pl-2.5 pr-2 transition-colors duration-(--ds-t) hover:bg-(--ds-gray-4)"
          chevronSize={16}
          renderValue={(option) => (
            <span className="inline-flex items-center gap-1.5"><Icon name="globe" size={16} /><Swap id={option.value} y={6}>{option.value}</Swap></span>
          )}
        />
      </div>
      <div className="ds-h1 flex items-baseline gap-1 overflow-hidden" style={{ fontSize: shown.length > 12 ? 28 : undefined, lineHeight: "41px" }}>
        <Swap id={currency.symbol} y={10}>{currency.symbol}</Swap>
        <input
          id={id}
          className="ds-input"
          style={{ font: "inherit", letterSpacing: "inherit" }}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={shown}
          aria-invalid={over || undefined}
          aria-describedby={`${id}-note`}
          onChange={(event) => onType(event.currentTarget)}
          onBlur={() => value.text && onChange({ ...value, text: (Number(value.text) || 0).toFixed(2) })}
        />
      </div>
      <p id={`${id}-note`} className={cn("ds-cap", over ? "text-(--ds-gray-12)" : "text-(--ds-gray-11)")}>
        <Swap id={note} className="gap-1.5">{over && <Icon name="warning" size={14} />}{note}</Swap>
      </p>
    </div>
  );
}
