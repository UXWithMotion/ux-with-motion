"use client";

import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { groupWestern } from "@/lib/design-system/format";
import { ChartCard } from "./ChartCard";

const DAYS = [
  { short: "Mon", name: "Monday", value: 135 },
  { short: "Tue", name: "Tuesday", value: 172 },
  { short: "Wed", name: "Wednesday", value: 152 },
  { short: "Thu", name: "Thursday", value: 213 },
  { short: "Fri", name: "Friday", value: 191 },
  { short: "Sat", name: "Saturday", value: 241 },
  { short: "Sun", name: "Sunday", value: 180 },
];
const AREA = 170;
const SCALE = 143 / 241;
const PEAK = 5;
const TOTAL = DAYS.reduce((sum, day) => sum + day.value, 0);

/** One bar is always called out; hover or focus moves the callout. */
export function BarChart() {
  const [active, setActive] = useState(PEAK);
  return (
    <ChartCard title="Weekly signups" value={groupWestern(TOTAL)} aside="+18% vs last week">
      <div className="flex gap-1.5 sm:gap-2.5" onPointerLeave={() => setActive(PEAK)}>
        {DAYS.map((day, index) => {
          const on = index === active;
          const height = day.value * SCALE;
          return (
            <button
              key={day.short}
              type="button"
              aria-label={`${day.name}: ${day.value} signups`}
              className="group relative min-w-0 flex-1 rounded-sm"
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(PEAK)}
              onClick={() => setActive(index)}
            >
              <span className="relative block border-b border-(--ds-gray-6)" style={{ height: AREA }}>
                <span
                  className="ds-grow absolute inset-x-0 bottom-0 rounded-t-[calc(6px*var(--ds-r))]"
                  style={{ height, "--i": index, background: on ? "var(--ds-solid)" : "var(--ds-gray-5)", transition: "background-color 180ms ease" } as CSSProperties}
                />
                <span
                  className="ds-cap absolute inset-x-0 text-center transition-[opacity,transform,filter] duration-200 ease-(--ds-out)"
                  style={{ bottom: height + 6, opacity: on ? 1 : 0, transform: on ? "none" : "translateY(6px)", filter: on ? "none" : "blur(4px)" }}
                >
                  {day.value}
                </span>
              </span>
              <span className={cn("ds-cap block pt-[18px] transition-colors duration-180", on ? "text-(--ds-gray-12)" : "text-(--ds-gray-11)")}>{day.short}</span>
            </button>
          );
        })}
      </div>
    </ChartCard>
  );
}
