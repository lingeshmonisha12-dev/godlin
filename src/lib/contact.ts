export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  _gotcha?: string;
};

export type ContactResult = {
  ok: boolean;
  skipped: boolean;
};

/**
 * POST the contact form as JSON.
 *
 * Success requires a 2xx status AND a body that does not explicitly report a
 * failure (Web3Forms returns HTTP 200 with `{ success: false }` or `{ error }`,
 * and many form services do the same). Network failures, non-2xx statuses and
 * explicit error bodies all resolve to `{ ok: false }` so the UI never shows a
 * false success state.
 */
export async function submitContact(
  endpoint: string,
  payload: ContactPayload,
  accessKey?: string,
): Promise<ContactResult> {
  if (payload._gotcha && payload._gotcha.trim().length > 0) {
    return { ok: true, skipped: true };
  }

  const url = endpoint.trim();
  if (!url) return { ok: false, skipped: false };

  const body: Record<string, string> = {
    name: payload.name,
    email: payload.email,
    message: payload.message,
    _gotcha: payload._gotcha ?? "",
  };
  if (accessKey && accessKey.trim().length > 0) {
    body.access_key = accessKey.trim();
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) return { ok: false, skipped: false };

    let text = "";
    try {
      text = await response.text();
    } catch {
      text = "";
    }

    const trimmed = text.trim();
    if (trimmed.length > 0) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          const record = parsed as Record<string, unknown>;
          if (record.success === false) return { ok: false, skipped: false };
          if (record.error) return { ok: false, skipped: false };
        }
      } catch {
        // A non-JSON 2xx body (e.g. an HTML thank-you page) counts as success.
      }
    }

    return { ok: true, skipped: false };
  } catch {
    return { ok: false, skipped: false };
  }
}
