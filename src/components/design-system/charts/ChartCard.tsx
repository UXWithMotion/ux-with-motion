import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ChartCardProps = { title: string; value?: string; aside: ReactNode; children: ReactNode; className?: string };

export function ChartCard({ title, value, aside, children, className }: ChartCardProps) {
  return (
    <figure className={cn("ds-card flex min-w-0 flex-col gap-[18px] p-5", className)}>
      <figcaption className="flex items-end justify-between gap-3">
        <span className="flex flex-col gap-0.5">
          <span className="ds-sm text-(--ds-gray-11)">{title}</span>
          {value && <span className="ds-h2">{value}</span>}
        </span>
        <span className={cn("ds-cap text-right text-(--ds-gray-11)", value && "pb-1")}>{aside}</span>
      </figcaption>
      {children}
    </figure>
  );
}
