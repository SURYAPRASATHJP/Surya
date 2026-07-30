import { NextRequest, NextResponse } from "next/server";

import {
  CONTACT_LIMITS,
  isHoneypotFilled,
  validateContactForm,
} from "@/lib/contact-validation";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** Standard API response envelope used across every route in this project. */
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute

function jsonResponse<T>(
  body: ApiResponse<T>,
  status: number,
): NextResponse<ApiResponse<T>> {
  return NextResponse.json(body, { status });
}

/**
 * Best-effort caller IP. Behind Vercel/most proxies `x-forwarded-for` carries
 * a comma-separated list with the client first. This is only used for a
 * best-effort in-memory rate limit, not for security-sensitive decisions.
 */
function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

function truncateForLog(value: unknown, max = 200): string {
  const str = typeof value === "string" ? value : JSON.stringify(value);
  return str.length > max ? `${str.slice(0, max)}…` : str;
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<ApiResponse<{ submitted: true }>>> {
  // --- Rate limit -----------------------------------------------------
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(ip, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);
  if (rateLimit.limited) {
    return jsonResponse(
      { success: false, error: "Too many requests. Please try again shortly." },
      429,
    );
  }

  // --- Body size guard --------------------------------------------------
  // Don't trust Content-Length alone (it can be absent, wrong, or spoofed) -
  // read the raw text and check its actual length before parsing as JSON.
  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ success: false, error: "Invalid request body." }, 400);
  }

  if (rawBody.length > CONTACT_LIMITS.rawBodyBytes) {
    return jsonResponse({ success: false, error: "Request body is too large." }, 400);
  }

  let payload: unknown;
  try {
    payload = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return jsonResponse({ success: false, error: "Invalid JSON body." }, 400);
  }

  if (typeof payload !== "object" || payload === null) {
    return jsonResponse({ success: false, error: "Invalid request body." }, 400);
  }

  const body = payload as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name : "";
  const email = typeof body.email === "string" ? body.email : "";
  const message = typeof body.message === "string" ? body.message : "";
  const company = typeof body.company === "string" ? body.company : "";

  // --- Honeypot ---------------------------------------------------------
  // A filled honeypot means a bot. Respond exactly like a real success so
  // the bot has no signal to adapt to, but never send an email or write a
  // row for it.
  if (isHoneypotFilled(company)) {
    return jsonResponse({ success: true, data: { submitted: true } }, 200);
  }

  // --- Validation ---------------------------------------------------------
  const { valid, errors } = validateContactForm({ name, email, message });
  if (!valid) {
    const firstError = Object.values(errors)[0];
    return jsonResponse(
      { success: false, error: firstError ?? "Please check the form and try again." },
      400,
    );
  }

  const trimmed = {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
  };

  const userAgent = request.headers.get("user-agent") ?? undefined;

  // --- Optional integrations, both independent and non-fatal -------------
  // Neither integration being unconfigured or failing should ever turn into
  // a 500 for the visitor: the form's only job is to capture the message.
  await Promise.allSettled([
    sendNotificationEmail(trimmed),
    persistToSupabase({ ...trimmed, ip, userAgent }),
  ]);

  return jsonResponse({ success: true, data: { submitted: true } }, 200);
}

async function sendNotificationEmail(input: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.CONTACT_NOTIFY_EMAIL;
  const fromEmail = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !notifyEmail || !fromEmail) {
    // Not configured - this is expected in local/dev and is not an error.
    return;
  }

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: fromEmail,
      to: notifyEmail,
      replyTo: input.email,
      subject: `New contact form submission from ${input.name}`,
      text: `From: ${input.name} <${input.email}>\n\n${input.message}`,
    });
  } catch (error) {
    console.error(
      "Contact form: Resend notification failed:",
      error instanceof Error ? error.message : truncateForLog(error),
    );
  }
}

async function persistToSupabase(input: {
  name: string;
  email: string;
  message: string;
  ip: string;
  userAgent?: string;
}): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    // Not configured - expected before Phase 3 is wired up.
    return;
  }

  try {
    const { createClient } = await import("@supabase/supabase-js");
    // Service role key only - this route never uses the anon key, and this
    // client must never be constructed in client-side code.
    const supabase = createClient(url, serviceRoleKey, {
      auth: { persistSession: false },
    });

    const { error } = await supabase.from("admin_contact_submissions").insert({
      name: input.name,
      email: input.email,
      message: input.message,
      ip: input.ip,
      user_agent: input.userAgent ?? null,
    });

    if (error) {
      console.error("Contact form: Supabase insert failed:", error.message);
    }
  } catch (error) {
    console.error(
      "Contact form: Supabase insert threw:",
      error instanceof Error ? error.message : truncateForLog(error),
    );
  }
}
