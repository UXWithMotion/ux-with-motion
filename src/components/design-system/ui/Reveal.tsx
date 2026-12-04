"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type RevealProps = { children: ReactNode; delay?: number; className?: string; style?: CSSProperties };

/**
 * Fades its content in through a blur the first time it scrolls into view. The server renders
 * it visible and only elements still below the fold are hidden, so nothing depends on script.
 */
export function Reveal({ children, delay = 0, className, style }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    node.dataset.reveal = "hidden";
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        node.dataset.reveal = "shown";
        // Drop the transitions again so they never fight the component's own.
        timer = window.setTimeout(() => delete node.dataset.reveal, 1600);
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      delete node.dataset.reveal;
    };
  }, []);

  return (
    <div ref={ref} className={className} style={{ "--d": `${delay}ms`, ...style } as CSSProperties}>
      {children}
    </div>
  );
}
