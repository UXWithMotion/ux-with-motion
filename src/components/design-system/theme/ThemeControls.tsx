"use client";

import { useRef, useState, type CSSProperties } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { ACCENT_PRESETS, GRAY_PRESETS } from "@/lib/design-system/scales";
import { FONTS, fontStack, RADII, withBackground } from "@/lib/design-system/theme";
import { Segmented } from "../ui/Segmented";
import { Select } from "../ui/Select";
import { Swap } from "../ui/Swap";
import { Switch } from "../ui/Toggles";
import { ColorField } from "./ColorField";
import { CopyTokens } from "./CopyTokens";
import { useTheme } from "./ThemeProvider";

const toPreset = ({ name, seed }: { name: string; seed: string }) => ({ name, value: seed });
const ACCENTS = ACCENT_PRESETS.map(toPreset);
const GRAYS = [...GRAY_PRESETS.map(toPreset), { name: "Slate", value: "#80838d" }, { name: "Sand", value: "#8d8d86" }, { name: "Mauve", value: "#8e8c99" }, { name: "Sage", value: "#868e8b" }];
const BACKGROUNDS = [
  { name: "White", value: "#ffffff" },
  { name: "Platinum", value: "#fbfcfd" },
  { name: "Cream", value: "#fdf8ef" },
  { name: "Ink", value: "#111113" },
  { name: "Midnight", value: "#0d1220" },
  { name: "Black", value: "#000000" },
];
const FONT_OPTIONS = FONTS.map(({ id, label }) => ({ value: id, label, style: { fontFamily: fontStack(id), fontSize: 16 } }));
const RADIUS_OPTIONS = RADII.map(({ id, label }) => ({ value: id, label }));

const NAV_HEIGHT = 65;
const TUCK = 16;

export function ThemeControls() {
  const { theme, update, setFont } = useTheme();
  const bar = useRef<HTMLDivElement>(null);
  const [navVisible, setNavVisible] = useState(true);
  const { scrollY } = useScroll();

  // The site header hides on the way down and returns on the way up; sit right under it either way.
  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (latest > previous && latest > 80) setNavVisible(false);
    else if (latest < previous) setNavVisible(true);
    const node = bar.current;
    if (node) node.dataset.pinned = String(node.getBoundingClientRect().top <= NAV_HEIGHT - TUCK + 1);
  });

  return (
    <div
      ref={bar}
      className="ds-bar pb-4 pt-7"
      style={{ "--bar-top": `${(navVisible ? NAV_HEIGHT : 0) - TUCK}px` } as CSSProperties}
    >
      <span aria-hidden="true" className="ds-bar-glass" />
      <div data-ds-blur="" className="relative grid grid-cols-2 items-end gap-x-4 gap-y-4 md:grid-cols-6 xl:flex xl:gap-[18px]">
        <ColorField
          label="Accent"
          className="md:col-span-2 xl:flex-1"
          value={theme.accent}
          presets={ACCENTS}
          onChange={(accent, mode) => update((current) => ({ ...current, accent, accentOnComponents: true }), mode)}
        >
          <div className="flex items-center justify-between gap-3 border-t border-(--ds-gray-5) pt-3">
            <span className="ds-label">Apply to components</span>
            <Switch
              label="Apply the accent to components"
              checked={theme.accentOnComponents}
              onChange={(accentOnComponents) => update((current) => ({ ...current, accentOnComponents }))}
            />
          </div>
        </ColorField>
        <ColorField
          label="Gray"
          className="md:col-span-2 xl:flex-1"
          value={theme.gray}
          presets={GRAYS}
          onChange={(gray, mode) => update((current) => ({ ...current, gray }), mode)}
        />
        <ColorField
          label="Background"
          className="md:col-span-2 xl:flex-1"
          value={theme.background}
          presets={BACKGROUNDS}
          onChange={(background, mode) => update((current) => withBackground(current, background), mode)}
        />
        <div className="flex min-w-0 flex-col gap-1.5 md:col-span-2 xl:w-[220px]">
          <span aria-hidden="true" className="ds-label py-px">Primary font</span>
          <Select
            label="Primary font"
            value={theme.font}
            options={FONT_OPTIONS}
            onChange={setFont}
            renderValue={(option) => (
              <Swap id={option.value} className="ds-body min-w-0"><span className="truncate">{option.label}</span></Swap>
            )}
          />
        </div>
        <div className="col-span-2 flex flex-col gap-1.5 md:col-span-3 xl:w-auto">
          <span aria-hidden="true" className="ds-sm text-(--ds-gray-11)">Radius</span>
          <Segmented
            label="Radius"
            value={theme.radius}
            options={RADIUS_OPTIONS}
            onChange={(radius) => update((current) => ({ ...current, radius }))}
            className="rounded-[calc(12px*var(--ds-r))]"
            segmentClassName="max-sm:px-2 h-[38px]"
          />
        </div>
        <div className="col-span-2 md:col-span-1 xl:w-auto"><CopyTokens /></div>
      </div>
    </div>
  );
}
