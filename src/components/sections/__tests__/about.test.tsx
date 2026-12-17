import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { About } from "@/components/sections/About";
import { ABOUT } from "@/data/about";

describe("About", () => {
  it("renders the header label, manifesto lines and three inline thumbnails", () => {
    const { container } = render(<About />);
    expect(screen.getByRole("heading", { level: 2, name: "About Me and Experience" })).toBeInTheDocument();
    expect(screen.getByText(ABOUT.label)).toBeInTheDocument();
    expect(container.querySelectorAll(".about-mline")).toHaveLength(7);
    expect(screen.getByText("APPLICATION SECURITY")).toBeInTheDocument();
    expect(screen.getByText("SOFTWARE")).toBeInTheDocument();
    ABOUT.images.forEach((image) => {
      expect(screen.getByAltText(image.alt)).toBeInTheDocument();
    });
  });

  it("renders bio links with external-safe attributes", () => {
    render(<About />);
    const links = ABOUT.bio.filter((s) => s.type === "link");
    for (const seg of links) {
      const a = screen.getByRole("link", { name: new RegExp(seg.text) });
      expect(a).toHaveAttribute("href", seg.type === "link" ? seg.href : "");
      expect(a).toHaveAttribute("target", "_blank");
      expect(a.getAttribute("rel")).toContain("noopener");
    }
  });
});
