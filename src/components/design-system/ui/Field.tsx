"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/utils";
import { Collapse } from "./Collapse";
import { IconButton } from "./Button";
import { Icon } from "./Icon";
import { Swap } from "./Swap";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  lead?: ReactNode;
  trail?: ReactNode;
  hint?: ReactNode;
  error?: string | null;
  tone?: "outline" | "filled";
  boxClassName?: string;
  ref?: Ref<HTMLInputElement>;
};

export function TextField({
  label, lead, trail, hint, error, tone = "outline", className, boxClassName, id, ...input
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const note = error ?? hint;
  return (
    <div className={cn("flex flex-col", className)}>
      {label && <label htmlFor={inputId} className="ds-label mb-1.5">{label}</label>}
      <div className={cn("ds-field", boxClassName)} data-tone={tone} data-invalid={Boolean(error)}>
        {lead}
        <input
          id={inputId}
          className="ds-input"
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${inputId}-note` : undefined}
          {...input}
        />
        {trail}
      </div>
      {(error !== undefined || hint) && (
        <Collapse open={Boolean(note)}>
          <FieldNote id={`${inputId}-note`} error={error}>{hint}</FieldNote>
        </Collapse>
      )}
    </div>
  );
}

/** Errors read without colour: a heavier border, an icon and the words. */
export function FieldNote({ id, error, children }: { id?: string; error?: string | null; children?: ReactNode }) {
  return (
    <p id={id} aria-live="polite" className={cn("ds-cap pt-1.5", error ? "text-(--ds-gray-12)" : "text-(--ds-gray-11)")}>
      {error ? (
        <span className="flex items-center gap-1.5"><Icon name="warning" size={14} />{error}</span>
      ) : children}
    </p>
  );
}

export function PasswordField({ lead, ...props }: Omit<TextFieldProps, "type" | "trail">) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      lead={lead}
      type={visible ? "text" : "password"}
      trail={
        <IconButton
          icon="eye"
          label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          size={32}
          className="-mr-2 text-(--ds-gray-11)"
          onClick={() => setVisible(!visible)}
        >
          <Swap id={visible ? "on" : "off"}>
            <span className="relative grid">
              <Icon name="eye" size={18} />
              {visible && <span className="absolute left-1/2 top-1/2 h-[1.7px] w-5 -translate-x-1/2 -rotate-45 rounded-full bg-current" />}
            </span>
          </Swap>
        </IconButton>
      }
    />
  );
}
