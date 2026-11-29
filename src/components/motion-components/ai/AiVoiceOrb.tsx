/**
 * AI Voice Orb — the centre of a voice conversation.
 *
 * A solid ink orb (#1f2123) with an organic, slowly morphing outline, set in
 * three concentric solid rings. It breathes when idle, swells with your voice
 * when listening and pulses in phrases (spinning faster) when the assistant
 * speaks, staying monochrome ink throughout. Audio level is driven through
 * motion values (no re-render per frame) and comes from the real microphone
 * when `liveMicrophone` is on, or a gentle simulation otherwise. Tap the orb
 * to talk; round mute and end controls sit underneath. Solid colours only —
 * every rounded shape here is a full circle, so no corner smoothing applies.
 */
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Mic, MicOff, X } from "lucide-react";

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

export type AiVoiceState = "idle" | "listening" | "speaking";

export interface AiVoiceOrbProps {
  /** Initial conversation state. */
  defaultState?: AiVoiceState;
  /** Drive the orb from the real microphone while listening (asks permission). */
  liveMicrophone?: boolean;
  /** Hand the turn to the assistant after you stop talking (simulated). */
  autoReply?: boolean;
  onStateChange?: (state: AiVoiceState) => void;
  onEnd?: () => void;
  className?: string;
}

const LABELS: Record<AiVoiceState | "muted", string> = {
  idle: "Tap to talk",
  listening: "Listening…",
  speaking: "Speaking…",
  muted: "You're muted",
};

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

const EASE = [0.22, 1, 0.36, 1] as const;

export function AiVoiceOrb({
  defaultState = "idle",
  liveMicrophone = false,
  autoReply = true,
  onStateChange,
  onEnd,
  className,
}: AiVoiceOrbProps) {
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState<AiVoiceState>(defaultState);
  const [muted, setMuted] = useState(false);
  const [ended, setEnded] = useState(false);

  const level = useMotionValue(0);
  const smooth = useSpring(level, { stiffness: 260, damping: 22, mass: 0.6 });
  const scale = useTransform(smooth, [0, 1], [1, 1.12]);
  const innerRingScale = useTransform(smooth, [0, 1], [1, 1.18]);
  const midRingScale = useTransform(smooth, [0, 1], [0.94, 1.12]);
  const outerRingScale = useTransform(smooth, [0, 1], [0.88, 1.06]);

  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const changeState = useCallback(
    (next: AiVoiceState) => {
      setState(next);
      onStateChange?.(next);
    },
    [onStateChange]
  );

  // Follow the defaultState control without an effect
  const [syncedState, setSyncedState] = useState(defaultState);
  if (syncedState !== defaultState) {
    setSyncedState(defaultState);
    setState(defaultState);
    setEnded(false);
  }

  const releaseMic = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyserRef.current = null;
    if (ctxRef.current) {
      void ctxRef.current.close().catch(() => undefined);
      ctxRef.current = null;
    }
  }, []);

  // Acquire the microphone while listening (opt-in)
  useEffect(() => {
    if (!liveMicrophone || state !== "listening" || muted) return;
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
        if (!Ctor) return;
        const ctx = new Ctor();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        ctx.createMediaStreamSource(stream).connect(analyser);
        streamRef.current = stream;
        ctxRef.current = ctx;
        analyserRef.current = analyser;
      } catch {
        // Permission denied or no device — fall back to the simulated level
      }
    })();
    return () => {
      cancelled = true;
      releaseMic();
    };
  }, [liveMicrophone, state, muted, releaseMic]);

  // Level loop — writes straight to a motion value, no React renders
  useEffect(() => {
    if (ended) return;
    let frame = 0;
    const start = performance.now();
    const data = new Uint8Array(128);

    const loop = (now: number) => {
      const t = (now - start) / 1000;
      let next = 0;

      if (muted) {
        next = 0;
      } else if (state === "listening") {
        const analyser = analyserRef.current;
        if (analyser) {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          next = Math.min(1, (sum / data.length / 255) * 3.2);
        } else {
          // Simulated speech: bursts with small jitter
          const burst = Math.max(0, Math.sin(t * 2.3) * Math.sin(t * 0.9 + 1));
          next = burst * (0.55 + Math.random() * 0.35);
        }
      } else if (state === "speaking") {
        const phrase = Math.max(0, Math.sin(t * 1.4));
        next = phrase * (0.45 + 0.4 * Math.abs(Math.sin(t * 9.5)));
      } else {
        // Idle breathing
        next = 0.08 + 0.06 * Math.sin(t * 1.6);
      }

      level.set(reduceMotion ? next * 0.25 : next);
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [state, muted, ended, level, reduceMotion]);

  useEffect(
    () => () => {
      releaseMic();
      if (replyTimer.current) clearTimeout(replyTimer.current);
    },
    [releaseMic]
  );

  const tapOrb = () => {
    if (ended) {
      setEnded(false);
      changeState("idle");
      return;
    }
    if (replyTimer.current) clearTimeout(replyTimer.current);
    if (state === "listening") {
      if (autoReply) {
        changeState("speaking");
        replyTimer.current = setTimeout(() => changeState("idle"), 4200);
      } else {
        changeState("idle");
      }
    } else {
      setMuted(false);
      changeState("listening");
    }
  };

  const end = () => {
    if (replyTimer.current) clearTimeout(replyTimer.current);
    releaseMic();
    setMuted(false);
    setEnded(true);
    changeState("idle");
    onEnd?.();
  };

  const label = ended ? "Call ended · tap to restart" : muted ? LABELS.muted : LABELS[state];
  const speaking = !ended && state === "speaking";
  const orbFill = ended ? "#b0b7c3" : "#1f2123";
  const colorTransition = { duration: 0.42, ease: EASE };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "flex w-full max-w-[320px] flex-col items-center gap-[16px] font-['Plus_Jakarta_Sans',sans-serif] tracking-normal text-[#1f2123]",
          className
        )}
      >
        {/* Orb */}
        <button
          type="button"
          onClick={tapOrb}
          aria-label={state === "listening" ? "Stop talking" : "Start talking"}
          className="relative grid size-[176px] cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]"
        >
          {/* Outer ring — 1px solid stroke */}
          <motion.span
            aria-hidden
            style={{ scale: outerRingScale }}
            animate={{ opacity: ended ? 0 : 1 }}
            transition={colorTransition}
            className="absolute inset-0 rounded-full border border-[#1f2123]/[0.12]"
          />

          {/* Middle ring — faint solid wash */}
          <motion.span
            aria-hidden
            style={{ scale: midRingScale }}
            animate={{ opacity: ended ? 0 : 1 }}
            transition={colorTransition}
            className="absolute inset-[12px] rounded-full bg-[#1f2123]/[0.04]"
          />

          {/* Inner ring — hugs the orb */}
          <motion.span
            aria-hidden
            style={{ scale: innerRingScale }}
            animate={{ opacity: ended ? 0 : 1 }}
            transition={colorTransition}
            className="absolute inset-[24px] rounded-full bg-[#1f2123]/[0.08]"
          />

          {/* Orb */}
          <motion.span
            aria-hidden
            style={{ scale: ended ? 1 : scale }}
            className="relative block size-[128px]"
          >
            <motion.span
              initial={{ backgroundColor: orbFill }}
              animate={
                ended
                  ? { borderRadius: "50%", rotate: 0, backgroundColor: orbFill }
                  : {
                      borderRadius: [
                        "48% 52% 55% 45% / 50% 46% 54% 50%",
                        "55% 45% 48% 52% / 46% 55% 45% 54%",
                        "45% 55% 52% 48% / 54% 48% 52% 46%",
                        "48% 52% 55% 45% / 50% 46% 54% 50%",
                      ],
                      rotate: [0, 360],
                      backgroundColor: orbFill,
                    }
              }
              transition={
                ended
                  ? { duration: 0.42, ease: EASE }
                  : {
                      borderRadius: { duration: 6, repeat: Infinity, ease: "easeInOut" },
                      rotate: { duration: speaking ? 7 : 14, repeat: Infinity, ease: "linear" },
                      backgroundColor: colorTransition,
                    }
              }
              className="absolute inset-0"
            />
          </motion.span>
        </button>

        {/* State label */}
        <span className="relative flex h-[20px] items-center overflow-hidden" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={label}
              initial={{ y: 12, opacity: 0, filter: "blur(5px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={{ y: -12, opacity: 0, filter: "blur(5px)" }}
              transition={{ duration: 0.48, ease: EASE }}
              className="whitespace-nowrap text-[13px] font-medium leading-[19.5px] text-[#333]"
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </span>

        {/* Controls */}
        <div className="flex items-center gap-[8px]">
          <motion.button
            type="button"
            onClick={() => setMuted((m) => !m)}
            disabled={ended}
            aria-pressed={muted}
            aria-label={muted ? "Unmute microphone" : "Mute microphone"}
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className={cn(
              "grid size-[48px] cursor-pointer place-items-center rounded-full border transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:cursor-not-allowed disabled:opacity-40",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]",
              muted
                ? "border-[#111] bg-[#111] text-white hover:border-[#222] hover:bg-[#222]"
                : "border-[#d8dee9] bg-white text-[#1f2123] hover:border-[#b0b7c3] hover:bg-[#f7f9fb]"
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={muted ? "off" : "on"}
                initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.6, rotate: 20 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="grid"
              >
                {muted ? (
                  <MicOff className="size-[20px]" strokeWidth={2} />
                ) : (
                  <Mic className="size-[20px]" strokeWidth={2} />
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            onClick={end}
            disabled={ended}
            aria-label="End voice chat"
            whileTap={{ scale: 0.94 }}
            whileHover={{ rotate: 90 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="grid size-[48px] cursor-pointer place-items-center rounded-full bg-[#cc0615] text-white transition-[background-color,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]"
          >
            <X className="size-[20px]" strokeWidth={2.2} />
          </motion.button>
        </div>
      </div>
    </MotionConfig>
  );
}

export default AiVoiceOrb;
