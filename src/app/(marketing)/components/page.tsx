import React from "react";
import type { Metadata } from "next";
import { getPublicCatalogComponents } from "@/lib/admin/components/queries";
import { ComponentsExplorer } from "./ComponentsExplorer";

const catalogTitle = "Figma UI Components with React & Next.js Code | UX With Motion";
const catalogDescription =
  "Browse animated buttons, toggles, inputs, and more. Try live previews, copy supported components into Figma as editable layers, and sign in for React code.";

export const metadata: Metadata = {
  title: { absolute: catalogTitle },
  description: catalogDescription,
  alternates: {
    canonical: "/components",
  },
  openGraph: {
    title: catalogTitle,
    description: catalogDescription,
    url: "/components",
    siteName: "UX With Motion",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: catalogTitle,
    description: catalogDescription,
  },
};

export default async function ComponentsPage() {
  const components = await getPublicCatalogComponents();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "UX With Motion Component Library",
    url: "https://www.uxwithmotion.com/components",
    description: metadata.description,
    isPartOf: { "@id": "https://www.uxwithmotion.com/#website" },
    publisher: { "@id": "https://www.uxwithmotion.com/#organization" },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: components.map((component, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: component.title,
        url: `https://www.uxwithmotion.com/components/${component.registry_id || component.id}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ComponentsExplorer
        initialComponents={components}
        header={
          <header className="mb-8 sm:mb-10 max-w-2xl mx-auto text-center">
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900">
              Motion UI Component Library
            </h1>
            <p className="mt-2 text-base text-neutral-500 max-w-xl mx-auto">
              30+ interactive buttons, inputs, and toggles. One-click copy for Next.js code and Figma.
            </p>
          </header>
        }
      />
    </>
  );
}
