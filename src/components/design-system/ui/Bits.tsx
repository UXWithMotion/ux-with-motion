import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";
import { Reveal } from "./Reveal";

/** Section shell: hairline, title, one line of context, then the components. */
export function Band({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6 border-t border-(--ds-gray-5) pt-12">
      <Reveal className="flex flex-col gap-1.5">
        <h2 id={id} className="ds-h2 scroll-mt-44">{title}</h2>
        <p className="ds-sm text-(--ds-gray-11)">{intro}</p>
      </Reveal>
      {children}
    </section>
  );
}

const AVATAR_TONES = {
  solid: "bg-(--ds-solid) text-(--ds-on-solid)",
  mid: "bg-(--ds-gray-10) text-(--ds-bg)",
  soft: "bg-(--ds-gray-4) text-(--ds-gray-12)",
} as const;

type AvatarProps = { children: ReactNode; size?: 44 | 32 | 28; tone?: keyof typeof AVATAR_TONES; className?: string };

export function Avatar({ children, size = 44, tone = "solid", className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("grid shrink-0 place-items-center rounded-full", size === 44 ? "ds-label" : "text-[11px] font-medium leading-none", AVATAR_TONES[tone], className)}
      style={{ width: size, height: size }}
    >
      {children}
    </span>
  );
}

const PILL_TONES = {
  solid: "bg-(--ds-solid) text-(--ds-on-solid)",
  soft: "bg-(--ds-soft) text-(--ds-on-soft)",
  outline: "shadow-[inset_0_0_0_1px_var(--ds-gray-6)] text-(--ds-gray-12)",
  strong: "shadow-[inset_0_0_0_1.5px_var(--ds-gray-12)] text-(--ds-gray-12)",
  quiet: "shadow-[inset_0_0_0_1px_var(--ds-gray-6)] text-(--ds-gray-11)",
} as const;

type PillProps = { children: ReactNode; tone: keyof typeof PILL_TONES; icon?: IconName; className?: string };

export function Pill({ children, tone, icon, className }: PillProps) {
  return (
    <span className={cn("ds-cap inline-flex w-max items-center gap-1.5 whitespace-nowrap rounded-(--ds-r-pill) px-2.5 py-1 font-medium", PILL_TONES[tone], className)}>
      {icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  );
}

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="ds-tip">
      {children}
      <span data-tip="" aria-hidden="true">{label}</span>
    </span>
  );
}

export function Spinner({ size = 24, className }: { size?: number; className?: string }) {
  const stroke = size / 8;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" className={cn("ds-spin shrink-0", className)}>
      <circle cx={size / 2} cy={size / 2} r={(size - stroke) / 2} stroke="currentColor" strokeWidth={stroke} opacity="0.2" />
      <circle
        cx={size / 2} cy={size / 2} r={(size - stroke) / 2} stroke="currentColor" strokeWidth={stroke} strokeLinecap="round"
        pathLength={1} strokeDasharray="0.3 0.7"
      />
    </svg>
  );
}
