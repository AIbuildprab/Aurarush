import { b64, encodeHeader, esc, wrap76, type MailOptions } from "./mail.ts";
import type { Enquiry } from "./validate.ts";

/** Copy for the confirmation the visitor receives. Plain statements only; no promises beyond the site's own. */
export const confirmationSubject = "We've received your enquiry";

const FONT = "Arial,Helvetica,sans-serif";

export function confirmationText(e: Enquiry, replyTo: string): string {
  const first = e.fullName.split(" ")[0] ?? e.fullName;
  return [
    `Hello ${first},`,
    "",
    "Thank you for getting in touch with AuraRush. We've received your enquiry and will reply to this email address, usually within one working day.",
    "",
    "What you sent us:",
    `Company: ${e.company}`,
    `Interested in: ${e.interest}`,
    "",
    e.message,
    "",
    `If you need to add anything, reply to this email or write to ${replyTo}.`,
    "",
    "AuraRush, Leicester, East Midlands",
    "You are getting this because you used the enquiry form on aurarush.org.",
  ].join("\r\n");
}

export function confirmationHtml(e: Enquiry, opts: MailOptions & { replyTo: string }): string {
  const first = e.fullName.split(" ")[0] ?? e.fullName;
  const message = esc(e.message).replace(/\r?\n/g, "<br>");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(confirmationSubject)}</title></head>
<body style="margin:0;padding:0;background:#1b1727;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#1b1727;">Thank you for getting in touch. We will reply, usually within one working day.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#1b1727" style="background:#1b1727;"><tr><td align="center" style="padding:20px 10px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0910" style="width:100%;max-width:600px;background:#0b0910;border:1px solid #2a2438;">
<tr><td bgcolor="#000000" style="background:#000000;padding:14px 20px;border-bottom:1px solid #2a2438;"><a href="https://aurarush.org" style="text-decoration:none;"><img src="${esc(opts.logoUrl)}" width="180" alt="AuraRush" style="display:block;border:0;width:180px;max-width:100%;height:auto;font:bold 22px ${FONT};color:#f6f4f9;"></a></td></tr>
<tr><td style="padding:28px 24px 8px 24px;">
<p style="margin:0 0 8px;font:bold 11px ${FONT};letter-spacing:1px;text-transform:uppercase;color:#b9a3e3;">Enquiry received</p>
<h1 style="margin:0 0 12px;font:bold 24px/1.25 ${FONT};color:#f6f4f9;">Thank you, ${esc(first)}</h1>
<p style="margin:0 0 20px;font:15px/1.65 ${FONT};color:#f6f4f9;">We've received your enquiry and will reply to this email address, usually within one working day.</p>
</td></tr>
<tr><td style="padding:4px 24px 0 24px;">
<p style="margin:0 0 10px;font:bold 11px ${FONT};letter-spacing:1px;text-transform:uppercase;color:#b9a3e3;">What you sent us</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#15111f" style="background:#15111f;border:1px solid #2a2438;">
<tr><td width="120" valign="top" style="padding:11px 0 11px 16px;font:14px/1.4 ${FONT};color:#b9b3c8;">Company</td><td valign="top" style="padding:11px 16px 11px 8px;font:14px/1.4 ${FONT};color:#f6f4f9;">${esc(e.company)}</td></tr>
<tr><td width="120" valign="top" style="border-top:1px solid #2a2438;padding:11px 0 11px 16px;font:14px/1.4 ${FONT};color:#b9b3c8;">Interested in</td><td valign="top" style="border-top:1px solid #2a2438;padding:11px 16px 11px 8px;font:14px/1.4 ${FONT};color:#f6f4f9;">${esc(e.interest)}</td></tr>
</table></td></tr>
<tr><td style="padding:20px 24px 28px 24px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="3" bgcolor="#b9a3e3" style="background:#b9a3e3;font-size:0;line-height:0;">&nbsp;</td><td style="padding:2px 0 2px 16px;font:15px/1.65 ${FONT};color:#f6f4f9;">${message}</td></tr></table>
<p style="margin:20px 0 0;font:14px/1.6 ${FONT};color:#b9b3c8;">If you need to add anything, reply to this email or write to <a href="mailto:${esc(opts.replyTo)}" style="color:#b9a3e3;">${esc(opts.replyTo)}</a>.</p>
</td></tr>
<tr><td style="padding:18px 24px;border-top:1px solid #2a2438;font:12px/1.6 ${FONT};color:#b9b3c8;">You are getting this because you used the enquiry form on aurarush.org.<br>AuraRush &middot; Leicester, East Midlands</td></tr>
</table></td></tr></table></body></html>`;
}

/** Multipart MIME to the visitor. Replies go to the team address, not back to the no-reply style sender. */
export function buildConfirmationMime(e: Enquiry, opts: MailOptions & { replyTo: string }): string {
  const domain = opts.from.split("@")[1] ?? "aurarush.org";
  const boundary = `=_aurarush_${crypto.randomUUID()}`;
  const headers = [
    `From: AuraRush <${opts.from}>`,
    `To: ${e.email}`,
    `Reply-To: AuraRush <${opts.replyTo}>`,
    `Subject: ${encodeHeader(confirmationSubject)}`,
    `Date: ${(opts.now ?? new Date()).toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    "Auto-Submitted: auto-replied",
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ];
  const part = (type: string, body: string) =>
    `--${boundary}\r\nContent-Type: ${type}; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${wrap76(b64(body))}\r\n`;
  return `${headers.join("\r\n")}\r\n\r\n${part("text/plain", confirmationText(e, opts.replyTo))}${part("text/html", confirmationHtml(e, opts))}--${boundary}--\r\n`;
}
