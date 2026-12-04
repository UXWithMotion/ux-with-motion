"use client";

import { useState } from "react";
import { IconButton } from "../ui/Button";
import { Menu } from "../ui/Menu";
import { Reveal } from "../ui/Reveal";
import { Swap } from "../ui/Swap";
import { useCopy } from "../theme/useCopy";
import { DeltaPill } from "./DeltaPill";
import { CLIMBING, DIPPING, FALLING, RISING, Sparkline, UNEVEN } from "./Sparkline";

type Comparison = { label: string; delta: string; up: boolean; points: readonly number[] };
type Stat = { label: string; value: string; month: Comparison; year: Comparison };

const stat = (
  label: string, value: string,
  month: [string, boolean, readonly number[]], year: [string, boolean, readonly number[]],
): Stat => ({
  label, value,
  month: { label: "vs last month", delta: month[0], up: month[1], points: month[2] },
  year: { label: "vs last year", delta: year[0], up: year[1], points: year[2] },
});

const STATS = [
  stat("Monthly revenue", "₹4.82L", ["+12.4%", true, RISING], ["+38.1%", true, CLIMBING]),
  stat("Active customers", "2,418", ["+6.1%", true, CLIMBING], ["+22.7%", true, UNEVEN]),
  stat("Churn rate", "2.4%", ["-0.6%", false, FALLING], ["-1.9%", false, DIPPING]),
  stat("Avg. order value", "₹1,940", ["+3.8%", true, UNEVEN], ["-2.2%", false, DIPPING]),
];

function StatTile({ item }: { item: Stat }) {
  const [range, setRange] = useState<"month" | "year">("month");
  const { state, copy } = useCopy();
  const current = item[range];
  const caption = state?.ok ? "Copied" : current.label;
  return (
    <div className="ds-card flex flex-col gap-3.5 p-[18px]">
      <div className="flex items-center justify-between">
        <h3 className="ds-sm text-(--ds-gray-11)">{item.label}</h3>
        <Menu
          label={`${item.label} options`}
          align="end"
          panelClassName="w-[196px]"
          items={[
            { id: "month", label: "vs last month", strong: range === "month", onSelect: () => setRange("month") },
            { id: "year", label: "vs last year", strong: range === "year", onSelect: () => setRange("year") },
            "divider",
            { id: "copy", label: "Copy value", icon: "copy", onSelect: () => copy(item.value) },
          ]}
          trigger={(props) => <IconButton icon="more" iconSize={18} label={`${item.label} options`} size={30} className="-my-2 -mr-1.5 text-(--ds-gray-10)" {...props} />}
        />
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col items-start gap-1.5">
          <span className="ds-h1 whitespace-nowrap">{item.value}</span>
          <DeltaPill value={current.delta} up={current.up} />
        </div>
        <Swap id={range} blur={6}>
          <Sparkline points={current.points} label={`${item.label} ${current.up ? "rose" : "fell"} ${current.delta.slice(1)} ${current.label}`} />
        </Swap>
      </div>
      <Swap id={caption} y={5} className="ds-cap self-start text-(--ds-gray-11)">{caption}</Swap>
    </div>
  );
}

export function StatTiles() {
  return (
    <div className="grid gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
      {STATS.map((item, index) => (
        <Reveal key={item.label} delay={index * 50}><StatTile item={item} /></Reveal>
      ))}
    </div>
  );
}
