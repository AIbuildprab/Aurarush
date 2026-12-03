import test from "node:test";
import assert from "node:assert/strict";
import { parseEnquiry } from "../src/validate.ts";
import { buildMime, htmlFor } from "../src/mail.ts";

const OPTS = { from: "enquiries@aurarush.org", to: "admin@aurarush.org", logoUrl: "https://aurarush.org/brand/header-lockup.png", now: new Date("2026-12-03T21:14:00Z") };

const good = {
  fullName: "Jo Bloggs",
  email: "jo@example.com",
  company: "Bloggs Ltd",
  interest: "A new website",
  message: "We would like a new website please.",
  consent: true,
  openedAt: 1_000,
};

test("accepts a valid enquiry", () => {
  const r = parseEnquiry(good, 60_000);
  assert.equal(r.kind, "ok");
});

test("honeypot and instant submissions are treated as bots", () => {
  assert.equal(parseEnquiry({ ...good, companyWebsite: "x" }, 60_000).kind, "bot");
  assert.equal(parseEnquiry(good, 1_500).kind, "bot");
});

test("rejects bad input", () => {
  assert.equal(parseEnquiry({ ...good, email: "nope" }, 60_000).kind, "invalid");
  assert.equal(parseEnquiry({ ...good, consent: false }, 60_000).kind, "invalid");
  assert.equal(parseEnquiry({ ...good, message: "short" }, 60_000).kind, "invalid");
  assert.equal(parseEnquiry([], 60_000).kind, "invalid");
});

test("line breaks cannot inject headers", () => {
  const r = parseEnquiry({ ...good, fullName: "Jo\r\nBcc: evil@x.com", company: "A\nB Ltd" }, 60_000);
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.ok(!/[\r\n]/.test(r.enquiry.fullName));
  const mime = buildMime(r.enquiry, OPTS);
  const headerBlock = mime.split("\r\n\r\n")[0];
  assert.ok(!/^Bcc:/im.test(headerBlock));
});

test("a rejected email address with header characters is invalid", () => {
  assert.equal(parseEnquiry({ ...good, email: "a@b.com>\r\nBcc: x@y.com" }, 60_000).kind, "invalid");
});

test("html email escapes every visitor field", () => {
  const evil = '<script>alert(1)</script>"&';
  const r = parseEnquiry({ ...good, fullName: evil, company: evil, role: evil, website: "a.com/" + evil, interest: evil, message: evil, timeline: evil, source: evil }, 60_000);
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  const html = htmlFor(r.enquiry, OPTS);
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
});

test("mime is multipart with text and html parts and keeps Reply-To", () => {
  const r = parseEnquiry(good, 60_000);
  if (r.kind !== "ok") throw new Error("setup");
  const mime = buildMime(r.enquiry, OPTS);
  assert.ok(mime.includes("Content-Type: multipart/alternative"));
  assert.ok(mime.includes("Content-Type: text/plain"));
  assert.ok(mime.includes("Content-Type: text/html"));
  assert.match(mime, /Reply-To: Jo Bloggs <jo@example.com>/);
});

test("confirmation email goes to the visitor, replies to the team, and escapes input", async () => {
  const { buildConfirmationMime, confirmationHtml } = await import("../src/confirm.ts");
  const evil = '<img src=x onerror=alert(1)>';
  const r = parseEnquiry({ ...good, fullName: evil, company: evil, message: evil }, 60_000);
  if (r.kind !== "ok") throw new Error("setup");
  const opts = { ...OPTS, replyTo: "admin@aurarush.org" };
  const html = confirmationHtml(r.enquiry, opts);
  assert.ok(!html.includes("<img src=x"));
  const mime = buildConfirmationMime(r.enquiry, opts);
  assert.ok(mime.includes("To: jo@example.com"));
  assert.ok(mime.includes("Reply-To: AuraRush <admin@aurarush.org>"));
  assert.ok(mime.includes("Content-Type: text/html"));
});
