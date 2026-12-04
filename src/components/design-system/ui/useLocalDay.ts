import { useMemo, useSyncExternalStore } from "react";
import { toKey, type Day } from "@/lib/design-system/format";

const subscribe = () => () => {};
const localKey = () => {
  const now = new Date();
  return toKey({ year: now.getFullYear(), month: now.getMonth(), date: now.getDate() });
};

/** The server only knows the UTC date. This renders that first, then moves to the visitor's own day. */
export function useLocalDay(serverDay: Day): Day {
  const key = useSyncExternalStore(subscribe, localKey, () => toKey(serverDay));
  return useMemo(() => ({ year: Math.floor(key / 10000), month: Math.floor(key / 100) % 100, date: key % 100 }), [key]);
}
