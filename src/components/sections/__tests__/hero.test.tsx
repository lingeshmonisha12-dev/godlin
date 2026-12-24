import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Hero, gestureAt } from "@/components/sections/Hero";
import { SITE } from "@/data/site";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function setup(reduced = false) {
  vi.stubGlobal("matchMedia", () => ({
    matches: reduced, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  }));
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  return render(<Hero />);
}

describe("Interactive editing desk", () => {
  it("keeps the accessible heading, navigation, video and project link", () => {
    const { container } = setup();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(SITE.role);
    expect(screen.getByRole("navigation", { name: "Social" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /See My Work/ })).toHaveAttribute("href", "#projects");
    expect(container.querySelector(".editor-screen video")).toHaveAttribute("src", "/port-avatar.mp4");
  });

  it("waits for the loading screen and protects the wave from early hover", async () => {
    const loader = document.createElement("div");
    loader.className = "portfolio-intro";
    document.body.append(loader);
    const { container } = setup();
    const video = container.querySelector("video")!;
    expect(video.play).not.toHaveBeenCalled();
    loader.remove();
    await vi.waitFor(() => expect(video.play).toHaveBeenCalledTimes(1));
    const hero = container.querySelector("#top")!;
    vi.useFakeTimers();
    try {
      fireEvent.pointerMove(hero, { pointerType: "mouse", clientX: 12 });
      vi.advanceTimersByTime(200);
      expect(video.currentTime).toBe(0);
      for (const time of [2.2, 4.7, 6.1]) {
        video.currentTime = time;
        fireEvent.pointerMove(hero, { pointerType: "mouse", clientX: 12 });
        vi.advanceTimersByTime(200);
        expect(video.currentTime).toBe(time);
      }
      Object.defineProperty(video, "ended", {value:true});
      fireEvent.pointerMove(hero, { pointerType: "mouse", clientX: 12 });
      vi.advanceTimersByTime(200);
      expect(video.currentTime).toBe(4.28);
    } finally {
      vi.useRealTimers();
    }
  });

  it("restarts at the wave after an intro replay", async () => {
    const { container } = setup();
    const video = container.querySelector("video")!;
    video.currentTime = 5;
    const overlay = document.createElement("div");
    overlay.className = "portfolio-intro";
    document.body.append(overlay);
    await vi.waitFor(() => expect(video.currentTime).toBe(0));
    overlay.remove();
    await vi.waitFor(() => expect(video.play).toHaveBeenCalledTimes(2));
    expect(gestureAt(video.currentTime)).toBe("wave");
  });

  it("replays the entire gesture sequence", () => {
    const { container } = setup();
    const video = container.querySelector("video")!;
    video.currentTime = 9;
    fireEvent.click(screen.getByRole("button", { name: /Replay Lingesh/ }));
    expect(video.currentTime).toBe(0);
    expect(video.play).toHaveBeenCalledTimes(2);
  });

  it("keeps the poster without autoplay for reduced motion", () => {
    setup(true);
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    expect(screen.getByAltText(/editing desk/)).toHaveAttribute("src", "/port-poster.webp");
  });

  it("tracks the gestures with gaps for the headphones and turns", () => {
    expect([0.5, 2.5, 5, 5.55, 6.2, 7, 8.5, 11].map(gestureAt))
      .toEqual(["wave", null, "left", null, "right", null, "work", "work"]);
  });
});

