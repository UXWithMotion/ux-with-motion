"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "../ui/Bits";
import { Icon } from "../ui/Icon";
import { Swap } from "../ui/Swap";

const LENGTH = 6;
const CODE = "482916";
type Status = "typing" | "checking" | "wrong" | "right";

export function OtpField() {
  const [code, setCode] = useState("48");
  const [status, setStatus] = useState<Status>("typing");
  // Drawn mid-entry, so the third box looks active until someone has been here.
  const [focused, setFocused] = useState(true);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "");
    const next = (status === "wrong" ? digits.slice(LENGTH) || digits.slice(0, -1) : digits).slice(0, LENGTH);
    setCode(next);
    setStatus("typing");
    window.clearTimeout(timer.current);
    if (next.length < LENGTH) return;
    setStatus("checking");
    timer.current = window.setTimeout(() => setStatus(next === CODE ? "right" : "wrong"), 900);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className={cn("relative flex w-full max-w-[338px] gap-1.5 sm:gap-2.5", status === "wrong" && "ds-shake")}>
        {Array.from({ length: LENGTH }, (_, index) => {
          const active = focused && status !== "right" && index === Math.min(code.length, LENGTH - 1);
          return (
            <span
              key={index}
              aria-hidden="true"
              data-active={active && status !== "checking"}
              data-invalid={status === "wrong"}
              className="ds-field ds-h3 h-14 flex-1 justify-center"
              style={{ padding: 0, borderRadius: "calc(12px * var(--ds-r))", background: status === "right" ? "var(--ds-soft)" : undefined }}
            >
              <Swap id={code[index] ?? "empty"} y={6}>{code[index] ?? ""}</Swap>
              {active && code.length === index && <span className="ds-caret absolute" />}
            </span>
          );
        })}
        <input
          aria-label="Six-digit code"
          aria-describedby="ds-otp-note"
          aria-invalid={status === "wrong" || undefined}
          className="absolute inset-0 z-10 w-full cursor-text opacity-0"
          inputMode="numeric"
          autoComplete="one-time-code"
          // One extra character is allowed so typing after a wrong code can start a new one.
          maxLength={LENGTH + 1}
          value={code}
          readOnly={status === "checking" || status === "right"}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      <p id="ds-otp-note" aria-live="polite" className={cn("ds-cap flex min-h-4 items-center", status === "wrong" ? "text-(--ds-gray-12)" : "text-(--ds-gray-11)")}>
        <Swap id={status} className="gap-1.5">
          {status === "typing" && "Code sent to +91 98•••• ••21"}
          {status === "checking" && <><Spinner size={14} />Verifying…</>}
          {status === "wrong" && <><Icon name="warning" size={14} />That code is incorrect. Try {CODE}.</>}
          {status === "right" && (
            <>
              <Icon name="check" size={14} />Code verified.
              <button type="button" className="font-medium text-(--ds-gray-12) underline underline-offset-2" onClick={() => { setCode(""); setStatus("typing"); }}>
                Enter another
              </button>
            </>
          )}
        </Swap>
      </p>
    </div>
  );
}
