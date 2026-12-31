import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { SITE } from "@/data/site";
import { PROJECTS } from "@/data/projects";
import { SERVICES } from "@/data/services";
import { ABOUT } from "@/data/about";

const pub = (p: string) => path.join(process.cwd(), "public", p);
const paths = [
  ...PROJECTS.flatMap((p) => [p.video, p.mobileVideo, p.poster]),
  ...ABOUT.images.map((i) => i.src),
  ...SERVICES.map((s) => s.image),
  SITE.hero.portraitSrc,
  SITE.contact.imageSrc,
  SITE.ogImage,
];

describe("mock assets exist on disk", () => {
  it("every data-referenced media file exists and is non-trivial", () => {
    for (const p of new Set(paths)) {
      expect(existsSync(pub(p)), p).toBe(true);
      expect(statSync(pub(p)).size, p).toBeGreaterThan(500);
    }
  });

  it("mp4 files carry ftyp and icon is svg", () => {
    for (const p of PROJECTS.flatMap((p) => [p.video, p.mobileVideo])) {
      expect(readFileSync(pub(p)).subarray(4, 8).toString("ascii"), p).toBe("ftyp");
    }
    expect(readFileSync(pub("/icon.svg"), "utf8")).toContain("<svg");
  });
});
