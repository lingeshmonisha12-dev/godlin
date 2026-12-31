import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { anton, archivo, inter, newsreader } from "./fonts";
import { siteMetadata, personJsonLd } from "@/lib/seo";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { PortfolioIntro } from "@/components/layout/PortfolioIntro";
import "./globals.css";

export const metadata: Metadata = siteMetadata();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#171a11",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${archivo.variable} ${inter.variable} ${newsreader.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
        />
        <SmoothScrollProvider>
          <PortfolioIntro />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
