import { siteConfig } from "@/config/site";
import MagicLinkEmail from '@/emails/magic-link-email';
import OTPCodeEmail from '@/emails/otp-code-email';
import { UserWelcomeEmail } from "@/emails/user-welcome";
import { getDb } from '@/lib/db';
import { account, session, user, verification } from "@/lib/db/schema";
import { sendEmail } from "@/lib/mail";
import {
  buildUserSourceData,
  parseTrackingCookie,
  saveUserSource,
  TRACKING_COOKIE_NAME,
} from "@/lib/tracking/server";
import { isTrackingEnabled } from "@/lib/tracking/shared";
import { redis } from "@/lib/upstash";
import { betterAuth, BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin, anonymous, captcha, emailOTP, lastLoginMethod, magicLink, oneTap } from "better-auth/plugins";
import { cookies } from "next/headers";
import { cache } from "react";

/**
 * Create Better Auth configuration options
 */
function createAuthConfig(databaseInstance: ReturnType<typeof getDb>): BetterAuthOptions {
  return {
    appName: siteConfig.name,
    baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    advanced: {
      database: {
        // Use string 'uuid' instead of function for better edge runtime compatibility
        generateId: 'uuid'
      },
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for", "x-real-ip"],
      },
    },
    rateLimit: {
      enabled: process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_RATE_LIMIT_ENABLED === 'true',
      window: 60,
      max: 100,
      customRules: {
        "/get-session": false,
        "/sign-in/magic-link": { window: 60, max: 3 },
        "/email-otp/send-verification-otp": { window: 60, max: 3 },
        "/sign-in/email-otp": { window: 60, max: 5 },
      },
      ...(redis && {
        customStorage: {
          get: async (key: string) => {
            const data = await redis!.get<{ key: string; count: number; lastRequest: number }>(key);
            return data || undefined;
          },
          set: async (key: string, value: { key: string; count: number; lastRequest: number }) => {
            await redis!.set(key, value, { ex: 120 });
          },
        },
      }),
    },
    session: {
      cookieCache: { enabled: true, maxAge: 10 * 60 },
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    account: {
      accountLinking: { enabled: true, trustedProviders: ['google', 'github'] },
    },
    user: { deleteUser: { enabled: true } },
    database: drizzleAdapter(databaseInstance, {
      provider: "pg",
      schema: { user, session, account, verification },
    }),
    socialProviders: {
      github: {
        clientId: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID!,
        clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      },
      google: {
        clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      },
    },
    databaseHooks: {
      user: {
        create: {
          after: async (createdUser) => {
            const cookieStore = await cookies();
            const isTrackingEnabledValue = await isTrackingEnabled()
            if (isTrackingEnabledValue) {
              try {
                const trackingCookie = cookieStore.get(TRACKING_COOKIE_NAME);
                const clientData = parseTrackingCookie(trackingCookie?.value);
                const sourceData = await buildUserSourceData(createdUser.id, clientData || undefined);
                await saveUserSource(sourceData);
                cookieStore.delete(TRACKING_COOKIE_NAME);
              } catch (error) {
                console.error('Failed to save user source data:', error);
              }
            }
            if (createdUser.email) {
              try {
                const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;
                if (!adminEmail) {
                  console.warn('DEFAULT_ADMIN_EMAIL is not configured, skipping welcome email.');
                } else {
                  const unsubscribeToken = Buffer.from(createdUser.email).toString('base64');
                  const unsubscribeLink = `${process.env.NEXT_PUBLIC_SITE_URL}/unsubscribe/newsletter?token=${unsubscribeToken}`;
                  const result = await sendEmail({
                    to: createdUser.email,
                    from: { email: adminEmail, name: process.env.DEFAULT_ADMIN_NAME || siteConfig.name },
                    subject: `Welcome to ${siteConfig.name}!`,
                    react: UserWelcomeEmail,
                    reactProps: { name: createdUser.name, email: createdUser.email, unsubscribeLink },
                    addToContacts: true,
                  });
                  if (result.success) {
                    console.log(`Welcome email sent to ${createdUser.email}`);
                  } else {
                    console.error('Failed to send welcome email:', result.error);
                  }
                }
              } catch (error) {
                console.error('Failed to send welcome email:', error);
              }
            }
          },
        },
      },
    },
    trustedOrigins: process.env.NODE_ENV === 'development'
      ? [process.env.NEXT_PUBLIC_SITE_URL!, 'http://localhost:3000']
      : [process.env.NEXT_PUBLIC_SITE_URL!],
    plugins: [
      ...(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? [oneTap()] : []),
      ...(process.env.TURNSTILE_SECRET_KEY ? [captcha({
        provider: "cloudflare-turnstile",
        secretKey: process.env.TURNSTILE_SECRET_KEY,
      })] : []),
      magicLink({
        sendMagicLink: async ({ email, url }) => {
          const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;
          if (!adminEmail) {
            throw new Error('DEFAULT_ADMIN_EMAIL is not configured');
          }

          const result = await sendEmail({
            to: email,
            from: { email: adminEmail, name: process.env.DEFAULT_ADMIN_NAME || siteConfig.name },
            subject: `Sign in to ${siteConfig.name}`,
            react: MagicLinkEmail,
            reactProps: { url },
          });

          if (!result.success) {
            throw result.error ?? new Error('Failed to send magic link email');
          }
        },
        expiresIn: 60 * 5,
      }),
      emailOTP({
        otpLength: 6,
        expiresIn: 60 * 10,
        sendVerificationOTP: async ({ email, otp, type }) => {
          const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;
          if (!adminEmail) {
            throw new Error('DEFAULT_ADMIN_EMAIL is not configured');
          }

          const result = await sendEmail({
            to: email,
            from: { email: adminEmail, name: process.env.DEFAULT_ADMIN_NAME || siteConfig.name },
            subject: `Your ${siteConfig.name} verification code: ${otp}`,
            react: OTPCodeEmail,
            reactProps: { otp, type },
          });

          if (!result.success) {
            throw result.error ?? new Error('Failed to send OTP email');
          }
        },
      }),
      lastLoginMethod(),
      admin(),
      anonymous(),
      nextCookies()
    ]
  };
}

/**
 * Get Better Auth instance with fresh database connection
 * 
 * Use this in Cloudflare Workers to ensure the database connection
 * is resolved within the current request context.
 * 
 * @example
 * ```typescript
 * import { getAuth } from '@/lib/auth';
 * 
 * export async function handler() {
 *   const auth = getAuth(); // Creates new instance with getDb()
 *   const session = await auth.api.getSession(...);
 * }
 * ```
 */
export const getAuth = cache(() => betterAuth(createAuthConfig(getDb())));

// Re-export types
export type { BetterAuthOptions };

