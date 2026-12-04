"use client";

import { Fragment, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "../ui/Icon";
import { Swap } from "../ui/Swap";

const STEPS = ["Account", "Profile", "Payment", "Review"];

const statusOf = (index: number, current: number) => {
  if (index < current) return "Done";
  if (index === current) return "In progress";
  return index === current + 1 ? "Next" : "Later";
};

export function Stepper() {
  const [current, setCurrent] = useState(2);
  return (
    <ol className="flex flex-wrap items-center gap-x-3 gap-y-4" aria-label="Checkout steps">
      {STEPS.map((step, index) => {
        const status = statusOf(index, current);
        const done = index < current;
        return (
          <Fragment key={step}>
            {index > 0 && (
              <li aria-hidden="true" className="hidden h-0.5 w-10 overflow-hidden rounded-full bg-(--ds-gray-5) sm:block">
                <span
                  className="block h-full origin-left bg-(--ds-solid) transition-transform duration-360 ease-(--ds-out)"
                  style={{ transform: `scaleX(${index <= current ? 1 : 0})` }}
                />
              </li>
            )}
            <li className="max-sm:w-[calc(50%-6px)]">
              <button
                type="button"
                aria-current={index === current ? "step" : undefined}
                className="group flex items-center gap-2.5 rounded-lg text-left"
                onClick={() => setCurrent(index)}
              >
                <span
                  className={cn(
                    "ds-cap grid size-7 shrink-0 place-items-center rounded-full font-medium transition-[background-color,color,box-shadow,transform] duration-220 ease-(--ds-out) group-hover:scale-105 group-active:scale-95",
                    done && "bg-(--ds-solid) text-(--ds-on-solid)",
                    index === current && "shadow-[inset_0_0_0_2px_var(--ds-solid)]",
                    index > current && "text-(--ds-gray-11) shadow-[inset_0_0_0_1.5px_var(--ds-gray-6)]",
                  )}
                >
                  <Swap id={done ? "done" : "number"}>{done ? <Icon name="check" size={14} /> : index + 1}</Swap>
                </span>
                <span className="flex flex-col">
                  <span className={cn("ds-label transition-colors duration-200", index > current ? "font-normal text-(--ds-gray-11)" : index < current && "font-normal")}>{step}</span>
                  <span className="ds-cap text-(--ds-gray-11)"><Swap id={status} y={4}>{status}</Swap></span>
                </span>
              </button>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
