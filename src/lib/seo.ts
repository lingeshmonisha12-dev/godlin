import type { Metadata } from "next";
import { SITE } from "@/data/site";

export function siteMetadata(): Metadata {
  const url = SITE.canonicalUrl;
  return {
    metadataBase: new URL(url),
    title: SITE.title,
    description: SITE.description,
    keywords: [...SITE.keywords],
    authors: [{ name: SITE.name, url }],
    creator: SITE.name,
    publisher: SITE.name,
    applicationName: SITE.name,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: "/",
    },
    icons: {
      icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
      shortcut: ["/icon.svg"],
      apple: ["/icon.svg"],
    },
    openGraph: {
      title: SITE.title,
      description: SITE.description,
      url,
      siteName: SITE.name,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: SITE.ogImage,
          width: 1200,
          height: 675,
          alt: SITE.contact.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE.title,
      description: SITE.description,
      images: [SITE.ogImage],
    },
  };
}

export function personJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE.name,
    alternateName: SITE.wordmark,
    url: SITE.canonicalUrl,
    jobTitle: SITE.role,
    description: SITE.description,
    email: `mailto:${SITE.contactEmail}`,
    sameAs: SITE.socials.map((social) => social.href),
    knowsAbout: SITE.keywords,
  };
}
