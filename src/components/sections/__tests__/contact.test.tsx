import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Contact } from "@/components/sections/Contact";
import { SITE } from "@/data/site";

afterEach(() => {
  vi.unstubAllGlobals();
});

const DEFAULT_SUCCESS = {
  ok: true,
  status: 200,
  text: async () => JSON.stringify({ ok: true }),
};

function mockFetch(overrides: Partial<typeof DEFAULT_SUCCESS> = {}) {
  const fn = vi.fn().mockResolvedValue({ ...DEFAULT_SUCCESS, ...overrides });
  vi.stubGlobal("fetch", fn);
  return fn;
}

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(SITE.contact.nameLabel), "Riya Sharma");
  await user.type(
    screen.getByLabelText(SITE.contact.emailLabel),
    "riya@example.com",
  );
  await user.type(
    screen.getByLabelText(SITE.contact.messageLabel),
    "I need a portfolio.",
  );
}

describe("Contact", () => {
  it("shows an honest unconfigured notice with a disabled submit when no endpoint is set", () => {
    const fetchSpy = mockFetch();
    render(<Contact endpoint="" />);
    const section = screen.getByRole("region", { name: "Contact" });
    expect(section.querySelector("#contact")).not.toBeNull();

    const notice = screen.getByTestId("contact-unconfigured");
    expect(notice).toBeInTheDocument();
    expect(notice).toHaveTextContent(SITE.contact.unconfiguredTitle);
    expect(notice).toHaveTextContent(SITE.contactEmail);
    expect(
      within(notice).getByRole("link", { name: SITE.contactEmail }),
    ).toHaveAttribute("href", `mailto:${SITE.contactEmail}`);

    expect(
      screen.getByRole("button", { name: SITE.contact.submitLabel }),
    ).toBeDisabled();

    const socials = screen.getByRole("list", { name: /social/i });
    const socialLinks = within(socials).getAllByRole("link");
    expect(socialLinks).toHaveLength(SITE.socials.length);
    socialLinks.forEach((link, i) => {
      expect(link).toHaveAttribute("href", SITE.socials[i].href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
    });

    expect(screen.queryByText(SITE.contact.successTitle)).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("submits JSON, shows the success state with the sender name and resets the form", async () => {
    const user = userEvent.setup();
    const fn = mockFetch();
    render(<Contact endpoint="https://forms.example/submit" />);
    expect(screen.queryByTestId("contact-unconfigured")).toBeNull();

    const honeypot = document.querySelector('input[name="_gotcha"]');
    expect(honeypot).not.toBeNull();
    expect(honeypot).toHaveAttribute("aria-hidden", "true");

    await fillForm(user);
    await user.click(
      screen.getByRole("button", { name: SITE.contact.submitLabel }),
    );

    await waitFor(() => {
      expect(screen.getByText(SITE.contact.successTitle)).toBeInTheDocument();
    });
    expect(
      screen.getByText(/Thanks, Riya Sharma\./),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();

    expect(fn).toHaveBeenCalledTimes(1);
    const [url, init] = fn.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://forms.example/submit");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toMatchObject({
      name: "Riya Sharma",
      email: "riya@example.com",
      message: "I need a portfolio.",
    });

    await user.click(
      screen.getByRole("button", { name: SITE.contact.resetLabel }),
    );
    expect(screen.queryByText(SITE.contact.successTitle)).toBeNull();
    expect(screen.getByLabelText(SITE.contact.nameLabel)).toHaveValue("");
    expect(screen.getByLabelText(SITE.contact.emailLabel)).toHaveValue("");
    expect(screen.getByLabelText(SITE.contact.messageLabel)).toHaveValue("");
  });

  it("shows a disabled submitting state while the request is in flight", async () => {
    const user = userEvent.setup();
    let resolveFetch: (value: typeof DEFAULT_SUCCESS) => void = () => {};
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((resolve) => {
            resolveFetch = resolve;
          }),
      ),
    );
    render(<Contact endpoint="https://forms.example/submit" />);
    await fillForm(user);
    await user.click(
      screen.getByRole("button", { name: SITE.contact.submitLabel }),
    );

    const submitting = await screen.findByRole("button", {
      name: SITE.contact.submittingLabel,
    });
    expect(submitting).toBeDisabled();

    resolveFetch(DEFAULT_SUCCESS);
    await waitFor(() => {
      expect(screen.getByText(SITE.contact.successTitle)).toBeInTheDocument();
    });
  });

  it("shows an error alert for a 2xx response whose body reports failure and keeps the draft", async () => {
    const user = userEvent.setup();
    mockFetch({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ success: false }),
    });
    render(<Contact endpoint="https://forms.example/submit" />);
    await fillForm(user);
    await user.click(
      screen.getByRole("button", { name: SITE.contact.submitLabel }),
    );

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(SITE.contact.errorMessage);
    expect(screen.queryByText(SITE.contact.successTitle)).toBeNull();
    expect(screen.getByLabelText(SITE.contact.nameLabel)).toHaveValue(
      "Riya Sharma",
    );
    expect(
      screen.getByLabelText(SITE.contact.messageLabel),
    ).toHaveValue("I need a portfolio.");
  });

  it("shows an error alert when fetch rejects and allows retrying", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetchSpy);
    render(<Contact endpoint="https://forms.example/submit" />);
    await fillForm(user);
    await user.click(
      screen.getByRole("button", { name: SITE.contact.submitLabel }),
    );

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(SITE.contact.errorMessage);

    fetchSpy.mockResolvedValueOnce(DEFAULT_SUCCESS);
    await user.click(
      screen.getByRole("button", { name: SITE.contact.submitLabel }),
    );
    await waitFor(() => {
      expect(screen.getByText(SITE.contact.successTitle)).toBeInTheDocument();
    });
  });

  it("renders the teaser words and showcase image from data", () => {
    render(<Contact endpoint="" />);
    expect(screen.getByText(SITE.contact.teaserLead)).toBeInTheDocument();
    expect(screen.getByText(SITE.contact.teaserTail)).toBeInTheDocument();
    expect(screen.getByAltText(SITE.contact.imageAlt)).toBeInTheDocument();
  });
});
