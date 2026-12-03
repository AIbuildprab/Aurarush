import type { Enquiry } from "./validate.ts";

export interface MailOptions {
  from: string;
  to: string;
  /** Public address of the logo image (PNG). Email clients cannot load SVG reliably. */
  logoUrl: string;
  now?: Date;
}

export function subjectFor(e: Enquiry): string {
  return `New enquiry from ${e.company}: ${e.interest}`.slice(0, 200);
}

/** Plain-text version. Also the fallback for clients that do not show HTML. */
export function textFor(e: Enquiry): string {
  const optional = (label: string, value: string) => (value ? [`${label}: ${value}`] : []);
  return [
    `Name: ${e.fullName}`,
    `Email: ${e.email}`,
    `Company: ${e.company}`,
    ...optional("Role", e.role),
    ...optional("Website", e.website),
    `Interested in: ${e.interest}`,
    ...optional("Start", e.timeline),
    ...optional("Came from", e.source),
    "",
    "Message:",
    e.message,
    "",
    "Reply to this email to answer the visitor.",
  ].join("\r\n");
}

/** Escape text for HTML body and attribute values. Every visitor-supplied value goes through this. */
export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const FONT = "Arial,Helvetica,sans-serif";

function row(label: string, value: string, first = false): string {
  const border = first ? "" : "border-top:1px solid #2a2438;";
  return `<tr><td width="120" valign="top" style="${border}padding:11px 0 11px 16px;font:14px/1.4 ${FONT};color:#b9b3c8;">${esc(label)}</td><td valign="top" style="${border}padding:11px 16px 11px 8px;font:14px/1.4 ${FONT};color:#f6f4f9;">${value}</td></tr>`;
}

/** HTML version: table layout, inline CSS, web-safe fonts, explicit colours (no reliance on dark mode). */
export function htmlFor(e: Enquiry, opts: MailOptions): string {
  const when = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/London",
  }).format(opts.now ?? new Date());
  const replySubject = `Re: your enquiry to AuraRush`;
  const mailto = `mailto:${encodeURIComponent(e.email).replace(/%40/g, "@")}?subject=${encodeURIComponent(replySubject)}`;
  const first = e.fullName.split(" ")[0] ?? e.fullName;

  const rows = [
    row("Name", esc(e.role ? `${e.fullName}, ${e.role}` : e.fullName), true),
    row("Email", `<a href="${esc(mailto)}" style="color:#b9a3e3;text-decoration:underline;">${esc(e.email)}</a>`),
    row("Company", esc(e.company)),
    ...(e.website ? [row("Website", esc(e.website))] : []),
    row("Interested in", esc(e.interest)),
    ...(e.timeline ? [row("Wants to start", esc(e.timeline))] : []),
  ].join("");

  const message = esc(e.message).replace(/\r?\n/g, "<br>");
  const preheader = esc(`${e.fullName} from ${e.company}: ${e.message}`.slice(0, 110));

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${esc(subjectFor(e))}</title></head>
<body style="margin:0;padding:0;background:#1b1727;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#1b1727;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#1b1727" style="background:#1b1727;"><tr><td align="center" style="padding:20px 10px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0910" style="width:100%;max-width:600px;background:#0b0910;border:1px solid #2a2438;">
<tr><td bgcolor="#000000" style="background:#000000;padding:14px 20px;border-bottom:1px solid #2a2438;"><a href="https://aurarush.org" style="text-decoration:none;"><img src="${esc(opts.logoUrl)}" width="180" alt="AuraRush" style="display:block;border:0;width:180px;max-width:100%;height:auto;font:bold 22px ${FONT};color:#f6f4f9;"></a></td></tr>
<tr><td style="padding:28px 24px 8px 24px;">
<p style="margin:0 0 8px;font:bold 11px ${FONT};letter-spacing:1px;text-transform:uppercase;color:#b9a3e3;">New enquiry</p>
<h1 style="margin:0 0 6px;font:bold 24px/1.25 ${FONT};color:#f6f4f9;">${esc(e.company)}: ${esc(e.interest)}</h1>
<p style="margin:0 0 20px;font:13px/1.5 ${FONT};color:#b9b3c8;">Received ${esc(when)}${e.source ? ` &middot; from ${esc(e.source)}` : ""}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#f5c518" style="background:#f5c518;border-radius:8px;"><a href="${esc(mailto)}" style="display:inline-block;padding:13px 26px;font:bold 15px ${FONT};color:#120d1c;text-decoration:none;">Reply to ${esc(first)}</a></td></tr></table>
</td></tr>
<tr><td style="padding:24px 24px 0 24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#15111f" style="background:#15111f;border:1px solid #2a2438;">${rows}</table></td></tr>
<tr><td style="padding:24px 24px 28px 24px;">
<p style="margin:0 0 10px;font:bold 11px ${FONT};letter-spacing:1px;text-transform:uppercase;color:#b9a3e3;">Their message</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="3" bgcolor="#b9a3e3" style="background:#b9a3e3;font-size:0;line-height:0;">&nbsp;</td><td style="padding:2px 0 2px 16px;font:15px/1.65 ${FONT};color:#f6f4f9;">${message}</td></tr></table>
</td></tr>
<tr><td style="padding:18px 24px;border-top:1px solid #2a2438;font:12px/1.6 ${FONT};color:#b9b3c8;">You are getting this because someone used the enquiry form on aurarush.org. Reply to this email to answer them directly.<br>AuraRush &middot; Leicester, East Midlands</td></tr>
</table></td></tr></table></body></html>`;
}

export function b64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

/** RFC 2047 encoded word, so non-ASCII names and subjects survive. Input has no line breaks. */
export function encodeHeader(text: string): string {
  // eslint-disable-next-line no-control-regex
  return /^[\x20-\x7e]*$/.test(text) ? text : `=?UTF-8?B?${b64(text)}?=`;
}

export function wrap76(text: string): string {
  return text.match(/.{1,76}/g)?.join("\r\n") ?? "";
}

/** Build a multipart/alternative MIME message (plain text first, HTML preferred) for the `send_email` binding. */
export function buildMime(e: Enquiry, opts: MailOptions): string {
  const { from, to } = opts;
  const domain = from.split("@")[1] ?? "aurarush.org";
  const boundary = `=_aurarush_${crypto.randomUUID()}`;
  const headers = [
    `From: AuraRush website <${from}>`,
    `To: ${to}`,
    // The visitor's address was validated and stripped of line breaks, so this cannot inject headers.
    `Reply-To: ${encodeHeader(e.fullName).replace(/[<>"]/g, "")} <${e.email}>`,
    `Subject: ${encodeHeader(subjectFor(e))}`,
    `Date: ${(opts.now ?? new Date()).toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ];
  const part = (type: string, body: string) =>
    `--${boundary}\r\nContent-Type: ${type}; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${wrap76(b64(body))}\r\n`;
  return `${headers.join("\r\n")}\r\n\r\n${part("text/plain", textFor(e))}${part("text/html", htmlFor(e, opts))}--${boundary}--\r\n`;
}
