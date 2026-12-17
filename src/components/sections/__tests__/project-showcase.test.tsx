import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProjectShowcase } from "@/components/sections/ProjectShowcase";
import { PROJECTS } from "@/data/projects";

describe("ProjectShowcase", () => {
  it("renders one reel card per project with title and CTA", () => {
    const { container } = render(<ProjectShowcase />);
    expect(screen.getByRole("heading", { level: 2, name: "Selected Projects" })).toBeInTheDocument();
    expect(container.querySelectorAll(".proj-reel-card")).toHaveLength(PROJECTS.length);
    for (const project of PROJECTS) {
      expect(screen.getByRole("heading", { level: 3, name: project.title })).toBeInTheDocument();
    }
  });

  it("opens and closes the lightbox for projects without a live link", async () => {
    const user = userEvent.setup();
    render(<ProjectShowcase />);
    const first = PROJECTS.find((p) => !p.href);
    expect(first).toBeDefined();
    const card = screen.getByRole("heading", { level: 3, name: first!.title }).closest(".proj-reel-overlay") as HTMLElement;
    await user.click(within(card).getByRole("button", { name: /view project/i }));
    const dialog = screen.getByRole("dialog", { name: first!.title });
    expect(dialog).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
