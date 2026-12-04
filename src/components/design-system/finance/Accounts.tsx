"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";
import { inr } from "@/lib/design-system/format";
import { Icon, type IconName } from "../ui/Icon";
import { RollingText, Swap } from "../ui/Swap";
import { useFinance, type MethodId } from "./FinanceProvider";

export const AMOUNT_ID = "ds-send-amount";
const TOP_UP = 5000;

type ActionId = "send" | "request" | "top-up";
const ACTIONS: { id: ActionId; label: string; icon: IconName; done?: string }[] = [
  { id: "send", label: "Send", icon: "send" },
  { id: "request", label: "Request", icon: "download", done: "Requested" },
  { id: "top-up", label: "Top up", icon: "plus", done: `+${inr(TOP_UP)}` },
];

export function BalanceCard() {
  const { balance, gain, method, post } = useFinance();
  const [done, setDone] = useState<ActionId | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const confirm = (id: ActionId) => {
    setDone(id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(null), 1500);
  };
  const run = (id: ActionId) => {
    if (id === "send") {
      document.getElementById(AMOUNT_ID)?.querySelector("input")?.focus();
      return;
    }
    if (id === "top-up") post({ title: "Top up", detail: "Transfer · Just now", amount: TOP_UP, note: "Completed" });
    confirm(id);
  };

  return (
    <div className="ds-lift-3 @container flex flex-col gap-5 rounded-(--ds-r-card) bg-(--ds-hero) p-[22px] text-(--ds-hero-fg)">
      <div className="flex items-center gap-2">
        <Icon name="wallet" size={18} />
        <span className="ds-sm flex-1 text-(--ds-hero-muted)">Total balance</span>
        <Swap id={method} className="ds-cap text-(--ds-hero-muted)">•••• {method === "card" ? "4417" : "2291"}</Swap>
      </div>
      <div className="flex flex-col gap-1.5">
        <RollingText value={inr(balance, 2)} className="ds-figure whitespace-nowrap" />
        <div className="flex items-center gap-1.5">
          <span className="ds-cap inline-flex items-center gap-1 rounded-(--ds-r-pill) bg-(--ds-hero-2) px-2 py-[3px]">
            <Icon name={gain >= 0 ? "trend-up" : "trend-down"} size={14} />
            <RollingText value={`${gain >= 0 ? "+" : ""}${inr(gain)}`} />
          </span>
          <span className="ds-cap text-(--ds-hero-muted)">this month</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {ACTIONS.map((action) => (
          <button
            key={action.id}
            type="button"
            className="ds-cap group flex flex-col items-center gap-1.5 rounded-[calc(14px*var(--ds-r))] bg-(--ds-hero-2) px-2 py-3 transition-[filter,transform] duration-180 ease-(--ds-out) hover:brightness-115 active:scale-[0.96]"
            onClick={() => run(action.id)}
          >
            <Swap id={done === action.id ? "done" : "icon"}>
              <Icon name={done === action.id ? "check" : action.icon} className="transition-transform duration-240 ease-(--ds-out) group-hover:-translate-y-0.5" />
            </Swap>
            <Swap id={done === action.id ? "done" : "label"} y={5}>{done === action.id ? action.done : action.label}</Swap>
          </button>
        ))}
      </div>
    </div>
  );
}

const NUMBER = ["4417", "2280", "9134", "4417"];
const TILT = 7;

export function BankCard() {
  const [hidden, setHidden] = useState(false);
  const spring = { stiffness: 260, damping: 26 };
  const rotateX = useSpring(useMotionValue(0), spring);
  const rotateY = useSpring(useMotionValue(0), spring);
  const transform = useMotionTemplate`perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - box.left) / box.width - 0.5) * TILT * 2);
    rotateX.set((0.5 - (event.clientY - box.top) / box.height) * TILT * 2);
  };
  const level = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.button
      type="button"
      aria-label={hidden ? "Show card number" : "Hide card number"}
      aria-pressed={hidden}
      className="relative flex h-[214px] w-full max-w-[340px] flex-col justify-between overflow-hidden rounded-(--ds-r-card) bg-(--ds-hero) p-[22px] text-left text-(--ds-hero-fg)"
      style={{ transform }}
      onPointerMove={onPointerMove}
      onPointerLeave={level}
      onClick={() => setHidden(!hidden)}
    >
      <span aria-hidden="true" className="absolute left-[170px] top-[-90px] size-[260px] rounded-full bg-(--ds-hero-2)" />
      <span className="relative flex w-full items-center justify-between">
        <span className="ds-md">Motion Bank</span>
        <span className="ds-cap text-(--ds-hero-muted)">DEBIT</span>
      </span>
      <span aria-hidden="true" className="relative h-7 w-[38px] rounded-[6px] bg-(--ds-hero-muted) opacity-90" />
      <span className="ds-mono relative flex gap-5 text-[17px] leading-none" aria-hidden="true">
        {NUMBER.map((group, index) => {
          const masked = hidden && index < 3;
          return <Swap key={index} id={masked ? "hidden" : "shown"}>{masked ? "••••" : group}</Swap>;
        })}
      </span>
      <span className="relative flex w-full justify-between">
        {[["Card holder", "Aarav Mehta"], ["Expires", "08/29"]].map(([label, value]) => (
          <span key={label} className="flex flex-col gap-0.5">
            <span className="ds-cap text-(--ds-hero-muted)">{label}</span>
            <span className="ds-label">{value}</span>
          </span>
        ))}
      </span>
    </motion.button>
  );
}

const METHODS: { id: MethodId; title: string; detail: string }[] = [
  { id: "card", title: "Card ending 4417", detail: "Expires 08/29" },
  { id: "bank", title: "HDFC savings •••• 2291", detail: "UPI · default for refunds" },
];

export function PaymentMethods() {
  const { method, setMethod } = useFinance();
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="sr-only">Payment method</legend>
      {METHODS.map((item) => (
        <label
          key={item.id}
          className={cn(
            "flex items-center gap-3 rounded-[calc(14px*var(--ds-r))] bg-(--ds-surface) px-4 py-3.5 transition-[box-shadow,background-color] duration-(--ds-t)",
            method === item.id ? "shadow-[inset_0_0_0_1.5px_var(--ds-focus)]" : "shadow-[inset_0_0_0_1px_var(--ds-gray-5)] hover:bg-(--ds-gray-2)",
          )}
        >
          <span className="grid h-[30px] w-11 shrink-0 place-items-center rounded-[calc(6px*var(--ds-r))] bg-(--ds-gray-3)"><Icon name="credit-card" size={18} /></span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="ds-md truncate">{item.title}</span>
            <span className="ds-cap text-(--ds-gray-11)">{item.detail}</span>
          </span>
          <input type="radio" name="ds-method" className="sr-only" checked={method === item.id} onChange={() => setMethod(item.id)} />
          <span className="ds-radio" aria-hidden="true" />
        </label>
      ))}
    </fieldset>
  );
}
