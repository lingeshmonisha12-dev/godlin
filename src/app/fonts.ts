import localFont from "next/font/local";

export const anton = localFont({
  src: "./fonts/Anton-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-anton",
});

export const archivo = localFont({
  src: "./fonts/Archivo-900.woff2",
  weight: "900",
  style: "normal",
  display: "swap",
  variable: "--font-archivo",
});

export const inter = localFont({
  src: "./fonts/Inter-Variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
});

export const newsreader = localFont({
  src: [
    {
      path: "./fonts/Newsreader-Variable.woff2",
      weight: "200 800",
      style: "normal",
    },
    {
      path: "./fonts/Newsreader-Italic-Variable.woff2",
      weight: "200 800",
      style: "italic",
    },
  ],
  display: "swap",
  variable: "--font-newsreader",
});
