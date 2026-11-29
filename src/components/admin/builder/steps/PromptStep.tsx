"use client";

import React, { useMemo, useState } from "react";
import { useBuilder } from "../BuilderContext";
import { generateDetailedComponentPrompt } from "@/lib/admin/components/promptGenerator";
import { ComponentPreviewResolver } from "@/components/preview/ComponentPreviewResolver";
import { Sparkles, Copy, Check, CheckCircle2, Circle } from "lucide-react";

const PROMPT_CHECKLIST = [
  {
    label: "Dimensions & layout",
    pattern: /width|height|max-w|min-w|w-\[|h-\[|sizing|dimensions|px/i,
  },
  {
    label: "Spacings, padding & gaps",
    pattern: /padding|margin|gap|px-\[|py-\[|p-\[|spacing/i,
  },
  {
    label: "Exact color palette & radii",
    pattern: /#[0-9a-f]{3,8}|rgba?\(|rounded|border|shadow/i,
  },
  {
    label: "Typography scale & weights",
    pattern: /font|text-\[|leading|tracking|typography|px\)/i,
  },
  {
    label: "Motion curves & states",
    pattern: /spring|stiffness|damping|duration|ease|hover|animate|transition/i,
  },
  {
    label: "Accessibility & semantics",
    pattern: /aria|keyboard|reduced-motion|prefers-reduced-motion|semantic|focus/i,
  },
] as const;

export function PromptStep() {
  const { state, updateState } = useBuilder();
  const [copied, setCopied] = useState(false);

  const currentPrompt = state.snippets?.prompt || "";

  const checklistStatus = useMemo(() => {
    return PROMPT_CHECKLIST.map((item) => ({
      label: item.label,
      met: currentPrompt.trim().length > 0 && item.pattern.test(currentPrompt),
    }));
  }, [currentPrompt]);

  const handlePromptChange = (value: string) => {
    updateState({
      snippets: {
        ...state.snippets,
        prompt: value,
      },
    });
  };

  const handleAutoGenerate = () => {
    const generated = generateDetailedComponentPrompt({
      title: state.title,
      description: state.description,
      category: state.category,
      registryId: state.registry_id,
      sourceCode: state.snippets?.react || "",
      htmlCode: state.snippets?.html || "",
      cssCode: state.snippets?.css || "",
    });
    handlePromptChange(generated);
  };

  const handleCopyPrompt = async () => {
    if (!currentPrompt.trim()) return;
    try {
      await navigator.clipboard.writeText(currentPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy prompt:", err);
    }
  };

  const lineCount = currentPrompt ? currentPrompt.split("\n").length : 0;

  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-6 p-6 overflow-hidden h-full">
      {/* ── LEFT: Detailed AI Prompt Editor ── */}
      <div className="flex-1 bg-[#FBFCFD] border border-[#DEE1E4] rounded-2xl overflow-hidden flex flex-col p-6 shadow-2xs gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DEE1E4]">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-[#1F2123]">AI Reproduction Prompt</h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#EEF1F4] text-[#454545] border border-[#DEE1E4]">
                {currentPrompt.length} chars · {lineCount} lines
              </span>
            </div>
            <p className="text-sm text-[#7D7F82] mt-0.5">
              Detailed layout, spacing, color, typography, and motion spec so any AI tool recreates this exact UI.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleAutoGenerate}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF1F4] hover:bg-[#E6E9EC] border border-[#DEE1E4] text-xs font-semibold text-[#1F2123] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#DB7100]" />
              <span>{currentPrompt.trim() ? "Regenerate from Code" : "Auto-Generate from Code"}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyPrompt}
              disabled={!currentPrompt.trim()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-gray-50 border border-[#DEE1E4] text-xs font-semibold text-[#454545] disabled:opacity-40 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#00963D]" />
                  <span className="text-[#00963D]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Spec Coverage Checklist */}
        <div className="flex flex-wrap gap-2">
          {checklistStatus.map((item) => (
            <span
              key={item.label}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                item.met
                  ? "bg-green-50 border-green-200 text-green-700"
                  : "bg-white border-[#DEE1E4] text-[#7D7F82]"
              }`}
            >
              {item.met ? (
                <CheckCircle2 className="w-3 h-3 text-green-600" />
              ) : (
                <Circle className="w-3 h-3 text-[#B7BABD]" />
              )}
              {item.label}
            </span>
          ))}
        </div>

        {/* Prompt Textarea */}
        <div className="flex-1 min-h-[260px] flex flex-col">
          <textarea
            value={currentPrompt}
            onChange={(e) => handlePromptChange(e.target.value)}
            placeholder="Write a pixel-accurate prompt describing container sizes, paddings, gaps, hex colors, border radii, typography, SVG icons, and Framer Motion spring/easing curves — or click 'Auto-Generate from Code' above."
            className="w-full flex-1 p-4 rounded-xl border border-[#DEE1E4] bg-white focus:border-[#1F2123] focus:ring-1 focus:ring-[#1F2123] outline-none font-mono text-[13px] leading-[1.6] text-[#1F2123] resize-none"
          />
        </div>
      </div>

      {/* ── RIGHT: Side-by-Side Live Component Preview ── */}
      <div className="w-full lg:w-[440px] shrink-0 bg-[#FBFCFD] border border-[#DEE1E4] rounded-2xl overflow-hidden flex flex-col shadow-2xs">
        <div className="h-[52px] px-5 bg-[#FBFCFD] border-b border-[#DEE1E4] flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#7D7F82]">
            Visual Reference
          </span>
          <span className="text-xs font-mono text-[#7D7F82]">
            {state.registry_id || "unsaved-component"}
          </span>
        </div>

        <div className="flex-1 relative flex items-center justify-center p-6 bg-[#F7F9FB]">
          <ComponentPreviewResolver
            registryId={state.registry_id}
            sourceType={state.source_type}
            snippets={state.snippets}
            controlsValues={state.controls_values}
            publishedSource={state.publishedSource}
          />
        </div>
      </div>
    </div>
  );
}
