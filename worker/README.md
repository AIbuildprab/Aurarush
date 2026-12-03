# AuraRush enquiry Worker

Receives the website enquiry form, checks it, and emails it to the team. The form posts straight to this Worker from the visitor's browser.

## How it flows

```mermaid
flowchart LR
  A[Visitor fills in the form on aurarush.org] -->|POST, CORS locked| C[Cloudflare Worker: origin, honeypot, rate limit, Turnstile, validation]
  C -->|passes| D[Cloudflare Email Sending]
  D --> E[(Inbox: TO_ADDRESS)]
  C -->|rejected or send fails| F[Form shows error and a pre-filled mailto link]
```

## What it does

- **Locked to the site.** Only origins in `ALLOWED_ORIGINS` get CORS headers; other origins, and requests with no `Origin`, get 403.
- **Validates and cleans input.** Required fields, length caps, control characters and line breaks stripped (no email header injection). Invalid input returns 422.
- **Blocks spam.** A hidden honeypot field and a minimum fill time (both answered with a fake success so bots learn nothing), a per-IP rate limit (5 per minute), and optional Cloudflare Turnstile.
- **Sends the email** with Cloudflare Email Sending (`send_email` binding) or Resend. `Reply-To` is the visitor, so replying answers them.

Responses are JSON: `{"ok":true}` or `{"ok":false,"error":"..."}` with codes `forbidden`, `bad_request`, `invalid`, `rate_limited`, `captcha`, `unconfigured`, `send_failed`. If sending fails, the form keeps the visitor's answers and offers a pre-filled `mailto:` link.

## Settings

Plain variables live in `wrangler.toml` (not secret):

| Name | Meaning |
| --- | --- |
| `ALLOWED_ORIGINS` | Comma-separated site origins, for example `https://aurarush.org,https://www.aurarush.org` |
| `TO_ADDRESS` | Where enquiries arrive |
| `FROM_ADDRESS` | Sender address, on a domain you can send from |

Secrets are set with `npx wrangler secret put NAME` and never go in the repo:

| Secret | When |
| --- | --- |
| `RESEND_API_KEY` | Only if you choose Resend. When present it is used instead of Email Sending |
| `TURNSTILE_SECRET` | Only if you turn on Turnstile |

## Choose how email is sent

**A. Cloudflare Email Sending (no third party).** The domain's DNS must be on Cloudflare and onboarded under Email Service, Email Sending. This adds records on a `cf-bounce` subdomain only, so existing incoming mail (for example Hostinger) is not affected. `TO_ADDRESS` can be a mailbox hosted anywhere. `FROM_ADDRESS` must be on the onboarded domain. Keep the `[[send_email]]` block in `wrangler.toml`.

**B. Resend.** Verify the sending domain in Resend, create an API key, and run `npx wrangler secret put RESEND_API_KEY`. You can delete the `[[send_email]]` block.

## Local test (sends nothing)

```powershell
cd worker
npm install
Copy-Item .dev.vars.example .dev.vars   # DRY_RUN=true: logs the email instead of sending
npx wrangler dev
npm test                                  # unit tests for validation and MIME
npm run typecheck
```

`.dev.vars` is git-ignored. Post to `http://127.0.0.1:8787` with an `Origin: https://aurarush.org` header to see the dry-run output.

## Deploy (needs a Cloudflare login and your go-ahead)

1. `npx wrangler login`
2. Edit `ALLOWED_ORIGINS`, `TO_ADDRESS`, `FROM_ADDRESS` in `wrangler.toml`.
3. Set the secret for your chosen method (above).
4. `npm run deploy`. Note the URL it prints (`https://aurarush-enquiry.<account>.workers.dev`). Optionally attach a custom domain such as `enquiry.aurarush.org` in the Cloudflare dashboard (Workers, Settings, Domains and Routes).
5. On the website host, set `NEXT_PUBLIC_ENQUIRY_URL` to that address and redeploy the site. It is read at build time.
6. Send one real test enquiry and check it arrives.

### Optional: Turnstile

Create a Turnstile widget in the Cloudflare dashboard for `aurarush.org`. Put the secret key in `TURNSTILE_SECRET` (Worker) and the site key in `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (website, build time).
