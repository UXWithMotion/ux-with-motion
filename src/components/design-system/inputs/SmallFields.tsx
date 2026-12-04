"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { PasswordField } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { ITEM } from "../ui/motion";
import { moveSelection } from "../ui/Segmented";
import { RollingText, Swap } from "../ui/Swap";

const STEP = "grid h-full w-[46px] place-items-center bg-(--ds-gray-2) transition-colors duration-(--ds-t) hover:bg-(--ds-gray-3) active:bg-(--ds-gray-4) disabled:cursor-not-allowed disabled:text-(--ds-gray-8) disabled:hover:bg-(--ds-gray-2)";
const MAX_GUESTS = 12;

export function GuestStepper() {
  const [guests, setGuests] = useState(2);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="ds-label">Guests</span>
      <div role="group" aria-label="Guests" className="ds-field h-12 w-[158px]" style={{ padding: 0, gap: 0 }}>
        <button type="button" aria-label="Remove a guest" className={cn(STEP, "rounded-l-(--ds-r-control)")} disabled={guests === 1} onClick={() => setGuests(guests - 1)}>
          <Icon name="minus" />
        </button>
        <output aria-live="polite" className="ds-md flex flex-1 justify-center"><RollingText value={String(guests)} /></output>
        <button type="button" aria-label="Add a guest" className={cn(STEP, "rounded-r-(--ds-r-control)")} disabled={guests === MAX_GUESTS} onClick={() => setGuests(guests + 1)}>
          <Icon name="plus" />
        </button>
      </div>
    </div>
  );
}

export function StarRating() {
  const [rating, setRating] = useState(4);
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? rating;
  return (
    <div className="flex items-center gap-1.5">
      <div
        role="radiogroup"
        aria-label="Rating"
        className="-mx-0.5 flex"
        onPointerLeave={() => setPreview(null)}
        onKeyDown={(event) => moveSelection(event, "radio")}
      >
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={rating === value}
            aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
            tabIndex={rating === value ? 0 : -1}
            className="px-0.5 py-1 transition-transform duration-180 ease-(--ds-out) hover:scale-[1.18] active:scale-90"
            onPointerEnter={(event) => event.pointerType === "mouse" && setPreview(value)}
            onClick={() => setRating(value)}
          >
            <Icon
              name="star"
              size={22}
              filled={value <= shown}
              style={{
                color: value <= shown ? "var(--ds-solid)" : "var(--ds-gray-7)",
                transition: `color 160ms ease ${value * 18}ms, fill 160ms ease ${value * 18}ms`,
              }}
            />
          </button>
        ))}
      </div>
      <span className="ds-label tabular-nums">{shown.toFixed(1)}</span>
    </div>
  );
}

export function TagField() {
  const id = useId();
  const [tags, setTags] = useState(["Figma", "Motion", "React"]);
  const [draft, setDraft] = useState("");

  const add = () => {
    const tag = draft.trim();
    if (tag && !tags.some((item) => item.toLowerCase() === tag.toLowerCase())) setTags([...tags, tag]);
    setDraft("");
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add();
    } else if (event.key === "Backspace" && !draft) {
      setTags(tags.slice(0, -1));
    }
  };

  return (
    <div className="w-full max-w-[340px]">
      <label htmlFor={id} className="ds-label">Skills</label>
      <div className="ds-field mt-1.5 flex-wrap" style={{ padding: 8, gap: 6, borderRadius: "calc(14px * var(--ds-r))" }}>
        <AnimatePresence mode="popLayout" initial={false}>
          {tags.map((tag) => (
            <motion.span
              key={tag}
              layout="position"
              className="ds-label inline-flex h-[26px] max-w-full items-center gap-1 rounded-[calc(8px*var(--ds-r))] bg-(--ds-soft) pl-2.5 pr-1 text-(--ds-on-soft)"
              {...ITEM}
            >
              <span className="truncate">{tag}</span>
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                className="grid size-5 shrink-0 place-items-center rounded-md transition-colors duration-(--ds-t) hover:bg-(--ds-soft-press)"
                onClick={() => setTags(tags.filter((item) => item !== tag))}
              >
                <Icon name="close" size={14} />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          id={id}
          className="ds-input"
          style={{ flexBasis: "100%", lineHeight: "26px" }}
          placeholder="Add skill…"
          maxLength={24}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={add}
        />
      </div>
    </div>
  );
}

const RULES: { test: (value: string) => boolean; tip: string }[] = [
  { test: (value) => value.length >= 8, tip: "use 8 or more characters" },
  { test: (value) => /[a-z]/.test(value) && /[A-Z]/.test(value), tip: "mix upper and lower case" },
  { test: (value) => /\d/.test(value), tip: "add a number" },
  { test: (value) => /[^A-Za-z0-9]/.test(value), tip: "add a symbol" },
];
const STRENGTH = ["Weak", "Weak", "Fair", "Medium", "Strong"];

function strengthNote(value: string, score: number): string {
  if (!value) return "Use 8 or more characters.";
  if (score === RULES.length) return "Strong password.";
  const tip = RULES.find((rule) => !rule.test(value))?.tip ?? "";
  return score === 3 ? `Almost there, ${tip}.` : `${tip.charAt(0).toUpperCase()}${tip.slice(1)}.`;
}

export function PasswordStrength() {
  const [value, setValue] = useState("Motion#26x");
  const score = RULES.filter((rule) => rule.test(value)).length;
  const label = value ? STRENGTH[score] : "Empty";
  const note = strengthNote(value, score);
  return (
    <div>
      <PasswordField
        label="Password"
        value={value}
        autoComplete="off"
        onChange={(event) => setValue(event.target.value)}
        lead={<Icon name="lock" size={18} className="text-(--ds-gray-11)" />}
      />
      <div className="mt-2 flex gap-1" aria-hidden="true">
        {RULES.map((rule, index) => (
          <span key={rule.tip} className="h-1 flex-1 overflow-hidden rounded-full bg-(--ds-gray-4)">
            <span
              className="block h-full origin-left rounded-full bg-(--ds-solid) transition-transform duration-320 ease-(--ds-out)"
              style={{ transform: `scaleX(${index < score ? 1 : 0})`, transitionDelay: `${index * 40}ms` }}
            />
          </span>
        ))}
      </div>
      <p className="ds-cap mt-2 flex gap-2 text-(--ds-gray-11)" aria-live="polite">
        <Swap id={label} className="font-medium text-(--ds-gray-12)">{label}</Swap>
        <Swap id={note}>{note}</Swap>
      </p>
    </div>
  );
}
