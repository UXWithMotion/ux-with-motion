"use client";

import React, { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is UX With Motion?",
    answer:
      "UX With Motion is a library of animated React UI components. Try inputs, buttons, and tabs in live previews.",
  },
  {
    question: "Can I try components without an account?",
    answer:
      "Yes. You can browse components and interact with the live previews before signing in.",
  },
  {
    question: "Do I need an account to copy the code?",
    answer:
      "Yes. Sign in with Google to view and copy component source code.",
  },
  {
    question: "Is the component code free?",
    answer:
      "Source code is free to access during the public beta after signing in.",
  },
  {
    question: "Can I use the components in Next.js?",
    answer:
      "The library provides Next.js code. Check each component page for available exports and setup requirements.",
  },
];

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function FaqSection() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      aria-labelledby={`${baseId}-heading`}
      className="w-full bg-white px-5 sm:px-8 md:px-[70px] py-[64px] md:py-[84px]"
    >
      <div className="w-full max-w-[1330px] mx-auto flex flex-col lg:flex-row items-start gap-8 lg:gap-[52px]">
        {/* Left Heading Column */}
        <div className="w-full lg:w-[378px] shrink-0">
          <h2
            id={`${baseId}-heading`}
            className="font-sans font-extrabold text-[34px] sm:text-[42px] lg:text-[50px] leading-[1.16] lg:leading-[58px] tracking-[-0.03em] lg:tracking-[-1.55px] text-[#1F2123]"
          >
            Frequently asked questions
          </h2>
        </div>

        {/* Right Accordion Stack */}
        <div className="flex flex-col gap-[10px] w-full flex-1 lg:max-w-[900px]">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const buttonId = `${baseId}-btn-${index}`;
            const panelId = `${baseId}-panel-${index}`;

            return (
              <div
                key={item.question}
                className="bg-white border border-[#DEE1E4] rounded-[16px] w-full overflow-hidden transition-colors hover:border-[#CBCED1]"
              >
                <motion.button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(index)}
                  initial={false}
                  animate={{ paddingBottom: isOpen ? 12 : 24 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.28,
                    ease: SMOOTH_EASE,
                  }}
                  className="w-full flex items-center justify-between gap-4 px-[24px] pt-[24px] text-left cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F2123]/30"
                >
                  <span className="flex-1 min-w-0 font-sans font-semibold text-[16px] sm:text-[18px] leading-[normal] text-[#1F2123]">
                    {item.question}
                  </span>

                  <span
                    aria-hidden="true"
                    className="size-[28px] rounded-[14px] bg-[#F7F9FB] flex items-center justify-center shrink-0"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="block size-[14px]"
                    >
                      <path
                        d="M3 7H11"
                        stroke="#1F2123"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <motion.path
                        d="M7 3V11"
                        stroke="#1F2123"
                        strokeWidth="2"
                        strokeLinecap="round"
                        initial={false}
                        animate={{
                          opacity: isOpen ? 0 : 1,
                          rotate: isOpen ? 90 : 0,
                          scaleY: isOpen ? 0.4 : 1,
                        }}
                        style={{ transformOrigin: "7px 7px" }}
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.24,
                          ease: SMOOTH_EASE,
                        }}
                      />
                    </svg>
                  </span>
                </motion.button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        height: {
                          duration: shouldReduceMotion ? 0 : 0.28,
                          ease: SMOOTH_EASE,
                        },
                        opacity: {
                          duration: shouldReduceMotion ? 0 : 0.2,
                          ease: SMOOTH_EASE,
                        },
                      }}
                      className="overflow-hidden"
                    >
                      <p className="px-[24px] pb-[24px] font-sans font-medium text-[15px] leading-[1.5] text-[#7D7F82]">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
