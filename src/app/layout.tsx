import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { anton, archivo, inter, newsreader } from "./fonts";
import { siteMetadata, personJsonLd } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = siteMetadata();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#d6d6d4",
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
        {children}
      </body>
    </html>
  );
}
