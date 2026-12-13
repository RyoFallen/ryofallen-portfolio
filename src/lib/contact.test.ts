import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseContact, buildEmail, handleContact } from './contact.ts';

const valid = { contact: ' a@b.co ', message: 'hello there!', website: '', t: 5000 };

test('parseContact: valid input is trimmed', () => {
  const r = parseContact(valid);
  assert.deepEqual(r, { ok: true, data: { contact: 'a@b.co', message: 'hello there!' } });
});

test('parseContact: contact length bounds', () => {
  const short = parseContact({ ...valid, contact: 'ab' });
  assert.equal(short.ok, false);
  if (!short.ok) assert.equal(short.kind, 'invalid');
  const long = parseContact({ ...valid, contact: 'x'.repeat(201) });
  assert.equal(long.ok, false);
  if (!long.ok) assert.equal(long.kind, 'invalid');
  assert.equal(parseContact({ ...valid, contact: 'x'.repeat(200) }).ok, true);
});

test('parseContact: message length bounds', () => {
  const short = parseContact({ ...valid, message: '123456789' });
  assert.equal(short.ok, false);
  if (!short.ok) assert.equal(short.kind, 'invalid');
  const long = parseContact({ ...valid, message: 'x'.repeat(5001) });
  assert.equal(long.ok, false);
  if (!long.ok) assert.equal(long.kind, 'invalid');
  assert.equal(parseContact({ ...valid, message: 'x'.repeat(5000) }).ok, true);
});

test('parseContact: honeypot and timing are spam', () => {
  for (const body of [
    { ...valid, website: 'x' },
    { ...valid, t: 1000 },
    { contact: valid.contact, message: valid.message, website: '' },
  ]) {
    const r = parseContact(body);
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.kind, 'spam');
  }
});

test('parseContact: non-object bodies are invalid', () => {
  for (const body of [null, 'str', []]) {
    const r = parseContact(body);
    assert.equal(r.ok, false);
    if (!r.ok) {
      assert.equal(r.kind, 'invalid');
      assert.ok(r.error.length > 0);
    }
  }
});

const sentAt = new Date('2026-12-13T10:00:00.000Z');

test('buildEmail: email contact sets reply_to and subject', () => {
  const e = buildEmail({ contact: 'a@b.co', message: 'hello there!' }, 'me@x.io', sentAt);
  assert.equal(e.reply_to, 'a@b.co');
  assert.equal(e.subject, 'Portfolio · a@b.co');
  assert.equal(e.from, 'Portfolio <onboarding@resend.dev>');
  assert.deepEqual(e.to, ['me@x.io']);
});

test('buildEmail: non-email contact has no reply_to', () => {
  const e = buildEmail({ contact: 'linkedin.com/in/x', message: 'hello there!' }, 'me@x.io', sentAt);
  assert.equal('reply_to' in e, false);
});

test('buildEmail: newlines in contact cannot break the subject', () => {
  const e = buildEmail({ contact: 'a\r\nBcc: x', message: 'hello there!' }, 'me@x.io', sentAt);
  assert.doesNotMatch(e.subject, /[\r\n]/);
});

test('buildEmail: long contact is cut in the subject', () => {
  const e = buildEmail({ contact: 'x'.repeat(200), message: 'hello there!' }, 'me@x.io', sentAt);
  assert.equal(e.subject, 'Portfolio · ' + 'x'.repeat(80));
});

test('buildEmail: text has contact, message, timestamp; headers are high importance', () => {
  const e = buildEmail({ contact: 'a@b.co', message: 'hello there!' }, 'me@x.io', sentAt);
  assert.match(e.text, /a@b\.co/);
  assert.match(e.text, /hello there!/);
  assert.ok(e.text.includes(sentAt.toISOString()));
  assert.deepEqual(e.headers, {
    Importance: 'high',
    'X-Priority': '1 (Highest)',
    'X-MSMail-Priority': 'High',
  });
});

type Call = { url: string; init: RequestInit };
function fakeFetch(respond: () => Response | Promise<Response>) {
  const calls: Call[] = [];
  const fn = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return respond();
  }) as typeof fetch;
  return { fn, calls };
}
const env = { apiKey: 'key_123', to: 'me@x.io' };

test('handleContact: spam gets fake 200 and no fetch', async () => {
  const f = fakeFetch(() => new Response(null, { status: 200 }));
  const r = await handleContact({ ...valid, website: 'bot' }, env, f.fn, sentAt);
  assert.deepEqual(r, { status: 200, body: { ok: true } });
  assert.equal(f.calls.length, 0);
});

test('handleContact: invalid and malformed bodies give 400', async () => {
  for (const body of [{ ...valid, contact: 'a' }, null, 'str', []]) {
    const f = fakeFetch(() => new Response(null, { status: 200 }));
    const r = await handleContact(body, env, f.fn, sentAt);
    assert.equal(r.status, 400);
    assert.equal(typeof r.body.error, 'string');
    assert.equal(f.calls.length, 0);
  }
});

test('handleContact: missing env gives 500 and no fetch', async () => {
  for (const e of [{}, { apiKey: 'k' }, { to: 'me@x.io' }]) {
    const f = fakeFetch(() => new Response(null, { status: 200 }));
    const r = await handleContact(valid, e, f.fn, sentAt);
    assert.equal(r.status, 500);
    assert.equal(f.calls.length, 0);
  }
});

test('handleContact: Resend 200 gives 200 and a correct request', async () => {
  const f = fakeFetch(() => new Response(null, { status: 200 }));
  const r = await handleContact(valid, env, f.fn, sentAt);
  assert.deepEqual(r, { status: 200, body: { ok: true } });
  assert.equal(f.calls.length, 1);
  const { url, init } = f.calls[0];
  assert.equal(url, 'https://api.resend.com/emails');
  assert.equal(init.method, 'POST');
  const headers = init.headers as Record<string, string>;
  assert.equal(headers.Authorization, 'Bearer key_123');
  assert.equal(headers['Content-Type'], 'application/json');
  const sent = JSON.parse(String(init.body));
  assert.deepEqual(sent.to, [env.to]);
  assert.equal(sent.reply_to, 'a@b.co');
});

test('handleContact: Resend 422 gives 502', async () => {
  const f = fakeFetch(() => new Response('{}', { status: 422 }));
  const r = await handleContact(valid, env, f.fn, sentAt);
  assert.equal(r.status, 502);
});

test('handleContact: fetch throwing gives 502', async () => {
  const f = fakeFetch(() => {
    throw new Error('network down');
  });
  const r = await handleContact(valid, env, f.fn, sentAt);
  assert.equal(r.status, 502);
});

test('buildEmail: only plain addresses become reply_to', () => {
  for (const contact of [
    'https://medium.com/@jane.doe',
    'mailto:a@b.co',
    'a@b.co.',
    '(a@b.co)',
    'a\x01b@c.co',
  ]) {
    const e = buildEmail({ contact, message: 'hello there!' }, 'me@x.io', sentAt);
    assert.equal('reply_to' in e, false, contact);
  }
  const ok = buildEmail({ contact: 'jane.doe+cv@mail.example.com', message: 'hello there!' }, 'me@x.io', sentAt);
  assert.equal(ok.reply_to, 'jane.doe+cv@mail.example.com');
});

test('buildEmail: control characters never reach the subject', () => {
  const e = buildEmail({ contact: 'a\x00b\u2028c\x7fd', message: 'hello there!' }, 'me@x.io', sentAt);
  assert.doesNotMatch(e.subject, /[\x00-\x1f\x7f\u2028\u2029]/);
});

test('parseContact: timing boundary and non-number t', () => {
  assert.equal(parseContact({ ...valid, t: 3000 }).ok, true);
  for (const t of [2999, NaN, Infinity, '5000']) {
    const r = parseContact({ ...valid, t });
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.kind, 'spam');
  }
});

test('handleContact: failures carry a log reason without visitor content', async () => {
  const missing = await handleContact(valid, { apiKey: 'k' }, fakeFetch(() => new Response(null)).fn, sentAt);
  assert.equal(missing.reason, 'missing CONTACT_TO');
  const rejected = await handleContact(valid, env, fakeFetch(() => new Response('{}', { status: 403 })).fn, sentAt);
  assert.equal(rejected.reason, 'resend HTTP 403');
  for (const r of [missing, rejected]) assert.doesNotMatch(r.reason ?? '', /a@b\.co|hello there/);
});

test('handleContact: env values are trimmed and the Resend call has a timeout', async () => {
  const f = fakeFetch(() => new Response(null, { status: 200 }));
  const r = await handleContact(valid, { apiKey: ' key_123\n', to: 'me@x.io\n' }, f.fn, sentAt);
  assert.equal(r.status, 200);
  const { init } = f.calls[0];
  assert.equal((init.headers as Record<string, string>).Authorization, 'Bearer key_123');
  assert.deepEqual(JSON.parse(String(init.body)).to, ['me@x.io']);
  assert.ok(init.signal instanceof AbortSignal);
});
