import { describe, it, expect } from "vitest";
import { SITE } from "@/data/site";
import { PROJECTS } from "@/data/projects";
import { SERVICES, SERVICES_COPY } from "@/data/services";
import { ABOUT } from "@/data/about";
import { FOOTER_COLUMNS } from "@/data/navigation";

describe("mock data", () => {
  it("pins Lingesh brand identity and safe placeholder links", () => {
    expect(SITE.name).toBe("Lingesh");
    expect(SITE.wordmark).toBe("LINGESH");
    expect(SITE.contactEmail).toBe("hello@example.com");
    expect(SITE.canonicalUrl).toBe("https://lingesh.web.app");
    expect(SITE.socials.map((s) => s.label)).toEqual([
      "Github",
      "LinkedIn",
      "Instagram",
      "Twitter",
    ]);
    expect(SITE.socials.every((s) => s.href.startsWith("https://"))).toBe(true);
  });

  it("has 8 unique projects with local media paths and null hrefs", () => {
    expect(PROJECTS).toHaveLength(8);
    expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(8);
    for (const [i, p] of PROJECTS.entries()) {
      if (i === 0) {
        expect(p.title).toBe("AI Video Specialist");
        expect(p.video).toBe("/videos/amc-teashop.mp4");
        continue;
      }
      expect(p.video).toBe(`/videos/opt/proj-${i + 1}.mp4`);
      expect(p.mobileVideo).toBe(`/videos/mobile/proj-${i + 1}.mp4`);
      expect(p.poster).toBe(i === 2 ? "/filmstrip-thumbnails.png" : `/videos/posters/proj-${i + 1}.jpg`);
      expect(p.href).toBeNull();
      if (i === 1) expect(p.title).toBe("Posters");
      else if (i === 2) expect(p.title).toBe("Thumbnails");
      else expect(p.title).toContain("SAMPLE 0" + (i + 1));
    }
  });

  it("has 4 services with matching roman numerals and capabilities", () => {
    expect(SERVICES).toHaveLength(4);
    expect(SERVICES.map((s) => s.roman)).toEqual(["I", "II", "III", "IV"]);
    expect(SERVICES.every((s) => s.capabilities.length === 5)).toBe(true);
    expect(SERVICES.every((s) => s.imageAlt.length > 0 && s.image.startsWith("/images/"))).toBe(true);
    expect(SERVICES_COPY.support).toHaveLength(2);
    expect(SERVICES_COPY.quote.length).toBeGreaterThan(10);
  });

  it("has about content with 3 images and an inline link segment", () => {
    expect(ABOUT.label).toBe("BEHIND THE EDIT");
    expect(ABOUT.images).toHaveLength(3);
    expect(ABOUT.manifesto.length).toBeGreaterThanOrEqual(4);
    expect(ABOUT.bio.some((s) => s.type === "link")).toBe(true);
  });

  it("derives footer columns from services, sections and socials", () => {
    expect(FOOTER_COLUMNS.map((c) => c.heading)).toEqual([
      "Services",
      "Explore",
      "Say hello!",
    ]);
    expect(FOOTER_COLUMNS[0].links).toHaveLength(SERVICES.length);
    expect(FOOTER_COLUMNS[2].links).toHaveLength(SITE.socials.length);
  });

  it("contains no reference identity strings anywhere", () => {
    const blob = JSON.stringify({ SITE, PROJECTS, SERVICES, SERVICES_COPY, ABOUT });
    expect(blob).not.toMatch(/Jishnu|echo__builds|Jishn8m|Jishnu09|siuu/);
  });
});
