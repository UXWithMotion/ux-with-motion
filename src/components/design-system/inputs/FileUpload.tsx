"use client";

import { useEffect, useRef, useState, type CSSProperties, type DragEvent } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";
import { Icon } from "../ui/Icon";
import { ITEM } from "../ui/motion";
import { Meter } from "../ui/Range";
import { Swap } from "../ui/Swap";

type Upload = { id: string; name: string; size: number; loaded: number; error?: string };

const MB = 1024 * 1024;
const LIMIT = 10 * MB;
const ACCEPT = ["image/png", "image/jpeg", "application/pdf"];
const TICK = 140;

const SAMPLES: Upload[] = [
  { id: "guidelines", name: "brand-guidelines.pdf", size: 3.7 * MB, loaded: 2.4 * MB },
  { id: "hero", name: "hero-motion.mp4", size: 3.7 * MB, loaded: 3.7 * MB },
];

const formatSize = (bytes: number) => (bytes < MB / 10 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / MB).toFixed(1)} MB`);
const isActive = (file: Upload) => !file.error && file.loaded < file.size;

function describe(file: Upload) {
  if (file.error) return file.error;
  return isActive(file) ? `${formatSize(file.loaded)} of ${formatSize(file.size)}` : formatSize(file.size);
}

/** Files stay in the browser: the progress is simulated and nothing is sent anywhere. */
export function FileUpload() {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const added = useRef(0);
  const inView = useInView(root, { amount: 0.4 });
  const [files, setFiles] = useState(SAMPLES);
  const [over, setOver] = useState(false);
  const running = inView && files.some(isActive);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setFiles((current) =>
        current.map((file) => (isActive(file) ? { ...file, loaded: Math.min(file.size, file.loaded + Math.max(file.size / 45, 1)) } : file)),
      );
    }, TICK);
    return () => window.clearInterval(timer);
  }, [running]);

  const add = (list: FileList | null) => {
    if (!list) return;
    const next = [...list].slice(0, 4).map((file): Upload => ({
      id: `added-${++added.current}`,
      name: file.name,
      size: file.size,
      loaded: 0,
      error: !ACCEPT.includes(file.type)
        ? "Upload failed. Use a PNG, JPG or PDF."
        : file.size > LIMIT ? "Upload failed. File is over 10 MB." : undefined,
    }));
    setFiles((current) => [...next, ...current].slice(0, 5));
  };
  const remove = (id: string) => setFiles((current) => current.filter((file) => file.id !== id));
  const onDrag = (event: DragEvent, active: boolean) => {
    event.preventDefault();
    setOver(active);
  };

  return (
    <div ref={root} className="flex flex-col gap-7">
      <button
        type="button"
        className={cn(
          "group relative flex w-full flex-col items-center gap-3 rounded-(--ds-r-card) px-6 py-7 text-center transition-colors duration-(--ds-t)",
          over ? "bg-(--ds-soft)" : "bg-(--ds-gray-2) hover:bg-(--ds-gray-3)",
        )}
        onClick={() => input.current?.click()}
        onDragEnter={(event) => onDrag(event, true)}
        onDragOver={(event) => onDrag(event, true)}
        onDragLeave={(event) => {
          if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) onDrag(event, false);
        }}
        onDrop={(event) => {
          onDrag(event, false);
          add(event.dataTransfer.files);
        }}
      >
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <rect
            x="0.5" y="0.5" width="100%" height="100%" fill="none" strokeDasharray="6 5"
            style={{
              width: "calc(100% - 1px)", height: "calc(100% - 1px)", rx: "var(--ds-r-card)",
              stroke: over ? "var(--ds-focus)" : "var(--ds-gray-7)", strokeWidth: over ? 1.5 : 1, transition: "stroke 160ms ease",
            } as CSSProperties}
          />
        </svg>
        <span className={cn(
          "grid size-12 place-items-center rounded-full border border-(--ds-gray-5) bg-(--ds-surface) transition-transform duration-240 ease-(--ds-out)",
          over ? "-translate-y-1 scale-110" : "group-hover:-translate-y-0.5",
        )}>
          <Icon name="upload" size={22} />
        </span>
        <Swap id={over ? "drop" : "idle"} y={6} className="ds-md">{over ? "Release to upload" : "Drop files here or browse"}</Swap>
        <span className="ds-cap text-(--ds-gray-11)">PNG, JPG or PDF up to 10 MB</span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={ACCEPT.join(",")}
        className="hidden"
        onChange={(event) => {
          add(event.target.files);
          event.target.value = "";
        }}
      />
      <ul className="flex flex-col gap-2.5" aria-label="Files">
        <AnimatePresence mode="popLayout" initial={false}>
          {files.map((file) => {
            const active = isActive(file);
            return (
              <motion.li
                key={file.id}
                layout="position"
                className="group flex items-center gap-3 rounded-[calc(14px*var(--ds-r))] border border-(--ds-gray-5) bg-(--ds-surface) px-3.5 py-3"
                {...ITEM}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-(--ds-r-control) bg-(--ds-gray-3)">
                  <Icon name={/\.(png|jpe?g)$/i.test(file.name) ? "image" : "file"} className="text-(--ds-gray-11)" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="ds-label truncate">{file.name}</span>
                  <div className={cn("grid transition-[grid-template-rows,opacity] duration-280 ease-(--ds-out)", active ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
                    <div className="overflow-hidden"><Meter label={`Uploading ${file.name}`} value={(file.loaded / file.size) * 100} className="my-1 h-1" /></div>
                  </div>
                  <span className={cn("ds-cap tabular-nums", file.error ? "text-(--ds-gray-12)" : "text-(--ds-gray-11)")}>{describe(file)}</span>
                </div>
                <button
                  type="button"
                  aria-label={file.error ? "Choose another file" : active ? `Cancel ${file.name}` : `Remove ${file.name}`}
                  className="-mr-1.5 grid size-8 shrink-0 place-items-center rounded-lg transition-colors duration-(--ds-t) hover:bg-(--ds-gray-3)"
                  onClick={() => {
                    remove(file.id);
                    if (file.error) input.current?.click();
                  }}
                >
                  <Swap id={file.error ? "retry" : active ? "cancel" : "done"}>
                    {file.error ? <Icon name="refresh" size={18} /> : active ? <Icon name="close" size={18} /> : (
                      <>
                        <Icon name="check" size={18} className="group-focus-within:hidden group-hover:hidden" />
                        <Icon name="close" size={18} className="hidden group-focus-within:block group-hover:block" />
                      </>
                    )}
                  </Swap>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}
