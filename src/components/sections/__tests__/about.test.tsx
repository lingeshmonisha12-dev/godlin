import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { About } from "@/components/sections/About";
import { ABOUT } from "@/data/about";

const originalMatchMedia = window.matchMedia;

function setReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce ? query.includes("reduce") : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("About", () => {
  it("renders label, manifesto lines, three images, linked bio and aside", () => {
    setReducedMotion(true);
    render(<About />);
    const section = screen.getByRole("region", { name: "About Me and Experience" });
    expect(section).toHaveAttribute("id", "about");
    expect(screen.getByText(ABOUT.label)).toBeInTheDocument();

    for (const line of ABOUT.manifesto) {
      expect(screen.getByText(line)).toBeInTheDocument();
    }
    for (const image of ABOUT.images) {
      expect(screen.getByAltText(image.alt)).toBeInTheDocument();
    }

    const linkSegments = ABOUT.bio.filter(
      (segment): segment is Extract<(typeof ABOUT.bio)[number], { type: "link" }> =>
        segment.type === "link",
    );
    expect(linkSegments.length).toBeGreaterThan(0);
    for (const segment of linkSegments) {
      const link = screen.getByRole("link", { name: new RegExp(segment.text) });
      expect(link).toHaveAttribute("href", segment.href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
      expect(link.getAttribute("rel")).toContain("noreferrer");
    }
    for (const segment of ABOUT.bio) {
      if (segment.type === "text") {
        expect(screen.getByText(segment.text.trim())).toBeInTheDocument();
      }
    }

    const aside = screen.getByRole("complementary", { name: ABOUT.asideLabel });
    expect(aside).toBeInTheDocument();
    for (const item of ABOUT.asideItems) {
      expect(aside).toHaveTextContent(item.term);
      expect(aside).toHaveTextContent(item.detail);
    }
  });

  it("keeps all content rendered when motion is allowed", () => {
    setReducedMotion(false);
    render(<About />);
    for (const line of ABOUT.manifesto) {
      expect(screen.getByText(line)).toBeInTheDocument();
    }
    expect(screen.getByAltText(ABOUT.images[0].alt)).toBeInTheDocument();
  });
});
