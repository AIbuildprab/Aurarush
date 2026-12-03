/** Validation and sanitising for the enquiry payload. No dependencies, so it runs anywhere. */

export interface Enquiry {
  fullName: string;
  email: string;
  company: string;
  role: string;
  website: string;
  interest: string;
  timeline: string;
  message: string;
  source: string;
}

export type Parsed =
  | { kind: "ok"; enquiry: Enquiry; turnstileToken: string }
  | { kind: "bot" }
  | { kind: "invalid"; reason: string };

const MIN_FILL_MS = 3_000;
const MAX_FILL_MS = 24 * 60 * 60 * 1000;

/** Trim, drop control characters (this also removes CR/LF, which blocks header injection) and cap length. */
export function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
}

/** Single-line fields additionally lose line breaks. */
function line(value: unknown, max: number): string {
  return clean(value, max).replace(/[\r\n\u2028\u2029]+/g, " ");
}

const EMAIL = /^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[^\s@<>(),;:"[\]\\]{2,}$/;

export function parseEnquiry(body: unknown, now = Date.now()): Parsed {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { kind: "invalid", reason: "body" };
  }
  const raw = body as Record<string, unknown>;

  // Honeypot filled, or submitted faster than a person can type: answer as success, send nothing.
  if (clean(raw.companyWebsite, 200) !== "") return { kind: "bot" };
  if (typeof raw.openedAt === "number" && Number.isFinite(raw.openedAt)) {
    const elapsed = now - raw.openedAt;
    if (elapsed < MIN_FILL_MS && elapsed > -MAX_FILL_MS) return { kind: "bot" };
  }

  const enquiry: Enquiry = {
    fullName: line(raw.fullName, 120),
    email: line(raw.email, 200),
    company: line(raw.company, 160),
    role: line(raw.role, 200),
    website: line(raw.website, 200),
    interest: line(raw.interest, 80),
    timeline: line(raw.timeline, 80),
    message: clean(raw.message, 3000),
    source: line(raw.source, 60),
  };

  if (enquiry.fullName.length < 2) return { kind: "invalid", reason: "fullName" };
  if (!EMAIL.test(enquiry.email)) return { kind: "invalid", reason: "email" };
  if (enquiry.company.length < 2) return { kind: "invalid", reason: "company" };
  if (enquiry.interest === "") return { kind: "invalid", reason: "interest" };
  if (enquiry.message.length < 12) return { kind: "invalid", reason: "message" };
  if (raw.consent !== true) return { kind: "invalid", reason: "consent" };
  if (enquiry.website !== "" && !/^(https?:\/\/)?[^\s]+\.[^\s]+$/.test(enquiry.website)) {
    return { kind: "invalid", reason: "website" };
  }

  return { kind: "ok", enquiry, turnstileToken: clean(raw.turnstileToken, 2048) };
}
