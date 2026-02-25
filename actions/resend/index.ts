'use server';

import { actionResponse } from '@/lib/action-response';
import resend from '@/lib/resend';
import * as React from 'react';

interface SendEmailProps {
  email: string;
  subject: string;
  react: React.ComponentType<any> | React.ReactElement;
  reactProps?: Record<string, any>;
  isAddContacts?: boolean;
}

// Dynamically import react-dom/server to avoid Next.js build issues
async function renderEmailToHtml(element: React.ReactElement): Promise<string> {
  // Use dynamic import with .edge suffix for Cloudflare Workers compatibility
  const { renderToStaticMarkup } = await import('react-dom/server');
  const htmlBody = renderToStaticMarkup(element);
  const doctype = '<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">';
  return `${doctype}${htmlBody.replace(/<!DOCTYPE.*?>/i, '')}`;
}

export async function sendEmail({
  email,
  subject,
  react,
  reactProps,
  isAddContacts = false,
}: SendEmailProps) {
  try {
    if (!email) {
      return actionResponse.error('Email is required.');
    }

    if (!resend) {
      return actionResponse.error('Resend env is not set');
    }

    // add user to contacts
    if (isAddContacts) {
      await resend.contacts.create({
        email,
      });
    }

    // send email
    const from = `${process.env.ADMIN_NAME} <${process.env.ADMIN_EMAIL}>`
    const to = email
    const unsubscribeToken = Buffer.from(email).toString('base64');
    const unsubscribeLinkEN = `${process.env.NEXT_PUBLIC_SITE_URL}/unsubscribe/newsletter?token=${unsubscribeToken}`;

    const emailElement = reactProps
      ? React.createElement(react as React.ComponentType<any>, reactProps)
      : (react as React.ReactElement);

    // Render React component to HTML string
    // Using dynamic import to avoid Next.js build issues with react-dom/server
    const html = await renderEmailToHtml(emailElement as React.ReactElement);

    await resend.emails.send({
      from,
      to,
      subject,
      html,
      headers: {
        "List-Unsubscribe": `<${unsubscribeLinkEN}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"
      }
    });
  } catch (error) {
    console.error('Failed to add user to Resend contacts:', error);
  }
}

export async function removeUserFromContacts(email: string) {
  try {
    if (!email || !resend) {
      return;
    }

    await resend.contacts.remove({
      email,
    });

  } catch (error) {
    console.error('Failed to remove user from Resend contacts:', error);
    // Silently fail - we don't care about the result
  }
}