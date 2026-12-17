import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { Hero } from "@/components/sections/Hero";
import { SITE } from "@/data/site";

const originalMatchMedia = window.matchMedia;

function setMedia({ mobile = false }: { mobile?: boolean }) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("max-width: 767px") ? mobile : false,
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
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Hero", () => {
  it("renders the accessible heading, caption, counter and wordmark art", () => {
    setMedia({});
    const { container } = render(<Hero />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(SITE.name);
    for (const line of SITE.hero.captionLines) {
      expect(screen.getByText(line)).toBeInTheDocument();
    }
    expect(screen.getByText("01 — 06")).toBeInTheDocument();
    expect(container.querySelector(".hero-echo-base")).not.toBeNull();
    expect(container.querySelector(".hero-echo-outline")).not.toBeNull();
  });

  it("renders the social nav with safe external links", () => {
    setMedia({});
    render(<Hero />);
    const nav = screen.getByRole("navigation", { name: "Social" });
    const links = nav.querySelectorAll("a");
    expect(links.length).toBeGreaterThanOrEqual(3);
    links.forEach((a) => {
      expect(a).toHaveAttribute("target", "_blank");
      expect(a.getAttribute("rel")).toContain("noopener");
    });
  });

  it("mounts the particle canvas on desktop", async () => {
    setMedia({ mobile: false });
    vi.stubGlobal("requestAnimationFrame", vi.fn(() => 1));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      drawImage: vi.fn(),
      getImageData: vi.fn(() => ({
        data: new Uint8ClampedArray(542 * 535 * 4),
        width: 542,
        height: 535,
      })),
      fillStyle: "",
    } as unknown as CanvasRenderingContext2D);
    const { container } = render(<Hero />);
    await waitFor(() => expect(container.querySelector("canvas")).not.toBeNull());
  });

  it("falls back to a static image on mobile", async () => {
    setMedia({ mobile: true });
    const { container } = render(<Hero />);
    await waitFor(() => expect(screen.getByAltText(SITE.hero.portraitAlt)).toBeInTheDocument());
    expect(container.querySelector("canvas")).toBeNull();
  });
});
