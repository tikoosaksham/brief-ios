# brief-ios

A zero-dependency, Material 3 standalone `index.html` daily brief built for **iPhone Safari "Add to Home Screen"**.

## Security & Privacy Model

- **Zero personal data baked into HTML**: The deployed page contains no accounts, emails, calendar entries, or identifiers. Every snapshot lives strictly on-device in `localStorage`.
- **Zero external dependencies / zero network calls**: Enforced by an inline Content Security Policy (`default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none';`). No external fonts, scripts, stylesheets, beacons, or API requests.
- **Strict `https:` allowlist guard (fail-closed)**:
  - **Runtime transport guard**: Refuses to import or persist snapshots when served over non-`https:` remote origins (allows `localhost`/`127.0.0.1` strictly for local development preview).
  - **Outbound URL allowlist**: Every link inside a pasted snapshot is validated at both import time and render time (`protocol === 'https:'`, no embedded credentials, default port `443` only, exact hostname + path prefix match). Disallowed or malformed links are never rendered as clickable `<a>` tags and are logged in the **Data & Guard** inspector.
  - **Allowlisted destinations**:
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
3. Open **Brief** from your Home Screen, tap **Paste JSON**, and paste a fresh read-only snapshot.

## Snapshot JSON Schema (`schemaVersion: 1`)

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
