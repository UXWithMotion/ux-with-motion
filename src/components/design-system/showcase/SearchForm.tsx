"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../ui/Button";
import { TextField } from "../ui/Field";
import { Icon } from "../ui/Icon";

/** Section heading ids and the words that should lead to them. */
const TARGETS: { id: string; words: string }[] = [
  { id: "ds-inputs", words: "inputs otp code phone stepper guests rating stars tags skills password calendar date upload file autocomplete currency" },
  { id: "ds-assistant", words: "ai assistant chat chatbot composer prompt reasoning code model sources suggestions history" },
  { id: "ds-finance", words: "finance balance card wallet ledger transactions budget payment send money watchlist stock stats status" },
  { id: "ds-charts", words: "charts line bar donut allocation heatmap graph revenue" },
  { id: "ds-data", words: "data states table invoices stepper inbox notifications empty timeline skeleton loading cookie banner spinner" },
  { id: "ds-showcase", words: "buttons select alert tree radio badge switch avatar tabs slider progress pagination sign up form accordion checklist toast menu" },
];

export function SearchForm() {
  const [query, setQuery] = useState("");
  const [miss, setMiss] = useState<string | null>(null);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const term = query.trim().toLowerCase();
    if (!term) return;
    const match = TARGETS.find(({ words }) => words.split(" ").some((word) => word.startsWith(term) || term.startsWith(word)));
    setMiss(match ? null : `Nothing called “${query.trim()}” on this page.`);
    if (match) document.getElementById(match.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <form role="search" className="flex items-start gap-2" onSubmit={onSubmit}>
      <TextField
        id="ds-page-search"
        type="search"
        aria-label="Search components on this page"
        placeholder="Search"
        tone="filled"
        className="min-w-0 flex-1"
        value={query}
        error={miss}
        onChange={(event) => {
          setQuery(event.target.value);
          setMiss(null);
        }}
        lead={<Icon name="search" className="text-(--ds-gray-9)" />}
      />
      <Button type="submit" className="mt-0.5">Submit</Button>
    </form>
  );
}
