import { DM_Sans, Inter, JetBrains_Mono, Manrope, Poppins, Space_Grotesk } from "next/font/google";

// Plus Jakarta Sans already comes from the root layout. The other five are only
// fetched when someone picks them, so none of them are preloaded.
const inter = Inter({ variable: "--font-ds-inter", subsets: ["latin", "latin-ext"], display: "swap", preload: false });
const dmSans = DM_Sans({ variable: "--font-ds-dm-sans", subsets: ["latin", "latin-ext"], display: "swap", preload: false });
const poppins = Poppins({
  variable: "--font-ds-poppins",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});
const manrope = Manrope({ variable: "--font-ds-manrope", subsets: ["latin", "latin-ext"], display: "swap", preload: false });
const spaceGrotesk = Space_Grotesk({
  variable: "--font-ds-space-grotesk",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  preload: false,
});
const jetBrainsMono = JetBrains_Mono({ variable: "--font-ds-mono", subsets: ["latin"], display: "swap" });

export const fontVariables = [inter, dmSans, poppins, manrope, spaceGrotesk, jetBrainsMono]
  .map((font) => font.variable)
  .join(" ");
