"use client";

import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Swap } from "../ui/Swap";
import { ChartCard } from "./ChartCard";

const TOTAL = 12.4;
const ASSETS = [
  { name: "Equity", share: 46, color: "var(--ds-ramp-5)" },
  { name: "Mutual funds", share: 24, color: "var(--ds-ramp-4)" },
  { name: "Gold", share: 18, color: "var(--ds-ramp-3)" },
  { name: "Cash", share: 12, color: "var(--ds-ramp-2)" },
];
const SIZE = 160;
const THICKNESS = 25.6;
const RADIUS = (SIZE - THICKNESS) / 2;
const LENGTH = 2 * Math.PI * RADIUS;
const GAP = 2.5;

const ARCS = ASSETS.map((asset, index) => ({
  ...asset,
  start: ASSETS.slice(0, index).reduce((sum, item) => sum + item.share, 0),
}));

export function DonutChart() {
  const [active, setActive] = useState<number | null>(null);
  const asset = active === null ? null : ASSETS[active];
  return (
    <ChartCard title="Portfolio allocation" value={`₹${TOTAL}L`} aside="4 assets">
      <div className="flex flex-wrap items-center gap-6" onPointerLeave={() => setActive(null)}>
        <div className="relative size-40 shrink-0">
          <svg aria-hidden="true" width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="-rotate-90 overflow-visible">
            {ARCS.map((arc, index) => {
              const length = (arc.share / 100) * LENGTH - GAP;
              return (
                <circle
                  key={arc.name}
                  cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none"
                  stroke={arc.color}
                  strokeWidth={THICKNESS}
                  strokeDasharray={`${length} ${LENGTH - length}`}
                  transform={`rotate(${(arc.start / 100) * 360 + ((GAP / 2) / LENGTH) * 360} ${SIZE / 2} ${SIZE / 2})`}
                  className="ds-sweep"
                  style={{
                    "--len": length, cursor: "pointer", pointerEvents: "stroke",
                    strokeWidth: active === index ? THICKNESS + 7 : THICKNESS,
                    opacity: active === null || active === index ? 1 : 0.4,
                    transition: "stroke-width 240ms var(--ds-out), opacity 200ms ease",
                  } as CSSProperties}
                  onPointerEnter={() => setActive(index)}
                  onPointerDown={() => setActive(index)}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" aria-live="polite">
            <Swap id={asset?.name ?? "all"} y={6} className="ds-h3">{asset ? `${asset.share}%` : "+9.2%"}</Swap>
            <Swap id={asset?.name ?? "all"} className="ds-cap text-(--ds-gray-11)">
              {asset ? `₹${((TOTAL * asset.share) / 100).toFixed(1)}L` : "this year"}
            </Swap>
          </div>
        </div>
        <ul className="flex flex-col gap-0.5">
          {ASSETS.map((item, index) => (
            <li key={item.name}>
              <button
                type="button"
                className={cn("ds-sm -mx-2 flex items-center gap-2 rounded-lg px-2 py-1 transition-opacity duration-200", active !== null && active !== index && "opacity-50")}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
              >
                <span className="size-2.5 rounded-full" style={{ background: item.color }} />
                <span className="text-(--ds-gray-11)">{item.name}</span>
                <span className="font-medium">{item.share}%</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}
