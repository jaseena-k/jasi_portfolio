import { z } from "zod";
import { contactSchema, type ContactPayload, type ContactResponse } from "./contact-schema";
import type { ContactEnv } from "./env";

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DELIVERY_TIMEOUT_MS = 10_000;

export interface RateLimiter {
  /** Returns true when the key may proceed, and records the attempt. */
  take(key: string): boolean;
}

/**
 * Fixed-window, in-memory limiter. Per server instance only. It's enough to
 * blunt casual abuse of a portfolio form, not a distributed guarantee.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return {
    take(key) {
      const now = Date.now();
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        hits.set(key, { count: 1, resetAt: now + windowMs });
        if (hits.size > 5_000) {
          for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
        }
        return true;
      }
      if (entry.count >= limit) return false;
      entry.count += 1;
      return true;
    },
  };
}

export interface ContactDeps {
  getEnv: () => ContactEnv;
  fetchImpl: typeof fetch;
  rateLimiter: RateLimiter;
  logger?: Pick<Console, "error" | "warn">;
}

interface Result {
  status: number;
  body: ContactResponse;
}

function fail(status: number, body: Extract<ContactResponse, { ok: false }>): Result {
  return { status, body };
}

export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip") || "unknown";
}

function buildEmail(payload: ContactPayload, env: Extract<ContactEnv, { configured: true }>) {
  const text = [
    `New message from the portfolio contact form`,
    ``,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Subject: ${payload.subject}`,
    ``,
    payload.message,
  ].join("\n");

  return {
    from: env.from,
    to: [env.to],
    reply_to: payload.email,
    subject: `[Portfolio] ${payload.subject}`,
    text,
  };
}

/**
 * Pure request handler for the contact endpoint. Returns a status and JSON
 * body; never reports success unless the email provider accepted the message.
 */
export async function handleContactRequest(request: Request, deps: ContactDeps): Promise<Result> {
  const log = deps.logger ?? console;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return fail(400, { ok: false, code: "INVALID_JSON", message: "The request body must be valid JSON." });
  }

  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    return fail(422, {
      ok: false,
      code: "VALIDATION_FAILED",
      message: "Some fields need attention. Check the highlighted fields and try again.",
      fieldErrors,
    });
  }

  if (!deps.rateLimiter.take(clientKey(request.headers))) {
    return fail(429, {
      ok: false,
      code: "RATE_LIMITED",
      message: "Too many messages in a short time. Wait a few minutes, or send an email directly.",
    });
  }

  const env = deps.getEnv();
  if (!env.configured) {
    log.warn(`[contact] Delivery not configured. Missing: ${env.missing.join(", ")}`);
    return fail(503, {
      ok: false,
      code: "NOT_CONFIGURED",
      message: "The contact form isn’t connected to an email service yet, so your message was not sent.",
    });
  }

  try {
    const response = await deps.fetchImpl(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildEmail(parsed.data, env)),
      signal: AbortSignal.timeout(DELIVERY_TIMEOUT_MS),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      log.error(`[contact] Email provider responded ${response.status}: ${detail.slice(0, 300)}`);
      return fail(502, {
        ok: false,
        code: "DELIVERY_FAILED",
        message: "The email service couldn’t deliver your message. Try again in a moment, or send an email directly.",
      });
    }

    const data = (await response.json().catch(() => null)) as { id?: unknown } | null;
    return { status: 200, body: { ok: true, id: typeof data?.id === "string" ? data.id : null } };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    log.error(`[contact] Delivery request failed${timedOut ? " (timeout)" : ""}:`, error);
    return fail(502, {
      ok: false,
      code: "DELIVERY_FAILED",
      message: timedOut
        ? "The email service took too long to respond. Try again, or send an email directly."
        : "The email service couldn’t be reached. Try again in a moment, or send an email directly.",
    });
  }
}
