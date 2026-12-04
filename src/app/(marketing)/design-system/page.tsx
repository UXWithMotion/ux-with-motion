import type { Metadata } from "next";
import { DesignSystemStudio } from "@/components/design-system/DesignSystemStudio";
import { AssistantBand } from "@/components/design-system/assistant/AssistantBand";
import { ChartsBand } from "@/components/design-system/charts/ChartsBand";
import { DataBand } from "@/components/design-system/data/DataBand";
import { FinanceBand } from "@/components/design-system/finance/FinanceBand";
import { InputsBand } from "@/components/design-system/inputs/InputsBand";
import { SavedLibraryProvider } from "@/components/design-system/library/SavedLibrary";
import { ShowcaseBand } from "@/components/design-system/showcase/ShowcaseBand";
import { getToday } from "@/lib/design-system/format";
import { fontVariables } from "./fonts";
import "./design-system.css";

export const metadata: Metadata = {
  title: "Design System — Custom Palette, Fonts and Themed Components",
  description:
    "Pick an accent, a gray, a font and a radius and watch every component re-skin live. Copy the result as CSS variables, a Tailwind v4 theme or JSON tokens.",
  alternates: { canonical: "/design-system" },
};

export default function DesignSystemPage() {
  const today = getToday();
  return (
    <div className={fontVariables}>
      <SavedLibraryProvider>
        <DesignSystemStudio>
          <ShowcaseBand />
          <InputsBand today={today} />
          <AssistantBand />
          <FinanceBand />
          <ChartsBand today={today} />
          <DataBand />
        </DesignSystemStudio>
      </SavedLibraryProvider>
    </div>
  );
}
