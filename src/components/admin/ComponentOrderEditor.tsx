"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { MotionConfig, Reorder, useDragControls } from "framer-motion";
import { ArrowUpToLine, GripVertical } from "lucide-react";
import { updateComponentsOrder } from "@/lib/admin/components/mutations";
import { getRegistryEntry } from "@/lib/registry/components";

export type OrderItem = {
  id: string;
  title: string;
  status: string;
  order: number | null;
  created_at?: string;
  category?: string;
  /** Registry id of the live component shown as the row's thumbnail. */
  registryId?: string;
  /** CSS variables the gallery card applies to the component (schema defaults). */
  previewStyle?: CSSProperties;
};

type ComponentOrderEditorProps = {
  /** Components in their saved order. */
  items: OrderItem[];
  /** Component to scroll to and highlight on open. */
  focusId?: string | null;
  onCancel: () => void;
  /** Called after a successful save with every id in its new order. */
  onSaved: (orderedIds: string[]) => void;
};

// The public gallery deals published components into three columns, left to right.
const SITE_COLUMNS = ["left", "middle", "right"];

const createdAt = (item?: OrderItem) => new Date(item?.created_at ?? 0).getTime();

// Thumbnails render the live component on a gallery-card-sized stage, then crop to what is visible.
const THUMB_W = 120;
const THUMB_H = 64;
const STAGE_W = 360;
const THUMB_FILL = 0.86;
const MAX_NODES = 600;
const SETTLE_MS = [400, 1200];

type Fit = { scale: number; dx: number; dy: number };
type Box = { left: number; top: number; right: number; bottom: number };

// Replaced elements paint without a background. Buttons are left out: a transparent button is a wrapper.
const MEDIA = new Set(["IMG", "VIDEO", "CANVAS", "INPUT", "TEXTAREA", "SELECT"]);

/** Hidden by its own or an ancestor's opacity, visibility or display. */
function hidden(element: Element, style: CSSStyleDeclaration): boolean {
  if (typeof element.checkVisibility === "function") {
    return !element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  }
  return style.display === "none" || style.visibility === "hidden" || style.opacity === "0";
}

/** Whether an element paints something itself, as opposed to being an empty layout wrapper. */
function paints(element: Element): boolean {
  // Inside an SVG, measure the drawn shapes rather than the canvas around them.
  if (element instanceof SVGElement) {
    if (!(element instanceof SVGGraphicsElement) || element instanceof SVGSVGElement || element instanceof SVGGElement) {
      return false;
    }
    const style = getComputedStyle(element);
    return (style.fill !== "none" || style.stroke !== "none") && !hidden(element, style);
  }
  if (!(element instanceof HTMLElement)) return false;
  const style = getComputedStyle(element);
  if (hidden(element, style)) return false;
  if (MEDIA.has(element.tagName)) return true;
  if (style.backgroundImage !== "none" || style.boxShadow !== "none") return true;
  if (style.backgroundColor !== "transparent" && !style.backgroundColor.endsWith(", 0)")) return true;
  if (style.borderStyle !== "none" && Number.parseFloat(style.borderWidth) > 0) return true;
  return Array.from(element.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
}

/** Bounds of the painted content in the stage's own (unscaled) pixels, clipped to the component's root box. */
function paintedBounds(stage: HTMLElement, content: HTMLElement, scale: number): Box | null {
  const origin = stage.getBoundingClientRect();
  const toLocal = (rect: DOMRect): Box => ({
    left: (rect.left - origin.left) / scale,
    top: (rect.top - origin.top) / scale,
    right: (rect.right - origin.left) / scale,
    bottom: (rect.bottom - origin.top) / scale,
  });
  const root = content.firstElementChild;
  const clip = root ? toLocal(root.getBoundingClientRect()) : null;
  const box: Box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  const nodes = content.querySelectorAll("*");
  for (let i = 0; i < Math.min(nodes.length, MAX_NODES); i++) {
    const rect = nodes[i].getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1 || !paints(nodes[i])) continue;
    const local = toLocal(rect);
    box.left = Math.min(box.left, local.left);
    box.top = Math.min(box.top, local.top);
    box.right = Math.max(box.right, local.right);
    box.bottom = Math.max(box.bottom, local.bottom);
  }
  if (!Number.isFinite(box.left)) return clip;
  if (!clip) return box;
  const clipped = {
    left: Math.max(box.left, clip.left),
    top: Math.max(box.top, clip.top),
    right: Math.min(box.right, clip.right),
    bottom: Math.min(box.bottom, clip.bottom),
  };
  return clipped.right - clipped.left >= 1 && clipped.bottom - clipped.top >= 1 ? clipped : clip;
}

function Thumbnail({ registryId, previewStyle, title }: { registryId?: string; previewStyle?: CSSProperties; title: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef<Fit | null>(null);
  const [visible, setVisible] = useState(false);
  const [fit, setFit] = useState<Fit | null>(null);
  const Component = getRegistryEntry(registryId)?.component;

  // Mount the component only once its row is near the viewport; a long list stays light.
  useEffect(() => {
    const box = boxRef.current;
    if (!box || visible) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, [visible]);

  // Crop to the painted content and refit when it changes size (e.g. when the code-split chunk
  // replaces the loading skeleton) and once more after entrance animations settle.
  useEffect(() => {
    const stage = stageRef.current;
    const content = contentRef.current;
    if (!visible || !stage || !content) return;
    const measure = () => {
      const bounds = paintedBounds(stage, content, fitRef.current?.scale ?? 1);
      if (!bounds) return;
      const width = bounds.right - bounds.left;
      const height = bounds.bottom - bounds.top;
      if (width < 1 || height < 1) return;
      const next: Fit = {
        scale: Math.min(THUMB_W / width, THUMB_H / height, 1) * THUMB_FILL,
        dx: (bounds.left + bounds.right) / 2 - STAGE_W / 2,
        dy: (bounds.top + bounds.bottom) / 2 - stage.offsetHeight / 2,
      };
      fitRef.current = next;
      setFit(next);
    };
    const resize = new ResizeObserver(measure);
    resize.observe(content);
    const watchRoot = () => {
      if (content.firstElementChild) resize.observe(content.firstElementChild);
    };
    watchRoot();
    const children = new MutationObserver(() => {
      watchRoot();
      measure();
    });
    children.observe(content, { childList: true });
    const timers = SETTLE_MS.map((ms) => window.setTimeout(measure, ms));
    return () => {
      resize.disconnect();
      children.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [visible]);

  return (
    <div
      ref={boxRef}
      aria-hidden
      className="relative shrink-0 overflow-hidden rounded-[8px] border border-[#E6E8EB] bg-[#F1F1F2] [contain:strict]"
      style={{ width: THUMB_W, height: THUMB_H }}
    >
      {visible && Component ? (
        <div
          ref={stageRef}
          inert
          className="pointer-events-none absolute left-1/2 top-1/2 select-none transition-opacity duration-200"
          style={{
            width: STAGE_W,
            transform: fit
              ? `translate(-50%, -50%) scale(${fit.scale}) translate(${-fit.dx}px, ${-fit.dy}px)`
              : "translate(-50%, -50%)",
            opacity: fit ? 1 : 0,
          }}
        >
          <div ref={contentRef} className="flex w-full items-center justify-center" style={previewStyle}>
            <Component />
          </div>
        </div>
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-[18px] font-semibold text-[#B4B7BB]">
          {title.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "published"
      ? "bg-[#00963d] text-white border-transparent"
      : status === "archived"
        ? "bg-red-500 text-white border-transparent"
        : "bg-[#FBFCFD] text-[#7D7F82] border-[#DEE1E4]";
  return (
    <span className={`shrink-0 rounded-[4px] border px-[6px] py-[2px] font-work text-[12px] leading-[1.2] ${tone}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

type OrderRowProps = {
  item: OrderItem;
  index: number;
  total: number;
  startIndex: number;
  touched: boolean;
  sitePosition?: number;
  highlighted: boolean;
  hintId: string;
  onMove: (to: number, keepFocus: boolean) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  registerHandle: (node: HTMLButtonElement | null) => void;
};

function OrderRow({
  item, index, total, startIndex, touched, sitePosition, highlighted, hintId,
  onMove, onDragStart, onDragEnd, registerHandle,
}: OrderRowProps) {
  const controls = useDragControls();
  const [draft, setDraft] = useState<string | null>(null);
  const skipCommit = useRef(false);

  const commit = () => {
    if (skipCommit.current) {
      skipCommit.current = false;
      return;
    }
    const value = Number.parseInt(draft ?? "", 10);
    setDraft(null);
    if (Number.isFinite(value)) onMove(value - 1, false);
  };

  const onHandleKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const to =
      event.key === "ArrowUp" ? index - 1
        : event.key === "ArrowDown" ? index + 1
          : event.key === "Home" ? 0
            : event.key === "End" ? total - 1
              : null;
    if (to === null) return;
    event.preventDefault();
    onMove(to, true);
  };

  const site =
    sitePosition === undefined
      ? "Not on the site"
      : `Row ${Math.floor(sitePosition / 3) + 1}, ${SITE_COLUMNS[sitePosition % 3]}`;

  return (
    <Reorder.Item
      as="li"
      value={item.id}
      dragListener={false}
      dragControls={controls}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      whileDrag={{ scale: 1.01, boxShadow: "0 12px 32px rgba(31, 33, 35, 0.16)" }}
      className={`relative flex h-[76px] items-center gap-3 rounded-[12px] border bg-[#FBFCFD] pl-1.5 pr-2 transition-[border-color,box-shadow] duration-300 ${
        highlighted ? "border-[#1F2123] shadow-[0_0_0_3px_rgba(31,33,35,0.12)]" : "border-[#DEE1E4]"
      }`}
    >
      <button
        ref={registerHandle}
        type="button"
        aria-label={`Move ${item.title}, position ${index + 1} of ${total}`}
        aria-describedby={hintId}
        onPointerDown={(event) => controls.start(event)}
        onKeyDown={onHandleKey}
        className="flex h-[44px] w-[32px] shrink-0 cursor-grab touch-none select-none items-center justify-center rounded-[8px] text-[#9A9C9F] outline-none transition-colors hover:bg-[#EEF1F4] hover:text-[#454545] focus-visible:ring-2 focus-visible:ring-[#1F2123] active:cursor-grabbing"
      >
        <GripVertical className="h-[18px] w-[18px]" />
      </button>

      <input
        type="text"
        inputMode="numeric"
        aria-label={`Position of ${item.title}`}
        value={draft ?? String(index + 1)}
        onFocus={(event) => {
          setDraft(String(index + 1));
          event.currentTarget.select();
        }}
        onChange={(event) => setDraft(event.target.value.replace(/\D/g, "").slice(0, 4))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.currentTarget.blur();
          } else if (event.key === "Escape") {
            skipCommit.current = true;
            setDraft(null);
            event.currentTarget.blur();
          }
        }}
        className="h-[32px] w-[48px] shrink-0 rounded-[8px] border border-[#DEE1E4] bg-white text-center font-mono text-[13px] font-semibold text-[#454545] outline-none transition-colors hover:border-[#BFC3C8] focus:border-[#1F2123] focus:ring-2 focus:ring-[#1F2123]/10"
      />

      <Thumbnail registryId={item.registryId} previewStyle={item.previewStyle} title={item.title} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium leading-[1.25] text-[#1F2123]">{item.title}</p>
        <p className="truncate text-[12px] leading-[1.3] text-[#7D7F82]">{item.category ?? "Component"}</p>
      </div>

      {touched && startIndex !== index && (
        <span className="hidden shrink-0 rounded-full bg-[#EEF1F4] px-2 py-[2px] text-[12px] text-[#454545] sm:inline">
          was #{startIndex + 1}
        </span>
      )}

      <span className="hidden w-[120px] shrink-0 text-[13px] text-[#7D7F82] md:inline">{site}</span>

      <StatusBadge status={item.status} />

      <button
        type="button"
        onClick={() => onMove(0, true)}
        disabled={index === 0}
        aria-label={`Move ${item.title} to the top`}
        title="Move to top"
        className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full text-[#454545] outline-none transition-colors hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-[#1F2123] disabled:pointer-events-none disabled:opacity-30"
      >
        <ArrowUpToLine className="h-[16px] w-[16px]" />
      </button>
    </Reorder.Item>
  );
}

/**
 * Staged reordering: changes stay local until Save, which writes only the rows whose stored
 * order differs from their new position.
 */
export function ComponentOrderEditor({ items, focusId, onCancel, onSaved }: ComponentOrderEditorProps) {
  const hintId = useId();
  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const startIndex = useMemo(() => new Map(items.map((item, i) => [item.id, i])), [items]);
  const [order, setOrder] = useState<string[]>(() => items.map((item) => item.id));
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const [highlightId, setHighlightId] = useState<string | null>(focusId ?? null);
  const [announcement, setAnnouncement] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const handles = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<string | null>(null);

  const dirty = order.some((id, i) => startIndex.get(id) !== i);

  const sitePositions = new Map<string, number>();
  for (const id of order) {
    if (byId.get(id)?.status === "published") sitePositions.set(id, sitePositions.size);
  }

  const touch = (id: string) =>
    setTouched((current) => (current.has(id) ? current : new Set(current).add(id)));

  const move = (id: string, to: number, keepFocus: boolean) => {
    const from = order.indexOf(id);
    const target = Math.max(0, Math.min(order.length - 1, to));
    if (from === -1 || from === target) return;
    const next = [...order];
    next.splice(from, 1);
    next.splice(target, 0, id);
    setOrder(next);
    touch(id);
    setAnnouncement(`${byId.get(id)?.title ?? "Component"} moved to position ${target + 1} of ${order.length}.`);
    if (keepFocus) pendingFocus.current = id;
  };

  const sortNewest = () => {
    setOrder((current) => [...current].sort((a, b) => createdAt(byId.get(b)) - createdAt(byId.get(a))));
    setTouched(new Set());
    setAnnouncement("Sorted newest first. Save to apply.");
  };

  const save = async () => {
    setSaving(true);
    setError("");
    const updates = order.flatMap((id, index) => (byId.get(id)?.order === index ? [] : [{ id, order: index }]));
    try {
      if (updates.length > 0) await updateComponentsOrder(updates);
      onSaved(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the order.");
      setSaving(false);
    }
  };

  // Keyboard moves re-insert the row, so put focus back on its handle and bring it into view
  // once the slide has finished.
  useEffect(() => {
    const id = pendingFocus.current;
    if (!id) return;
    pendingFocus.current = null;
    const handle = handles.current.get(id);
    handle?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => handle?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 320);
    return () => window.clearTimeout(timer);
  }, [order]);

  // Opened from a card's position badge: jump to that component and highlight it briefly.
  useEffect(() => {
    if (!focusId) return;
    const handle = handles.current.get(focusId);
    handle?.scrollIntoView({ block: "center" });
    handle?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => setHighlightId(null), 1600);
    return () => window.clearTimeout(timer);
  }, [focusId]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby={`${hintId}-title`} className="w-full">
        {/* The page scroller has 32px padding, and sticky offsets start inside it: -top-8 pins this to its edge. */}
        <div className="sticky -top-8 z-20 -mx-8 -mt-8 mb-4 border-b border-[#DEE1E4] bg-[#F7F9FB]/95 px-8 pb-4 pt-6 backdrop-blur">
          <div className="mx-auto flex max-w-[960px] flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="min-w-0">
              <h2 id={`${hintId}-title`} className="text-[18px] font-semibold text-[#1F2123]">
                Reorder components
              </h2>
              <p id={hintId} className="mt-1 max-w-[440px] text-[13px] leading-[1.45] text-[#7D7F82]">
                Drag a handle, use the arrow keys on it, or type a position. Published components appear on the
                site in this order, three per row.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {dirty && <span className="mr-1 text-[12px] text-[#7D7F82]">Unsaved changes</span>}
              <button
                type="button"
                onClick={sortNewest}
                disabled={saving}
                className="rounded-[44px] border border-[#DEE1E4] bg-[#FBFCFD] px-4 py-2 text-sm font-medium text-[#454545] transition-colors hover:bg-[#EEF1F4] disabled:opacity-50"
              >
                Newest first
              </button>
              <button
                type="button"
                onClick={onCancel}
                disabled={saving}
                className="rounded-[44px] border border-[#DEE1E4] bg-[#FBFCFD] px-4 py-2 text-sm font-medium text-[#454545] transition-colors hover:bg-[#EEF1F4] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                disabled={!dirty || saving}
                className="rounded-[44px] bg-[#1F2123] px-5 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {saving ? "Saving…" : "Save order"}
              </button>
            </div>
          </div>
          {error && (
            <p role="alert" className="mx-auto mt-3 max-w-[960px] text-[13px] text-red-600">
              {error}
            </p>
          )}
        </div>

        <Reorder.Group
          as="ol"
          axis="y"
          values={order}
          onReorder={setOrder}
          className="mx-auto flex max-w-[960px] flex-col gap-1.5 pb-8"
        >
          {order.map((id, index) => {
            const item = byId.get(id);
            if (!item) return null;
            return (
              <OrderRow
                key={id}
                item={item}
                index={index}
                total={order.length}
                startIndex={startIndex.get(id) ?? index}
                touched={touched.has(id)}
                sitePosition={sitePositions.get(id)}
                highlighted={highlightId === id}
                hintId={hintId}
                onMove={(to, keepFocus) => move(id, to, keepFocus)}
                onDragStart={() => touch(id)}
                onDragEnd={() => setAnnouncement(`${item.title} moved to position ${index + 1} of ${order.length}.`)}
                registerHandle={(node) => {
                  if (node) handles.current.set(id, node);
                  else handles.current.delete(id);
                }}
              />
            );
          })}
        </Reorder.Group>

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </section>
    </MotionConfig>
  );
}
