---
name: Paystack + SMS-Activate integration
description: How real payments and real virtual numbers are wired in Verify Kings
---

# Paystack Payment Flow

Backend generates reference first (`POST /api/payments/initialize`), stores ownership in
`pendingPayments` Map keyed by `userId`. Frontend opens Paystack popup with that server-issued
reference. On success, `POST /api/payments/verify` confirms ownership, checks Paystack, credits
wallet. `completedPayments` Set prevents double-credit within process lifetime.

**Why server-side init matters:** without it any logged-in user could claim any valid Paystack
reference (e.g. from another session). The ownership check in verify enforces the binding.

# SMS-Activate Flow

- `getCountryId(name)` fetches the SMS-Activate country list dynamically on first use and caches
  it in-memory. Avoids hardcoded IDs that drift when SMS-Activate updates their list.
- `getNumber(service, countryId)` returns `{activationId, phoneNumber}` (raw digits, no `+`).
- `formatPhoneNumber(raw)` applies heuristic grouping — adequate for display but not perfectly
  country-aware (noted in code review as non-blocker).
- Numbers route polls `getStatus(activationId)` on every `GET /numbers/:id/messages` request.
  Frontend auto-polls every 6 seconds while a number is active.
- On release, `setActivationStatus(id, 8)` cancels on SMS-Activate.

# Key env vars
- `PAYSTACK_SECRET_KEY` — secret (server only)
- `PAYSTACK_PUBLIC_KEY` — non-secret env var (used by `/api/payments/initialize` response)
- `SMSACTIVATE_API_KEY` — secret (server only)

# Service code mapping (platform → SMS-Activate code)
WhatsApp=wa, Telegram=tg, Google=go, TikTok=tt, Facebook=fb, Instagram=ig,
Twitter=tw, Discord=dc, Snapchat=sc, Microsoft=ms, Netflix=nf, Uber=ub
