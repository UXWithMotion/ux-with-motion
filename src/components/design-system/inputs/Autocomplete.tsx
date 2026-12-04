"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "../ui/Icon";
import { GLIDE, POP } from "../ui/motion";

const ENTRIES = [
  ["Button", "Actions"], ["Button group", "Patterns"], ["Icon button", "Actions"], ["Avatar", "Display"], ["Badge", "Display"],
  ["Calendar", "Inputs"], ["Card", "Display"], ["Checkbox", "Inputs"], ["Input", "Inputs"], ["Menu", "Navigation"],
  ["Pagination", "Navigation"], ["Progress", "Feedback"], ["Select", "Inputs"], ["Slider", "Inputs"], ["Switch", "Inputs"],
  ["Tabs", "Navigation"], ["Toast", "Feedback"], ["Tooltip", "Feedback"],
] as const;
const LIMIT = 3;

function Match({ text, term }: { text: string; term: string }) {
  const at = text.toLowerCase().indexOf(term);
  if (!term || at === -1) return text;
  return <>{text.slice(0, at)}<span className="font-medium">{text.slice(at, at + term.length)}</span>{text.slice(at + term.length)}</>;
}

export function Autocomplete() {
  const id = useId();
  const [query, setQuery] = useState("Butt");
  const [open, setOpen] = useState(true);
  const [active, setActive] = useState(0);
  const term = query.trim().toLowerCase();
  const results = ENTRIES.filter(([name]) => name.toLowerCase().includes(term)).slice(0, LIMIT);

  const choose = (name: string) => {
    setQuery(name);
    setOpen(false);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && results.length) {
      event.preventDefault();
      if (open) setActive((active + step + results.length) % results.length);
      setOpen(true);
    } else if (event.key === "Enter" && open && results[active]) {
      event.preventDefault();
      choose(results[active][0]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="flex min-h-[200px] flex-col gap-2">
      <div className="ds-field" style={{ minHeight: 48, padding: "0 18px" }}>
        <Icon name="search" className="text-(--ds-gray-9)" />
        <input
          role="combobox"
          aria-label="Find a component"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && results.length ? `${id}-${active}` : undefined}
          className="ds-input"
          autoComplete="off"
          spellCheck={false}
          placeholder="Find a component"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-list`}
            role="listbox"
            aria-label="Components"
            className="ds-lift-2 flex origin-top flex-col gap-0.5 rounded-[calc(14px*var(--ds-r))] border border-(--ds-gray-5) bg-(--ds-surface) p-1.5"
            {...POP}
          >
            {results.map(([name, group], index) => (
              <div
                key={name}
                id={`${id}-${index}`}
                role="option"
                aria-selected={active === index}
                className="ds-option"
                onPointerMove={() => setActive(index)}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => choose(name)}
              >
                {active === index && <motion.span layoutId={`${id}-active`} className="ds-highlight" transition={GLIDE} />}
                <Icon name="search" size={16} className="relative text-(--ds-gray-9)" />
                <span className="relative min-w-0 flex-1 truncate text-[16px] leading-[1.4]"><Match text={name} term={term} /></span>
                <span className="ds-cap relative text-(--ds-gray-11)">{group}</span>
              </div>
            ))}
            {!results.length && <p className="ds-sm px-2.5 py-2 text-(--ds-gray-11)">No component matches “{query.trim()}”.</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
