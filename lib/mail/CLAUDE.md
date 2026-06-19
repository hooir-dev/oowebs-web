# lib/mail/

> L2 | Email abstraction layer for multi-provider sending (Resend + Cloudflare Email Sending)

## Member List

- `types.ts`: Shared TypeScript contracts (`SendEmailOptions`, `SendEmailResult`, `EmailProviderName`, `EmailAttachment`).
- `render.tsx`: React Email-to-HTML renderer with a dynamic `react-dom/server` import and an HTML-to-plain-text helper.
- `retry.ts`: One-time delayed retry wrapper and HTTP-status-based retry classifier.
- `encoding.ts`: Base64 / ArrayBuffer conversion utilities that work in Node and Edge runtimes.
- `contacts.ts`: Contact-list abstraction; writes to Resend contacts when the default provider is Resend and always mirrors to Redis.
- `index.ts`: Unified entry point. `sendEmail()` routes to the provider selected by `DEFAULT_EMAIL_PROVIDER` and handles React rendering, text fallback, and contact bookkeeping.
- `providers/resend.ts`: Resend provider implementation plus Resend-specific contact helpers.
- `providers/cloudflare.ts`: Cloudflare Email Sending provider with deployment-platform detection (Workers binding in production, REST API everywhere else).

## Design Rules

1. All business code calls `sendEmail()` from `lib/mail`; no direct provider imports except in tests or explicit A/B scenarios.
2. Provider-specific quirks (address field names, attachment encoding, retry behavior) stay inside `providers/`.
3. `react-dom/server` must stay dynamically imported in `render.tsx`; a top-level import breaks Cloudflare Workers builds.
4. Contact mutations are best-effort: failures are caught and must not fail the send operation.

[PROTOCOL]: Update this header when files are added/removed or public exports change, then check CLAUDE.md
