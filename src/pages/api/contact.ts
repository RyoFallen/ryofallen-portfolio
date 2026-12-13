import type { APIRoute } from 'astro';
import { RESEND_API_KEY, CONTACT_TO } from 'astro:env/server';
import { handleContact } from '../../lib/contact';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const result = await handleContact(
    body,
    { apiKey: RESEND_API_KEY, to: CONTACT_TO },
    fetch,
    new Date(),
  );

  // Never log message contents, only the outcome.
  if (result.reason) {
    console.error(`[contact] failed (${result.status}): ${result.reason}`);
  }
  return Response.json(result.body, { status: result.status });
};
