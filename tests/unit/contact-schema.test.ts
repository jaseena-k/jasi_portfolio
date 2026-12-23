import { describe, expect, it } from "vitest";
import { contactSchema } from "@/lib/contact-schema";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  subject: "A project idea",
  message: "I would like to talk about a retrieval-augmented app.",
};

describe("contactSchema", () => {
  it("accepts a valid message and trims whitespace", () => {
    const result = contactSchema.safeParse({ ...valid, name: "  Ada  ", email: " ada@example.com " });
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ name: "Ada", email: "ada@example.com" });
  });

  it.each([
    ["name", { name: "A" }, "at least 2 characters"],
    ["email", { email: "not-an-email" }, "valid email"],
    ["subject", { subject: "Hi" }, "at least 3 characters"],
    ["message", { message: "Too short" }, "at least 20 characters"],
    ["message", { message: "x".repeat(4001) }, "under 4,000"],
    ["name", { name: "   " }, "at least 2 characters"],
  ])("rejects an invalid %s with a helpful message", (field, override, expected) => {
    const result = contactSchema.safeParse({ ...valid, ...override });
    expect(result.success).toBe(false);
    const issue = result.error!.issues.find((i) => i.path[0] === field);
    expect(issue?.message).toContain(expected);
  });

  it("rejects submissions where the honeypot is filled", () => {
    expect(contactSchema.safeParse({ ...valid, website: "spam.example" }).success).toBe(false);
  });

  it("allows an empty honeypot", () => {
    expect(contactSchema.safeParse({ ...valid, website: "" }).success).toBe(true);
  });
});
