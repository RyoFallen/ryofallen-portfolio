# Contact form: messages land in my inbox

Date: 2026-12-13 · Size: small change

## Intent
The Contact panel currently opens the visitor's mail app (`mailto:`), which is clunky and
does nothing on many devices. Replace it with an in-page form whose submissions arrive in
Burak's inbox. Volume is tiny (1-2 messages a year); the real goal is craft: a visitor
should feel the site was built with care, so the sending experience matters as much as delivery.

## Goals / non-goals / anti-goals
- Goal: two fields, **contact info** (free text: email, phone, LinkedIn…) and **message**; submit without leaving the page.
- Goal: transmission feels native to the cursed-HUD theme (clear sending / sent / failed states).
- Non-goal: storage, admin view, auto-replies, analytics.
- Anti-goal: a form that silently fails, or one that looks bolted on (generic toast, spinner from a library).
- Anti-goal: spam reaching the inbox from trivial bots.

## Approaches
- A) Web3Forms: client posts straight to a third-party; zero server code. Simplest.
- B) Formspree: same as A, weaker free tier.
- **C) Own Vercel function + Resend (picked).** Burak's choice: volume makes cost irrelevant,
  and owning the endpoint fits the "AI workflows & integrations" positioning and the craft goal.

## Design (C)
- **Hosting**: add `@astrojs/vercel` adapter; every page stays prerendered (static output
  unchanged). One on-demand endpoint `src/pages/api/contact.ts` with `export const prerender = false`. *(my call: idiomatic Astro over a root `api/` folder, and it works with `astro dev`.)*
- **Endpoint**: POST JSON `{ contact, message, website, t }`.
  - Validate: contact 3–200 chars, message 10–5000 chars, trimmed.
  - Spam: `website` is a hidden honeypot (must be empty); `t` = ms since the form rendered, reject < 3 s. Bots get a fake `200` so they learn nothing.
  - Send via Resend REST API (`fetch`, no SDK dependency). From `onboarding@resend.dev`
    (no domain needed), to `CONTACT_TO`. Subject `Portfolio · <contact>`; plain-text body
    with contact, message, timestamp. If contact looks like an email, set `reply_to` to it.
    Marked high importance (honoured by Outlook; Gmail mostly ignores it, so a Gmail filter does the highlighting): headers `Importance: high`,
    `X-Priority: 1 (Highest)`, `X-MSMail-Priority: High`.
  - Env vars (Vercel + local `.env`): `RESEND_API_KEY`, `CONTACT_TO`. Missing → `500` with a logged reason.
  - Responses: `200 {ok:true}`, `400 {error}` on validation, `502` when Resend fails.
- **Form UI** (`Contact.astro`): keep the `>` prompt look. Contact input (single line,
  `autocomplete="email"`), message textarea (auto-grow, small char counter), Transmit button,
  GH / IN links unchanged. States on the panel: idle → `transmitting…` (button disabled) →
  `transmitted` (fields clear, short acknowledgement) or `failed: try again / write to <email>`
  fallback with the address from `site.ts`. Ctrl/Cmd+Enter submits. Respect reduced motion; no glow.
- **Copy**: same in both modes (project convention).

## Left to the builder
Exact animation/state styling within existing tokens in `global.css`; textarea sizing on mobile.

## Burak's setup steps
Inbox: Burak's Gmail, the address on his GitHub account (`CONTACT_TO`, never shown to visitors). Create the Resend account by signing in with GitHub (Resend without a
verified domain only delivers to the account's own address), make an API key, add both env vars in Vercel.
