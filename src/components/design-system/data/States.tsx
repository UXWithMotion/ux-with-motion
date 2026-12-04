"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Avatar, Spinner } from "../ui/Bits";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { EASE_OUT, POP } from "../ui/motion";
import { Swap } from "../ui/Swap";
import { Switch } from "../ui/Toggles";

const EVENTS = [
  { title: "Order placed", detail: "1 Dec, 10:24" },
  { title: "Out for delivery", detail: "Today, 09:10" },
];

export function OrderTimeline() {
  const [delivered, setDelivered] = useState(false);
  const rows = [...EVENTS, { title: "Delivered", detail: delivered ? "Just now" : "Expected by 6 pm" }];
  return (
    <div className="flex flex-col gap-3">
      <h3 className="ds-md">Order #48213</h3>
      <ol>
        {rows.map((row, index) => {
          const last = index === rows.length - 1;
          const done = !last || delivered;
          const content = (
            <>
              <span className={cn("ds-label transition-colors duration-200", !done && "font-normal text-(--ds-gray-11)")}>{row.title}</span>
              <span className="ds-cap text-(--ds-gray-11)"><Swap id={row.detail} y={4}>{row.detail}</Swap></span>
            </>
          );
          return (
            <li key={row.title} className="relative flex min-h-16 gap-3.5">
              {!last && (
                <span aria-hidden="true" className="absolute bottom-0.5 left-[5px] top-4 w-0.5 overflow-hidden bg-(--ds-gray-5)">
                  <span
                    className="block size-full origin-top bg-(--ds-solid) transition-transform duration-420 ease-(--ds-out)"
                    style={{ transform: `scaleY(${delivered && index === EVENTS.length - 1 ? 1 : 0})` }}
                  />
                </span>
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "size-3 shrink-0 rounded-full transition-[background-color,box-shadow] duration-240",
                  done ? "bg-(--ds-solid) shadow-[inset_0_0_0_1.5px_var(--ds-solid)]" : "shadow-[inset_0_0_0_1.5px_var(--ds-gray-7)]",
                )}
              />
              {last ? (
                <button type="button" aria-pressed={delivered} className="-mt-1 flex flex-col items-start self-start rounded text-left" onClick={() => setDelivered(!delivered)}>{content}</button>
              ) : (
                <span className="-mt-1 flex flex-col">{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function SkeletonCard() {
  const block = "ds-shimmer rounded-[calc(5px*min(var(--ds-r),1))]";
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center gap-3">
        <span className="ds-shimmer size-10 rounded-full" />
        <span className="flex flex-col gap-2">
          <span className={cn(block, "h-2.5 w-[140px]")} />
          <span className={cn(block, "h-2 w-[90px]")} />
        </span>
      </div>
      <span className="ds-shimmer h-[120px] rounded-[calc(12px*var(--ds-r))]" />
      <span className={cn(block, "h-2.5 w-full")} />
      <span className={cn(block, "h-2.5 w-1/2")} />
    </div>
  );
}

function LoadedCard() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center gap-3">
        <Avatar className="size-10!">LH</Avatar>
        <span className="flex flex-col">
          <span className="ds-label">Lena Hoffmann</span>
          <span className="ds-cap text-(--ds-gray-11)">Shared a preview</span>
        </span>
      </div>
      <div className="flex h-[120px] items-center justify-center gap-5 rounded-[calc(12px*var(--ds-r))] bg-(--ds-soft)">
        <Button size="sm">Continue</Button>
        <Switch label="Preview switch" checked={on} onChange={setOn} />
      </div>
      <p className="ds-sm -my-1 text-(--ds-gray-11)">A button and a switch that share one spring, ready to drop into a settings page.</p>
    </div>
  );
}

const KEY = "ds-cap grid h-[22px] min-w-[26px] place-items-center rounded-[calc(6px*min(var(--ds-r),1.2))] border border-(--ds-gray-6) bg-(--ds-surface) px-[7px] transition-[transform,box-shadow] duration-100";

function SearchShortcut() {
  const [pressed, setPressed] = useState({ meta: false, k: false });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const down = event.type === "keydown";
      if (event.key === "Meta" || event.key === "Control") setPressed({ meta: down, k: false });
      if (event.key.toLowerCase() !== "k") return;
      setPressed((current) => ({ ...current, k: down }));
      if (down && (event.metaKey || event.ctrlKey) && !event.repeat) {
        event.preventDefault();
        focusSearch();
        // macOS never reports the K going up while Command is held.
        window.setTimeout(() => setPressed({ meta: false, k: false }), 220);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, []);

  const cap = (down: boolean) => ({
    transform: down ? "translateY(1px)" : undefined,
    boxShadow: down ? "none" : "inset 0 -1.5px 0 var(--ds-gray-5)",
  });
  return (
    <button type="button" aria-keyshortcuts="Meta+K Control+K" className="flex items-center gap-2 rounded" onClick={focusSearch}>
      <span className="ds-sm text-(--ds-gray-11)">Search</span>
      <span className="flex gap-1" aria-hidden="true">
        <kbd className={KEY} style={cap(pressed.meta)}>⌘</kbd>
        <kbd className={KEY} style={cap(pressed.k)}>K</kbd>
      </span>
    </button>
  );
}

function focusSearch() {
  const input = document.querySelector<HTMLInputElement>("#ds-page-search");
  input?.scrollIntoView({ behavior: "smooth", block: "center" });
  input?.focus({ preventScroll: true });
}

/** The skeleton stays up as a specimen; the spinner row finishes it or runs it again. */
export function LoadingStates() {
  const [loaded, setLoaded] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = () => {
    window.clearTimeout(timer.current);
    setLoaded(!loaded);
    if (loaded) timer.current = window.setTimeout(() => setLoaded(true), 1800);
  };

  return (
    <>
      <div className="ds-card grid min-h-[260px] overflow-hidden p-[18px]" aria-busy={!loaded}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={loaded ? "loaded" : "loading"}
            className="w-full"
            initial={{ opacity: 0, filter: "blur(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
            exit={{ opacity: 0, filter: "blur(8px)" }}
            transition={{ duration: 0.32, ease: EASE_OUT }}
          >
            {loaded ? <LoadedCard /> : <SkeletonCard />}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex flex-col items-start gap-5">
        <SearchShortcut />
        <button type="button" className="group flex items-center gap-2.5 rounded text-left" onClick={onClick}>
          <span className="grid size-6 place-items-center">
            <Swap id={loaded ? "done" : "busy"}>{loaded ? <Icon name="check" size={20} /> : <Spinner />}</Swap>
          </span>
          <span className="flex flex-col">
            <span className="ds-sm text-(--ds-gray-11)"><Swap id={loaded ? "done" : "busy"} y={5}>{loaded ? "Components loaded" : "Loading components…"}</Swap></span>
            <span className="ds-cap h-0 text-(--ds-gray-11) opacity-0 transition-opacity duration-160 group-hover:opacity-100 group-focus-visible:opacity-100">
              {loaded ? "Load again" : "Finish loading"}
            </span>
          </span>
        </button>
        {/* Outside the button: a live region inside one is dropped from its accessible name. */}
        <span role="status" className="sr-only">{loaded ? "Components loaded" : "Loading components"}</span>
      </div>
    </>
  );
}

type Choice = "essential" | "all";

/** Looks and behaves like a consent banner but sets no cookies. */
export function CookieBanner() {
  const [choice, setChoice] = useState<Choice | null>(null);
  return (
    <div className="grid min-h-[98px] place-items-center">
      <AnimatePresence mode="popLayout" initial={false}>
        {choice === null ? (
          <motion.div
            key="banner"
            role="region"
            aria-label="Cookie banner example"
            className="ds-card ds-lift-2 flex w-full max-w-[640px] flex-wrap items-center gap-4 px-5 py-4"
            initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
            exit={{ opacity: 0, y: 12, filter: "blur(8px)", transition: { duration: 0.18 } }}
            transition={{ duration: 0.34, ease: EASE_OUT }}
          >
            <div className="min-w-[240px] flex-1">
              <p className="ds-md">We use cookies</p>
              <p className="ds-sm text-(--ds-gray-11)">Only essential ones by default. Analytics help us improve the library.</p>
            </div>
            <div className="flex gap-2 max-sm:w-full">
              <Button variant="ghost" className="max-sm:flex-1" onClick={() => setChoice("essential")}>Essential only</Button>
              <Button className="max-sm:flex-1" onClick={() => setChoice("all")}>Accept all</Button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="saved" role="status" className="flex items-center gap-2" {...POP}>
            <Icon name="check" size={18} />
            <span className="ds-sm text-(--ds-gray-11)">{choice === "all" ? "All cookies accepted" : "Essential cookies only"}</span>
            <Button variant="ghost" size="xs" onClick={() => setChoice(null)}>Change</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
