/**
 * [INPUT]: depends on the cloudflare SDK (REST fallback), @opennextjs/cloudflare getCloudflareContext for the production binding, ../types, ../encoding, and ../retry
 * [OUTPUT]: exports cloudflareProvider strategy object and sendEmailWithCloudflare
 * [POS]: lib/mail/providers Cloudflare Email Sending implementation, consumed by ../index.ts providers map
 * [PROTOCOL]: Update this header when changed, then check CLAUDE.md
 *
 * Notes:
 * - Local development / Node.js: uses the cloudflare SDK to call the REST API.
 * - Cloudflare Workers production: uses the send_email binding (env.EMAIL) to avoid Connection errors from inside a Worker.
 */

import Cloudflare from "cloudflare";
import { base64ToArrayBuffer, bufferToBase64 } from "../encoding";
import { isRetryableHttpError, withRetry } from "../retry";
import type { EmailAddress, EmailProviderName, SendEmailOptions, SendEmailResult } from "../types";

const client = process.env.CLOUDFLARE_EMAIL_API_TOKEN
  ? new Cloudflare({ apiToken: process.env.CLOUDFLARE_EMAIL_API_TOKEN })
  : null;

const isCloudflareWorkers = process.env.DEPLOYMENT_PLATFORM === "cloudflare";

function normalizeAddress(addr: EmailAddress): string | { email: string; name: string } {
  return typeof addr === "string" ? addr : { email: addr.email, name: addr.name ?? "" };
}

function normalizeRestAddress(addr: EmailAddress): string | { address: string; name: string } {
  return typeof addr === "string" ? addr : { address: addr.email, name: addr.name ?? "" };
}

interface SendEmailBinding {
  send(options: Record<string, unknown>): Promise<{ messageId: string }>;
}

function isSendEmailBinding(value: unknown): value is SendEmailBinding {
  return (
    typeof value === "object" &&
    value !== null &&
    "send" in value &&
    typeof (value as { send?: unknown }).send === "function"
  );
}

async function sendWithBinding(options: SendEmailOptions): Promise<SendEmailResult> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { getCloudflareContext } = require("@opennextjs/cloudflare");
  const { env } = getCloudflareContext();
  const binding = env.EMAIL;

  if (!isSendEmailBinding(binding)) {
    return {
      success: false,
      provider: "cloudflare",
      error: new Error(
        "Cloudflare send_email binding (env.EMAIL) is not configured. " +
          'Add "send_email": [{ "name": "EMAIL" }] to wrangler.jsonc.'
      ),
    };
  }

  const result = await binding.send({
    from: normalizeAddress(options.from),
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
    replyTo: options.replyTo ? normalizeAddress(options.replyTo) : undefined,
    cc: options.cc,
    bcc: options.bcc,
    headers: options.headers,
    attachments: options.attachments?.map((a) => {
      const base = {
        filename: a.filename,
        type: a.type,
        // The Workers binding treats a string as raw content, not base64.
        // EmailAttachment.content as string is base64, so decode it to an ArrayBuffer for the binding.
        content: typeof a.content === "string" ? base64ToArrayBuffer(a.content) : a.content,
      };
      if (a.disposition === "inline") {
        return {
          ...base,
          disposition: "inline" as const,
          contentId: a.contentId ?? a.filename,
        };
      }
      return { ...base, disposition: "attachment" as const };
    }),
  });

  return {
    success: true,
    provider: "cloudflare",
    messageId: result.messageId,
  };
}

async function sendWithRestApi(options: SendEmailOptions): Promise<SendEmailResult> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!client || !accountId) {
    return {
      success: false,
      provider: "cloudflare",
      error: new Error("CLOUDFLARE_EMAIL_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are required"),
    };
  }

  return withRetry(async () => {
    const result = await client.emailSending.send({
      account_id: accountId,
      to: options.to,
      from: normalizeRestAddress(options.from),
      subject: options.subject,
      html: options.html,
      text: options.text,
      reply_to: options.replyTo ? normalizeRestAddress(options.replyTo) : undefined,
      cc: options.cc,
      bcc: options.bcc,
      headers: options.headers,
      attachments: options.attachments?.map((a) => {
        const base = {
          content: typeof a.content === "string" ? a.content : bufferToBase64(a.content),
          filename: a.filename,
          type: a.type,
        };
        if (a.disposition === "inline") {
          return {
            ...base,
            disposition: "inline" as const,
            content_id: a.contentId ?? a.filename,
          };
        }
        return { ...base, disposition: "attachment" as const };
      }),
    });

    return {
      success: true,
      provider: "cloudflare",
      messageId: result.message_id,
      delivered: result.delivered,
      queued: result.queued,
      bounced: result.permanent_bounces,
    };
  }, isRetryableHttpError);
}

export const cloudflareProvider = {
  name: "cloudflare" as EmailProviderName,

  async send(options: SendEmailOptions): Promise<SendEmailResult> {
    if (isCloudflareWorkers) {
      try {
        return await sendWithBinding(options);
      } catch (error) {
        return {
          success: false,
          provider: "cloudflare",
          error: error instanceof Error ? error : new Error(String(error)),
        };
      }
    }

    return sendWithRestApi(options);
  },
};

export async function sendEmailWithCloudflare(options: SendEmailOptions): Promise<SendEmailResult> {
  return cloudflareProvider.send(options);
}
