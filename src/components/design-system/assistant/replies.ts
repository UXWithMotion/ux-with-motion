/** Everything the assistant can say. Replies are written ahead of time; no model is called. */

export type Source = { site: string; title: string; href: string };
export type Reply = {
  text: string;
  reasoning: string;
  seconds: number;
  file: string;
  code: string;
  sources?: Source[];
};

export const MODELS = [
  { value: "motion-2", label: "Motion 2", hint: "Best for design and code" },
  { value: "motion-2-mini", label: "Motion 2 Mini", hint: "Fast answers, lower cost" },
  { value: "motion-vision", label: "Motion Vision", hint: "Understands screenshots" },
] as const;
export type ModelId = (typeof MODELS)[number]["value"];

export const PRESS: Reply = {
  text: "Add a 2% scale-down on :active and a 120 ms spring back. Keep the shadow, but shorten it while pressed so the button reads as pushed in.",
  reasoning: "Checked the button tokens, compared press states in the library, then picked a spring that matches the existing hover timing.",
  seconds: 6,
  file: "button.tsx",
  code: `<motion.button
  whileTap={{ scale: 0.98 }}
  transition={{ type: "spring" }}
>
  Continue
</motion.button>`,
  sources: [
    { site: "motion.dev", title: "Spring animations and gesture timing", href: "https://motion.dev/docs/react-gestures" },
    { site: "uxwithmotion.com", title: "Button states and press feedback", href: "/components/buttons" },
  ],
};

const LOADING: Reply = {
  text: "Swap the label for a spinner through a short blur, and keep the width fixed so nothing around the button moves. Set aria-busy while it runs, and leave the button focusable.",
  reasoning: "Compared three loading patterns, dropped the ones that resize the button, then checked what a screen reader announces.",
  seconds: 4,
  file: "loading-button.tsx",
  code: `<button aria-busy={loading}>
  <Swap id={loading ? "busy" : "idle"}>
    {loading && <Spinner size={18} />}
    {loading ? "Saving" : "Save"}
  </Swap>
</button>`,
};

const CSS: Reply = {
  text: "Here is the same press in plain CSS. The transition is short and eases out, so the release feels quick without any JavaScript.",
  reasoning: "Translated the spring into the closest CSS curve, then shortened it so repeated presses never queue up.",
  seconds: 3,
  file: "button.css",
  code: `.button {
  transition: transform 120ms ease-out;
}
.button:active {
  transform: scale(0.98);
}`,
};

const HERO: Reply = {
  text: "Lead with one sentence about what people can do, follow with a single line of proof, and give the section one primary action. Let the heading arrive first and the button 60 ms later.",
  reasoning: "Looked at how the headings on this page are set, reused that scale, then cut the copy to a single action.",
  seconds: 5,
  file: "hero.tsx",
  code: `<section className="hero">
  <h1>Motion you can copy</h1>
  <p>Pick a component. Ship it today.</p>
  <Button>Browse components</Button>
</section>`,
};

const CHART: Reply = {
  text: "Revenue climbs from ₹3.0L in January to ₹6.9L in December while expenses go from ₹2.4L to ₹4.5L. The gap between the two lines is your margin, and it is widest in December.",
  reasoning: "Read both series month by month, compared the first and last points, then measured where the gap peaks.",
  seconds: 5,
  file: "margin.ts",
  code: `const margin = months.map(
  ({ revenue, expenses }) =>
    revenue - expenses,
);

const best = Math.max(...margin);`,
};

const INVOICES: Reply = {
  text: "The three latest invoices total ₹93,700. Aarav’s ₹24,500 is paid, Lena’s ₹8,200 is pending, and Riya’s ₹61,000 is overdue, so start with a reminder to Riya.",
  reasoning: "Grouped the recent invoices by status, added them up, then sorted what is left by how late it is.",
  seconds: 4,
  file: "invoices.json",
  code: `{
  "paid": 24500,
  "pending": 8200,
  "overdue": 61000,
  "next": "Remind INV-2039"
}`,
};

const LIFT: Reply = {
  text: "Raise the card by 4px, deepen the shadow at the same time, and keep both under 200 ms. Only do it on devices that can hover, so it never sticks on touch screens.",
  reasoning: "Compared lift distances on the cards below, then checked the effect against touch input.",
  seconds: 4,
  file: "card.css",
  code: `@media (hover: hover) {
  .card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
  }
}`,
};

const ONBOARDING: Reply = {
  text: "Cut the first screen to one question and move the rest into the product. People finish a step when they can see why it is there.",
  reasoning: "Read the five onboarding screens in order and marked every question that could wait.",
  seconds: 7,
  file: "onboarding.ts",
  code: `export const steps = [
  "Pick a font",
  "Pick an accent",
  "Copy the tokens",
];`,
};

const DARK: Reply = {
  text: "Keep step 9 the same in both themes and rebuild steps 1 to 8 from the page colour up. Text stays on steps 11 and 12, so contrast holds without a second set of components.",
  reasoning: "Compared both gray ramps, checked the text steps against each background, then kept the solid unchanged.",
  seconds: 6,
  file: "dark.css",
  code: `[data-theme="dark"] {
  --background: #111113;
  --gray-2: #18191b;
  --gray-11: #b2b4b7;
  --gray-12: #eeeef0;
}`,
};

const RULES: { words: RegExp; reply: Reply }[] = [
  { words: /load|spinner|busy/i, reply: LOADING },
  { words: /css|plain|stylesheet/i, reply: CSS },
  { words: /hero|landing|headline|heading/i, reply: HERO },
  { words: /chart|graph|revenue|expense/i, reply: CHART },
  { words: /invoice|bill|overdue/i, reply: INVOICES },
  { words: /card|hover|lift|pricing/i, reply: LIFT },
  { words: /onboard|copy|word/i, reply: ONBOARDING },
  { words: /dark|token|theme|colou?r/i, reply: DARK },
  { words: /press|tactile|tap|button/i, reply: PRESS },
];

export function replyTo(prompt: string): Reply {
  const match = RULES.find(({ words }) => words.test(prompt));
  if (match) return match.reply;
  return {
    ...PRESS,
    sources: undefined,
    seconds: 1,
    text: "Replies on this page are written ahead of time, so I cannot answer that one. Ask about buttons, cards, charts, invoices or dark mode to see a full example.",
    reasoning: "Looked for a prepared answer and did not find one that fits.",
  };
}

export const FOLLOW_UP = "I can add a loading state next, or show you the plain CSS version.";
export const CHAT_SUGGESTIONS = ["Add a loading state", "Show the CSS"];
export const PROMPT_SUGGESTIONS = ["Write a hero section", "Explain this chart", "Summarise invoices"];

export type ChatMessage = { id: number; role: "user" | "assistant"; text: string; sources?: Source[] };
export type Chat = { id: string; title: string; when: string; messages: ChatMessage[]; reply: Reply };

const exchange = (id: number, prompt: string, reply: Reply): ChatMessage[] => [
  { id, role: "user", text: prompt },
  { id: id + 1, role: "assistant", text: reply.text, sources: reply.sources },
];

export const CHATS: Chat[] = [
  { id: "pricing", title: "Pricing table ideas", when: "2h", reply: PRESS, messages: exchange(1, "Make the primary button feel more tactile on press.", PRESS) },
  { id: "onboarding", title: "Onboarding copy review", when: "Yesterday", reply: ONBOARDING, messages: exchange(11, "Our first screen asks five questions. Is that too many?", ONBOARDING) },
  { id: "dark", title: "Dark mode tokens", when: "Mon", reply: DARK, messages: exchange(21, "How should the gray scale change in dark mode?", DARK) },
];
