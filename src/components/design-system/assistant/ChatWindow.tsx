"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";
import { Avatar, Tooltip } from "../ui/Bits";
import { IconButton } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Menu } from "../ui/Menu";
import { EASE_OUT, ITEM } from "../ui/motion";
import { Swap } from "../ui/Swap";
import { useCopy } from "../theme/useCopy";
import { useAssistant } from "./AssistantProvider";
import { Composer, Suggestions } from "./Composer";
import { CHAT_SUGGESTIONS, type ChatMessage, type Source } from "./replies";

export const CHAT_ID = "ds-chat-window";

function SourceCards({ sources }: { sources: Source[] }) {
  return (
    <motion.div className="grid gap-2 sm:grid-cols-2" {...ITEM}>
      {sources.map((source, index) => (
        <Link
          key={source.site}
          href={source.href}
          target="_blank"
          rel="noreferrer"
          className="flex gap-2.5 rounded-[calc(12px*var(--ds-r))] border border-(--ds-gray-5) bg-(--ds-gray-2) p-3 transition-[background-color,border-color,transform] duration-(--ds-t) hover:-translate-y-0.5 hover:border-(--ds-gray-7) hover:bg-(--ds-gray-3)"
        >
          <span className="ds-cap grid size-[22px] shrink-0 place-items-center rounded-full bg-(--ds-solid) text-(--ds-on-solid)">{index + 1}</span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="ds-cap truncate text-(--ds-gray-11)">{source.site}</span>
            <span className="ds-sm">{source.title}</span>
          </span>
        </Link>
      ))}
    </motion.div>
  );
}

function MessageActions({ text, onRetry }: { text: string; onRetry: () => void }) {
  const { state, copy } = useCopy();
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const copied = Boolean(state?.ok);
  return (
    <motion.div className="-ml-0.5 flex gap-0.5" {...ITEM}>
      <Tooltip label={copied ? "Copied" : "Copy"}>
        <IconButton icon="copy" label="Copy reply" size={30} onClick={() => copy(text)}>
          <Swap id={copied ? "done" : "copy"}><Icon name={copied ? "check" : "copy"} size={18} /></Swap>
        </IconButton>
      </Tooltip>
      <Tooltip label="Good reply">
        <IconButton icon="thumbs-up" label="Good reply" size={30} aria-pressed={vote === "up"} onClick={() => setVote(vote === "up" ? null : "up")}>
          <span className="ds-bump"><Icon name="thumbs-up" size={18} filled={vote === "up"} /></span>
        </IconButton>
      </Tooltip>
      <Tooltip label="Bad reply">
        <IconButton icon="thumbs-down" label="Bad reply" size={30} aria-pressed={vote === "down"} onClick={() => setVote(vote === "down" ? null : "down")}>
          <span className="ds-bump"><Icon name="thumbs-down" size={18} filled={vote === "down"} /></span>
        </IconButton>
      </Tooltip>
      <Tooltip label="Try again">
        <IconButton icon="refresh" label="Try again" size={30} className="[&:active_svg]:rotate-180 [&_svg]:transition-transform [&_svg]:duration-300" iconSize={18} onClick={onRetry} />
      </Tooltip>
    </motion.div>
  );
}

const ASSISTANT_AVATAR = <Avatar size={32}><Icon name="sparkle" size={18} /></Avatar>;

function Message({ message, streaming, onRetry }: { message: ChatMessage; streaming: boolean; onRetry?: () => void }) {
  if (message.role === "user") {
    return (
      <p className="ds-body ml-auto max-w-[332px] break-words rounded-[calc(18px*var(--ds-r))] rounded-br-[calc(6px*var(--ds-r))] bg-(--ds-soft) px-4 py-3 text-(--ds-on-soft)">
        {message.text}
      </p>
    );
  }
  return (
    <div className="flex gap-3">
      {ASSISTANT_AVATAR}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <p className={cn("ds-body", streaming && "ds-stream")}>{message.text}</p>
        {onRetry && <MessageActions text={message.text} onRetry={onRetry} />}
        {!streaming && message.sources && <SourceCards sources={message.sources} />}
      </div>
    </div>
  );
}

export function ChatWindow() {
  const { state, chat, busy, dispatch } = useAssistant();
  const { copy } = useCopy();
  const root = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { once: true, amount: 0.5 });
  const { phase } = state;
  const last = chat.messages.at(-1);
  const showDots = phase === "thinking" || phase === "queued";

  useEffect(() => {
    if (!seen || phase !== "queued") return;
    const timer = window.setTimeout(() => dispatch({ type: "follow-up" }), 2600);
    return () => window.clearTimeout(timer);
  }, [seen, phase, dispatch]);

  useEffect(() => {
    const node = log.current;
    if (!node || phase === "queued") return;
    node.scrollTo({ top: node.scrollHeight, behavior: phase === "streaming" ? "instant" : "smooth" });
  }, [chat.id, chat.messages.length, last?.text, phase]);

  return (
    <div id={CHAT_ID} ref={root} className="ds-card ds-lift-1 flex h-[640px] scroll-mt-44 flex-col">
      <header className="flex items-center gap-2.5 border-b border-(--ds-gray-5) px-4 py-3">
        <Avatar size={28}><Icon name="sparkle" size={16} /></Avatar>
        <div className="min-w-0 flex-1">
          <p className="ds-label">Motion assistant</p>
          <p className="ds-cap text-(--ds-gray-11)">
            <Swap id={busy ? "busy" : "online"} y={5}>{busy ? "Writing…" : "Online"}</Swap>
          </p>
        </div>
        <Menu
          label="Chat options"
          align="end"
          items={[
            {
              id: "copy", label: "Copy chat", icon: "copy",
              onSelect: () => copy(chat.messages.map((message) => `${message.role === "user" ? "You" : "Assistant"}: ${message.text}`).join("\n\n")),
            },
            { id: "retry", label: "Try again", icon: "refresh", onSelect: () => dispatch({ type: "retry" }) },
            "divider",
            { id: "clear", label: "Clear chat", icon: "trash", strong: true, onSelect: () => dispatch({ type: "clear" }) },
          ]}
          trigger={(props) => <IconButton icon="more" label="Chat options" size={32} {...props} />}
        />
      </header>

      <div ref={log} role="log" aria-label="Conversation" tabIndex={0} className="ds-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden -outline-offset-2">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={chat.id}
            className="flex min-h-full flex-col gap-[18px] p-5"
            initial={{ opacity: 0, filter: "blur(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
            exit={{ opacity: 0, filter: "blur(8px)", transition: { duration: 0.12 } }}
            transition={{ duration: 0.26, ease: EASE_OUT }}
          >
            {chat.messages.map((message) => {
              const isLast = message === last;
              const streaming = isLast && phase === "streaming";
              return (
                <motion.div key={message.id} {...ITEM} initial={message.id < 100 ? false : ITEM.initial}>
                  <Message
                    message={message}
                    streaming={streaming}
                    onRetry={message.role === "assistant" && !streaming ? () => dispatch({ type: "retry" }) : undefined}
                  />
                </motion.div>
              );
            })}
            {!chat.messages.length && !showDots && (
              <div className="m-auto flex flex-col items-center gap-1 text-center">
                <p className="ds-md">Nothing here yet</p>
                <p className="ds-sm text-(--ds-gray-11)">Ask a question or pick a suggestion.</p>
              </div>
            )}
            {showDots && (
              <motion.div key="dots" className="flex gap-3" {...ITEM} initial={phase === "queued" ? false : ITEM.initial}>
                {ASSISTANT_AVATAR}
                <span role="status" aria-label="Writing a reply" className="ds-typing flex h-[35px] items-center gap-1.5 rounded-[calc(18px*var(--ds-r))] bg-(--ds-soft) px-4">
                  <span /><span /><span />
                </span>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-2.5 px-4 pb-4 pt-2 max-[359px]:px-2">
        <Suggestions items={CHAT_SUGGESTIONS} />
        <Composer label="Message" />
      </div>
    </div>
  );
}
