/** Server-side only: imported exclusively by the /api/contact route handler. */
export type ContactEnv =
  | { configured: true; apiKey: string; to: string; from: string }
  | { configured: false; missing: string[] };

/**
 * Reads contact-delivery configuration at request time. A partially
 * configured service is treated as unconfigured and reports which variables
 * are missing (names only, never values).
 */
export function getContactEnv(): ContactEnv {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const to = process.env.CONTACT_TO_EMAIL?.trim() ?? "";
  const from = process.env.CONTACT_FROM_EMAIL?.trim() ?? "";

  const missing = [
    !apiKey && "RESEND_API_KEY",
    !to && "CONTACT_TO_EMAIL",
    !from && "CONTACT_FROM_EMAIL",
  ].filter((v): v is string => Boolean(v));

  if (missing.length > 0) return { configured: false, missing };
  return { configured: true, apiKey, to, from };
}
