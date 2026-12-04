"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Scale } from "@/lib/design-system/scales";
import { Button } from "../ui/Button";
import { Tooltip } from "../ui/Bits";
import { Icon } from "../ui/Icon";
import { POP } from "../ui/motion";
import { Swap } from "../ui/Swap";
import { useTheme } from "./ThemeProvider";
import { useCopy } from "./useCopy";

const GROUPS = [
  { label: "Backgrounds", span: 2 },
  { label: "Interactive components", span: 3 },
  { label: "Borders and separators", span: 3 },
  { label: "Solid colors", span: 2 },
  { label: "Accessible text", span: 2 },
];
const COLUMNS = { gridTemplateColumns: "repeat(12, minmax(0, 1fr))" };

type ScaleRowProps = { name: "accent" | "gray"; scale: Scale; copied: string | null; onCopy: (hex: string, id: string) => void };

function ScaleRow({ name, scale, copied, onCopy }: ScaleRowProps) {
  return (
    <div className="grid gap-[2px] sm:gap-1" style={COLUMNS}>
      {scale.map((hex, index) => {
        const id = `${name}-${index + 1}`;
        const isCopied = copied === id;
        return (
          <Tooltip key={id} label={isCopied ? "Copied" : hex.toUpperCase()}>
            <button
              type="button"
              aria-label={`Copy ${name} ${index + 1}, ${hex.toUpperCase()}`}
              className="grid h-11 w-full place-items-center rounded-[calc(6px*var(--ds-r))] transition-transform duration-200 ease-(--ds-out) hover:z-10 hover:scale-[1.06] active:scale-[0.97] sm:h-16"
              style={{ background: `var(--ds-${id})`, color: index < 8 ? "var(--ds-gray-12)" : "var(--ds-bg)" }}
              onClick={() => onCopy(hex, id)}
            >
              <Icon
                name="check"
                size={18}
                style={{
                  opacity: isCopied ? 1 : 0, transform: isCopied ? "none" : "scale(.5)", filter: isCopied ? "none" : "blur(4px)",
                  transition: "opacity 180ms ease, transform 220ms var(--ds-out), filter 180ms ease",
                }}
              />
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}

export function PaletteScale() {
  const { resolved, isDefault, reset } = useTheme();
  const { state, copy } = useCopy();
  const copied = state?.ok ? state.id : null;

  return (
    <section aria-label="Palette" data-ds-blur="" className="flex flex-col">
      <div aria-hidden="true" className="grid gap-[2px] sm:gap-1" style={COLUMNS}>
        {GROUPS.map((group) => (
          <span
            key={group.label}
            className="ds-cap hidden border-b border-(--ds-gray-6) pb-2.5 text-center text-(--ds-gray-11) md:block lg:text-[14px] lg:leading-[1.45]"
            style={{ gridColumn: `span ${group.span}` }}
          >
            {group.label}
          </span>
        ))}
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} className="ds-cap pb-1.5 pt-2.5 text-center text-(--ds-gray-11)">{index + 1}</span>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <ScaleRow name="accent" scale={resolved.accent} copied={copied} onCopy={copy} />
        <ScaleRow name="gray" scale={resolved.gray} copied={copied} onCopy={copy} />
      </div>
      <div className="flex min-h-[46px] flex-wrap items-center gap-x-6 gap-y-1 pt-2.5">
        {resolved.checks.map((check) => (
          <span key={check.label} className="ds-sm inline-flex gap-1.5 text-(--ds-gray-11)">
            {check.label}
            <Swap id={`${check.ratio.toFixed(2)}${check.level}`}>
              {check.ratio.toFixed(2)}:1 {check.level}{check.level === "Fail" ? "" : " pass"}
            </Swap>
          </span>
        ))}
        <AnimatePresence>
          {!isDefault && (
            <motion.span className="ml-auto" {...POP}>
              <Button variant="ghost" size="xs" onClick={reset}><Icon name="refresh" size={16} />Reset theme</Button>
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <span className="sr-only" aria-live="polite">{copied && "Colour copied"}</span>
    </section>
  );
}
