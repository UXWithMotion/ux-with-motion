"use client";

import { exportTokens, type ExportFormat } from "@/lib/design-system/theme";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Menu } from "../ui/Menu";
import { Swap } from "../ui/Swap";
import { useTheme } from "./ThemeProvider";
import { useCopy } from "./useCopy";

const FORMATS: { id: ExportFormat; label: string; hint: string }[] = [
  { id: "css", label: "CSS variables", hint: ":root" },
  { id: "tailwind", label: "Tailwind v4", hint: "@theme" },
  { id: "json", label: "JSON tokens", hint: ".json" },
];

export function CopyTokens() {
  const { theme, resolved } = useTheme();
  const { state, copy } = useCopy(1800);
  const status = state ? (state.ok ? "copied" : "failed") : "idle";
  return (
    <Menu
      label="Copy tokens as"
      align="end"
      items={FORMATS.map((format) => ({
        ...format,
        onSelect: () => copy(exportTokens(format.id, theme, resolved), format.id),
      }))}
      trigger={(props, open) => (
        <>
        <Button {...props} className="min-w-[109px] max-sm:w-full">
          <Swap id={status} y={8}>
            {status === "idle" && (
              <span className="inline-flex items-center gap-2">
                Copy
                <Icon
                  name="chevron-down"
                  size={18}
                  style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform 220ms var(--ds-out)" }}
                />
              </span>
            )}
            {status === "copied" && <span className="inline-flex items-center gap-1.5"><Icon name="check" size={18} />Copied</span>}
            {status === "failed" && <span>Blocked</span>}
          </Swap>
        </Button>
        <span className="sr-only" aria-live="polite">
          {status === "copied" && "Tokens copied to the clipboard"}
          {status === "failed" && "The browser blocked clipboard access"}
        </span>
        </>
      )}
    />
  );
}
