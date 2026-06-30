# Grovebound

Grovebound is a mobile-ready static web prototype for a habit-forming, text-based choose-your-own-adventure app.

Complete enough daily habits to unlock the next story beat in a mystic forest. Progress is stored locally in the browser and structured so it can be migrated to an account-backed app later.

## Current Prototype

- Mobile-first single-page app with bottom navigation.
- Four views: Today, Story, Habits, and Path.
- Suggested starter habits that can be edited, disabled, deleted, or replaced.
- Daily target unlock rule, defaulting to 2 completed habits.
- One story advance per day after the target is met.
- Local browser persistence through `localStorage`.
- Lightweight CSS forest scene that reacts when the daily gate opens.

## Run

Open `index.html` directly in a browser, or serve the folder with any static server.

```powershell
python -m http.server 5173
```

Then visit `http://127.0.0.1:5173`.

If port `5173` is unavailable, use another port:

```powershell
python -m http.server 3000
```

Then visit `http://127.0.0.1:3000`.

## Troubleshooting

- If the page is blank, open browser developer tools and check the Console for JavaScript errors.
- If changes do not appear, hard refresh the page or clear site data for the local URL.
- If progress looks wrong during testing, use **Path -> Reset prototype**.
- If `python -m http.server 8080` fails on Windows with a socket permission error, use port `5173` or another unblocked port.
- If the app is opened directly from `index.html`, browser storage behavior can vary by browser. Serving through a local HTTP server is more predictable.

## Files

- `DESIGN.md`: product and technical design notes.
- `ARCHITECTURE.md`: implementation structure, state model, and extension notes.
- `TESTING.md`: manual verification checklist.
- `index.html`: app shell.
- `styles.css`: mobile-first layout and visual system.
- `app.js`: state model, habit interactions, story progression, and rendering.
- `manifest.webmanifest`: lightweight PWA metadata.

## Development Notes

This prototype intentionally has no package manager, build step, framework, or backend. Keep early changes simple unless the app clearly outgrows static files.

Run a syntax check after editing JavaScript:

```powershell
node --check app.js
```
