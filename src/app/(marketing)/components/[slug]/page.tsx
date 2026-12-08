import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublishedComponents,
  getPublishedComponentBySlug,
} from "@/lib/admin/components/queries";
import { componentRegistry } from "@/lib/registry/components";
import { ComponentsExplorer } from "../ComponentsExplorer";

type Props = {
  params: Promise<{ slug: string }>;
};

// High-priority SEO keywords mapped to dedicated category & intent slugs
const seoCategories: Record<
  string,
  { title: string; h1: string; desc: string; keywords: string[] }
> = {
  buttons: {
    title: "Best Animated Button Components for React, Tailwind & Figma",
    h1: "Animated Button Components (Figma & React)",
    desc: "Copy-paste the best interactive button components with hover physics, magnetic motion, and design system tokens for Figma and React.",
    keywords: [
      "best button components",
      "animated button component",
      "react button animation",
      "figma interactive buttons",
    ],
  },
  "design-system": {
    title: "Design System Based Components with Built-In Motion (Figma & React)",
    h1: "Design System Based Motion Components",
    desc: "Production-ready design system UI components with standardized motion tokens, spring physics, and accessible states for Figma and Next.js.",
    keywords: [
      "design system based components",
      "motion design system",
      "figma component library",
      "react ui kit",
    ],
  },
  "micro-interactions": {
    title: "50+ UI Animation Components & Copy-Paste Micro-Interactions",
    h1: "UI Animation Components & Micro-Interactions",
    desc: "Explore reusable animation components for modern web apps. Copy-paste Framer Motion, Tailwind CSS, and Figma smart animate components.",
    keywords: [
      "animation component",
      "ui micro-interactions",
      "framer motion components",
      "ux with motion",
    ],
  },
};

// These components have both reviewed React source and a Copy to Figma payload.
const componentSearchMetadata = new Map<string, { title: string; description: string }>([
  ["motion-toggle", {
    title: "Animated Toggle Switch for Figma & React",
    description: "Preview a squishy animated toggle switch. Paste editable layers into Figma and sign in for the React component code.",
  }],
  ["smooth-time-picker", {
    title: "Time Picker for Figma with React Code",
    description: "Try a time picker with an animated clock dial and AM/PM controls. Copy editable layers into Figma and sign in for React code.",
  }],
  ["smooth-date-picker", {
    title: "Date Picker for Figma with React Code",
    description: "Try an animated calendar date picker with month navigation. Copy editable layers into Figma and sign in for React code.",
  }],
  ["smooth-otp-input", {
    title: "OTP Input for Figma with React Code",
    description: "Try an animated one-time passcode input. Copy the design into Figma as editable layers and sign in for React code.",
  }],
  ["download-button", {
    title: "Animated Download Button for Figma & React",
    description: "Preview a download button with progress and success states. Copy editable layers into Figma and sign in for React code.",
  }],
  ["expandable-search", {
    title: "Expandable Search Bar for Figma & React",
    description: "Preview a search button that expands into a text field. Copy editable layers into Figma and sign in for React code.",
  }],
]);

export async function generateStaticParams() {
  try {
    const components = await getPublishedComponents();
    const componentSlugs = (components || []).map((comp) => ({
      slug: comp.registry_id || comp.id,
    }));
    const categorySlugs = Object.keys(seoCategories).map((slug) => ({ slug }));
    return [...categorySlugs, ...componentSlugs];
  } catch (e) {
    console.error("Failed to generate static params for components:", e);
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const categorySeo = seoCategories[slug];
  if (categorySeo) {
    return {
      title: categorySeo.title,
      description: categorySeo.desc,
      keywords: categorySeo.keywords,
      alternates: {
        canonical: "/components",
      },
      openGraph: {
        title: `${categorySeo.title} | UX With Motion`,
        description: categorySeo.desc,
        url: `https://www.uxwithmotion.com/components/${slug}`,
        type: "website",
        siteName: "UX With Motion",
      },
      twitter: {
        card: "summary_large_image",
        title: `${categorySeo.title} | UX With Motion`,
        description: categorySeo.desc,
      },
    };
  }

  const comp = await getPublishedComponentBySlug(slug);
  const registryEntry = comp?.registry_id ? componentRegistry[comp.registry_id] : undefined;

  if (comp) {
    const title = comp.title;
    const searchMetadata = componentSearchMetadata.get(comp.registry_id || "");
    const description =
      searchMetadata?.description ||
      registryEntry?.seo?.metaDescription ||
      comp.description ||
      `Explore the ${title} UI component. Preview its live interactive design and copy-paste code for React, Framer Motion, and Tailwind CSS.`;

    const canonicalUrl = `https://www.uxwithmotion.com/components/${comp.registry_id || comp.id}`;
    const seoTitle = searchMetadata?.title || registryEntry?.seo?.seoTitle || `${title} — Animated UI Component`;
    const pageTitle = seoTitle.endsWith(" | UX With Motion")
      ? seoTitle
      : `${seoTitle} | UX With Motion`;

    return {
      title: { absolute: pageTitle },
      description,
      keywords: [
        title.toLowerCase(),
        `${title.toLowerCase()} component`,
        "animation component",
        "react motion component",
        "ux with motion",
        ...(comp.tags || []),
      ],
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: pageTitle,
        description,
        url: canonicalUrl,
        type: "article",
        siteName: "UX With Motion",
        images: registryEntry?.seo?.shareImage ? [{ url: registryEntry.seo.shareImage }] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: pageTitle,
        description,
      },
    };
  }

  notFound();
}

export default async function ComponentSlugPage({ params }: Props) {
  const { slug } = await params;
  const categorySeo = seoCategories[slug];
  const [comp, allComponents] = await Promise.all([
    getPublishedComponentBySlug(slug),
    getPublishedComponents(),
  ]);

  if (!comp && !categorySeo) {
    notFound();
  }

  const jsonLd = categorySeo
    ? {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: categorySeo.title,
        description: categorySeo.desc,
        url: `https://www.uxwithmotion.com/components/${slug}`,
        publisher: {
          "@type": "Organization",
          name: "UX With Motion",
          url: "https://www.uxwithmotion.com/",
        },
      }
    : {
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        name: comp?.title,
        description:
          comp?.description ||
          `Interactive ${comp?.title} component by UX With Motion`,
        url: `https://www.uxwithmotion.com/components/${comp?.registry_id || comp?.id}`,
        isPartOf: { "@id": "https://www.uxwithmotion.com/#website" },
        author: {
          "@type": "Organization",
          name: "UX With Motion",
          url: "https://www.uxwithmotion.com/",
        },
      };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Semantic accessible header for search engines & assistive tech */}
      <header className="sr-only">
        <h1>{categorySeo ? categorySeo.h1 : comp?.title}</h1>
        <p>{categorySeo ? categorySeo.desc : comp?.description}</p>
      </header>

      {/* Interactive Components Explorer with active modal for this component */}
      <Suspense fallback={<div className="w-full min-h-screen bg-[#FBFCFD]" />}>
        <ComponentsExplorer
          initialComponents={allComponents}
          initialActiveSlug={comp ? slug : undefined}
        />
      </Suspense>
    </>
  );
}
