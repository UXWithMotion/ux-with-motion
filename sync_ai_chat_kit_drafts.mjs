// Creates the AI Chat Kit components as DRAFTS, mirroring the Admin Component
// Builder's createComponent() insert (status "draft", order 0, react source + prompt).
// Drafts are not shown on the public site; review and publish them from /admin/components.
//
//   node sync_ai_chat_kit_drafts.mjs --dry   # preview only, no writes
//   node sync_ai_chat_kit_drafts.mjs         # create the drafts
//   node sync_ai_chat_kit_drafts.mjs --update  # refresh source + prompt of rows that are still drafts
//
// Existing registry IDs are skipped on create, so it is safe to re-run.
// --update never touches a row you have already published.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const require = createRequire(path.join(root, "package.json"));
const { createClient } = require("@supabase/supabase-js");
const { generateDetailedComponentPrompt } = await import(
  path.join(root, "src/lib/admin/components/promptGenerator.ts")
);

const dry = process.argv.includes("--dry");
const update = process.argv.includes("--update");

// Reading order in the admin list (it sorts created_at DESC within order 0,
// so rows are inserted in reverse).
const COMPONENTS = [
  {"id": "ai-prompt-suggestions", "name": "AI Prompt Suggestions", "file": "AiPromptSuggestions", "description": "The empty state of a new chat: a segmented topic control with a sliding indicator and squircle starter cards that tilt their icon and swap with a staggered fade.", "tags": ["AI", "Chat", "Empty State", "Cards", "Framer Motion"]},
  {"id": "ai-chat-message", "name": "AI Chat Message", "file": "AiChatMessage", "description": "A full chat turn: user bubble plus an assistant reply that streams in word-by-word with a soft blur reveal, then squircle copy, retry, read-aloud and feedback actions.", "tags": ["AI", "Chat", "Streaming", "Micro-interaction", "Framer Motion"]},
  {"id": "ai-typing-indicator", "name": "AI Typing Indicator", "file": "AiTypingIndicator", "description": "The assistant-is-working state in three styles — bouncing dots, a letter-by-letter opacity wave, or an orbiting spark — with status copy that cycles thinking → searching → writing.", "tags": ["AI", "Chat", "Loading", "Shimmer", "Framer Motion"]},
  {"id": "ai-model-picker", "name": "AI Model Picker", "file": "AiModelPicker", "description": "A chat model switcher: a squircle popover opens from the trigger, each row fades its own hover wash, the active model pops a check, plus an extended-thinking switch.", "tags": ["AI", "Chat", "Dropdown", "Keyboard", "Framer Motion"]},
  {"id": "ai-tool-call-card", "name": "AI Tool Call Card", "file": "AiToolCallCard", "description": "An agent showing its work: steps move pending → running → done along a filling rail, search results pop in, and the header waves while working then settles with replay.", "tags": ["AI", "Chat", "Agent", "Progress", "Framer Motion"]},
  {"id": "ai-source-citations", "name": "AI Source Citations", "file": "AiSourceCitations", "description": "Perplexity-style sources: favicon stack, squircle source tiles and inline numbered citations linked both ways on hover, with a +N more tile that expands into a grid.", "tags": ["AI", "Chat", "Search", "Citations", "Framer Motion"]},
  {"id": "ai-follow-up-questions", "name": "AI Follow-up Questions", "file": "AiFollowUpQuestions", "description": "A Related list under an answer: rows cascade in, nudge and swap plus for arrow on hover, and a picked question spins then confirms with a check.", "tags": ["AI", "Chat", "List", "Micro-interaction", "Framer Motion"]},
  {"id": "ai-code-block", "name": "AI Code Block", "file": "AiCodeBlock", "description": "How an assistant hands you code: file tabs with a sliding underline, copy that swaps to Copied, soft wrap, line numbers, light highlighting and streamed-in lines.", "tags": ["AI", "Chat", "Code", "Copy", "Framer Motion"]},
  {"id": "ai-chat-sidebar", "name": "AI Chat Sidebar", "file": "AiChatSidebar", "description": "Conversation history for a chat app: date-grouped threads with per-row hover washes, live search, hover pin/delete, New chat that slides in, and a collapse-to-rail control.", "tags": ["AI", "Chat", "Sidebar", "Navigation", "Framer Motion"]},
  {"id": "ai-voice-orb", "name": "AI Voice Orb", "file": "AiVoiceOrb", "description": "Voice mode centrepiece: a solid ink orb with rings that breathe when idle, swell with your voice while listening and pulse when speaking, with mute and end controls.", "tags": ["AI", "Chat", "Voice", "Audio", "Framer Motion"]},
];

const RESERVED = new Set(["buttons", "design-system", "micro-interactions", "admin", "api", "login", "auth", "sitemap.xml", "robots.txt", "components", "privacy", "terms"]);

const env = fs.readFileSync(path.join(root, ".env.local"), "utf8");
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=([^\r\n]+)/)?.[1]?.trim();
const key = env.match(/SUPABASE_SECRET_KEY=([^\r\n]+)/)?.[1]?.trim();
if (!url || !key) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}
const supabase = createClient(url, key);

for (const c of [...COMPONENTS].reverse()) {
  const registryId = c.id.trim().toLowerCase();
  if (RESERVED.has(registryId)) throw new Error(`Reserved slug: ${registryId}`);

  const { data: existing, error: checkError } = await supabase
    .from("components")
    .select("id, status")
    .eq("registry_id", registryId)
    .maybeSingle();
  if (checkError) throw new Error(checkError.message);
  const react = fs.readFileSync(path.join(root, `src/components/motion-components/ai/${c.file}.tsx`), "utf8");
  const prompt = generateDetailedComponentPrompt({
    title: c.name,
    description: c.description,
    category: "AI Chat",
    registryId,
    sourceCode: react,
    htmlCode: "",
    cssCode: "",
  });

  if (existing) {
    if (!update || existing.status !== "draft") {
      console.log(`skip   ${registryId} (exists, status=${existing.status})`);
      continue;
    }
    if (dry) {
      console.log(`dry    update ${registryId}  react=${react.length}B prompt=${prompt.length}B`);
      continue;
    }
    const { error: upError } = await supabase
      .from("components")
      .update({
        description: c.description,
        tags: c.tags,
        snippets: { react, html: "", css: "", prompt },
      })
      .eq("id", existing.id)
      .eq("status", "draft");
    if (upError) throw new Error(`${registryId}: ${upError.message}`);
    console.log(`update ${registryId}  /admin/components/${existing.id}/edit`);
    continue;
  }

  if (dry) {
    console.log(`dry    ${registryId}  react=${react.length}B prompt=${prompt.length}B`);
    continue;
  }

  const { data, error } = await supabase
    .from("components")
    .insert([{
      registry_id: registryId,
      title: c.name,
      description: c.description,
      status: "draft",
      tags: c.tags,
      type: "component",
      order: 0,
      source_type: "react",
      snippets: { react, html: "", css: "", prompt },
      schema_definition: [],
      access_tier: "free",
    }])
    .select("id, registry_id")
    .single();
  if (error) throw new Error(`${registryId}: ${error.message}`);
  console.log(`draft  ${data.registry_id}  /admin/components/${data.id}/edit`);
  await new Promise((r) => setTimeout(r, 1100));
}
