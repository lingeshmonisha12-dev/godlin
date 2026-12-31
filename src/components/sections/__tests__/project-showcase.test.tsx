import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProjectShowcase } from "@/components/sections/ProjectShowcase";
import { PROJECTS } from "@/data/projects";

describe("ProjectShowcase", () => {
  it("finds a birthday print and returns from focus view to the wall", async () => {
    const user = userEvent.setup();
    render(<ProjectShowcase />);
    const card = screen.getByRole("heading", { name: "Posters" }).parentElement!;
    await user.click(within(card).getByRole("button", { name: /view project/i }));
    const gallery = within(screen.getByRole("dialog"));
    await user.type(gallery.getByRole("searchbox"), "jyothika");
    expect(gallery.getByRole("status")).toHaveTextContent("1 / 35");
    await user.click(gallery.getByRole("button", { name: "Jyothika" }));
    expect(gallery.getByAltText("Jyothika poster")).toBeInTheDocument();
    await user.click(gallery.getByRole("button", { name: "Poster wall" }));
    expect(gallery.getByRole("status")).toHaveTextContent("35 / 35");
  });
  it("switches to movie anniversaries and opens a matching original", async () => {
    const user = userEvent.setup();
    render(<ProjectShowcase />);
    const card = screen.getByRole("heading", {name:"Posters"}).parentElement!;
    await user.click(within(card).getByRole("button", {name:/view project/i}));
    const gallery = within(screen.getByRole("dialog"));
    await user.click(gallery.getByRole("button", {name:"Movie Anniversary"}));
    expect(gallery.getByRole("status")).toHaveTextContent("50 / 50");
    await user.type(gallery.getByRole("searchbox"), "kaithi");
    expect(gallery.getByRole("status")).toHaveTextContent("1 / 50");
    await user.click(gallery.getByRole("button", {name:"Kaithi"}));
    expect(gallery.getByAltText("Kaithi poster")).toHaveAttribute("src","/movie/film-29.webp");
    await user.click(gallery.getByRole("button", {name:"Poster wall"}));
    await user.click(gallery.getByRole("button", {name:"Birthday Posters"}));
    expect(gallery.getByRole("status")).toHaveTextContent("35 / 35");
  });
  it("searches the Thalapathy collection and previews its original artwork", async () => {
    const user = userEvent.setup();
    render(<ProjectShowcase />);
    const card = screen.getByRole("heading", {name:"Posters"}).parentElement!;
    await user.click(within(card).getByRole("button", {name:/view project/i}));
    const gallery = within(screen.getByRole("dialog"));
    await user.click(gallery.getByRole("button", {name:"Social Media Thalapathy Movie Trend"}));
    expect(gallery.getByRole("status")).toHaveTextContent("10 / 10");
    await user.type(gallery.getByRole("searchbox"), "vijay");
    expect(gallery.getByRole("status")).toHaveTextContent("2 / 10");
    await user.click(gallery.getByRole("button", {name:"Vijay Sethupathi"}));
    expect(gallery.getByAltText("Vijay Sethupathi poster")).toHaveAttribute("src","/thalapathy/trend-5.webp");
  });
  it("wraps from the last birthday poster to the first", async () => {
    const user = userEvent.setup();
    render(<ProjectShowcase />);
    const card = screen.getByRole("heading", { name: "Posters" }).parentElement!;
    await user.click(within(card).getByRole("button", { name: /view project/i }));
    const gallery = within(screen.getByRole("dialog"));
    const rest = gallery.getAllByRole("button", { pressed: false });
    expect(rest).toHaveLength(34);
    await user.click(rest[rest.length - 1]);
    expect(gallery.getByText("35 / 35")).toBeInTheDocument();
    await user.keyboard("{ArrowRight}");
    expect(gallery.getByAltText("Regina Cassandra poster")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("renders one reel card per project with title and CTA", () => {
    const { container } = render(<ProjectShowcase />);
    expect(screen.getByRole("heading", { level: 2, name: "Selected Projects" })).toBeInTheDocument();
    expect(container.querySelectorAll(".proj-reel-card")).toHaveLength(PROJECTS.length);
    for (const project of PROJECTS) {
      expect(screen.getByRole("heading", { level: 3, name: project.title })).toBeInTheDocument();
    }
  });

  it("opens Chapler Production without showing another client's videos", async () => {
    const user = userEvent.setup();
    render(<ProjectShowcase />);
    await user.click(screen.getByRole("button", {name:"Play Business Psychology"}));
    const gallery = within(screen.getByRole("dialog"));
    await user.click(gallery.getByRole("button", {name:"Chapler Production"}));
    expect(gallery.getByRole("heading", {name:"Chapler Production"})).toBeInTheDocument();
    expect(gallery.queryByLabelText("Business Psychology")).toBeNull();
    expect(gallery.getByRole("button", {name:"Play Chapler Student Filmmaker Program"})).toBeInTheDocument();
    expect(gallery.getByLabelText("Chapler Student Filmmaker Program")).toHaveAttribute("src", "/videos/chapler-student-filmmaker.mp4");
    expect(gallery.getByText("No long videos yet")).toBeInTheDocument();
  });
  it("keeps Codezcorp Academy separate from the AM CONNECT player", async () => {
    const user = userEvent.setup();
    render(<ProjectShowcase />);
    await user.click(screen.getByRole("button", { name: "Play Business Psychology" }));
    const gallery = within(screen.getByRole("dialog"));
    await user.click(gallery.getByRole("button", {name:"Codezcorp Academy"}));
    expect(gallery.queryByLabelText("Business Psychology")).toBeNull();
    expect(gallery.getByLabelText("AI Vibe Coding Workshop")).toHaveAttribute("src", "/videos/codez-vibe-coding.mp4");
    await user.click(gallery.getByRole("button", {name:"Play Sheru Bhai"}));
    expect(gallery.getByLabelText("Sheru Bhai")).toHaveAttribute("src", "/videos/codez-sheru.mp4");
    await user.click(gallery.getByRole("button", {name:"Play Chapler Student Filmmaker Program"}));
    expect(gallery.getByLabelText("Chapler Student Filmmaker Program")).toHaveAttribute("src", "/videos/chapler-student-filmmaker.mp4");
    expect(gallery.getByText("No long videos yet")).toBeInTheDocument();
    await user.click(gallery.getByRole("button", {name:"AM CONNECT"}));
    expect(gallery.getByLabelText("AI Promotion Works")).toBeInTheDocument();
  });
  it("opens the selected AI reel and switches films within the gallery", async () => {
    const user = userEvent.setup();
    render(<ProjectShowcase />);
    await user.click(screen.getByRole("button", { name: "Play Business Psychology" }));
    const gallery = within(screen.getByRole("dialog"));
    expect(gallery.getByLabelText("Business Psychology")).toHaveAttribute("src", "/videos/business-psychology.mp4");
    expect(gallery.getByRole("heading", { name: "AM CONNECT" })).toBeInTheDocument();
    expect(gallery.getByRole("heading", { name: "Long Video" })).toBeInTheDocument();
    expect(within(gallery.getByRole("region", { name: "Reels" })).getAllByRole("button")).toHaveLength(5);
    const longVideo = within(gallery.getByRole("region", { name: "Long Video" }));
    await user.click(longVideo.getByRole("button", { name: /Play A Little Wish/ }));
    expect(gallery.getByLabelText(/A Little Wish/, { selector: "video" })).toHaveAttribute("src", "/videos/a-little-wish.mp4");
    await user.click(gallery.getByRole("button", {name: "Play AI Promotion Works"}));
    expect(gallery.getByLabelText("AI Promotion Works")).toHaveAttribute("src", "/videos/amc-teashop.mp4");
    await user.click(gallery.getByRole("button", {name: "Next reel"}));
    expect(gallery.getByLabelText("Business Psychology")).toBeInTheDocument();
    await user.click(gallery.getByRole("button", {name: "Next reel"}));
    expect(gallery.getByLabelText("Karan AI")).toHaveAttribute("src", "/videos/karan.mp4");
    await user.click(gallery.getByRole("button", {name: "Play Moorthy & Gang"}));
    expect(gallery.getByLabelText("Moorthy & Gang")).toHaveAttribute("src", "/videos/moorthy-gang.mp4");
    await user.click(gallery.getByRole("button", {name: "Play Small Business Growth"}));
    expect(gallery.getByLabelText("Small Business Growth")).toHaveAttribute("src", "/videos/small-business-growth.mp4");
    await user.click(gallery.getByRole("button", {name: "Close gallery"}));
    expect(screen.queryByRole("dialog")).toBeNull();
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
