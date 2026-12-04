"use client";

import { createContext, use, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { CHATS, FOLLOW_UP, replyTo, type Chat, type ChatMessage, type ModelId, type Reply } from "./replies";

/** "queued" is the resting state in the design: dots showing, composer still free. */
type Phase = "queued" | "idle" | "thinking" | "streaming";
type State = {
  chats: Chat[];
  activeId: string;
  model: ModelId;
  phase: Phase;
  /** The message being written, as words, and how many are visible. */
  words: string[];
  shown: number;
  nextId: number;
};
type Action =
  | { type: "send"; text: string }
  | { type: "answer" }
  | { type: "follow-up" }
  | { type: "tick" }
  | { type: "stop" }
  | { type: "retry" }
  | { type: "clear" }
  | { type: "open"; id: string }
  | { type: "model"; model: ModelId };

const INITIAL: State = { chats: CHATS, activeId: CHATS[0].id, model: "motion-2", phase: "queued", words: [], shown: 0, nextId: 100 };

const editActive = (state: State, edit: (chat: Chat) => Chat): Chat[] =>
  state.chats.map((chat) => (chat.id === state.activeId ? edit(chat) : chat));

/** Starts streaming `text` into a new assistant message. */
function beginAnswer(state: State, text: string, reply?: Reply): State {
  const message: ChatMessage = { id: state.nextId, role: "assistant", text: "", sources: reply?.sources };
  return {
    ...state,
    phase: "streaming",
    words: text.split(" "),
    shown: 0,
    nextId: state.nextId + 1,
    chats: editActive(state, (chat) => ({ ...chat, messages: [...chat.messages, message], reply: reply ?? chat.reply })),
  };
}

function reducer(state: State, action: Action): State {
  const active = state.chats.find((chat) => chat.id === state.activeId) ?? state.chats[0];
  switch (action.type) {
    case "send": {
      const message: ChatMessage = { id: state.nextId, role: "user", text: action.text };
      return {
        ...state,
        phase: "thinking",
        nextId: state.nextId + 1,
        chats: editActive(state, (chat) => ({ ...chat, when: "Now", messages: [...chat.messages, message] })),
      };
    }
    case "answer": {
      const prompt = active.messages.findLast((message) => message.role === "user")?.text ?? "";
      const reply = replyTo(prompt);
      return state.phase === "thinking" ? beginAnswer(state, reply.text, reply) : state;
    }
    case "follow-up":
      return state.phase === "queued" ? beginAnswer(state, FOLLOW_UP) : state;
    case "tick": {
      if (state.phase !== "streaming") return state;
      const shown = state.shown + 1;
      const text = state.words.slice(0, shown).join(" ");
      return {
        ...state,
        shown,
        phase: shown >= state.words.length ? "idle" : "streaming",
        chats: editActive(state, (chat) => ({
          ...chat,
          messages: chat.messages.map((message, index) => (index === chat.messages.length - 1 ? { ...message, text } : message)),
        })),
      };
    }
    case "stop":
      return { ...state, phase: "idle" };
    case "retry": {
      const lastUser = active.messages.findLastIndex((message) => message.role === "user");
      if (lastUser === -1) return state;
      return {
        ...state,
        phase: "thinking",
        chats: editActive(state, (chat) => ({ ...chat, messages: chat.messages.slice(0, lastUser + 1) })),
      };
    }
    case "clear":
      return { ...state, phase: "idle", chats: editActive(state, (chat) => ({ ...chat, messages: [] })) };
    case "open":
      return action.id === state.activeId ? state : { ...state, phase: "idle", activeId: action.id };
    case "model":
      return { ...state, model: action.model };
  }
}

type AssistantValue = { state: State; chat: Chat; busy: boolean; dispatch: (action: Action) => void };
const AssistantContext = createContext<AssistantValue | null>(null);

export function useAssistant(): AssistantValue {
  const value = use(AssistantContext);
  if (!value) throw new Error("useAssistant must be used inside AssistantProvider");
  return value;
}

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const { phase, model } = state;

  useEffect(() => {
    if (phase === "thinking") {
      const timer = window.setTimeout(() => dispatch({ type: "answer" }), model === "motion-2-mini" ? 600 : 1300);
      return () => window.clearTimeout(timer);
    }
    if (phase === "streaming") {
      const timer = window.setInterval(() => dispatch({ type: "tick" }), model === "motion-2-mini" ? 24 : 45);
      return () => window.clearInterval(timer);
    }
  }, [phase, model]);

  const value = useMemo<AssistantValue>(
    () => ({
      state,
      dispatch,
      chat: state.chats.find((chat) => chat.id === state.activeId) ?? state.chats[0],
      busy: state.phase === "thinking" || state.phase === "streaming",
    }),
    [state],
  );
  return <AssistantContext value={value}>{children}</AssistantContext>;
}
