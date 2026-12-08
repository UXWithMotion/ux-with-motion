"use client";

import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

const initialMembers = [
  { initial: "M", palette: "bg-[#eee9fc] text-[#6749c6]" },
  { initial: "Y", palette: "bg-[#e8f1fd] text-[#2766b3]" },
  { initial: "S", palette: "bg-[#fcecee] text-[#b32c42]" },
];

const avatarClass =
  "relative -ml-1.5 grid size-8 shrink-0 place-items-center rounded-full border-2 border-white text-xs font-semibold sm:size-10 sm:text-sm";

export function MorphingShareInvite() {
  const id = useId();
  const reduceMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const confirmationTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const address = email.trim();
  const normalizedAddress = address.toLowerCase();
  const transition = {
    duration: reduceMotion ? 0 : 0.62,
    ease: [0.2, 0.72, 0.2, 1] as const,
  };

  useEffect(() => () => clearTimeout(confirmationTimer.current), []);

  function invite(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!normalizedAddress) return;
    if (members.includes(normalizedAddress)) {
      inputRef.current?.setCustomValidity("This person is already a member.");
      inputRef.current?.reportValidity();
      return;
    }

    setMembers((previous) => [...previous, normalizedAddress]);
    setEmail("");
    setConfirmed(true);
    inputRef.current?.focus({ preventScroll: true });
    clearTimeout(confirmationTimer.current);
    confirmationTimer.current = setTimeout(() => setConfirmed(false), 1400);
  }

  return (
    <LayoutGroup id={id}>
      <section
        aria-labelledby={`${id}-title`}
        className="mx-2 w-full min-w-0 max-w-[520px] rounded-[22px] border border-[#eeefeb] bg-white p-3 text-[#202120] shadow-[0_12px_30px_#171b1510] sm:px-5 sm:py-4"
      >
        <h2 id={`${id}-title`} className="text-base font-semibold tracking-tight sm:text-lg">
          Share “Q4 roadmap”
        </h2>
        <p className="mt-0.5 text-xs text-[#646761] sm:text-sm">
          People you invite can edit this file
        </p>
        <div className="my-2.5 flex items-center justify-between gap-2 sm:my-3">
          <div className="flex min-w-0 flex-wrap pl-1.5" aria-hidden="true">
            {initialMembers.map(({ initial, palette }) => (
              <span key={initial} className={`${avatarClass} ${palette}`}>{initial}</span>
            ))}
            {members.map((member) => (
              <motion.span
                key={member}
                layoutId={`invite-${member}`}
                transition={transition}
                title={member}
                className={`${avatarClass} bg-[#e5f4ed] text-[#2d7954]`}
              >
                {member.charAt(0).toUpperCase()}
              </motion.span>
            ))}
          </div>
          <span role="status" className="shrink-0 text-xs text-[#646761]">
            {initialMembers.length + members.length} members
          </span>
        </div>
        <form onSubmit={invite} className="flex items-stretch gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-2xl border border-[#dedfdb] p-1 focus-within:ring-2 focus-within:ring-[#d8eee3]">
            <motion.div
              layoutId={address && !members.includes(normalizedAddress) ? `invite-${normalizedAddress}` : undefined}
              transition={transition}
              className={`flex min-w-0 items-center gap-1.5 rounded-full px-1.5 py-0.5 ${address ? "bg-[#f1f2f2]" : "w-full"}`}
            >
              {address && (
                <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-[#e5f4ed] text-xs font-semibold text-[#2d7954]">
                  {address.charAt(0).toUpperCase()}
                </span>
              )}
              <input
                ref={inputRef}
                type="email"
                required
                autoComplete="off"
                aria-label="Invite email"
                placeholder="Enter email address"
                value={email}
                onChange={(event) => {
                  event.currentTarget.setCustomValidity("");
                  setEmail(event.currentTarget.value);
                }}
                className={`min-w-0 bg-transparent py-1 text-sm outline-none ${address ? "w-28" : "w-full"}`}
              />
            </motion.div>
          </div>
          <button
            type="submit"
            className="relative min-h-9 shrink-0 rounded-2xl bg-[#222322] px-4 text-sm font-semibold text-white transition hover:bg-[#343734] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#438366] motion-safe:active:scale-[.96]"
          >
            Invite
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ opacity: confirmed ? 1 : 0, x: confirmed || reduceMotion ? 0 : 3 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
              className="absolute right-1 top-1 text-[10px] text-[#b3e4ca]"
            >
              ✓
            </motion.span>
          </button>
        </form>
      </section>
    </LayoutGroup>
  );
}
