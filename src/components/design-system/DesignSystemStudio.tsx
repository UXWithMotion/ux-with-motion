import type { ReactNode } from "react";
import { themeRegistrationCss } from "@/lib/design-system/theme";
import { PaletteScale } from "./theme/PaletteScale";
import { ThemeControls } from "./theme/ThemeControls";
import { ThemeHero } from "./theme/ThemeHero";
import { ThemeProvider } from "./theme/ThemeProvider";

export function DesignSystemStudio({ children }: { children?: ReactNode }) {
  return (
    <ThemeProvider>
      <style dangerouslySetInnerHTML={{ __html: themeRegistrationCss() }} />
      <ThemeHero />
      <div className="mx-auto w-full max-w-[1276px] px-5 pb-24 sm:px-8 xl:px-10">
        <ThemeControls />
        <PaletteScale />
        <div data-ds-blur="" className="mt-9 flex flex-col gap-9">{children}</div>
      </div>
    </ThemeProvider>
  );
}
