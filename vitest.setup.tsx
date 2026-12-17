import React from "react";
import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => {
  cleanup();
});

function createMatchMedia(matches = false) {
  return (query: string): MediaQueryList =>
    ({
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    }) as unknown as MediaQueryList;
}

Object.defineProperty(window, "matchMedia", {
  writable: true,
  configurable: true,
  value: createMatchMedia(false),
});

class MockObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
  root = null;
  rootMargin = "";
  thresholds = [];
}

Object.defineProperty(window, "IntersectionObserver", {
  writable: true,
  configurable: true,
  value: MockObserver,
});

Object.defineProperty(window, "ResizeObserver", {
  writable: true,
  configurable: true,
  value: MockObserver,
});

class MockImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  width = 100;
  height = 100;
  crossOrigin: string | null = null;
  private _src = "";
  get src() {
    return this._src;
  }
  set src(value: string) {
    this._src = value;
    queueMicrotask(() => this.onload?.());
  }
}

Object.defineProperty(window, "Image", {
  writable: true,
  configurable: true,
  value: MockImage,
});

// jsdom does not implement media playback; tests spy on these when needed.
Object.defineProperty(HTMLMediaElement.prototype, "play", {
  writable: true,
  configurable: true,
  value: vi.fn().mockResolvedValue(undefined),
});
Object.defineProperty(HTMLMediaElement.prototype, "pause", {
  writable: true,
  configurable: true,
  value: vi.fn(),
});

vi.mock("next/image", () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => {
    const rest: Record<string, unknown> = {};
    const omit = new Set([
      "fill",
      "priority",
      "unoptimized",
      "loader",
      "quality",
      "placeholder",
      "blurDataURL",
      "loading",
    ]);
    for (const [key, value] of Object.entries(props)) {
      if (!omit.has(key)) rest[key] = value;
    }
    if (rest.src !== undefined && typeof rest.src !== "string") {
      rest.src = String(rest.src);
    }
    return React.createElement("img", rest);
  },
}));

vi.mock("lenis/react", () => ({
  __esModule: true,
  ReactLenis: ({ children }: { children?: React.ReactNode }) => children ?? null,
  useLenis: () => undefined,
}));
