"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Avatar } from "../ui/Bits";
import { IconButton } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { ITEM, POP } from "../ui/motion";
import { useSavedLibrary } from "../library/SavedLibrary";

const NOTES = [
  { id: "comment", initials: "LH", text: "Lena Hoffmann commented on Pricing card: “Can the featured plan lift on hover?”", when: "12 min ago · Components" },
  { id: "paid", initials: "RS", text: "Riya Sen paid invoice INV-2039. ₹61,000 is on its way to your account.", when: "1 hr ago · Invoices" },
];

export function Inbox() {
  const [unread, setUnread] = useState<readonly string[]>(["comment"]);
  const toggle = (id: string) =>
    setUnread((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  return (
    <ul className="ds-card flex flex-col gap-0.5 p-1.5" aria-label="Notifications">
      {NOTES.map((note) => {
        const isUnread = unread.includes(note.id);
        return (
          <li key={note.id}>
            <button
              type="button"
              aria-label={`${note.text} ${note.when}. ${isUnread ? "Mark as read" : "Mark as unread"}`}
              className={cn(
                "flex w-full gap-3 rounded-[calc(14px*var(--ds-r))] p-3.5 text-left transition-[background-color,transform] duration-(--ds-t) hover:bg-(--ds-gray-3) active:scale-[0.99]",
                isUnread && "bg-(--ds-gray-2)",
              )}
              onClick={() => toggle(note.id)}
            >
              <Avatar size={32}>{note.initials}</Avatar>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="ds-sm">{note.text}</span>
                <span className="ds-cap text-(--ds-gray-11)">{note.when}</span>
              </span>
              <span
                className="mt-0.5 size-2 shrink-0 rounded-full bg-(--ds-solid) transition-[opacity,transform,filter] duration-220 ease-(--ds-out)"
                style={isUnread ? undefined : { opacity: 0, transform: "scale(.3)", filter: "blur(2px)" }}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Empty until something is bookmarked further up the page, then it becomes the list. */
export function SavedPanel() {
  const { items, remove } = useSavedLibrary();
  return (
    <div className="relative grid min-h-[284px] px-7 py-8">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
        <rect
          x="0.5" y="0.5" fill="none" stroke="var(--ds-gray-5)" strokeDasharray="6 5"
          style={{ width: "calc(100% - 1px)", height: "calc(100% - 1px)", rx: "var(--ds-r-card)" } as CSSProperties}
        />
      </svg>
      <AnimatePresence mode="popLayout" initial={false}>
        {items.length === 0 ? (
          <motion.div key="empty" className="flex flex-col items-center justify-center gap-3 text-center" {...POP}>
            <span className="grid size-[72px] place-items-center rounded-[calc(20px*min(var(--ds-r),1.4))] bg-(--ds-soft) text-(--ds-on-soft)">
              <Icon name="bookmark" size={30} />
            </span>
            <h3 className="ds-h3">No saved components yet</h3>
            <p className="ds-sm max-w-[270px] text-(--ds-gray-11)">Tap the bookmark on any component to keep it here for later.</p>
            <Link href="/components" className="ds-btn" data-variant="primary">Browse components</Link>
          </motion.div>
        ) : (
          <motion.div key="list" className="flex flex-col gap-3" {...POP}>
            <h3 className="ds-h3">Saved components</h3>
            <ul className="flex flex-col gap-2">
              <AnimatePresence mode="popLayout">
                {items.map((item) => (
                  <motion.li key={item} layout="position" className="flex items-center gap-3 rounded-[calc(12px*var(--ds-r))] border border-(--ds-gray-5) bg-(--ds-surface) py-2 pl-3 pr-2" {...ITEM}>
                    <Icon name="bookmark" size={18} filled />
                    <span className="ds-label min-w-0 flex-1 truncate">{item}</span>
                    <IconButton icon="close" iconSize={18} size={32} label={`Remove ${item}`} onClick={() => remove(item)} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
