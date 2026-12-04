"use client";

import { withAppearance } from "@/lib/design-system/theme";
import type { Appearance } from "@/lib/design-system/scales";
import { Segmented } from "../ui/Segmented";
import { useTheme } from "./ThemeProvider";

const APPEARANCES: { value: Appearance; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function ThemeHero() {
  const { theme, update } = useTheme();
  return (
    <section className="bg-(--ds-gray-2) px-5 pb-8 pt-14">
      <div data-ds-blur="" className="mx-auto flex flex-col items-center gap-3 text-center">
        <h1 className="ds-display">Create a custom palette</h1>
        <p className="ds-lg mb-5 max-w-[560px] text-(--ds-gray-11)">
          Pick an accent, a gray and a font. Every component below re-skins live, and the tokens are ready to copy.
        </p>
        <Segmented
          label="Appearance"
          value={theme.appearance}
          options={APPEARANCES}
          onChange={(appearance) => update((current) => withAppearance(current, appearance))}
        />
      </div>
    </section>
  );
}
