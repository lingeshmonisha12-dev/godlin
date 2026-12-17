import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { Footer } from "@/components/layout/Footer";
import { SITE } from "@/data/site";
import { FOOTER_COLUMNS } from "@/data/navigation";

describe("Footer", () => {
  it("renders tagline, contact pill, columns, social pills, wordmark and copyright", () => {
    render(<Footer />);
    const footer = screen.getByRole("contentinfo", { name: "Footer" });

    expect(within(footer).getByText(SITE.footer.tagline)).toBeInTheDocument();
    const contact = within(footer).getByRole("link", {
      name: new RegExp(SITE.footer.contactLabel),
    });
    expect(contact).toHaveAttribute("href", "#contact");

    expect(within(footer).getByText(SITE.footer.copyright)).toBeInTheDocument();
    expect(within(footer).getByText(SITE.footer.wordmarkNote)).toBeInTheDocument();
    expect(footer.textContent).toContain(SITE.wordmark);

    for (const column of FOOTER_COLUMNS) {
      expect(
        within(footer).getByRole("heading", { level: 2, name: column.heading }),
      ).toBeInTheDocument();
    }

    // Services column
    const servicesColumn = within(footer).getByRole("heading", {
      name: "Services",
    }).parentElement as HTMLElement;
    const serviceLinks = within(servicesColumn).getAllByRole("link");
    expect(serviceLinks).toHaveLength(FOOTER_COLUMNS[0].links.length);
    serviceLinks.forEach((link, i) => {
      expect(link).toHaveTextContent(FOOTER_COLUMNS[0].links[i].label);
      expect(link).toHaveAttribute("href", "#services");
    });

    // Explore column
    const exploreColumn = within(footer).getByRole("heading", {
      name: "Explore",
    }).parentElement as HTMLElement;
    const exploreLinks = within(exploreColumn).getAllByRole("link");
    expect(exploreLinks).toHaveLength(FOOTER_COLUMNS[1].links.length);
    exploreLinks.forEach((link, i) => {
      expect(link).toHaveTextContent(FOOTER_COLUMNS[1].links[i].label);
      expect(link).toHaveAttribute("href", FOOTER_COLUMNS[1].links[i].href);
    });

    // Social column pills: external + safe
    const socialColumn = within(footer).getByRole("heading", {
      name: "Say hello!",
    }).parentElement as HTMLElement;
    const socialLinks = within(socialColumn).getAllByRole("link");
    expect(socialLinks).toHaveLength(SITE.socials.length);
    socialLinks.forEach((link, i) => {
      expect(link).toHaveAttribute("href", SITE.socials[i].href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
      expect(link.getAttribute("rel")).toContain("noreferrer");
    });
  });
});
