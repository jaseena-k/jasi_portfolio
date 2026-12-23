import { z } from "zod";

/**
 * Shared by the contact form (client validation) and /api/contact (server
 * validation). The server never trusts the client, so it re-validates with
 * this same schema.
 */
export const CONTACT_LIMITS = {
  name: { min: 2, max: 80 },
  subject: { min: 3, max: 120 },
  message: { min: 20, max: 4000 },
  email: { max: 254 },
} as const;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.name.min, "Enter your name, at least 2 characters.")
    .max(CONTACT_LIMITS.name.max, "Keep your name under 80 characters."),
  email: z
    .string()
    .trim()
    .max(CONTACT_LIMITS.email.max, "That email address is too long.")
    .pipe(z.email("Enter a valid email address, like name@example.com.")),
  subject: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.subject.min, "Add a subject, at least 3 characters.")
    .max(CONTACT_LIMITS.subject.max, "Keep the subject under 120 characters."),
  message: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.message.min, "Write at least 20 characters so there’s enough context.")
    .max(CONTACT_LIMITS.message.max, "Keep the message under 4,000 characters."),
  /** Honeypot. Hidden from people; bots tend to fill it. Must stay empty. */
  website: z.string().max(0, "Submission rejected.").optional(),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactPayload = z.output<typeof contactSchema>;

export type ContactErrorCode =
  | "INVALID_JSON"
  | "VALIDATION_FAILED"
  | "RATE_LIMITED"
  | "NOT_CONFIGURED"
  | "DELIVERY_FAILED"
  | "UNEXPECTED";

export type ContactResponse =
  | { ok: true; id: string | null }
  | {
      ok: false;
      code: ContactErrorCode;
      message: string;
      fieldErrors?: Partial<Record<keyof ContactInput, string[]>>;
    };
