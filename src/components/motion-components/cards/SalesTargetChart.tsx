"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

export type SalesRange = "day" | "month" | "year";

export interface SalesPeriod {
  /** Short axis label, e.g. "Jul". */
  label: string;
  target: number;
  sales: number;
}

export interface SalesTargetChartProps {
  /** Card heading. */
  title?: string;
  /** Range selected on first render. */
  defaultRange?: SalesRange;
  /** Periods per range, oldest first. The last one is selected after every range change. */
  data?: Record<SalesRange, SalesPeriod[]>;
  /** ISO 4217 code used to format amounts. */
  currency?: string;
  /** Sales colour. The bar's lighter top and darker side are mixed from it. */
  color?: string;
  onRangeChange?: (range: SalesRange) => void;
  onPeriodChange?: (period: SalesPeriod, range: SalesRange) => void;
  className?: string;
}

const RANGES: { id: SalesRange; label: string; unit: string }[] = [
  { id: "day", label: "Day", unit: "hour" },
  { id: "month", label: "Month", unit: "day" },
  { id: "year", label: "Year", unit: "month" },
];

export const DEFAULT_SALES_DATA: Record<SalesRange, SalesPeriod[]> = {
  day: [
    { label: "9am", target: 12, sales: 10.8 },
    { label: "10am", target: 15, sales: 15.9 },
    { label: "11am", target: 19, sales: 18.25 },
    { label: "12pm", target: 17, sales: 14.6 },
    { label: "1pm", target: 16, sales: 16.4 },
    { label: "2pm", target: 18, sales: 17.1 },
    { label: "3pm", target: 14, sales: 12.35 },
    { label: "4pm", target: 15, sales: 6.9 },
  ],
  month: [
    { label: "Thu", target: 118, sales: 121.4 },
    { label: "Fri", target: 132, sales: 127.85 },
    { label: "Sat", target: 141, sales: 149.2 },
    { label: "Sun", target: 104, sales: 96.3 },
    { label: "Mon", target: 112, sales: 108.75 },
    { label: "Tue", target: 121, sales: 117.6 },
    { label: "Wed", target: 126, sales: 131.05 },
    { label: "Thu", target: 124, sales: 58.2 },
  ],
  year: [
    { label: "Dec", target: 3200, sales: 3412.8 },
    { label: "Jan", target: 2800, sales: 2651.4 },
    { label: "Feb", target: 3000, sales: 2874.1 },
    { label: "Mar", target: 3400, sales: 3205.6 },
    { label: "Apr", target: 3600, sales: 3688.9 },
    { label: "May", target: 3500, sales: 3129.3 },
    { label: "Jun", target: 3800, sales: 3560.2 },
    { label: "Jul", target: 3700, sales: 1426.5 },
  ],
};

const DEFAULT_COLOR = "#447AF6";
const FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const INK = "#111111";
const MUTED = "#858585";
const WIRE = "#C5C5C5";
const LID = "color-mix(in srgb, var(--stc-color) 55%, white)";
const SIDE = "color-mix(in srgb, var(--stc-color) 82%, black)";
const FOOT = "color-mix(in srgb, var(--stc-color) 85%, white)";

// Bar geometry, measured from the reference at 400px wide.
const CHART_H = 160;
const BASE = CHART_H - 1.5; // centre of the bottom edge's 1px stroke
const LABEL_GAP = 11;
const LABEL_H = 20;
const GAP_RATIO = 19 / 52; // space between bars, as a share of one bar (front + side)
const FRONT_RATIO = 0.75; // the front face's share of a bar; the side face takes the rest
const DEPTH_SLOPE = 8 / 13; // the back edge rises this much per pixel it moves right

const GROW = { type: "spring", stiffness: 170, damping: 21, mass: 1 } as const;
const POUR = { type: "spring", stiffness: 240, damping: 26, mass: 1 } as const;
const PILL = { type: "spring", stiffness: 420, damping: 34, mass: 1 } as const;
const COUNT = { duration: 0.55, ease: [0.23, 1, 0.32, 1] } as const;

const formatters = new Map<string, Intl.NumberFormat>();

function money(value: number, currency: string, digits: number): string {
  const key = `${currency}:${digits}`;
  let format = formatters.get(key);
  if (!format) {
    const digitsOnly = { minimumFractionDigits: digits, maximumFractionDigits: digits };
    try {
      format = new Intl.NumberFormat("en-US", { style: "currency", currency, ...digitsOnly });
    } catch {
      format = new Intl.NumberFormat("en-US", digitsOnly);
    }
    formatters.set(key, format);
  }
  return format.format(value);
}

/** Whole units once amounts reach three digits, cents below that. */
const legendDigits = (value: number) => (Math.abs(value) >= 100 ? 0 : 2);
const percentOf = (period?: SalesPeriod) =>
  period && period.target > 0 ? Math.round((period.sales / period.target) * 100) : 0;
const round2 = (value: number) => Math.round(value * 100) / 100;

function nextIndex(key: string, index: number, count: number): number | null {
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % count;
  if (key === "ArrowLeft" || key === "ArrowUp") return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

function layoutBars(width: number, count: number) {
  const bar = width / (count + Math.max(0, count - 1) * GAP_RATIO);
  const pitch = bar * (1 + GAP_RATIO);
  const front = Math.max(4, Math.round(bar * FRONT_RATIO));
  const dx = Math.max(2, Math.round(bar - front));
  const dy = Math.max(1, Math.round(dx * DEPTH_SLOPE));
  const half = (pitch - bar) / 2;
  const columns = Array.from({ length: count }, (_, i) => {
    const hitLeft = Math.max(0, i * pitch - half);
    return {
      left: Math.round(i * pitch) + 0.5,
      hitLeft,
      hitWidth: Math.min(width, i * pitch + bar + half) - hitLeft,
    };
  });
  return { front, dx, dy, maxHeight: BASE - dy - 2, columns };
}

function Tween({ value, format, reduced }: { value: number; format: (value: number) => string; reduced: boolean }) {
  const current = useMotionValue(value);
  const text = useTransform(current, format);
  useEffect(() => {
    if (reduced) {
      current.set(value);
      return;
    }
    const controls = animate(current, value, COUNT);
    return () => controls.stop();
  }, [current, value, reduced]);
  return <motion.span>{text}</motion.span>;
}

type BarProps = {
  left: number;
  front: number;
  dx: number;
  dy: number;
  height: number;
  fill: number;
  delay: number;
  reduced: boolean;
  gradient: string;
};

/** One fake-3D box: a dashed wireframe for the target and a solid block for sales. */
function Bar({ left, front, dx, dy, height, fill, delay, reduced, gradient }: BarProps) {
  const outline = useMotionValue(0);
  const level = useMotionValue(0);

  useEffect(() => {
    if (reduced) {
      outline.set(height);
      return;
    }
    const controls = animate(outline, height, { ...GROW, delay });
    return () => controls.stop();
  }, [outline, height, delay, reduced]);

  useEffect(() => {
    if (reduced) {
      level.set(fill);
      return;
    }
    // While the outline is still moving, wait so the sales block pours into its new box.
    const wait = fill > level.get() && outline.isAnimating() ? delay + 0.22 : 0;
    const controls = animate(level, fill, { ...POUR, delay: wait });
    return () => controls.stop();
  }, [level, outline, fill, delay, reduced]);

  const right = left + front;
  const wire = useTransform(outline, (h) => {
    const top = round2(BASE - h);
    const back = round2(top - dy);
    return (
      `M${left} ${BASE}V${top}H${right}V${BASE}Z` +
      `M${left} ${top}L${left + dx} ${back}H${right + dx}L${right} ${top}` +
      `M${right + dx} ${back}V${BASE - dy}L${right} ${BASE}`
    );
  });

  // The solid block sits on whole pixels, half a pixel outside the stroke centres, so it hides them.
  const x0 = left - 0.5;
  const x1 = right + 0.5;
  const floor = BASE + 0.5;
  const face = useTransform(level, (h) => `M${x0} ${round2(floor - h)}H${x1}V${floor}H${x0}Z`);
  const lid = useTransform(level, (h) => {
    const top = round2(floor - h);
    return `M${x0} ${top}L${x0 + dx} ${round2(top - dy)}H${x1 + dx}L${x1} ${top}Z`;
  });
  const side = useTransform(level, (h) => {
    const top = round2(floor - h);
    return `M${x1} ${top}L${x1 + dx} ${round2(top - dy)}V${floor - dy}L${x1} ${floor}Z`;
  });
  const wireOpacity = useTransform(outline, [0, 6], [0, 1]);
  const fillOpacity = useTransform(level, [0, 3], [0, 1]);

  return (
    <g>
      <motion.path
        d={wire}
        style={{ opacity: wireOpacity }}
        fill="none"
        stroke={WIRE}
        strokeWidth={1}
        strokeDasharray="3.5 3"
      />
      <motion.g style={{ opacity: fillOpacity }}>
        <motion.path d={face} fill={`url(#${gradient})`} />
        <motion.path d={lid} style={{ fill: LID }} />
        <motion.path d={side} style={{ fill: SIDE }} />
      </motion.g>
    </g>
  );
}

function TargetIcon() {
  return (
    <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" className="shrink-0">
      <circle cx="6" cy="6" r="5.25" fill="none" stroke={WIRE} strokeWidth="1.5" strokeDasharray="2.3 1.8" />
    </svg>
  );
}

function SalesIcon() {
  return (
    <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" className="shrink-0">
      <circle cx="6" cy="6" r="4.75" fill="white" strokeWidth="2.5" style={{ stroke: "var(--stc-color)" }} />
    </svg>
  );
}

const lastIndex = (periods?: SalesPeriod[]) => Math.max(0, (periods?.length ?? 1) - 1);

/**
 * A sales-against-target card. Each period is a dashed fake-3D box sized to its target; the
 * selected period fills with a solid block sized to its sales. Hover or arrow through the bars to
 * inspect them, and switch between Day, Month and Year.
 */
export function SalesTargetChart({
  title = "Average sales",
  defaultRange = "year",
  data = DEFAULT_SALES_DATA,
  currency = "USD",
  color = DEFAULT_COLOR,
  onRangeChange,
  onPeriodChange,
  className,
}: SalesTargetChartProps) {
  const reduced = useReducedMotion() ?? false;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const titleId = `${uid}-title`;
  const gradient = `${uid}-sales`;

  const [range, setRange] = useState<SalesRange>(defaultRange);
  const [selected, setSelected] = useState(() => lastIndex(data[defaultRange]));
  const [hovered, setHovered] = useState<number | null>(null);

  // The playground can change defaultRange on a mounted card: treat it like picking that range.
  const [shownDefault, setShownDefault] = useState(defaultRange);
  if (shownDefault !== defaultRange) {
    setShownDefault(defaultRange);
    setRange(defaultRange);
    setSelected(lastIndex(data[defaultRange]));
    setHovered(null);
  }

  const periods = data[range] ?? [];
  const current = Math.min(selected, lastIndex(periods));
  const active = hovered !== null && hovered < periods.length ? hovered : current;
  const period = periods[active];
  const rangeIndex = RANGES.findIndex((item) => item.id === range);
  const unit = RANGES[rangeIndex]?.unit ?? "period";
  const tint = typeof CSS !== "undefined" && !CSS.supports("color", color) ? DEFAULT_COLOR : color;

  const chartRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(356);
  useLayoutEffect(() => {
    const node = chartRef.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const trackRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ x: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const tab = tabRefs.current[rangeIndex];
      if (tab) setPill({ x: tab.offsetLeft, width: tab.offsetWidth });
    };
    measure();
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [rangeIndex]);

  const barRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const chooseRange = (next: SalesRange) => {
    if (next === range) return;
    setRange(next);
    setSelected(lastIndex(data[next]));
    setHovered(null);
    onRangeChange?.(next);
  };

  const choosePeriod = (index: number) => {
    setSelected(index);
    const picked = periods[index];
    if (picked) onPeriodChange?.(picked, range);
  };

  const onRangeKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const next = nextIndex(event.key, rangeIndex, RANGES.length);
    if (next === null) return;
    event.preventDefault();
    chooseRange(RANGES[next].id);
    tabRefs.current[next]?.focus();
  };

  const onBarKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = nextIndex(event.key, index, periods.length);
    if (next === null) return;
    event.preventDefault();
    setHovered(null);
    choosePeriod(next);
    barRefs.current[next]?.focus();
  };

  const layout = layoutBars(width, periods.length);
  const peak = Math.max(1, ...periods.flatMap((item) => [item.target, item.sales]));
  const toHeight = (value: number) => Math.max(0, Math.round((value / peak) * layout.maxHeight));

  return (
    <section
      aria-labelledby={titleId}
      className={`@container w-full max-w-[400px] rounded-[22px] bg-white px-[22px] pb-[18px] pt-[22px] antialiased ${className ?? ""}`}
      style={{ "--stc-color": tint, fontFamily: FONT, color: INK } as CSSProperties}
    >
      <div className="flex h-[30px] items-center justify-between gap-3">
        <h3 id={titleId} className="min-w-0 truncate text-[18px] font-medium @max-[316px]:text-[16px] leading-[30px] tracking-[-0.01em]">
          {title}
        </h3>
        <div
          ref={trackRef}
          role="radiogroup"
          aria-label="Range"
          className="relative flex h-[30px] shrink-0 items-center rounded-full bg-[#F1F1F1] p-[3px]"
        >
          {pill && (
            <motion.span
              aria-hidden
              className="absolute bottom-[3px] left-0 top-[3px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.05)]"
              initial={false}
              animate={{ x: pill.x, width: pill.width }}
              transition={reduced ? { duration: 0 } : PILL}
            />
          )}
          {RANGES.map((item, i) => {
            const on = item.id === range;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[i] = node;
                }}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => chooseRange(item.id)}
                onKeyDown={onRangeKey}
                className="relative z-10 h-6 cursor-pointer rounded-full px-[11px] text-[14px] leading-6 @max-[316px]:px-[7px] @max-[316px]:text-[13px] outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--stc-color)]"
                style={{ color: on ? INK : MUTED }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-[17px] text-[32px] font-medium leading-[32px] tracking-[-0.02em] tabular-nums">
        <Tween value={period?.sales ?? 0} format={(value) => money(value, currency, 2)} reduced={reduced} />
      </p>

      <div ref={chartRef} className="relative mt-[47px]" style={{ height: CHART_H + LABEL_GAP + LABEL_H }}>
        <svg aria-hidden width={width} height={CHART_H} className="absolute left-0 top-0 overflow-visible">
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--stc-color)" }} />
              <stop offset="1" style={{ stopColor: FOOT }} />
            </linearGradient>
          </defs>
          {periods.map((item, i) => (
            <Bar
              key={i}
              left={layout.columns[i].left}
              front={layout.front}
              dx={layout.dx}
              dy={layout.dy}
              height={toHeight(item.target)}
              fill={i === active ? toHeight(item.sales) : 0}
              delay={i * 0.035}
              reduced={reduced}
              gradient={gradient}
            />
          ))}
        </svg>

        <div
          role="radiogroup"
          aria-label={`${title} by ${unit}`}
          className="absolute inset-0"
          onPointerLeave={() => setHovered(null)}
        >
          {periods.map((item, i) => {
            const column = layout.columns[i];
            const on = i === active;
            return (
              <button
                key={i}
                ref={(node) => {
                  barRefs.current[i] = node;
                }}
                type="button"
                role="radio"
                aria-checked={i === current}
                aria-label={`${item.label}: ${money(item.sales, currency, 2)} of ${money(item.target, currency, legendDigits(item.target))} target, ${percentOf(item)}%`}
                tabIndex={i === current ? 0 : -1}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHovered(i);
                }}
                onClick={() => choosePeriod(i)}
                onKeyDown={(event) => onBarKey(event, i)}
                className="absolute bottom-0 top-0 cursor-pointer rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--stc-color)]"
                style={{ left: column.hitLeft, width: column.hitWidth }}
              >
                <span
                  className="absolute bottom-0 flex items-center justify-center whitespace-nowrap"
                  style={{ left: column.left - 0.5 - column.hitLeft, width: layout.front + 1, height: LABEL_H }}
                >
                  <motion.span
                    key={`${range}-${item.label}`}
                    initial={reduced ? false : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.03 }}
                    className={`text-[14px] leading-5 transition-colors duration-200 ${on ? "font-semibold" : "font-normal"}`}
                    style={{ color: on ? INK : MUTED }}
                  >
                    {item.label}
                  </motion.span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-[24px] flex min-h-[23px] flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[14px] leading-5 @max-[316px]:gap-x-3 @max-[316px]:text-[13px]">
        <div className="flex flex-wrap items-center gap-x-[19px] gap-y-1 @max-[316px]:gap-x-3">
          <span className="flex items-center">
            <TargetIcon />
            <span className="ml-[7px] @max-[316px]:ml-1" style={{ color: MUTED }}>
              Target
            </span>
            <span className="ml-2 font-medium tabular-nums @max-[316px]:ml-1.5">
              <Tween
                value={period?.target ?? 0}
                format={(value) => money(value, currency, legendDigits(period?.target ?? 0))}
                reduced={reduced}
              />
            </span>
          </span>
          <span className="flex items-center">
            <SalesIcon />
            <span className="ml-[7px] @max-[316px]:ml-1" style={{ color: MUTED }}>
              Sales
            </span>
            <span className="ml-2 font-medium tabular-nums @max-[316px]:ml-1.5">
              <Tween
                value={period?.sales ?? 0}
                format={(value) => money(value, currency, legendDigits(period?.sales ?? 0))}
                reduced={reduced}
              />
            </span>
          </span>
        </div>
        <span className="flex h-[23px] items-center rounded-full bg-[#F1F1F1] px-[9px] font-medium tabular-nums @max-[316px]:px-[7px]">
          <Tween value={percentOf(period)} format={(value) => `${Math.round(value)}%`} reduced={reduced} />
        </span>
      </div>
    </section>
  );
}

export default SalesTargetChart;
