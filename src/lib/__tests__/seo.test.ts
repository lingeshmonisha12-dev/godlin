import { describe, it, expect } from "vitest";
import { siteMetadata, personJsonLd } from "@/lib/seo";
import { SITE } from "@/data/site";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("SEO helpers", () => {
  it("builds metadata from site data", () => {
    const m = siteMetadata();
    expect(m.title).toBe(SITE.title);
    expect(m.description).toBe(SITE.description);
    expect(m.alternates?.canonical).toBe("/");
    expect((m.twitter as { card: string }).card).toBe("summary_large_image");
    expect(m.openGraph?.url).toBe(SITE.canonicalUrl);
  });

  it("builds Person JSON-LD without reference identity", () => {
    const j = personJsonLd();
    expect(j["@type"]).toBe("Person");
    expect(j.name).toBe("Lingesh");
    expect(j.sameAs).toEqual(SITE.socials.map((s) => s.href));
    expect(JSON.stringify(j)).not.toMatch(/Jishnu|echo__builds/);
  });

  it("emits robots and sitemap pointing at the canonical URL", () => {
    expect(robots().sitemap).toBe(`${SITE.canonicalUrl}/sitemap.xml`);
    expect(sitemap()[0].url).toBe(SITE.canonicalUrl);
  });
});
