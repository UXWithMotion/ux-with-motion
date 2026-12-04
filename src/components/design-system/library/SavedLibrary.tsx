"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";

type SavedLibraryValue = {
  items: readonly string[];
  /** Counts up on every save so the toast can restart its timer. */
  saves: number;
  save: (item: string) => void;
  remove: (item: string) => void;
};

const SavedLibraryContext = createContext<SavedLibraryValue | null>(null);

export function useSavedLibrary(): SavedLibraryValue {
  const value = use(SavedLibraryContext);
  if (!value) throw new Error("useSavedLibrary must be used inside SavedLibraryProvider");
  return value;
}

/** Connects the bookmark button, the toast and the empty state further down the page. */
export function SavedLibraryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<readonly string[]>([]);
  const [saves, setSaves] = useState(0);

  const save = useCallback((item: string) => {
    setItems((current) => (current.includes(item) ? current : [item, ...current]));
    setSaves((count) => count + 1);
  }, []);
  const remove = useCallback((item: string) => setItems((current) => current.filter((entry) => entry !== item)), []);
  const value = useMemo(() => ({ items, saves, save, remove }), [items, saves, save, remove]);

  return <SavedLibraryContext value={value}>{children}</SavedLibraryContext>;
}
