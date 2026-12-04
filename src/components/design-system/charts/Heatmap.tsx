"use client";

import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { addDays, shortMonth, weekday, type Day } from "@/lib/design-system/format";
import { Swap } from "../ui/Swap";
import { useLocalDay } from "../ui/useLocalDay";
import { ChartCard } from "./ChartCard";

/** One string per week, Monday to Sunday. Levels 1 to 5 are Figma's gray 3, 5, 7, 9 and 12. */
const WEEKS = [
  "2211221", "3221321", "2121221", "1331231", "2231142", "1221322", "1414213", "2331121", "1233422", "2242221",
  "4124454", "4433122", "1244251", "2331535", "3314521", "1444525", "1111355", "1312312", "2251114", "1313315",
];
const LEVELS = [1, 2, 3, 4, 5];
/** First value and spread of each level, so the tooltip numbers agree with the shade. */
const RANGES = [[0, 9], [10, 15], [25, 25], [50, 40], [90, 60]];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CELLS = WEEKS.flatMap((week, weekIndex) =>
  [...week].map((level, dayIndex) => {
    const [from, spread] = RANGES[Number(level) - 1];
    return { level: Number(level), count: from + ((weekIndex * 31 + dayIndex * 17) % spread) };
  }),
);

export function Heatmap({ today: serverDay }: { today: Day }) {
  const today = useLocalDay(serverDay);
  const [active, setActive] = useState<number | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  // Twenty full weeks, ending with the last one that is complete.
  const firstDay = addDays(today, -weekday(today) - WEEKS.length * 7);

  const describe = (index: number) => {
    const day = addDays(firstDay, index);
    return `${DAYS[index % 7]} ${day.date} ${shortMonth(day.month)} · ${CELLS[index].count} downloads`;
  };
  const onPointer = (event: PointerEvent) => {
    const index = event.target instanceof HTMLElement ? event.target.dataset.cell : undefined;
    if (index !== undefined) setActive(Number(index));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (active ?? CELLS.length - 1) + (active === null ? 0 : step);
    if (next >= 0 && next < CELLS.length) setActive(next);
  };

  const summary = active === null ? "Last 20 weeks" : describe(active);
  return (
    <ChartCard title="Component downloads" aside={<span aria-live="polite"><Swap id={summary} y={5}>{summary}</Swap></span>}>
      <div
        role="group"
        aria-label="Component downloads per day. Use the arrow keys to read each day."
        tabIndex={0}
        className="grid w-full max-w-[357px] grid-flow-col rounded outline-offset-4"
        style={{ gridTemplateRows: "repeat(7, auto)", gridAutoColumns: "minmax(0, 1fr)", gap: 3 }}
        onPointerOver={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive((current) => current ?? CELLS.length - 1)}
        onBlur={() => setActive(null)}
        onKeyDown={onKeyDown}
      >
        {CELLS.map((cell, index) => (
          <span key={index} className="ds-pop-in" style={{ "--i": Math.floor(index / 7) } as CSSProperties}>
            <span
              data-cell={index}
              className="block aspect-square rounded-[calc(3px*min(var(--ds-r),1.6))] transition-[opacity,transform,box-shadow] duration-150 ease-(--ds-out)"
              style={{
                background: `var(--ds-ramp-${cell.level})`,
                opacity: level !== null && level !== cell.level ? 0.22 : 1,
                transform: active === index ? "scale(1.25)" : undefined,
                boxShadow: active === index ? "0 0 0 1.5px var(--ds-gray-12)" : undefined,
              }}
            />
          </span>
        ))}
      </div>
      <div className="ds-cap flex items-center gap-1 text-(--ds-gray-11)" onPointerLeave={() => setLevel(null)}>
        <span className="pr-0.5">Less</span>
        {LEVELS.map((item) => (
          <span
            key={item}
            className="size-3 rounded-[calc(3px*min(var(--ds-r),1.6))] transition-transform duration-150 hover:scale-125"
            style={{ background: `var(--ds-ramp-${item})` }}
            onPointerEnter={() => setLevel(item)}
          />
        ))}
        <span className="pl-0.5">More</span>
      </div>
    </ChartCard>
  );
}
