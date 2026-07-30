/**
 * Shared contact-form validation rules. Both the client component
 * (components/contact/ContactForm.tsx) and the API route
 * (app/api/contact/route.ts) import this module so the two layers can
 * never drift apart.
 */

export const CONTACT_LIMITS = {
  name: { min: 1, max: 120 },
  email: { min: 3, max: 254 },
  message: { min: 1, max: 5000 },
  /** Hard cap on the raw JSON body, checked before field-level validation. */
  rawBodyBytes: 20_000,
} as const;

export type ContactField = "name" | "email" | "message";

export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export interface ContactFormInput {
  name: string;
  email: string;
  message: string;
  /** Honeypot field. Real users never fill this in. */
  company?: string;
}

/**
 * Deliberately conservative, not a full RFC 5322 implementation - this only
 * needs to reject obvious junk, not validate every legal email address.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isBlank(value: string): boolean {
  return value.trim().length === 0;
}

/**
 * Validates one field at a time so the client can show inline errors as the
 * user types/blurs, while the server re-runs the exact same checks.
 */
export function validateField(
  field: ContactField,
  rawValue: string,
): string | undefined {
  const value = rawValue ?? "";
  const limits = CONTACT_LIMITS[field];

  if (isBlank(value)) {
    return field === "email" ? "Email is required." : `${capitalize(field)} is required.`;
  }

  if (value.length > limits.max) {
    return `${capitalize(field)} must be ${limits.max} characters or fewer.`;
  }

  if (field === "email" && !EMAIL_PATTERN.test(value.trim())) {
    return "Enter a valid email address.";
  }

  return undefined;
}

function capitalize(field: ContactField): string {
  return field.charAt(0).toUpperCase() + field.slice(1);
}

export interface ValidationResult {
  valid: boolean;
  errors: ContactFieldErrors;
}

/**
 * Validates the full form. Does NOT consider the honeypot - callers should
 * check `isHoneypotFilled` separately, since a filled honeypot should be
 * treated as a silent success, not a validation error.
 */
export function validateContactForm(
  input: Pick<ContactFormInput, "name" | "email" | "message">,
): ValidationResult {
  const errors: ContactFieldErrors = {};

  const nameError = validateField("name", input.name);
  if (nameError) errors.name = nameError;

  const emailError = validateField("email", input.email);
  if (emailError) errors.email = emailError;

  const messageError = validateField("message", input.message);
  if (messageError) errors.message = messageError;

  return { valid: Object.keys(errors).length === 0, errors };
}

/** True when the honeypot field was filled in - almost certainly a bot. */
export function isHoneypotFilled(company: string | undefined | null): boolean {
  return typeof company === "string" && company.trim().length > 0;
}
