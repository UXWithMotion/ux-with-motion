"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { inr } from "@/lib/design-system/format";
import { CurrencyInput, formatMoney, toRupees, type Money } from "../inputs/CurrencyInput";
import { Avatar, Pill, Spinner } from "../ui/Bits";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Select } from "../ui/Select";
import { Swap } from "../ui/Swap";
import { AMOUNT_ID } from "./Accounts";
import { DeltaPill } from "./DeltaPill";
import { useFinance } from "./FinanceProvider";
import { CLIMBING, FALLING, RISING, Sparkline } from "./Sparkline";

const PEOPLE = [
  { value: "lena", label: "Lena Hoffmann", hint: "HDFC •••• 2291", initials: "LH" },
  { value: "aarav", label: "Aarav Mehta", hint: "ICICI •••• 0834", initials: "AM" },
  { value: "riya", label: "Riya Sen", hint: "Axis •••• 7716", initials: "RS" },
] as const;
type PersonId = (typeof PEOPLE)[number]["value"];
const OPTIONS = PEOPLE.map(({ value, label, hint, initials }) => ({ value, label, hint, lead: <Avatar size={32}>{initials}</Avatar> }));

/** A local simulation: it moves the sample balance above and adds a row to the ledger. */
export function SendMoney() {
  const { balance, post } = useFinance();
  const [money, setMoney] = useState<Money>({ currency: "INR", text: "24500.00" });
  const [personId, setPersonId] = useState<PersonId>("lena");
  const [phase, setPhase] = useState<"idle" | "sending" | "sent">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const person = PEOPLE.find((item) => item.value === personId) ?? PEOPLE[0];
  const rupees = toRupees(money);
  const fee = money.currency === "INR" ? 0 : rupees * 0.01;
  const valid = rupees > 0 && rupees + fee <= balance;
  const feeLabel = fee ? `${inr(fee)} · arrives in 2 days` : "₹0 · arrives instantly";

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!valid || phase === "sending") return;
    setPhase("sending");
    timer.current = window.setTimeout(() => {
      post({ title: person.label, detail: "Transfer · Just now", amount: -(rupees + fee), note: person.hint });
      setPhase("sent");
      timer.current = window.setTimeout(() => setPhase("idle"), 1800);
    }, 950);
  };

  return (
    <form className="ds-card ds-lift-1 flex flex-col gap-3.5 p-5" onSubmit={onSubmit}>
      <h3 className="ds-h3">Send money</h3>
      <div id={AMOUNT_ID}><CurrencyInput value={money} onChange={setMoney} balance={balance} /></div>
      <Select
        label="Recipient"
        value={personId}
        options={OPTIONS}
        onChange={setPersonId}
        triggerClassName="flex w-full items-center gap-2.5 rounded-[calc(12px*var(--ds-r))] bg-(--ds-gray-2) px-3 py-2.5 transition-colors duration-(--ds-t) hover:bg-(--ds-gray-3)"
        renderValue={(option) => (
          <Swap id={option.value} className="min-w-0 gap-2.5">
            {option.lead}
            <span className="flex min-w-0 flex-col">
              <span className="ds-label truncate">{option.label}</span>
              <span className="ds-cap text-(--ds-gray-11)">{option.hint}</span>
            </span>
          </Swap>
        )}
      />
      <div className="ds-sm flex justify-between">
        <span className="text-(--ds-gray-11)">Fee</span>
        <Swap id={feeLabel} y={5}>{feeLabel}</Swap>
      </div>
      <Button type="submit" className="w-full" disabled={!valid && phase === "idle"} aria-busy={phase === "sending"}>
        <Swap id={phase} y={8}>
          {phase === "idle" && <>Send {formatMoney(money)}<Icon name="arrow-right" size={18} /></>}
          {phase === "sending" && <><Spinner size={18} />Sending</>}
          {phase === "sent" && <><Icon name="check" size={18} />Sent to {person.label.split(" ")[0]}</>}
        </Swap>
      </Button>
      <span className="sr-only" aria-live="polite">{phase === "sent" && `Sent to ${person.label}`}</span>
    </form>
  );
}

const STOCKS = [
  { ticker: "MOTN", name: "Motion Industries", logo: "MT", price: 2846.1, change: 2.31, points: RISING },
  { ticker: "NOVA", name: "Nova Energy", logo: "NV", price: 612.35, change: -1.08, points: FALLING },
  { ticker: "LUMA", name: "Luma Retail", logo: "LR", price: 1204.8, change: 0.84, points: CLIMBING },
];

/** Tapping a row flips every change between percent and rupees. */
export function Watchlist() {
  const [inRupees, setInRupees] = useState(false);
  return (
    <ul className="ds-card flex flex-col gap-0.5 p-1.5" aria-label="Watchlist">
      {STOCKS.map((stock) => {
        const up = stock.change > 0;
        const move = stock.price - stock.price / (1 + stock.change / 100);
        const change = inRupees ? `${up ? "+" : "-"}${inr(Math.abs(move), 2)}` : `${up ? "+" : ""}${stock.change.toFixed(2)}%`;
        return (
          <li key={stock.ticker}>
            <button
              type="button"
              className="ds-row-hover flex w-full items-center gap-3 rounded-[calc(12px*var(--ds-r))] p-3 text-left transition-transform active:scale-[0.99]"
              onClick={() => setInRupees(!inRupees)}
            >
              <span aria-hidden="true" className="ds-cap grid size-10 shrink-0 place-items-center rounded-full bg-(--ds-gray-3) font-medium">{stock.logo}</span>
              <span className="flex min-w-[102px] flex-1 flex-col">
                <span className="ds-md">{stock.ticker}</span>
                <span className="ds-cap truncate text-(--ds-gray-11)">{stock.name}</span>
              </span>
              <span className="hidden min-w-10 max-w-[120px] flex-[0_1_120px] min-[400px]:block"><Sparkline points={stock.points} label={`${stock.ticker} ${up ? "rising" : "falling"}`} /></span>
              <span className="flex min-w-[82px] shrink-0 flex-col items-end gap-1">
                <span className="ds-md tabular-nums">{inr(stock.price, 2)}</span>
                <DeltaPill value={change} up={up} />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function StatusPills() {
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Payment status labels" role="group">
      <Pill tone="solid" icon="check">Paid</Pill>
      <Pill tone="soft" icon="clock">Pending</Pill>
      <Pill tone="strong" icon="warning">Overdue</Pill>
      <Pill tone="quiet" icon="file">Draft</Pill>
    </div>
  );
}
