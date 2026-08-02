"use client";

import { FormEvent, useId, useState } from "react";

import {
  type ContactField,
  type ContactFieldErrors,
  validateContactForm,
} from "@/lib/contact-validation";

interface FormState {
  name: string;
  email: string;
  message: string;
  /** Honeypot - real visitors never see or fill this in. */
  company: string;
}

const INITIAL_STATE: FormState = {
  name: "",
  email: "",
  message: "",
  company: "",
};

type SubmitStatus = "idle" | "submitting" | "success" | "error";

export function ContactForm() {
  const [values, setValues] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

  const nameId = useId();
  const emailId = useId();
  const messageId = useId();
  const nameErrorId = useId();
  const emailErrorId = useId();
  const messageErrorId = useId();
  const honeypotId = useId();

  function updateField(field: keyof FormState, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clear that field's error as soon as the user edits it again, but never
    // touch the values themselves. The honeypot ("company") never has a
    // validation error to clear.
    if (field === "company") return;
    const contactField = field as ContactField;
    setErrors((prev) => {
      if (!prev[contactField]) return prev;
      const next = { ...prev };
      delete next[contactField];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const { valid, errors: fieldErrors } = validateContactForm({
      name: values.name,
      email: values.email,
      message: values.message,
    });

    if (!valid) {
      setErrors(fieldErrors);
      setStatus("error");
      setStatusMessage("Please fix the highlighted fields and try again.");
      return;
    }

    setErrors({});
    setStatus("submitting");
    setStatusMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !result?.success) {
        setStatus("error");
        setStatusMessage(
          result?.error ?? "Something went wrong. Please try again.",
        );
        return;
      }

      setStatus("success");
      setStatusMessage("Thanks - your message is on its way. I'll reply soon.");
      // Only clear the form on confirmed success.
      setValues(INITIAL_STATE);
    } catch {
      setStatus("error");
      setStatusMessage(
        "Couldn't reach the server. Check your connection and try again.",
      );
      // Input is intentionally preserved here - never cleared on error.
    }
  }

  const isSubmitting = status === "submitting";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="surface-card space-y-5 p-6"
    >
      <div>
        <label htmlFor={nameId} className="label-mono mb-2 block">
          Name
        </label>
        <input
          id={nameId}
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(e) => updateField("name", e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? nameErrorId : undefined}
          className="w-full rounded border border-line-strong bg-surface/40 px-4 py-2.5 text-sm text-content outline-none transition-colors focus:border-accent/50"
        />
        {errors.name && (
          <p id={nameErrorId} className="mt-1.5 text-xs text-error">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={emailId} className="label-mono mb-2 block">
          Email
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => updateField("email", e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? emailErrorId : undefined}
          className="w-full rounded border border-line-strong bg-surface/40 px-4 py-2.5 text-sm text-content outline-none transition-colors focus:border-accent/50"
        />
        {errors.email && (
          <p id={emailErrorId} className="mt-1.5 text-xs text-error">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={messageId} className="label-mono mb-2 block">
          Message
        </label>
        <textarea
          id={messageId}
          name="message"
          rows={6}
          value={values.message}
          onChange={(e) => updateField("message", e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? messageErrorId : undefined}
          className="w-full resize-y rounded border border-line-strong bg-surface/40 px-4 py-2.5 text-sm text-content outline-none transition-colors focus:border-accent/50"
        />
        {errors.message && (
          <p id={messageErrorId} className="mt-1.5 text-xs text-error">
            {errors.message}
          </p>
        )}
      </div>

      {/* Honeypot: visually hidden but present in the accessibility tree
          removed from it via aria-hidden, and skipped in tab order. Real
          inputs bots fill in blindly; real visitors never see or reach it. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={honeypotId}>Company</label>
        <input
          id={honeypotId}
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.company}
          onChange={(e) => updateField("company", e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded border border-accent/40 bg-accent/10 px-5 py-2.5 font-mono text-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Sending…" : "Send message"}
        </button>
      </div>

      <p
        role="status"
        aria-live="polite"
        className={
          status === "error"
            ? "text-sm text-error"
            : status === "success"
              ? "text-sm text-accent"
              : "sr-only"
        }
      >
        {statusMessage}
      </p>
    </form>
  );
}
