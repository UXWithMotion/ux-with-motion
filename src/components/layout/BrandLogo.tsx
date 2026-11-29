"use client";

import React, { useEffect, useId, useRef } from "react";
import { motion, useAnimate, useReducedMotion } from "framer-motion";

export interface BrandLogoProps {
  className?: string;
}

const COIN_FACE_PATH =
  "M47.4799 18.3281C45.8411 11.8352 43.2043 8.39233 37.4538 4.92018C19.4609 -2.49472 2.65272 15.5408 5.16627 33.2528C5.52534 35.7875 6.23279 37.678 7.25017 39.9996C10.2214 44.775 13.9883 48.3923 19.4977 49.6896C29.758 52.1046 40.1293 45.1236 44.8256 36.2996C46.3182 33.4957 46.9183 31.1546 47.6611 28.187C47.4799 25.2012 47.4306 21.0621 47.4799 18.3281Z";

const EXIT_OFFSET = -40;
const ENTRY_OFFSET = 40;
const GENTLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function PointerArrowPaths() {
  return (
    <>
      <path
        d="M12.1771 12.0476C19.4608 15.6013 27.1811 18.8908 34.4825 22.4206C37.4538 23.8569 44.727 26.7947 46.8199 28.6412C44.2359 28.8718 34.817 31.1794 32.3685 32.1598C31.6046 33.0945 29.443 43.7544 28.1352 46.6024C26.7763 42.9711 24.2504 38.0196 22.5712 34.3989L12.1771 12.0476Z"
        fill="#181718"
      />
      <path
        d="M17.2007 16.989C18.6564 17.1261 38.4219 26.4952 40.5464 27.7854C39.8424 27.9333 39.1013 28.0636 38.3937 28.1991C36.9345 28.6233 31.6538 29.7745 30.6575 30.3624C26.5193 26.5093 21.1999 21.1283 17.2007 16.989Z"
        fill="#DADBDE"
      />
    </>
  );
}

/**
 * Interactive 3D coin + pointer mark for UX With Motion.
 * Runs once per hover/focus: launches the arrow out top-left while the
 * incoming arrow glides seamlessly in from the opposite bottom-right edge.
 */
export function BrandLogo({ className = "" }: BrandLogoProps) {
  const shouldReduceMotion = useReducedMotion();
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = `brand-coin-face-${rawId}`;
  const sheenId = `brand-coin-sheen-${rawId}`;

  const [scope, animate] = useAnimate<HTMLDivElement>();
  const runningRef = useRef(false);
  const playedThisHoverRef = useRef(false);
  const activeArrowRef = useRef<"a" | "b">("a");
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const playOnce = async () => {
    if (playedThisHoverRef.current || runningRef.current) return;
    playedThisHoverRef.current = true;
    runningRef.current = true;

    try {
      if (shouldReduceMotion) {
        await animate(
          "[data-coin]",
          { scale: [1, 0.97, 1] },
          { duration: 0.24, ease: "easeOut" }
        );
        return;
      }

      const outSelector =
        activeArrowRef.current === "a" ? "[data-arrow-a]" : "[data-arrow-b]";
      const inSelector =
        activeArrowRef.current === "a" ? "[data-arrow-b]" : "[data-arrow-a]";

      await animate(
        inSelector,
        { x: ENTRY_OFFSET, y: ENTRY_OFFSET, scale: 0.9 },
        { duration: 0 }
      );

      await Promise.all([
        animate(
          outSelector,
          { x: EXIT_OFFSET, y: EXIT_OFFSET, scale: 0.9 },
          { duration: 0.36, ease: GENTLE_EASE }
        ),
        animate(
          inSelector,
          { x: 0, y: 0, scale: 1 },
          { duration: 0.36, ease: GENTLE_EASE }
        ),
        animate(
          "[data-coin]",
          { rotate: [0, -2.5, 0], scale: [1, 0.985, 1] },
          { duration: 0.36, times: [0, 0.45, 1], ease: GENTLE_EASE }
        ),
        animate(
          "[data-streaks]",
          { opacity: [0, 0.34, 0], x: [5, -14], y: [5, -14] },
          { duration: 0.3, ease: "easeOut" }
        ),
        animate(
          "[data-sheen]",
          { opacity: [0, 0.48, 0], x: [-28, 36] },
          { duration: 0.36, ease: GENTLE_EASE }
        ),
      ]);

      if (!mountedRef.current) return;

      await animate(
        outSelector,
        { x: ENTRY_OFFSET, y: ENTRY_OFFSET, scale: 0.9 },
        { duration: 0 }
      );
      activeArrowRef.current = activeArrowRef.current === "a" ? "b" : "a";
    } catch {
      // Ignore cancelled animations on unmount
    } finally {
      runningRef.current = false;
    }
  };

  const handleStart = () => {
    void playOnce();
  };

  const handleEnd = () => {
    playedThisHoverRef.current = false;
  };

  return (
    <motion.div
      ref={scope}
      onMouseEnter={handleStart}
      onMouseLeave={handleEnd}
      onFocus={handleStart}
      onBlur={handleEnd}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
      className={`relative w-[48.97px] h-[51px] shrink-0 select-none ${className}`}
    >
      <svg
        width="49"
        height="51"
        viewBox="0 0 48.9735 51"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="size-full overflow-visible block"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={COIN_FACE_PATH} />
          </clipPath>
          <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g data-coin style={{ transformOrigin: "24.5px 25.5px" }}>
          {/* Coin base fill */}
          <path
            d="M4.42858 41.4712C3.09433 40.364 1.2109 35.7452 0.776131 34.0378C-4.31793 13.9796 16.5793 -8.72875 36.6792 3.3986C57.1593 13.3097 49.8932 43.2912 30.7068 49.848C25.6497 51.5766 19.6527 51.4111 14.8244 49.0031C11.8074 47.4084 5.98285 44.5216 4.42858 41.4712Z"
            fill="#DADBDE"
          />

          {/* Clipped interior layer: sheen + speed streaks + dual cursor arrows */}
          <g clipPath={`url(#${clipId})`}>
            <g data-sheen opacity={0}>
              <rect
                x="-10"
                y="-10"
                width="22"
                height="72"
                fill={`url(#${sheenId})`}
                transform="rotate(-28 24 25)"
              />
            </g>

            <g data-streaks opacity={0}>
              <line
                x1="28"
                y1="38"
                x2="40"
                y2="49"
                stroke="#181718"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line
                x1="36"
                y1="27"
                x2="47"
                y2="37"
                stroke="#181718"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>

            <motion.g
              data-arrow-a
              initial={{ x: 0, y: 0, scale: 1 }}
              style={{ transformOrigin: "29px 29px" }}
            >
              <PointerArrowPaths />
            </motion.g>

            <motion.g
              data-arrow-b
              initial={{ x: ENTRY_OFFSET, y: ENTRY_OFFSET, scale: 0.9 }}
              style={{ transformOrigin: "29px 29px" }}
            >
              <PointerArrowPaths />
            </motion.g>
          </g>

          {/* 3D Outer rim & right side highlight sit cleanly above clip */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M0.776159 34.0381C-4.3179 13.9799 16.5794 -8.72878 36.6793 3.39857C57.1594 13.3096 49.8932 43.2912 30.707 49.848C25.6499 51.5766 19.6526 51.4111 14.8243 49.0031C11.8073 47.4084 5.98295 44.5217 4.42861 41.4714L4.36569 41.4169C3.03591 40.2207 1.20421 35.7189 0.776159 34.0381ZM47.4799 18.3281C45.8411 11.8352 43.2043 8.39233 37.4538 4.92018C19.4609 -2.49472 2.65272 15.5408 5.16627 33.2528C5.52534 35.7875 6.23279 37.678 7.25017 39.9996C10.2214 44.775 13.9883 48.3923 19.4977 49.6896C29.758 52.1046 40.1293 45.1236 44.8256 36.2996C46.3182 33.4957 46.9183 31.1546 47.6611 28.187C47.4799 25.2012 47.4306 21.0621 47.4799 18.3281Z"
            fill="black"
          />
          <path
            d="M47.4799 18.3286C48.6839 21.7988 48.654 24.6386 47.6612 28.1872L47.6454 28.0499L47.6225 27.8193C47.3461 25.1878 47.4306 21.0625 47.4799 18.3286Z"
            fill="#DADBDE"
          />
        </g>
      </svg>
    </motion.div>
  );
}
