/**
 * AI Chat Sidebar — conversation history for a chat app.
 *
 * A 16px squircle panel with a 1px #d8dee9 hairline stroke and 12px padding,
 * built on the same spacing, type and motion as the Plugins Menu and AI
 * Composer. Date-grouped 40px threads (10px squircle rows) each fade their
 * own hover wash, and the active thread sits on a static #f1f3f6 fill. Live
 * search filters with position-only layout animation, hover-revealed pin and
 * delete actions (pinning lifts a thread into its own group), a solid "New
 * chat" button slides a fresh thread in at the top, and a collapse control
 * folds the panel down to a 64px icon rail. Every corner uses iOS-style 100%
 * corner smoothing; all colours are solid.
 */
"use client";

import React, { useEffect, useId, useLayoutEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import {
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  PinOff,
  Search,
  Sparkles,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

// ─── iOS continuous corners (Figma corner smoothing 100%) ───────────────────
// Same squircle geometry the rest of the library uses (ProductTypeDropdown,
// PdfActionCard), emitted in the path signature RoundedEdgePreviewWrapper can
// rescale. The element is clipped to the squircle; its border is an SVG
// stroke on the same path, because a CSS border would be cut at the corners.

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const toRad = (deg: number) => (deg * Math.PI) / 180;

function squirclePath(width: number, height: number, radius: number, inset = 0): string {
  const w = Math.max(1, width - inset * 2);
  const h = Math.max(1, height - inset * 2);
  const budget = Math.min(w, h) / 2;
  const r = Math.min(Math.max(radius - inset, 0), budget);
  const f = (n: number) => n.toFixed(3);

  if (r <= 0.15) {
    return `M ${f(inset)} ${f(inset)} L ${f(w + inset)} ${f(inset)} L ${f(w + inset)} ${f(h + inset)} L ${f(inset)} ${f(h + inset)} Z`;
  }

  const smoothing = Math.min(1, Math.max(0, budget / r - 1));
  const p = Math.min(2 * r, budget);
  const arcMeasure = 90 * (1 - smoothing);
  const arc = Math.sin(toRad(arcMeasure / 2)) * r * Math.SQRT2;
  const alpha = (90 - arcMeasure) / 2;
  const p3ToP4 = r * Math.tan(toRad(alpha / 2));
  const beta = 45 * smoothing;
  const c = p3ToP4 * Math.cos(toRad(beta));
  const d = c * Math.tan(toRad(beta));
  const b = (p - arc - c - d) / 3;
  const a = 2 * b;

  const [A, C, D, R, ARC] = [a, c, d, r, arc].map(f);
  const APB = f(a + b);
  const APBPC = f(a + b + c);
  const BPC = f(b + c);

  return (
    `M ${f(w - p + inset)} ${f(inset)} ` +
    `c ${A} 0 ${APB} 0 ${APBPC} ${D} ` +
    `a ${R} ${R} 0 0 1 ${ARC} ${ARC} ` +
    `c ${D} ${C} ${D} ${BPC} ${D} ${APBPC} ` +
    `L ${f(w + inset)} ${f(h - p + inset)} ` +
    `c 0 ${A} 0 ${APB} -${D} ${APBPC} ` +
    `a ${R} ${R} 0 0 1 -${ARC} ${ARC} ` +
    `c -${C} ${D} -${BPC} ${D} -${APBPC} ${D} ` +
    `L ${f(p + inset)} ${f(h + inset)} ` +
    `c -${A} 0 -${APB} 0 -${APBPC} -${D} ` +
    `a ${R} ${R} 0 0 1 -${ARC} -${ARC} ` +
    `c -${D} -${C} -${D} -${BPC} -${D} -${APBPC} ` +
    `L ${f(inset)} ${f(p + inset)} ` +
    `c 0 -${A} 0 -${APB} ${D} -${APBPC} ` +
    `a ${R} ${R} 0 0 1 ${ARC} -${ARC} ` +
    `c ${C} -${D} ${BPC} -${D} ${APBPC} -${D} Z`
  );
}

type SquircleBox = { w: number; h: number };

/**
 * Clips an element to a 100%-smoothed squircle that tracks its size.
 * ALWAYS destructure at the call site (the React Compiler lint rejects
 * reading other fields off an object whose field is used as a ref):
 *   const { ref: cardRef, box: cardBox, style: cardStyle } = useSquircle<HTMLDivElement>(16);
 *   <div ref={cardRef} style={{ ...cardStyle, ...rest }} className="relative">
 * borderRadius stays as the pre-measure fallback; the squircle always sits
 * inside it, so there is no flash of square corners.
 */
function useSquircle<T extends HTMLElement>(radius: number) {
  const [node, setNode] = useState<T | null>(null);
  const [box, setBox] = useState<SquircleBox>({ w: 0, h: 0 });

  useIsomorphicLayoutEffect(() => {
    if (!node) return;
    const measure = () => {
      const w = node.offsetWidth;
      const h = node.offsetHeight;
      setBox((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [node]);

  const ready = box.w > 0 && box.h > 0;
  const style: React.CSSProperties = {
    borderRadius: radius,
    clipPath: ready ? `path("${squirclePath(box.w, box.h, radius)}")` : undefined,
  };

  return { ref: setNode, box, style };
}

/**
 * The border of a squircle-clipped element, drawn on the same curve.
 * Colour it with Tailwind stroke utilities, e.g.
 * className="stroke-[#d8dee9] group-hover:stroke-[#b0b7c3] group-focus-visible:stroke-[#1f2123]".
 * The parent must be `relative`.
 */
function SquircleStroke({
  box,
  radius,
  width = 1,
  className,
}: {
  box: SquircleBox;
  radius: number;
  width?: number;
  className?: string;
}) {
  if (box.w <= 0 || box.h <= 0) return null;
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1] size-full overflow-visible"
      viewBox={`0 0 ${box.w} ${box.h}`}
      fill="none"
    >
      <path
        d={squirclePath(box.w, box.h, radius, width / 2)}
        strokeWidth={width}
        className={cn("transition-[stroke] duration-200", className)}
      />
    </svg>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────

export type AiThreadGroup = "Today" | "Yesterday" | "Previous 7 days" | "Older";

export interface AiThread {
  id: string;
  title: string;
  group: AiThreadGroup;
  pinned?: boolean;
}

export interface AiChatSidebarProps {
  threads?: AiThread[];
  /** Id of the initially active thread. */
  defaultActiveId?: string;
  /** Start folded to the icon rail. */
  defaultCollapsed?: boolean;
  appName?: string;
  userName?: string;
  plan?: string;
  onSelect?: (thread: AiThread) => void;
  onNewChat?: () => void;
  className?: string;
}

const DEFAULT_THREADS: AiThread[] = [
  { id: "t1", title: "Spring presets for modals", group: "Today", pinned: true },
  { id: "t2", title: "Refactor the pricing table", group: "Today" },
  { id: "t3", title: "Onboarding email copy", group: "Today" },
  { id: "t4", title: "Kyoto weekend itinerary", group: "Yesterday" },
  { id: "t5", title: "Explain React Server Components", group: "Yesterday" },
  { id: "t6", title: "SQL index for slow query", group: "Previous 7 days" },
  { id: "t7", title: "Figma auto layout tips", group: "Previous 7 days" },
];

const GROUP_ORDER: AiThreadGroup[] = ["Today", "Yesterday", "Previous 7 days", "Older"];
const EASE = [0.22, 1, 0.36, 1] as const;

// Radii — panel 16, list rows & rail items 10, buttons / icon buttons / tiles /
// inputs 8, badges 6.
const PANEL_RADIUS = 16;
const ROW_RADIUS = 10;
const BUTTON_RADIUS = 8;
const BADGE_RADIUS = 6;

/**
 * Per-row hover wash: fades its own fill (160ms in / 220ms out), never travels.
 * Opacity is set at the call site so a forced-visible state never competes
 * with the idle `opacity-0` in the stylesheet.
 */
const ROW_WASH =
  "pointer-events-none absolute inset-0 -z-[1] bg-[#1f2123]/[0.08] transition-opacity duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/row:duration-[160ms]";
const ROW_WASH_IDLE = "opacity-0 group-hover/row:opacity-100";

// ─── Pieces ───────────────────────────────────────────────────────────────────

type IconButtonTone = "panel" | "row" | "danger";

const ICON_BUTTON_TONES: Record<IconButtonTone, string> = {
  panel: "text-[#62646a] hover:bg-[#f1f3f6] hover:text-[#1f2123]",
  row: "text-[#62646a] hover:bg-[#1f2123]/[0.08] hover:text-[#1f2123]",
  danger: "text-[#62646a] hover:bg-[#cc0615]/[0.08] hover:text-[#cc0615]",
};

function IconButton({
  label,
  title,
  onClick,
  expanded,
  tone = "panel",
  className,
  children,
}: {
  label: string;
  title?: string;
  onClick: () => void;
  expanded?: boolean;
  tone?: IconButtonTone;
  className?: string;
  children: React.ReactNode;
}) {
  const { ref: btnRef, box: btnBox, style: btnStyle } = useSquircle<HTMLButtonElement>(BUTTON_RADIUS);
  return (
    <motion.button
      ref={btnRef}
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-expanded={expanded}
      title={title}
      whileTap={{ scale: 0.94 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      style={btnStyle}
      className={cn(
        "group/btn relative grid shrink-0 cursor-pointer place-items-center outline-none transition-colors duration-200",
        ICON_BUTTON_TONES[tone],
        className
      )}
    >
      {children}
      <SquircleStroke
        box={btnBox}
        radius={BUTTON_RADIUS}
        width={1.5}
        className="stroke-transparent group-focus-visible/btn:stroke-[#1f2123]"
      />
    </motion.button>
  );
}

function BrandTile() {
  const { ref: tileRef, style: tileStyle } = useSquircle<HTMLSpanElement>(BUTTON_RADIUS);
  return (
    <span
      ref={tileRef}
      style={tileStyle}
      className="grid size-[28px] shrink-0 place-items-center bg-[#111] text-white"
    >
      <Sparkles className="size-[14px]" strokeWidth={2} />
    </span>
  );
}

function Badge({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  const { ref: badgeRef, style: badgeStyle } = useSquircle<HTMLSpanElement>(BADGE_RADIUS);
  return (
    <span
      ref={badgeRef}
      style={badgeStyle}
      className={cn(
        "inline-flex h-[20px] shrink-0 items-center px-[8px] text-[11px] font-medium leading-none",
        dark ? "bg-white/10 text-white/70" : "bg-[#f1f3f6] text-[#62646a]"
      )}
    >
      {children}
    </span>
  );
}

function NewChatButton({ collapsed, onClick }: { collapsed: boolean; onClick: () => void }) {
  const { ref: btnRef, box: btnBox, style: btnStyle } = useSquircle<HTMLButtonElement>(BUTTON_RADIUS);
  return (
    <motion.button
      ref={btnRef}
      type="button"
      onClick={onClick}
      whileTap={{ scale: collapsed ? 0.94 : 0.98 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      aria-label="New chat"
      title={collapsed ? "New chat" : undefined}
      style={btnStyle}
      className="group/btn relative flex h-[40px] w-full cursor-pointer items-center gap-[8px] overflow-hidden bg-[#111] px-[12px] text-[16px] font-medium leading-[1.2] text-white outline-none transition-colors duration-200 hover:bg-[#222]"
    >
      <SquarePen className="size-[16px] shrink-0" strokeWidth={2} />
      {!collapsed && <span className="whitespace-nowrap">New chat</span>}
      {!collapsed && (
        <span className="ml-auto flex">
          <Badge dark>⌘K</Badge>
        </span>
      )}
      <SquircleStroke
        box={btnBox}
        radius={BUTTON_RADIUS}
        width={1.5}
        className="stroke-transparent group-focus-visible/btn:stroke-white/70"
      />
    </motion.button>
  );
}

function SearchField({ query, onChange }: { query: string; onChange: (value: string) => void }) {
  const { ref: fieldRef, box: fieldBox, style: fieldStyle } = useSquircle<HTMLLabelElement>(BUTTON_RADIUS);
  return (
    <label
      ref={fieldRef}
      style={fieldStyle}
      className="group/field relative flex h-[40px] items-center gap-[8px] bg-white px-[12px]"
    >
      <Search className="size-[16px] shrink-0 text-[#62646a]" strokeWidth={2} />
      <input
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search chats"
        aria-label="Search chats"
        className="w-full min-w-0 bg-transparent text-[16px] font-medium leading-[1.2] text-[#1f2123] outline-none placeholder:text-[#62646a]"
      />
      <AnimatePresence>
        {query && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.16, ease: EASE }}
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="relative z-[2] grid size-[20px] shrink-0 cursor-pointer place-items-center rounded-full bg-[#f1f3f6] text-[#62646a] transition-colors duration-200 hover:text-[#1f2123] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]"
          >
            <X className="size-[12px]" strokeWidth={2.4} />
          </motion.button>
        )}
      </AnimatePresence>
      <SquircleStroke
        box={fieldBox}
        radius={BUTTON_RADIUS}
        className="stroke-[#d8dee9] group-hover/field:stroke-[#b0b7c3]"
      />
      <SquircleStroke
        box={fieldBox}
        radius={BUTTON_RADIUS}
        width={1.5}
        className="stroke-transparent group-focus-within/field:stroke-[#1f2123]"
      />
    </label>
  );
}

function RailButton({
  thread,
  active,
  onSelect,
}: {
  thread: AiThread;
  active: boolean;
  onSelect: (thread: AiThread) => void;
}) {
  const { ref: btnRef, box: btnBox, style: btnStyle } = useSquircle<HTMLButtonElement>(ROW_RADIUS);
  return (
    <motion.button
      ref={btnRef}
      type="button"
      onClick={() => onSelect(thread)}
      aria-label={thread.title}
      aria-current={active ? "page" : undefined}
      title={thread.title}
      whileTap={{ scale: 0.94 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      style={btnStyle}
      className={cn(
        "group/row group/btn relative isolate grid size-[40px] shrink-0 cursor-pointer place-items-center outline-none transition-colors duration-200",
        active ? "bg-[#f1f3f6] text-[#1f2123]" : "text-[#62646a] hover:text-[#1f2123]"
      )}
    >
      {!active && <span aria-hidden className={cn(ROW_WASH, ROW_WASH_IDLE)} />}
      <MessageSquare className="size-[16px]" strokeWidth={2} />
      <SquircleStroke
        box={btnBox}
        radius={ROW_RADIUS}
        width={1.5}
        className="stroke-transparent group-focus-visible/btn:stroke-[#1f2123]"
      />
    </motion.button>
  );
}

function ThreadRow({
  thread,
  active,
  showActions,
  onSelect,
  onFocus,
  onTogglePin,
  onRemove,
}: {
  thread: AiThread;
  active: boolean;
  showActions: boolean;
  onSelect: (thread: AiThread) => void;
  onFocus: () => void;
  onTogglePin: () => void;
  onRemove: () => void;
}) {
  const { ref: rowRef, box: rowBox, style: rowStyle } = useSquircle<HTMLButtonElement>(ROW_RADIUS);
  return (
    <>
      <button
        ref={rowRef}
        type="button"
        onClick={() => onSelect(thread)}
        onFocus={onFocus}
        aria-current={active ? "page" : undefined}
        style={rowStyle}
        className={cn(
          "group/btn relative isolate flex h-[40px] w-full cursor-pointer items-center py-[10px] pl-[16px] text-left text-[16px] font-medium leading-[1.2] outline-none transition-colors duration-200",
          showActions ? "pr-[72px]" : "pr-[16px]",
          active ? "bg-[#f1f3f6] text-[#1f2123]" : "text-[#505253] group-hover/row:text-[#1f2123]"
        )}
      >
        {!active && (
          <span
            aria-hidden
            className={cn(ROW_WASH, showActions ? "opacity-100" : ROW_WASH_IDLE)}
          />
        )}
        <span
          className={cn(
            "truncate",
            thread.title === "New chat" && active && "text-[#62646a]"
          )}
        >
          {thread.title}
        </span>
        <SquircleStroke
          box={rowBox}
          radius={ROW_RADIUS}
          width={1.5}
          className="stroke-transparent group-focus-visible/btn:stroke-[#1f2123]"
        />
      </button>

      <AnimatePresence>
        {showActions && (
          <motion.span
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 6 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="absolute inset-y-0 right-[8px] z-[2] flex items-center gap-[4px]"
          >
            <IconButton
              tone="row"
              onClick={onTogglePin}
              label={thread.pinned ? "Unpin chat" : "Pin chat"}
              title={thread.pinned ? "Unpin" : "Pin"}
              className="size-[28px]"
            >
              {thread.pinned ? (
                <PinOff className="size-[16px]" strokeWidth={2} />
              ) : (
                <Pin className="size-[16px]" strokeWidth={2} />
              )}
            </IconButton>
            <IconButton
              tone="danger"
              onClick={onRemove}
              label="Delete chat"
              title="Delete"
              className="size-[28px]"
            >
              <Trash2 className="size-[16px]" strokeWidth={2} />
            </IconButton>
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function AiChatSidebar({
  threads = DEFAULT_THREADS,
  defaultActiveId,
  defaultCollapsed = false,
  appName = "Assistant",
  userName = "Sahil P.",
  plan = "Pro",
  onSelect,
  onNewChat,
  className,
}: AiChatSidebarProps) {
  const uid = useId();
  const [items, setItems] = useState<AiThread[]>(threads);
  const [activeId, setActiveId] = useState(defaultActiveId ?? threads[1]?.id ?? threads[0]?.id);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [query, setQuery] = useState("");
  const [hovered, setHovered] = useState<string | null>(null);
  const [counter, setCounter] = useState(1);
  const { ref: panelRef, box: panelBox, style: panelStyle } = useSquircle<HTMLElement>(PANEL_RADIUS);

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q ? items.filter((t) => t.title.toLowerCase().includes(q)) : items;
    const pinned = filtered.filter((t) => t.pinned);
    const groups = GROUP_ORDER.map((g) => ({
      label: g as string,
      items: filtered.filter((t) => !t.pinned && t.group === g),
    })).filter((g) => g.items.length > 0);
    return pinned.length > 0 ? [{ label: "Pinned", items: pinned }, ...groups] : groups;
  }, [items, query]);

  const totalShown = sections.reduce((n, s) => n + s.items.length, 0);

  const select = (thread: AiThread) => {
    setActiveId(thread.id);
    onSelect?.(thread);
  };

  const newChat = () => {
    const id = `new-${counter}`;
    setCounter((c) => c + 1);
    setQuery("");
    setItems((prev) => [{ id, title: "New chat", group: "Today" }, ...prev]);
    setActiveId(id);
    onNewChat?.();
  };

  const togglePin = (id: string) =>
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t)));

  const remove = (id: string) => {
    const next = items.filter((t) => t.id !== id);
    setItems(next);
    if (id === activeId) setActiveId(next[0]?.id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.aside
        ref={panelRef}
        aria-label="Chat history"
        animate={{ width: collapsed ? 64 : 272 }}
        transition={{ duration: 0.36, ease: EASE }}
        style={panelStyle}
        className={cn(
          "relative flex h-[480px] max-h-full shrink-0 flex-col gap-[12px] overflow-hidden bg-white p-[12px] font-['Plus_Jakarta_Sans',sans-serif] tracking-normal text-[#1f2123]",
          className
        )}
      >
        {/* Brand + collapse */}
        <div
          className={cn(
            "flex h-[40px] shrink-0 items-center gap-[8px]",
            collapsed ? "justify-center" : "pl-[12px]"
          )}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {!collapsed && (
              <motion.span
                key="brand"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="flex min-w-0 items-center gap-[8px] whitespace-nowrap"
              >
                <BrandTile />
                <span className="truncate text-[16px] font-semibold leading-[1.2]">{appName}</span>
              </motion.span>
            )}
          </AnimatePresence>
          <IconButton
            onClick={() => setCollapsed((c) => !c)}
            label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            expanded={!collapsed}
            className={cn("size-[36px]", !collapsed && "ml-auto")}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-[18px]" strokeWidth={1.75} />
            ) : (
              <PanelLeftClose className="size-[18px]" strokeWidth={1.75} />
            )}
          </IconButton>
        </div>

        {/* New chat + search */}
        <div className="flex shrink-0 flex-col gap-[8px]">
          <NewChatButton collapsed={collapsed} onClick={newChat} />
          {!collapsed && <SearchField query={query} onChange={setQuery} />}
        </div>

        {/* Threads */}
        <nav className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden [scrollbar-width:thin]">
          {collapsed ? (
            <div className="flex flex-col items-center gap-[2px]">
              {items.slice(0, 6).map((t) => (
                <RailButton key={t.id} thread={t} active={t.id === activeId} onSelect={select} />
              ))}
            </div>
          ) : (
            <LayoutGroup id={uid}>
              <AnimatePresence initial={false} mode="popLayout">
                {totalShown === 0 ? (
                  <motion.p
                    key="empty"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: EASE }}
                    className="px-[16px] py-[16px] text-[12px] font-medium leading-[16px] text-[#62646a]"
                  >
                    No chats match “{query}”
                  </motion.p>
                ) : (
                  sections.map((section) => (
                    <motion.section
                      key={section.label}
                      layout="position"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.24, ease: EASE }}
                      className="pb-[8px]"
                    >
                      <motion.h3
                        layout="position"
                        className="px-[16px] pb-[4px] pt-[8px] text-[12px] font-medium leading-[16px] text-[#62646a]"
                      >
                        {section.label}
                      </motion.h3>
                      <ul className="flex flex-col gap-[2px]">
                        <AnimatePresence initial={false} mode="popLayout">
                          {section.items.map((t, i) => (
                            <motion.li
                              key={t.id}
                              layout="position"
                              layoutId={`${uid}-${t.id}`}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, transition: { duration: 0.16, ease: EASE } }}
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 30,
                                opacity: { duration: 0.16, ease: EASE, delay: i * 0.022 },
                                y: { duration: 0.22, ease: EASE, delay: i * 0.022 },
                              }}
                              onMouseEnter={() => setHovered(t.id)}
                              onMouseLeave={() => setHovered(null)}
                              onBlur={(e) => {
                                const li = e.currentTarget;
                                if (li.contains(e.relatedTarget as Node | null)) return;
                                // Keep actions up if the pointer still rests on this row.
                                if (li.matches(":hover")) return;
                                setHovered((h) => (h === t.id ? null : h));
                              }}
                              className="group/row relative"
                            >
                              <ThreadRow
                                thread={t}
                                active={t.id === activeId}
                                showActions={hovered === t.id}
                                onSelect={select}
                                onFocus={() => setHovered(t.id)}
                                onTogglePin={() => togglePin(t.id)}
                                onRemove={() => remove(t.id)}
                              />
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                    </motion.section>
                  ))
                )}
              </AnimatePresence>
            </LayoutGroup>
          )}
        </nav>

        {/* Account footer */}
        <div
          className={cn(
            "flex shrink-0 items-center gap-[12px] border-t border-[#eef1f4] pt-[12px] transition-[padding] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            collapsed ? "px-[4px]" : "px-[12px]"
          )}
        >
          <span className="grid size-[32px] shrink-0 place-items-center rounded-full bg-[#111] text-[13px] font-semibold text-white">
            {userName.charAt(0).toUpperCase()}
          </span>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                key="account"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="flex min-w-0 flex-1 items-center justify-between gap-[8px] whitespace-nowrap"
              >
                <span className="truncate text-[16px] font-medium leading-[1.2]">{userName}</span>
                <Badge>{plan}</Badge>
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <SquircleStroke box={panelBox} radius={PANEL_RADIUS} className="stroke-[#d8dee9]" />
      </motion.aside>
    </MotionConfig>
  );
}

export default AiChatSidebar;
