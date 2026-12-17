import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { Hero } from "@/components/sections/Hero";
import { SITE } from "@/data/site";
import { PROJECTS } from "@/data/projects";
import { formatCounter } from "@/lib/format";

const originalMatchMedia = window.matchMedia;
const originalSubtitle = SITE.hero.subtitle;

function setMedia({ reduce = false, desktop = true }: { reduce?: boolean; desktop?: boolean }) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("reduce") ? reduce : query.includes("min-width") ? desktop : false,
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
  SITE.hero.subtitle = originalSubtitle;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Hero", () => {
  it("renders the wordmark letters, derived counter, caption lines and portrait", () => {
    setMedia({ reduce: true });
    render(<Hero />);
    const heading = screen.getByRole("heading", { level: 1, name: SITE.wordmark });
    expect(heading).toBeInTheDocument();
    for (const letter of SITE.wordmark) {
      expect(heading.textContent).toContain(letter);
    }
    expect(screen.getByText(formatCounter(PROJECTS.length))).toBeInTheDocument();
    expect(formatCounter(PROJECTS.length)).toBe("01 — 08");
    for (const line of SITE.hero.captionLines) {
      expect(screen.getByText(line)).toBeInTheDocument();
    }
    expect(screen.getByAltText(SITE.hero.portraitAlt)).toBeInTheDocument();
    expect(screen.getByText(SITE.hero.kicker)).toBeInTheDocument();
    expect(screen.getByText(SITE.hero.subtitle)).toBeInTheDocument();
  });

  it("shows no particle canvas under reduced motion", () => {
    setMedia({ reduce: true });
    const { container } = render(<Hero />);
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("mounts the particle canvas on desktop when motion is allowed", async () => {
    setMedia({ reduce: false, desktop: true });
    vi.stubGlobal("requestAnimationFrame", vi.fn(() => 1));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const ctxStub = {
      scale: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      drawImage: vi.fn(),
      getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(542 * 535 * 4) })),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      fillStyle: "",
    };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      ctxStub as unknown as CanvasRenderingContext2D,
    );

    const { container } = render(<Hero />);
    await waitFor(() => {
      expect(container.querySelector("canvas")).not.toBeNull();
    });
  });

  it("keeps the image-only fallback on mobile viewports", async () => {
    setMedia({ reduce: false, desktop: false });
    const { container } = render(<Hero />);
    await waitFor(() => {
      expect(screen.getByAltText(SITE.hero.portraitAlt)).toBeInTheDocument();
    });
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("does not clip long subtitles out of the DOM", () => {
    setMedia({ reduce: true });
    const long = `${SITE.hero.subtitle} ${"Extra detail. ".repeat(12)}`.trim();
    SITE.hero.subtitle = long;
    render(<Hero />);
    expect(screen.getByText(long)).toBeInTheDocument();
  });
});
