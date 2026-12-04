"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { IconButton } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { ITEM } from "../ui/motion";
import { Select } from "../ui/Select";
import { Swap } from "../ui/Swap";
import { useAssistant } from "./AssistantProvider";
import { MODELS } from "./replies";

const DICTATED = "Make the pricing card lift on hover";

export function ModelSelect() {
  const { state, dispatch } = useAssistant();
  return (
    <Select
      label="Model"
      value={state.model}
      options={MODELS}
      onChange={(model) => dispatch({ type: "model", model })}
      className="min-w-0"
      panelClassName="w-[248px]"
      triggerClassName="ds-label flex h-9 max-w-full items-center gap-1.5 rounded-(--ds-r-pill) border border-(--ds-gray-6) px-3 max-[359px]:px-2 transition-[background-color,border-color] duration-(--ds-t) hover:border-(--ds-gray-8) hover:bg-(--ds-gray-2)"
      chevronSize={16}
      renderValue={(option) => (
        <span className="inline-flex min-w-0 items-center gap-1.5 whitespace-nowrap">
          <Icon name="sparkle" size={16} className="max-[359px]:hidden" />
          <Swap id={option.value} y={6} className="min-w-0"><span className="truncate">{option.label}</span></Swap>
        </span>
      )}
    />
  );
}

type ComposerProps = { label: string; initial?: string; raised?: boolean; onSent?: () => void };

export function Composer({ label, initial = "", raised = false, onSent }: ComposerProps) {
  const { busy, dispatch } = useAssistant();
  const [text, setText] = useState(initial);
  const [attachment, setAttachment] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const ready = text.trim().length > 0;

  useEffect(() => {
    if (!listening) return;
    const timer = window.setTimeout(() => {
      setText((current) => (current.trim() ? `${current.trim()} ${DICTATED.toLowerCase()}` : DICTATED));
      setListening(false);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [listening]);

  const send = () => {
    if (busy || !ready) return;
    dispatch({ type: "send", text: text.trim() });
    setText("");
    setAttachment(null);
    onSent?.();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  };

  return (
    <div
      className={cn("ds-field flex-col", raised && "ds-lift-1")}
      data-raised={raised}
      style={{ alignItems: "stretch", gap: 14, padding: 16, borderRadius: "var(--ds-r-card)" }}
    >
      <textarea
        aria-label={label}
        rows={1}
        className="ds-input ds-scroll field-sizing-content max-h-32 resize-none"
        placeholder={listening ? "Listening…" : "Ask anything, or describe a component…"}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
      />
      <AnimatePresence initial={false}>
        {attachment && (
          <motion.span key={attachment} className="ds-cap inline-flex w-max max-w-full items-center gap-1.5 rounded-[calc(8px*var(--ds-r))] bg-(--ds-gray-3) py-1 pl-2 pr-1" {...ITEM}>
            <Icon name="file" size={14} />
            <span className="truncate">{attachment}</span>
            <button type="button" aria-label={`Remove ${attachment}`} className="grid size-5 place-items-center rounded hover:bg-(--ds-gray-5)" onClick={() => setAttachment(null)}>
              <Icon name="close" size={12} />
            </button>
          </motion.span>
        )}
      </AnimatePresence>
      <div className="flex items-center gap-1.5">
        <IconButton icon="paperclip" label="Attach a file" variant="outline" onClick={() => file.current?.click()} />
        <input
          ref={file}
          type="file"
          className="hidden"
          onChange={(event) => {
            setAttachment(event.target.files?.[0]?.name ?? null);
            event.target.value = "";
          }}
        />
        <ModelSelect />
        <span className="-ml-1.5 flex-1" />
        <IconButton icon="mic" label={listening ? "Stop dictation" : "Dictate"} aria-pressed={listening} onClick={() => setListening(!listening)}>
          <Swap id={listening ? "on" : "off"}>
            {listening ? (
              <span className="flex h-5 items-center gap-[3px]">
                {[0, 1, 2, 3].map((bar) => (
                  <motion.span
                    key={bar}
                    className="h-4 w-[2.5px] rounded-full bg-(--ds-solid)"
                    animate={{ scaleY: [0.3, 1, 0.45, 0.85, 0.3] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: bar * 0.13, ease: "easeInOut" }}
                  />
                ))}
              </span>
            ) : <Icon name="mic" />}
          </Swap>
        </IconButton>
        <button
          type="button"
          aria-label={busy ? "Stop generating" : "Send"}
          disabled={!busy && !ready}
          className="ds-btn"
          data-icon=""
          data-variant="primary"
          style={{ "--size": "36px", borderRadius: 99, ...(!busy && !ready && { background: "var(--ds-gray-5)", color: "var(--ds-gray-9)" }) } as CSSProperties}
          onClick={busy ? () => dispatch({ type: "stop" }) : send}
        >
          <Swap id={busy ? "stop" : "send"}><Icon name={busy ? "stop" : "arrow-up"} filled={busy} /></Swap>
        </button>
      </div>
    </div>
  );
}

export function Suggestions({ items, onSent }: { items: readonly string[]; onSent?: () => void }) {
  const { busy, dispatch } = useAssistant();
  return (
    <div className="flex gap-2 max-sm:overflow-x-auto max-sm:[scrollbar-width:none] sm:flex-wrap">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          disabled={busy}
          className="ds-label group flex h-[42px] shrink-0 items-center gap-2 rounded-[calc(12px*var(--ds-r))] border border-(--ds-gray-5) bg-(--ds-surface) px-3.5 font-normal transition-[background-color,border-color,opacity,transform] duration-(--ds-t) hover:border-(--ds-gray-7) hover:bg-(--ds-gray-3) active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
          onClick={() => {
            dispatch({ type: "send", text: item });
            onSent?.();
          }}
        >
          <Icon name="sparkle" size={16} className="text-(--ds-gray-11) transition-transform duration-300 ease-(--ds-out) group-hover:rotate-90" />
          {item}
        </button>
      ))}
    </div>
  );
}
