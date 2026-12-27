# brief-ios

A zero-dependency, Material 3 standalone `index.html` daily brief built for **iPhone Safari "Add to Home Screen"**.

It **syncs automatically**: after a one-time Google sign-in, the phone itself pulls the next 24h of Google Calendar and a scoped Gmail watchlist (primary inbox, last 36h: security, finance, recruiting, docs, career; promotions/newsletters dropped) using **read-only** scopes. It refreshes on every open and every 5 minutes while visible. Nothing personal ever touches this repo or any server other than Google.

## Now — the app opens on what you're about to need

The first screen is a ranked list of things ready for one tap, computed on the phone the instant it opens (from cache; fresh data streams in behind it):

| Signal | What appears |
|---|---|
| Meeting with a Meet link in ≤30 min | **Join now** |
| Event with a physical address in the next 3.5h + Open-Meteo rain check | **Leave by 4:35** (+15m buffer & Uber cab promoted if rain is forecast) → Uber (destination pre-filled), Rapido (address copied), Apple Maps |
| Zepto / Blinkit / Instamart / BigBasket receipts in Gmail (last 120d) | **Groceries likely due** with **auto-learned items** from your receipts + 1-tap searches |
| Swiggy / Zomato / Uber / Rapido receipt times | **Order food?** (with learned favorite restaurants) / **Ride time?** around your usual hours |
| Bills, parcels & flights in Gmail (last 14d) | **HDFC bill · ₹18,400 (due in 2d)**, **Amazon parcel arriving today**, **Web check-in open · 6E-214 → Uber to Airport** |
| Human emails asking to meet + synced Calendar | **Reply to Rahul — you're free 4:00–5:30 PM** with 1-tap **Copy reply & open Gmail** |
| Anything you tap in the app | Learned per time-of-day and weekday/weekend; after 2–3 repeats it shows up by itself at that time |
| 2-second Quick / Voice bar | Type or speak *"uber to work"*, *"zepto milk, paneer"*, *"whatsapp mom reaching in 10"*, or *"drop eggs, add paneer"* (tweaks your paired agent's real cart — zero chat thread) |
| Optional always-on [brief-agent](https://github.com/tikoosaksham/brief-agent) | **Your Zepto cart is ready · ₹195 (saved ₹45 vs Instamart) → Pay in Zepto** + native iPhone Web Push notifications via `sw.js` (zero Telegram needed) |

`×` hides a card for 3 hours. Shortcuts (WhatsApp/Telegram/Instagram chats, Uber to a place, Zepto/Blinkit/Instamart/Swiggy searches), Home/Work, travel time and staples live on the Now screen under **Teach me**. Everything learned stays in this phone's localStorage. No button can pay, order, book or send — each just opens the right app with things filled in.

Agent pairing accepts only `https://*.ts.net` (Tailscale Funnel) or `https://*.trycloudflare.com` origins, pinned in the CSP.

## How auto-sync works

- OAuth 2.0 implicit flow built by hand (no Google libraries): `response_type=token`, scopes `calendar.readonly` + `gmail.readonly`, random `state` checked on return (10-minute TTL); the token is stripped from the URL immediately.
- Browser tokens last ~1 hour. When one expires, the app does a silent `prompt=none` refresh the next time you open it. If Google needs you to confirm, a **Reconnect** banner appears (one tap).
- **Disconnect** (Data tab) revokes the token and erases the local brief.

## One-time Google Cloud setup (~5 min, free)

1. [console.cloud.google.com](https://console.cloud.google.com) → create a project.
2. APIs & Services → enable **Gmail API** and **Google Calendar API**.
3. Google Auth Platform → **Branding** (External). **Audience**: add yourself as a test user, or **Publish app** to avoid weekly re-consent. You'll see an "unverified app" screen for your own app; that's expected.
4. **Data Access** → add `.../auth/gmail.readonly` and `.../auth/calendar.readonly`.
5. **Clients** → Create client → **Web application**:
   - Authorized JavaScript origin: `https://<user>.github.io`
   - Authorized redirect URI: `https://<user>.github.io/brief-ios/`
6. Copy the Client ID. Paste it into the app's **Data** tab, or set `BAKED_CLIENT_ID` in `index.html` (it is a public identifier, not a secret).

## Ask (private assistant)

The **Ask** tab answers questions by text or voice (tap the mic, or use the keyboard's dictation mic). It runs live, read-only Gmail/Calendar lookups.

- Example questions: "what's next", "am I free at 3pm tomorrow", "when is my interview", "emails from Stripe this week", "search mail for offer letter", "any security alerts", "unread mail", "what needs action", "catch me up".
- **Private by design:** questions are parsed on the device with simple patterns. There is no AI service and no third-party server. The only network calls are read-only requests to the Google Calendar and Gmail APIs. Conversations stay in memory and are never saved.
- **Read answers aloud:** turn this on with the chip in the Ask tab. Answers to voice questions are always spoken.
- **Deep link:** `https://<user>.github.io/brief-ios/?ask=<question>` opens the app and answers right away.
  - iOS Shortcut ("Hey Siri, ask Brief"): **Dictate Text** → **URL Encode** → **Open URLs** `https://<user>.github.io/brief-ios/?ask=[Encoded Text]`.
  - Shortcuts open the link in Safari, not the Home Screen app, and the two have separate storage. You need to tap Connect once in Safari too.

## Security & Privacy Model

- **Zero personal data baked into HTML**: The deployed page contains no accounts, emails, calendar entries, or tokens. The brief, the token and the Client ID live only in the device's `localStorage`.
- **Zero external dependencies**: no external fonts, scripts or stylesheets. An inline CSP pins network access: `default-src 'none'; connect-src https://www.googleapis.com https://oauth2.googleapis.com; img-src 'self' data:; ...`.
- **Read-only**: only `calendar.readonly` and `gmail.readonly` are requested; the app has no code path that sends, modifies or deletes.
- **Strict `https:` allowlist guard (fail-closed)**:
  - **Runtime transport guard**: Refuses to sign in, sync or persist data when served over non-`https:` remote origins (allows `localhost`/`127.0.0.1` strictly for local development preview).
  - **API allowlist**: every `fetch` is checked against `https://www.googleapis.com/calendar/v3/*`, `https://www.googleapis.com/gmail/v1/users/me/*` and `https://oauth2.googleapis.com/revoke`. Sign-in may only navigate to `https://accounts.google.com/o/oauth2/v2/auth`.
  - **Link allowlist**: Every link in the brief is validated at both sync/import time and render time (`protocol === 'https:'`, no embedded credentials, default port `443` only, exact hostname + path prefix match). Disallowed or malformed links are never rendered as clickable `<a>` tags and are logged in the **Data & Guard** inspector.
  - **Allowlisted link destinations**:
    - `https://mail.google.com/*`
    - `https://calendar.google.com/*`
    - `https://www.google.com/calendar/*`
    - `https://meet.google.com/*`
    - `https://docs.google.com/*`
    - `https://drive.google.com/*`
    - `https://myaccount.google.com/*`
    - `https://github.com/*`
- **Safe DOM rendering**: All user-provided strings are rendered via `textContent` (no `innerHTML` with snapshot data) and all allowlisted outbound links open with `target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"`.

## iPhone Home Screen Setup

1. Open the GitHub Pages `https://` URL in Safari on iPhone.
2. Tap **Share** -> **Add to Home Screen** -> **Add**.
3. Open **Brief** from your Home Screen, paste your Client ID once (Data tab), and tap **Connect Google (read-only)**. That's it — it syncs on every open after that.

## Snapshot JSON Schema (`schemaVersion: 1`)

Auto-sync writes this shape to `localStorage`. You can also paste one manually under **Data → Manual import (fallback)**.

```json
{
  "schemaVersion": 1,
  "generatedAt": "2026-01-01T08:00:00Z",
  "window": {
    "hours": 24,
    "start": "2026-01-01T08:00:00Z",
    "end": "2026-01-02T08:00:00Z",
    "timeZone": "UTC"
  },
  "calendar": {
    "calendarCount": 1,
    "checkedCalendars": ["Primary"],
    "events": [
      {
        "id": "ev-1",
        "title": "Design Review",
        "start": "2026-01-01T10:00:00Z",
        "end": "2026-01-01T10:30:00Z",
        "allDay": false,
        "location": "Conference Room A",
        "calendar": "Primary",
        "status": "confirmed",
        "rsvp": "accepted",
        "url": "https://calendar.google.com/",
        "meetUrl": "https://meet.google.com/"
      }
    ],
    "nextUpcoming": null
  },
  "gmail": {
    "scope": "Scoped watchlist description",
    "queryWindowHours": 24,
    "watchlist": [
      {
        "id": "mail-1",
        "category": "Security",
        "priority": "high",
        "unread": true,
        "actionNeeded": true,
        "from": "Security Bot <security@example.com>",
        "subject": "Review recent sign-in",
        "receivedAt": "2026-01-01T07:30:00Z",
        "summary": "Short actionable summary.",
        "url": "https://mail.google.com/mail/u/0/#inbox/example"
      }
    ]
  }
}
```
