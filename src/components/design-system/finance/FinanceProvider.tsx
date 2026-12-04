"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";

export type Entry = {
  id: string;
  title: string;
  detail: string;
  amount: number;
  note: string;
  /** Which of the period tabs list this entry. */
  periods: readonly Period[];
};
export type Period = "daily" | "weekly" | "monthly";
export type MethodId = "card" | "bank";

const ALL: readonly Period[] = ["daily", "weekly", "monthly"];
const WEEK: readonly Period[] = ["weekly"];
const MONTH: readonly Period[] = ["monthly"];

/** Sample figures, newest last to match the statement order in the design. */
const ENTRIES: Entry[] = [
  { id: "dividend", title: "Dividend · Luma Retail", detail: "Income · 18 Nov, 09:00", amount: 1860, note: "Completed", periods: MONTH },
  { id: "power", title: "BSES Electricity", detail: "Bills · 22 Nov, 07:00", amount: -2340, note: "Autopay", periods: MONTH },
  { id: "rent", title: "Rent · November", detail: "Home · 28 Nov, 10:00", amount: -32000, note: "Standing order", periods: MONTH },
  { id: "salary", title: "Salary · Motion Labs", detail: "Income · 1 Dec, 09:12", amount: 124000, note: "Completed", periods: ["weekly", "monthly"] },
  { id: "coffee", title: "Blue Tokai Coffee", detail: "Food · 3 Dec, 18:40", amount: -420, note: "Card •••• 4417", periods: WEEK },
  { id: "fiber", title: "Airtel Fiber", detail: "Bills · 4 Dec, 07:00", amount: -1178, note: "Autopay", periods: WEEK },
  { id: "refund", title: "Refund · Figma", detail: "Software · 4 Dec, 11:31", amount: 3940, note: "Completed", periods: WEEK },
  { id: "metro", title: "Delhi Metro", detail: "Travel · 5 Dec, 09:02", amount: -300, note: "Card •••• 4417", periods: ["daily"] },
  { id: "lunch", title: "Lunch · Subko", detail: "Food · 5 Dec, 13:20", amount: -640, note: "Card •••• 4417", periods: ["daily"] },
  { id: "indigo", title: "IndiGo 6E 2154", detail: "Travel · 5 Dec, 21:05", amount: -6812, note: "Card •••• 4417", periods: ALL },
];

const OPENING_BALANCE = 182340.55;
const OPENING_GAIN = 8420;

type FinanceValue = {
  balance: number;
  gain: number;
  entries: readonly Entry[];
  method: MethodId;
  setMethod: (method: MethodId) => void;
  /** Moves money and writes it to the ledger. Local state only. */
  post: (entry: Pick<Entry, "title" | "detail" | "amount" | "note">) => void;
};

const FinanceContext = createContext<FinanceValue | null>(null);

export function useFinance(): FinanceValue {
  const value = use(FinanceContext);
  if (!value) throw new Error("useFinance must be used inside FinanceProvider");
  return value;
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState(ENTRIES);
  const [method, setMethod] = useState<MethodId>("card");

  const post = useCallback<FinanceValue["post"]>((entry) => {
    setEntries((current) => [...current, { ...entry, id: `posted-${current.length}`, periods: ALL }]);
  }, []);

  const value = useMemo<FinanceValue>(() => {
    const posted = entries.slice(ENTRIES.length).reduce((sum, entry) => sum + entry.amount, 0);
    return { balance: OPENING_BALANCE + posted, gain: OPENING_GAIN + posted, entries, method, setMethod, post };
  }, [entries, method, post]);

  return <FinanceContext value={value}>{children}</FinanceContext>;
}
