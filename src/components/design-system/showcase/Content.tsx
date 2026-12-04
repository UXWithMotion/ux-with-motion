"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Avatar } from "../ui/Bits";
import { Button } from "../ui/Button";
import { Collapse } from "../ui/Collapse";
import { Icon } from "../ui/Icon";
import { EASE_OUT, POP } from "../ui/motion";
import { Tabs } from "../ui/Segmented";
import { Checkbox } from "../ui/Toggles";
import { useSavedLibrary } from "../library/SavedLibrary";
import { SAVED_NAME } from "./Basics";

const TABS = [
  { value: "themes", label: "Themes", copy: "One accent, one gray, one font and one radius. Change any of them above and this page follows." },
  { value: "primitives", label: "Primitives", copy: "Buttons, fields, menus and toggles, each with hover, press, focus and disabled states." },
  { value: "icons", label: "Icons", copy: "A 24px outline set whose stroke stays 1.7px at every size." },
  { value: "colors", label: "Colors", copy: "Twelve steps per hue: backgrounds, interactive states, borders, solids and accessible text." },
] as const;
type TabId = (typeof TABS)[number]["value"];

export function InfoTabs() {
  const panelId = useId();
  const [tab, setTab] = useState<TabId>("colors");
  return (
    <div className="flex flex-col gap-4">
      <Tabs label="Design system topics" value={tab} options={TABS} onChange={setTab} panelId={panelId} />
      <div id={panelId} role="tabpanel" aria-labelledby={`${panelId}-${tab}`} className="grid">
        {/* Every panel shares one grid cell, so the column keeps the height of the longest. */}
        {TABS.map((item) => (
          <p
            key={item.value}
            aria-hidden={item.value !== tab}
            className={cn(
              "ds-sm text-(--ds-gray-11) transition-[opacity,filter,transform] duration-220 ease-(--ds-out) [grid-area:1/1]",
              item.value !== tab && "pointer-events-none translate-y-1 select-none opacity-0 blur-[5px] duration-140",
            )}
          >
            {item.copy}
          </p>
        ))}
      </div>
    </div>
  );
}

const GROUP = [
  { initials: "RS", tone: "solid" },
  { initials: "NK", tone: "mid" },
  { initials: "VT", tone: "solid" },
  { initials: "BG", tone: "mid" },
  { initials: "TM", tone: "solid" },
] as const;

export function Avatars() {
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex gap-2.5" role="img" aria-label="Riya Sen, NK, V, BG and one guest">
        {["RS", "NK", "V", "BG"].map((initials) => (
          <Avatar key={initials} className="transition-transform duration-200 ease-(--ds-out) hover:-translate-y-1">{initials}</Avatar>
        ))}
        <Avatar tone="soft" className="transition-transform duration-200 ease-(--ds-out) hover:-translate-y-1"><Icon name="user" /></Avatar>
      </div>
      <div className="group/stack flex w-max" role="img" aria-label="Thirteen team members">
        {GROUP.map(({ initials, tone }) => (
          <Avatar
            key={initials}
            tone={tone}
            className="-mr-2 ring-3 ring-(--ds-bg) transition-[margin] duration-260 ease-(--ds-out) group-hover/stack:-mr-0.5"
          >
            {initials}
          </Avatar>
        ))}
        <Avatar tone="soft" className="ring-3 ring-(--ds-bg)">+8</Avatar>
      </div>
    </div>
  );
}

const TASKS = [
  { id: "comment", label: "Respond to comment #384 from Travis", done: false },
  { id: "invite", label: "Invite the motion team to Slack", done: false },
  { id: "report", label: "Create a report requested by Danilo", done: false },
  { id: "finances", label: "Close Q2 finances", done: true },
  { id: "invoice", label: "Review invoice #3456", done: true },
];

export function Checklist() {
  const [tasks, setTasks] = useState(TASKS);
  return (
    <div role="group" aria-label="Tasks" className="flex flex-col gap-1 rounded-(--ds-r-card) bg-(--ds-gray-2) px-3.5 py-3">
      {tasks.map((task) => (
        <Checkbox
          key={task.id}
          checked={task.done}
          onChange={(done) => setTasks((current) => current.map((item) => (item.id === task.id ? { ...item, done } : item)))}
        >
          <span className="ds-body min-w-0">{task.label}</span>
        </Checkbox>
      ))}
    </div>
  );
}

const QUESTIONS = [
  { question: "Can I use these components in client work?", answer: "Yes. Every component ships with a commercial licence and works in HTML, Next.js and Figma." },
  { question: "Do updates cost extra?", answer: "No. Source code is free to access during the public beta, updates included." },
];

export function Questions() {
  const id = useId();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div>
      {QUESTIONS.map(({ question, answer }, index) => (
        <div key={question} className="border-b border-(--ds-gray-6) pb-2">
          <h3>
            <button
              type="button"
              aria-expanded={open === index}
              aria-controls={`${id}-${index}`}
              className="ds-md flex w-full items-center justify-between gap-6 pb-2.5 pt-[18px] text-left"
              onClick={() => setOpen(open === index ? null : index)}
            >
              {question}
              <Icon
                name="chevron-down"
                className="text-(--ds-gray-11)"
                style={{ transform: open === index ? "rotate(180deg)" : undefined, transition: "transform 260ms var(--ds-out)" }}
              />
            </button>
          </h3>
          <Collapse id={`${id}-${index}`} open={open === index}>
            <p className="ds-sm pb-2.5 pr-12 text-(--ds-gray-11)">{answer}</p>
          </Collapse>
        </div>
      ))}
    </div>
  );
}

const TOAST_TIME = 5000;

/** Shown as a specimen first; after that it behaves like a real toast and leaves on its own. */
export function SavedToast() {
  const { saves, save, remove } = useSavedLibrary();
  const [dismissed, setDismissed] = useState(-1);
  const [hovered, setHovered] = useState(false);
  const open = dismissed !== saves;

  useEffect(() => {
    if (!open || saves === 0 || hovered) return;
    const timer = window.setTimeout(() => setDismissed(saves), TOAST_TIME);
    return () => window.clearTimeout(timer);
  }, [open, saves, hovered]);

  return (
    <div className="min-h-[50px]" onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}>
      <AnimatePresence mode="popLayout" initial={false}>
        {open ? (
          <motion.div
            key={`toast-${saves}`}
            role="status"
            className="relative flex items-center gap-3 overflow-hidden rounded-[calc(14px*var(--ds-r))] bg-(--ds-inverse) p-2 pl-4 text-(--ds-inverse-fg) shadow-[0_16px_36px_-8px_color-mix(in_srgb,var(--ds-shade)_30%,transparent)]"
            initial={{ opacity: 0, y: 16, scale: 0.97, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
            exit={{ opacity: 0, y: 8, scale: 0.98, filter: "blur(6px)", transition: { duration: 0.16 } }}
            transition={{ duration: 0.32, ease: EASE_OUT }}
          >
            <Icon name="check" size={18} />
            <span className="ds-sm min-w-0 flex-1">Component saved to your library</span>
            <button
              type="button"
              className="ds-label h-[34px] rounded-[calc(8px*var(--ds-r))] bg-(--ds-inverse-2) px-3 transition-[opacity,transform] duration-150 hover:opacity-85 active:scale-[0.97]"
              onClick={() => {
                remove(SAVED_NAME);
                setDismissed(saves);
              }}
            >
              Undo
            </button>
            {saves > 0 && !hovered && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-(--ds-inverse-2)"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: TOAST_TIME / 1000, ease: "linear" }}
              />
            )}
          </motion.div>
        ) : (
          <motion.div key="again" className="flex" {...POP}>
            <Button variant="outline" className="w-full" onClick={() => save(SAVED_NAME)}><Icon name="bookmark" size={18} />Save component</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
