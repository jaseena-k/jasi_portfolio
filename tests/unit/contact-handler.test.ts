import { describe, expect, it, vi } from "vitest";
import { createRateLimiter, handleContactRequest, type ContactDeps } from "@/lib/contact-handler";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  subject: "A project idea",
  message: "I would like to talk about a retrieval-augmented app.",
};

const configured = { configured: true as const, apiKey: "re_test", to: "inbox@example.com", from: "Portfolio <noreply@example.com>" };

function request(body: unknown, raw = false) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.5" },
    body: raw ? (body as string) : JSON.stringify(body),
  });
}

function deps(overrides: Partial<ContactDeps> = {}): ContactDeps {
  return {
    getEnv: () => configured,
    fetchImpl: vi.fn(async () => new Response(JSON.stringify({ id: "email_123" }), { status: 200 })) as unknown as typeof fetch,
    rateLimiter: { take: () => true },
    logger: { error: vi.fn(), warn: vi.fn() },
    ...overrides,
  };
}

describe("handleContactRequest", () => {
  it("rejects malformed JSON with 400", async () => {
    const res = await handleContactRequest(request("{not json", true), deps());
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ ok: false, code: "INVALID_JSON" });
  });

  it("returns 422 with field errors for invalid input", async () => {
    const res = await handleContactRequest(request({ ...valid, email: "nope" }), deps());
    expect(res.status).toBe(422);
    expect(res.body).toMatchObject({ ok: false, code: "VALIDATION_FAILED" });
    if (!res.body.ok) expect(res.body.fieldErrors?.email?.[0]).toMatch(/valid email/);
  });

  it("returns 429 when the rate limit is exhausted", async () => {
    const res = await handleContactRequest(request(valid), deps({ rateLimiter: { take: () => false } }));
    expect(res.status).toBe(429);
    expect(res.body).toMatchObject({ code: "RATE_LIMITED" });
  });

  it("returns 503 and never calls the provider when delivery is not configured", async () => {
    const fetchImpl = vi.fn();
    const res = await handleContactRequest(
      request(valid),
      deps({ getEnv: () => ({ configured: false, missing: ["RESEND_API_KEY"] }), fetchImpl: fetchImpl as unknown as typeof fetch }),
    );
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ ok: false, code: "NOT_CONFIGURED" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("sends through Resend and reports success only when the provider accepts", async () => {
    const d = deps();
    const res = await handleContactRequest(request(valid), d);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, id: "email_123" });

    const [url, init] = (d.fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer re_test");
    const sent = JSON.parse(init.body);
    expect(sent).toMatchObject({ from: configured.from, to: [configured.to], reply_to: valid.email });
    expect(sent.subject).toContain(valid.subject);
    expect(sent.text).toContain(valid.message);
  });

  it("returns 502 when the provider rejects the message", async () => {
    const fetchImpl = vi.fn(async () => new Response("invalid from address", { status: 422 }));
    const res = await handleContactRequest(request(valid), deps({ fetchImpl: fetchImpl as unknown as typeof fetch }));
    expect(res.status).toBe(502);
    expect(res.body).toMatchObject({ ok: false, code: "DELIVERY_FAILED" });
  });

  it("returns 502 with a timeout message when the provider times out", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new DOMException("The operation timed out.", "TimeoutError");
    });
    const res = await handleContactRequest(request(valid), deps({ fetchImpl: fetchImpl as unknown as typeof fetch }));
    expect(res.status).toBe(502);
    if (!res.body.ok) expect(res.body.message).toMatch(/too long/);
  });

  it("returns 502 when the provider is unreachable", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    const res = await handleContactRequest(request(valid), deps({ fetchImpl: fetchImpl as unknown as typeof fetch }));
    expect(res.status).toBe(502);
    if (!res.body.ok) expect(res.body.message).toMatch(/couldn’t be reached/);
  });
});

describe("createRateLimiter", () => {
  it("allows up to the limit per key, then blocks", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 60_000 });
    expect(limiter.take("a")).toBe(true);
    expect(limiter.take("a")).toBe(true);
    expect(limiter.take("a")).toBe(false);
    expect(limiter.take("b")).toBe(true);
  });

  it("resets after the window", () => {
    vi.useFakeTimers();
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000 });
    expect(limiter.take("a")).toBe(true);
    expect(limiter.take("a")).toBe(false);
    vi.advanceTimersByTime(1001);
    expect(limiter.take("a")).toBe(true);
    vi.useRealTimers();
  });
});
