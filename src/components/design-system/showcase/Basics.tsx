"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar, Tooltip } from "../ui/Bits";
import { Button, IconButton } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { EASE_OUT, POP } from "../ui/motion";
import { Select } from "../ui/Select";
import { Swap } from "../ui/Swap";
import { RadioGroup, Switch } from "../ui/Toggles";
import { useSavedLibrary } from "../library/SavedLibrary";

const COUNTRIES = ["Australia", "Brazil", "Canada", "France", "Germany", "India", "Japan", "Singapore", "United Kingdom", "United States"]
  .map((name) => ({ value: name, label: name }));

export function CountrySelect() {
  const [country, setCountry] = useState("India");
  return (
    <div className="flex flex-col gap-1.5">
      <span aria-hidden="true" className="ds-label">Country</span>
      <Select label="Country" value={country} options={COUNTRIES} onChange={setCountry} />
    </div>
  );
}

export function UpgradeAlert() {
  const [open, setOpen] = useState(true);
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {open ? (
        <motion.div
          key="alert"
          role="status"
          className="flex gap-3 rounded-(--ds-r-card) bg-(--ds-soft) p-4 text-(--ds-on-soft)"
          {...POP}
        >
          <Icon name="info" className="mt-px" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="ds-md">Please upgrade to the new version</p>
            <p className="ds-sm text-(--ds-gray-11)">New components and motion presets are ready.</p>
          </div>
          <button type="button" aria-label="Dismiss" className="-m-2 -ml-3 grid size-9 place-items-center self-start rounded-full transition-transform duration-150 hover:rotate-90" onClick={() => setOpen(false)}>
            <Icon name="close" size={18} />
          </button>
        </motion.div>
      ) : (
        <motion.div key="restore" {...POP}>
          <Button variant="ghost" size="sm" className="-ml-5" onClick={() => setOpen(true)}>Show callout again</Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const PLANS = [{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }] as const;

export function PlanRadios() {
  const [plan, setPlan] = useState<"monthly" | "yearly">("monthly");
  return <RadioGroup name="ds-plan" label="Billing period" value={plan} options={PLANS} onChange={setPlan} />;
}

export const SAVED_NAME = "Icon button set";

export function IconActions() {
  const { items, save, remove } = useSavedLibrary();
  const [on, setOn] = useState({ star: false, bell: false, heart: false });
  const [shared, setShared] = useState(false);
  const [digest, setDigest] = useState(false);
  const [motionOn, setMotionOn] = useState(true);
  const saved = items.includes(SAVED_NAME);
  const toggle = (key: keyof typeof on) => setOn((current) => ({ ...current, [key]: !current[key] }));

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      window.setTimeout(() => setShared(false), 1500);
    } catch {
      setShared(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex gap-2">
        <Tooltip label={on.star ? "Starred" : "Star"}>
          <IconButton icon="star" label="Star" variant="primary" size={40} aria-pressed={on.star} onClick={() => toggle("star")}>
            <span className="ds-bump"><Icon name="star" filled={on.star} /></span>
          </IconButton>
        </Tooltip>
        <Tooltip label={saved ? "Saved" : "Save"}>
          <IconButton icon="bookmark" label="Save to library" variant="secondary" size={40} aria-pressed={saved} onClick={() => (saved ? remove(SAVED_NAME) : save(SAVED_NAME))}>
            <span className="ds-bump"><Icon name="bookmark" filled={saved} /></span>
          </IconButton>
        </Tooltip>
        <Tooltip label={on.bell ? "Notifications on" : "Notify me"}>
          <IconButton icon="bell" label="Notify me" variant="secondary" size={40} aria-pressed={on.bell} onClick={() => toggle("bell")}>
            <span className="ds-ring"><Icon name="bell" filled={on.bell} /></span>
          </IconButton>
        </Tooltip>
        <Tooltip label={on.heart ? "Liked" : "Like"}>
          <IconButton icon="heart" label="Like" variant="outline" size={40} aria-pressed={on.heart} onClick={() => toggle("heart")}>
            <span className="ds-bump"><Icon name="heart" filled={on.heart} /></span>
          </IconButton>
        </Tooltip>
        <Tooltip label={shared ? "Link copied" : "Copy link"}>
          <IconButton icon="share" label={shared ? "Link copied" : "Copy link to this page"} variant="outline" size={40} onClick={share}>
            <Swap id={shared ? "done" : "share"}><Icon name={shared ? "check" : "share"} /></Swap>
          </IconButton>
        </Tooltip>
      </div>
      <div className="flex gap-2">
        <Switch label="Weekly digest" checked={digest} onChange={setDigest} />
        <Switch label="Motion previews" checked={motionOn} onChange={setMotionOn} />
      </div>
    </div>
  );
}

export function ProfileCard({ name, email, initials }: { name: string; email: string; initials: string }) {
  const [following, setFollowing] = useState(false);
  return (
    <div className="ds-card ds-row-hover flex items-center gap-3 p-3.5">
      <Avatar>{initials}</Avatar>
      <div className="min-w-0 flex-1">
        <p className="ds-md truncate">{name}</p>
        <p className="ds-sm truncate text-(--ds-gray-11)">{email}</p>
      </div>
      <motion.div layout transition={{ duration: 0.24, ease: EASE_OUT }}>
        <Button
          variant={following ? "outline" : "secondary"}
          size="sm"
          aria-pressed={following}
          aria-label={`Follow ${name}`}
          style={following ? { paddingInline: 14 } : undefined}
          onClick={() => setFollowing(!following)}
        >
          <Swap id={following ? "on" : "off"} y={6}>{following ? "Following" : "Follow"}</Swap>
        </Button>
      </motion.div>
    </div>
  );
}
