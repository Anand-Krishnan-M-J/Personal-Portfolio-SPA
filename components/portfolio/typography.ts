import localFont from "next/font/local";

export const manrope = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--sans",
  display: "swap",
});
export const instrument = localFont({
  src: "./fonts/instrument-serif-latin-400-italic.woff2",
  style: "italic",
  weight: "400",
  variable: "--serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
