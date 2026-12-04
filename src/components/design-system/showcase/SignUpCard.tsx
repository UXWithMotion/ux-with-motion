"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Spinner } from "../ui/Bits";
import { Button } from "../ui/Button";
import { PasswordField, TextField } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { EASE_OUT, POP } from "../ui/motion";
import { Swap } from "../ui/Swap";

type Values = { name: string; email: string; password: string };
type Phase = "form" | "email" | "github" | "done";

const EMPTY: Values = { name: "", email: "", password: "" };

function validate({ name, email, password }: Values): Partial<Values> {
  return {
    name: name.trim() ? undefined : "Enter your name.",
    email: /^\S+@\S+\.\S+$/.test(email.trim()) ? undefined : "Enter a valid email address.",
    password: password.length >= 8 ? undefined : "Use at least 8 characters.",
  };
}

/** A working form with nothing behind it: it validates, waits and confirms, but sends nothing. */
export function SignUpCard() {
  const [values, setValues] = useState(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [phase, setPhase] = useState<Phase>("form");
  const timer = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const errors = submitted ? validate(values) : {};
  const busy = phase === "email" || phase === "github";

  const start = (via: "email" | "github") => {
    setPhase(via);
    timer.current = window.setTimeout(() => setPhase("done"), 1100);
  };
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const found = validate(values);
    const firstInvalid = (Object.keys(EMPTY) as (keyof Values)[]).find((key) => found[key]);
    if (firstInvalid) form.current?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus();
    else start("email");
  };
  const field = (name: keyof Values) => ({
    name,
    value: values[name],
    error: errors[name] ?? null,
    disabled: busy,
    autoComplete: "off",
    onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [name]: event.target.value })),
  });

  return (
    <div className="grid place-items-center rounded-(--ds-r-card) bg-(--ds-gray-2) px-4 py-8 sm:px-9 sm:py-12">
      <div className="ds-card ds-lift-1 grid w-full max-w-[340px] px-6 py-7">
        <AnimatePresence mode="popLayout" initial={false}>
          {phase === "done" ? (
            <motion.div key="done" role="status" className="flex min-h-[420px] flex-col items-center justify-center gap-3 text-center" {...POP}>
              <span className="grid size-16 place-items-center rounded-full bg-(--ds-solid) text-(--ds-on-solid)">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <motion.path d="M5 12L10 17L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT }} />
                </svg>
              </span>
              <h3 className="ds-h3 max-w-full break-words">You are all set{values.name.trim() && `, ${values.name.trim().split(/\s+/)[0]}`}</h3>
              <p className="ds-sm text-(--ds-gray-11)">This is a demo form, so nothing was sent or stored.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setValues(EMPTY);
                  setSubmitted(false);
                  setPhase("form");
                }}
              >
                Start over
              </Button>
            </motion.div>
          ) : (
            <motion.form key="form" ref={form} noValidate className="flex flex-col gap-3.5" onSubmit={onSubmit} {...POP}>
              <h3 className="ds-h2 text-center">Sign up</h3>
              <TextField label="Full name" placeholder="Enter your name" {...field("name")} />
              <TextField label="Email" type="email" placeholder="Enter your email address" {...field("email")} />
              <PasswordField label="Password" placeholder="Enter your password" {...field("password")} />
              <Button type="submit" className="mt-[18px] w-full" aria-busy={phase === "email"} disabled={phase === "github"}>
                <Swap id={phase === "email" ? "busy" : "idle"} y={8}>
                  {phase === "email" ? <><Spinner size={18} />Creating account</> : "Create account"}
                </Swap>
              </Button>
              <div className="flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-(--ds-gray-5)" />
                <span className="ds-cap text-(--ds-gray-11)">OR</span>
                <span className="h-px flex-1 bg-(--ds-gray-5)" />
              </div>
              <Button variant="outline" className="w-full" aria-busy={phase === "github"} disabled={phase === "email"} onClick={() => start("github")}>
                <Swap id={phase === "github" ? "busy" : "idle"} y={8}>
                  {phase === "github" ? <><Spinner size={18} />Connecting</> : <><Icon name="github" size={18} />Continue with GitHub</>}
                </Swap>
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
