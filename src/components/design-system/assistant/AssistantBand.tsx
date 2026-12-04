import { Band } from "../ui/Bits";
import { Reveal } from "../ui/Reveal";
import { AssistantProvider } from "./AssistantProvider";
import { ChatWindow } from "./ChatWindow";
import { CodeBlock, ModelList, PromptPanel, Reasoning, RecentChats } from "./SidePanels";

export function AssistantBand() {
  return (
    <Band id="ds-assistant" title="AI assistant" intro="Chatbot building blocks: conversation, composer, reasoning, code and model picking.">
      <AssistantProvider>
        <div className="grid gap-9 lg:grid-cols-[minmax(0,596fr)_minmax(0,564fr)]">
          <Reveal className="min-w-0"><ChatWindow /></Reveal>
          <Reveal delay={80} className="flex min-w-0 flex-col gap-6">
            <PromptPanel />
            <Reasoning />
            <CodeBlock />
            <div className="flex flex-col gap-5 sm:max-lg:flex-row sm:max-lg:items-start xl:flex-row xl:items-start">
              <ModelList />
              <RecentChats />
            </div>
          </Reveal>
        </div>
      </AssistantProvider>
    </Band>
  );
}
