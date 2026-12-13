export type ContactInput = { contact: string; message: string };

type ParseResult =
  | { ok: true; data: ContactInput }
  | { ok: false; kind: 'spam' | 'invalid'; error: string };

type Email = {
  from: string;
  to: string[];
  subject: string;
  text: string;
  reply_to?: string;
  headers: Record<string, string>;
};

const MIN_FILL_MS = 3000;
// Strict on purpose: anything Resend might reject as reply_to (URLs with @handles, mailto:,
// trailing punctuation) stays in the body only, so it can never turn a send into a 422.
const EMAIL_RE = /^[a-zA-Z0-9_%+-]+(?:\.[a-zA-Z0-9_%+-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
const CONTROL_RE = /[\x00-\x1f\x7f\u2028\u2029]+/g;
const RESEND_TIMEOUT_MS = 10_000; // under the client's 15 s, so a stalled Resend still answers 502
const ERR_CONTACT = 'Contact must be 3–200 characters.';
const ERR_MESSAGE = 'Message must be 10–5000 characters.';
const ERR_BODY = 'Invalid request.';

export function parseContact(body: unknown): ParseResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, kind: 'invalid', error: ERR_BODY };
  }
  const b = body as Record<string, unknown>;

  // Spam first: bots get a fake success and learn nothing about validation.
  const website = b.website;
  if (typeof website === 'string' ? website.trim() !== '' : website != null && website !== '') {
    return { ok: false, kind: 'spam', error: 'spam' };
  }
  if (typeof b.t !== 'number' || !Number.isFinite(b.t) || b.t < MIN_FILL_MS) {
    return { ok: false, kind: 'spam', error: 'spam' };
  }

  if (typeof b.contact !== 'string' || typeof b.message !== 'string') {
    return { ok: false, kind: 'invalid', error: ERR_BODY };
  }
  const contact = b.contact.trim();
  const message = b.message.trim();
  if (contact.length < 3 || contact.length > 200) {
    return { ok: false, kind: 'invalid', error: ERR_CONTACT };
  }
  if (message.length < 10 || message.length > 5000) {
    return { ok: false, kind: 'invalid', error: ERR_MESSAGE };
  }
  return { ok: true, data: { contact, message } };
}

export function buildEmail(data: ContactInput, to: string, sentAt: Date): Email {
  const oneLine = [...data.contact.replace(CONTROL_RE, ' ')].slice(0, 80).join('');
  const email: Email = {
    from: 'Portfolio <onboarding@resend.dev>',
    to: [to],
    subject: `Portfolio · ${oneLine}`,
    text: `Contact: ${data.contact}\nSent: ${sentAt.toISOString()}\n\n${data.message}\n`,
    headers: {
      Importance: 'high',
      'X-Priority': '1 (Highest)',
      'X-MSMail-Priority': 'High',
    },
  };
  if (data.contact.length <= 254 && EMAIL_RE.test(data.contact)) email.reply_to = data.contact;
  return email;
}

export async function handleContact(
  body: unknown,
  env: { apiKey?: string; to?: string },
  fetchFn: typeof fetch,
  now: Date,
): Promise<{ status: number; body: Record<string, unknown>; reason?: string }> {
  const parsed = parseContact(body);
  if (!parsed.ok) {
    if (parsed.kind === 'spam') return { status: 200, body: { ok: true } };
    return { status: 400, body: { error: parsed.error } };
  }
  const apiKey = env.apiKey?.trim();
  const to = env.to?.trim();
  if (!apiKey || !to) {
    const reason = !apiKey ? 'missing RESEND_API_KEY' : 'missing CONTACT_TO';
    return { status: 500, body: { error: 'Contact form is not configured.' }, reason };
  }
  try {
    const res = await fetchFn('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(buildEmail(parsed.data, to, now)),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });
    if (!res.ok) return { status: 502, body: { error: 'Could not send the message.' }, reason: `resend HTTP ${res.status}` };
    return { status: 200, body: { ok: true } };
  } catch (err) {
    const reason = `resend ${err instanceof Error ? err.name : 'network error'}`;
    return { status: 502, body: { error: 'Could not send the message.' }, reason };
  }
}
