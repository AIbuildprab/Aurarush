import { EmailMessage } from "cloudflare:email";
import { buildMime, htmlFor, subjectFor, textFor, type MailOptions } from "./mail.ts";
import { buildConfirmationMime, confirmationHtml, confirmationSubject, confirmationText } from "./confirm.ts";
import { parseEnquiry, type Enquiry } from "./validate.ts";

export interface Env {
  /** Comma-separated exact origins allowed to post, e.g. "https://aurarush.org". */
  ALLOWED_ORIGINS: string;
  TO_ADDRESS: string;
  FROM_ADDRESS: string;
  /** Public PNG of the AuraRush logo shown at the top of the email. */
  LOGO_URL?: string;
  /** Cloudflare Email Routing binding (option A). */
  EMAIL?: SendEmail;
  /** Resend API key (option B). When set it is used instead of EMAIL. Secret. */
  RESEND_API_KEY?: string;
  /** Turnstile secret key. When set, a valid token is required. Secret. */
  TURNSTILE_SECRET?: string;
  RATE_LIMITER?: RateLimit;
  /** "true" logs the email instead of sending it. For local tests only. */
  DRY_RUN?: string;
}

const MAX_BODY_BYTES = 20_000;

type ErrorCode = "forbidden" | "bad_request" | "invalid" | "rate_limited" | "captcha" | "unconfigured" | "send_failed";

function allowedOrigins(env: Env): string[] {
  return env.ALLOWED_ORIGINS.split(",").map((o) => o.trim().replace(/\/$/, "")).filter(Boolean);
}

function corsHeaders(origin: string): HeadersInit {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function respond(status: number, body: { ok: true } | { ok: false; error: ErrorCode }, origin?: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(origin ? corsHeaders(origin) : { Vary: "Origin" }),
    },
  });
}

async function checkTurnstile(secret: string, token: string, ip: string | null): Promise<boolean> {
  if (!token) return false;
  const form = new FormData();
  form.set("secret", secret);
  form.set("response", token);
  if (ip) form.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(5_000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

function mailOptions(env: Env): MailOptions {
  return { from: env.FROM_ADDRESS, to: env.TO_ADDRESS, logoUrl: env.LOGO_URL || "https://aurarush.org/brand/header-lockup.png" };
}

async function sendWithResend(env: Env, enquiry: Enquiry): Promise<boolean> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `AuraRush website <${env.FROM_ADDRESS}>`,
      to: [env.TO_ADDRESS],
      reply_to: enquiry.email,
      subject: subjectFor(enquiry),
      html: htmlFor(enquiry, mailOptions(env)),
      text: textFor(enquiry).replace(/\r\n/g, "\n"),
    }),
    signal: AbortSignal.timeout(8_000),
  });
  return res.ok;
}

async function sendWithBinding(env: Env, enquiry: Enquiry): Promise<boolean> {
  if (!env.EMAIL) return false;
  const message = new EmailMessage(env.FROM_ADDRESS, env.TO_ADDRESS, buildMime(enquiry, mailOptions(env)));
  await env.EMAIL.send(message);
  return true;
}

/** Confirmation to the visitor. Best effort: a failure here never turns a delivered enquiry into an error. */
async function sendConfirmation(env: Env, enquiry: Enquiry): Promise<void> {
  const opts = { ...mailOptions(env), replyTo: env.TO_ADDRESS };
  try {
    if (env.RESEND_API_KEY) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: `AuraRush <${env.FROM_ADDRESS}>`,
          to: [enquiry.email],
          reply_to: env.TO_ADDRESS,
          subject: confirmationSubject,
          html: confirmationHtml(enquiry, opts),
          text: confirmationText(enquiry, env.TO_ADDRESS).replace(/\r\n/g, "\n"),
        }),
        signal: AbortSignal.timeout(8_000),
      });
    } else if (env.EMAIL) {
      await env.EMAIL.send(new EmailMessage(env.FROM_ADDRESS, enquiry.email, buildConfirmationMime(enquiry, opts)));
    }
  } catch (error) {
    console.error("confirmation send failed", error instanceof Error ? error.message : "unknown");
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin") ?? "";
    const allowed = allowedOrigins(env).includes(origin);

    if (request.method === "OPTIONS") {
      return allowed ? new Response(null, { status: 204, headers: corsHeaders(origin) }) : respond(403, { ok: false, error: "forbidden" });
    }
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST, OPTIONS" } });
    }
    // Browsers always send Origin on a cross-origin POST. Anything else is not our website.
    if (!allowed) return respond(403, { ok: false, error: "forbidden" });

    const ip = request.headers.get("CF-Connecting-IP");

    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: ip ?? "unknown" });
      if (!success) return respond(429, { ok: false, error: "rate_limited" }, origin);
    }

    const text = await request.text().catch(() => "");
    if (text.length === 0 || text.length > MAX_BODY_BYTES) return respond(400, { ok: false, error: "bad_request" }, origin);

    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return respond(400, { ok: false, error: "bad_request" }, origin);
    }

    const parsed = parseEnquiry(body);
    if (parsed.kind === "bot") return respond(200, { ok: true }, origin); // look like success, send nothing
    if (parsed.kind === "invalid") return respond(422, { ok: false, error: "invalid" }, origin);

    if (env.TURNSTILE_SECRET && !(await checkTurnstile(env.TURNSTILE_SECRET, parsed.turnstileToken, ip))) {
      return respond(403, { ok: false, error: "captcha" }, origin);
    }

    if (env.DRY_RUN === "true") {
      console.log(`[dry run] would send to ${env.TO_ADDRESS}\n${subjectFor(parsed.enquiry)}\n${textFor(parsed.enquiry)}`);
      console.log(`[dry run] would confirm to ${parsed.enquiry.email}\n${confirmationText(parsed.enquiry, env.TO_ADDRESS)}`);
      return respond(200, { ok: true }, origin);
    }

    if (!env.RESEND_API_KEY && !env.EMAIL) return respond(503, { ok: false, error: "unconfigured" }, origin);

    try {
      const sent = env.RESEND_API_KEY ? await sendWithResend(env, parsed.enquiry) : await sendWithBinding(env, parsed.enquiry);
      if (!sent) return respond(502, { ok: false, error: "send_failed" }, origin);
    } catch (error) {
      console.error("enquiry send failed", error instanceof Error ? error.message : "unknown");
      return respond(502, { ok: false, error: "send_failed" }, origin);
    }

    await sendConfirmation(env, parsed.enquiry);
    return respond(200, { ok: true }, origin);
  },
} satisfies ExportedHandler<Env>;
