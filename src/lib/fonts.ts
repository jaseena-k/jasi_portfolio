import { Anton, JetBrains_Mono, Kaushan_Script, Manrope, Poppins } from "next/font/google";

/** Display: heavy condensed poster type for headings and the hero. Single weight. */
export const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

/** Brush script for the hero greeting ("Hello, I’m"). Used once. */
export const kaushan = Kaushan_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-kaushan",
  display: "swap",
});

/** Body copy. */
export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

/** Technical labels, indices and tags. */
export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

/**
 * Preloader wordmark ("jaseena"): rounded geometric lowercase.
 * Two weights only: 600 for the wordmark, 300 for the light label.
 */
export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "600"],
  variable: "--font-poppins",
  display: "swap",
});

export const fontVariables = [anton, kaushan, manrope, jetbrainsMono, poppins].map((f) => f.variable).join(" ");
