"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { inr } from "@/lib/design-system/format";
import { Swap } from "../ui/Swap";
import { ChartCard } from "./ChartCard";

const PARTS = [
  { name: "Rent", value: 38000, color: "var(--ds-ramp-5)" },
  { name: "Food", value: 24060, color: "var(--ds-ramp-4)" },
  { name: "Travel", value: 13900, color: "var(--ds-ramp-3)" },
  { name: "Bills", value: 8250, color: "var(--ds-ramp-2)" },
  { name: "Left", value: 15790, color: "var(--ds-ramp-1)" },
];
const BUDGET = 100000;

export function Allocation() {
  const [active, setActive] = useState<number | null>(null);
  const part = active === null ? null : PARTS[active];
  const summary = part ? `${part.name} ${inr(part.value)}` : `${inr(84210)} of ${inr(BUDGET)}`;
  const track = (index: number) => ({
    onPointerEnter: () => setActive(index),
    onPointerDown: () => setActive(index),
    onFocus: () => setActive(index),
    onBlur: () => setActive(null),
  });
  return (
    <ChartCard title="Monthly spend" aside={<Swap id={summary} y={5} className="ds-label text-(--ds-gray-12)">{summary}</Swap>}>
      <div className="flex flex-col gap-[18px]" onPointerLeave={() => setActive(null)}>
        <div aria-hidden="true" className="ds-wipe flex h-3 gap-[3px]">
          {PARTS.map((item, index) => (
            <span
              key={item.name}
              // The hit area is taller than the 12px bar.
              className="-my-2 py-2 transition-opacity duration-200"
              style={{ flexGrow: item.value, flexBasis: 0, opacity: active === null || active === index ? 1 : 0.45 }}
              {...track(index)}
            >
              <span
                className="block h-3 rounded-[calc(4px*min(var(--ds-r),1.4))] transition-transform duration-220 ease-(--ds-out)"
                style={{ background: item.color, transform: active === index ? "scaleY(1.5)" : undefined }}
              />
            </span>
          ))}
        </div>
        <ul className="-my-1 flex flex-wrap gap-x-4">
          {PARTS.map((item, index) => (
            <li key={item.name}>
              <button
                type="button"
                aria-label={`${item.name}: ${inr(item.value)}`}
                className={cn("ds-cap flex items-center gap-1.5 rounded py-1 text-(--ds-gray-11) transition-opacity duration-200", active !== null && active !== index && "opacity-50")}
                {...track(index)}
              >
                <span className="size-2 rounded-full" style={{ background: item.color }} />
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}
