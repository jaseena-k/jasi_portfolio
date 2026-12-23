import { afterEach, describe, expect, it, vi } from "vitest";
import { getContactEnv } from "@/lib/env";
import { getSiteUrl } from "@/content/site";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/structured-data";

describe("Person structured data", () => {
  const data = buildPersonJsonLd("https://example.com");

  it("describes the owner with the profile image", () => {
    expect(data["@type"]).toBe("Person");
    expect(data.name).toBe("Jaseena K");
    expect(data.jobTitle).toBe("Junior Software Engineer");
    expect(data.image.url).toBe("https://example.com/images/jaseena-k-portrait.jpg");
    expect(data.image.width).toBe(1108);
  });

  it("links employer, education and social profiles", () => {
    expect(data.worksFor).toEqual({ "@type": "Organization", name: "Mentrex" });
    expect(data.alumniOf[0].name).toBe("Jain University");
    expect(data.sameAs).toEqual(["https://github.com/jaseena-k", "https://www.linkedin.com/in/jaseena-k"]);
  });

  it("escapes < when serialised for an inline script", () => {
    expect(serializeJsonLd({ x: "</script><script>" })).not.toContain("<");
  });
});

describe("config fallbacks", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("uses NEXT_PUBLIC_SITE_URL origin when valid", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://jaseena.dev/some/path");
    expect(getSiteUrl()).toBe("https://jaseena.dev");
  });

  it("falls back to localhost when the site URL is missing or invalid", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(getSiteUrl()).toBe("http://localhost:3000");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "not a url");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(getSiteUrl()).toBe("http://localhost:3000");
    expect(warn).toHaveBeenCalled();
  });

  it("reports missing contact variables by name only", () => {
    vi.stubEnv("RESEND_API_KEY", "re_secret");
    vi.stubEnv("CONTACT_TO_EMAIL", "");
    vi.stubEnv("CONTACT_FROM_EMAIL", "");
    const env = getContactEnv();
    expect(env).toEqual({ configured: false, missing: ["CONTACT_TO_EMAIL", "CONTACT_FROM_EMAIL"] });
    expect(JSON.stringify(env)).not.toContain("re_secret");
  });

  it("is configured when all contact variables are present", () => {
    vi.stubEnv("RESEND_API_KEY", "re_x");
    vi.stubEnv("CONTACT_TO_EMAIL", "a@example.com");
    vi.stubEnv("CONTACT_FROM_EMAIL", "b@example.com");
    expect(getContactEnv()).toMatchObject({ configured: true, to: "a@example.com" });
  });
});
