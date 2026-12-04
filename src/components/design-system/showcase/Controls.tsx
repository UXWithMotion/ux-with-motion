"use client";

import { useEffect, useState } from "react";
import { Icon } from "../ui/Icon";
import { Pagination } from "../ui/Pagination";
import { Meter, Slider } from "../ui/Range";
import { Segmented } from "../ui/Segmented";
import { Swap } from "../ui/Swap";

const PERIODS = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
] as const;
type Period = (typeof PERIODS)[number]["value"];

export function RangeControls() {
  const [period, setPeriod] = useState<Period>("weekly");
  const [volume, setVolume] = useState(64);
  const [progress, setProgress] = useState(60);
  const [uploading, setUploading] = useState(false);
  const complete = progress >= 100;

  useEffect(() => {
    if (!uploading) return;
    const timer = window.setInterval(() => {
      setProgress((value) => {
        const next = Math.min(100, value + 4);
        if (next === 100) setUploading(false);
        return next;
      });
    }, 160);
    return () => window.clearInterval(timer);
  }, [uploading]);

  return (
    <div className="flex flex-col gap-5">
      <Segmented label="Period" value={period} options={PERIODS} onChange={setPeriod} />
      <div className="flex flex-col gap-2">
        <div className="flex justify-between">
          <span className="ds-sm text-(--ds-gray-11)">Volume</span>
          <span className="ds-label tabular-nums">{volume}%</span>
        </div>
        <Slider label="Volume" value={volume} onChange={setVolume} />
      </div>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          className="group flex items-center justify-between rounded"
          aria-label={uploading ? "Pause upload" : complete ? "Restart upload" : "Resume upload"}
          onClick={() => {
            if (complete) setProgress(0);
            setUploading(!uploading);
          }}
        >
          <span className="ds-sm inline-flex items-center gap-1.5 text-(--ds-gray-11)">
            <Swap id={complete ? "done" : "busy"} y={6}>{complete ? "Upload complete" : "Uploading files"}</Swap>
            <Icon
              name={uploading ? "stop" : complete ? "refresh" : "upload"}
              size={14}
              className="opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          </span>
          <span className="ds-label tabular-nums">{progress}%</span>
        </button>
        <Meter label="Uploading files" value={progress} />
      </div>
    </div>
  );
}

export function PagesDemo() {
  const [page, setPage] = useState(2);
  return (
    <div className="flex justify-center">
      <Pagination label="Example pages" page={page} count={10} onChange={setPage} />
    </div>
  );
}
