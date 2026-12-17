import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Services } from "@/components/sections/Services";
import { SERVICES, SERVICES_COPY } from "@/data/services";

const originalMatchMedia = window.matchMedia;

function setReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce ? query.includes("reduce") : false,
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
  document.body.style.overflow = "";
});

const openName = (title: string) =>
  SERVICES_COPY.openAriaLabel.replace("{title}", title);

describe("Services", () => {
  it("renders quote, support blocks, heading and numbered cards from data", () => {
    setReducedMotion(true);
    render(<Services />);
    expect(screen.getByText(SERVICES_COPY.quote)).toBeInTheDocument();
    expect(screen.getByText(SERVICES_COPY.quoteAttribution)).toBeInTheDocument();
    for (const block of SERVICES_COPY.support) {
      expect(screen.getByText(block.label)).toBeInTheDocument();
      expect(screen.getByText(block.body)).toBeInTheDocument();
    }
    expect(
      screen.getByRole("heading", { level: 2, name: SERVICES_COPY.heading }),
    ).toBeInTheDocument();
    SERVICES.forEach((service, index) => {
      expect(screen.getByText(service.title)).toBeInTheDocument();
      expect(screen.getByText(service.summary)).toBeInTheDocument();
      expect(
        screen.getByText(
          `(${String(index + 1).padStart(2, "0")} — ${String(SERVICES.length).padStart(2, "0")})`,
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: openName(service.title) }),
      ).toBeInTheDocument();
    });
  });

  it("opens the overlay, switches services via roman tabs, closes on Escape and returns focus", async () => {
    const user = userEvent.setup();
    setReducedMotion(true);
    render(<Services />);

    const opener = screen.getByRole("button", {
      name: openName(SERVICES[0].title),
    });
    await user.click(opener);

    let dialog = screen.getByRole("dialog", { name: SERVICES[0].title });
    expect(within(dialog).getByText(SERVICES[0].intro)).toBeInTheDocument();
    expect(within(dialog).getByText(SERVICES[0].details)).toBeInTheDocument();
    for (const capability of SERVICES[0].capabilities) {
      expect(within(dialog).getByText(capability)).toBeInTheDocument();
    }
    expect(within(dialog).getByAltText(SERVICES[0].imageAlt)).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    const tabs = within(dialog).getAllByRole("button", { name: /^Show / });
    expect(tabs).toHaveLength(SERVICES.length);
    expect(
      within(dialog).getByRole("button", { name: `Show ${SERVICES[0].title}` }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(
      within(dialog).getByRole("button", { name: `Show ${SERVICES[1].title}` }),
    );
    dialog = screen.getByRole("dialog", { name: SERVICES[1].title });
    expect(within(dialog).getByText(SERVICES[1].intro)).toBeInTheDocument();
    expect(within(dialog).getByText(SERVICES[1].details)).toBeInTheDocument();
    for (const capability of SERVICES[1].capabilities) {
      expect(within(dialog).getByText(capability)).toBeInTheDocument();
    }
    expect(
      within(dialog).getByRole("button", { name: `Show ${SERVICES[1].title}` }),
    ).toHaveAttribute("aria-pressed", "true");

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe("");
  });

  it("closes from the close button and from the backdrop", async () => {
    const user = userEvent.setup();
    setReducedMotion(true);
    render(<Services />);

    await user.click(
      screen.getByRole("button", { name: openName(SERVICES[2].title) }),
    );
    await user.click(
      screen.getByRole("button", { name: SERVICES_COPY.overlayCloseLabel }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(
      screen.getByRole("button", { name: openName(SERVICES[3].title) }),
    );
    await user.click(screen.getByTestId("service-overlay-backdrop"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renders content when motion is allowed", () => {
    setReducedMotion(false);
    render(<Services />);
    expect(screen.getByText(SERVICES_COPY.quote)).toBeInTheDocument();
    for (const service of SERVICES) {
      expect(screen.getByText(service.summary)).toBeInTheDocument();
    }
  });
});
