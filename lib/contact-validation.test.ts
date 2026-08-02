import { describe, expect, it } from "vitest";

import {
  CONTACT_LIMITS,
  isHoneypotFilled,
  validateContactForm,
  validateField,
} from "./contact-validation";

const VALID = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "Hi, I'd love to chat about a role.",
};

describe("validateContactForm", () => {
  it("accepts valid input", () => {
    const result = validateContactForm(VALID);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it("rejects a missing name", () => {
    const result = validateContactForm({ ...VALID, name: "" });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeTruthy();
  });

  it("rejects a blank (whitespace-only) name", () => {
    const result = validateContactForm({ ...VALID, name: "   " });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeTruthy();
  });

  it("rejects a missing email", () => {
    const result = validateContactForm({ ...VALID, email: "" });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBeTruthy();
  });

  it("rejects a missing message", () => {
    const result = validateContactForm({ ...VALID, message: "" });
    expect(result.valid).toBe(false);
    expect(result.errors.message).toBeTruthy();
  });

  it("rejects a whitespace-only message", () => {
    const result = validateContactForm({ ...VALID, message: "   \n\t  " });
    expect(result.valid).toBe(false);
    expect(result.errors.message).toBeTruthy();
  });

  it.each([
    "not-an-email",
    "missing-domain@",
    "@missing-local.com",
    "no-at-sign.com",
    "spaces in@email.com",
  ])("rejects invalid email shape: %s", (badEmail) => {
    const result = validateContactForm({ ...VALID, email: badEmail });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBeTruthy();
  });

  it("rejects a name over the length cap", () => {
    const longName = "a".repeat(CONTACT_LIMITS.name.max + 1);
    const result = validateContactForm({ ...VALID, name: longName });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeTruthy();
  });

  it("rejects an email over the length cap", () => {
    const longEmail = `${"a".repeat(CONTACT_LIMITS.email.max)}@example.com`;
    const result = validateContactForm({ ...VALID, email: longEmail });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBeTruthy();
  });

  it("rejects a message over the length cap", () => {
    const longMessage = "a".repeat(CONTACT_LIMITS.message.max + 1);
    const result = validateContactForm({ ...VALID, message: longMessage });
    expect(result.valid).toBe(false);
    expect(result.errors.message).toBeTruthy();
  });

  it("accepts a message right at the length cap", () => {
    const exactMessage = "a".repeat(CONTACT_LIMITS.message.max);
    const result = validateContactForm({ ...VALID, message: exactMessage });
    expect(result.valid).toBe(true);
  });

  it("accepts unicode and emoji input in name and message", () => {
    const result = validateContactForm({
      name: "José García 田中太郎",
      email: "jose@example.com",
      message: "Loved your work! 🚀🔥 Let's talk - très bien 😊",
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it("reports multiple field errors at once", () => {
    const result = validateContactForm({ name: "", email: "bad", message: "" });
    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors).sort()).toEqual([
      "email",
      "message",
      "name",
    ]);
  });
});

describe("validateField", () => {
  it("returns undefined for a valid single field", () => {
    expect(validateField("email", VALID.email)).toBeUndefined();
  });

  it("returns an error string for an invalid single field", () => {
    expect(validateField("email", "nope")).toBeTruthy();
  });
});

describe("isHoneypotFilled", () => {
  it("is false when the honeypot is empty", () => {
    expect(isHoneypotFilled("")).toBe(false);
  });

  it("is false when the honeypot is undefined or null", () => {
    expect(isHoneypotFilled(undefined)).toBe(false);
    expect(isHoneypotFilled(null)).toBe(false);
  });

  it("is false when the honeypot is only whitespace", () => {
    expect(isHoneypotFilled("   ")).toBe(false);
  });

  it("is true when the honeypot has been filled in", () => {
    expect(isHoneypotFilled("I am a bot")).toBe(true);
  });
});
