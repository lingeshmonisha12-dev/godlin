import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProjectShowcase } from "@/components/sections/ProjectShowcase";
import { ProjectLightbox } from "@/components/ui/ProjectLightbox";
import { PROJECTS, PROJECTS_COPY } from "@/data/projects";
import { formatCounter } from "@/lib/format";

const originalMatchMedia = window.matchMedia;

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.style.overflow = "";
});

const cardName = (title: string) =>
  PROJECTS_COPY.cardAriaLabel.replace("{title}", title);

describe("ProjectShowcase", () => {
  it("renders the intro, derived counter and all 8 mock project cards", () => {
    const { container } = render(<ProjectShowcase />);
    expect(screen.getByText(PROJECTS_COPY.sectionLabel)).toBeInTheDocument();
    expect(screen.getByText(PROJECTS_COPY.introCaption)).toBeInTheDocument();
    expect(screen.getByText(formatCounter(PROJECTS.length))).toBeInTheDocument();

    for (const project of PROJECTS) {
      expect(screen.getByText(project.title)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: cardName(project.title) }),
      ).toBeInTheDocument();
    }

    const videos = container.querySelectorAll("video");
    expect(videos).toHaveLength(8);
    videos.forEach((video, i) => {
      expect(video.muted).toBe(true);
      expect(video.loop).toBe(true);
      expect(video.playsInline).toBe(true);
      expect(video.getAttribute("poster")).toBe(PROJECTS[i].poster);
      expect(video.getAttribute("preload")).toBe("metadata");
      expect(video.querySelectorAll("source")).toHaveLength(2);
    });
  });

  it("opens the lightbox, hides View Project for null hrefs, closes on Escape and returns focus", async () => {
    const user = userEvent.setup();
    render(<ProjectShowcase />);
    const first = PROJECTS[0];
    const trigger = screen.getByRole("button", { name: cardName(first.title) });

    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: first.title });
    expect(dialog).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");
    expect(
      within(dialog).queryByRole("link", { name: /view project/i }),
    ).toBeNull();
    const dialogVideo = dialog.querySelector("video");
    expect(dialogVideo).not.toBeNull();
    expect(dialogVideo?.getAttribute("src")).toBe(first.video);

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe("");
  });

  it("closes the lightbox from the close button and from the backdrop", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProjectShowcase />);
    const second = PROJECTS[1];

    await user.click(screen.getByRole("button", { name: cardName(second.title) }));
    await user.click(
      screen.getByRole("button", { name: PROJECTS_COPY.closeLabel }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: cardName(second.title) }));
    const backdrop = container.querySelector('[data-testid="lightbox-backdrop"]');
    expect(backdrop).not.toBeNull();
    await user.click(backdrop as HTMLElement);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("ignores rejected video.play() promises without unhandled errors", async () => {
    class ImmediateIO {
      private cb: IntersectionObserverCallback;
      constructor(cb: IntersectionObserverCallback) {
        this.cb = cb;
      }
      observe = (target: Element) => {
        this.cb(
          [{ target, isIntersecting: true } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      };
      unobserve = vi.fn();
      disconnect = vi.fn();
      takeRecords = () => [];
    }
    vi.stubGlobal("IntersectionObserver", ImmediateIO);
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockRejectedValue(new Error("NotAllowedError"));
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    render(<ProjectShowcase />);
    await waitFor(() => {
      expect(playSpy).toHaveBeenCalledTimes(PROJECTS.length);
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(playSpy).toHaveBeenCalledTimes(PROJECTS.length);
  });
});

describe("ProjectLightbox", () => {
  it("renders a safe external View Project link only when href exists", () => {
    const project = { ...PROJECTS[0], href: "https://example.com/project" };
    render(<ProjectLightbox project={project} onClose={() => {}} />);
    const dialog = screen.getByRole("dialog", { name: project.title });
    const link = within(dialog).getByRole("link", { name: /view project/i });
    expect(link).toHaveAttribute("href", "https://example.com/project");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(link.getAttribute("rel")).toContain("noreferrer");
  });
});
