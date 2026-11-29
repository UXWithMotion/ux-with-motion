/**
 * AI Chat Message — a complete chat exchange turn.
 *
 * A right-aligned user bubble, then an assistant answer that streams in
 * word-by-word with a soft blur reveal and a blinking caret. When the stream
 * settles, the action row rises into place: copy (morphs to a check), retry
 * (spins and replays the stream), read aloud, and a thumbs pair that pops on
 * select.
 *
 * Look: solid colours only. A solid #111 avatar tile with a white glyph that
 * pulses while streaming, a #f5f6f7 user bubble with a 1px #d8dee9 squircle
 * edge, 15px/1.6 answer copy, and
 * 32px ghost icon buttons with a direct #f1f3f6 hover fill. Every non-round
 * corner uses iOS continuous corners (100% smoothing): 16 bubble, 8 avatar
 * and buttons, with focus drawn as a squircle stroke.
 *
 * The bubble uses the 16px/500 primary-text token but at leading 1.4 rather
 * than 1.2 on purpose: prompts wrap onto several lines, and 1.2 reads cramped
 * in multi-line copy (the 1.2 token is tuned for single-line rows and inputs).
 *
 * Design system: Plus Jakarta Sans, 12/15/16px type, 4/8/12/16px spacing,
 * [0.22, 1, 0.36, 1] easing, spring micro-interactions, reduced-motion aware.
 */
"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  Check,
  Copy,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Volume2,
} from "lucide-react";

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

// ─── iOS continuous corners (Figma corner smoothing 100%) ───────────────────
// Same squircle geometry the rest of the library uses (ProductTypeDropdown,
// PdfActionCard), emitted in the path signature RoundedEdgePreviewWrapper can
// rescale. The element is clipped to the squircle; its border is an SVG
// stroke on the same path, because a CSS border would be cut at the corners.

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const toRad = (deg: number) => (deg * Math.PI) / 180;

function squirclePath(width: number, height: number, radius: number, inset = 0): string {
  const w = Math.max(1, width - inset * 2);
  const h = Math.max(1, height - inset * 2);
  const budget = Math.min(w, h) / 2;
  const r = Math.min(Math.max(radius - inset, 0), budget);
  const f = (n: number) => n.toFixed(3);

  if (r <= 0.15) {
    return `M ${f(inset)} ${f(inset)} L ${f(w + inset)} ${f(inset)} L ${f(w + inset)} ${f(h + inset)} L ${f(inset)} ${f(h + inset)} Z`;
  }

  const smoothing = Math.min(1, Math.max(0, budget / r - 1));
  const p = Math.min(2 * r, budget);
  const arcMeasure = 90 * (1 - smoothing);
  const arc = Math.sin(toRad(arcMeasure / 2)) * r * Math.SQRT2;
  const alpha = (90 - arcMeasure) / 2;
  const p3ToP4 = r * Math.tan(toRad(alpha / 2));
  const beta = 45 * smoothing;
  const c = p3ToP4 * Math.cos(toRad(beta));
  const d = c * Math.tan(toRad(beta));
  const b = (p - arc - c - d) / 3;
  const a = 2 * b;

  const [A, C, D, R, ARC] = [a, c, d, r, arc].map(f);
  const APB = f(a + b);
  const APBPC = f(a + b + c);
  const BPC = f(b + c);

  return (
    `M ${f(w - p + inset)} ${f(inset)} ` +
    `c ${A} 0 ${APB} 0 ${APBPC} ${D} ` +
    `a ${R} ${R} 0 0 1 ${ARC} ${ARC} ` +
    `c ${D} ${C} ${D} ${BPC} ${D} ${APBPC} ` +
    `L ${f(w + inset)} ${f(h - p + inset)} ` +
    `c 0 ${A} 0 ${APB} -${D} ${APBPC} ` +
    `a ${R} ${R} 0 0 1 -${ARC} ${ARC} ` +
    `c -${C} ${D} -${BPC} ${D} -${APBPC} ${D} ` +
    `L ${f(p + inset)} ${f(h + inset)} ` +
    `c -${A} 0 -${APB} 0 -${APBPC} -${D} ` +
    `a ${R} ${R} 0 0 1 -${ARC} -${ARC} ` +
    `c -${D} -${C} -${D} -${BPC} -${D} -${APBPC} ` +
    `L ${f(inset)} ${f(p + inset)} ` +
    `c 0 -${A} 0 -${APB} ${D} -${APBPC} ` +
    `a ${R} ${R} 0 0 1 ${ARC} -${ARC} ` +
    `c ${C} -${D} ${BPC} -${D} ${APBPC} -${D} Z`
  );
}

type SquircleBox = { w: number; h: number };

/**
 * Clips an element to a 100%-smoothed squircle that tracks its size.
 * ALWAYS destructure at the call site (the React Compiler lint rejects
 * reading other fields off an object whose field is used as a ref):
 *   const { ref: cardRef, box: cardBox, style: cardStyle } = useSquircle<HTMLDivElement>(16);
 *   <div ref={cardRef} style={{ ...cardStyle, ...rest }} className="relative">
 * borderRadius stays as the pre-measure fallback; the squircle always sits
 * inside it, so there is no flash of square corners.
 */
function useSquircle<T extends HTMLElement>(radius: number) {
  const [node, setNode] = useState<T | null>(null);
  const [box, setBox] = useState<SquircleBox>({ w: 0, h: 0 });

  useIsomorphicLayoutEffect(() => {
    if (!node) return;
    const measure = () => {
      const w = node.offsetWidth;
      const h = node.offsetHeight;
      setBox((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [node]);

  const ready = box.w > 0 && box.h > 0;
  const style: React.CSSProperties = {
    borderRadius: radius,
    clipPath: ready ? `path("${squirclePath(box.w, box.h, radius)}")` : undefined,
  };

  return { ref: setNode, box, style };
}

/**
 * The border of a squircle-clipped element, drawn on the same curve.
 * Colour it with Tailwind stroke utilities, e.g.
 * className="stroke-[#d8dee9] group-hover:stroke-[#b0b7c3] group-focus-visible:stroke-[#1f2123]".
 * The parent must be `relative`.
 */
function SquircleStroke({
  box,
  radius,
  width = 1,
  className,
}: {
  box: SquircleBox;
  radius: number;
  width?: number;
  className?: string;
}) {
  if (box.w <= 0 || box.h <= 0) return null;
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1] size-full overflow-visible"
      viewBox={`0 0 ${box.w} ${box.h}`}
      fill="none"
    >
      <path
        d={squirclePath(box.w, box.h, radius, width / 2)}
        strokeWidth={width}
        className={cn("transition-[stroke] duration-200", className)}
      />
    </svg>
  );
}

const EASE = [0.22, 1, 0.36, 1] as const;

export interface AiChatMessageProps {
  /** The user's prompt shown in the top bubble. */
  question?: string;
  /** The assistant reply that streams in word-by-word. */
  answer?: string;
  /** Label shown beside the assistant avatar. */
  model?: string;
  /** Streams the answer automatically on mount. */
  autoPlay?: boolean;
  /** Milliseconds between streamed words. */
  wordDelay?: number;
  /** Shows the copy / retry / feedback row once streaming completes. */
  showActions?: boolean;
  onCopy?: (answer: string) => void;
  onRetry?: () => void;
  onFeedback?: (vote: "up" | "down" | null) => void;
  className?: string;
}

const DEFAULT_QUESTION = "What makes a micro-interaction feel expensive?";

const DEFAULT_ANSWER =
  "Restraint, mostly. An expensive interaction moves one property, settles on a spring instead of a linear curve, and finishes before you notice it started. The moment two things animate for decoration rather than feedback, the whole surface starts to feel cheap.";

/** Solid ink squircle tile; the glyph breathes in opacity while streaming. */
function AssistantAvatar({ streaming }: { streaming: boolean }) {
  const {
    ref: avatarRef,
    style: avatarStyle,
  } = useSquircle<HTMLSpanElement>(8);

  return (
    <span
      ref={avatarRef}
      aria-hidden
      style={avatarStyle}
      className="grid size-[28px] shrink-0 place-items-center bg-[#111] text-white"
    >
      <motion.span
        animate={streaming ? { opacity: [1, 0.4, 1] } : { opacity: 1 }}
        transition={
          streaming
            ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.24, ease: EASE }
        }
        className="grid place-items-center"
      >
        <Sparkles className="size-[14px]" strokeWidth={2} />
      </motion.span>
    </span>
  );
}

/** 32px squircle ghost icon button with a direct hover fill and a stroke focus ring. */
function ActionButton({
  label,
  active,
  toggle = false,
  tone = "neutral",
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  /** Real on/off toggles expose aria-pressed; one-shot actions do not. */
  toggle?: boolean;
  tone?: "neutral" | "positive" | "negative";
  onClick: () => void;
  children: React.ReactNode;
}) {
  const {
    ref: buttonRef,
    box: buttonBox,
    style: buttonStyle,
  } = useSquircle<HTMLButtonElement>(8);

  const activeTone =
    tone === "positive"
      ? "text-[#00963d]"
      : tone === "negative"
        ? "text-[#cc0615]"
        : "text-[#1f2123]";

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={toggle ? Boolean(active) : undefined}
      title={label}
      whileTap={{ scale: 0.94 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      style={buttonStyle}
      className={cn(
        "group relative grid size-[32px] shrink-0 cursor-pointer place-items-center transition-colors duration-200 focus-visible:outline-none",
        active
          ? cn("bg-[#f1f3f6]", activeTone)
          : "text-[#62646a] hover:bg-[#f1f3f6] hover:text-[#1f2123]"
      )}
    >
      <span className="relative grid place-items-center">{children}</span>
      <SquircleStroke
        box={buttonBox}
        radius={8}
        width={1.5}
        className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
      />
    </motion.button>
  );
}

/** Right-aligned user prompt on a uniform 16px squircle. */
function UserBubble({ children }: { children: React.ReactNode }) {
  const {
    ref: bubbleRef,
    box: bubbleBox,
    style: bubbleStyle,
  } = useSquircle<HTMLDivElement>(16);

  return (
    <motion.div
      ref={bubbleRef}
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.34, ease: EASE }}
      style={bubbleStyle}
      className="relative max-w-[86%] bg-[#f5f6f7] px-[16px] py-[12px] text-[16px] font-medium leading-[1.4] text-[#1f2123] [overflow-wrap:anywhere]"
    >
      {children}
      <SquircleStroke box={bubbleBox} radius={16} className="stroke-[#d8dee9]" />
    </motion.div>
  );
}

export function AiChatMessage({
  question = DEFAULT_QUESTION,
  answer = DEFAULT_ANSWER,
  model = "Claude Opus",
  autoPlay = true,
  wordDelay = 55,
  showActions = true,
  onCopy,
  onRetry,
  onFeedback,
  className,
}: AiChatMessageProps) {
  const reduceMotion = useReducedMotion();
  const words = useMemo(() => answer.split(/(\s+)/).filter(Boolean), [answer]);

  const [revealed, setRevealed] = useState(() =>
    autoPlay && !reduceMotion ? 0 : words.length
  );
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [retrySpin, setRetrySpin] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const streaming = revealed < words.length;

  // Reset the stream whenever the answer or playback preference changes
  // (adjusted during render so admin controls update the preview instantly)
  const streamKey = `${answer}|${autoPlay}|${Boolean(reduceMotion)}`;
  const [syncedKey, setSyncedKey] = useState(streamKey);
  if (syncedKey !== streamKey) {
    setSyncedKey(streamKey);
    setRevealed(autoPlay && !reduceMotion ? 0 : words.length);
  }

  // Advance the reveal one word at a time
  useEffect(() => {
    if (revealed >= words.length) return;
    const step = words[revealed]?.trim() ? wordDelay : wordDelay * 0.4;
    const t = setTimeout(() => setRevealed((n) => n + 1), step);
    return () => clearTimeout(t);
  }, [revealed, words, wordDelay]);

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    },
    []
  );

  const handleSpeak = useCallback(() => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (speaking) {
      synth?.cancel();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    if (!synth) {
      // No speech engine — show the speaking state briefly as feedback
      setTimeout(() => setSpeaking(false), 1800);
      return;
    }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(answer);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.speak(utterance);
  }, [answer, speaking]);

  const handleCopy = useCallback(async () => {
    onCopy?.(answer);
    try {
      await navigator.clipboard?.writeText(answer);
    } catch {
      // Clipboard unavailable (insecure context or denied) — still confirm visually
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1600);
  }, [answer, onCopy]);

  const handleRetry = useCallback(() => {
    setRetrySpin((n) => n + 1);
    setVote(null);
    setRevealed(0);
    onRetry?.();
  }, [onRetry]);

  const handleVote = useCallback(
    (next: "up" | "down") => {
      const resolved = vote === next ? null : next;
      setVote(resolved);
      onFeedback?.(resolved);
    },
    [onFeedback, vote]
  );


  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "flex w-full max-w-[520px] flex-col gap-[16px] font-['Plus_Jakarta_Sans',sans-serif] tracking-normal text-[#1f2123]",
          className
        )}
      >
        {/* Announces the one-shot copy result (Copy is not a toggle) */}
        <span aria-live="polite" className="sr-only">
          {copied ? "Answer copied to clipboard" : ""}
        </span>

        {/* User turn */}
        <div className="flex w-full justify-end">
          <UserBubble>{question}</UserBubble>
        </div>

        {/* Assistant turn */}
        <div className="flex w-full items-start gap-[12px]">
          <AssistantAvatar streaming={streaming} />

          <div className="flex min-w-0 flex-1 flex-col gap-[8px]">
            <div className="flex h-[28px] items-center gap-[8px]">
              <span className="text-[12px] font-medium leading-[16px] text-[#62646a]">
                {model}
              </span>
              <AnimatePresence initial={false}>
                {streaming && (
                  <motion.span
                    key="streaming-dot"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: [0.35, 1, 0.35], scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{
                      opacity: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
                      scale: { duration: 0.2, ease: EASE },
                    }}
                    className="size-[6px] rounded-full bg-[#1f2123]"
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Word-by-word reveal */}
            <p className="text-[15px] font-normal leading-[1.6] text-[#1f2123] [overflow-wrap:anywhere]">
              {words.slice(0, revealed).map((word, i) => (
                <motion.span
                  key={`${i}-${word}`}
                  initial={
                    reduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, filter: "blur(5px)", y: 4 }
                  }
                  animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                  transition={{ duration: 0.34, ease: EASE }}
                  className="inline"
                >
                  {word}
                </motion.span>
              ))}
              {streaming && (
                <motion.span
                  aria-hidden
                  animate={{ opacity: [1, 0.15, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                  className="ml-[2px] inline-block h-[16px] w-[2px] translate-y-[2px] rounded-full bg-[#1f2123]"
                />
              )}
            </p>

            {/* Action row rises once the answer settles */}
            <AnimatePresence initial={false}>
              {showActions && !streaming && (
                <motion.div
                  key="actions"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className="-ml-[8px] flex items-center gap-[4px]"
                >
                  <ActionButton
                    label={copied ? "Copied" : "Copy answer"}
                    active={copied}
                    onClick={handleCopy}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={copied ? "check" : "copy"}
                        initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        exit={{ opacity: 0, scale: 0.6, rotate: 12 }}
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 30,
                        }}
                        className="grid place-items-center"
                      >
                        {copied ? (
                          <Check className="size-[16px]" strokeWidth={2.2} />
                        ) : (
                          <Copy className="size-[16px]" strokeWidth={2} />
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </ActionButton>

                  <ActionButton label="Retry answer" onClick={handleRetry}>
                    <motion.span
                      animate={{ rotate: retrySpin * -360 }}
                      transition={{ duration: 0.42, ease: EASE }}
                      className="grid place-items-center"
                    >
                      <RotateCcw className="size-[16px]" strokeWidth={2} />
                    </motion.span>
                  </ActionButton>

                  <ActionButton
                    label={speaking ? "Stop reading" : "Read aloud"}
                    toggle
                    active={speaking}
                    onClick={handleSpeak}
                  >
                    {speaking ? (
                      <span aria-hidden className="flex h-[16px] items-center gap-[2px]">
                        {[0, 1, 2].map((bar) => (
                          <motion.span
                            key={bar}
                            animate={{ height: ["4px", "14px", "6px", "12px", "4px"] }}
                            transition={{
                              duration: 0.9,
                              repeat: Infinity,
                              delay: bar * 0.14,
                              ease: "easeInOut",
                            }}
                            className="w-[2px] rounded-full bg-current"
                          />
                        ))}
                      </span>
                    ) : (
                      <Volume2 className="size-[16px]" strokeWidth={2} />
                    )}
                  </ActionButton>

                  <span
                    aria-hidden
                    className="mx-[4px] h-[16px] w-px bg-[#eef1f4]"
                  />

                  <ActionButton
                    label="Good answer"
                    tone="positive"
                    toggle
                    active={vote === "up"}
                    onClick={() => handleVote("up")}
                  >
                    <motion.span
                      animate={vote === "up" ? { scale: [1, 1.26, 1] } : { scale: 1 }}
                      transition={{ duration: 0.34, ease: EASE }}
                      className="grid place-items-center"
                    >
                      <ThumbsUp
                        className={cn(
                          "size-[16px]",
                          vote === "up" && "fill-current"
                        )}
                        strokeWidth={2}
                      />
                    </motion.span>
                  </ActionButton>

                  <ActionButton
                    label="Bad answer"
                    tone="negative"
                    toggle
                    active={vote === "down"}
                    onClick={() => handleVote("down")}
                  >
                    <motion.span
                      animate={
                        vote === "down" ? { scale: [1, 1.26, 1] } : { scale: 1 }
                      }
                      transition={{ duration: 0.34, ease: EASE }}
                      className="grid place-items-center"
                    >
                      <ThumbsDown
                        className={cn(
                          "size-[16px]",
                          vote === "down" && "fill-current"
                        )}
                        strokeWidth={2}
                      />
                    </motion.span>
                  </ActionButton>

                  <AnimatePresence initial={false}>
                    {vote && (
                      <motion.span
                        key="vote-note"
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -4 }}
                        transition={{ duration: 0.22, ease: EASE }}
                        className="ml-[4px] text-[12px] font-medium leading-[16px] text-[#62646a]"
                      >
                        Thanks for the signal
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default AiChatMessage;
