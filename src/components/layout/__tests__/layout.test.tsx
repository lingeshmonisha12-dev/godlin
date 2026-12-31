import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { SITE } from "@/data/site";
import { SiteNav } from "@/components/layout/SiteNav";
import { PortfolioIntro } from "@/components/layout/PortfolioIntro";
import { Footer } from "@/components/layout/Footer";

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
  document.documentElement.style.overflow = "";
});

describe("SiteNav", () => {
  it("renders the social links from data with safe external attributes", () => {
    render(<SiteNav />);
    const nav = screen.getByRole("navigation", { name: "Social" });
    const links = within(nav).getAllByRole("link");
    expect(links.length).toBeGreaterThanOrEqual(3);
    links.forEach((link) => {
      const social = SITE.socials.find((s) => s.label === link.textContent);
      expect(social).toBeDefined();
      expect(link).toHaveAttribute("href", social!.href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
    });
  });
});

describe("PortfolioIntro", () => {
  it("starts again on refresh even after a previous intro completed", () => {
    setReducedMotion(false);
    sessionStorage.setItem("lingesh:road-intro:1", "done");
    try {
      const first = render(<PortfolioIntro />);
      expect(screen.getByRole("button", {name:/skip intro/i})).toBeInTheDocument();
      first.unmount();
      render(<PortfolioIntro />);
      expect(screen.getByRole("button", {name:/skip intro/i})).toBeInTheDocument();
    } finally {
      sessionStorage.removeItem("lingesh:road-intro:1");
    }
  });
  it("shows the labelled loading status while the intro plays", () => {
    setReducedMotion(false);
    const { container } = render(<PortfolioIntro />);
    expect(screen.getByRole("status", { name: SITE.preloaderLabel })).toBeInTheDocument();
    expect(container.querySelector(".road-type")).toHaveTextContent("LET'S GO");
    expect(screen.getByRole("button",{name:/skip intro/i})).toBeInTheDocument();
  });

  it("is removed immediately under reduced motion", async () => {
    setReducedMotion(true);
    render(<PortfolioIntro />);
    await vi.waitFor(() => expect(screen.queryByRole("status")).toBeNull());
  });
});

describe("Footer", () => {
  it("renders tagline, contact pill, link columns, social pills and wordmark", () => {
    render(<Footer />);
    const footer = screen.getByRole("contentinfo", { name: "Footer" });
    expect(footer).toHaveTextContent("Video editing &");
    expect(footer.querySelector(".footer-contact-pill")).toHaveAttribute("href", "#contact");
    for (const heading of ["Services", "Explore", "Say hello!"]) {
      expect(within(footer).getByRole("heading", { level: 3, name: heading })).toBeInTheDocument();
    }
    for (const label of ["Selected Work", "About & Experience", "Video Editing"]) {
      expect(within(footer).getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(footer.querySelectorAll(".footer-social-pill").length).toBeGreaterThanOrEqual(3);
    expect(footer.querySelectorAll(".footer-wordmark-char")).toHaveLength(SITE.wordmark.length);
  });
});
