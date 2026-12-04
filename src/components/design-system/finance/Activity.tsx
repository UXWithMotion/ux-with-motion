"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { inr } from "@/lib/design-system/format";
import { Icon } from "../ui/Icon";
import { ITEM } from "../ui/motion";
import { Meter } from "../ui/Range";
import { Segmented } from "../ui/Segmented";
import { useFinance, type Period } from "./FinanceProvider";

const PERIODS = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
] as const;
const VISIBLE = 5;

export function Ledger() {
  const { entries } = useFinance();
  const [period, setPeriod] = useState<Period>("weekly");
  const rows = entries.filter((entry) => entry.periods.includes(period)).slice(-VISIBLE);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="ds-md">Transactions</h3>
        <Segmented label="Transaction period" value={period} options={PERIODS} onChange={setPeriod} />
      </div>
      <ul className="ds-card flex min-h-[342px] flex-col gap-0.5 p-1.5">
        <AnimatePresence mode="popLayout" initial={false}>
          {rows.map((entry) => {
            const income = entry.amount > 0;
            return (
              <motion.li key={entry.id} layout="position" {...ITEM}>
                <div className="ds-row-hover flex items-center gap-3 rounded-[calc(12px*var(--ds-r))] p-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full ${income ? "bg-(--ds-solid) text-(--ds-on-solid)" : "bg-(--ds-gray-3)"}`}>
                    <Icon name={income ? "download" : "credit-card"} size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="ds-md truncate">{entry.title}</p>
                    <p className="ds-cap truncate text-(--ds-gray-11)">{entry.detail}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="ds-md tabular-nums">{income && "+"}{inr(entry.amount)}</p>
                    <p className="ds-cap text-(--ds-gray-11)">{entry.note}</p>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}

const BUDGETS = [
  { name: "Rent and bills", percent: 75, spent: 38000, left: 12000 },
  { name: "Food and dining", percent: 40, spent: 8400, left: 11600 },
];

export function Budgets() {
  return (
    <div className="flex flex-col gap-3">
      {BUDGETS.map((budget) => (
        <div key={budget.name} className="flex flex-col gap-2.5 rounded-[calc(14px*var(--ds-r))] border border-(--ds-gray-5) px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-(--ds-gray-3)"><Icon name="home" size={18} /></span>
            <h3 className="ds-md flex-1">{budget.name}</h3>
            <span className="ds-label">{budget.percent}%</span>
          </div>
          <Meter label={`${budget.name} budget used`} value={budget.percent} />
          <div className="ds-cap flex justify-between text-(--ds-gray-11)">
            <span>{inr(budget.spent)} spent</span>
            <span>{inr(budget.left)} left</span>
          </div>
        </div>
      ))}
    </div>
  );
}
