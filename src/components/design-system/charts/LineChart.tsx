"use client";

import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/design-system/color";
import { MONTHS, shortMonth } from "@/lib/design-system/format";
import { RollingText, Swap } from "../ui/Swap";
import { ChartCard } from "./ChartCard";

/** Monthly figures in lakh rupees. The totals in the legend are the sums of these. */
const REVENUE = [3.0, 3.6, 3.3, 4.2, 4.0, 5.0, 4.8, 5.8, 5.4, 6.2, 6.0, 6.9];
const EXPENSES = [2.4, 2.6, 2.9, 2.7, 3.2, 3.5, 3.4, 4.1, 3.7, 4.2, 4.4, 4.5];
const MAX = 8;
const HEIGHT = 180;
const TICKS = [8, 6, 4, 2, 0];
const LAST = REVENUE.length - 1;

const lakh = (value: number) => `₹${value.toFixed(1)}L`;
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
const x = (index: number) => (index / LAST) * 100;
const y = (value: number) => HEIGHT - (value / MAX) * HEIGHT;
const path = (values: readonly number[]) => values.map((value, index) => `${index ? "L" : "M"}${x(index).toFixed(3)} ${y(value).toFixed(2)}`).join("");

type SeriesId = "revenue" | "expenses";
const SERIES: { id: SeriesId; label: string; values: readonly number[] }[] = [
  { id: "revenue", label: "Revenue", values: REVENUE },
  { id: "expenses", label: "Expenses", values: EXPENSES },
];

export function LineChart() {
  const [active, setActive] = useState(7);
  const [hidden, setHidden] = useState<SeriesId | null>(null);
  // The tooltip sits right of the point until it would leave the card, sooner in a narrow one.
  const beside = (flip: boolean) =>
    flip ? `max(-36px, calc(${x(active)}% - 160px))` : `calc(${x(active)}% + 12px)`;

  const onPointer = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setActive(clamp(Math.round(((event.clientX - box.left) / box.width) * LAST), 0, LAST));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: LAST }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(clamp(next, 0, LAST));
  };

  return (
    <ChartCard title="Revenue vs expenses" value={lakh(sum(REVENUE))} aside="Jan to Dec 2026">
      <div className="-mt-1 flex flex-wrap gap-x-[18px] gap-y-1">
        {SERIES.map(({ id, label, values }) => (
          <button
            key={id}
            type="button"
            aria-pressed={hidden !== id}
            aria-label={`Show ${label.toLowerCase()}`}
            className={cn("ds-sm inline-flex items-center gap-2 rounded transition-opacity duration-200", hidden === id && "opacity-45")}
            onClick={() => setHidden(hidden === id ? null : id)}
          >
            {id === "revenue"
              ? <span className="size-2.5 rounded-full bg-(--ds-solid)" />
              : <span className="h-0.5 w-3.5 bg-(--ds-gray-8)" />}
            <span className="text-(--ds-gray-11)">{label}</span>
            <span className="font-medium">{lakh(sum(values))}</span>
          </button>
        ))}
      </div>

      <div className="relative pb-6 pl-10 pr-1">
        <div aria-hidden="true" className="absolute inset-x-0 top-0" style={{ height: HEIGHT }}>
          {TICKS.map((tick) => (
            <span key={tick} className="absolute inset-x-0 flex items-center gap-2" style={{ top: y(tick), height: 0 }}>
              <span className="ds-cap w-8 text-(--ds-gray-11) tabular-nums">{tick}L</span>
              <span className={cn("h-px flex-1", tick ? "bg-(--ds-gray-4)" : "bg-(--ds-gray-6)")} />
            </span>
          ))}
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Month"
          aria-valuemin={1}
          aria-valuemax={12}
          aria-valuenow={active + 1}
          aria-valuetext={`${MONTHS[active]} 2026: revenue ${lakh(REVENUE[active])}, expenses ${lakh(EXPENSES[active])}`}
          className="@container relative cursor-crosshair touch-pan-y rounded-sm outline-offset-4"
          style={{ height: HEIGHT }}
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onKeyDown={onKeyDown}
        >
          <svg aria-hidden="true" viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" className="ds-wipe absolute inset-0 size-full overflow-visible">
            <g style={{ opacity: hidden === "revenue" ? 0 : 1, transition: "opacity 240ms ease" }}>
              <path d={`${path(REVENUE)}V${HEIGHT}H0Z`} fill="var(--ds-soft)" opacity="0.6" />
              <path d={path(REVENUE)} fill="none" stroke="var(--ds-solid)" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </g>
            <path
              d={path(EXPENSES)} fill="none" stroke="var(--ds-gray-8)" strokeWidth="2" strokeDasharray="5 5" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
              style={{ opacity: hidden === "expenses" ? 0 : 1, transition: "opacity 240ms ease" }}
            />
          </svg>
          <div className="ds-pop-in pointer-events-none absolute inset-0" aria-hidden="true">
            <span className="absolute inset-y-0 w-px -translate-x-1/2 bg-(--ds-gray-7) transition-[left] duration-160 ease-(--ds-out)" style={{ left: `${x(active)}%` }} />
            {SERIES.map(({ id, values }) => (
              <span
                key={id}
                className="absolute size-2.5 rounded-full border-[2.5px] bg-(--ds-surface) transition-[left,top,opacity] duration-160 ease-(--ds-out)"
                style={{
                  left: `calc(${x(active)}% - 5px)`, top: y(values[active]) - 5, opacity: hidden === id ? 0 : 1,
                  borderColor: id === "revenue" ? "var(--ds-solid)" : "var(--ds-gray-8)",
                }}
              />
            ))}
            <div
              className="absolute -top-5 left-(--wide) z-10 flex w-[148px] @max-md:left-(--narrow) flex-col gap-1.5 rounded-[calc(10px*var(--ds-r))] bg-(--ds-inverse) px-3 py-2.5 text-(--ds-inverse-fg) shadow-[0_10px_24px_-12px_color-mix(in_srgb,var(--ds-shade)_60%,transparent)] transition-[left] duration-220 ease-(--ds-out)"
              style={{ "--wide": beside(active > 7), "--narrow": beside(active > 4) } as CSSProperties}
            >
              <Swap id={active} y={5} className="ds-cap text-(--ds-inverse-muted)">{shortMonth(active)} 2026</Swap>
              {SERIES.filter(({ id }) => id !== hidden).map(({ id, label, values }) => (
                <span key={id} className="flex items-center gap-2">
                  <span className={cn("size-2 rounded-full", id === "revenue" ? "bg-(--ds-inverse-fg)" : "bg-(--ds-gray-8)")} />
                  <span className="ds-cap flex-1 text-(--ds-inverse-muted)">{label}</span>
                  <RollingText value={lakh(values[active])} className="ds-label tabular-nums" />
                </span>
              ))}
            </div>
          </div>
          {MONTHS.map((month, index) => (
            <span
              key={month}
              aria-hidden="true"
              className={cn("ds-cap absolute top-full mt-2 -translate-x-1/2 transition-colors duration-150", index === active ? "text-(--ds-gray-12)" : "text-(--ds-gray-11)")}
              style={{ left: `${x(index)}%` }}
            >
              {month[0]}
            </span>
          ))}
        </div>
      </div>
    </ChartCard>
  );
}
