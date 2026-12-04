"use client";

import { useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { addDays, addMonths, formatDay, isSameDay, MONTHS, toKey, weekday, type Day } from "@/lib/design-system/format";
import { IconButton } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { EASE_OUT } from "../ui/motion";
import { Swap } from "../ui/Swap";
import { useLocalDay } from "../ui/useLocalDay";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/** Whole weeks, Monday first, padded with the neighbouring months. */
function weeksOf(month: Day): Day[][] {
  const first = { ...month, date: 1 };
  const start = addDays(first, -weekday(first));
  const lastDate = addDays(addMonths(first, 1), -1).date;
  const count = Math.ceil((weekday(first) + lastDate) / 7);
  return Array.from({ length: count }, (_, week) => Array.from({ length: 7 }, (__, day) => addDays(start, week * 7 + day)));
}

const nightsBetween = (a: Day, b: Day) =>
  Math.round((Date.UTC(b.year, b.month, b.date) - Date.UTC(a.year, a.month, a.date)) / 86400000);

export function StayCalendar({ today: serverDay }: { today: Day }) {
  const today = useLocalDay(serverDay);
  const [start, setStart] = useState(() => addDays(serverDay, 8));
  const [end, setEnd] = useState<Day | null>(() => addDays(serverDay, 12));
  const [hover, setHover] = useState<Day | null>(null);
  const [cursor, setCursor] = useState(start);
  const [direction, setDirection] = useState(1);
  const weeks = weeksOf(cursor);
  const picking = end === null;
  const rangeEnd = end ?? (hover && toKey(hover) > toKey(start) ? hover : null);

  const goTo = (day: Day) => {
    setDirection(toKey(day) >= toKey(cursor) ? 1 : -1);
    setCursor(day);
  };
  const choose = (day: Day) => {
    goTo(day);
    if (picking && toKey(day) > toKey(start)) {
      setEnd(day);
    } else {
      setStart(day);
      setEnd(null);
    }
    setHover(null);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const moves: Record<string, Day> = {
      ArrowLeft: addDays(cursor, -1), ArrowRight: addDays(cursor, 1), ArrowUp: addDays(cursor, -7), ArrowDown: addDays(cursor, 7),
      PageUp: addMonths(cursor, -1), PageDown: addMonths(cursor, 1),
    };
    const next = moves[event.key];
    if (!next || toKey(next) < toKey(today)) return;
    event.preventDefault();
    const grid = event.currentTarget;
    goTo(next);
    if (picking) setHover(next);
    requestAnimationFrame(() => grid.querySelector<HTMLElement>(`[data-day="${toKey(next)}"]`)?.focus());
  };

  const nights = end ? nightsBetween(start, end) : 0;
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-1.5">
        <span className="ds-label"><Swap id={picking ? "out" : "in"} y={6}>{picking ? "Check-out" : "Check-in"}</Swap></span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            data-active="true"
            aria-label={`Check-in ${formatDay(start)}. Show in calendar`}
            className="ds-field ds-body w-full max-w-[260px] text-left"
            onClick={() => goTo(start)}
          >
            <Icon name="calendar" size={18} className="text-(--ds-gray-11)" />
            <Swap id={picking ? "pick" : toKey(start)} y={8} className={cn(picking && "text-(--ds-gray-9)")}>
              {picking ? "Pick a date" : formatDay(start)}
            </Swap>
          </button>
          <Swap id={nights} y={6} className="ds-sm whitespace-nowrap text-(--ds-gray-11)">
            {nights > 0 && `${nights} ${nights === 1 ? "night" : "nights"}`}
          </Swap>
        </div>
      </div>

      <div className="ds-card ds-lift-1 flex flex-col gap-2.5 overflow-hidden p-4">
        <div className="flex items-center justify-between">
          <span className="ds-md" aria-live="polite">
            <Swap id={`${cursor.year}-${cursor.month}`} y={8 * direction}>{MONTHS[cursor.month]} {cursor.year}</Swap>
          </span>
          <div className="flex gap-2">
            <IconButton
              icon="chevron-left"
              label="Previous month"
              size={32}
              disabled={cursor.year * 12 + cursor.month <= today.year * 12 + today.month}
              className="disabled:bg-transparent"
              onClick={() => goTo(toKey(addMonths(cursor, -1)) < toKey(today) ? today : addMonths(cursor, -1))}
            />
            <IconButton icon="chevron-right" label="Next month" size={32} onClick={() => goTo(addMonths(cursor, 1))} />
          </div>
        </div>
        <div role="grid" aria-label={`${MONTHS[cursor.month]} ${cursor.year}`} onKeyDown={onKeyDown} onPointerLeave={() => setHover(null)}>
          <div role="row" className="grid grid-cols-7 pb-2">
            {WEEKDAYS.map((name) => (
              <span key={name} role="columnheader" className="ds-cap text-center text-(--ds-gray-11)">{name}</span>
            ))}
          </div>
          <div className="relative h-60">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={`${cursor.year}-${cursor.month}`}
                role="rowgroup"
                className="flex w-full flex-col"
                // Six-week months close the gaps instead of growing the card.
                style={{ gap: weeks.length > 5 ? 0 : 10 }}
                custom={direction}
                variants={{
                  enter: (to: number) => ({ opacity: 0, x: to * 24, filter: "blur(6px)" }),
                  center: { opacity: 1, x: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } },
                  leave: (to: number) => ({ opacity: 0, x: to * -24, filter: "blur(6px)" }),
                }}
                initial="enter"
                animate="center"
                exit="leave"
                transition={{ duration: 0.26, ease: EASE_OUT }}
              >
                {weeks.map((week) => (
                  <div key={toKey(week[0])} role="row" className="grid grid-cols-7">
                    {week.map((day) => {
                      const key = toKey(day);
                      const isStart = isSameDay(day, start);
                      const isEnd = isSameDay(day, rangeEnd);
                      const inside = rangeEnd !== null && key >= toKey(start) && key <= toKey(rangeEnd);
                      const solid = isStart || (isEnd && end !== null);
                      const past = key < toKey(today);
                      return (
                        <span key={key} role="gridcell" aria-selected={isStart || isEnd} className="relative grid h-10 place-items-center">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "absolute inset-y-0 bg-(--ds-soft) transition-opacity duration-160",
                              isStart ? "left-1/2 right-0" : isEnd ? "left-0 right-1/2" : "inset-x-0",
                              inside && !(isStart && isEnd) ? "opacity-100" : "opacity-0",
                            )}
                          />
                          <button
                            type="button"
                            data-day={key}
                            disabled={past}
                            tabIndex={isSameDay(day, cursor) ? 0 : -1}
                            aria-label={formatDay(day)}
                            aria-current={isSameDay(day, today) ? "date" : undefined}
                            className={cn(
                              "ds-label relative size-10 rounded-(--ds-r-control) font-normal transition-[background-color,color,transform] duration-(--ds-t) active:scale-95",
                              solid
                                ? "bg-(--ds-solid) text-(--ds-on-solid)"
                                : past || day.month !== cursor.month
                                  ? "text-(--ds-gray-8)"
                                  : "text-(--ds-gray-12)",
                              !solid && !past && "hover:bg-(--ds-soft-hover)",
                              !solid && isSameDay(day, today) && "shadow-[inset_0_0_0_1px_var(--ds-gray-8)]",
                              past && "cursor-not-allowed",
                            )}
                            onPointerEnter={() => picking && setHover(day)}
                            onClick={() => choose(day)}
                          >
                            {day.date}
                          </button>
                        </span>
                      );
                    })}
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
