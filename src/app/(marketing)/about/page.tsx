import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Code2, Layers, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PreFooterCallout } from "@/components/landing/PreFooterCallout";
import { getPublicCatalogComponents } from "@/lib/admin/components/queries";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about UX With Motion — a curated library of animated UI components, interactive buttons, and micro-interactions crafted for Figma and React.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  {
    icon: Layers,
    title: "Figma as the Source of Truth",
    description:
      "Every component starts with deliberate spacing, hierarchy, color tokens, and clean responsive structure before a single line of animation code is written.",
  },
  {
    icon: Code2,
    title: "Production-Ready React Code",
    description:
      "Built for real projects with React, TypeScript, Tailwind CSS, and Framer Motion so designers and engineers ship the exact interaction without glue hacks.",
  },
  {
    icon: Sparkles,
    title: "Purposeful Micro-Interactions",
    description:
      "Motion is tuned to clarify state changes, touch feedback, and spatial continuity — subtle enough for everyday UI, expressive enough to feel alive.",
  },
] as const;

const FOCUS_CATEGORIES = [
  {
    label: "Buttons",
    href: "/components/buttons",
    detail: "Tactile CTAs, morphing menus, and stateful triggers",
  },
  {
    label: "Tabs & Navigation",
    href: "/components?category=tabs",
    detail: "Fluid indicator tabs, liquid menus, and nav transitions",
  },
  {
    label: "Form Inputs",
    href: "/components?category=inputs",
    detail: "Smooth pickers, OTP fields, sliders, and AI composers",
  },
  {
    label: "Cards & Layouts",
    href: "/components?category=cards",
    detail: "Interactive previews, carousels, and comparison frames",
  },
] as const;

export default async function AboutPage() {
  let publishedCount = 0;
  try {
    const components = await getPublicCatalogComponents();
    publishedCount = components?.length ?? 0;
  } catch {
    publishedCount = 0;
  }

  return (
    <div className="w-full bg-[#FBFCFD] flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full bg-[#F7F9FB] border-b border-[#E6E9EC] pt-[72px] pb-[56px] md:pt-[88px] md:pb-[64px]">
        <Container className="flex flex-col items-center text-center max-w-[960px] mx-auto gap-5">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#EEF1F4] border border-[#DEE1E4] font-sans font-medium text-[13px] text-[#454545]">
            About UX With Motion
          </span>

          <h1 className="font-title font-bold text-[36px] sm:text-[44px] md:text-[49px] leading-[1.15] tracking-[-0.02em] text-[#454545] text-balance">
            Crafting interfaces that respond with clarity.
          </h1>

          <p className="font-sans font-normal text-[16px] sm:text-[18px] leading-[1.6] text-[#7D7F82] max-w-[660px]">
            UX With Motion bridges thoughtful Figma craft and clean React execution —
            giving product designers and frontend engineers copy-paste UI components
            with measured, purposeful motion.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/components"
              className="px-6 py-3 rounded-[40px] bg-[#1F2123] hover:bg-black text-white font-sans font-medium text-[15px] leading-[1.2] transition-colors inline-flex items-center gap-2"
            >
              <span>Browse Components</span>
              <ChevronRight size={18} />
            </Link>
            <Link
              href="/contact"
              className="px-6 py-3 rounded-[40px] bg-[#FBFCFD] border border-[#DEE1E4] hover:border-[#B7BABD] text-[#454545] font-sans font-medium text-[15px] leading-[1.2] transition-colors inline-flex items-center gap-2"
            >
              <span>Get in Touch</span>
            </Link>
          </div>
        </Container>
      </section>

      {/* Main Editorial Story & Principles */}
      <section className="w-full bg-[#FBFCFD] py-[64px] md:py-[88px]">
        <Container className="max-w-[1290px] mx-auto flex flex-col gap-[48px] md:gap-[64px]">
          {/* Summary Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-[#F7F9FB] border border-[#DEE1E4] rounded-[24px] p-6 flex flex-col gap-1.5">
              <span className="font-sans font-medium text-[12px] uppercase tracking-wider text-[#7D7F82]">
                Component Library
              </span>
              <span className="font-title font-bold text-[30px] leading-[1.15] text-[#454545]">
                {publishedCount > 0 ? `${publishedCount} Live` : "Curated Set"}
              </span>
              <span className="font-sans text-[14px] text-[#7D7F82]">
                Interactive components verified end-to-end
              </span>
            </div>

            <div className="bg-[#F7F9FB] border border-[#DEE1E4] rounded-[24px] p-6 flex flex-col gap-1.5">
              <span className="font-sans font-medium text-[12px] uppercase tracking-wider text-[#7D7F82]">
                Design &amp; Code
              </span>
              <span className="font-title font-bold text-[30px] leading-[1.15] text-[#454545]">
                Figma &amp; React
              </span>
              <span className="font-sans text-[14px] text-[#7D7F82]">
                Visual parity paired with copy-paste TSX
              </span>
            </div>

            <div className="bg-[#F7F9FB] border border-[#DEE1E4] rounded-[24px] p-6 flex flex-col gap-1.5">
              <span className="font-sans font-medium text-[12px] uppercase tracking-wider text-[#7D7F82]">
                Motion Stack
              </span>
              <span className="font-title font-bold text-[30px] leading-[1.15] text-[#454545]">
                Framer Motion
              </span>
              <span className="font-sans text-[14px] text-[#7D7F82]">
                Typed TypeScript &amp; Tailwind CSS v4
              </span>
            </div>
          </div>

          {/* Story + Principles Split */}
          <div className="flex flex-col lg:flex-row gap-[32px] lg:gap-[48px] items-stretch">
            {/* Left Narrative Card */}
            <div className="flex-1 bg-[#FBFCFD] border border-[#DEE1E4] rounded-[32px] p-7 md:p-[40px] flex flex-col justify-between gap-8">
              <div className="flex flex-col gap-4">
                <span className="font-sans font-medium text-[12px] uppercase tracking-wider text-[#7D7F82]">
                  Our Mission
                </span>
                <h2 className="font-title font-bold text-[28px] sm:text-[32px] leading-[1.2] text-[#454545] tracking-[-0.02em]">
                  Closing the gap between static mocks and shipping motion.
                </h2>
                <p className="font-sans text-[15px] sm:text-[16px] leading-[1.7] text-[#626467]">
                  Too often, carefully prototyped interactions get flattened into static divs
                  during handoff because tuning spring curves, layout transitions, and edge
                  cases takes hours per component.
                </p>
                <p className="font-sans text-[15px] sm:text-[16px] leading-[1.7] text-[#626467]">
                  UX With Motion exists to keep that craft intact. Every component in the
                  library is designed first in Figma, refined interactively in the browser,
                  and packaged cleanly so teams can drop polished motion straight into their
                  interfaces.
                </p>
              </div>

              {/* Creator Attribution */}
              <div className="pt-6 border-t border-[#E6E9EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <span className="font-sans font-medium text-[12px] uppercase tracking-wider text-[#7D7F82]">
                    Created By
                  </span>
                  <span className="font-sans font-bold text-[17px] text-[#454545]">
                    Sahil Pandavadara
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="https://instagram.com/uxwithmotion"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EEF1F4] hover:bg-[#E6E9EC] text-[13px] font-sans font-medium text-[#454545] transition-colors"
                  >
                    <span>@uxwithmotion</span>
                    <ArrowUpRight size={14} />
                  </a>
                  <a
                    href="https://x.com/gfxwithsahil"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EEF1F4] hover:bg-[#E6E9EC] text-[13px] font-sans font-medium text-[#454545] transition-colors"
                  >
                    <span>@gfxwithsahil</span>
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Three Principles */}
            <div className="w-full lg:w-[500px] shrink-0 flex flex-col gap-[16px]">
              {PRINCIPLES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex-1 bg-[#FBFCFD] border border-[#DEE1E4] rounded-[24px] p-[24px] flex gap-[20px] items-start"
                  >
                    <div className="w-[48px] h-[44px] rounded-[24px] bg-[#EEF1F4] flex items-center justify-center shrink-0">
                      <Icon size={20} className="text-[#454545]" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-sans font-bold text-[17px] text-[#454545] leading-[1.3]">
                        {item.title}
                      </h3>
                      <p className="font-sans text-[14px] text-[#7D7F82] leading-[1.6]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Explore by Category */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-sans font-medium text-[12px] uppercase tracking-wider text-[#7D7F82]">
                  What’s Inside
                </span>
                <h2 className="font-title font-bold text-[28px] sm:text-[32px] leading-[1.2] text-[#454545] tracking-[-0.02em]">
                  Built around everyday product surfaces.
                </h2>
              </div>
              <Link
                href="/components"
                className="inline-flex items-center gap-1.5 font-sans font-medium text-[14px] text-[#454545] hover:text-[#7D7F82] transition-colors"
              >
                <span>View full catalog</span>
                <ChevronRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {FOCUS_CATEGORIES.map((category) => (
                <Link
                  key={category.label}
                  href={category.href}
                  className="group bg-[#F7F9FB] hover:bg-[#EEF1F4] border border-[#DEE1E4] rounded-[24px] p-6 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-sans font-bold text-[17px] text-[#454545]">
                      {category.label}
                    </h3>
                    <ArrowUpRight
                      size={18}
                      className="text-[#7D7F82] group-hover:text-[#1F2123] transition-colors shrink-0"
                    />
                  </div>
                  <p className="font-sans text-[14px] text-[#7D7F82] leading-[1.5]">
                    {category.detail}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Pre-Footer Callout */}
      <PreFooterCallout />
    </div>
  );
}
