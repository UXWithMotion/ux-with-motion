"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type CopyState = { id: string; ok: boolean } | null;

/** Copies text and reports which item was copied for a moment afterwards. */
export function useCopy(resetAfter = 1600) {
  const [state, setState] = useState<CopyState>(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string, id = "copied") => {
      let ok = true;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        ok = false;
      }
      setState({ id, ok });
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setState(null), resetAfter);
    },
    [resetAfter],
  );

  return { state, copy };
}
