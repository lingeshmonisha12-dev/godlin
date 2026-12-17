import { describe, it, expect } from "vitest";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Services } from "@/components/sections/Services";
import { SERVICES } from "@/data/services";

describe("Services", () => {
  it("renders the heading and four numbered cards from data", () => {
    render(<Services />);
    expect(screen.getByRole("heading", { level: 2, name: "SERVICES" })).toBeInTheDocument();
    expect(screen.getByText("Recognition matters, but the work comes first.")).toBeInTheDocument();
    SERVICES.forEach((service, i) => {
      expect(screen.getByRole("heading", { level: 3, name: service.title })).toBeInTheDocument();
      expect(screen.getByText(service.summary)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: `Open ${service.title} details` })).toBeInTheDocument();
      expect(
        screen.getAllByText((_, el) => el?.textContent === `( 0${i + 1} — 04 )`).length,
      ).toBeGreaterThan(0);
    });
  });

  it("opens an accessible overlay, switches slides and closes", async () => {
    const user = userEvent.setup();
    render(<Services />);
    await user.click(screen.getByRole("button", { name: `Open ${SERVICES[0].title} details` }));
    const dialog = await screen.findByRole("dialog", { name: SERVICES[0].title });
    expect(within(dialog).getByText(SERVICES[0].capabilities[0])).toBeInTheDocument();

    await user.click(within(dialog).getByRole("tab", { name: "[ II ]" }));
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: SERVICES[1].title })).toBeInTheDocument(),
    );

    await user.click(screen.getByRole("button", { name: "Close service details" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 2500 });
  });
});
