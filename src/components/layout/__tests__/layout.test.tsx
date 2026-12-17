import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, within, act, waitFor } from "@testing-library/react";
import { SITE } from "@/data/site";
import { SiteNav } from "@/components/layout/SiteNav";
import { EyePreloader } from "@/components/layout/EyePreloader";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";

const lenisState = vi.hoisted(() => ({
  instances: [] as {
    opts: unknown;
    on: ReturnType<typeof vi.fn>;
    raf: ReturnType<typeof vi.fn>;
    destroy: ReturnType<typeof vi.fn>;
  }[],
}));

vi.mock("lenis", () => {
  class MockLenis {
    opts: unknown;
    on = vi.fn();
    raf = vi.fn();
    destroy = vi.fn();
    constructor(opts: unknown) {
      this.opts = opts;
      lenisState.instances.push(this);
    }
  }
  return { default: MockLenis };
});

const originalMatchMedia = window.matchMedia;

function setReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce ? query.includes("reduce") : !query.includes("reduce"),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  })) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
  lenisState.instances = [];
  setReducedMotion(false);
});

afterEach(() => {
  vi.useRealTimers();
  window.matchMedia = originalMatchMedia;
});

describe("SiteNav", () => {
  it("renders every social link from data with safe external attributes", () => {
    render(<SiteNav />);
    const nav = screen.getByRole("navigation", { name: "Social" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(SITE.socials.length);
    links.forEach((link, i) => {
      expect(link).toHaveTextContent(SITE.socials[i].label);
      expect(link).toHaveAttribute("href", SITE.socials[i].href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
      expect(link.getAttribute("rel")).toContain("noreferrer");
    });
  });
});

describe("EyePreloader", () => {
  it("is visible initially and unmounts after the fallback timer", () => {
    vi.useFakeTimers();
    render(<EyePreloader />);
    const preloader = screen.getByTestId("eye-preloader");
    expect(preloader).toBeInTheDocument();
    expect(preloader).toHaveAttribute("aria-hidden", "true");
    expect(preloader).toHaveTextContent(SITE.preloaderLabel);

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.queryByTestId("eye-preloader")).toBeNull();
  });

  it("clears when the window load event fires", () => {
    vi.useFakeTimers();
    render(<EyePreloader />);
    expect(screen.getByTestId("eye-preloader")).toBeInTheDocument();
    act(() => {
      window.dispatchEvent(new Event("load"));
      vi.advanceTimersByTime(700);
    });
    expect(screen.queryByTestId("eye-preloader")).toBeNull();
  });

  it("is skipped entirely under reduced motion", () => {
    setReducedMotion(true);
    render(<EyePreloader />);
    expect(screen.queryByTestId("eye-preloader")).toBeNull();
  });
});

describe("SmoothScrollProvider", () => {
  it("renders children and constructs Lenis with the agreed options", async () => {
    const { unmount } = render(
      <SmoothScrollProvider>
        <p>content</p>
      </SmoothScrollProvider>,
    );
    expect(screen.getByText("content")).toBeInTheDocument();
    await waitFor(() => expect(lenisState.instances).toHaveLength(1));
    const instance = lenisState.instances[0];
    expect(instance.opts).toEqual({
      lerp: 0.1,
      smoothWheel: true,
      anchors: true,
      autoRaf: false,
    });
    expect(instance.on).toHaveBeenCalledWith("scroll", expect.any(Function));
    unmount();
    expect(instance.destroy).toHaveBeenCalled();
  });

  it("does not create Lenis under reduced motion", async () => {
    setReducedMotion(true);
    render(
      <SmoothScrollProvider>
        <p>content</p>
      </SmoothScrollProvider>,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(lenisState.instances).toHaveLength(0);
    expect(screen.getByText("content")).toBeInTheDocument();
  });
});
