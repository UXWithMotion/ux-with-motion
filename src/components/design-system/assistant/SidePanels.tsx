"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Collapse } from "../ui/Collapse";
import { Icon } from "../ui/Icon";
import { GLIDE } from "../ui/motion";
import { moveSelection } from "../ui/Segmented";
import { Swap } from "../ui/Swap";
import { useCopy } from "../theme/useCopy";
import { useAssistant } from "./AssistantProvider";
import { CHAT_ID } from "./ChatWindow";
import { Composer, Suggestions } from "./Composer";
import { MODELS, PROMPT_SUGGESTIONS } from "./replies";

/** On narrow screens the conversation sits above, so bring it back into view. */
const showChat = () => document.getElementById(CHAT_ID)?.scrollIntoView({ behavior: "smooth", block: "nearest" });

export function PromptPanel() {
  return (
    <div className="flex flex-col gap-6">
      <Composer label="New prompt" initial="Write a hero section with one clear action" raised onSent={showChat} />
      <Suggestions items={PROMPT_SUGGESTIONS} onSent={showChat} />
    </div>
  );
}

export function Reasoning() {
  const id = useId();
  const { chat, state } = useAssistant();
  const [open, setOpen] = useState(true);
  const thinking = state.phase === "thinking";
  const seconds = state.model === "motion-2-mini" ? Math.max(1, Math.round(chat.reply.seconds / 3)) : chat.reply.seconds;
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        className="ds-sm -my-1 flex items-center gap-1.5 rounded py-1 text-(--ds-gray-11) transition-colors duration-(--ds-t) hover:text-(--ds-gray-12)"
        onClick={() => setOpen(!open)}
      >
        <Icon name="clock" size={16} />
        <Swap id={thinking ? "thinking" : `${chat.id}-${seconds}`} y={6}>
          {thinking ? "Thinking…" : `Thought for ${seconds} ${seconds === 1 ? "second" : "seconds"}`}
        </Swap>
        <Icon name="chevron-down" size={16} style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform 240ms var(--ds-out)" }} />
      </button>
      <Collapse id={id} open={open}>
        <div className="pt-2.5">
          <p className="ds-sm min-h-[42px] border-l-2 border-(--ds-gray-6) pl-3.5 text-(--ds-gray-11)">
            <Swap id={chat.reply.reasoning} className={cn("transition-opacity duration-200", thinking && "opacity-45")}>{chat.reply.reasoning}</Swap>
          </p>
        </div>
      </Collapse>
    </div>
  );
}

export function CodeBlock() {
  const { chat } = useAssistant();
  const { state, copy } = useCopy();
  const { file, code } = chat.reply;
  const copied = Boolean(state?.ok);
  return (
    <figure className="overflow-hidden rounded-[calc(14px*var(--ds-r))] bg-(--ds-panel) text-(--ds-panel-fg)">
      <figcaption className="flex items-center justify-between bg-(--ds-panel-2) px-3.5 py-2">
        <Swap id={file} y={6} className="ds-cap">{file}</Swap>
        <button type="button" className="ds-cap -my-1 flex items-center gap-1.5 rounded px-1 py-1 transition-opacity duration-150 hover:opacity-75" onClick={() => copy(code)}>
          <Swap id={copied ? "done" : "copy"}><Icon name={copied ? "check" : "copy"} size={14} /></Swap>
          <Swap id={copied ? "done" : "copy"} y={5}>{copied ? "Copied" : "Copy"}</Swap>
        </button>
      </figcaption>
      <div className="ds-scroll min-h-[154px] overflow-x-auto px-4 py-3.5" tabIndex={0} role="region" aria-label={`Code in ${file}`}>
        <Swap id={file} blur={7}>
          <pre className="text-[13px] leading-[21px]"><code className="ds-mono">{code}</code></pre>
        </Swap>
      </div>
    </figure>
  );
}

export function ModelList() {
  const id = useId();
  const { state, dispatch } = useAssistant();
  return (
    <div
      role="radiogroup"
      aria-label="Model"
      className="ds-lift-2 flex w-full shrink-0 flex-col gap-0.5 rounded-[calc(14px*var(--ds-r))] border border-(--ds-gray-5) bg-(--ds-surface) p-1.5 sm:max-lg:w-[280px] xl:w-[280px]"
      onKeyDown={(event) => moveSelection(event, "radio")}
    >
      {MODELS.map((model) => {
        const selected = state.model === model.value;
        return (
          <button
            key={model.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            className={cn("ds-option transition-[background-color,transform] duration-(--ds-t)", !selected && "hover:bg-(--ds-gray-2)")}
            style={{ padding: 10 }}
            onClick={() => dispatch({ type: "model", model: model.value })}
          >
            {selected && <motion.span layoutId={`${id}-model`} layoutDependency={state.model} className="ds-highlight" style={{ background: "var(--ds-soft)" }} transition={GLIDE} />}
            <span className="relative flex flex-1 flex-col gap-0.5">
              <span className="ds-label">{model.label}</span>
              <span className="ds-cap text-(--ds-gray-11)">{model.hint}</span>
            </span>
            <Icon name="check" size={18} className="relative transition-opacity duration-150" style={{ opacity: selected ? 1 : 0 }} />
          </button>
        );
      })}
    </div>
  );
}

export function RecentChats() {
  const id = useId();
  const { state, dispatch } = useAssistant();
  return (
    <nav aria-label="Recent chats" className="min-w-0 flex-1">
      <p className="ds-cap pb-1 text-(--ds-gray-11)">Recent chats</p>
      <ul className="flex flex-col gap-0.5">
        {state.chats.map((chat) => {
          const active = chat.id === state.activeId;
          return (
            <li key={chat.id}>
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                className={cn(
                  "relative flex h-10 w-full items-center gap-2.5 rounded-[calc(10px*var(--ds-r))] px-3 text-left transition-[background-color,transform] duration-(--ds-t) active:scale-[0.985]",
                  !active && "hover:bg-(--ds-gray-2)",
                )}
                onClick={() => dispatch({ type: "open", id: chat.id })}
              >
                {active && <motion.span layoutId={`${id}-chat`} layoutDependency={state.activeId} className="ds-highlight" style={{ background: "var(--ds-soft)" }} transition={GLIDE} />}
                <Icon name="sparkle" size={16} className={cn("relative", !active && "text-(--ds-gray-10)")} />
                <span className="ds-label relative min-w-0 flex-1 truncate font-normal">{chat.title}</span>
                <span className="ds-cap relative text-(--ds-gray-11)"><Swap id={chat.when}>{chat.when}</Swap></span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
