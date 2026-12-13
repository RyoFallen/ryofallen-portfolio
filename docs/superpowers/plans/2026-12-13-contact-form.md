# Contact Form Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the `mailto:` Contact panel with an in-page form (contact info + message) that a Vercel function delivers to Burak's inbox via Resend.

**Architecture:** Pure logic (validation, spam checks, email payload, request handling) lives in `src/lib/contact.ts` and is unit-tested with Node's built-in runner. `src/pages/api/contact.ts` is a thin on-demand Astro endpoint (`prerender = false`) behind `@astrojs/vercel`; every page stays static. `Contact.astro` posts JSON with `fetch` and shows HUD-style states.

**Tech Stack:** Astro 7, `@astrojs/vercel` ^12, `astro:env` secrets, Resend REST API (plain `fetch`, no SDK), `node --test` (Node 24 strips TS types natively; no test dependency).

**Spec:** `docs/superpowers/specs/2026-12-13-contact-form-design.md`

## Global Constraints

- Plain CSS in `src/styles/global.css`, vanilla `<script>` in the component, no UI framework.
- Copy identical in both modes; no glow, no glassmorphism; respect `prefers-reduced-motion`.
- Limits: contact 3–200 chars, message 10–5000 chars (after trim). Honeypot field name `website`. Minimum fill time 3000 ms.
- From `Portfolio <onboarding@resend.dev>`, to `CONTACT_TO` (Burak's Gmail, the GitHub account address; lives only in env). Subject `Portfolio · <contact>`.
- High importance headers on every email: `Importance: high`, `X-Priority: 1 (Highest)`, `X-MSMail-Priority: High`.
- Env: `RESEND_API_KEY`, `CONTACT_TO` (server, secret, optional at build time).
- Responses: `200 {ok:true}` (also for spam), `400 {error}`, `500` config missing, `502` Resend failure.
- Commits show only Burak's account; no Claude attribution lines. Don't push to `main` without Burak's OK (push = production deploy).

## Review Focus

1. **Non-JSON / malformed body** → `400`, never an unhandled `500`. Test in Task 1 (`handleContact` with `null`, string, array).
2. **Newlines in contact** (`"a\r\nBcc: x"`) → subject stays one line. Test in Task 1 (`buildEmail` strips `\r\n`).
3. **Resend returns non-2xx or fetch throws** → `502`, and the UI shows the fallback address. Test in Task 1 (fake fetch returning 422 / throwing).
4. **Env missing in production** → `500`, logged, UI fallback. Test in Task 1.
5. **Double submit** → button disabled while transmitting; second click does nothing. Checked manually in Task 3.

---

### Task 1: Contact core logic (`src/lib/contact.ts`)

**Files:**
- Create: `src/lib/contact.ts`
- Test: `src/lib/contact.test.ts`
- Modify: `package.json` (add `"test": "node --test \"src/**/*.test.ts\""`)

**Interfaces:**
- Produces:
  - `type ContactInput = { contact: string; message: string }`
  - `parseContact(body: unknown): { ok: true; data: ContactInput } | { ok: false; kind: 'spam' | 'invalid'; error: string }` — trims; `website` non-empty or `t` (number, ms) < 3000 or missing → `spam`.
  - `buildEmail(data: ContactInput, to: string, sentAt: Date): { from: string; to: string[]; subject: string; text: string; reply_to?: string; headers: Record<string, string> }`
  - `handleContact(body: unknown, env: { apiKey?: string; to?: string }, fetchFn: typeof fetch, now: Date): Promise<{ status: number; body: Record<string, unknown> }>` — POSTs to `https://api.resend.com/emails` with `Authorization: Bearer <apiKey>`.

- [ ] **Step 1: Write failing tests** (`node:test` + `node:assert/strict`, import from `./contact.ts`):
  - `parseContact` valid `{contact:' a@b.co ', message:'hello there!', website:'', t:5000}` → ok, trimmed.
  - contact `'ab'` → invalid; contact 201 chars → invalid; message 9 chars → invalid; message 5001 → invalid.
  - `website:'x'` → spam; `t:1000` → spam; `t` missing → spam.
  - `null`, `'str'`, `[]` → invalid.
  - `buildEmail` with email contact → `reply_to === 'a@b.co'`, subject `'Portfolio · a@b.co'`; with `'linkedin.com/in/x'` → no `reply_to`; contact `'a\r\nBcc: x'` → subject contains no `\r` or `\n`; text contains contact, message and `sentAt.toISOString()`; `headers` deep-equals the three high-importance headers.
  - `handleContact`: spam → 200 `{ok:true}` and fetch never called; invalid → 400; env missing → 500 and fetch not called; fake fetch `Response(null,{status:200})` → 200; status 422 → 502; fetch throws → 502; assert the request body's `to` is `[env.to]`.
- [ ] **Step 2:** `npm test` → FAIL (module not found).
- [ ] **Step 3:** Implement the three functions. Email check: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`. Subject: replace `[\r\n]+` with a space, cut contact to 80 chars.
- [ ] **Step 4:** `npm test` → all pass.
- [ ] **Step 5:** Commit `feat(contact): validation, spam checks and Resend payload`.

### Task 2: Vercel adapter + endpoint

**Files:**
- Modify: `astro.config.mjs`, `package.json` / `package-lock.json`
- Create: `src/pages/api/contact.ts`, `.env.example`

**Interfaces:**
- Consumes: `handleContact` from Task 1.
- Produces: `POST /api/contact`, JSON in `{contact, message, website, t}`, JSON out per Global Constraints.

- [ ] **Step 1:** `npm i @astrojs/vercel@^12`. Config: `adapter: vercel()`, keep default static output; `env.schema` with `RESEND_API_KEY` and `CONTACT_TO` as `envField.string({ context: 'server', access: 'secret', optional: true })`.
- [ ] **Step 2:** Endpoint: `export const prerender = false`; `POST: APIRoute` reads `request.json()` inside try (parse failure → pass `null`), calls `handleContact(body, { apiKey: RESEND_API_KEY, to: CONTACT_TO }, fetch, new Date())` with values from `astro:env/server`, returns `Response.json(body, { status })`. Log (`console.error`) on 500/502, never log message text.
- [ ] **Step 3:** `.env.example` with both keys, empty values.
- [ ] **Step 4:** `npm run build` → succeeds; `dist`/`.vercel/output` shows pages still prerendered and one function for `api/contact`.
- [ ] **Step 5:** `astro dev --background`, then `curl -s -X POST localhost:4321/api/contact -H 'content-type: application/json' -d '{"contact":"a","message":"hello there","t":5000}'` → 400 (a body without `t` counts as spam → 200 by design); `-d 'not json'` → 400; valid body with `t:5000` and no `.env` → 500. `astro dev stop`.
- [ ] **Step 6:** Commit `feat(contact): Vercel adapter and /api/contact endpoint`.

### Task 3: Form UI

**Files:**
- Modify: `src/components/Contact.astro`, `src/styles/global.css:454-468`

**Interfaces:**
- Consumes: `POST /api/contact` from Task 2; `profile.links.email` for the failure fallback.

- [ ] **Step 1:** Markup: keep panel head and note. `>` prompt row with input `name="contact"` (`type="text"`, `autocomplete="email"`, placeholder `email / phone / linkedin`, `maxlength=200`, required). Textarea `name="message"` (placeholder `your_message`, `maxlength=5000`, required) with counter `0 / 5000`. Hidden honeypot `website` (off-screen, `tabindex="-1"`, `autocomplete="off"`, `aria-hidden`). Status line `role="status" aria-live="polite"`. Row: Transmit + GH + IN unchanged. Remove the TODO comment and `data-email` mailto path.
- [ ] **Step 2:** Script: record `renderedAt` on load; textarea auto-grows (reset height, set to `scrollHeight`, cap ~10 lines); counter updates; Ctrl/Cmd+Enter submits; on submit set panel `data-state="transmitting"`, disable button, POST `{contact, message, website, t: Date.now() - renderedAt}`. 200 → `data-state="transmitted"`, status `transmitted. I'll get back to you.`, clear fields, back to idle after ~4 s. 400 → status shows server `error`. Other/network → `data-state="failed"`, status `failed. try again or write to <email link>`.
- [ ] **Step 3:** CSS in the existing contact block: textarea matches `.vow` frame (same border, focus ring, mono font); `[data-state=transmitting]` subtle pulsing border on the panel (static under `prefers-reduced-motion`); `transmitted` uses `--accent-tint` like the current `.vow.sent`; `failed` uses an existing danger/accent token. Both modes checked.
- [ ] **Step 4:** `npx astro check` and `npm run build` pass. Manual in `astro dev` (with a real `.env` if Burak has one, else expect the failed state): idle → transmitting → result; double click sends once; Ctrl+Enter works; mobile width (375px) textarea fits; both modes.
- [ ] **Step 5:** Commit `feat(contact): in-page contact form with transmission states`.

### Handoff (Burak)

Resend account via GitHub sign-in (its address = `CONTACT_TO`) → API key → Vercel env `RESEND_API_KEY`, `CONTACT_TO` (Production + Preview). Then push to `main` with his OK and send one real test message from the live site.
