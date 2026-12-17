import { describe, it, expect, vi, afterEach } from "vitest";
import { submitContact, type ContactPayload } from "@/lib/contact";

const base: ContactPayload = {
  name: "Riya",
  email: "riya@example.com",
  message: "Hello there",
};

function mockFetch(overrides: { ok?: boolean; status?: number; text?: () => Promise<string> } = {}) {
  const fn = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ ok: true }),
    ...overrides,
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("submitContact", () => {
  it("posts JSON and succeeds on 2xx without access_key when none is configured", async () => {
    const fn = mockFetch();
    const result = await submitContact("https://forms.example/submit", base);
    expect(result).toEqual({ ok: true, skipped: false });
    expect(fn).toHaveBeenCalledTimes(1);
    const [url, init] = fn.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://forms.example/submit");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe(
      "application/json",
    );
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({
      name: "Riya",
      email: "riya@example.com",
      message: "Hello there",
    });
    expect(body).not.toHaveProperty("access_key");
  });

  it("includes access_key when provided", async () => {
    const fn = mockFetch();
    const result = await submitContact("https://forms.example/submit", base, "key-123");
    expect(result).toEqual({ ok: true, skipped: false });
    const [, init] = fn.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string).access_key).toBe("key-123");
  });

  it("treats a 2xx non-JSON response as success", async () => {
    mockFetch({ text: async () => "<html><body>Thanks!</body></html>" });
    await expect(
      submitContact("https://forms.example/submit", base),
    ).resolves.toEqual({ ok: true, skipped: false });
  });

  it.each([
    ["success:false on 200", { ok: true, status: 200, text: async () => JSON.stringify({ success: false }) }],
    ["error message on 200", { ok: true, status: 200, text: async () => JSON.stringify({ error: "Invalid form" }) }],
    ["truthy error object on 200", { ok: true, status: 200, text: async () => JSON.stringify({ error: { code: 1 } }) }],
    ["500 response", { ok: false, status: 500, text: async () => "Server error" }],
    ["422 response", { ok: false, status: 422, text: async () => JSON.stringify({ ok: true }) }],
  ])("fails on %s", async (_label, response) => {
    mockFetch(response);
    const result = await submitContact("https://forms.example/submit", base);
    expect(result).toEqual({ ok: false, skipped: false });
  });

  it("fails when fetch rejects", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    await expect(
      submitContact("https://forms.example/submit", base),
    ).resolves.toEqual({ ok: false, skipped: false });
  });

  it("fails when the endpoint is empty", async () => {
    const fn = mockFetch();
    await expect(submitContact("", base)).resolves.toEqual({
      ok: false,
      skipped: false,
    });
    expect(fn).not.toHaveBeenCalled();
  });

  it("silently drops honeypot submissions without calling fetch", async () => {
    const fn = mockFetch();
    const result = await submitContact("https://forms.example/submit", {
      ...base,
      _gotcha: "i am a bot",
    });
    expect(result).toEqual({ ok: true, skipped: true });
    expect(fn).not.toHaveBeenCalled();
  });
});
